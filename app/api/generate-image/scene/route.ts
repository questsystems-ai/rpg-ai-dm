import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;

/**
 * POST /api/generate-image/scene
 * Generate an encounter scene image.
 * Two-step: 1) Claude generates prompt from game context, 2) calls /api/generate-image
 *
 * Body: {
 *   campaignId: string,
 *   narrative?: string,           // The DM's narration to illustrate
 *   party?: { name, race, class, appearance }[],
 *   enemies?: string[],
 *   setting?: string,
 *   action?: string,              // "combat", "exploration", "social", "puzzle"
 *   force_regenerate?: boolean,
 * }
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      campaignId,
      narrative,
      party,
      enemies,
      setting,
      action = "exploration",
      force_regenerate = false,
    } = body;

    if (!campaignId && !narrative) {
      return NextResponse.json(
        { error: "campaignId or narrative required" },
        { status: 400 }
      );
    }

    // ── 1. Build context ──
    let partyData = party || [];
    let sceneNarrative = narrative || "";
    let sceneSetting = setting || "";

    // If campaignId provided, load context from DB
    if (campaignId && (!party || !narrative)) {
      const { data: campaign } = await supabaseAdmin
        .from("campaigns")
        .select("*")
        .eq("id", campaignId)
        .single();

      if (campaign) {
        // Load party characters
        if (!party || party.length === 0) {
          const { data: joinedChars } = await supabaseAdmin
            .from("campaign_characters")
            .select("character_id")
            .eq("campaign_id", campaignId)
            .eq("is_active", true);

          if (joinedChars && joinedChars.length > 0) {
            const { data: chars } = await supabaseAdmin
              .from("characters")
              .select("name, race, class, appearance, weapon_details")
              .in("id", joinedChars.map((j) => j.character_id));
            partyData = chars || [];
          } else {
            const { data: chars } = await supabaseAdmin
              .from("characters")
              .select("name, race, class, appearance, weapon_details")
              .eq("campaign_id", campaignId);
            partyData = chars || [];
          }
        }

        // Load current map/room for setting
        if (!setting && campaign.current_map_id) {
          const { data: mapRow } = await supabaseAdmin
            .from("maps")
            .select("map_name, rooms")
            .eq("id", campaign.current_map_id)
            .single();

          if (mapRow && campaign.current_room_id) {
            const room = (mapRow.rooms || []).find(
              (r: any) => r.id === campaign.current_room_id
            );
            sceneSetting = `${mapRow.map_name}${room ? ` — ${room.name}: ${room.description || ""}` : ""}`;
          }
        }

        // Get the most recent narrative if not provided
        if (!narrative) {
          const { data: lastTurn } = await supabaseAdmin
            .from("turns")
            .select("dm_response")
            .eq("campaign_id", campaignId)
            .order("turn_number", { ascending: false })
            .limit(1);

          if (lastTurn?.[0]) {
            sceneNarrative = lastTurn[0].dm_response.slice(0, 500);
          }
        }
      }
    }

    // ── 2. Generate scene prompt via Claude ──
    const scenePrompt = await generateScenePrompt({
      narrative: sceneNarrative,
      party: partyData,
      enemies: enemies || [],
      setting: sceneSetting,
      action,
    });

    // ── 3. Build cache key from the scene context ──
    // Use a hash of the narrative to create a unique but reproducible key
    const cacheKey = `scene_${campaignId || "adhoc"}_${hashString(sceneNarrative.slice(0, 200))}`;

    // ── 4. Call the main image generation endpoint ──
    const origin = req.nextUrl.origin;
    const genRes = await fetch(`${origin}/api/generate-image`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt: scenePrompt.prompt,
        negative_prompt: scenePrompt.negative_prompt,
        image_type: "encounter_scene",
        reference_key: cacheKey,
        game_system: "ad&d-2e",
        width: 1024,
        height: 576,
        force_regenerate,
      }),
    });

    const genData = await genRes.json();

    return NextResponse.json({
      ...genData,
      scene_prompt: scenePrompt.prompt,
    });
  } catch (err: any) {
    console.error("Scene generation error:", err);
    return NextResponse.json(
      { error: err.message || "Scene generation failed" },
      { status: 500 }
    );
  }
}

// ─── Helpers ───

async function generateScenePrompt(context: {
  narrative: string;
  party: any[];
  enemies: string[];
  setting: string;
  action: string;
}): Promise<{ prompt: string; negative_prompt: string }> {
  if (!ANTHROPIC_API_KEY) {
    // Fallback: build a basic prompt without Claude
    return buildFallbackPrompt(context);
  }

  const systemPrompt = `You generate Stable Diffusion XL (SDXL) scene prompts for fantasy RPG encounters.

Rules:
- Paint a vivid visual scene, NOT a story
- ALWAYS include "art by [Artist]" using classic TSR/D&D illustrators:
  * Larry Elmore for heroic epic scenes
  * Clyde Caldwell for dramatic action and dragons
  * Keith Parkinson for lush environments
  * Jeff Easley for monster encounters
  * Brom for dark/horror scenes
- Include: "oil painting, fantasy illustration, masterpiece, best quality"
- Describe composition, lighting, atmosphere, and key visual elements
- Keep under 150 words — SDXL prefers focused prompts
- Respond with ONLY a JSON object: { "prompt": "...", "negative_prompt": "..." }
- Always include in negative: "photo, photograph, 3d render, cartoon, anime, modern clothing, blurry, low quality, deformed, bad anatomy, text, watermark"`;

  const userPrompt = `Create an image prompt for this RPG scene:

Setting: ${context.setting || "dark fantasy dungeon"}
Action: ${context.action}
Party members: ${context.party.map((p) => `${p.name} (${p.race} ${p.class}${p.appearance ? `, ${p.appearance.slice(0, 80)}` : ""})`).join("; ") || "adventuring party"}
${context.enemies.length > 0 ? `Enemies: ${context.enemies.join(", ")}` : ""}
Scene description: ${context.narrative || "The party explores cautiously"}

Generate a dramatic, cinematic scene illustration prompt.`;

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": ANTHROPIC_API_KEY!,
        "content-type": "application/json",
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 512,
        system: systemPrompt,
        messages: [{ role: "user", content: userPrompt }],
      }),
    });

    if (!res.ok) throw new Error("Claude API error");

    const json = await res.json();
    const raw = json.content?.[0]?.text || "";
    const cleaned = raw.replace(/```json\s*/g, "").replace(/```/g, "").trim();

    try {
      return JSON.parse(cleaned);
    } catch {
      const match = cleaned.match(/\{[\s\S]*\}/);
      if (match) return JSON.parse(match[0]);
    }
  } catch {}

  return buildFallbackPrompt(context);
}

function buildFallbackPrompt(context: {
  narrative: string;
  party: any[];
  enemies: string[];
  setting: string;
  action: string;
}): { prompt: string; negative_prompt: string } {
  const parts = [
    "Fantasy RPG scene",
    context.setting || "dark dungeon interior",
  ];

  if (context.party.length > 0) {
    const partyDesc = context.party
      .slice(0, 3)
      .map((p) => `${p.race} ${p.class}`.toLowerCase())
      .join(", ");
    parts.push(`group of adventurers: ${partyDesc}`);
  }

  if (context.enemies.length > 0) {
    parts.push(`facing ${context.enemies.slice(0, 2).join(" and ")}`);
  }

  if (context.action === "combat") {
    parts.push("dynamic combat poses, spell effects, clashing weapons");
  } else if (context.action === "exploration") {
    parts.push("torchlight, mysterious atmosphere, careful exploration");
  }

  parts.push(
    "art by Larry Elmore and Clyde Caldwell, oil painting, classic fantasy illustration, dramatic lighting, masterpiece, best quality, highly detailed"
  );

  return {
    prompt: parts.join(", "),
    negative_prompt:
      "blurry, low quality, deformed, bad anatomy, text, watermark, photo, photograph, 3d render, cartoon, anime, modern clothing, signature, worst quality",
  };
}

function hashString(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0; // 32-bit integer
  }
  return Math.abs(hash).toString(36);
}
