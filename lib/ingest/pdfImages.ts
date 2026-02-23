/**
 * PDF Image Extraction — Page Rendering Approach
 *
 * Instead of extracting raw embedded image objects (which come out
 * color-inverted and chopped into tiles), we render each page as
 * a high-res image using pdftoppm. This gives us:
 * - Correct colors (PDF renderer applies all transforms)
 * - Complete images (no tiling artifacts)
 * - Exact visual match to what you see in a PDF viewer
 *
 * For the D&D books, this means full-page art, inline illustrations,
 * and maps all come out exactly as they appear.
 *
 * Requires: pdftoppm from poppler-utils (same install as pdfimages)
 */

import { execSync, execFileSync } from "child_process";
import { readFileSync, readdirSync, mkdtempSync, rmSync } from "fs";
import { join } from "path";
import { tmpdir } from "os";

export type RenderedPage = {
  pageNumber: number;
  format: string;
  width: number;
  height: number;
  data: Buffer;
};

/**
 * Check if pdftoppm is available.
 */
export function checkPdftoppmAvailable(): boolean {
  try {
    execSync("pdftoppm -v", { stdio: "pipe", timeout: 5000 });
    return true;
  } catch {
    // pdftoppm -v outputs to stderr, so it "fails" but is actually present
    try {
      execSync("pdftoppm -h", { stdio: "pipe", timeout: 5000 });
      return true;
    } catch (e: any) {
      // If stderr contains "pdftoppm version", it's installed
      if (e.stderr && e.stderr.toString().includes("pdftoppm")) return true;
      return false;
    }
  }
}

/**
 * Render all pages of a PDF as JPEG images.
 *
 * @param pdfPath - Path to the PDF file on disk
 * @param opts - Rendering options
 */
export async function renderPdfPages(
  pdfPath: string,
  opts: {
    dpi?: number;
    firstPage?: number;
    lastPage?: number;
    format?: "jpg" | "png";
  } = {}
): Promise<RenderedPage[]> {
  const dpi = opts.dpi ?? 150;
  const format = opts.format ?? "jpg";
  const tempDir = mkdtempSync(join(tmpdir(), "pdf-render-"));

  try {
    const args = [
      `-${format === "jpg" ? "jpeg" : "png"}`,
      "-r", String(dpi),
    ];

    if (opts.firstPage) args.push("-f", String(opts.firstPage));
    if (opts.lastPage) args.push("-l", String(opts.lastPage));

    args.push(pdfPath, join(tempDir, "page"));

    execFileSync("pdftoppm", args, {
      stdio: "pipe",
      timeout: 300000, // 5 min for large PDFs
    });

    // Read rendered files
    const files = readdirSync(tempDir).sort();
    const pages: RenderedPage[] = [];

    for (const file of files) {
      // pdftoppm output: page-01.jpg, page-02.jpg, etc.
      const ext = format === "jpg" ? "jpg" : "png";
      const match = file.match(/page-(\d+)\./);
      if (!match) continue;

      const pageNumber = parseInt(match[1], 10);
      const data = readFileSync(join(tempDir, file));
      const dims = getImageDimensions(data, ext);

      pages.push({
        pageNumber,
        format: ext,
        width: dims.width,
        height: dims.height,
        data,
      });
    }

    return pages;
  } finally {
    rmSync(tempDir, { recursive: true, force: true });
  }
}

/**
 * Render specific pages only (useful for extracting art/map pages).
 */
export async function renderSinglePage(
  pdfPath: string,
  pageNumber: number,
  opts: { dpi?: number; format?: "jpg" | "png" } = {}
): Promise<RenderedPage | null> {
  const results = await renderPdfPages(pdfPath, {
    ...opts,
    firstPage: pageNumber,
    lastPage: pageNumber,
  });
  return results[0] ?? null;
}

/**
 * Get basic dimensions from image data (PNG or JPEG headers).
 */
function getImageDimensions(
  data: Buffer,
  format: string
): { width: number; height: number } {
  try {
    if (format === "png") {
      if (data.length > 24 && data[0] === 0x89 && data[1] === 0x50) {
        return {
          width: data.readUInt32BE(16),
          height: data.readUInt32BE(20),
        };
      }
    }

    if (format === "jpg" || format === "jpeg") {
      let i = 2;
      while (i < data.length - 8) {
        if (data[i] === 0xff) {
          const marker = data[i + 1];
          if (marker === 0xc0 || marker === 0xc2) {
            return {
              height: data.readUInt16BE(i + 5),
              width: data.readUInt16BE(i + 7),
            };
          }
          if (marker === 0xd8 || marker === 0xd9) {
            i += 2;
          } else {
            const len = data.readUInt16BE(i + 2);
            i += 2 + len;
          }
        } else {
          i++;
        }
      }
    }
  } catch {
    // Fall through
  }
  return { width: 0, height: 0 };
}
