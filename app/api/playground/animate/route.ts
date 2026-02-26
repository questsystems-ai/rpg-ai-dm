import { NextRequest, NextResponse } from "next/server";
import { createFalClient } from "@fal-ai/client";
import { getCarbonEstimate } from "@/lib/carbon";

const FAL_KEY        = process.env.FAL_KEY;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const FAL_QUEUE_BASE = "https://queue.fal.run";

const fal = createFalClient({ credentials: FAL_KEY });

type VideoModelConfig = {
  id: string;
  imageField: string;
  clean?: boolean;
  multiRef?: boolean;
  maxRefs?: number;
  provider?: undefined;
} | {
  provider: "openai";
  maxRefs?: number;
  id?: undefined;
  imageField?: undefined;
  clean?: undefined;
  multiRef?: undefined;
};

const VIDEO_MODELS: Record<string, VideoModelConfig> = {
  // Existing fal.ai models
  "kling-2.1-pro": { id: "fal-ai/kling-video/v2.1/pro/image-to-video",       imageField: "image_url"       },
  "kling-2.6-pro": { id: "fal-ai/kling-video/v2.6/pro/image-to-video",       imageField: "start_image_url" },
  "kling-3.0":     { id: "fal-ai/kling-video/v3/standard/image-to-video",    imageField: "start_image_url" },
  "kling-3.0-pro": { id: "fal-ai/kling-video/v3/pro/image-to-video",         imageField: "start_image_url" },
  "wan-2.2":       { id: "fal-ai/wan/v2.2-5b/image-to-video",                imageField: "image_url", clean: true },

  // New fal.ai multi-ref models
  "kling-o1":      { id: "fal-ai/kling-video/o1/reference-to-video", imageField: "image_urls", multiRef: true, maxRefs: 7 },
  "seedance-2.0":  { id: "fal-ai/seedance/video/image-to-video",    imageField: "image_url",  multiRef: true, maxRefs: 9 },
  "pika-scenes":   { id: "fal-ai/pika/v2.2/pikascenes",             imageField: "image_url",  multiRef: true, maxRefs: 3 },

  // Sora — uses OpenAI API
  "sora":          { provider: "openai", maxRefs: 1 },
};

// ─── Sora helpers ───────────────────────────────────────────────────────────

async function submitSora(image_url: string, prompt: string, duration: number) {
  if (!OPENAI_API_KEY) throw new Error("OPENAI_API_KEY not configured");

  const seconds = [10, 15, 25].includes(duration) ? duration : 10;
  const res = await fetch("https://api.openai.com/v1/videos/generations", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${OPENAI_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "sora",
      input: [
        { type: "text", text: prompt || "subtle breathing, cinematic motion" },
        { type: "image_url", image_url: image_url },
      ],
      size: "1080x1920",
      duration: seconds,
      n: 1,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Sora submit ${res.status}: ${errText.slice(0, 400)}`);
  }

  return await res.json();
}

async function pollSora(videoId: string) {
  if (!OPENAI_API_KEY) throw new Error("OPENAI_API_KEY not configured");

  const res = await fetch(`https://api.openai.com/v1/videos/generations/${videoId}`, {
    headers: { Authorization: `Bearer ${OPENAI_API_KEY}` },
  });

  if (!res.ok) throw new Error(`Sora poll ${res.status}`);
  return await res.json();
}

// ─── POST handler ───────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      image_url,
      image_urls,
      prompt       = "",
      model        = "wan-2.2",
      duration     = 5,
      aspect_ratio = "9:16",
    } = body;

    const cfg = VIDEO_MODELS[model] ?? VIDEO_MODELS["wan-2.2"];

    // ── Sora path ──
    if (cfg.provider === "openai") {
      if (!OPENAI_API_KEY) return NextResponse.json({ error: "OPENAI_API_KEY not configured" }, { status: 500 });
      const sourceUrl = image_url || image_urls?.[0];
      if (!sourceUrl) return NextResponse.json({ error: "image_url required" }, { status: 400 });

      const soraData = await submitSora(sourceUrl, prompt, duration);
      // OpenAI returns { id, status, ... } or { data: [{ ... }] }
      const videoId = soraData.id ?? soraData.data?.[0]?.id;
      return NextResponse.json({
        request_id: videoId,
        provider: "openai",
        model,
        carbon: { grams: getCarbonEstimate(model).grams, model, estimated: true },
      });
    }

    // ── fal.ai path ──
    if (!FAL_KEY) return NextResponse.json({ error: "FAL_KEY not configured" }, { status: 500 });

    if (!image_url && !image_urls?.length) {
      return NextResponse.json({ error: "image_url required" }, { status: 400 });
    }

    const payload: Record<string, any> = {
      prompt: prompt || "subtle breathing, hair and fabric gently moving, eyes slowly scanning",
    };

    // Multi-ref models: pass array of image URLs
    if (cfg.multiRef && cfg.imageField === "image_urls") {
      // Kling O1 style: expects image_urls array directly
      payload[cfg.imageField] = image_urls?.length ? image_urls : [image_url];
    } else if (cfg.multiRef && image_urls?.length > 1) {
      // Seedance/Pika: primary image + additional references via separate field
      payload[cfg.imageField] = image_urls[0];
      if (image_urls.length > 1) {
        payload.reference_images = image_urls.slice(1);
      }
    } else {
      payload[cfg.imageField] = image_url || image_urls?.[0];
    }

    if (!cfg.clean) {
      payload.duration        = String(duration);
      payload.aspect_ratio    = aspect_ratio;
      payload.cfg_scale       = 0.5;
      payload.negative_prompt = "blur, distort, low quality";
    }

    const queueRes = await fetch(`${FAL_QUEUE_BASE}/${cfg.id}`, {
      method:  "POST",
      headers: { Authorization: `Key ${FAL_KEY}`, "Content-Type": "application/json" },
      body:    JSON.stringify(payload),
    });

    if (!queueRes.ok) {
      const errText = await queueRes.text();
      return NextResponse.json(
        { error: `fal submit ${queueRes.status}`, detail: errText.slice(0, 400) },
        { status: queueRes.status }
      );
    }

    const queueData = await queueRes.json();
    return NextResponse.json({
      request_id:   queueData.request_id,
      status_url:   queueData.status_url,
      response_url: queueData.response_url,
      model,
      carbon: { grams: getCarbonEstimate(model).grams, model, estimated: true },
    });

  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// ─── GET handler (polling) ──────────────────────────────────────────────────

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const provider     = searchParams.get("provider");
  const model        = searchParams.get("model") ?? "";

  // ── Sora polling ──
  if (provider === "openai") {
    const videoId = searchParams.get("video_id");
    if (!videoId) return NextResponse.json({ error: "video_id required" }, { status: 400 });
    if (!OPENAI_API_KEY) return NextResponse.json({ error: "OPENAI_API_KEY not configured" }, { status: 500 });

    try {
      const soraData = await pollSora(videoId);
      // OpenAI response: status can be "generating", "completed", "failed"
      // Result structure: { id, status, data: [{ url, ... }] } for completed
      const status = soraData.status;

      if (status === "completed") {
        const video_url = soraData.data?.[0]?.url ?? soraData.url ?? soraData.video_url;
        return NextResponse.json({ status: "COMPLETED", video_url });
      } else if (status === "failed") {
        return NextResponse.json({ status: "error", detail: soraData.error?.message || "Sora generation failed" });
      } else {
        // "generating" or other in-progress states
        return NextResponse.json({ status: "IN_PROGRESS", queue_position: null });
      }
    } catch (err: any) {
      return NextResponse.json({ status: "error", detail: err.message });
    }
  }

  // ── fal.ai polling ──
  if (!FAL_KEY) return NextResponse.json({ error: "FAL_KEY not configured" }, { status: 500 });

  const status_url   = searchParams.get("status_url");
  const response_url = searchParams.get("response_url");

  if (!status_url) {
    return NextResponse.json({ error: "status_url required" }, { status: 400 });
  }

  try {
    const statusRes = await fetch(status_url, {
      headers: { Authorization: `Key ${FAL_KEY}` },
    });

    if (!statusRes.ok) {
      return NextResponse.json({ status: "error", detail: `status ${statusRes.status}` });
    }

    const statusData = await statusRes.json();
    const status     = (statusData.status ?? "IN_QUEUE") as string;

    if (status === "COMPLETED") {
      // Extract request_id from status_url
      const requestId = status_url.match(/requests\/([^/]+)/)?.[1];
      const cfg       = VIDEO_MODELS[model];
      const endpointId = (cfg && cfg.id) ? cfg.id : "fal-ai/kling-video";

      console.log("[animate] COMPLETED — fetching result via SDK:", endpointId, requestId);

      // Try 1: Use fal SDK queue.result() — handles URL construction + retries
      try {
        const sdkResult = await fal.queue.result(endpointId, { requestId: requestId! });
        const data = (sdkResult as any).data ?? sdkResult;
        console.log("[animate] SDK result keys:", Object.keys(data));

        const video_url =
          data.video?.url        ??
          data.output?.video_url ??
          data.outputs?.[0]?.url ??
          data.video_url;

        if (video_url) {
          console.log("[animate] SDK result success:", video_url.slice(0, 80));
          return NextResponse.json({ status: "COMPLETED", video_url });
        }
        console.warn("[animate] SDK returned data but no video_url:", JSON.stringify(data).slice(0, 300));
      } catch (sdkErr: any) {
        console.warn("[animate] SDK queue.result() failed:", sdkErr.status ?? sdkErr.message);
      }

      // Try 2: Direct fetch with fal SDK-matching headers (Content-Type on GET)
      const resultUrl = statusData.response_url || response_url;
      if (resultUrl) {
        try {
          const r = await fetch(resultUrl, {
            method: "GET",
            headers: {
              Authorization: `Key ${FAL_KEY}`,
              Accept: "application/json",
              "Content-Type": "application/json",
            },
          });
          if (r.ok) {
            const raw = await r.json();
            const result = raw.data ?? raw;
            const video_url =
              result.video?.url ?? result.output?.video_url ??
              result.outputs?.[0]?.url ?? result.video_url;
            if (video_url) {
              console.log("[animate] direct fetch success:", video_url.slice(0, 80));
              return NextResponse.json({ status: "COMPLETED", video_url });
            }
          } else {
            const errBody = await r.text().catch(() => "");
            console.warn("[animate] direct fetch failed:", r.status, errBody.slice(0, 200));
          }
        } catch (fetchErr: any) {
          console.warn("[animate] direct fetch error:", fetchErr.message);
        }
      }

      // All methods failed — return COMPLETED with null, client keeps polling
      console.error("[animate] all result fetch methods failed for", requestId);
      return NextResponse.json({
        status: "COMPLETED",
        video_url: null,
        detail: "Result fetch failed — will retry on next poll",
      });
    }

    return NextResponse.json({ status, queue_position: statusData.queue_position ?? null });

  } catch (err: any) {
    console.error("[animate] GET error:", err);
    return NextResponse.json({ status: "error", detail: err.message });
  }
}
