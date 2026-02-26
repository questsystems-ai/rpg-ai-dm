import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

const FAL_KEY = process.env.FAL_KEY;

/**
 * Model presets — each uses a different fal.ai endpoint.
 *
 * FLUX.1 models have MUCH better prompt adherence than SDXL:
 *   - They actually draw what you describe (maces look like maces)
 *   - No negative_prompt needed (FLUX doesn't use it)
 *   - Flow transformer architecture, not diffusion
 *
 * SDXL kept as "classic" option for painterly TSR-style art.
 */
const MODEL_PRESETS: Record<string, {
  endpoint: string;
  steps: number;
  cfg: number;
  family: "flux" | "sdxl";
  label: string;
}> = {
  // FLUX.1 [dev] — best quality, excellent prompt adherence, ~$0.035/image
  "flux-dev": {
    endpoint: "https://fal.run/fal-ai/flux/dev",
    steps: 28,
    cfg: 3.5,
    family: "flux",
    label: "FLUX.1 Dev — best quality & prompt accuracy",
  },
  // FLUX.1 [schnell] — ultra fast, good quality, ~$0.003/image
  "flux-schnell": {
    endpoint: "https://fal.run/fal-ai/flux/schnell",
    steps: 4,
    cfg: 0, // schnell doesn't use CFG
    family: "flux",
    label: "FLUX.1 Schnell — fast & cheap",
  },
  // SDXL — classic diffusion, painterly style, artist name recognition
  "sdxl": {
    endpoint: "https://fal.run/fal-ai/fast-sdxl",
    steps: 30,
    cfg: 7.5,
    family: "sdxl",
    label: "SDXL — classic fantasy art style",
  },
};

const DEFAULT_MODEL = "flux-dev";

/**
 * POST /api/generate-image
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      prompt,
      negative_prompt = "",
      image_type,
      reference_key,
      game_system = "ad&d-2e",
      model = DEFAULT_MODEL,
      width,
      height,
      num_inference_steps,
      guidance_scale,
      seed,
      force_regenerate = false,
    } = body;

    if (!prompt || !image_type || !reference_key) {
      return NextResponse.json(
        { error: "prompt, image_type, and reference_key required" },
        { status: 400 }
      );
    }

    // ── 1. Check cache ──
    if (!force_regenerate) {
      const { data: cached } = await supabaseAdmin
        .from("image_cache")
        .select("*")
        .eq("image_type", image_type)
        .eq("reference_key", reference_key)
        .eq("game_system", game_system)
        .not("image_url", "is", null)
        .single();

      if (cached?.image_url) {
        return NextResponse.json({
          image_url: cached.image_url,
          cached: true,
          image_cache_id: cached.id,
        });
      }
    }

    // ── 2. Check for API key ──
    if (!FAL_KEY) {
      const { data: placeholder } = await supabaseAdmin
        .from("image_cache")
        .upsert(
          { image_type, reference_key, game_system, prompt, image_url: null },
          { onConflict: "image_type,reference_key,game_system" }
        )
        .select()
        .single();

      return NextResponse.json(
        {
          error: "FAL_KEY not configured. Get your key at https://fal.ai/dashboard/keys",
          prompt_cached: true,
          image_cache_id: placeholder?.id,
        },
        { status: 202 }
      );
    }

    // ── 3. Resolve preset ──
    const preset = MODEL_PRESETS[model] || MODEL_PRESETS[DEFAULT_MODEL];
    const dims = getDimensions(image_type, width, height);
    const steps = num_inference_steps ?? preset.steps;
    const cfg = guidance_scale ?? preset.cfg;

    // ── 4. Build payload (differs between FLUX and SDXL) ──
    let falPayload: Record<string, any>;

    if (preset.family === "flux") {
      // FLUX.1 — no negative_prompt, different param names
      falPayload = {
        prompt,
        image_size: { width: dims.w, height: dims.h },
        num_inference_steps: steps,
        num_images: 1,
        enable_safety_checker: false,
        output_format: "png",
      };
      // Only set guidance_scale for dev (schnell doesn't use it)
      if (model === "flux-dev") {
        falPayload.guidance_scale = cfg;
      }
    } else {
      // SDXL — classic params with negative_prompt
      const defaultNeg =
        "blurry, low quality, deformed, bad anatomy, bad hands, extra fingers, missing fingers, fused fingers, too many fingers, mutated hands, text, watermark, signature, worst quality, jpeg artifacts, ugly, duplicate, morbid, mutilated, poorly drawn hands, poorly drawn face, extra limbs, extra arms, extra legs, malformed limbs, photo, photograph, 3d render, cartoon, anime, modern clothing";

      falPayload = {
        prompt,
        negative_prompt: negative_prompt || defaultNeg,
        image_size: { width: dims.w, height: dims.h },
        num_inference_steps: steps,
        guidance_scale: cfg,
        num_images: 1,
        enable_safety_checker: false,
        format: "png",
      };
    }

    if (seed != null) {
      falPayload.seed = seed;
    }

    // ── 5. Call fal.ai ──
    console.log(`[generate-image] ${preset.endpoint} | model=${model} steps=${steps} cfg=${cfg}`);

    const falRes = await fetch(preset.endpoint, {
      method: "POST",
      headers: {
        Authorization: `Key ${FAL_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(falPayload),
    });

    if (!falRes.ok) {
      const errText = await falRes.text();
      console.error(`[generate-image] fal.ai ${falRes.status}: ${errText.slice(0, 500)}`);

      if (falRes.status === 401 || falRes.status === 403) {
        return NextResponse.json(
          { error: "fal.ai auth failed — check FAL_KEY or billing balance", detail: errText.slice(0, 300) },
          { status: 401 }
        );
      }
      if (falRes.status === 422) {
        return NextResponse.json(
          { error: "fal.ai rejected request", detail: errText.slice(0, 300) },
          { status: 422 }
        );
      }
      throw new Error(`fal.ai ${falRes.status}: ${errText.slice(0, 300)}`);
    }

    const falData = await falRes.json();
    const imageUrl = falData.images?.[0]?.url;

    if (!imageUrl) {
      throw new Error("fal.ai returned no image: " + JSON.stringify(falData).slice(0, 300));
    }

    // ── 6. Upload to Supabase Storage ──
    let permanentUrl = imageUrl;
    let storagePath = "";

    try {
      const imgRes = await fetch(imageUrl);
      if (imgRes.ok) {
        const imgBuffer = await imgRes.arrayBuffer();
        storagePath = `portraits/${image_type}/${reference_key.replace(/[^a-zA-Z0-9_-]/g, "_")}_${Date.now()}.png`;

        const { data: uploadData, error: uploadErr } = await supabaseAdmin.storage
          .from("images")
          .upload(storagePath, Buffer.from(imgBuffer), {
            contentType: "image/png",
            upsert: true,
          });

        if (!uploadErr && uploadData) {
          const { data: publicData } = supabaseAdmin.storage
            .from("images")
            .getPublicUrl(storagePath);
          if (publicData?.publicUrl) {
            permanentUrl = publicData.publicUrl;
          }
        }
      }
    } catch (storageErr) {
      console.warn("Storage upload failed, using fal.ai CDN:", storageErr);
    }

    // ── 7. Cache ──
    const { data: cacheRow } = await supabaseAdmin
      .from("image_cache")
      .upsert(
        {
          image_type,
          reference_key,
          game_system,
          prompt,
          image_url: permanentUrl,
          storage_path: storagePath || permanentUrl,
        },
        { onConflict: "image_type,reference_key,game_system" }
      )
      .select()
      .single();

    // ── 8. Update character if portrait ──
    if (image_type === "character_portrait") {
      try {
        await supabaseAdmin
          .from("characters")
          .update({ portrait_url: permanentUrl, portrait_prompt: prompt })
          .eq("id", reference_key);
      } catch {
        // best effort
      }
    }

    return NextResponse.json({
      image_url: permanentUrl,
      cached: false,
      image_cache_id: cacheRow?.id,
      seed: falData.seed,
      model_used: model,
    });
  } catch (err: any) {
    console.error("Image generation error:", err);
    return NextResponse.json(
      { error: err.message || "Image generation failed" },
      { status: 500 }
    );
  }
}

/**
 * GET /api/generate-image?type=monster&key=beholder&system=ad%26d-2e
 */
export async function GET(req: NextRequest) {
  const type = req.nextUrl.searchParams.get("type");
  const key = req.nextUrl.searchParams.get("key");
  const system = req.nextUrl.searchParams.get("system") || "ad&d-2e";

  if (!type || !key) {
    return NextResponse.json({ error: "type and key required" }, { status: 400 });
  }

  const { data } = await supabaseAdmin
    .from("image_cache")
    .select("*")
    .eq("image_type", type)
    .eq("reference_key", key)
    .eq("game_system", system)
    .single();

  if (!data) return NextResponse.json({ found: false });

  return NextResponse.json({
    found: true,
    image_url: data.image_url,
    prompt: data.prompt,
    image_cache_id: data.id,
  });
}

// ─── Helpers ───

function getDimensions(imageType: string, reqW?: number, reqH?: number): { w: number; h: number } {
  switch (imageType) {
    case "character_portrait": return { w: 832, h: 1216 };
    case "monster":            return { w: 1024, h: 1024 };
    case "item":
    case "weapon":             return { w: 1024, h: 1024 };
    case "armor":              return { w: 1024, h: 1024 };
    case "gear":               return { w: 1024, h: 1024 };
    case "magic_item":         return { w: 1024, h: 1024 };
    case "spell":              return { w: 1216, h: 832 };
    case "npc":                return { w: 832, h: 1216 };
    case "encounter_scene":    return { w: 1216, h: 832 };
    default: return { w: reqW ?? 1024, h: reqH ?? 1024 };
  }
}
