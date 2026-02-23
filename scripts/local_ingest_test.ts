/**
 * Local ingestion test (for debugging without the UI).
 *
 * Usage:
 *   npx tsx scripts/local_ingest_test.ts path/to/file.pdf
 *
 * Requires .env.local to be populated with Supabase + OpenAI credentials.
 * This script reads the PDF, extracts text, and prints stats.
 * It does NOT upload to Supabase — use the /ingest UI for that.
 */

import { readFileSync } from "fs";
import { resolve } from "path";

async function main() {
  const pdfPath = process.argv[2];
  if (!pdfPath) {
    console.error("Usage: npx tsx scripts/local_ingest_test.ts <path-to-pdf>");
    process.exit(1);
  }

  console.log(`Reading: ${pdfPath}`);
  const buffer = readFileSync(resolve(pdfPath));

  // Dynamic import to avoid top-level env checks
  const { extractPdfTextByPage } = await import("../lib/ingest/pdfText");
  const { chunkDocumentPages } = await import("../lib/ingest/chunker");

  console.log("Extracting text...");
  const pages = await extractPdfTextByPage(buffer);
  console.log(`  Pages extracted: ${pages.length}`);

  // Show first few pages
  for (const p of pages.slice(0, 3)) {
    console.log(`\n  --- Page ${p.pageNumber} (${p.text.length} chars) ---`);
    console.log(`  ${p.text.slice(0, 200)}...`);
  }

  console.log("\nChunking...");
  const chunks = chunkDocumentPages(pages);
  console.log(`  Chunks created: ${chunks.length}`);

  // Stats
  const totalChars = chunks.reduce((sum, c) => sum + c.content.length, 0);
  const avgChars = Math.round(totalChars / chunks.length);
  const withHeadings = chunks.filter((c) => c.sectionTitle).length;

  console.log(`  Total chars: ${totalChars.toLocaleString()}`);
  console.log(`  Avg chars/chunk: ${avgChars}`);
  console.log(`  Chunks with detected headings: ${withHeadings}`);

  // Show a few chunks
  console.log("\n  --- Sample chunks ---");
  for (const c of chunks.slice(0, 3)) {
    console.log(`\n  [pages ${c.pageStart}-${c.pageEnd}] heading: ${c.sectionTitle ?? "(none)"}`);
    console.log(`  ${c.content.slice(0, 150)}...`);
  }

  // ── Diagnostic: heading samples ──
  console.log("\n  --- Heading samples (first 15) ---");
  const headingChunks = chunks.filter((c) => c.sectionTitle);
  for (const c of headingChunks.slice(0, 15)) {
    console.log(`  [p${c.pageStart}-${c.pageEnd}] "${c.sectionTitle}" (${c.content.length} chars)`);
  }

  // ── Diagnostic: size distribution ──
  console.log("\n  --- Size distribution ---");
  const sizes = chunks.map((c) => c.content.length);
  const under1k = sizes.filter((s) => s < 1000).length;
  const mid = sizes.filter((s) => s >= 1000 && s <= 3000).length;
  const over3k = sizes.filter((s) => s > 3000 && s <= 5000).length;
  const over5k = sizes.filter((s) => s > 5000).length;
  console.log(`  <1K: ${under1k}  |  1-3K: ${mid}  |  3-5K: ${over3k}  |  >5K: ${over5k}`);

  console.log("\nDone.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
