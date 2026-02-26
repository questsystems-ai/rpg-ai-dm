import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import type { WorldBible } from "@/lib/illustrator-types";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const WORLD_BIBLE_SYSTEM = `You are a literary analyst specializing in romantasy fiction.
Your task is to extract structured world-building data from a novel for use in AI image generation.

You will receive the full text of a romantasy novel in chapters.
Extract and return a JSON object with this exact structure:

{
  "title": "string — novel title if determinable",
  "author": "string — author if determinable",
  "characters": [
    {
      "name": "string — primary name",
      "aliases": ["array of other names/titles used"],
      "role": "protagonist|love_interest|antagonist|supporting",
      "species": "string — human/fae/vampire/etc",
      "appearance": "string — detailed physical description",
      "personality": "string — key personality traits",
      "speechPattern": "string — how they speak",
      "promptKeywords": "string — comma-separated image generation keywords for this character"
    }
  ],
  "locations": [
    {
      "name": "string — location name",
      "aliases": ["other names used"],
      "atmosphere": "string — mood and feeling",
      "lighting": "string — typical lighting",
      "promptKeywords": "string — comma-separated image generation keywords"
    }
  ],
  "styleFingerprint": {
    "tone": "string — overall emotional tone of the novel",
    "colorPalette": "string — dominant colors suggested by the writing",
    "artistMatch": "string — one of: Luis Royo, Boris Vallejo, Stephanie Law, Michael Whelan, Alphonse Mucha, John William Waterhouse, Gustav Klimt",
    "visualStyle": "string — painterly/cinematic/ethereal/gothic/etc"
  },
  "relationshipMap": {
    "CharacterA": {
      "CharacterB": "string describing their relationship dynamic"
    }
  }
}

IMPORTANT for promptKeywords:
- Write as comma-separated descriptors an AI image model would understand
- Be specific about physical features: hair color, eye color, height, build
- Include species markers: pointed ears, wings, scales, etc.
- Include typical attire/aesthetic
- Example: "tall male high fae, silver-white hair, violet glowing eyes, pointed ears, dark court attire with silver embroidery, commanding ancient presence"

Return ONLY the JSON object. No preamble, no explanation, no markdown code fences.`;

export async function POST(req: NextRequest) {
  const { bookId } = await req.json();
  if (!bookId) return NextResponse.json({ error: "bookId required" }, { status: 400 });

  await supabaseAdmin.from("books").update({ status: "building_world_bible" }).eq("id", bookId);

  try {
    // Fetch all chapters
    const { data: chapters } = await supabaseAdmin
      .from("book_chapters")
      .select("chapter_number, chapter_title, raw_text")
      .eq("book_id", bookId)
      .order("chapter_number");

    if (!chapters?.length) throw new Error("No chapters found");

    // Use first 30% of book for world bible (characters established early)
    // Cap at ~80k tokens to stay within Claude's context
    const sampleChapters = chapters.slice(0, Math.max(3, Math.floor(chapters.length * 0.3)));
    const combinedText = sampleChapters
      .map(c => `=== ${c.chapter_title} ===\n${c.raw_text}`)
      .join("\n\n")
      .slice(0, 120000); // ~30k tokens

    const response = await anthropic.messages.create({
      model: "claude-opus-4-5",  // Use Opus for world bible — quality critical
      max_tokens: 4000,
      system: WORLD_BIBLE_SYSTEM,
      messages: [{ role: "user", content: combinedText }],
    });

    const text = response.content[0].type === "text" ? response.content[0].text : "";

    let worldBible: Partial<WorldBible> & { title?: string; author?: string };
    try {
      worldBible = JSON.parse(text);
    } catch {
      // Try to extract JSON if model added any wrapper text
      const match = text.match(/\{[\s\S]*\}/);
      if (!match) throw new Error("Claude returned invalid JSON for world bible");
      worldBible = JSON.parse(match[0]);
    }

    // Update book title/author if extracted
    if (worldBible.title || worldBible.author) {
      await supabaseAdmin.from("books").update({
        title: worldBible.title,
        author: worldBible.author,
      }).eq("id", bookId);
    }

    // Store world bible
    await supabaseAdmin.from("book_world_bible").insert({
      book_id: bookId,
      characters: worldBible.characters ?? [],
      locations: worldBible.locations ?? [],
      style_fingerprint: worldBible.styleFingerprint ?? {},
      relationship_map: worldBible.relationshipMap ?? {},
    });

    await supabaseAdmin.from("books").update({ status: "world_bible_complete" }).eq("id", bookId);

    return NextResponse.json({ success: true, characterCount: worldBible.characters?.length ?? 0 });

  } catch (err: any) {
    await supabaseAdmin.from("books").update({ status: "error", error_message: err.message }).eq("id", bookId);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
