/**
 * POST /api/library/save
 * 
 * Downloads a fal CDN image or video URL to forge-output/ on disk,
 * inserts a record into the local SQLite DB, and returns the record.
 * 
 * Body:
 *   url           — fal CDN URL to download
 *   type          — 'image' | 'video'
 *   prompt, negative_prompt, model, width, height, steps, cfg, seed
 *   artist_ids    — string[]
 *   vibe_ids      — string[]
 *   recraft_style — string
 *   face_swapped  — boolean
 *   video_model, video_prompt, duration  — video only
 *   source_image_urls — string[] of image URLs used as input for video
 */

import { NextRequest, NextResponse } from "next/server";
import path from "path";
import fs from "fs";
import { insertGeneration, findByOriginalUrl } from "@/lib/localDb";

const OUTPUT_DIR = path.join(process.cwd(), "forge-output");

function nanoid(len = 12): string {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  let id = "";
  for (let i = 0; i < len; i++) id += chars[Math.floor(Math.random() * chars.length)];
  return id;
}

function formatDate(ms: number): string {
  const d = new Date(ms);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("");
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      url,
      type = "image",
      prompt = "",
      negative_prompt = "",
      model = "",
      artist_ids = [],
      vibe_ids = [],
      recraft_style = "",
      width = 0,
      height = 0,
      steps = 0,
      cfg = 0,
      seed = 0,
      face_swapped = false,
      video_model = "",
      video_prompt = "",
      duration = 0,
      source_image_urls = [],
      approximate_cost = null,
    } = body;

    if (!url) return NextResponse.json({ error: "url required" }, { status: 400 });

    // Check for duplicate
    const existing = findByOriginalUrl(url);
    if (existing) {
      return NextResponse.json({ success: true, record: existing, duplicate: true });
    }

    // Ensure output dir exists
    if (!fs.existsSync(OUTPUT_DIR)) fs.mkdirSync(OUTPUT_DIR, { recursive: true });

    // Download the file
    const dlRes = await fetch(url);
    if (!dlRes.ok) {
      return NextResponse.json({ error: `Download failed: ${dlRes.status}` }, { status: 502 });
    }
    const buffer = Buffer.from(await dlRes.arrayBuffer());

    // Determine extension
    const contentType = dlRes.headers.get("content-type") || "";
    let ext = type === "video" ? "mp4" : "png";
    if (contentType.includes("jpeg") || contentType.includes("jpg")) ext = "jpg";
    else if (contentType.includes("webp")) ext = "webp";
    else if (contentType.includes("mp4") || contentType.includes("video")) ext = "mp4";

    const id       = nanoid();
    const now      = Date.now();
    const dateStr  = formatDate(now);
    const seedPart = seed ? `_s${seed}` : "";
    const modelSlug = model.replace(/[^a-z0-9]/gi, "-").toLowerCase().slice(0, 20);
    const filename = `${dateStr}_${modelSlug}${seedPart}_${id}.${ext}`;
    const filePath = path.join(OUTPUT_DIR, filename);
    const relPath  = `forge-output/${filename}`;

    fs.writeFileSync(filePath, buffer);

    const record = insertGeneration({
      id,
      created_at:     now,
      type:           type as "image" | "video",
      prompt,
      negative_prompt,
      model,
      artist_ids,
      vibe_ids,
      recraft_style,
      width,
      height,
      steps,
      cfg,
      seed,
      face_swapped,
      video_model,
      video_prompt,
      duration,
      source_image_urls,
      file_path:        relPath,
      file_size:        buffer.length,
      original_url:     url,
      approximate_cost: approximate_cost != null ? Number(approximate_cost) : null,
    });

    return NextResponse.json({ success: true, record });
  } catch (err: any) {
    console.error("[library/save]", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
