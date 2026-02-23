import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;

/**
 * POST /api/characters/transmute
 * Convert a character from one game system to another.
 * Body: { characterId, targetSystem }
 */
export async function POST(req: NextRequest) {
  try {
    const { characterId, targetSystem } = await req.json();

    if (!characterId || !targetSystem) {
      return NextResponse.json(
        { error: "characterId and targetSystem required" },
        { status: 400 }
      );
    }

    if (!ANTHROPIC_API_KEY) {
      return NextResponse.json(
        { error: "ANTHROPIC_API_KEY not configured" },
        { status: 500 }
      );
    }

    // Load the source character
    const { data: source, error: srcErr } = await supabaseAdmin
      .from("characters")
      .select("*")
      .eq("id", characterId)
      .single();

    if (srcErr || !source) {
      return NextResponse.json({ error: "Character not found" }, { status: 404 });
    }

    // Build the transmutation prompt
    const systemPrompt = `You are an expert on tabletop RPG systems. You convert characters between game systems faithfully, preserving the character's essence, power level, and flavor while adapting to the target system's mechanics.

When converting, follow these principles:
- Preserve relative power level (a strong fighter stays strong)
- Map closest equivalent classes, races, and abilities
- Convert stats proportionally (e.g., Palladium's higher stat ranges map down to D&D's 3-18)
- Adapt equipment to equivalent items in the target system
- Keep backstory and personality intact
- Calculate derived stats correctly for the target system (THAC0, AC, saves, etc.)

Respond with ONLY a JSON object matching this structure:
{
  "name": "character name",
  "class": "target system class",
  "race": "target system race",
  "level": number,
  "hp_current": number,
  "hp_max": number,
  "ac": number,
  "thac0": number,
  "stats": {"str": n, "dex": n, "con": n, "int": n, "wis": n, "cha": n},
  "inventory": ["item1", "item2"],
  "spells": ["spell1"],
  "proficiencies": ["prof1"],
  "alignment": "alignment string",
  "weapon_details": [{"name": "x", "type": "melee/ranged", "damage": "1d8", "speed": 5}],
  "notes": "conversion notes — what was changed and why",
  "conversion_summary": "brief summary of the conversion"
}`;

    const userPrompt = `Convert this character from ${source.game_system} to ${targetSystem}:

SOURCE CHARACTER:
Name: ${source.name}
System: ${source.game_system}
Class: ${source.class}
Race: ${source.race}
Level: ${source.level}
HP: ${source.hp_current}/${source.hp_max}
AC: ${source.ac}
THAC0: ${source.thac0}
Stats: ${JSON.stringify(source.stats)}
Inventory: ${JSON.stringify(source.inventory)}
Spells: ${JSON.stringify(source.spells)}
Proficiencies: ${JSON.stringify(source.proficiencies || [])}
Alignment: ${source.alignment || "not set"}
Notes: ${source.notes || "none"}
Backstory: ${source.backstory || "none"}

TARGET SYSTEM: ${targetSystem}

Convert faithfully. Respond with ONLY the JSON object.`;

    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": ANTHROPIC_API_KEY,
        "content-type": "application/json",
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 2048,
        system: systemPrompt,
        messages: [{ role: "user", content: userPrompt }],
      }),
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Claude API error ${res.status}: ${text.slice(0, 300)}`);
    }

    const json = await res.json();
    const raw = json.content?.[0]?.text || "";
    const cleaned = raw.replace(/```json\s*/g, "").replace(/```/g, "").trim();

    let converted: any;
    try {
      converted = JSON.parse(cleaned);
    } catch {
      const match = cleaned.match(/\{[\s\S]*\}/);
      if (match) converted = JSON.parse(match[0]);
      else throw new Error("Failed to parse conversion result");
    }

    // Create the new character
    const newChar = {
      name: converted.name || source.name,
      class: converted.class || source.class,
      race: converted.race || source.race,
      level: converted.level || source.level,
      hp_current: converted.hp_current || converted.hp_max || source.hp_max,
      hp_max: converted.hp_max || source.hp_max,
      ac: converted.ac ?? 10,
      thac0: converted.thac0 ?? 20,
      stats: converted.stats || source.stats,
      inventory: converted.inventory || source.inventory,
      spells: converted.spells || [],
      proficiencies: converted.proficiencies || [],
      alignment: converted.alignment || source.alignment,
      conditions: [],
      notes: converted.notes || null,
      game_system: targetSystem,
      backstory: source.backstory,
      appearance: source.appearance,
      portrait_prompt: source.portrait_prompt,
      weapon_details: converted.weapon_details || [],
      item_details: source.item_details || [],
      source_system: source.game_system,
      source_data: {
        original_character_id: source.id,
        original_stats: source.stats,
        conversion_summary: converted.conversion_summary,
      },
    };

    const { data: created, error: createErr } = await supabaseAdmin
      .from("characters")
      .insert(newChar)
      .select()
      .single();

    if (createErr) {
      return NextResponse.json(
        { error: "Failed to save converted character", detail: createErr.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      character: created,
      conversion_summary: converted.conversion_summary,
    });
  } catch (err: any) {
    console.error("Transmute error:", err);
    return NextResponse.json(
      { error: err.message || "Conversion failed" },
      { status: 500 }
    );
  }
}
