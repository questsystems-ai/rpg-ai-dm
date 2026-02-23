import { NextRequest, NextResponse } from "next/server";

const FAL_KEY = process.env.FAL_KEY;

const ENDPOINTS: Record<string, { url: string; family: "flux" | "sdxl" }> = {
  "flux-dev":     { url: "https://fal.run/fal-ai/flux/dev",    family: "flux" },
  "flux-schnell": { url: "https://fal.run/fal-ai/flux/schnell", family: "flux" },
  "sdxl":         { url: "https://fal.run/fal-ai/fast-sdxl",   family: "sdxl" },
};

/**
 * POST /api/playground
 *
 * Phase 1 (always):  prompt → image via FLUX/SDXL
 * Phase 2 (optional): if face_image_url is provided, run fal-ai/face-swap
 *                     using the generated image as base and the uploaded face as source.
 *
 * Body:
 *   prompt, negative_prompt, model, width, height,
 *   num_inference_steps?, guidance_scale?, seed?,
 *   face_image_url?   ← base64 data URI or public URL of the user's face photo
 */
export async function POST(req: NextRequest) {
  if (!FAL_KEY) {
    return NextResponse.json({ error: "FAL_KEY not configured" }, { status: 500 });
  }

  try {
    const body = await req.json();
    const {
      prompt,
      negative_prompt = "",
      model = "flux-dev",
      width = 1024,
      height = 1024,
      num_inference_steps,
      guidance_scale,
      seed,
      face_image_url,   // optional – triggers face-swap phase
    } = body;

    if (!prompt) {
      return NextResponse.json({ error: "prompt required" }, { status: 400 });
    }

    // ── Phase 1: Generate base image ─────────────────────────────────────────
    const endpoint = ENDPOINTS[model] || ENDPOINTS["flux-dev"];
    let payload: Record<string, any>;

    if (endpoint.family === "flux") {
      payload = {
        prompt,
        image_size: { width, height },
        num_images: 1,
        enable_safety_checker: false,
        output_format: "png",
      };
      if (num_inference_steps) payload.num_inference_steps = num_inference_steps;
      if (guidance_scale && model === "flux-dev") payload.guidance_scale = guidance_scale;
    } else {
      payload = {
        prompt,
        negative_prompt: negative_prompt || "blurry, low quality, deformed, text, watermark",
        image_size: { width, height },
        num_images: 1,
        enable_safety_checker: false,
        format: "png",
      };
      if (num_inference_steps) payload.num_inference_steps = num_inference_steps;
      if (guidance_scale) payload.guidance_scale = guidance_scale;
    }
    if (seed) payload.seed = seed;

    const falRes = await fetch(endpoint.url, {
      method: "POST",
      headers: {
        Authorization: `Key ${FAL_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!falRes.ok) {
      const errText = await falRes.text();
      return NextResponse.json(
        { error: `fal.ai generation ${falRes.status}`, detail: errText.slice(0, 300) },
        { status: falRes.status }
      );
    }

    const genData = await falRes.json();
    const generatedUrl = genData.images?.[0]?.url;
    if (!generatedUrl) {
      return NextResponse.json({ error: "No image returned from generator" }, { status: 500 });
    }

    // ── Phase 2 (optional): Face-swap ────────────────────────────────────────
    if (face_image_url) {
      try {
        const swapRes = await fetch("https://fal.run/fal-ai/face-swap", {
          method: "POST",
          headers: {
            Authorization: `Key ${FAL_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            base_image_url: generatedUrl,   // the fantasy portrait we just made
            swap_image_url: face_image_url, // the user's face photo
          }),
        });

        if (swapRes.ok) {
          const swapData = await swapRes.json();
          const swappedUrl = swapData.image?.url ?? swapData.images?.[0]?.url;
          if (swappedUrl) {
            return NextResponse.json({
              image_url:      swappedUrl,
              base_image_url: generatedUrl, // expose pre-swap image too
              seed:           genData.seed,
              model,
              face_swapped:   true,
            });
          }
        }

        // Face-swap failed — fall through and return the unswapped image with a warning
        const swapErr = await swapRes.text().catch(() => "unknown");
        return NextResponse.json({
          image_url:    generatedUrl,
          seed:         genData.seed,
          model,
          face_swapped: false,
          face_swap_warning: `Face swap failed (${swapRes.status}): ${swapErr.slice(0, 200)}. Returning base image.`,
        });
      } catch (swapEx: any) {
        // Network / parse error on swap — still return the generated image
        return NextResponse.json({
          image_url:         generatedUrl,
          seed:              genData.seed,
          model,
          face_swapped:      false,
          face_swap_warning: `Face swap error: ${swapEx.message}. Returning base image.`,
        });
      }
    }

    // No face swap requested
    return NextResponse.json({
      image_url: generatedUrl,
      seed:      genData.seed,
      model,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
