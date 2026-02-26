/**
 * POST /api/library/upload
 * 
 * Accepts a multipart file upload (image or video), saves it to forge-output/,
 * and returns a local URL that the animate route can use.
 * 
 * The file is saved to forge-output/uploads/ so it can be served by Next.js
 * via the /api/library/file/[...path] route below, OR you can configure
 * Next.js to serve static files from forge-output/.
 * 
 * Returns: { url, file_path, filename }
 */

import { NextRequest, NextResponse } from "next/server";
import path from "path";
import fs from "fs";

const UPLOAD_DIR = path.join(process.cwd(), "forge-output", "uploads");

function nanoid(len = 10): string {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  let id = "";
  for (let i = 0; i < len; i++) id += chars[Math.floor(Math.random() * chars.length)];
  return id;
}

export async function POST(req: NextRequest) {
  try {
    if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) return NextResponse.json({ error: "No file provided" }, { status: 400 });

    const buffer   = Buffer.from(await file.arrayBuffer());
    const origName = file.name || "upload";
    const ext      = origName.split(".").pop()?.toLowerCase() || "png";
    const allowed  = ["jpg", "jpeg", "png", "webp", "gif", "avif", "mp4", "webm"];

    if (!allowed.includes(ext)) {
      return NextResponse.json({ error: `File type .${ext} not allowed` }, { status: 400 });
    }

    const filename = `upload_${Date.now()}_${nanoid()}.${ext}`;
    const filePath = path.join(UPLOAD_DIR, filename);
    fs.writeFileSync(filePath, buffer);

    // Return a URL the server can use — served via /api/library/file/uploads/[filename]
    const url = `/api/library/file/uploads/${filename}`;

    return NextResponse.json({ url, file_path: `forge-output/uploads/${filename}`, filename });
  } catch (err: any) {
    console.error("[library/upload]", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
