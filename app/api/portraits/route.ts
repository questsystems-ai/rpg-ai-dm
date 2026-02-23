import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

/**
 * GET /api/portraits — list all portrait images from image_cache
 * Optional query params: ?type=character_portrait&system=ad%26d-2e
 */
export async function GET(req: NextRequest) {
  const type = req.nextUrl.searchParams.get("type") || "character_portrait";
  const system = req.nextUrl.searchParams.get("system");

  let query = supabaseAdmin
    .from("image_cache")
    .select("*")
    .eq("image_type", type)
    .order("created_at", { ascending: false })
    .limit(200);

  if (system) {
    query = query.eq("game_system", system);
  }

  const { data, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ portraits: data || [] });
}

/**
 * DELETE /api/portraits?id=<image_cache_id>
 * Deletes a portrait from cache and storage.
 */
export async function DELETE(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "id required" }, { status: 400 });
  }

  // Get the entry first to find storage path
  const { data: entry } = await supabaseAdmin
    .from("image_cache")
    .select("*")
    .eq("id", id)
    .single();

  if (!entry) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }

  // Delete from Supabase storage if it's a storage path (not a CDN URL)
  if (entry.storage_path && !entry.storage_path.startsWith("http")) {
    try {
      await supabaseAdmin.storage.from("images").remove([entry.storage_path]);
    } catch {
      // best effort
    }
  }

  // Delete from cache table
  const { error } = await supabaseAdmin.from("image_cache").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ deleted: true });
}
