# Artist Tab Expansion + Tab Overflow Fix
> Paste as first message in Claude Code session.
> Execute tasks sequentially. Verify each before proceeding.

---

## Context

`lib/artists.ts` contains `ARTIST_TABS: ArtistTab[]` with these existing tabs:
`fantasy`, `grimdark`, `scifi`, `misc`, `comics`, `anime`

The artist tab bar overflows horizontally — tabs like "Anime" and "Comics" are
cut off and unclickable. This needs to be fixed first.

The playground page is `app/playground/page.tsx`.
The Realm forge page (if it exists) is `app/realm/forge/page.tsx`.
Both use the same `ARTIST_TABS` from `lib/artists.ts`.

---

## Task 1 — Fix Tab Overflow (CSS only, no data changes)

**Find the `.pg-artist-tabs` CSS rule** in `app/playground/page.tsx`.

Replace it with a two-row scrollable tab bar:

```css
.pg-artist-tabs {
  display: flex;
  flex-wrap: wrap;          /* wrap to second row instead of overflow */
  gap: 4px;
  margin-bottom: 6px;
  border-bottom: 1px solid var(--b1);
  padding-bottom: 8px;
  max-height: 72px;         /* enough for two rows of tabs */
  overflow-y: auto;         /* scroll if somehow more than two rows */
}
.pg-artist-tab {
  flex-shrink: 0;           /* don't shrink tabs, let them wrap */
  white-space: nowrap;
}
```

Also make the **artist card itself scrollable** so adding more tabs
never breaks the layout:

```css
.pg-card-artists {
  max-height: 480px;
  overflow-y: auto;
}
.pg-card-artists::-webkit-scrollbar { width: 4px; }
.pg-card-artists::-webkit-scrollbar-thumb {
  background: var(--b2); border-radius: 2px;
}
```

If `app/realm/forge/page.tsx` exists and has its own artist tab CSS, apply the same fix there.

**Verify:** All tabs visible and clickable, no horizontal scroll, wraps to second row cleanly.

---

## Task 2 — Add Photo & Cinema Tab to `lib/artists.ts`

Add the following tab to `ARTIST_TABS` — insert it **between `scifi` and `misc`**:

```typescript
{
  id: "photo",
  label: "Photo & Film",
  icon: "📷",
  color: "#94a3b8",
  description: "Photorealistic — portrait photographers, fashion photographers, and cinematic film directors",
  artists: [
    // ── Generic photorealism (always first) ──────────────────────────
    {
      id: "photorealistic",
      name: "Photorealistic",
      era: "contemporary",
      tags: ["photo", "hyperreal", "cinematic", "sharp"],
      keywords: "photorealistic, hyperrealistic photography, sharp focus, professional studio lighting, 8K resolution, photographed on Phase One camera",
      description: "Pure photorealism — no painterly style, no illustration. Looks like it was shot on a professional camera. Best combined with a specific photographer style below.",
    },

    // ── Portrait & Fashion Photographers ────────────────────────────
    {
      id: "avedon",
      name: "Richard Avedon",
      era: "1940s–2004",
      tags: ["portrait", "stark", "white background", "fashion"],
      keywords: "in the style of Richard Avedon, stark white background portrait photography, harsh direct lighting, raw emotional subject, high contrast black and white, Vogue and Harper's Bazaar fashion photography aesthetic",
      description: "The 20th century's greatest portrait photographer. Stark white backgrounds, harsh revealing light, subjects stripped bare emotionally. Every face tells a story it didn't plan to.",
    },
    {
      id: "irving-penn",
      name: "Irving Penn",
      era: "1940s–2009",
      tags: ["elegant", "fashion", "restrained", "timeless"],
      keywords: "in the style of Irving Penn, elegant restrained fashion photography, neutral backdrop, perfect compositional stillness, Vogue editorial photography, classic timeless beauty aesthetic, subtle platinum-toned print quality",
      description: "Vogue's greatest. Timeless, elegant, architecturally composed. Stripped everything to the essential — clothing, face, light. Fashion as fine art.",
    },
    {
      id: "herb-ritts",
      name: "Herb Ritts",
      era: "1980s–2000s",
      tags: ["black & white", "sculptural", "California", "body"],
      keywords: "in the style of Herb Ritts, sculptural black and white photography, California outdoor natural light, perfectly defined athletic figure, clean minimalist background, skin as landscape, classic 1980s fashion photography",
      description: "California's sculptural master. Black and white, outdoor natural light, bodies as landscape. Madonna, Versace, the 1980s in its physical prime.",
    },
    {
      id: "annie-leibovitz",
      name: "Annie Leibovitz",
      era: "1970s–present",
      tags: ["editorial", "celebrity", "theatrical", "Rolling Stone"],
      keywords: "in the style of Annie Leibovitz, dramatic editorial portrait photography, theatrical staged composition, rich warm lighting, Rolling Stone and Vanity Fair cover aesthetic, subject in character or costume, deeply intentional staging",
      description: "America's portrait storyteller. Theatrical, staged, deeply intentional. Her subjects are always in character. Vanity Fair, Rolling Stone — she made celebrity portraiture an art form.",
    },
    {
      id: "helmut-newton",
      name: "Helmut Newton",
      era: "1960s–2004",
      tags: ["fashion", "power", "provocative", "architectural"],
      keywords: "in the style of Helmut Newton, high fashion provocative photography, powerful women, architectural European settings, stark dramatic shadows, Vogue Paris aesthetic, bold confident subject, luxury and danger",
      description: "Fashion photography's provocateur. Power, luxury, danger. Women who own the frame entirely. European architecture and harsh shadows. Vogue Paris at its most charged.",
    },
    {
      id: "peter-lindbergh",
      name: "Peter Lindbergh",
      era: "1980s–2019",
      tags: ["natural", "black & white", "supermodel", "authentic"],
      keywords: "in the style of Peter Lindbergh, natural authentic black and white fashion photography, supermodel era 1990s aesthetic, honest beauty without heavy retouching, cinematic quality, emotional authenticity, raw natural light",
      description: "The supermodel era's conscience. Natural, honest, deeply cinematic. Refused heavy retouching. His subjects look like themselves — just lit by a master.",
    },

    // ── Cinematic / Film Directors ───────────────────────────────────
    {
      id: "roger-deakins",
      name: "Roger Deakins (cinematography)",
      era: "1980s–present",
      tags: ["cinematic", "Blade Runner 2049", "naturalistic", "Oscar"],
      keywords: "cinematic photography in the style of Roger Deakins, naturalistic golden hour light, Blade Runner 2049 color palette, environmental light sources only, perfectly composed wide shot, deep focus, muted desaturated warm tones, filmic grain",
      description: "The greatest living cinematographer. Blade Runner 2049, Sicario, No Country. Naturalistic light, perfect composition, color palettes from another world. Every frame a painting.",
    },
    {
      id: "lubezki",
      name: "Emmanuel Lubezki (cinematography)",
      era: "1990s–present",
      tags: ["natural light", "The Revenant", "Terrence Malick", "long take"],
      keywords: "cinematic photography in the style of Emmanuel Lubezki, natural light only, golden hour lens flare, The Revenant visual aesthetic, Terrence Malick Tree of Life cinematography, wide angle intimate, luminous overexposed natural light, immersive first-person feel",
      description: "Three-time Oscar winner. The Revenant, Gravity, Children of Men. Natural light pushed to its absolute limit — luminous, immersive, almost hallucinatory.",
    },
    {
      id: "wally-pfister",
      name: "Wally Pfister (cinematography)",
      era: "2000s–present",
      tags: ["Nolan", "IMAX", "sharp", "dramatic"],
      keywords: "cinematic photography in the style of Wally Pfister, Christopher Nolan film aesthetic, IMAX format dramatic composition, sharp detailed image, cool blue-grey palette, dramatic practical lighting, The Dark Knight and Inception cinematography style",
      description: "Christopher Nolan's DP. The Dark Knight, Inception, Memento. Cool, precise, IMAX-grand. Practical lighting pushed hard. The look of serious cinema.",
    },
    {
      id: "james-cameron",
      name: "James Cameron (direction)",
      era: "1980s–present",
      tags: ["epic scale", "Avatar", "underwater", "action spectacle"],
      keywords: "in the visual style of James Cameron, epic cinematic scale, Avatar bioluminescent world aesthetic, dramatic hero lighting, technically immaculate large-format digital photography, awe-inspiring environmental scale, intense saturated color",
      description: "The scale director. Titanic, Avatar, Aliens. Technically immaculate, epically staged, saturated and gorgeous. If it looks impossibly grand and perfectly lit, that's Cameron.",
    },
    {
      id: "ridley-scott",
      name: "Ridley Scott (direction)",
      era: "1970s–present",
      tags: ["atmosphere", "Blade Runner", "epic", "dusty"],
      keywords: "in the visual style of Ridley Scott, Blade Runner atmospheric cinematography, dusty shafts of light through haze, epic historical or sci-fi staging, rich textured environments, Gladiator and Alien visual aesthetic, moody atmospheric lighting",
      description: "The atmosphere director. Blade Runner's rain-soaked neon, Gladiator's dusty epic grandeur, Alien's claustrophobic terror. Nobody builds a visual world like Scott.",
    },
    {
      id: "denis-villeneuve",
      name: "Denis Villeneuve (direction)",
      era: "2000s–present",
      tags: ["Dune", "slow cinema", "vast scale", "contemplative"],
      keywords: "in the visual style of Denis Villeneuve, Dune cinematography, vast desolate epic landscape, tiny figures dwarfed by environment, cool desaturated palette with golden light, slow contemplative composition, Arrival and Blade Runner 2049 visual aesthetic",
      description: "The contemplative epic. Dune, Arrival, Blade Runner 2049. Vast scales, tiny humans, landscapes that feel geological. Slow, deliberate, monumental.",
    },
  ],
},
```

**Verify:** New tab appears in the artist panel, artists display correctly, keywords generate as expected.

---

## Task 3 — Add Video Game Renderer Tab to `lib/artists.ts`

Add the following tab **after the `photo` tab, before `misc`**:

```typescript
{
  id: "games",
  label: "Game Art",
  icon: "🎮",
  color: "#22d3ee",
  description: "Video game visual styles — from pixel art classics to cutting-edge photorealistic renders",
  artists: [
    // ── Classic / Retro ─────────────────────────────────────────────
    {
      id: "pixel-art",
      name: "Pixel Art",
      era: "1970s–present",
      tags: ["retro", "8-bit", "16-bit", "SNES"],
      keywords: "pixel art style, 16-bit SNES era sprite art, limited color palette, clean pixel edges, retro video game aesthetic, isometric or side-scrolling game art",
      description: "The original game art form. 8-bit NES to 16-bit SNES glory — limited palette, every pixel intentional. Timeless and instantly readable.",
    },
    {
      id: "concept-art-classic",
      name: "Classic Concept Art",
      era: "1990s–2000s",
      tags: ["concept art", "matte painting", "painted", "LucasArts"],
      keywords: "classic video game concept art style, matte painting digital illustration, LucasArts and Blizzard 1990s art style, painterly game environment concept, rich saturated color, detailed architectural fantasy environment",
      description: "The golden age of game concept art. Painterly, atmospheric, richly detailed. LucasArts environments, early Blizzard heroes, Baldur's Gate painted cutscenes.",
    },
    {
      id: "warcraft-blizzard",
      name: "Blizzard / Warcraft",
      era: "1990s–present",
      tags: ["Warcraft", "WoW", "stylized", "heroic"],
      keywords: "World of Warcraft art style, Blizzard Entertainment character design, heroic stylized anatomy, saturated vivid color, chunky exaggerated proportions, WoW cinematic trailer aesthetic, dramatic heroic fantasy illustration",
      description: "World of Warcraft's iconic look. Heroic, exaggerated, impossibly saturated. Chunky shoulders, glowing eyes, drama dialed to eleven. The definitive MMORPG aesthetic.",
    },
    {
      id: "diablo-gothic",
      name: "Diablo / Gothic Game Art",
      era: "1996–present",
      tags: ["dark", "gothic", "action RPG", "Diablo"],
      keywords: "Diablo video game art style, dark gothic action RPG aesthetic, hellfire and shadow, grimdark fantasy character design, dramatic demon and undead imagery, rich dark oil painting quality, Diablo IV cinematic style",
      description: "Hell made beautiful. Diablo's gothic darkness — bone, fire, despair, and incredible creature design. Darkness rendered with stunning painterly craft.",
    },

    // ── Mid Era / Stylized ──────────────────────────────────────────
    {
      id: "final-fantasy-cgi",
      name: "Final Fantasy CGI",
      era: "1997–present",
      tags: ["Final Fantasy", "CGI", "anime-real", "Square Enix"],
      keywords: "Final Fantasy CGI render style, Square Enix character design, hyper-detailed stylized realism, anime-influenced proportions in 3D render, dramatic lighting, elaborate fantasy costume in CGI, FFVII Remake or FFXVI visual quality",
      description: "Square Enix's pinnacle. FF7 Remake, FF15, FF16 — anime aesthetics pushed into photorealistic CGI. Elaborate costumes, emotional faces, dramatic lighting at console generation's peak.",
    },
    {
      id: "fromsoftware",
      name: "FromSoftware / Soulsborne",
      era: "2009–present",
      tags: ["Dark Souls", "Elden Ring", "gothic", "detailed armor"],
      keywords: "FromSoftware game art style, Elden Ring and Dark Souls aesthetic, intricate medieval armor design, weathered dark fantasy, fog-shrouded gothic architecture, decayed grandeur, incredibly detailed weapon and armor design, melancholy heroic figure",
      description: "Dark Souls, Elden Ring, Bloodborne. Intricate decayed armor, gothic grandeur, melancholy beauty. Every piece of equipment tells a history. Darkness that rewards looking closely.",
    },
    {
      id: "league-of-legends",
      name: "League of Legends / Riot",
      era: "2009–present",
      tags: ["League", "stylized", "splash art", "vibrant"],
      keywords: "League of Legends splash art style, Riot Games champion design, highly stylized heroic fantasy character, dynamic action pose, vibrant saturated color, dramatic magical effects, clean readable silhouette, esports fantasy art",
      description: "League of Legends champion splash art. Dynamic, vibrant, impossibly readable at any size. Every champion an icon — bold silhouette, dramatic magic, competitive spectacle.",
    },
    {
      id: "god-of-war",
      name: "God of War / Santa Monica",
      era: "2005–present",
      tags: ["God of War", "cinematic", "photorealistic", "mythological"],
      keywords: "God of War video game visual style, Santa Monica Studio cinematic rendering, Norse or Greek mythological setting, photorealistic character render, dramatic environmental lighting, Kratos aesthetic, epic mythological scale, detailed skin and armor texture",
      description: "God of War's cinematic grandeur. Photorealistic renders, mythological scale, brutal beauty. Kratos defined what a video game character could look like.",
    },

    // ── Cutting Edge ────────────────────────────────────────────────
    {
      id: "unreal-engine-5",
      name: "Unreal Engine 5 / Photorealistic",
      era: "2022–present",
      tags: ["UE5", "photorealistic", "nanite", "next-gen"],
      keywords: "Unreal Engine 5 photorealistic render, nanite geometry detail, Lumen global illumination, next-generation game graphics, hyper-detailed skin and material texture, cinematic game engine render quality, AAA video game screenshot aesthetic",
      description: "The current ceiling of real-time rendering. Unreal Engine 5's Nanite and Lumen — skin that looks real, light that bounces correctly, detail at geological levels. The future of visual media.",
    },
    {
      id: "cyberpunk-2077",
      name: "Cyberpunk 2077 / CD Projekt",
      era: "2020–present",
      tags: ["cyberpunk", "neon", "Night City", "photorealistic"],
      keywords: "Cyberpunk 2077 visual style, Night City neon-drenched atmosphere, CD Projekt RED photorealistic render, cyberpunk aesthetic, neon reflections on wet streets, chrome implants and modified human body, ultra-detailed dystopian urban environment",
      description: "Night City rendered in obsessive detail. Neon on wet chrome, corporate logos over dystopian sprawl. Cyberpunk 2077's visual fidelity set a new bar for lived-in sci-fi environments.",
    },
    {
      id: "horizon-guerrilla",
      name: "Horizon / Guerrilla Games",
      era: "2017–present",
      tags: ["Horizon", "biopunk", "lush", "post-apocalyptic nature"],
      keywords: "Horizon Zero Dawn and Forbidden West visual style, Guerrilla Games render aesthetic, lush post-apocalyptic nature reclaimed world, mechanical dinosaur creatures, tribal human figures against overgrown ruins, golden light through dense jungle foliage",
      description: "Horizon's impossible beauty. Nature reclaimed over machine ruins, tribal humanity against mechanical predators. Guerrilla's rendering of lush environments remains unmatched.",
    },
    {
      id: "concept-art-modern",
      name: "AAA Concept Art / Modern",
      era: "2010s–present",
      tags: ["concept art", "professional", "cinematic", "ArtStation"],
      keywords: "professional AAA game concept art, ArtStation quality digital painting, cinematic game character design, detailed environment concept, realistic proportions with heroic staging, modern game art industry standard, Artstation trending quality",
      description: "The current professional standard. ArtStation-quality concept art — cinematic staging, photorealistic detail, heroic proportions. What every AAA game starts with.",
    },
  ],
},
```

**Verify:** Games tab appears, all artists display, keywords look correct.

---

## Task 4 — Apply Both New Tabs to Realm Forge

If `app/realm/forge/page.tsx` exists and has its own local artist tab definition
(not importing from `lib/artists.ts`), update it to:

1. Import `ARTIST_TABS` from `lib/artists.ts`
2. Show a filtered subset relevant to Realm:
   - Keep: `fantasy`, `scifi`, `misc`, `anime`, `photo`, `games`
   - Add Realm-specific tab at position 0: the romantasy/fine-art tab defined in `REALM_BUILD.md`
   - Exclude: `grimdark`, `comics` (wrong vibe for Realm)

If Realm forge doesn't exist yet, skip this task.

---

## Task 5 — Update Artist Name Lookup in `app/library/page.tsx`

The library page has an `ARTIST_NAMES` lookup object. Add entries for all new artists:

```typescript
// Photo & Film
"photorealistic": "Photorealistic",
"avedon": "Richard Avedon",
"irving-penn": "Irving Penn",
"herb-ritts": "Herb Ritts",
"annie-leibovitz": "Annie Leibovitz",
"helmut-newton": "Helmut Newton",
"peter-lindbergh": "Peter Lindbergh",
"roger-deakins": "Roger Deakins",
"lubezki": "Emmanuel Lubezki",
"wally-pfister": "Wally Pfister",
"james-cameron": "James Cameron",
"ridley-scott": "Ridley Scott",
"denis-villeneuve": "Denis Villeneuve",

// Game Art
"pixel-art": "Pixel Art",
"concept-art-classic": "Classic Concept Art",
"warcraft-blizzard": "Blizzard / Warcraft",
"diablo-gothic": "Diablo / Gothic",
"final-fantasy-cgi": "Final Fantasy CGI",
"fromsoftware": "FromSoftware / Soulsborne",
"league-of-legends": "League of Legends",
"god-of-war": "God of War",
"unreal-engine-5": "Unreal Engine 5",
"cyberpunk-2077": "Cyberpunk 2077",
"horizon-guerrilla": "Horizon / Guerrilla",
"concept-art-modern": "AAA Concept Art",
```

**Verify:** Library page loads without errors, new artist names display correctly in filters.

---

## Summary of Changes

| File | Change |
|------|--------|
| `app/playground/page.tsx` | CSS fix for tab overflow (Task 1) |
| `app/realm/forge/page.tsx` | Same CSS fix if exists (Task 1) |
| `lib/artists.ts` | Add `photo` tab + `games` tab (Tasks 2–3) |
| `app/realm/forge/page.tsx` | Import from artists.ts, filter for Realm (Task 4) |
| `app/library/page.tsx` | Add new artist name lookups (Task 5) |

Run `npm run dev` after all tasks. Confirm:
- All artist tabs visible and clickable
- New Photo & Film tab shows photographers and cinematographers
- New Game Art tab shows all 12 game styles
- No TypeScript errors
- Library page loads correctly
