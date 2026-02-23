/**
 * Classify PDF pages as: map, art, or text-only.
 *
 * Sends each rendered page to Claude Vision for classification.
 * Saves a JSON manifest with page types, and copies map/art pages
 * to separate folders for further processing.
 *
 * Usage:
 *   npx tsx scripts/classify_pages.ts pdfs/FA1_Halls_of_the_High_King_2e.pdf
 *   npx tsx scripts/classify_pages.ts pdfs/FA1_Halls_of_the_High_King_2e.pdf --max 10
 *
 * Requires: ANTHROPIC_API_KEY in .env.local, npm install dotenv
 */

import { resolve, basename } from "path";
import {
  readFileSync,
  writeFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  copyFileSync,
} from "fs";
import { config } from "dotenv";

config({ path: resolve(".env.local") });

const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;

type PageClassification = {
  page: number;
  type: "map" | "art" | "text" | "cover" | "blank";
  description: string;
  mapNames?: string[]; // for map pages: names of maps on this page
};

function parseArgs() {
  const raw = process.argv.slice(2);
  let pdfPath: string | null = null;
  let maxPages = Infinity;

  for (let i = 0; i < raw.length; i++) {
    if (raw[i] === "--max" && raw[i + 1]) {
      maxPages = parseInt(raw[i + 1], 10);
      i++;
    } else if (!raw[i].startsWith("--")) {
      pdfPath = raw[i];
    }
  }

  return { pdfPath, maxPages };
}

async function main() {
  const { pdfPath, maxPages } = parseArgs();

  if (!pdfPath) {
    console.error("Usage: npx tsx scripts/classify_pages.ts <pdf> [--max 10]");
    process.exit(1);
  }

  if (!ANTHROPIC_API_KEY) {
    console.error("ERROR: ANTHROPIC_API_KEY not found in .env.local");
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

  const pageFiles = allFiles.slice(0, maxPages);
  console.log(`\nClassifying ${pageFiles.length} pages from ${pdfName}...\n`);

  // Output directories
  const mapDir = resolve(`extracted_images/${pdfName}_maps`);
  const artDir = resolve(`extracted_images/${pdfName}_art`);
  mkdirSync(mapDir, { recursive: true });
  mkdirSync(artDir, { recursive: true });

  const classifications: PageClassification[] = [];
  const counts = { map: 0, art: 0, text: 0, cover: 0, blank: 0 };

  for (let i = 0; i < pageFiles.length; i++) {
    const file = pageFiles[i];
    const pageMatch = file.match(/page(\d+)\.jpg/i);
    if (!pageMatch) continue;

    const pageNumber = parseInt(pageMatch[1], 10);
    const imagePath = resolve(renderDir, file);
    const imageData = readFileSync(imagePath);
    const base64 = imageData.toString("base64");

    process.stdout.write(`  [${i + 1}/${pageFiles.length}] Page ${pageNumber}: `);

    const classification = await classifyPage(base64, pageNumber);
    classifications.push(classification);
    counts[classification.type]++;

    console.log(`${classification.type.toUpperCase()} — ${classification.description}`);

    // Copy map and art pages to their folders (full page, no cropping)
    if (classification.type === "map") {
      copyFileSync(imagePath, resolve(mapDir, `map_page${String(pageNumber).padStart(3, "0")}.jpg`));
      if (classification.mapNames?.length) {
        console.log(`    Maps: ${classification.mapNames.join(", ")}`);
      }
    } else if (classification.type === "art" || classification.type === "cover") {
      copyFileSync(imagePath, resolve(artDir, `art_page${String(pageNumber).padStart(3, "0")}.jpg`));
    }

    // Rate limit
    if (i < pageFiles.length - 1) await sleep(300);
  }

  // Save manifest
  const manifest = {
    pdfName,
    totalPages: pageFiles.length,
    counts,
    pages: classifications,
  };

  const manifestPath = resolve(`extracted_images/${pdfName}_manifest.json`);
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));

  console.log(`\n  ── Summary ──`);
  console.log(`  Maps: ${counts.map}`);
  console.log(`  Art/Illustrations: ${counts.art}`);
  console.log(`  Covers: ${counts.cover}`);
  console.log(`  Text-only: ${counts.text}`);
  console.log(`  Blank: ${counts.blank}`);
  console.log(`\n  Manifest: ${manifestPath}`);
  console.log(`  Map pages: ${mapDir}/`);
  console.log(`  Art pages: ${artDir}/`);
  console.log("\nDone.");
}

async function classifyPage(
  base64Image: string,
  pageNumber: number
): Promise<PageClassification> {
  const prompt = `Classify this page from an AD&D 2nd Edition adventure module.

Return ONLY a JSON object (no markdown, no explanation):

{
  "type": "map" | "art" | "text" | "cover" | "blank",
  "description": "one sentence description",
  "mapNames": ["Map Name 1", "Map Name 2"]
}

Classification rules:
- "map": page contains a dungeon map, floor plan, regional map, ship plan, cave layout, or any tactical/strategic map with rooms, corridors, or locations. Include mapNames listing each distinct map on the page.
- "art": page contains significant hand-drawn illustrations or artwork (not maps)
- "cover": book cover, title page
- "text": primarily text content (rules, descriptions, tables). May have small decorative elements.
- "blank": empty or nearly empty page

JSON only.`;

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
        max_tokens: 512,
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
      return { page: pageNumber, type: "text", description: "API error" };
    }

    const json = await res.json();
    const raw = json.content?.[0]?.text || "{}";
    const cleaned = raw.replace(/```json\s*/g, "").replace(/```/g, "").trim();

    try {
      const result = JSON.parse(cleaned);
      return {
        page: pageNumber,
        type: result.type || "text",
        description: result.description || "",
        mapNames: result.mapNames,
      };
    } catch {
      // Try to extract JSON from chatty response
      const match = cleaned.match(/\{[\s\S]*\}/);
      if (match) {
        try {
          const result = JSON.parse(match[0]);
          return {
            page: pageNumber,
            type: result.type || "text",
            description: result.description || "",
            mapNames: result.mapNames,
          };
        } catch {}
      }
      return { page: pageNumber, type: "text", description: "parse error" };
    }
  } catch (e: any) {
    return { page: pageNumber, type: "text", description: `error: ${e.message?.slice(0, 60)}` };
  }
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
