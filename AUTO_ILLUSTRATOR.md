# Romantasy Auto-Illustrator — Build Spec
> Paste as first message in Claude Code session.
> Execute tasks sequentially. Complete and verify each before proceeding.
> This is a multi-session build. Tasks 1–4 are Session A. Tasks 5–8 are Session B.

---

## Concept

User uploads a romantasy novel (EPUB or PDF they own).
The system:
1. Extracts text and chunks by chapter
2. Runs two Claude passes: World Bible extraction + Scene parsing
3. Assembles Imagen 4 prompts from structured data
4. Generates illustrations for every scene
5. Presents a beautiful illustrated reading experience
6. Offers animation upgrades for key romantic/dramatic scenes

**Copyright model:** User's upload is private to their account token.
No shared library. Each user's book data is siloed. Personal fair use.

**Economics:**
- Static illustrations: ~$3–4/book in compute (charge $15–20)
- Animation upgrades: ~$0.30/scene (WAN) or ~$1.50/scene (Kling)
- Margin is healthy at these prices

---

## Stack additions needed

```bash
npm install epub.js
npm install pdf-parse
npm install @anthropic-ai/sdk  # if not already installed
```

---

## Data Architecture

### Supabase tables to create manually before starting:

```sql
-- Book registry per user token
CREATE TABLE books (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  token TEXT NOT NULL,              -- user's anonymous credit token
  title TEXT,
  author TEXT,
  chapter_count INTEGER,
  status TEXT DEFAULT 'uploading',  -- uploading | extracting | illustrating | ready | error
  created_at TIMESTAMPTZ DEFAULT now(),
  error_message TEXT
);

-- World Bible — extracted once per book
CREATE TABLE book_world_bible (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  book_id UUID REFERENCES books(id) ON DELETE CASCADE,
  characters JSONB,    -- array of CharacterEntry
  locations JSONB,     -- array of LocationEntry
  style_fingerprint JSONB,
  relationship_map JSONB,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Chapters with scene data
CREATE TABLE book_chapters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  book_id UUID REFERENCES books(id) ON DELETE CASCADE,
  chapter_number INTEGER,
  chapter_title TEXT,
  raw_text TEXT,
  scenes JSONB,        -- array of SceneEntry
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Generated illustrations per scene
CREATE TABLE book_illustrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  book_id UUID REFERENCES books(id) ON DELETE CASCADE,
  chapter_number INTEGER,
  scene_index INTEGER,
  scene_type TEXT,
  image_url TEXT,      -- fal.ai CDN URL (ephemeral — regenerate if expired)
  video_url TEXT,      -- Kling/WAN video URL (optional, user-purchased)
  prompt_used TEXT,
  model_used TEXT,
  carbon_grams REAL,
  created_at TIMESTAMPTZ DEFAULT now()
);
```

---

## TypeScript Types — create `lib/illustrator-types.ts`

```typescript
export interface CharacterEntry {
  name: string;
  aliases: string[];            // "Rhys", "Rhysand", "The High Lord"
  role: "protagonist" | "love_interest" | "antagonist" | "supporting";
  species: string;              // "High Fae", "human", "half-blood"
  appearance: string;           // physical description for image prompts
  personality: string;          // for behavioral cues
  speechPattern: string;        // how they talk (terse, formal, teasing)
  promptKeywords: string;       // assembled image generation keywords
}

export interface LocationEntry {
  name: string;
  aliases: string[];
  atmosphere: string;           // "candlelit", "oppressive marble", "wild forest"
  lighting: string;             // typical lighting for this location
  promptKeywords: string;       // assembled image generation keywords
}

export interface StyleFingerprint {
  tone: string;                 // "dark romantic", "slow burn tension", "witty banter"
  colorPalette: string;         // "jewel tones, deep shadows, gold accents"
  artistMatch: string;          // best matching artist from our artist db
  visualStyle: string;          // "painterly fantasy", "cinematic", "ethereal"
}

export interface SceneEntry {
  sceneIndex: number;
  chapterNumber: number;
  startParagraph: number;
  endParagraph: number;
  location: string;             // references LocationEntry.name
  charactersPresent: string[];  // references CharacterEntry.name
  sceneType: SceneType;
  emotionalBeat: string;        // "first meeting — recognition", "almost-kiss interrupted"
  isKeyMoment: boolean;         // true = animation candidate
  illustrationPriority: "high" | "medium" | "low";
  generatedPrompt?: string;     // assembled after world bible pass
  imageUrl?: string;
  videoUrl?: string;
}

export type SceneType =
  | "first_meeting"
  | "charged_conversation"
  | "almost_kiss"
  | "kiss"
  | "romantic_tension"
  | "emotional_confession"
  | "betrayal"
  | "reconciliation"
  | "action_combat"
  | "court_intrigue"
  | "quiet_moment"
  | "creature_encounter"
  | "magic_scene"
  | "establishing_location"
  | "chapter_opener"
  | "general";

export interface WorldBible {
  bookId: string;
  characters: CharacterEntry[];
  locations: LocationEntry[];
  styleFingerprint: StyleFingerprint;
  relationshipMap: Record<string, Record<string, string>>; // char→char→relationship
}

export interface BookProcessingJob {
  bookId: string;
  token: string;
  status: "uploading" | "extracting" | "building_world_bible" |
          "parsing_scenes" | "generating_illustrations" | "ready" | "error";
  progress: number;   // 0–100
  currentTask: string;
}
```

---

## Task 1 — File Upload + Text Extraction

**Create `app/api/illustrator/upload/route.ts`**

Accepts multipart form data with EPUB or PDF file.
Extracts text by chapter. Stores in Supabase. Returns book_id.

```typescript
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY!
);

export async function POST(req: NextRequest) {
  const token = req.headers.get("x-credit-token");
  if (!token) return NextResponse.json({ error: "token required" }, { status: 401 });

  const formData = await req.formData();
  const file = formData.get("file") as File;
  if (!file) return NextResponse.json({ error: "file required" }, { status: 400 });

  const fileType = file.name.endsWith(".epub") ? "epub" : "pdf";
  const buffer = Buffer.from(await file.arrayBuffer());

  // Create book record
  const { data: book, error: bookError } = await supabase
    .from("books")
    .insert({ token, status: "extracting", title: file.name.replace(/\.[^.]+$/, "") })
    .select()
    .single();

  if (bookError) return NextResponse.json({ error: bookError.message }, { status: 500 });

  // Extract text async — return book_id immediately, process in background
  extractAndStore(book.id, buffer, fileType, supabase).catch(console.error);

  return NextResponse.json({ bookId: book.id, status: "extracting" });
}

async function extractAndStore(bookId: string, buffer: Buffer, fileType: string, supabase: any) {
  try {
    let chapters: { title: string; text: string }[] = [];

    if (fileType === "epub") {
      chapters = await extractEpubChapters(buffer);
    } else {
      chapters = await extractPdfChapters(buffer);
    }

    // Store chapters
    for (let i = 0; i < chapters.length; i++) {
      await supabase.from("book_chapters").insert({
        book_id: bookId,
        chapter_number: i + 1,
        chapter_title: chapters[i].title,
        raw_text: chapters[i].text,
        scenes: [],
      });
    }

    await supabase.from("books").update({
      chapter_count: chapters.length,
      status: "extracting_complete",
    }).eq("id", bookId);

  } catch (err: any) {
    await supabase.from("books").update({
      status: "error",
      error_message: err.message,
    }).eq("id", bookId);
  }
}

async function extractEpubChapters(buffer: Buffer): Promise<{ title: string; text: string }[]> {
  // Use AdmZip to unpack EPUB (it's a ZIP), parse OPF, extract HTML chapters
  const AdmZip = require("adm-zip");
  const cheerio = require("cheerio");

  const zip = new AdmZip(buffer);
  const entries = zip.getEntries();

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
```

**Install dependencies:**
```bash
npm install adm-zip cheerio pdf-parse
npm install --save-dev @types/adm-zip
```

**Verify:** Upload a test EPUB or PDF, confirm book row created in Supabase with chapters stored.

---

## Task 2 — World Bible Extraction (Claude Pass 1)

**Create `app/api/illustrator/extract-world/route.ts`**

Takes a book_id, reads all chapters from Supabase, runs Claude to build
the World Bible. This is the most important pass — quality here determines
all illustration quality downstream.

```typescript
import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { createClient } from "@supabase/supabase-js";
import type { WorldBible } from "@/lib/illustrator-types";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY!
);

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

  await supabase.from("books").update({ status: "building_world_bible" }).eq("id", bookId);

  try {
    // Fetch all chapters
    const { data: chapters } = await supabase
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

    let worldBible: Partial<WorldBible>;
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
      await supabase.from("books").update({
        title: (worldBible as any).title,
        author: (worldBible as any).author,
      }).eq("id", bookId);
    }

    // Store world bible
    await supabase.from("book_world_bible").insert({
      book_id: bookId,
      characters: worldBible.characters ?? [],
      locations: worldBible.locations ?? [],
      style_fingerprint: worldBible.styleFingerprint ?? {},
      relationship_map: worldBible.relationshipMap ?? {},
    });

    await supabase.from("books").update({ status: "world_bible_complete" }).eq("id", bookId);

    return NextResponse.json({ success: true, characterCount: worldBible.characters?.length ?? 0 });

  } catch (err: any) {
    await supabase.from("books").update({ status: "error", error_message: err.message }).eq("id", bookId);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
```

**Verify:** Call with a book_id that has chapters → world_bible row created in Supabase with characters/locations populated.

---

## Task 3 — Scene Parsing (Claude Pass 2)

**Create `app/api/illustrator/parse-scenes/route.ts`**

Processes chapters one at a time, identifying scenes and generating Imagen prompts.
Runs after world bible is complete.

```typescript
import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { createClient } from "@supabase/supabase-js";
import type { SceneEntry, WorldBible } from "@/lib/illustrator-types";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY!
);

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
    const { data: wbRow } = await supabase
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
    const { data: chapters } = await supabase
      .from("book_chapters")
      .select("*")
      .eq("book_id", bookId)
      .order("chapter_number")
      .then(r => chapterNumber
        ? { data: r.data?.filter(c => c.chapter_number === chapterNumber) }
        : r
      );

    if (!chapters?.length) throw new Error("No chapters found");

    await supabase.from("books").update({ status: "parsing_scenes" }).eq("id", bookId);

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
        await supabase
          .from("book_chapters")
          .update({ scenes })
          .eq("id", chapter.id);

        totalScenes += scenes.length;

      } catch (chapterErr) {
        console.error(`Scene parsing failed for chapter ${chapter.chapter_number}:`, chapterErr);
        // Continue with other chapters
      }
    }

    await supabase.from("books").update({ status: "scenes_parsed" }).eq("id", bookId);

    return NextResponse.json({ success: true, totalScenes });

  } catch (err: any) {
    await supabase.from("books").update({ status: "error", error_message: err.message }).eq("id", bookId);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
```

**Verify:** After calling with a bookId, chapters in Supabase have scenes arrays populated with prompts.

---

## Task 4 — Illustration Generation

**Create `app/api/illustrator/generate/route.ts`**

Takes book_id (and optionally chapter_number + scene_index), generates
illustrations using the prompts from scene parsing. Respects credit balance.

```typescript
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getCarbonEstimate } from "@/lib/carbon";

const FAL_KEY = process.env.FAL_KEY!;
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY!
);

async function generateImage(prompt: string): Promise<string> {
  // Use Imagen 4 for complex multi-character scenes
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
    const { data: chapters } = await supabase
      .from("book_chapters")
      .select("chapter_number, scenes")
      .eq("book_id", bookId)
      .order("chapter_number");

    if (!chapters) throw new Error("No chapters found");

    await supabase.from("books").update({ status: "generating_illustrations" }).eq("id", bookId);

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
        const { data: existing } = await supabase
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

          await supabase.from("book_illustrations").insert({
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

    await supabase.from("books").update({ status: "ready" }).eq("id", bookId);

    return NextResponse.json({ success: true, generated, skipped });

  } catch (err: any) {
    await supabase.from("books").update({ status: "error", error_message: err.message }).eq("id", bookId);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
```

**Verify:** Calling generate for a processed book creates rows in book_illustrations with real image URLs.

---

## Task 5 — Book Status + Data API

**Create `app/api/illustrator/status/route.ts`** — poll processing status:

```typescript
export async function GET(req: NextRequest) {
  const bookId = req.nextUrl.searchParams.get("bookId");
  const token = req.headers.get("x-credit-token");

  const { data: book } = await supabase
    .from("books")
    .select("id, title, author, status, chapter_count, error_message")
    .eq("id", bookId)
    .eq("token", token)  // security: only owner can see their book
    .single();

  return NextResponse.json(book ?? { error: "not found" });
}
```

**Create `app/api/illustrator/reader/route.ts`** — get reading data for a chapter:

```typescript
export async function GET(req: NextRequest) {
  const bookId = req.nextUrl.searchParams.get("bookId");
  const chapter = parseInt(req.nextUrl.searchParams.get("chapter") ?? "1");
  const token = req.headers.get("x-credit-token");

  // Verify ownership
  const { data: book } = await supabase
    .from("books").select("id").eq("id", bookId).eq("token", token).single();
  if (!book) return NextResponse.json({ error: "not found" }, { status: 404 });

  // Get chapter text + scenes
  const { data: chapterData } = await supabase
    .from("book_chapters")
    .select("chapter_title, raw_text, scenes")
    .eq("book_id", bookId)
    .eq("chapter_number", chapter)
    .single();

  // Get illustrations for this chapter
  const { data: illustrations } = await supabase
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
    title: chapterData?.chapter_title,
    text: chapterData?.raw_text,
    scenes,
    totalChapters: 0, // filled client-side
  });
}
```

**Verify:** Status endpoint returns book processing state. Reader endpoint returns chapter with merged illustration URLs.

---

## Task 6 — Upload + Processing UI

**Create `app/realm/illustrator/page.tsx`** — the upload and library page.

Layout:
- Header: "📖 Auto-Illustrator" with rose accent, subtitle "Upload your novel. Read it illustrated."
- Upload zone: drag-and-drop EPUB or PDF, "Your book stays private — we process it for your account only"
- Processing status panel: shows current step with progress (extracting → building world → parsing scenes → generating illustrations)
- Book library: grid of processed books with cover art (use first illustration as cover)
- Each book card: title, author, chapter count, illustration count, "Read" button

**Processing steps UI:**
```
① Extracting chapters...          ✓ done
② Building world bible...         ⟳ in progress
③ Parsing scenes...               — pending
④ Generating illustrations...     — pending
```

Show estimated time and cost before confirming generation step:
"Estimated: ~45 illustrations, ~$2.25 in credits. Continue?"

**Add to Realm nav:** `📖 Illustrate` → `/realm/illustrator`

---

## Task 7 — Reading Mode UI

**Create `app/realm/illustrator/read/[bookId]/page.tsx`**

The core reading experience. Clean, book-like, beautiful.

**Layout:**
```
[← Back to Library]  Chapter 3: The Court of Nightmares  [← prev] [next →]

┌─────────────────────────────────┬────────────────────────────────┐
│                                 │                                │
│  [ILLUSTRATION — 2:3 portrait]  │  Chapter text flows here...    │
│                                 │  Auto-scrolls as you read.     │
│  ▶ Animate this scene  $0.30    │  When you reach a scene        │
│                                 │  boundary, the illustration    │
│                                 │  on the left updates.          │
│                                 │                                │
└─────────────────────────────────┴────────────────────────────────┘
```

**Key behaviors:**
- Text is split into paragraphs, scenes have defined start/end paragraph
- As user scrolls past a scene boundary → illustration panel cross-fades to new scene image
- "Animate this scene" button appears for `isKeyMoment: true` scenes
- Clicking animate deducts credits, calls animate API with image_url + emotionalBeat as motion prompt, plays video in place of static image
- Chapter navigation (prev/next) at top and bottom
- Loading skeleton while images load
- Mobile: illustration appears above text, full width

**Reading settings panel (top right gear icon):**
- Text size (small/medium/large)
- Illustration position (left/right/above)
- Auto-advance illustrations (on scroll / manual)
- Night mode (already dark but can go darker)

**Animate button prompt assembly:**
```typescript
const animationPrompt = `${scene.emotionalBeat}, 
  ${sceneType === 'almost_kiss' ? 'characters lean closer, breath visible, tension building' : ''}
  ${sceneType === 'charged_conversation' ? 'subtle expressions shifting, eyes meeting and looking away' : ''}
  subtle atmospheric movement, romantic tension, cinematic`;
```

---

## Task 8 — Animation Upgrade for Key Scenes

**Create `app/api/illustrator/animate-scene/route.ts`**

Takes book_id + chapter + scene_index, calls Kling/WAN with the scene's
image and motion prompt. Stores video_url back to book_illustrations.

```typescript
export async function POST(req: NextRequest) {
  const token = req.headers.get("x-credit-token");
  const { bookId, chapterNumber, sceneIndex, model = "wan-2.2" } = await req.json();

  // Get the illustration
  const { data: illus } = await supabase
    .from("book_illustrations")
    .select("image_url, scene_type, prompt_used")
    .eq("book_id", bookId)
    .eq("chapter_number", chapterNumber)
    .eq("scene_index", sceneIndex)
    .single();

  if (!illus?.image_url) return NextResponse.json({ error: "no illustration found" }, { status: 404 });

  // Build motion prompt from scene type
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

  const motionPrompt = MOTION_PROMPTS[illus.scene_type] ?? MOTION_PROMPTS.default;

  // Submit to animation queue
  const animModel = model === "kling-3.0"
    ? "fal-ai/kling-video/v1.6/pro/image-to-video"
    : "fal-ai/wan-i2v";

  const submitRes = await fetch(`https://fal.run/${animModel}`, {
    method: "POST",
    headers: { "Authorization": `Key ${FAL_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ image_url: illus.image_url, prompt: motionPrompt }),
  });

  const submitData = await submitRes.json();
  const { request_id, status_url, response_url } = submitData;

  return NextResponse.json({ requestId: request_id, statusUrl: status_url, responseUrl: response_url });
}
```

For polling and storing video_url once complete, reuse the existing
`app/api/playground/animate/route.ts` polling logic — pass
`storeResult: { bookId, chapterNumber, sceneIndex }` and write back
to book_illustrations on completion.

---

## Pricing to Display to User

Show before starting illustration generation:

```
📖 Illustration estimate for "[Book Title]"

  Chapters found:           24
  Scenes detected:          ~72
  Key moments (animatable): ~14

  Static illustrations:     $3.60  (72 × $0.05)
  ─────────────────────────────────────────────
  Total to illustrate:      $3.60

  Optional animation upgrades (pay per scene):
  WAN 2.2 (5s, fluid):     $0.30/scene
  Kling 3.0 (10s, premium): $1.50/scene

  [ Illustrate this book — $3.60 ] [ Cancel ]
```

---

## File Structure When Complete

```
app/
  realm/
    illustrator/
      page.tsx                    — upload + library
      read/
        [bookId]/
          page.tsx                — reading mode
  api/
    illustrator/
      upload/route.ts             — EPUB/PDF extraction
      extract-world/route.ts      — Claude Pass 1: World Bible
      parse-scenes/route.ts       — Claude Pass 2: Scene parsing
      generate/route.ts           — Imagen 4 illustration batch
      status/route.ts             — processing status poll
      reader/route.ts             — reading data endpoint
      animate-scene/route.ts      — Kling/WAN scene animation
lib/
  illustrator-types.ts            — shared TypeScript types
```

---

## Session A (Tasks 1–4): Backend pipeline
Goal: upload a book, get illustrated scenes in Supabase. Test via API calls only.

## Session B (Tasks 5–8): Frontend
Goal: upload UI, reading mode, animate button. Full end-to-end experience.

---

## Notes for Claude Code

- Use `claude-opus-4-5` for World Bible extraction (quality critical)
- Use `claude-sonnet-4-5` for scene parsing (sufficient, much cheaper at scale)
- Imagen 4 aspect_ratio "2:3" for all illustrations (portrait/book page orientation)
- All book data is scoped to the user's credit token — never expose other users' books
- The background processing (extractAndStore, world bible, scene parsing) should be
  triggered sequentially via client polling, not all at once — status endpoint
  lets the UI drive the pipeline step by step
- Add `npm install adm-zip cheerio pdf-parse` before starting Task 1
