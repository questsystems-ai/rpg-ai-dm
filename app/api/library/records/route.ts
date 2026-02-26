/**
 * GET  /api/library/records  — list/search generations
 * Query params: search, model, artist, type, starred, tag, limit, offset
 */

import { NextRequest, NextResponse } from "next/server";
import { listGenerations, getDistinctModels, getDistinctArtists } from "@/lib/localDb";

export async function GET(req: NextRequest) {
  try {
    const p       = req.nextUrl.searchParams;
    const ptRaw   = p.get("prompt_terms");
    const prompt_terms = ptRaw ? ptRaw.split(",").map(s => s.trim()).filter(Boolean) : undefined;
    const result  = listGenerations({
      search:  p.get("search")  || undefined,
      model:   p.get("model")   || undefined,
      artist:  p.get("artist")  || undefined,
      type:    (p.get("type")   || undefined) as any,
      starred: p.get("starred") === "1" ? true : undefined,
      tag:     p.get("tag")     || undefined,
      prompt_terms,
      limit:   p.get("limit")  ? parseInt(p.get("limit")!)  : 60,
      offset:  p.get("offset") ? parseInt(p.get("offset")!) : 0,
    });
    const models  = getDistinctModels();
    const artists = getDistinctArtists();
    return NextResponse.json({ ...result, models, artists });
  } catch (err: any) {
    console.error("[library/records GET]", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
