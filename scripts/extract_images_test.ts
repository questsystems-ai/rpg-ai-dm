/**
 * PDF page rendering test.
 *
 * Renders every page of the PDF as a JPEG image at 150 DPI.
 * This gives you correct colors and complete images (no tiling/inversion).
 *
 * Usage:
 *   npx tsx scripts/extract_images_test.ts pdfs/Players_Handbook_Revised_2e.pdf
 *   npx tsx scripts/extract_images_test.ts pdfs/Players_Handbook_Revised_2e.pdf --pages 1,18,68,105
 *
 * Requires: pdftoppm from poppler-utils (same install as pdfimages)
 */

import { resolve, basename } from "path";
import { mkdirSync, writeFileSync } from "fs";

async function main() {
  const args = process.argv.slice(2);
  const pdfPath = args.find((a) => !a.startsWith("--"));
  const pagesArg = args.find((a) => a.startsWith("--pages="));
  const specificPages = pagesArg
    ? pagesArg.replace("--pages=", "").split(",").map(Number)
    : null;

  if (!pdfPath) {
    console.error("Usage: npx tsx scripts/extract_images_test.ts <path-to-pdf> [--pages=1,18,68]");
    process.exit(1);
  }

  const { checkPdftoppmAvailable, renderPdfPages, renderSinglePage } = await import(
    "../lib/ingest/pdfImages"
  );

  if (!checkPdftoppmAvailable()) {
    console.error("\n  ERROR: 'pdftoppm' not found on PATH.");
    console.error("  It's part of poppler-utils (same install as pdfimages).");
    console.error("  The executable should be in the same folder as pdfimages.exe\n");
    process.exit(1);
  }

  const pdfName = basename(pdfPath, ".pdf");
  const outDir = resolve(`extracted_images/${pdfName}`);
  mkdirSync(outDir, { recursive: true });

  if (specificPages) {
    // Render only specific pages
    console.log(`\nRendering ${specificPages.length} specific pages from: ${pdfPath}`);
    console.log(`  Pages: ${specificPages.join(", ")}\n`);

    let totalBytes = 0;
    for (const pageNum of specificPages) {
      const page = await renderSinglePage(resolve(pdfPath), pageNum, { dpi: 200 });
      if (page) {
        const filename = `page${String(page.pageNumber).padStart(3, "0")}.${page.format}`;
        writeFileSync(resolve(outDir, filename), page.data);
        const sizeKB = (page.data.length / 1024).toFixed(0);
        totalBytes += page.data.length;
        console.log(
          `  Page ${page.pageNumber}: ${page.width}x${page.height} ${page.format} (${sizeKB} KB)`
        );
      } else {
        console.log(`  Page ${pageNum}: failed to render`);
      }
    }
    console.log(`\n  Total: ${(totalBytes / 1024 / 1024).toFixed(1)} MB`);
  } else {
    // Render ALL pages
    console.log(`\nRendering all pages from: ${pdfPath}`);
    console.log("  (this will take a few minutes for 300+ page books...)\n");

    const pages = await renderPdfPages(resolve(pdfPath), { dpi: 150 });

    console.log(`  Pages rendered: ${pages.length}`);
    let totalBytes = 0;
    for (const page of pages) {
      totalBytes += page.data.length;
      const filename = `page${String(page.pageNumber).padStart(3, "0")}.${page.format}`;
      writeFileSync(resolve(outDir, filename), page.data);
    }

    console.log(`  Total size: ${(totalBytes / 1024 / 1024).toFixed(1)} MB`);

    if (pages.length > 0) {
      console.log(`  Resolution: ${pages[0].width}x${pages[0].height}`);
    }

    // Size distribution
    const sizes = pages.map((p) => p.data.length);
    const avgKB = Math.round(sizes.reduce((a, b) => a + b, 0) / sizes.length / 1024);
    const maxKB = Math.round(Math.max(...sizes) / 1024);
    const minKB = Math.round(Math.min(...sizes) / 1024);
    console.log(`  Per-page size: avg ${avgKB} KB, min ${minKB} KB, max ${maxKB} KB`);

    // Identify "art-heavy" pages (significantly larger than average = more image content)
    const threshold = avgKB * 1.5;
    const artPages = pages
      .filter((p) => p.data.length / 1024 > threshold)
      .map((p) => p.pageNumber);

    console.log(`\n  Art-heavy pages (>${Math.round(threshold)} KB): ${artPages.length} pages`);
    if (artPages.length > 0 && artPages.length <= 30) {
      console.log(`  Pages: ${artPages.join(", ")}`);
    } else if (artPages.length > 30) {
      console.log(`  First 30: ${artPages.slice(0, 30).join(", ")}...`);
    }
  }

  console.log(`\n  Saved to: ${outDir}/`);
  console.log("\nDone.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
