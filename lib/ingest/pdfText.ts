/**
 * Per-page text extraction using pdf-parse.
 *
 * pdf-parse wraps pdf.js internally but handles all the Node.js
 * worker/canvas setup automatically. Much more reliable in Next.js
 * server routes than raw pdfjs-dist.
 *
 * For scanned-only PDFs (images, no text layer), this will return
 * empty/near-empty text. OCR is out of scope for Stage 0.
 */

// pdf-parse doesn't have proper ESM exports, so we require it
// eslint-disable-next-line @typescript-eslint/no-require-imports
const pdfParse = require("pdf-parse");

export type PageText = {
  pageNumber: number;
  text: string;
};

export async function extractPdfTextByPage(
  pdfBuffer: Buffer
): Promise<PageText[]> {
  const pages: PageText[] = [];

  // pdf-parse's pagerender callback is called for each page.
  // We collect per-page text through it.
  let currentPage = 0;

  // First pass: get total page count and per-page text
  // pdf-parse supports a custom pagerender function
  const result = await pdfParse(pdfBuffer, {
    // Custom page renderer that captures per-page text
    pagerender: async (pageData: any) => {
      currentPage++;
      const textContent = await pageData.getTextContent();
      const strings = textContent.items
        .map((item: any) => (typeof item.str === "string" ? item.str : ""))
        .filter(Boolean);

      const text = strings.join(" ").replace(/\s+/g, " ").trim();
      pages.push({ pageNumber: currentPage, text });

      return text; // pdf-parse expects a string return
    },
  });

  // If pagerender didn't fire (shouldn't happen, but safety check),
  // fall back to the full-document text split by form feeds
  if (pages.length === 0 && result.text) {
    const rawPages = result.text.split("\f");
    for (let i = 0; i < rawPages.length; i++) {
      const text = rawPages[i].replace(/\s+/g, " ").trim();
      if (text) {
        pages.push({ pageNumber: i + 1, text });
      }
    }
  }

  return pages;
}
