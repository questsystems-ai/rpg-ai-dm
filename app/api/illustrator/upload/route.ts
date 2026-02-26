import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function POST(req: NextRequest) {
  const token = req.headers.get("x-credit-token");
  if (!token) return NextResponse.json({ error: "token required" }, { status: 401 });

  const formData = await req.formData();
  const file = formData.get("file") as File;
  if (!file) return NextResponse.json({ error: "file required" }, { status: 400 });

  const fileType = file.name.endsWith(".epub") ? "epub" : "pdf";
  const buffer = Buffer.from(await file.arrayBuffer());

  // Create book record
  const { data: book, error: bookError } = await supabaseAdmin
    .from("books")
    .insert({ token, status: "extracting", title: file.name.replace(/\.[^.]+$/, "") })
    .select()
    .single();

  if (bookError) return NextResponse.json({ error: bookError.message }, { status: 500 });

  // Extract text async — return book_id immediately, process in background
  extractAndStore(book.id, buffer, fileType).catch(console.error);

  return NextResponse.json({ bookId: book.id, status: "extracting" });
}

async function extractAndStore(bookId: string, buffer: Buffer, fileType: string) {
  try {
    let chapters: { title: string; text: string }[] = [];

    if (fileType === "epub") {
      chapters = await extractEpubChapters(buffer);
    } else {
      chapters = await extractPdfChapters(buffer);
    }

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
    await supabaseAdmin.from("books").update({
      status: "error",
      error_message: err.message,
    }).eq("id", bookId);
  }
}

async function extractEpubChapters(buffer: Buffer): Promise<{ title: string; text: string }[]> {
  const AdmZip = require("adm-zip");
  const cheerio = require("cheerio");

  const zip = new AdmZip(buffer);

  // Find OPF manifest
  const containerXml = zip.readAsText("META-INF/container.xml");
  const $ = cheerio.load(containerXml, { xmlMode: true });
  const opfPath = $("rootfile").attr("full-path") || "OEBPS/content.opf";
  const opfDir = opfPath.split("/").slice(0, -1).join("/");

  const opfXml = zip.readAsText(opfPath);
  const $opf = cheerio.load(opfXml, { xmlMode: true });

  // Get spine order
  const spineItems: string[] = [];
  $opf("spine itemref").each((_: any, el: any) => {
    const idref = $opf(el).attr("idref");
    const item = $opf(`manifest item[id="${idref}"]`);
    const href = item.attr("href");
    if (href) spineItems.push(href);
  });

  const chapters: { title: string; text: string }[] = [];

  for (const href of spineItems) {
    const fullPath = opfDir ? `${opfDir}/${href}` : href;
    try {
      const html = zip.readAsText(fullPath);
      const $ch = cheerio.load(html);

      // Extract title from h1/h2 or filename
      const title = $ch("h1, h2").first().text().trim() ||
        href.replace(/.*\//, "").replace(/\.[^.]+$/, "");

      // Extract clean text
      $ch("script, style, nav").remove();
      const text = $ch("body").text().replace(/\s+/g, " ").trim();

      if (text.length > 200) { // skip nav/toc pages
        chapters.push({ title, text });
      }
    } catch {}
  }

  return chapters;
}

async function extractPdfChapters(buffer: Buffer): Promise<{ title: string; text: string }[]> {
  const pdfParse = require("pdf-parse");
  const data = await pdfParse(buffer);
  const fullText = data.text;

  // Split by chapter headings (common patterns)
  const chapterRegex = /\n(chapter\s+\w+[^\n]*)\n/gi;
  const parts = fullText.split(chapterRegex);

  const chapters: { title: string; text: string }[] = [];

  if (parts.length <= 1) {
    // No chapter headings found — split by rough page count
    const chunkSize = 3000;
    for (let i = 0; i < fullText.length; i += chunkSize) {
      chapters.push({
        title: `Section ${Math.floor(i / chunkSize) + 1}`,
        text: fullText.slice(i, i + chunkSize),
      });
    }
  } else {
    for (let i = 1; i < parts.length; i += 2) {
      chapters.push({
        title: parts[i].trim(),
        text: (parts[i + 1] || "").trim(),
      });
    }
  }

  return chapters;
}
