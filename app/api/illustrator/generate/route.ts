import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { getCarbonEstimate } from "@/lib/carbon";

const FAL_KEY = process.env.FAL_KEY!;

async function generateImage(prompt: string): Promise<string> {
  const response = await fetch("https://fal.run/fal-ai/imagen4/preview", {
    method: "POST",
    headers: {
      "Authorization": `Key ${FAL_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      prompt,
      aspect_ratio: "2:3",   // portrait/book page orientation
      num_images: 1,
      safety_filter_level: "block_only_high",
    }),
  });

  const data = await response.json();
  return data.images?.[0]?.url ?? data.image?.url ?? "";
}

export async function POST(req: NextRequest) {
  const token = req.headers.get("x-credit-token");
  if (!token) return NextResponse.json({ error: "token required" }, { status: 401 });

  const { bookId, chapterNumber, sceneIndex, priority } = await req.json();
  if (!bookId) return NextResponse.json({ error: "bookId required" }, { status: 400 });

  try {
    // Fetch scenes to illustrate
    const { data: chapters } = await supabaseAdmin
      .from("book_chapters")
      .select("chapter_number, scenes")
      .eq("book_id", bookId)
      .order("chapter_number");

    if (!chapters) throw new Error("No chapters found");

    await supabaseAdmin.from("books").update({ status: "generating_illustrations" }).eq("id", bookId);

    let generated = 0;
    let skipped = 0;

    for (const chapter of chapters) {
      if (chapterNumber && chapter.chapter_number !== chapterNumber) continue;

      const scenes = (chapter.scenes as any[]) ?? [];

      for (const scene of scenes) {
        if (sceneIndex !== undefined && scene.sceneIndex !== sceneIndex) continue;
        if (priority && scene.illustrationPriority !== priority) continue;
        if (!scene.generatedPrompt) { skipped++; continue; }

        // Check if already illustrated
        const { data: existing } = await supabaseAdmin
          .from("book_illustrations")
          .select("id")
          .eq("book_id", bookId)
          .eq("chapter_number", chapter.chapter_number)
          .eq("scene_index", scene.sceneIndex)
          .single();

        if (existing) { skipped++; continue; }

        try {
          const imageUrl = await generateImage(scene.generatedPrompt);
          if (!imageUrl) continue;

          const carbon = getCarbonEstimate("imagen4");

          await supabaseAdmin.from("book_illustrations").insert({
            book_id: bookId,
            chapter_number: chapter.chapter_number,
            scene_index: scene.sceneIndex,
            scene_type: scene.sceneType,
            image_url: imageUrl,
            prompt_used: scene.generatedPrompt,
            model_used: "imagen4",
            carbon_grams: carbon.grams,
          });

          generated++;

          // Small delay to avoid rate limiting
          await new Promise(r => setTimeout(r, 800));

        } catch (sceneErr) {
          console.error(`Illustration failed for scene ${scene.sceneIndex}:`, sceneErr);
        }
      }
    }

    await supabaseAdmin.from("books").update({ status: "ready" }).eq("id", bookId);

    return NextResponse.json({ success: true, generated, skipped });

  } catch (err: any) {
    await supabaseAdmin.from("books").update({ status: "error", error_message: err.message }).eq("id", bookId);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
