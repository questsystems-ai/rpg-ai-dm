/**
 * GET /api/library/file/[...path]
 * Serves files from forge-output/ so uploaded images can be used as animate input.
 * Add this as app/api/library/file/[...path]/route.ts
 */

import { NextRequest, NextResponse } from "next/server";
import path from "path";
import fs from "fs";

export async function GET(
  req: NextRequest,
  { params }: { params: { path: string[] } }
) {
  const relativePath = params.path.join("/");
  // Security: prevent path traversal
  const filePath = path.join(process.cwd(), "forge-output", relativePath);
  const resolved = path.resolve(filePath);
  const base     = path.resolve(path.join(process.cwd(), "forge-output"));

  if (!resolved.startsWith(base)) {
    return new NextResponse("Forbidden", { status: 403 });
  }

  if (!fs.existsSync(resolved)) {
    return new NextResponse("Not found", { status: 404 });
  }

  const buffer = fs.readFileSync(resolved);
  const ext    = resolved.split(".").pop()?.toLowerCase() || "bin";
  const mimeMap: Record<string, string> = {
    png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg",
    webp: "image/webp", gif: "image/gif", avif: "image/avif",
    mp4: "video/mp4", webm: "video/webm",
  };

  return new NextResponse(buffer, {
    headers: { "Content-Type": mimeMap[ext] || "application/octet-stream" },
  });
}
