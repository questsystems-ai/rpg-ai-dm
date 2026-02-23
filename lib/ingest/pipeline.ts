import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { extractPdfTextByPage } from "./pdfText";
import { chunkDocumentPages } from "./chunker";
import { embedChunks } from "./embed";

type Args = {
  jobId: string;
  docId: string;
  storageBucket: string;
  storagePath: string;
};

/**
 * Format a number[] embedding as a pgvector-compatible string.
 * pgvector expects: '[0.1,0.2,0.3,...]'
 */
function toPgVector(embedding: number[]): string {
  return `[${embedding.join(",")}]`;
}

export async function runIngestionPipeline(args: Args) {
  const { jobId, docId, storageBucket, storagePath } = args;

  // Mark job as processing
  await supabaseAdmin
    .from("ingest_jobs")
    .update({
      status: "processing",
      started_at: new Date().toISOString(),
    })
    .eq("id", jobId);

  // Download PDF from Supabase Storage
  const { data: dl, error: dlErr } = await supabaseAdmin.storage
    .from(storageBucket)
    .download(storagePath);

  if (dlErr || !dl) {
    throw new Error(`Download failed: ${dlErr?.message ?? "no data"}`);
  }

  const pdfBuffer = Buffer.from(await dl.arrayBuffer());

  // ─── Step 1: Per-page text extraction ───
  const pages = await extractPdfTextByPage(pdfBuffer);

  if (pages.length === 0) {
    throw new Error(
      "No text extracted from PDF. It may be a scanned/image-only PDF that requires OCR."
    );
  }

  // Update document with page count
  await supabaseAdmin
    .from("documents")
    .update({ page_count: pages.length })
    .eq("id", docId);

  // Insert page rows in batches
  const batchSize = 50;
  const pageRows = pages.map((p) => ({
    doc_id: docId,
    page_number: p.pageNumber,
    text: p.text,
  }));

  for (let i = 0; i < pageRows.length; i += batchSize) {
    const slice = pageRows.slice(i, i + batchSize);
    const { error } = await supabaseAdmin.from("document_pages").insert(slice);
    if (error) throw new Error(`Failed inserting pages: ${error.message}`);
  }

  // Update job progress
  await supabaseAdmin
    .from("ingest_jobs")
    .update({
      detail: { pageCount: pages.length, status: "chunking" },
    })
    .eq("id", jobId);

  // ─── Step 2: Heading-aware chunking ───
  const chunks = chunkDocumentPages(pages);

  // Update job progress
  await supabaseAdmin
    .from("ingest_jobs")
    .update({
      detail: {
        pageCount: pages.length,
        chunkCount: chunks.length,
        status: "embedding",
      },
    })
    .eq("id", jobId);

  // ─── Step 3: Generate embeddings ───
  const embedded = await embedChunks(chunks);

  // ─── Step 4: Store chunks + embeddings ───
  const chunkRows = embedded.map((c) => ({
    doc_id: docId,
    page_start: c.pageStart,
    page_end: c.pageEnd,
    content: c.content,
    embedding: toPgVector(c.embedding), // pgvector string format
    section_title: c.sectionTitle,
    meta: c.meta,
  }));

  for (let i = 0; i < chunkRows.length; i += batchSize) {
    const slice = chunkRows.slice(i, i + batchSize);
    const { error } = await supabaseAdmin.from("chunks").insert(slice);
    if (error) throw new Error(`Failed inserting chunks: ${error.message}`);
  }

  // ─── Done ───
  await supabaseAdmin
    .from("ingest_jobs")
    .update({
      status: "done",
      finished_at: new Date().toISOString(),
      detail: {
        pageCount: pages.length,
        chunkCount: chunks.length,
      },
    })
    .eq("id", jobId);
}
