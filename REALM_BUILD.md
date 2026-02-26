# Romance Realm — Build Prompt for Claude Code
> Paste this entire document as your first message in a new Claude Code session.
> The session should execute tasks sequentially. Complete and verify each before proceeding.

---

## Context

I have a working Next.js 14 fantasy art generator (Image Forge) at `app/playground/page.tsx` (~4500 lines). It has:
- Multi-model image generation (FLUX, SD3.5, Recraft, Sana, Imagen4, Ideogram)
- Artist style tabs (Fantasy, Grimdark, Sci-Fi, Comics, Anime, Misc)
- Vibe/tone picker, shot type selector, armor/weapon picker
- Face graft (upload photo → swap face onto generated portrait)
- Image-to-video animation (Kling, WAN)
- Local SQLite library with save/browse/star
- Shared data in `lib/forge-data.ts` and `lib/artists.ts`

I now need to build **Romance Realm** — a parallel creative studio at `app/realm/` that reuses the same generation engine but is styled and configured for the romantasy audience.

Pre-written data files are already in place:
- `app/romantasy/data.ts` — 20 character archetypes (10M / 10F)
- `app/romantasy/creatures.ts` — 10 creature types

---

## Design Language — Romance Realm

Same dark base as Image Forge but warmer:
- **Accent color:** Rose/blush `#e879a0` alongside gold `#c9a84c`
- **Background:** Same near-black `#0d0d0f`
- **Fonts:** Same — Cinzel (headers), Crimson Text (body), IBM Plex Mono (labels)
- **Vibe:** Intimate, charged, editorial — think high-end romance novel cover meets dark fantasy

CSS variable additions for Realm (add to Realm page only, scoped):
```css
--rose: #e879a0;
--rose-dim: rgba(232, 121, 160, 0.15);
--rose-border: rgba(232, 121, 160, 0.35);
```

---

## Task 1 — Realm Landing Page

**Create `app/realm/page.tsx`** — the Realm home/hub page.

Layout:
- Full-width hero with headline: *"Your fantasy. Your vision. Brought to life."*
- Subheadline: *"Generate characters, scenes, and stories from the romantasy worlds you love."*
- Two large cards side by side:
  - **Character Forge** → `/realm/forge` — "Generate portraits of archetypes, creatures, and characters from your imagination"
  - **Story Scenes** → `/realm/scenes` — "Describe a scene. Get a visual story."
- Sample archetype names listed as flavor text (pull 4–5 from `data.ts`)
- CTA button: "Start Creating — Free"
- Rose accent color throughout

**Add to nav** (wherever FORGE nav links live): `💕 Realm` → `/realm`

Verify: Page loads, both cards visible, nav link works.

---

## Task 2 — Realm Character Forge

**Create `app/realm/forge/page.tsx`**

This is the Realm equivalent of Image Forge. Reuse the generation engine (`/api/playground`) but with Realm-specific UI and defaults.

### Layout (3-column on desktop, stacked on mobile):

**Left sidebar — Character Builder:**

**① Character Type** — pill selector:
- `archetypes-male` 👑 Male Archetypes
- `archetypes-female` 👸 Female Archetypes  
- `creatures` 🐉 Creatures & Beings
- `custom` ✨ Custom

**② Select Character** (when not custom):
- Grid of cards from `data.ts` or `creatures.ts`
- Card: name, species, tagline
- Click to select → gold/rose border
- Shows physicalDescription or nature below grid

**③ Shot / Framing** (same 10 options as Image Forge):
- ¾ View, Bust, Close-up, Full Length, Seated/Regal, Low Angle, Action, Over Shoulder, Vs Monster, Group Shot

**④ Scene Mood** — Realm-specific vibe pills (replace Image Forge vibes):
- 💋 Alluring — "alluring, smoldering, magnetic presence"
- 🌹 Romantic — "romantic atmosphere, soft intimate lighting, tender"  
- ⚡ Charged — "electric tension, charged moment, anticipation"
- 🌙 Ethereal — "ethereal, luminous, otherworldly beauty"
- 🔥 Passionate — "passionate, intense, heat and desire"
- 🖤 Dark Romance — "dark romantic, gothic atmosphere, dangerous beauty"
- 👑 Regal — "regal, commanding presence, noble bearing"
- 🌿 Natural — "natural setting, soft light, organic beauty"

**⑤ Artist Style** — Realm-specific artist tabs:

Tab 1: **Romantasy** (rose accent)
- Boris Vallejo — hyperrealist fantasy physiques, gleaming skin
- Julie Bell — similar to Vallejo, luminous athletic figures
- Luis Royo — dark sensual fantasy, gothic romanticism
- Dorian Cleavenger — ethereal feminine fantasy, soft dramatic lighting
- Michael Whelan — painterly sci-fi/fantasy covers, emotional depth
- Stephanie Pui-Mun Law — delicate watercolor, fairy tale romance
- Kinuko Y. Craft — Old Master technique, fairy tale elegance

Tab 2: **Anime / Manga** (pink accent) — import from Image Forge artists.ts anime tab

Tab 3: **Fine Art** (gold accent):
- John William Waterhouse — Pre-Raphaelite romantic scenes
- Alphonse Mucha — Art Nouveau, flowing feminine figures
- Edmund Blair Leighton — romantic medieval scenes, chivalry
- Gustav Klimt — ornate gold-leaf romantic symbolism
- John Singer Sargent — painterly realism, intimate portraits

**⑥ Custom Prompt** — textarea, placeholder: *"Add specific details — hair color, outfit, setting, expression…"*

**⑦ Model Selector** — simplified for Realm:
- Imagen 4 ⭐ (default, recommended for multi-character/complex scenes)
- FLUX 1.1 Pro Ultra (best single-character portraits)
- Ideogram V3 (stylized, painterly)
- FLUX 1.1 Pro (fast, good quality)

---

**Center — Generate Button + Result:**
- Large "✨ Generate" button, rose gradient
- Shows generated image
- Below image: Download | Save to Library | 🎬 Animate buttons
- Aspect ratio selector: Portrait 2:3 | Square 1:1 | Wide 3:2

**Right panel — Animate (collapsed by default, expands on click):**
- Same animation panel as Image Forge
- Motion presets tailored for Realm:
  - 💨 Hair & Fabric — "hair and clothing moving in gentle breeze"
  - 👁 Eyes Alive — "eyes blinking naturally, subtle facial movement, breathing"
  - ✨ Magic Glow — "soft magical light pulsing, ethereal energy drifting"
  - 🌹 Atmospheric — "warm light shifting, ambient particles, romantic atmosphere"
  - 💫 Ethereal — "translucent wisps drifting, supernatural shimmer"
- Models: WAN 2.2 (fast), Kling 2.6 Pro, Kling 3.0

---

**Prompt assembly logic:**

```typescript
function buildRealmPrompt({ archetype, shotType, moods, artists, customInput, isCreature }) {
  const subject = archetype 
    ? archetype.promptKeywords 
    : "fantasy character";
  const shot = SHOT_TYPES[shotType] ?? SHOT_TYPES["three-quarter"];
  const moodPrefix = moods.map(m => REALM_MOODS[m]).filter(Boolean).join(", ");
  const artistSuffix = buildArtistFragment(artists); // reuse from forge-data
  
  return [moodPrefix, subject, shot, customInput, artistSuffix]
    .filter(Boolean).join(", ");
}
```

Verify: Page loads, character selection works, generate button calls `/api/playground`, image appears.

---

## Task 3 — Story Scenes Page

**Create `app/realm/scenes/page.tsx`**

A scene generator optimized for multi-character romantic/fantasy compositions.

### Layout:

**Scene Builder panel (left/top):**

**① Scene Type** — pill selector:
- 🤝 First Meeting
- ⚔️ Enemies to Lovers Tension  
- 💬 Charged Conversation
- 🌙 Moonlit Moment
- 👑 Court Intrigue
- 🐉 Creature Encounter
- ✨ Magic Scene
- 📖 Custom Scene

**② Characters in Scene:**
- "Character 1" dropdown — pulls from ARCHETYPES in data.ts, plus "Custom"
- "Character 2" dropdown — same, plus "None (solo scene)"
- If creature encounter selected → swap Character 2 for creature picker from creatures.ts

**③ Setting:**
- Pill grid: Dark Forest | Moonlit Balcony | Throne Room | Ancient Library | Enchanted Garden | Sea Cliff | Underground Court | Misty Highlands | Ruined Castle | Custom
- Custom text input appears if Custom selected

**④ Scene Mood** — same mood pills as Character Forge

**⑤ Lighting:**
- Pills: Candlelight | Moonlight | Golden Hour | Firelight | Ethereal Glow | Dramatic Shadow

**⑥ Additional Details** — textarea for specific scene elements

**⑦ Model** — default Imagen 4 (best for multi-character), same options as above

---

**Prompt assembly for scenes:**

```typescript
function buildScenePrompt({ sceneType, char1, char2, setting, moods, lighting, details }) {
  const SCENE_TEMPLATES = {
    "first-meeting": "two figures, first encounter, tension and awareness, eyes meeting",
    "enemies-tension": "two figures facing each other, charged hostile tension, barely contained conflict",
    "charged-conversation": "intimate conversation, close proximity, emotional intensity",
    "moonlit-moment": "romantic scene, moonlit, quiet intimate moment",
    "court-intrigue": "court setting, political tension, glamour and danger",
    "creature-encounter": "figure and creature, complex dynamic, neither fully threatening",
    "magic-scene": "magical energy, spell casting or magical phenomenon, wonder and power",
  };
  
  const template = SCENE_TEMPLATES[sceneType] || details;
  const c1 = char1?.promptKeywords ?? "fantasy figure";
  const c2 = char2?.promptKeywords ?? "";
  const settingDesc = SETTINGS[setting] ?? setting;
  const moodStr = moods.join(", ");
  const lightStr = lighting;
  
  return [moodStr, c1, c2 ? `with ${c2}` : "", template, settingDesc, lightStr, details]
    .filter(Boolean).join(", ") + ", fantasy illustration, cinematic composition";
}
```

**Result panel:**
- Generated image
- Download | Save to Library | Animate buttons
- "Regenerate with same settings" button
- "Tweak scene" — reopens builder with current settings pre-filled

Verify: Page loads, scene builder works, Imagen 4 generates multi-character scenes.

---

## Task 4 — Realm Nav + Routing

Ensure the following routes all work:
- `/realm` — landing page
- `/realm/forge` — character forge  
- `/realm/scenes` — scene generator
- `/library` — shared library (already exists, works for both Forge and Realm)

**Add Realm-specific nav header** to Realm pages (not global — Realm has its own header):
```
💕 Romance Realm    [Character Forge]  [Story Scenes]  [Library]
```
Rose accent color, same dark background, Cinzel font.

---

## Task 5 — Realm-Specific Negative Prompts

**Edit `app/api/playground/route.ts`:**

Add a `product` field to the request body (optional, defaults to `"forge"`).

When `product === "realm"`, append to negative_prompt:
```
"male gaze, objectifying, degrading, explicit nudity, pornographic, childlike features, underage"
```

This ensures Realm generations stay within the intended aesthetic — romantic and charged but not explicit, and never harmful.

Verify: Realm pages pass `product: "realm"` in their fetch calls to `/api/playground`.

---

## File Structure When Done

```
app/
  realm/
    page.tsx          — landing hub
    forge/
      page.tsx        — character portrait generator
    scenes/
      page.tsx        — multi-character scene generator
  romantasy/
    data.ts           — archetype data (already exists)
    creatures.ts      — creature data (already exists)
  api/
    playground/
      route.ts        — updated with product param + realm negative prompts
```

---

## Notes for Claude Code

- Do NOT rewrite `app/playground/page.tsx` — Image Forge stays as-is
- Realm pages call the existing `/api/playground` route — no new API routes needed except the product param addition
- Import `SHOT_TYPES` from `lib/forge-data.ts` rather than redefining
- Import artist utilities from `lib/artists.ts` where possible
- Keep each page file under 400 lines — extract data to separate files if needed
- Run `npm run dev` after each task, fix TypeScript errors before proceeding
- After all 5 tasks: confirm all routes load, generation works, no console errors
