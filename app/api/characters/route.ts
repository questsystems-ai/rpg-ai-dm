import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

/**
 * GET /api/characters — list all characters, optionally filtered by game_system
 */
export async function GET(req: NextRequest) {
  const system = req.nextUrl.searchParams.get("system");

  let query = supabaseAdmin
    .from("characters")
    .select("*")
    .order("game_system")
    .order("name");

  if (system) {
    query = query.eq("game_system", system);
  }

  const { data, error } = await query.limit(500);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Group by game_system
  const grouped: Record<string, any[]> = {};
  for (const char of data || []) {
    const sys = char.game_system || "unknown";
    if (!grouped[sys]) grouped[sys] = [];
    grouped[sys].push(char);
  }

  return NextResponse.json({ characters: data || [], grouped });
}

/**
 * POST /api/characters — create a new character
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const required = ["name", "class", "race"];
    for (const field of required) {
      if (!body[field]) {
        return NextResponse.json(
          { error: `${field} is required` },
          { status: 400 }
        );
      }
    }

    const char = {
      name: body.name,
      class: body.class,
      race: body.race,
      level: body.level ?? 1,
      hp_current: body.hp_current ?? body.hp_max ?? 10,
      hp_max: body.hp_max ?? 10,
      ac: body.ac ?? 10,
      thac0: body.thac0 ?? 20,
      stats: body.stats ?? {},
      inventory: body.inventory ?? [],
      spells: body.spells ?? [],
      conditions: body.conditions ?? [],
      notes: body.notes ?? null,
      game_system: body.game_system ?? "ad&d-2e",
      backstory: body.backstory ?? null,
      portrait_url: body.portrait_url ?? null,
      portrait_prompt: body.portrait_prompt ?? null,
      weapon_details: body.weapon_details ?? [],
      item_details: body.item_details ?? [],
      proficiencies: body.proficiencies ?? [],
      alignment: body.alignment ?? null,
      deity: body.deity ?? null,
      age: body.age ?? null,
      height: body.height ?? null,
      weight_lbs: body.weight_lbs ?? null,
      appearance: body.appearance ?? null,
    };

    const { data, error } = await supabaseAdmin
      .from("characters")
      .insert(char)
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        { error: "Failed to create character", detail: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json(data, { status: 201 });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Invalid request" },
      { status: 400 }
    );
  }
}
