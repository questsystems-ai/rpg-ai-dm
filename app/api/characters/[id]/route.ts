import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

/**
 * GET /api/characters/[id]
 */
export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { data, error } = await supabaseAdmin
    .from("characters")
    .select("*")
    .eq("id", params.id)
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Character not found" }, { status: 404 });
  }

  // Get campaigns this character is in
  const { data: campaigns } = await supabaseAdmin
    .from("campaign_characters")
    .select("campaign_id, is_active, joined_at, campaigns(id, name)")
    .eq("character_id", params.id);

  return NextResponse.json({ ...data, campaigns: campaigns || [] });
}

/**
 * PATCH /api/characters/[id] — update character fields
 */
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json();

    // Whitelist updatable fields
    const allowed = [
      "name", "class", "race", "level", "hp_current", "hp_max",
      "ac", "thac0", "stats", "inventory", "spells", "conditions",
      "notes", "game_system", "backstory", "portrait_url", "portrait_prompt",
      "weapon_details", "item_details", "proficiencies", "alignment",
      "deity", "age", "height", "weight_lbs", "appearance",
      "source_system", "source_data",
    ];

    const updates: Record<string, any> = {};
    for (const key of allowed) {
      if (key in body) updates[key] = body[key];
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: "No valid fields to update" }, { status: 400 });
    }

    const { data, error } = await supabaseAdmin
      .from("characters")
      .update(updates)
      .eq("id", params.id)
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        { error: "Update failed", detail: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json(data);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}

/**
 * DELETE /api/characters/[id]
 */
export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { error } = await supabaseAdmin
    .from("characters")
    .delete()
    .eq("id", params.id);

  if (error) {
    return NextResponse.json(
      { error: "Delete failed", detail: error.message },
      { status: 500 }
    );
  }

  return NextResponse.json({ deleted: params.id });
}
