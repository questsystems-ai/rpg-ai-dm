import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;

/**
 * POST /api/image-prompt
 * Generate a Stable Diffusion / SDXL prompt for a character, monster, item, or encounter.
 *
 * Body: { type, data }
 *   type: "character_portrait" | "monster" | "item" | "weapon" | "encounter_scene"
 *   data: relevant context (character object, monster name, item description, etc.)
 */
export async function POST(req: NextRequest) {
  try {
    const { type, data } = await req.json();

    if (!type || !data) {
      return NextResponse.json(
        { error: "type and data required" },
        { status: 400 }
      );
    }

    if (!ANTHROPIC_API_KEY) {
      return NextResponse.json(
        { error: "ANTHROPIC_API_KEY not configured" },
        { status: 500 }
      );
    }

    const systemPrompt = `You generate high-quality image generation prompts optimized for FLUX.1 and SDXL models.

FLUX.1 has EXCELLENT prompt adherence — describe exactly what you want in clear, natural language and it will render it accurately. Unlike SDXL, FLUX does NOT need negative prompts, emphasis syntax, or special tricks. Just describe the scene clearly.

For FANTASY RPG art style, use descriptive phrases like:
- "oil painting style, classic fantasy illustration, dramatic lighting"
- "painterly, rich colors, heroic fantasy art, detailed brushwork"
- "dark fantasy illustration, atmospheric, chiaroscuro lighting"
- "epic fantasy book cover art, vivid colors, detailed"

You can reference classic TSR/D&D illustrators for style cues (works with both FLUX and SDXL):
- Clyde Caldwell — dramatic compositions, rich colors, beautiful heroic figures
- Larry Elmore — the definitive D&D look, warm earthy tones, naturalistic fantasy
- Jeff Easley — bold compositions, dramatic action, vivid monsters
- Brom — dark, gritty, atmospheric, muted palette, haunting portraits
- Frank Frazetta — primal energy, dynamic musculature, savage combat

Prompt structure (front-load the most important elements):
1. Subject with key details (what they're HOLDING or DOING first)
2. Character appearance and clothing
3. Art style reference
4. Lighting and mood
5. Quality: "masterpiece, best quality, highly detailed"

WEAPON RULES — be very specific about weapons:
- MACE: "holding a heavy flanged mace with a short wooden handle and a round metal crushing head covered in flanges, NOT a sword"
- STAFF: "gripping a tall wooden quarterstaff, a long straight wooden pole"
- BOW: "drawing a curved wooden longbow with a taut bowstring"
- SWORD: "wielding a long steel sword with a straight blade and metal crossguard"
- AXE: "holding a battleaxe with a broad curved cutting edge on a wooden haft"
- Always describe the weapon's PHYSICAL SHAPE, not just its name

For SDXL mode, also generate a negative_prompt. For FLUX mode, set negative_prompt to empty string.

Keep prompts under 150 words — focused prompts work best.

Respond with ONLY a JSON object:
{
  "prompt": "the prompt text",
  "negative_prompt": "things to avoid (for SDXL) or empty string (for FLUX)",
  "style_tags": "comma separated style tags"
}`;

    let userPrompt = "";

    switch (type) {
      case "character_portrait":
        userPrompt = `Generate a portrait prompt for this RPG character:
Name: ${data.name}
Race: ${data.race}
Class: ${data.class}
Level: ${data.level}
Alignment: ${data.alignment || "unspecified"}
Appearance: ${data.appearance || "not described"}
Equipment: ${JSON.stringify(data.inventory || data.weapon_details || [])}
Backstory context: ${(data.backstory || "").slice(0, 300)}

Create a dramatic half-body character portrait in classic fantasy art style.
Start the prompt with what they're HOLDING (their primary weapon or item), then describe their appearance.
Be very specific about weapon shapes — describe the physical form, not just the name.`;
        break;

      case "monster":
        userPrompt = `Generate an image prompt for this RPG monster:
Name: ${data.name}
Description: ${data.description || "classic D&D monster"}
Setting: ${data.setting || "dark dungeon"}
HD/CR: ${data.hd || data.cr || "unknown"}

Create a dramatic, menacing illustration. Show the creature in its natural environment or lair.
Use Jeff Easley style for classic D&D monsters, or Brom for darker/horror creatures.
Include "art by [chosen artist], oil painting, fantasy illustration, masterpiece, best quality" in the prompt.`;
        break;

      case "item":
      case "weapon":
        userPrompt = `Generate an image prompt for this fantasy RPG ${type}:
Name: ${data.name}
Type: ${data.type || data.category || type}
Description: ${data.description || ""}
Magical properties: ${data.magical || "none"}

Create a detailed painted illustration of this item on a dark background, like a game inventory close-up.
Show the item clearly — its materials, craftsmanship, any magical glow or runes.
${data.name.includes("+") ? `This is a magical item — show a subtle magical aura or glow appropriate to its power level.` : ""}
Style: painted fantasy illustration, dramatic lighting, rich detail, dark moody background.
Keep the focus tight on the item itself.`;
        break;

      case "encounter_scene":
        userPrompt = `Generate a dynamic SDXL encounter scene prompt:
Party: ${JSON.stringify(data.party?.map((c: any) => `${c.name} the ${c.race} ${c.class}`) || [])}
Enemies: ${JSON.stringify(data.enemies || [])}
Setting: ${data.setting || "dungeon room"}
Action: ${data.action || "combat encounter"}

Create a dramatic wide-angle battle scene. Show the party facing the enemies. Dynamic poses, spell effects, dramatic lighting.
Use Larry Elmore style for epic heroic scenes, Keith Parkinson for environmental grandeur, or Clyde Caldwell for dramatic action with dragons.
Include "art by [chosen artist], oil painting, fantasy illustration, epic battle scene, masterpiece, best quality" in the prompt.`;
        break;

      default:
        return NextResponse.json({ error: "Unknown type" }, { status: 400 });
    }

    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": ANTHROPIC_API_KEY!,
        "content-type": "application/json",
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1024,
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

    let result: any;
    try {
      result = JSON.parse(cleaned);
    } catch {
      const match = cleaned.match(/\{[\s\S]*\}/);
      if (match) result = JSON.parse(match[0]);
      else result = { prompt: cleaned, negative_prompt: "", style_tags: "" };
    }

    // Cache the prompt if we have a reference key
    if (data.cache_key) {
      try {
        await supabaseAdmin
          .from("image_cache")
          .upsert({
            image_type: type,
            reference_key: data.cache_key,
            game_system: data.game_system || "ad&d-2e",
            prompt: result.prompt,
          }, { onConflict: "image_type,reference_key,game_system" });
      } catch {
        // best effort — don't fail the whole request if cache write fails
      }
    }

    return NextResponse.json(result);
  } catch (err: any) {
    console.error("Image prompt error:", err);
    return NextResponse.json(
      { error: err.message || "Prompt generation failed" },
      { status: 500 }
    );
  }
}
