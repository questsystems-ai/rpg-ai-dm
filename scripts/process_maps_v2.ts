/**
 * Process maps v2: Cross-reference map images with text chunks.
 *
 * 1. Loads the map image + the extracted text from the module
 * 2. Searches text for room descriptions matching each map
 * 3. Sends Claude both the map image AND the relevant text
 * 4. Gets accurate room names, descriptions, and connections
 *
 * Usage:
 *   npx tsx scripts/process_maps_v2.ts pdfs/FA1_Halls_of_the_High_King_2e.pdf --page 70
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

// Standard AD&D 2e map symbols that appear across modules
const MAP_SYMBOL_KEY = `
Standard AD&D 2e Map Symbols:
- S or S-door: Secret Door (hidden, requires search to find)
- One-way arrow: One-way door or passage
- Stairs symbol (parallel lines): Stairs (up or down, noted by U or D)
- Dotted/dashed line: Concealed or secret passage
- X: Trap location
- Grid pattern: Pit or pit trap
- Double line across passage: Locked door
- Single line across passage: Normal door
- Wavy lines: Water
- Rubble/dots pattern: Collapsed or rubble-filled area
- Arrow in corridor: Direction of slope
- Portcullis symbol (vertical lines): Portcullis/gate
- Circular stairs: Spiral staircase
`;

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
    console.error("Usage: npx tsx scripts/process_maps_v2.ts <pdf> [--page 70]");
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
    console.error(`No map pages found at ${mapDir}. Run classify_pages.ts first.`);
    process.exit(1);
  }

  // Load manifest
  let manifest: any = null;
  if (existsSync(manifestPath)) {
    manifest = JSON.parse(readFileSync(manifestPath, "utf-8"));
  }

  // ── Step 1: Extract text from the PDF for cross-referencing ──
  console.log("Extracting text from PDF for cross-referencing...");
  const pdfBuffer = readFileSync(resolve(pdfPath));
  const { extractPdfTextByPage } = await import("../lib/ingest/pdfText");
  const pages = await extractPdfTextByPage(pdfBuffer);
  const fullText = pages.map((p) => `[PAGE ${p.pageNumber}]\n${p.text}`).join("\n\n");
  console.log(`  ${pages.length} pages of text loaded (${(fullText.length / 1024).toFixed(0)} KB)\n`);

  // Find map files
  const mapFiles = readdirSync(mapDir)
    .filter((f) => /^map_page\d+\.jpg$/i.test(f))
    .sort();

  let filesToProcess = mapFiles;
  if (onlyPage) {
    const target = `map_page${String(onlyPage).padStart(3, "0")}.jpg`;
    filesToProcess = mapFiles.filter((f) => f === target);
  }

  const outDir = resolve(`extracted_images/${pdfName}_map_data`);
  mkdirSync(outDir, { recursive: true });

  for (const file of filesToProcess) {
    const pageMatch = file.match(/map_page(\d+)\.jpg/i);
    if (!pageMatch) continue;

    const pageNumber = parseInt(pageMatch[1], 10);
    const imagePath = resolve(mapDir, file);
    const imageData = readFileSync(imagePath);

    const pageInfo = manifest?.pages?.find((p: any) => p.page === pageNumber);
    const mapNames = pageInfo?.mapNames || [];

    console.log(`━━━ Page ${pageNumber} ━━━`);
    console.log(`  Maps: ${mapNames.join(", ") || "unknown"}\n`);

    // ── Step 2: Find relevant text for each map ──
    console.log("  Searching text for room descriptions...");
    const relevantText = findRelevantText(fullText, mapNames);
    console.log(`  Found ${(relevantText.length / 1024).toFixed(1)} KB of relevant text\n`);

    // ── Step 3: Resize image if needed ──
    let processedImage: Buffer = imageData;
    const metadata = await sharp(imageData).metadata();
    if (imageData.length > 2_000_000 || (metadata.width && metadata.width > 2000)) {
      processedImage = await sharp(imageData)
        .resize({ width: 1800, withoutEnlargement: true })
        .jpeg({ quality: 85 })
        .toBuffer();
      console.log(`  Image resized to ${(processedImage.length / 1024).toFixed(0)} KB`);
    }

    const base64 = processedImage.toString("base64");

    // ── Step 4: Send both image and text to Claude ──
    console.log("  Analyzing with Claude (image + text cross-reference)...\n");
    const mapData = await analyzeMapWithText(base64, mapNames, pageNumber, relevantText);

    if (mapData) {
      const outFile = resolve(outDir, `page${String(pageNumber).padStart(3, "0")}_maps_v2.json`);
      writeFileSync(outFile, JSON.stringify(mapData, null, 2));
      console.log(`  Saved: ${outFile}`);

      if (Array.isArray(mapData.maps)) {
        for (const map of mapData.maps) {
          const roomCount = map.rooms?.length || 0;
          const connCount = map.connections?.length || 0;
          const namedRooms = map.rooms?.filter((r: any) => r.name).length || 0;
          console.log(`  "${map.name}": ${roomCount} rooms (${namedRooms} named), ${connCount} connections`);
        }
      }
    }

    console.log();
    await sleep(3000);
  }

  console.log("Done.");
}

/**
 * Search the full module text for passages relevant to the maps.
 * Looks for map names, room numbers, and common location keywords.
 */
function findRelevantText(fullText: string, mapNames: string[]): string {
  const relevantChunks: string[] = [];

  // Split text into page-sized chunks
  const pageChunks = fullText.split(/\[PAGE \d+\]/);

  for (const chunk of pageChunks) {
    if (!chunk.trim()) continue;

    let isRelevant = false;

    // Check if chunk mentions any map name
    for (const name of mapNames) {
      // Try variations of the name
      const nameWords = name.split(/\s+/).filter((w) => w.length > 3);
      const matchCount = nameWords.filter((w) =>
        chunk.toLowerCase().includes(w.toLowerCase())
      ).length;

      if (matchCount >= 2 || chunk.toLowerCase().includes(name.toLowerCase())) {
        isRelevant = true;
        break;
      }
    }

    // Check for room description patterns
    if (!isRelevant) {
      // Numbered room references: "Room 1:", "1.", "Area 1:", "#1", etc.
      const roomRefs = chunk.match(/(?:room|area|chamber|location)\s*#?\d+/gi);
      if (roomRefs && roomRefs.length >= 2) {
        isRelevant = true;
      }

      // Numbered list entries that look like room keys
      const numberedEntries = chunk.match(/^\s*\d{1,2}\.\s+[A-Z]/gm);
      if (numberedEntries && numberedEntries.length >= 3) {
        isRelevant = true;
      }
    }

    if (isRelevant) {
      relevantChunks.push(chunk.trim());
    }
  }

  // Cap at ~8000 chars to stay within token limits
  let result = relevantChunks.join("\n\n---\n\n");
  if (result.length > 8000) {
    result = result.slice(0, 8000) + "\n\n[... truncated ...]";
  }

  return result;
}

async function analyzeMapWithText(
  base64Image: string,
  mapNames: string[],
  pageNumber: number,
  relevantText: string
): Promise<any> {
  const mapList = mapNames.length
    ? `Maps on this page: ${mapNames.join(", ")}`
    : "Identify all maps on this page.";

  const prompt = `You are analyzing a map page from the AD&D 2e adventure "Halls of the High King."
${mapList}

${MAP_SYMBOL_KEY}

RELEVANT TEXT FROM THE MODULE (contains room descriptions and keyed locations):
---
${relevantText}
---

Using BOTH the map image AND the text above, create a complete structured representation of each map.

CRITICAL RULES:
1. Room NAMES and DESCRIPTIONS must come from the TEXT above, not guessed from the image.
2. Room NUMBERS must match what's visible on the map image.
3. CONNECTIONS must reflect the actual spatial layout visible in the map — do NOT just chain rooms sequentially. Look at which rooms actually share walls, doors, or corridors.
4. Identify map symbols: secret doors, stairs, traps, etc. using the symbol key above.
5. If the map has a legend/key printed ON the image, read those entries carefully.

Return JSON:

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
          "name": "Room name from text",
          "description": "Description from the module text",
          "features": ["secret door to room 5", "pit trap", "locked chest"]
        }
      ],
      "connections": [
        {
          "from": 1,
          "to": 2,
          "type": "door" | "corridor" | "open" | "secret_door" | "stairs_up" | "stairs_down" | "ladder" | "hatch" | "locked_door" | "portcullis" | "concealed",
          "notes": ""
        }
      ],
      "symbols": [
        {
          "description": "Symbol or feature seen on map",
          "location": "near room X" | "between rooms X and Y"
        }
      ],
      "notes": "compass orientation, connections to other maps, etc."
    }
  ]
}

JSON only. No markdown. No explanation.`;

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
      console.log(`  Parse error. First 300 chars:`);
      console.log(`  ${cleaned.slice(0, 300)}`);

      // Save the raw response for debugging
      const debugFile = resolve(
        `extracted_images/${basename(process.argv[2] || "", ".pdf")}_map_data`,
        `page${String(pageNumber).padStart(3, "0")}_raw_response.txt`
      );
      writeFileSync(debugFile, raw);
      console.log(`  Raw response saved to: ${debugFile}`);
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
