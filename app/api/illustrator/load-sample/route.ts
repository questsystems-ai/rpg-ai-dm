import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { SAMPLE_BOOKS } from "@/lib/sample-books";

export async function POST(req: NextRequest) {
  const token = req.headers.get("x-credit-token");
  if (!token) return NextResponse.json({ error: "token required" }, { status: 401 });

  const { sampleId } = await req.json();
  const sample = SAMPLE_BOOKS.find(b => b.id === sampleId);
  if (!sample) return NextResponse.json({ error: "unknown sample book" }, { status: 400 });

  // Check if already loaded for this token
  const { data: existing } = await supabaseAdmin
    .from("books")
    .select("id, status")
    .eq("token", token)
    .eq("title", sample.title)
    .single();

  if (existing) {
    return NextResponse.json({ bookId: existing.id, status: existing.status, alreadyLoaded: true });
  }

  // Create book record
  const { data: book, error: bookError } = await supabaseAdmin
    .from("books")
    .insert({
      token,
      title: sample.title,
      author: sample.author,
      status: "extracting",
    })
    .select()
    .single();

  if (bookError) return NextResponse.json({ error: bookError.message }, { status: 500 });

  // Fetch and process in background
  fetchAndChunk(book.id, sample.textUrl, sample.title).catch(console.error);

  return NextResponse.json({ bookId: book.id, status: "extracting" });
}

async function fetchAndChunk(bookId: string, textUrl: string, title: string) {
  try {
    // Fetch plain text from Gutenberg
    const res = await fetch(textUrl);
    if (!res.ok) throw new Error(`Failed to fetch from Gutenberg: ${res.status}`);
    let fullText = await res.text();

    // Strip Gutenberg header/footer boilerplate
    fullText = stripGutenbergBoilerplate(fullText);

    // Split into chapters
    const chapters = chunkIntoChapters(fullText, title);

    // Store chapters
    for (let i = 0; i < chapters.length; i++) {
      await supabaseAdmin.from("book_chapters").insert({
        book_id: bookId,
        chapter_number: i + 1,
        chapter_title: chapters[i].title,
        raw_text: chapters[i].text,
        scenes: [],
      });
    }

    await supabaseAdmin.from("books").update({
      chapter_count: chapters.length,
      status: "extracting_complete",
    }).eq("id", bookId);

  } catch (err: any) {
    console.error("Sample book ingestion failed:", err);
    await supabaseAdmin.from("books").update({
      status: "error",
      error_message: err.message,
    }).eq("id", bookId);
  }
}

function stripGutenbergBoilerplate(text: string): string {
  // Find start marker
  const startMarkers = [
    /\*{3}\s*START OF TH(E|IS) PROJECT GUTENBERG EBOOK[^\n]*/i,
    /\*{3}\s*START OF THE PROJECT GUTENBERG[^\n]*/i,
  ];
  for (const re of startMarkers) {
    const m = text.match(re);
    if (m && m.index !== undefined) {
      text = text.slice(m.index + m[0].length);
      break;
    }
  }

  // Find end marker
  const endMarkers = [
    /\*{3}\s*END OF TH(E|IS) PROJECT GUTENBERG EBOOK[^\n]*/i,
    /\*{3}\s*END OF THE PROJECT GUTENBERG[^\n]*/i,
    /End of the Project Gutenberg/i,
    /End of Project Gutenberg/i,
  ];
  for (const re of endMarkers) {
    const m = text.match(re);
    if (m && m.index !== undefined) {
      text = text.slice(0, m.index);
      break;
    }
  }

  return text.trim();
}

function chunkIntoChapters(
  text: string,
  _title: string
): { title: string; text: string }[] {
  // Try common chapter heading patterns
  const patterns = [
    // "CHAPTER I", "CHAPTER 1", "CHAPTER I.", "CHAPTER ONE", "Chapter I — Title"
    /\n(CHAPTER\s+[IVXLCDM\d]+[^\n]*)\n/gi,
    // "I.", "II.", "III." as standalone lines
    /\n([IVXLCDM]+\.)\s*\n/g,
    // Numbered sections: "1.", "2."
    /\n(\d+\.)\s*\n/g,
  ];

  for (const regex of patterns) {
    const parts = text.split(regex);
    if (parts.length > 3) {
      // Successfully split
      const chapters: { title: string; text: string }[] = [];
      // parts[0] is preamble (before first chapter heading)
      // parts[1] is first heading, parts[2] is first body, etc.

      // If there's substantial preamble, include it
      const preamble = parts[0].trim();
      if (preamble.length > 500) {
        chapters.push({ title: "Preface", text: preamble });
      }

      for (let i = 1; i < parts.length; i += 2) {
        const heading = parts[i]?.trim() ?? `Section ${Math.ceil(i / 2)}`;
        const body = (parts[i + 1] ?? "").trim();
        if (body.length > 200) {
          chapters.push({ title: heading, text: body });
        }
      }

      if (chapters.length >= 2) return chapters;
    }
  }

  // Fallback: split by rough word count (~4000 words per chunk)
  const words = text.split(/\s+/);
  const chunkSize = 4000;
  const chapters: { title: string; text: string }[] = [];

  for (let i = 0; i < words.length; i += chunkSize) {
    const chunk = words.slice(i, i + chunkSize).join(" ");
    if (chunk.length > 200) {
      chapters.push({
        title: `Section ${chapters.length + 1}`,
        text: chunk,
      });
    }
  }

  return chapters;
}
