import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export const runtime = "nodejs";

/**
 * GET /api/documents
 * Returns all ingested documents with their page/chunk counts and job status.
 */
export async function GET() {
  // Get all documents
  const { data: docs, error: docErr } = await supabaseAdmin
    .from("documents")
    .select("id, title, doc_type, page_count, created_at")
    .order("created_at", { ascending: false })
    .limit(200);

  if (docErr) {
    console.error("Documents query error:", docErr);
    return NextResponse.json({ error: docErr.message }, { status: 500 });
  }

  if (!docs || docs.length === 0) {
    return NextResponse.json([]);
  }

  // Get chunk counts per document in one query
  const docIds = docs.map((d) => d.id);
  const chunkMap: Record<string, number> = {};

  for (const docId of docIds) {
    const { count, error } = await supabaseAdmin
      .from("chunks")
      .select("id", { count: "exact", head: true })
      .eq("doc_id", docId);

    if (!error) {
      chunkMap[docId] = count ?? 0;
    }
  }

  // Get latest job status per document
  const { data: jobs } = await supabaseAdmin
    .from("ingest_jobs")
    .select("doc_id, status, error")
    .in("doc_id", docIds)
    .order("created_at", { ascending: false });

  const jobMap: Record<string, { status: string; error?: string }> = {};
  for (const job of jobs || []) {
    // First seen = most recent (ordered desc)
    if (!jobMap[job.doc_id]) {
      jobMap[job.doc_id] = { status: job.status, error: job.error ?? undefined };
    }
  }

  const result = docs.map((doc) => ({
    ...doc,
    chunk_count: chunkMap[doc.id] ?? 0,
    ingest_status: jobMap[doc.id]?.status ?? "unknown",
    ingest_error: jobMap[doc.id]?.error ?? null,
  }));

  return NextResponse.json(result);
}

/**
 * DELETE /api/documents?docId=xxx
 * Deletes a document and all its related data (pages, chunks, jobs, storage file).
 * Cascade deletes handle pages, chunks, and jobs via FK constraints.
 */
export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url);
  const docId = searchParams.get("docId");

  if (!docId) {
    return NextResponse.json({ error: "docId required" }, { status: 400 });
  }

  // Get storage path before deleting the row
  const { data: doc } = await supabaseAdmin
    .from("documents")
    .select("storage_bucket, storage_path")
    .eq("id", docId)
    .single();

  // Delete the document row (cascades to pages, chunks, jobs, maps)
  const { error: delErr } = await supabaseAdmin
    .from("documents")
    .delete()
    .eq("id", docId);

  if (delErr) {
    return NextResponse.json(
      { error: "Failed to delete document", detail: delErr.message },
      { status: 500 }
    );
  }

  // Clean up storage file (best effort)
  if (doc?.storage_bucket && doc?.storage_path) {
    await supabaseAdmin.storage
      .from(doc.storage_bucket)
      .remove([doc.storage_path])
      .catch(() => {});
  }

  return NextResponse.json({ deleted: docId });
}
