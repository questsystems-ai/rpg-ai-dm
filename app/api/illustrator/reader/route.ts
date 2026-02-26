import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function GET(req: NextRequest) {
  const bookId = req.nextUrl.searchParams.get("bookId");
  const chapter = parseInt(req.nextUrl.searchParams.get("chapter") ?? "1");
  const token = req.headers.get("x-credit-token");

  if (!bookId || !token) {
    return NextResponse.json({ error: "bookId and token required" }, { status: 400 });
  }

  // Verify ownership
  const { data: book } = await supabaseAdmin
    .from("books").select("id, chapter_count").eq("id", bookId).eq("token", token).single();
  if (!book) return NextResponse.json({ error: "not found" }, { status: 404 });

  // Get chapter text + scenes
  const { data: chapterData } = await supabaseAdmin
    .from("book_chapters")
    .select("chapter_title, raw_text, scenes")
    .eq("book_id", bookId)
    .eq("chapter_number", chapter)
    .single();

  if (!chapterData) return NextResponse.json({ error: "chapter not found" }, { status: 404 });

  // Get illustrations for this chapter
  const { data: illustrations } = await supabaseAdmin
    .from("book_illustrations")
    .select("scene_index, scene_type, image_url, video_url, carbon_grams")
    .eq("book_id", bookId)
    .eq("chapter_number", chapter);

  // Merge illustrations into scenes
  const scenes = ((chapterData?.scenes as any[]) ?? []).map(scene => ({
    ...scene,
    imageUrl: illustrations?.find(i => i.scene_index === scene.sceneIndex)?.image_url ?? null,
    videoUrl: illustrations?.find(i => i.scene_index === scene.sceneIndex)?.video_url ?? null,
  }));

  return NextResponse.json({
    title: chapterData.chapter_title,
    text: chapterData.raw_text,
    scenes,
    totalChapters: book.chapter_count ?? 0,
  });
}
