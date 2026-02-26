/**
 * PATCH /api/library/records/[id]  — update starred, tags, notes
 * DELETE /api/library/records/[id] — delete record + file
 */

import { NextRequest, NextResponse } from "next/server";
import path from "path";
import fs from "fs";
import { updateGeneration, deleteGeneration } from "@/lib/localDb";

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const patch = await req.json();
    updateGeneration(params.id, patch);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const filePath = deleteGeneration(params.id);
    if (filePath) {
      const abs = path.join(process.cwd(), filePath);
      if (fs.existsSync(abs)) fs.unlinkSync(abs);
    }
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
