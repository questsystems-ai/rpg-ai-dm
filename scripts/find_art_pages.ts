/**
 * Stage 1: Find pages that likely contain art/illustrations.
 *
 * Analyzes rendered page images to detect which pages have significant
 * non-text visual content. Uses image file size + basic pixel analysis
 * as a heuristic — pages with art tend to have more color variance
 * and larger file sizes than pure text pages.
 *
 * Usage:
 *   npx tsx scripts/find_art_pages.ts pdfs/Players_Handbook_Revised_2e.pdf
 *
 * Prerequisite: Run extract_images_test.ts first to render pages,
 *   OR this script will render them automatically.
 *
 * Requires: poppler-utils (pdftoppm) on PATH
 */

import { resolve, basename } from "path";
import {
  mkdirSync,
  writeFileSync,
  readFileSync,
  readdirSync,
  existsSync,
} from "fs";

async function main() {
  const pdfPath = process.argv[2];
  if (!pdfPath) {
    console.error("Usage: npx tsx scripts/find_art_pages.ts <path-to-pdf>");
    process.exit(1);
  }

  const pdfName = basename(pdfPath, ".pdf");
  const renderDir = resolve(`extracted_images/${pdfName}`);

  // Check if pages are already rendered
  let pageFiles: string[] = [];
  if (existsSync(renderDir)) {
    pageFiles = readdirSync(renderDir)
      .filter((f) => f.match(/^page\d+\.jpg$/))
      .sort();
  }

  if (pageFiles.length === 0) {
    console.log("No rendered pages found. Rendering now...");
    const { checkPdftoppmAvailable, renderPdfPages } = await import(
      "../lib/ingest/pdfImages"
    );

    if (!checkPdftoppmAvailable()) {
      console.error("ERROR: pdftoppm not found on PATH");
      process.exit(1);
    }

    mkdirSync(renderDir, { recursive: true });
    const pages = await renderPdfPages(resolve(pdfPath), { dpi: 150 });
    for (const page of pages) {
      const filename = `page${String(page.pageNumber).padStart(3, "0")}.jpg`;
      writeFileSync(resolve(renderDir, filename), page.data);
    }
    pageFiles = readdirSync(renderDir)
      .filter((f) => f.match(/^page\d+\.jpg$/))
      .sort();

    console.log(`  Rendered ${pageFiles.length} pages\n`);
  } else {
    console.log(`Found ${pageFiles.length} rendered pages in ${renderDir}\n`);
  }

  // Analyze each page for art content
  console.log("Analyzing pages for art content...\n");

  type PageAnalysis = {
    pageNumber: number;
    fileSize: number;
    colorScore: number; // higher = more colorful/varied content
    isLikelyArt: boolean;
  };

  const analyses: PageAnalysis[] = [];

  // First pass: collect file sizes to establish baseline
  const fileSizes: number[] = [];
  for (const file of pageFiles) {
    const data = readFileSync(resolve(renderDir, file));
    fileSizes.push(data.length);
  }

  // Calculate statistics on file sizes
  const sortedSizes = [...fileSizes].sort((a, b) => a - b);
  const medianSize = sortedSizes[Math.floor(sortedSizes.length / 2)];
  const q1 = sortedSizes[Math.floor(sortedSizes.length * 0.25)];
  const q3 = sortedSizes[Math.floor(sortedSizes.length * 0.75)];
  const iqr = q3 - q1;

  console.log(`  File size stats:`);
  console.log(`    Median: ${(medianSize / 1024).toFixed(0)} KB`);
  console.log(`    Q1: ${(q1 / 1024).toFixed(0)} KB`);
  console.log(`    Q3: ${(q3 / 1024).toFixed(0)} KB`);
  console.log(`    IQR: ${(iqr / 1024).toFixed(0)} KB`);

  // Second pass: analyze each page
  for (let i = 0; i < pageFiles.length; i++) {
    const file = pageFiles[i];
    const pageMatch = file.match(/page(\d+)\.jpg/);
    if (!pageMatch) continue;
    const pageNumber = parseInt(pageMatch[1], 10);
    const data = readFileSync(resolve(renderDir, file));
    const fileSize = data.length;

    // Heuristic: sample pixels from the JPEG to detect color variance
    // JPEG files with more visual complexity (art) have higher entropy
    // which correlates with file size, but we can also sample raw bytes
    const colorScore = analyzeColorVariance(data);

    // A page likely has art if:
    // 1. File size is significantly above median (compressed art = bigger)
    // 2. Color variance is high (art has more color diversity than text)
    // 3. But skip very first and last pages (covers, often just title)
    const sizeRatio = fileSize / medianSize;
    const isLikelyArt =
      (sizeRatio > 1.15 && colorScore > 0.4) ||
      (colorScore > 0.6) ||
      (sizeRatio > 1.3);

    analyses.push({ pageNumber, fileSize, colorScore, isLikelyArt });
  }

  const artPages = analyses.filter((a) => a.isLikelyArt);
  const textPages = analyses.filter((a) => !a.isLikelyArt);

  console.log(`\n  Results:`);
  console.log(`    Pages with art: ${artPages.length}`);
  console.log(`    Text-only pages: ${textPages.length}`);

  // Save art page list
  const artPageNumbers = artPages.map((a) => a.pageNumber);
  const outPath = resolve(`extracted_images/${pdfName}_art_pages.json`);
  writeFileSync(
    outPath,
    JSON.stringify(
      {
        pdfName,
        totalPages: analyses.length,
        artPageCount: artPages.length,
        artPages: artPages.map((a) => ({
          page: a.pageNumber,
          sizeKB: Math.round(a.fileSize / 1024),
          colorScore: Math.round(a.colorScore * 100) / 100,
        })),
      },
      null,
      2
    )
  );

  console.log(`\n  Art page list saved to: ${outPath}`);

  // Print the art pages
  console.log(`\n  --- Art pages ---`);
  for (const a of artPages) {
    console.log(
      `  Page ${String(a.pageNumber).padStart(3)}: ${(a.fileSize / 1024).toFixed(0).padStart(4)} KB  color: ${a.colorScore.toFixed(2)}`
    );
  }

  // Also show the top text-only pages (for sanity check — these should NOT have art)
  console.log(`\n  --- Smallest 10 text pages (should be pure text) ---`);
  const smallestText = [...textPages].sort((a, b) => a.fileSize - b.fileSize).slice(0, 10);
  for (const a of smallestText) {
    console.log(
      `  Page ${String(a.pageNumber).padStart(3)}: ${(a.fileSize / 1024).toFixed(0).padStart(4)} KB  color: ${a.colorScore.toFixed(2)}`
    );
  }

  console.log("\nDone. Next step: run crop_art.ts on the art pages to extract illustrations.");
}

/**
 * Analyze color variance in a JPEG file by sampling raw byte patterns.
 *
 * This is a rough heuristic — it doesn't decode the JPEG, but
 * compressed art has different byte distribution than compressed text.
 * We measure entropy of byte values in the middle of the file
 * (where image data lives, not headers).
 *
 * Returns 0.0 (very uniform/text-like) to 1.0 (highly varied/art-like)
 */
function analyzeColorVariance(data: Buffer): number {
  // Sample from the middle 50% of the file (skip headers and EOI)
  const start = Math.floor(data.length * 0.25);
  const end = Math.floor(data.length * 0.75);
  const sample = data.slice(start, end);

  if (sample.length < 100) return 0;

  // Count byte value frequencies
  const freq = new Uint32Array(256);
  for (let i = 0; i < sample.length; i++) {
    freq[sample[i]]++;
  }

  // Calculate Shannon entropy
  const len = sample.length;
  let entropy = 0;
  for (let i = 0; i < 256; i++) {
    if (freq[i] === 0) continue;
    const p = freq[i] / len;
    entropy -= p * Math.log2(p);
  }

  // Normalize: max entropy for 256 symbols is 8 bits
  // Text-heavy pages typically have entropy 6.5-7.2
  // Art-heavy pages typically have entropy 7.3-7.9
  // Normalize to 0-1 range with 6.5 as floor and 7.8 as ceiling
  const normalized = Math.max(0, Math.min(1, (entropy - 6.5) / (7.8 - 6.5)));
  return normalized;
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
