/**
 * Stage 2: Extract illustrations from art pages using OpenAI Vision.
 *
 * Takes the art page list from find_art_pages.ts and sends each page
 * to GPT-4o to identify bounding boxes of illustrations, then crops them.
 *
 * Usage:
 *   npx tsx scripts/crop_art.ts pdfs/Players_Handbook_Revised_2e.pdf
 *   npx tsx scripts/crop_art.ts pdfs/Players_Handbook_Revised_2e.pdf --max=5  (test with 5 pages)
 *
 * Requires:
 *   - OPENAI_API_KEY in .env.local
 *   - find_art_pages.ts must have been run first
 *   - sharp package: npm install sharp
 */

import { resolve, basename } from "path";
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "fs";
import { config } from "dotenv";

// Load .env.local
config({ path: resolve(".env.local") });

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

type BoundingBox = {
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
};

async function main() {
  const args = process.argv.slice(2);
  const pdfPath = args.find((a) => !a.startsWith("--"));
  const maxArg = args.find((a) => a.startsWith("--max="));
  const maxPages = maxArg ? parseInt(maxArg.replace("--max=", ""), 10) : Infinity;

  if (!pdfPath) {
    console.error("Usage: npx tsx scripts/crop_art.ts <path-to-pdf> [--max=5]");
    process.exit(1);
  }

  if (!OPENAI_API_KEY) {
    console.error("ERROR: OPENAI_API_KEY not found. Add it to .env.local");
    process.exit(1);
  }

  // Check for sharp
  let sharp: any;
  try {
    sharp = (await import("sharp")).default;
  } catch {
    console.error("ERROR: 'sharp' package not found. Install it:");
    console.error("  npm install sharp");
    process.exit(1);
  }

  const pdfName = basename(pdfPath, ".pdf");
  const artListPath = resolve(`extracted_images/${pdfName}_art_pages.json`);

  if (!existsSync(artListPath)) {
    console.error(`ERROR: Art page list not found at ${artListPath}`);
    console.error("Run find_art_pages.ts first.");
    process.exit(1);
  }

  const artData = JSON.parse(readFileSync(artListPath, "utf-8"));
  const artPages: { page: number; sizeKB: number; colorScore: number }[] = artData.artPages;

  const pagesToProcess = artPages.slice(0, maxPages);
  console.log(
    `\nProcessing ${pagesToProcess.length} art pages (of ${artPages.length} detected)...\n`
  );

  const cropDir = resolve(`extracted_images/${pdfName}_crops`);
  mkdirSync(cropDir, { recursive: true });

  let totalCrops = 0;

  for (const artPage of pagesToProcess) {
    const pageFile = resolve(
      `extracted_images/${pdfName}`,
      `page${String(artPage.page).padStart(3, "0")}.jpg`
    );

    if (!existsSync(pageFile)) {
      console.log(`  Page ${artPage.page}: rendered image not found, skipping`);
      continue;
    }

    process.stdout.write(`  Page ${artPage.page}: detecting illustrations... `);

    const imageData = readFileSync(pageFile);
    const base64 = imageData.toString("base64");

    // Get image dimensions
    const metadata = await sharp(imageData).metadata();
    const imgWidth = metadata.width || 1264;
    const imgHeight = metadata.height || 1671;

    // Ask GPT-4o to find illustration bounding boxes
    const boxes = await detectIllustrations(base64, imgWidth, imgHeight);

    if (boxes.length === 0) {
      console.log("no illustrations found");
      continue;
    }

    console.log(`${boxes.length} illustration(s)`);

    // Crop each illustration
    for (let i = 0; i < boxes.length; i++) {
      const box = boxes[i];

      // Clamp to image bounds
      const left = Math.max(0, Math.round(box.x));
      const top = Math.max(0, Math.round(box.y));
      const width = Math.min(Math.round(box.width), imgWidth - left);
      const height = Math.min(Math.round(box.height), imgHeight - top);

      if (width < 50 || height < 50) continue;

      try {
        const cropped = await sharp(imageData)
          .extract({ left, top, width, height })
          .jpeg({ quality: 90 })
          .toBuffer();

        const label = box.label
          .replace(/[^a-zA-Z0-9]/g, "_")
          .slice(0, 40)
          .toLowerCase();
        const filename = `page${String(artPage.page).padStart(3, "0")}_${i}_${label}.jpg`;
        writeFileSync(resolve(cropDir, filename), cropped);
        totalCrops++;

        console.log(
          `    → ${filename} (${width}x${height}, ${(cropped.length / 1024).toFixed(0)} KB)`
        );
      } catch (e: any) {
        console.log(`    → crop failed: ${e.message}`);
      }
    }
  }

  console.log(`\n  Total illustrations extracted: ${totalCrops}`);
  console.log(`  Saved to: ${cropDir}/`);
  console.log("\nDone.");
}

/**
 * Use OpenAI GPT-4o to detect illustration bounding boxes on a page image.
 */
async function detectIllustrations(
  base64Image: string,
  imgWidth: number,
  imgHeight: number
): Promise<BoundingBox[]> {
  const prompt = `You are analyzing a scanned page from the AD&D 2nd Edition Player's Handbook. 
The page image is ${imgWidth}x${imgHeight} pixels.

Identify all ILLUSTRATIONS, ARTWORK, and DECORATIVE IMAGES on this page.
Do NOT include:
- The text content
- The parchment/paper background texture
- Page borders or decorative line rules
- Column dividers
- Small bullet points or tiny icons

DO include:
- Character illustrations (warriors, wizards, etc.)
- Scene artwork (battles, landscapes, dungeons)
- Decorative chapter header art
- Monster illustrations
- Maps or diagrams
- Any pen-and-ink artwork

For each illustration found, provide the bounding box as pixel coordinates.

Respond ONLY with a JSON array (no markdown, no explanation). Each element:
{"label": "brief description", "x": left, "y": top, "width": w, "height": h}

If there are NO illustrations on this page, respond with: []`;

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${OPENAI_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "gpt-4o",
      max_tokens: 1000,
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: prompt },
            {
              type: "image_url",
              image_url: {
                url: `data:image/jpeg;base64,${base64Image}`,
                detail: "high",
              },
            },
          ],
        },
      ],
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    console.log(`API error: ${res.status} ${text.slice(0, 200)}`);
    return [];
  }

  const json = await res.json();
  const content = json.choices?.[0]?.message?.content || "[]";

  try {
    // Strip markdown fences if present
    const cleaned = content.replace(/```json\s*/g, "").replace(/```/g, "").trim();
    const boxes = JSON.parse(cleaned);
    if (Array.isArray(boxes)) return boxes;
  } catch (e) {
    console.log(`  (parse error: ${content.slice(0, 100)})`);
  }

  return [];
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
