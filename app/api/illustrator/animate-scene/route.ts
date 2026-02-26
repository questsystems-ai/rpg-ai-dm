import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

const FAL_KEY = process.env.FAL_KEY!;

const MOTION_PROMPTS: Record<string, string> = {
  almost_kiss: "characters lean slowly closer, breath visible in the air, hair moving gently, tension building, neither moves away",
  kiss: "tender movement, soft light shifting, hair moving gently, deeply intimate",
  charged_conversation: "subtle expressions shifting, eyes meeting and breaking away, chest rising with breath, charged stillness",
  romantic_tension: "subtle atmospheric movement, soft light flickering, fabric shifting, electric stillness",
  emotional_confession: "trembling breath, eyes glistening, stillness with great weight in it",
  court_intrigue: "figures shifting with careful deliberateness, candlelight flickering, slow strategic movement",
  magic_scene: "magical light pulsing and drifting, ethereal energy moving, hair lifting slightly",
  quiet_moment: "soft natural light shifting, gentle breathing movement, peaceful stillness",
  default: "subtle atmospheric movement, cinematic stillness with life in it, romantic atmosphere",
};

export async function POST(req: NextRequest) {
  const token = req.headers.get("x-credit-token");
  if (!token) return NextResponse.json({ error: "token required" }, { status: 401 });

  const { bookId, chapterNumber, sceneIndex, model = "wan-2.2" } = await req.json();

  // Get the illustration
  const { data: illus } = await supabaseAdmin
    .from("book_illustrations")
    .select("image_url, scene_type, prompt_used")
    .eq("book_id", bookId)
    .eq("chapter_number", chapterNumber)
    .eq("scene_index", sceneIndex)
    .single();

  if (!illus?.image_url) return NextResponse.json({ error: "no illustration found" }, { status: 404 });

  const motionPrompt = MOTION_PROMPTS[illus.scene_type] ?? MOTION_PROMPTS.default;

  // Submit to animation queue
  const animModel = model === "kling-3.0"
    ? "fal-ai/kling-video/v1.6/pro/image-to-video"
    : "fal-ai/wan-i2v";

  try {
    const submitRes = await fetch(`https://fal.run/${animModel}`, {
      method: "POST",
      headers: { "Authorization": `Key ${FAL_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ image_url: illus.image_url, prompt: motionPrompt }),
    });

    const submitData = await submitRes.json();

    // If we got a video URL directly, store it
    const videoUrl = submitData.video?.url ?? submitData.output?.video?.url;
    if (videoUrl) {
      await supabaseAdmin.from("book_illustrations").update({ video_url: videoUrl })
        .eq("book_id", bookId)
        .eq("chapter_number", chapterNumber)
        .eq("scene_index", sceneIndex);

      return NextResponse.json({ videoUrl, status: "complete" });
    }

    // Otherwise return queue info for client polling
    const { request_id, status_url, response_url } = submitData;
    return NextResponse.json({ requestId: request_id, statusUrl: status_url, responseUrl: response_url, status: "queued" });

  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
