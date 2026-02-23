/**
 * Extract illustrations from PDF pages.
 *
 * Two-step approach:
 * 1. Claude Vision classifies the page and describes illustration regions
 * 2. Sharp analyzes pixel data to find precise art boundaries
 *
 * Usage:
 *   npx tsx scripts/extract_art.ts pdfs/Players_Handbook_Revised_2e.pdf --max 5
 *
 * Requires: ANTHROPIC_API_KEY in .env.local, npm install sharp dotenv
 */

import { resolve, basename } from "path";
import {
  readFileSync,
  writeFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
} from "fs";
import { config } from "dotenv";

config({ path: resolve(".env.local") });

const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;

type ArtRegion = {
  label: string;
  position: string; // "full-page", "top-half", "bottom-half", "center", etc.
  verticalStart: number; // 0.0 to 1.0 — fraction from top
  verticalEnd: number;
  horizontalStart: number; // 0.0 to 1.0 — fraction from left
  horizontalEnd: number;
};

function parseArgs() {
  const raw = process.argv.slice(2);
  let pdfPath: string | null = null;
  let maxPages = Infinity;
  let onlyPages: number[] | null = null;

  for (let i = 0; i < raw.length; i++) {
    if (raw[i] === "--max" && raw[i + 1]) {
      maxPages = parseInt(raw[i + 1], 10);
      i++;
    } else if (raw[i] === "--pages" && raw[i + 1]) {
      onlyPages = raw[i + 1].split(",").map(Number).filter(n => !isNaN(n));
      i++;
    } else if (!raw[i].startsWith("--")) {
      pdfPath = raw[i];
    }
  }

  return { pdfPath, maxPages, onlyPages };
}

async function main() {
  const { pdfPath, maxPages, onlyPages } = parseArgs();

  if (!pdfPath) {
    console.error("Usage: npx tsx scripts/extract_art.ts <pdf> [--max 5] [--pages 1,18,68]");
    process.exit(1);
  }

  if (!ANTHROPIC_API_KEY) {
    console.error("ERROR: ANTHROPIC_API_KEY not found in .env.local");
    process.exit(1);
  }

  let sharp: any;
  try {
    sharp = (await import("sharp")).default;
  } catch {
    console.error("ERROR: sharp not installed. Run: npm install sharp dotenv");
    process.exit(1);
  }

  const pdfName = basename(pdfPath, ".pdf");
  const renderDir = resolve(`extracted_images/${pdfName}`);

  if (!existsSync(renderDir)) {
    console.error(`No rendered pages at ${renderDir}`);
    console.error("Run: npx tsx scripts/extract_images_test.ts " + pdfPath);
    process.exit(1);
  }

  const allFiles = readdirSync(renderDir)
    .filter((f) => /^page\d+\.jpg$/i.test(f))
    .sort();

  console.log(`Found ${allFiles.length} rendered pages\n`);

  let pageFiles: string[];
  if (onlyPages) {
    pageFiles = onlyPages
      .map((p) => `page${String(p).padStart(3, "0")}.jpg`)
      .filter((f) => allFiles.includes(f));
  } else {
    pageFiles = allFiles.slice(0, maxPages);
  }

  console.log(`Processing ${pageFiles.length} pages...\n`);

  const cropDir = resolve(`extracted_images/${pdfName}_art`);
  mkdirSync(cropDir, { recursive: true });

  let totalCrops = 0;
  let pagesWithArt = 0;

  for (let i = 0; i < pageFiles.length; i++) {
    const file = pageFiles[i];
    const pageMatch = file.match(/page(\d+)\.jpg/i);
    if (!pageMatch) continue;

    const pageNumber = parseInt(pageMatch[1], 10);
    const imagePath = resolve(renderDir, file);
    const imageData = readFileSync(imagePath);
    const base64 = imageData.toString("base64");

    const metadata = await sharp(imageData).metadata();
    const imgWidth = metadata.width!;
    const imgHeight = metadata.height!;

    process.stdout.write(`  [${i + 1}/${pageFiles.length}] Page ${pageNumber}: `);

    // Step 1: Ask Claude what's on the page and where (relative positions)
    const regions = await classifyPage(base64, imgWidth, imgHeight);

    if (regions.length === 0) {
      console.log("no art");
      continue;
    }

    pagesWithArt++;
    console.log(`${regions.length} region(s)`);

    // Step 2: For each region, use Claude's relative position as a starting
    // point, then use sharp to refine the crop by finding actual content edges
    for (let j = 0; j < regions.length; j++) {
      const region = regions[j];

      // Convert relative positions to pixel coordinates
      let x1 = Math.round(region.horizontalStart * imgWidth);
      let y1 = Math.round(region.verticalStart * imgHeight);
      let x2 = Math.round(region.horizontalEnd * imgWidth);
      let y2 = Math.round(region.verticalEnd * imgHeight);

      // Add small padding inward to avoid page edges
      const padX = Math.round(imgWidth * 0.02);
      const padY = Math.round(imgHeight * 0.02);
      x1 = Math.max(0, x1 + padX);
      y1 = Math.max(0, y1 + padY);
      x2 = Math.min(imgWidth, x2 - padX);
      y2 = Math.min(imgHeight, y2 - padY);

      const width = x2 - x1;
      const height = y2 - y1;

      if (width < 60 || height < 60) {
        console.log(`    → skipped "${region.label}" (too small: ${width}x${height})`);
        continue;
      }

      // Step 2b: Refine the crop using edge detection on the extracted region
      try {
        // First extract the rough region
        const roughCrop = await sharp(imageData)
          .extract({ left: x1, top: y1, width, height })
          .jpeg({ quality: 92 })
          .toBuffer();

        // Now try to trim the background from the rough crop
        // sharp.trim() removes uniform borders
        let finalCrop: Buffer;
        try {
          finalCrop = await sharp(roughCrop)
            .trim({ threshold: 30 })
            .jpeg({ quality: 92 })
            .toBuffer();

          // Check that trim didn't destroy the image
          const trimMeta = await sharp(finalCrop).metadata();
          if (!trimMeta.width || !trimMeta.height ||
              trimMeta.width < 50 || trimMeta.height < 50) {
            finalCrop = roughCrop;
          }
        } catch {
          // trim() can fail on some images — use the rough crop
          finalCrop = roughCrop;
        }

        const finalMeta = await sharp(finalCrop).metadata();
        const label = region.label
          .replace(/[^a-zA-Z0-9 ]/g, "")
          .replace(/\s+/g, "_")
          .slice(0, 40)
          .toLowerCase();

        const filename = `p${String(pageNumber).padStart(3, "0")}_${j}_${label}.jpg`;
        writeFileSync(resolve(cropDir, filename), finalCrop);
        totalCrops++;

        console.log(
          `    → ${filename} (${finalMeta.width}x${finalMeta.height}, ${(finalCrop.length / 1024).toFixed(0)} KB)`
        );
      } catch (e: any) {
        console.log(`    → crop failed: ${e.message}`);
      }
    }

    if (i < pageFiles.length - 1) await sleep(300);
  }

  console.log(`\n  ── Summary ──`);
  console.log(`  Pages processed: ${pageFiles.length}`);
  console.log(`  Pages with art: ${pagesWithArt}`);
  console.log(`  Illustrations extracted: ${totalCrops}`);
  console.log(`  Saved to: ${cropDir}/`);
  console.log("\nDone.");
}

async function classifyPage(
  base64Image: string,
  imgWidth: number,
  imgHeight: number
): Promise<ArtRegion[]> {
  const prompt = `Image: ${imgWidth}x${imgHeight} page from AD&D 2nd Edition Player's Handbook.

List all hand-drawn pen-and-ink illustrations (NOT text, NOT background texture, NOT borders/rules, NOT tiny ornaments under 5% of page area).

For each illustration, estimate its position as fractions of the page (0.0 = top/left edge, 1.0 = bottom/right edge).

Return ONLY JSON array:
[{"label":"description","verticalStart":0.0,"verticalEnd":1.0,"horizontalStart":0.0,"horizontalEnd":1.0}]

No art = []
No explanation. JSON only.`;

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": ANTHROPIC_API_KEY!,
        "content-type": "application/json",
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1024,
        messages: [
          {
            role: "user",
            content: [
              {
                type: "image",
                source: {
                  type: "base64",
                  media_type: "image/jpeg",
                  data: base64Image,
                },
              },
              { type: "text", text: prompt },
            ],
          },
        ],
      }),
    });

    if (!res.ok) {
      const text = await res.text();
      console.log(`API ${res.status}: ${text.slice(0, 150)}`);
      return [];
    }

    const json = await res.json();
    const raw = json.content?.[0]?.text || "[]";
    const cleaned = raw.replace(/```json\s*/g, "").replace(/```/g, "").trim();

    // Try direct parse
    try {
      const arr = JSON.parse(cleaned);
      if (Array.isArray(arr)) return arr;
    } catch {
      // Extract JSON from chatty response
      const match = cleaned.match(/\[\s*\{[\s\S]*\}\s*\]/);
      if (match) {
        try {
          const arr = JSON.parse(match[0]);
          if (Array.isArray(arr)) return arr;
        } catch {}
      }
      if (/no illustration|no artwork|\[\s*\]/i.test(cleaned)) return [];
    }
  } catch (e: any) {
    console.log(`(error: ${e.message?.slice(0, 80)})`);
  }

  return [];
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
