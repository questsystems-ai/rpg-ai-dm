import { NextRequest, NextResponse } from "next/server";
import { getCarbonEstimate } from "@/lib/carbon";

const FAL_KEY = process.env.FAL_KEY;

type ModelFamily = "flux" | "sdxl" | "flux-pro" | "recraft" | "sana" | "imagen4" | "ideogram";

const ENDPOINTS: Record<string, { url: string; family: ModelFamily }> = {
  "flux-dev":          { url: "https://fal.run/fal-ai/flux/dev",                          family: "flux" },
  "flux-schnell":      { url: "https://fal.run/fal-ai/flux/schnell",                      family: "flux" },
  "sdxl":              { url: "https://fal.run/fal-ai/fast-sdxl",                         family: "sdxl" },
  "flux-pro":          { url: "https://fal.run/fal-ai/flux-pro/v1.1",                     family: "flux-pro" },
  "flux-pro-ultra":    { url: "https://fal.run/fal-ai/flux-pro/v1.1-ultra",               family: "flux-pro" },
  "sd35-large":        { url: "https://fal.run/fal-ai/stable-diffusion-v35-large",        family: "sdxl" },
  "recraft-v3":        { url: "https://fal.run/fal-ai/recraft/v3/text-to-image",          family: "recraft" },
  "sana":              { url: "https://fal.run/fal-ai/sana",                              family: "sana" },
  "imagen4":           { url: "https://fal.run/fal-ai/imagen4/preview",                   family: "imagen4" },
  "ideogram-v2":       { url: "https://fal.run/fal-ai/ideogram/v2",                      family: "ideogram" },
  "ideogram-v3":       { url: "https://fal.run/fal-ai/ideogram/v3",                      family: "ideogram" },
};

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
      face_image_url,
      recraft_style = "realistic_image",
      ideogram_style = "auto",
      product = "forge",
    } = body;

    if (!prompt) {
      return NextResponse.json({ error: "prompt required" }, { status: 400 });
    }

    // Realm-specific safety negative prompt
    const realmNeg = product === "realm"
      ? "male gaze, objectifying, degrading, explicit nudity, pornographic, childlike features, underage"
      : "";
    const effectiveNeg = [negative_prompt, realmNeg].filter(Boolean).join(", ");

    const endpoint = ENDPOINTS[model] || ENDPOINTS["flux-dev"];
    let payload: Record<string, any>;

    switch (endpoint.family) {
      case "flux":
        payload = {
          prompt,
          image_size: { width, height },
          num_images: 1,
          enable_safety_checker: false,
          output_format: "png",
        };
        if (num_inference_steps) payload.num_inference_steps = num_inference_steps;
        if (guidance_scale && model === "flux-dev") payload.guidance_scale = guidance_scale;
        break;

      case "flux-pro":
        payload = {
          prompt,
          aspect_ratio: toAspectRatio(width, height),
          num_images: 1,
          enable_safety_checker: false,
          safety_tolerance: "6",
          output_format: "png",
        };
        break;

      case "sdxl":
        payload = {
          prompt,
          negative_prompt: effectiveNeg || "blurry, low quality, deformed, text, watermark",
          image_size: { width, height },
          num_images: 1,
          enable_safety_checker: false,
          format: "png",
        };
        if (num_inference_steps) payload.num_inference_steps = num_inference_steps;
        if (guidance_scale) payload.guidance_scale = guidance_scale;
        break;

      case "recraft":
        payload = {
          prompt,
          image_size: { width, height },
          style: recraft_style,
          n: 1,
          output_format: "png",
        };
        break;

      case "sana":
        payload = {
          prompt,
          image_size: { width, height },
          num_images: 1,
          enable_safety_checker: false,
          output_format: "png",
        };
        if (num_inference_steps) payload.num_inference_steps = num_inference_steps;
        if (guidance_scale) payload.guidance_scale = guidance_scale;
        break;

      case "imagen4":
        payload = {
          prompt,
          aspect_ratio: toImagen4Ratio(width, height),
          num_images: 1,
          safety_tolerance: "6",
          output_format: "png",
        };
        break;

      case "ideogram": {
        const isV2 = model === "ideogram-v2";
        payload = {
          prompt,
          num_images: 1,
          style: ideogram_style.toLowerCase(),
          expand_prompt: false,
          rendering_speed: "BALANCED",
        };
        // V2 uses aspect_ratio string; V3 uses image_size presets
        if (isV2) {
          payload.aspect_ratio = toIdeogramRatio(width, height);
        } else {
          payload.image_size = toIdeogramV3Size(width, height);
        }
        if (effectiveNeg) payload.negative_prompt = effectiveNeg;
        if (seed) payload.seed = seed;
        break;
      }

      default:
        payload = { prompt, image_size: { width, height }, num_images: 1 };
    }

    if (seed && !["flux-pro", "imagen4", "recraft", "ideogram"].includes(endpoint.family)) {
      payload.seed = seed;
    }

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

    const generatedUrl =
      genData.images?.[0]?.url ??
      genData.image?.url ??
      genData.output?.images?.[0]?.url;

    if (!generatedUrl) {
      return NextResponse.json({ error: "No image returned from generator" }, { status: 500 });
    }

    const carbon = { grams: getCarbonEstimate(model).grams, model, estimated: true };

    if (face_image_url) {
      try {
        const swapRes = await fetch("https://fal.run/fal-ai/face-swap", {
          method: "POST",
          headers: {
            Authorization: `Key ${FAL_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            base_image_url: generatedUrl,
            swap_image_url: face_image_url,
          }),
        });

        if (swapRes.ok) {
          const swapData = await swapRes.json();
          const swappedUrl = swapData.image?.url ?? swapData.images?.[0]?.url;
          if (swappedUrl) {
            return NextResponse.json({
              image_url:      swappedUrl,
              base_image_url: generatedUrl,
              seed:           genData.seed,
              model,
              face_swapped:   true,
              carbon,
            });
          }
        }

        const swapErr = await swapRes.text().catch(() => "unknown");
        return NextResponse.json({
          image_url:    generatedUrl,
          seed:         genData.seed,
          model,
          face_swapped: false,
          face_swap_warning: `Face swap failed (${swapRes.status}): ${swapErr.slice(0, 200)}. Returning base image.`,
          carbon,
        });
      } catch (swapEx: any) {
        return NextResponse.json({
          image_url:         generatedUrl,
          seed:              genData.seed,
          model,
          face_swapped:      false,
          face_swap_warning: `Face swap error: ${swapEx.message}. Returning base image.`,
          carbon,
        });
      }
    }

    return NextResponse.json({
      image_url: generatedUrl,
      seed:      genData.seed,
      model,
      carbon,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

/** Snap to the closest aspect ratio Imagen4 supports */
function toImagen4Ratio(w: number, h: number): string {
  const ratio = w / h;
  const supported: [string, number][] = [
    ["1:1",  1],
    ["4:3",  4/3],
    ["3:4",  3/4],
    ["16:9", 16/9],
    ["9:16", 9/16],
  ];
  let best = supported[0];
  for (const s of supported) {
    if (Math.abs(ratio - s[1]) < Math.abs(ratio - best[1])) best = s;
  }
  return best[0];
}

/** Snap to closest Ideogram V2 aspect ratio */
function toIdeogramRatio(w: number, h: number): string {
  const ratio = w / h;
  const supported: [string, number][] = [
    ["1:1",   1],
    ["4:3",   4/3],
    ["3:4",   3/4],
    ["16:9",  16/9],
    ["9:16",  9/16],
    ["16:10", 16/10],
    ["10:16", 10/16],
    ["3:2",   3/2],
    ["2:3",   2/3],
    ["3:1",   3],
    ["1:3",   1/3],
  ];
  let best = supported[0];
  for (const s of supported) {
    if (Math.abs(ratio - s[1]) < Math.abs(ratio - best[1])) best = s;
  }
  return best[0];
}

/** Snap to closest Ideogram V3 image_size preset */
function toIdeogramV3Size(w: number, h: number): string {
  const ratio = w / h;
  if (ratio > 1.5)  return "landscape_16_9";
  if (ratio > 1.1)  return "landscape_4_3";
  if (ratio < 0.67) return "portrait_16_9";
  if (ratio < 0.9)  return "portrait_4_3";
  return "square_hd";
}

function toAspectRatio(w: number, h: number): string {
  const ratio = w / h;
  if (Math.abs(ratio - 1)    < 0.02) return "1:1";
  if (Math.abs(ratio - 16/9) < 0.05) return "16:9";
  if (Math.abs(ratio - 9/16) < 0.05) return "9:16";
  if (Math.abs(ratio - 4/3)  < 0.05) return "4:3";
  if (Math.abs(ratio - 3/4)  < 0.05) return "3:4";
  if (Math.abs(ratio - 3/2)  < 0.05) return "3:2";
  if (Math.abs(ratio - 2/3)  < 0.05) return "2:3";
  if (Math.abs(ratio - 21/9) < 0.05) return "21:9";
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  const g = gcd(w, h);
  return `${w / g}:${h / g}`;
}
