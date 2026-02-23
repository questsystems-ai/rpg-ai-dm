/**
 * Process map pages into structured data the DM engine can use.
 *
 * Sends each map page to Claude Vision and asks it to convert the
 * visual map into a structured JSON representation with:
 * - Rooms/locations with numbers, names, and descriptions
 * - Connections between rooms (doors, corridors, stairs, etc.)
 * - Special features (traps, secret doors, keys, etc.)
 * - Scale information
 *
 * Usage:
 *   npx tsx scripts/process_maps.ts pdfs/FA1_Halls_of_the_High_King_2e.pdf
 *   npx tsx scripts/process_maps.ts pdfs/FA1_Halls_of_the_High_King_2e.pdf --page 70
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

function parseArgs() {
  const raw = process.argv.slice(2);
  let pdfPath: string | null = null;
  let onlyPage: number | null = null;

  for (let i = 0; i < raw.length; i++) {
    if (raw[i] === "--page" && raw[i + 1]) {
      onlyPage = parseInt(raw[i + 1], 10);
      i++;
    } else if (!raw[i].startsWith("--")) {
      pdfPath = raw[i];
    }
  }

  return { pdfPath, onlyPage };
}

async function main() {
  const { pdfPath, onlyPage } = parseArgs();

  if (!pdfPath) {
    console.error("Usage: npx tsx scripts/process_maps.ts <pdf> [--page 70]");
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
    console.error("ERROR: sharp not installed. Run: npm install sharp");
    process.exit(1);
  }

  const pdfName = basename(pdfPath, ".pdf");
  const mapDir = resolve(`extracted_images/${pdfName}_maps`);
  const manifestPath = resolve(`extracted_images/${pdfName}_manifest.json`);

  if (!existsSync(mapDir)) {
    console.error(`No map pages found at ${mapDir}`);
    console.error("Run classify_pages.ts first.");
    process.exit(1);
  }

  // Load manifest to get map names
  let manifest: any = null;
  if (existsSync(manifestPath)) {
    manifest = JSON.parse(readFileSync(manifestPath, "utf-8"));
  }

  // Find map files
  const mapFiles = readdirSync(mapDir)
    .filter((f) => /^map_page\d+\.jpg$/i.test(f))
    .sort();

  let filesToProcess = mapFiles;
  if (onlyPage) {
    const target = `map_page${String(onlyPage).padStart(3, "0")}.jpg`;
    filesToProcess = mapFiles.filter((f) => f === target);
    if (filesToProcess.length === 0) {
      console.error(`Page ${onlyPage} not found in map directory`);
      process.exit(1);
    }
  }

  console.log(`\nProcessing ${filesToProcess.length} map page(s)...\n`);

  const outDir = resolve(`extracted_images/${pdfName}_map_data`);
  mkdirSync(outDir, { recursive: true });

  for (const file of filesToProcess) {
    const pageMatch = file.match(/map_page(\d+)\.jpg/i);
    if (!pageMatch) continue;

    const pageNumber = parseInt(pageMatch[1], 10);
    const imagePath = resolve(mapDir, file);
    const imageData = readFileSync(imagePath);

    // Get map names from manifest
    const pageInfo = manifest?.pages?.find((p: any) => p.page === pageNumber);
    const mapNames = pageInfo?.mapNames || [];

    console.log(`  Page ${pageNumber}: ${pageInfo?.description || "map page"}`);
    if (mapNames.length) {
      console.log(`  Maps: ${mapNames.join(", ")}`);
    }

    // Resize if image is very large (>2MB) to avoid token limits
    let processedImage: Buffer = imageData;
    const metadata = await sharp(imageData).metadata();
    if (imageData.length > 2_000_000 || (metadata.width && metadata.width > 2000)) {
      console.log(`  Resizing from ${metadata.width}x${metadata.height}...`);
      processedImage = await sharp(imageData)
        .resize({ width: 1800, withoutEnlargement: true })
        .jpeg({ quality: 85 })
        .toBuffer();
      console.log(`  Resized to ${(processedImage.length / 1024).toFixed(0)} KB`);
    }

    const base64 = processedImage.toString("base64");

    console.log(`  Sending to Claude for analysis...`);
    const mapData = await analyzeMap(base64, mapNames, pageNumber);

    if (mapData) {
      const outFile = resolve(outDir, `page${String(pageNumber).padStart(3, "0")}_maps.json`);
      writeFileSync(outFile, JSON.stringify(mapData, null, 2));
      console.log(`  → Saved: ${outFile}`);

      // Print summary
      if (Array.isArray(mapData.maps)) {
        for (const map of mapData.maps) {
          const roomCount = map.rooms?.length || 0;
          const connCount = map.connections?.length || 0;
          console.log(`    "${map.name}": ${roomCount} rooms, ${connCount} connections`);
        }
      }
    } else {
      console.log(`  → Failed to analyze`);
    }

    console.log();
    await sleep(2000); // Longer delay for these big requests
  }

  console.log("Done.");
}

async function analyzeMap(
  base64Image: string,
  mapNames: string[],
  pageNumber: number
): Promise<any> {
  const mapList = mapNames.length
    ? `The maps on this page are: ${mapNames.join(", ")}.`
    : "Identify all maps on this page.";

  const prompt = `You are analyzing a map page from the AD&D 2nd Edition adventure "Halls of the High King."
${mapList}

For EACH map on this page, extract the complete structural data. Read every room number, every label, every key/legend entry visible on the map.

Return a JSON object with this structure:

{
  "page": ${pageNumber},
  "maps": [
    {
      "name": "Map Name",
      "type": "dungeon_floor_plan" | "cave_system" | "building_interior" | "ship_plan" | "regional" | "tactical",
      "scale": "1 square = 10 feet",
      "rooms": [
        {
          "id": 1,
          "name": "Entry Hall",
          "description": "from the key/legend if visible",
          "features": ["door to corridor", "pit trap"]
        }
      ],
      "connections": [
        {
          "from": 1,
          "to": 2,
          "type": "door" | "corridor" | "stairs_up" | "stairs_down" | "secret_door" | "open" | "ladder" | "hatch",
          "notes": "optional details"
        }
      ],
      "notes": "any additional map details, compass orientation, etc."
    }
  ]
}

Read the key/legend text on the map carefully. Each numbered location should become a room entry. Identify all connections between numbered rooms visible on the map.

Return ONLY the JSON object. No markdown fences. No explanation.`;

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
        max_tokens: 8192,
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
      console.log(`  API ${res.status}: ${text.slice(0, 200)}`);
      return null;
    }

    const json = await res.json();
    const raw = json.content?.[0]?.text || "{}";
    const cleaned = raw.replace(/```json\s*/g, "").replace(/```/g, "").trim();

    try {
      return JSON.parse(cleaned);
    } catch {
      const match = cleaned.match(/\{[\s\S]*\}/);
      if (match) {
        try {
          return JSON.parse(match[0]);
        } catch {}
      }
      console.log(`  Parse error. Raw response (first 300 chars):`);
      console.log(`  ${cleaned.slice(0, 300)}`);
      return null;
    }
  } catch (e: any) {
    console.log(`  Error: ${e.message?.slice(0, 100)}`);
    return null;
  }
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
