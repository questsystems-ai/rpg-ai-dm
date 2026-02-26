import { NextRequest, NextResponse } from "next/server";

const FAL_KEY        = process.env.FAL_KEY;
const FAL_QUEUE_BASE = "https://queue.fal.run";
const FAL_RUN_BASE   = "https://fal.run";

/* ── Battle model registry ─────────────────────────────────────────────────── */

type BattleMode = "first-last" | "multi-ref" | "composite";

const BATTLE_MODELS: Record<string, { mode: BattleMode; id: string }> = {
  // Mode 1: First-Last Frame
  "flf-kling-o1": { mode: "first-last", id: "fal-ai/kling-video/o1/image-to-video" },
  "flf-wan":      { mode: "first-last", id: "fal-ai/wan-flf2v" },
  // Mode 2: Multi-Reference
  "ref-kling-o3": { mode: "multi-ref",  id: "fal-ai/kling-video/o3/standard/reference-to-video" },
};

// Composite step 1 (sync) — FLUX 2 Flex edit
const COMPOSITE_MODEL = "fal-ai/flux-2-flex/edit";

// Composite step 2 — video models (same as animate route)
const VIDEO_MODELS: Record<string, { id: string; imageField: string; clean?: boolean }> = {
  "wan-2.2":       { id: "fal-ai/wan/v2.2-5b/image-to-video",             imageField: "image_url", clean: true },
  "kling-3.0":     { id: "fal-ai/kling-video/o3/standard/image-to-video", imageField: "start_image_url" },
  "kling-2.6-pro": { id: "fal-ai/kling-video/v2.6/pro/image-to-video",    imageField: "start_image_url" },
  "kling-2.1-pro": { id: "fal-ai/kling-video/v2.1/pro/image-to-video",    imageField: "image_url" },
};

/* ── POST — submit battle generation ───────────────────────────────────────── */

export async function POST(req: NextRequest) {
  if (!FAL_KEY) return NextResponse.json({ error: "FAL_KEY not configured" }, { status: 500 });

  try {
    const {
      champion_url,
      challenger_url,
      prompt          = "",
      mode            = "first-last" as BattleMode,
      model           = "flf-kling-o1",
      duration        = 5,
      aspect_ratio    = "16:9",
      composite_anim_model = "wan-2.2",
    } = await req.json();

    if (!champion_url || !challenger_url) {
      return NextResponse.json({ error: "champion_url and challenger_url required" }, { status: 400 });
    }

    const battlePrompt = prompt || "epic combat, dramatic clash, cinematic action";

    /* ───── Mode 1: First-Last Frame ───── */
    if (mode === "first-last") {
      const cfg = BATTLE_MODELS[model] ?? BATTLE_MODELS["flf-kling-o1"];
      let payload: Record<string, any>;

      if (model === "flf-wan") {
        payload = {
          prompt: battlePrompt,
          start_image_url: champion_url,
          end_image_url:   challenger_url,
          num_frames:      81,
          frames_per_second: 16,
          resolution:      "720p",
          aspect_ratio,
        };
      } else {
        // Kling O1 FLF
        payload = {
          prompt: `@Image1 champion clashes with @Image2 challenger. ${battlePrompt}`,
          start_image_url: champion_url,
          end_image_url:   challenger_url,
          duration:        String(duration),
        };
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
          { status: queueRes.status },
        );
      }

      const queueData = await queueRes.json();
      return NextResponse.json({
        request_id:   queueData.request_id,
        status_url:   queueData.status_url,
        response_url: queueData.response_url,
        mode,
        model,
      });
    }

    /* ───── Mode 2: Multi-Reference ───── */
    if (mode === "multi-ref") {
      const cfg = BATTLE_MODELS[model] ?? BATTLE_MODELS["ref-kling-o3"];

      const payload = {
        prompt:      `@Image1 champion battles @Image2 challenger. ${battlePrompt}`,
        image_urls:  [champion_url, challenger_url],
        duration:    String(duration),
        aspect_ratio,
      };

      const queueRes = await fetch(`${FAL_QUEUE_BASE}/${cfg.id}`, {
        method:  "POST",
        headers: { Authorization: `Key ${FAL_KEY}`, "Content-Type": "application/json" },
        body:    JSON.stringify(payload),
      });

      if (!queueRes.ok) {
        const errText = await queueRes.text();
        return NextResponse.json(
          { error: `fal submit ${queueRes.status}`, detail: errText.slice(0, 400) },
          { status: queueRes.status },
        );
      }

      const queueData = await queueRes.json();
      return NextResponse.json({
        request_id:   queueData.request_id,
        status_url:   queueData.status_url,
        response_url: queueData.response_url,
        mode,
        model,
      });
    }

    /* ───── Mode 3: Composite (two-step) ───── */
    if (mode === "composite") {
      // Step 1: sync call to FLUX 2 Flex — merge champion + challenger into single image
      const compositePayload = {
        prompt:              battlePrompt,
        image_urls:          [champion_url, challenger_url],
        image_size:          { width: 1216, height: 832 },
        guidance_scale:      3.5,
        num_inference_steps: 28,
        safety_tolerance:    "5",
      };

      const compRes = await fetch(`${FAL_RUN_BASE}/${COMPOSITE_MODEL}`, {
        method:  "POST",
        headers: { Authorization: `Key ${FAL_KEY}`, "Content-Type": "application/json" },
        body:    JSON.stringify(compositePayload),
      });

      if (!compRes.ok) {
        const errText = await compRes.text();
        return NextResponse.json(
          { error: `Composite merge failed ${compRes.status}`, detail: errText.slice(0, 400) },
          { status: compRes.status },
        );
      }

      const compData     = await compRes.json();
      const composite_url = compData.images?.[0]?.url ?? compData.image?.url;

      if (!composite_url) {
        return NextResponse.json({ error: "Composite merge returned no image" }, { status: 500 });
      }

      // Step 2: queue submit composite image to chosen video model
      const videoCfg = VIDEO_MODELS[composite_anim_model] ?? VIDEO_MODELS["wan-2.2"];

      const videoPayload: Record<string, any> = {
        [videoCfg.imageField]: composite_url,
        prompt: battlePrompt,
      };

      if (!videoCfg.clean) {
        videoPayload.duration        = String(duration);
        videoPayload.aspect_ratio    = aspect_ratio;
        videoPayload.cfg_scale       = 0.5;
        videoPayload.negative_prompt = "blur, distort, low quality";
      }

      const queueRes = await fetch(`${FAL_QUEUE_BASE}/${videoCfg.id}`, {
        method:  "POST",
        headers: { Authorization: `Key ${FAL_KEY}`, "Content-Type": "application/json" },
        body:    JSON.stringify(videoPayload),
      });

      if (!queueRes.ok) {
        const errText = await queueRes.text();
        return NextResponse.json(
          { error: `Video queue submit failed ${queueRes.status}`, detail: errText.slice(0, 400) },
          { status: queueRes.status },
        );
      }

      const queueData = await queueRes.json();
      return NextResponse.json({
        request_id:    queueData.request_id,
        status_url:    queueData.status_url,
        response_url:  queueData.response_url,
        composite_url,
        mode,
        model: composite_anim_model,
      });
    }

    return NextResponse.json({ error: `Unknown mode: ${mode}` }, { status: 400 });

  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

/* ── GET — poll for battle video completion (same pattern as animate) ─────── */

export async function GET(req: NextRequest) {
  if (!FAL_KEY) return NextResponse.json({ error: "FAL_KEY not configured" }, { status: 500 });

  const { searchParams } = new URL(req.url);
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
      // Build candidate URLs for the result, most reliable first:
      // 1. response_url from the status check response itself
      // 2. Derived from status_url by stripping /status
      // 3. Original response_url passed from the client
      const candidates = [
        statusData.response_url,
        status_url.replace(/\/status\/?$/, ""),
        response_url,
      ].filter(Boolean) as string[];

      let resultRes: Response | null = null;
      let lastErr = "";
      for (const url of candidates) {
        const r = await fetch(url, { headers: { Authorization: `Key ${FAL_KEY}` } });
        if (r.ok) { resultRes = r; break; }
        lastErr = `${r.status} from ${url.slice(0, 80)}`;
        console.warn("[battle] result fetch failed:", lastErr);
      }

      if (!resultRes) {
        console.error("[battle] all result URLs failed. last:", lastErr);
        return NextResponse.json({ status: "error", detail: `Result fetch failed: ${lastErr}` });
      }

      const raw    = await resultRes.json();
      const result = raw.data ?? raw;

      console.log("[battle] raw result keys:", Object.keys(raw));
      console.log("[battle] result snippet:", JSON.stringify(result).slice(0, 300));

      const video_url =
        result.video?.url        ??
        result.output?.video_url ??
        result.outputs?.[0]?.url ??
        result.video_url         ??
        raw.video?.url           ??
        raw.output?.video_url;

      if (!video_url) {
        console.error("[battle] COMPLETED but no video_url:", JSON.stringify(raw).slice(0, 500));
      }

      return NextResponse.json({
        status: "COMPLETED",
        video_url: video_url ?? null,
        debug: Object.keys(raw),
        raw_snippet: !video_url ? JSON.stringify(raw).slice(0, 300) : undefined,
      });
    }

    return NextResponse.json({ status, queue_position: statusData.queue_position ?? null });

  } catch (err: any) {
    console.error("[battle] GET error:", err);
    return NextResponse.json({ status: "error", detail: err.message });
  }
}
