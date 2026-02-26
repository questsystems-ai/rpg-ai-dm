import { NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { runIngestionPipeline } from "@/lib/ingest/pipeline";

export const runtime = "nodejs";
export const maxDuration = 300;

/**
 * Auto-detect document type from filename.
 */
function detectDocType(filename: string): string {
  const lower = filename.toLowerCase().replace(/[_\-\.]/g, " ");

  // Core rulebooks
  const rulebookPatterns = [
    /player'?s?\s*handbook/, /\bphb\b/,
    /dungeon\s*master'?s?\s*guide/, /\bdmg\b/,
    /monstrous\s*(manual|compendium)/, /monster\s*manual/,
    /oriental\s*adventures/, /unearthed\s*arcana/,
    /tome\s*of\s*magic/,
    /complete\s*(fighter|thief|wizard|priest|bard|ranger|paladin|ninja|druid|barbarian)/,
    /arms\s*and\s*equipment/, /book\s*of\s*artifacts/,
    /legends\s*&?\s*lore/, /deities\s*&?\s*demigods/,
    /fiend\s*folio/, /\brulebook\b/, /\brules\b/, /\bcore\s*rules\b/,
    /heroes\s*unlimited/, /ninjas\s*&?\s*superspies/,
    /teenage\s*mutant/, /robotech/, /rifts/,
    /\bgurps\b/, /shadowrun/, /call\s*of\s*cthulhu/,
  ];
  for (const re of rulebookPatterns) {
    if (re.test(lower)) return "rulebook";
  }

  // Adventure modules — TSR/WotC codes: FA1, I6, T1, S3, A1, DL1, etc.
  const adventurePatterns = [
    /\b[a-z]{1,4}\d{1,2}\b/,
    /\badventure\b/, /\bmodule\b/, /\bquest\b/,
    /night\s*below/, /halls\s*of/, /temple\s*of/, /tomb\s*of/,
    /keep\s*on/, /ravenloft/, /expedition/, /against\s*the/,
    /dragon\s*lance/, /dragonlance/,
  ];
  for (const re of adventurePatterns) {
    if (re.test(lower)) return "adventure";
  }

  // Campaign settings
  const settingPatterns = [
    /forgotten\s*realms/, /greyhawk/, /dark\s*sun/,
    /spelljammer/, /planescape/, /birthright/,
    /al.?qadim/, /campaign\s*setting/, /\bgazetteer\b/,
  ];
  for (const re of settingPatterns) {
    if (re.test(lower)) return "setting";
  }

  return "unknown";
}

/**
 * Clean a PDF filename into a readable title.
 */
function cleanTitle(filename: string): string {
  return filename
    .replace(/\.pdf$/i, "")
    .replace(/[_\-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Upload with one retry on transient failure.
 */
async function uploadWithRetry(
  bucket: string,
  path: string,
  data: Uint8Array,
  contentType: string
): Promise<{ error: any }> {
  for (let attempt = 0; attempt < 2; attempt++) {
    const { error } = await supabaseAdmin.storage
      .from(bucket)
      .upload(path, data, { contentType, upsert: true });

    if (!error) return { error: null };

    console.error(`Storage upload attempt ${attempt + 1} failed:`, error.message);
    if (attempt === 0) await new Promise((r) => setTimeout(r, 1500));
    else return { error };
  }
  return { error: new Error("Upload failed after retries") };
}

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const file = form.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Missing file" }, { status: 400 });
    }

    if (file.type !== "application/pdf") {
      return NextResponse.json(
        { error: "Only PDFs are supported" },
        { status: 400 }
      );
    }

    const filename = file.name || `upload-${Date.now()}.pdf`;
    const docType = detectDocType(filename);
    const title = cleanTitle(filename);

    // ── Duplicate detection ──
    // Check if a document with the same title already exists
    const { data: existing } = await supabaseAdmin
      .from("documents")
      .select("id, title, doc_type, page_count")
      .eq("title", title)
      .limit(1);

    if (existing && existing.length > 0) {
      return NextResponse.json(
        {
          error: "Document already uploaded",
          detail: `"${existing[0].title}" is already ingested (${existing[0].page_count ?? "?"} pages). Delete it first if you want to re-upload.`,
          existingDocId: existing[0].id,
        },
        { status: 409 }
      );
    }

    const jobId = uuidv4();
    const docId = uuidv4();
    const storagePath = `raw_pdfs/${docId}/${filename}`;

    const arrayBuffer = await file.arrayBuffer();
    const fileBytes = new Uint8Array(arrayBuffer);

    if (fileBytes.byteLength > 100 * 1024 * 1024) {
      return NextResponse.json(
        { error: "File too large. Maximum size is 100MB." },
        { status: 413 }
      );
    }

    // Ensure "assets" bucket exists and has correct size limit
    try {
      await supabaseAdmin.storage.createBucket("assets", {
        public: false,
        fileSizeLimit: 104857600, // 100MB
      });
    } catch {
      // Bucket already exists — update its size limit
      try {
        await supabaseAdmin.storage.updateBucket("assets", {
          public: false,
          fileSizeLimit: 104857600,
        });
      } catch {
        // Best effort — may not have permissions
      }
    }

    // Upload PDF to storage
    const { error: upErr } = await uploadWithRetry(
      "assets",
      storagePath,
      fileBytes,
      "application/pdf"
    );

    if (upErr) {
      console.error("Storage upload failed after retry:", upErr);
      return NextResponse.json(
        {
          error: "Storage upload failed",
          detail: typeof upErr === "object" ? (upErr.message || JSON.stringify(upErr)) : String(upErr),
          hint: 'If this persists, check that the "assets" bucket exists in Supabase Dashboard → Storage.',
        },
        { status: 500 }
      );
    }

    // Create document row
    const { error: docErr } = await supabaseAdmin.from("documents").insert({
      id: docId,
      title,
      doc_type: docType,
      storage_bucket: "assets",
      storage_path: storagePath,
    });

    if (docErr) {
      return NextResponse.json(
        { error: "Failed to create document record", detail: docErr.message },
        { status: 500 }
      );
    }

    // Create job row
    const { error: jobErr } = await supabaseAdmin.from("ingest_jobs").insert({
      id: jobId,
      doc_id: docId,
      status: "queued",
      detail: { filename, title, docType },
    });

    if (jobErr) {
      return NextResponse.json(
        { error: "Failed to create job", detail: jobErr.message },
        { status: 500 }
      );
    }

    // Kick off ingestion (fire-and-forget)
    runIngestionPipeline({
      jobId,
      docId,
      storageBucket: "assets",
      storagePath,
    }).catch(async (e) => {
      console.error("Ingestion pipeline failed:", e);
      await supabaseAdmin
        .from("ingest_jobs")
        .update({
          status: "failed",
          error: String(e?.message ?? e),
          finished_at: new Date().toISOString(),
        })
        .eq("id", jobId);
    });

    return NextResponse.json({ jobId, docId, title, docType });
  } catch (err: any) {
    console.error("Ingest route error:", err);
    return NextResponse.json(
      { error: "Internal error", detail: err?.message },
      { status: 500 }
    );
  }
}
