import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;

/**
 * POST /api/generate-image/monster
 * Generate a monster or item image: prompt via Claude → image via RunDiffusion → cache.
 *
 * Body: {
 *   name: string,
 *   type: "monster" | "item" | "weapon",
 *   description?: string,
 *   hd?: string,
 *   setting?: string,
 *   game_system?: string,
 *   force_regenerate?: boolean,
 * }
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      name,
      type = "monster",
      description,
      hd,
      setting,
      game_system = "ad&d-2e",
      force_regenerate = false,
    } = body;

    if (!name) {
      return NextResponse.json({ error: "name is required" }, { status: 400 });
    }

    const imageType = type === "weapon" ? "weapon" : type === "item" ? "item" : "monster";
    const referenceKey = name.toLowerCase().trim();

    // ── 1. Check cache ──
    if (!force_regenerate) {
      const { data: cached } = await supabaseAdmin
        .from("image_cache")
        .select("*")
        .eq("image_type", imageType)
        .eq("reference_key", referenceKey)
        .eq("game_system", game_system)
        .not("image_url", "is", null)
        .single();

      if (cached?.image_url) {
        return NextResponse.json({
          image_url: cached.image_url,
          prompt: cached.prompt,
          cached: true,
          image_cache_id: cached.id,
        });
      }
    }

    // ── 2. Generate prompt via Claude or /api/image-prompt ──
    const origin = req.nextUrl.origin;
    const promptRes = await fetch(`${origin}/api/image-prompt`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: imageType,
        data: {
          name,
          description: description || `Classic fantasy RPG ${type}`,
          hd,
          setting: setting || "dark dungeon",
          cache_key: referenceKey,
          game_system,
        },
      }),
    });

    if (!promptRes.ok) {
      throw new Error("Failed to generate prompt");
    }

    const promptData = await promptRes.json();

    // ── 3. Generate image ──
    const genRes = await fetch(`${origin}/api/generate-image`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt: promptData.prompt,
        negative_prompt: promptData.negative_prompt,
        image_type: imageType,
        reference_key: referenceKey,
        game_system,
        force_regenerate,
      }),
    });

    const genData = await genRes.json();

    return NextResponse.json({
      ...genData,
      prompt: promptData.prompt,
      name,
      type: imageType,
    });
  } catch (err: any) {
    console.error("Monster/item image error:", err);
    return NextResponse.json(
      { error: err.message || "Generation failed" },
      { status: 500 }
    );
  }
}

/**
 * GET /api/generate-image/monster?name=beholder&system=ad%26d-2e
 * Check if we have a cached image for a monster.
 */
export async function GET(req: NextRequest) {
  const name = req.nextUrl.searchParams.get("name");
  const system = req.nextUrl.searchParams.get("system") || "ad&d-2e";
  const type = req.nextUrl.searchParams.get("type") || "monster";

  if (!name) {
    return NextResponse.json({ error: "name required" }, { status: 400 });
  }

  const { data } = await supabaseAdmin
    .from("image_cache")
    .select("*")
    .eq("image_type", type)
    .eq("reference_key", name.toLowerCase().trim())
    .eq("game_system", system)
    .single();

  if (!data) {
    return NextResponse.json({ found: false });
  }

  return NextResponse.json({
    found: true,
    image_url: data.image_url,
    prompt: data.prompt,
    image_cache_id: data.id,
  });
}
