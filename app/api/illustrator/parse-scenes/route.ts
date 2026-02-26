import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import type { SceneEntry, WorldBible } from "@/lib/illustrator-types";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

function buildSceneSystemPrompt(worldBible: WorldBible): string {
  const charList = worldBible.characters
    .map(c => `- ${c.name} (${c.aliases.join("/")}): ${c.promptKeywords}`)
    .join("\n");
  const locList = worldBible.locations
    .map(l => `- ${l.name}: ${l.promptKeywords}`)
    .join("\n");

  return `You are a scene director for an AI-illustrated romantasy novel.

WORLD BIBLE:
Characters:
${charList}

Locations:
${locList}

Style: ${worldBible.styleFingerprint.tone}, ${worldBible.styleFingerprint.colorPalette}
Artist match: ${worldBible.styleFingerprint.artistMatch}
Visual style: ${worldBible.styleFingerprint.visualStyle}

Your task: analyze a chapter and return a JSON array of scenes.
Each scene object:
{
  "sceneIndex": number,
  "startParagraph": number,
  "endParagraph": number,
  "location": "location name from world bible or 'unknown'",
  "charactersPresent": ["names from world bible"],
  "sceneType": "first_meeting|charged_conversation|almost_kiss|kiss|romantic_tension|emotional_confession|betrayal|reconciliation|action_combat|court_intrigue|quiet_moment|creature_encounter|magic_scene|establishing_location|chapter_opener|general",
  "emotionalBeat": "one sentence describing the emotional core of this scene",
  "isKeyMoment": boolean (true for romantic peaks, major revelations, high drama),
  "illustrationPriority": "high|medium|low",
  "generatedPrompt": "full Imagen 4 prompt for this scene"
}

For generatedPrompt, assemble from world bible data:
[tone/mood] + [character appearance keywords] + [location keywords] + [scene type description] + [emotional beat] + [style: in the style of ${worldBible.styleFingerprint.artistMatch}] + [", fantasy illustration, cinematic composition, Imagen 4"]

Return ONLY the JSON array. No markdown fences, no explanation.`;
}

export async function POST(req: NextRequest) {
  const { bookId, chapterNumber } = await req.json();
  if (!bookId) return NextResponse.json({ error: "bookId required" }, { status: 400 });

  try {
    // Fetch world bible
    const { data: wbRow } = await supabaseAdmin
      .from("book_world_bible")
      .select("*")
      .eq("book_id", bookId)
      .single();

    if (!wbRow) throw new Error("World bible not found — run extract-world first");

    const worldBible: WorldBible = {
      bookId,
      characters: wbRow.characters,
      locations: wbRow.locations,
      styleFingerprint: wbRow.style_fingerprint,
      relationshipMap: wbRow.relationship_map,
    };

    // Determine which chapters to process
    let query = supabaseAdmin
      .from("book_chapters")
      .select("*")
      .eq("book_id", bookId)
      .order("chapter_number");

    if (chapterNumber) {
      query = query.eq("chapter_number", chapterNumber);
    }

    const { data: chapters } = await query;
    if (!chapters?.length) throw new Error("No chapters found");

    await supabaseAdmin.from("books").update({ status: "parsing_scenes" }).eq("id", bookId);

    const systemPrompt = buildSceneSystemPrompt(worldBible);
    let totalScenes = 0;

    for (const chapter of chapters) {
      try {
        const response = await anthropic.messages.create({
          model: "claude-sonnet-4-5",  // Sonnet sufficient for scene parsing
          max_tokens: 6000,
          system: systemPrompt,
          messages: [{
            role: "user",
            content: `Chapter ${chapter.chapter_number}: ${chapter.chapter_title}\n\n${chapter.raw_text.slice(0, 15000)}`,
          }],
        });

        const text = response.content[0].type === "text" ? response.content[0].text : "[]";

        let scenes: SceneEntry[];
        try {
          scenes = JSON.parse(text);
        } catch {
          const match = text.match(/\[[\s\S]*\]/);
          scenes = match ? JSON.parse(match[0]) : [];
        }

        // Attach chapter number to each scene
        scenes = scenes.map(s => ({ ...s, chapterNumber: chapter.chapter_number }));

        // Update chapter with scenes
        await supabaseAdmin
          .from("book_chapters")
          .update({ scenes })
          .eq("id", chapter.id);

        totalScenes += scenes.length;

      } catch (chapterErr) {
        console.error(`Scene parsing failed for chapter ${chapter.chapter_number}:`, chapterErr);
        // Continue with other chapters
      }
    }

    await supabaseAdmin.from("books").update({ status: "scenes_parsed" }).eq("id", bookId);

    return NextResponse.json({ success: true, totalScenes });

  } catch (err: any) {
    await supabaseAdmin.from("books").update({ status: "error", error_message: err.message }).eq("id", bookId);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
