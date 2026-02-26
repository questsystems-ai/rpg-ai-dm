import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function GET(req: NextRequest) {
  const bookId = req.nextUrl.searchParams.get("bookId");
  const token = req.headers.get("x-credit-token");

  if (!bookId || !token) {
    return NextResponse.json({ error: "bookId and token required" }, { status: 400 });
  }

  const { data: book } = await supabaseAdmin
    .from("books")
    .select("id, title, author, status, chapter_count, error_message")
    .eq("id", bookId)
    .eq("token", token)  // security: only owner can see their book
    .single();

  if (!book) return NextResponse.json({ error: "not found" }, { status: 404 });

  // Get scene and illustration counts for progress info
  const { data: chapters } = await supabaseAdmin
    .from("book_chapters")
    .select("scenes")
    .eq("book_id", bookId);

  const totalScenes = chapters?.reduce((sum, ch) => sum + ((ch.scenes as any[])?.length ?? 0), 0) ?? 0;

  const { count: illustrationCount } = await supabaseAdmin
    .from("book_illustrations")
    .select("id", { count: "exact", head: true })
    .eq("book_id", bookId);

  return NextResponse.json({
    ...book,
    totalScenes,
    illustrationsGenerated: illustrationCount ?? 0,
  });
}
