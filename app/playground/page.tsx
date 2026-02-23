"use client";

import React, { useState, useEffect, useRef } from "react";

// ─── Vibe / Tone Modifiers ────────────────────────────────────────────────────

type Vibe = {
  id: string;
  label: string;
  emoji: string;
  prefix: string;      // injected at front of prompt
  description: string;
};

const VIBES: Vibe[] = [
  {
    id: "sexy",
    label: "Alluring",
    emoji: "💋",
    prefix: "alluring, seductive,",
    description: "Romantic or sensual energy — a smoldering look, elegant pose.",
  },
  {
    id: "heroic",
    label: "Heroic",
    emoji: "⚡",
    prefix: "heroic, triumphant, epic,",
    description: "Noble bearing, chest out, wind in the hair, light from above.",
  },
  {
    id: "dark",
    label: "Dark",
    emoji: "🖤",
    prefix: "dark, brooding, shadowy,",
    description: "Deep shadows, morally ambiguous energy, low-key menace.",
  },
  {
    id: "rugged",
    label: "Rugged",
    emoji: "🪨",
    prefix: "rugged, weathered, battle-scarred,",
    description: "Hard living written on the face. Scars, stubble, worn gear.",
  },
  {
    id: "realistic",
    label: "Grimy Real",
    emoji: "🧱",
    prefix: "gritty realism, historically authentic, unwashed, lived-in, no idealization,",
    description: "No glam. Dirty fingernails, dull armor, chapped lips — the way people actually looked before showers existed. Think George Lucas rusting the Falcon.",
  },
  {
    id: "ethereal",
    label: "Ethereal",
    emoji: "✨",
    prefix: "ethereal, otherworldly, luminous, magical glow,",
    description: "Soft light, almost glowing, otherworldly beauty — fey or divine.",
  },
  {
    id: "menacing",
    label: "Menacing",
    emoji: "😈",
    prefix: "menacing, threatening, sinister expression,",
    description: "You do NOT want to meet this person in a dark dungeon.",
  },
  {
    id: "ancient",
    label: "Ancient",
    emoji: "🏛️",
    prefix: "ancient, timeworn, archaic, ageless,",
    description: "Carries centuries of weight. Timeless, worn, unfathomably old.",
  },
];

// ─── Artist Database ──────────────────────────────────────────────────────────

type Artist = {
  id: string;
  name: string;
  era: string;
  tags: string[];
  keywords: string;
  description: string;
};

type ArtistTab = {
  id: string;
  label: string;
  icon: string;
  color: string;
  description: string;
  artists: Artist[];
};

const ARTIST_TABS: ArtistTab[] = [
  {
    id: "fantasy",
    label: "Fantasy",
    icon: "⚔️",
    color: "#c9a84c",
    description: "D&D, sword & sorcery, heroic fantasy illustration",
    artists: [
      { id: "elmore", name: "Larry Elmore", era: "1980s–90s", tags: ["TSR/D&D","heroic","warm","clean lines"], keywords: "in the style of Larry Elmore, clean heroic fantasy illustration, warm saturated color, dynamic figure composition, classic TSR D&D art", description: "Iconic TSR/D&D artist. Clean linework, warm saturated color, heroic figure poses. Defined Dragonlance. Stories told with clarity and heart." },
      { id: "caldwell", name: "Clyde Caldwell", era: "1980s–90s", tags: ["AD&D","painterly","dramatic","theatrical"], keywords: "in the style of Clyde Caldwell, lush oil painting fantasy art, dramatic theatrical lighting, rich shadow, AD&D official cover art", description: "Lush, painterly AD&D covers. Rich shadows, theatrical lighting, high drama. Forgotten Realms box set. Every piece feels like a stage production." },
      { id: "easley", name: "Jeff Easley", era: "1980s–90s", tags: ["epic scale","atmospheric","PHB","grand"], keywords: "in the style of Jeff Easley, epic fantasy grand scale, atmospheric perspective, D&D Monster Manual and Player's Handbook cover art style", description: "Monster Manual & PHB cover artist. Grand epic scale, atmospheric depth, realistic anatomy with fantasy grandeur." },
      { id: "brom", name: "Brom", era: "1990s–2000s", tags: ["dark","gothic","grotesque","earthy"], keywords: "in the style of Brom, dark gothic fantasy art, muted earthy desaturated palette, sinister atmosphere, beautifully grotesque illustration", description: "Dark Fantasy's master. Gothic, menacing, beautifully grotesque. Muted earthy tones, deep shadows, unsettling beauty." },
      { id: "frazetta", name: "Frank Frazetta", era: "1960s–80s", tags: ["pulp","primal","muscular","sword & sorcery"], keywords: "in the style of Frank Frazetta, pulp fantasy oil painting, powerful heroic figures, primal sword and sorcery, moonlit dramatic action", description: "The god of sword & sorcery. Raw power, primal energy, moon-drenched action. Conan, Death Dealer. No one has matched his visceral dynamism." },
      { id: "parkinson", name: "Keith Parkinson", era: "1980s–90s", tags: ["warm","humanizing","Dragonlance","painterly"], keywords: "in the style of Keith Parkinson, warm painterly fantasy illustration, humanizing character focus, TSR Dragonlance Chronicles cover style", description: "Warm, painterly, deeply humanizing. Characters feel lived-in and real. Dragonlance Chronicles covers." },
      { id: "vallejo", name: "Boris Vallejo", era: "1970s–90s", tags: ["hyperrealist","anatomical","mythological","paperback"], keywords: "in the style of Boris Vallejo, hyper-realistic fantasy figures, dramatic muscle definition, gleaming skin, classic paperback fantasy cover painting", description: "Hyperrealist fantasy physiques. Gleaming skin, anatomical perfection, mythological grandeur. Defined the paperback fantasy cover look." },
      { id: "lockwood", name: "Todd Lockwood", era: "1990s–2010s", tags: ["D&D 3e","dragons","dynamic","meticulous"], keywords: "in the style of Todd Lockwood, meticulous fantasy detail, dynamic action composition, believable anatomy, D&D 3rd edition core rulebook art style", description: "3rd Edition D&D's defining artist. Meticulous detail, believable anatomy, incredible dragons. Bridged classical painting and digital art." },
      { id: "diterlizzi", name: "Tony DiTerlizzi", era: "1990s–2000s", tags: ["Planescape","whimsical","pen & ink","otherworldly"], keywords: "in the style of Tony DiTerlizzi, Planescape pen and ink fantasy illustration, whimsical otherworldly creatures, delicate linework, watercolor wash", description: "Planescape's soul. Delicate pen & ink with luminous watercolor wash. Otherworldly, whimsical, yet deeply haunting." },
      { id: "rackham", name: "Arthur Rackham", era: "1900s–30s", tags: ["Edwardian","fairy tale","ink wash","twisted trees"], keywords: "in the style of Arthur Rackham, Edwardian fantasy illustration, intricate pen and ink, golden age fairy tale art, twisted gnarled trees, delicate color wash", description: "The Edwardian fairy tale master. Gnarled trees, gossamer fairies, ink that breathes. Every illustration a portal to somewhere ancient." },
    ],
  },
  {
    id: "grimdark",
    label: "Grimdark",
    icon: "💀",
    color: "#c0392b",
    description: "Warhammer, Gothic horror, dystopian military fantasy",
    artists: [
      { id: "blanche", name: "John Blanche", era: "1980s–present", tags: ["Warhammer","scratchy","inquisitorial","chaotic"], keywords: "in the style of John Blanche, Warhammer 40K official art, scratchy expressive brushwork, grimdark baroque, chaotic inquisitorial imagery, dark gothic fantasy", description: "Warhammer's dark soul. Scratchy, chaotic, baroque inquisitorial fever-dream. Every piece feels like it was painted in the 41st millennium's dying light." },
      { id: "kopinski", name: "Karl Kopinski", era: "2000s–present", tags: ["Warhammer","cinematic","gritty realism","battlefield"], keywords: "in the style of Karl Kopinski, Warhammer cinematic illustration, gritty realistic battle scenes, dramatic military fantasy oil painting, intense grimdark figures", description: "Warhammer's cinematic realist. Gritty, intense, photorealistic battlefield drama. Gave the 41st millennium genuine historical weight." },
      { id: "gallagher", name: "Dave Gallagher", era: "2000s–present", tags: ["Warhammer Fantasy","clean GW","heroic","bold color"], keywords: "Games Workshop Warhammer Fantasy Battle art style, heroic fantasy illustration, bold saturated color, clean dramatic composition, Age of Sigmar official art", description: "Clean, heroic Warhammer Fantasy art. Bold color, clear compositions, martial grandeur. The face of Warhammer Fantasy Battle boxes for a decade." },
      { id: "adrian-smith", name: "Adrian Smith", era: "1990s–2010s", tags: ["Chaos","dark fantasy","expressive","weathered"], keywords: "in the style of Adrian Smith, dark Warhammer fantasy illustration, weathered expressive figures, Chaos warrior artwork, dark atmospheric oil painting", description: "Chaos personified. Expressive, weathered, steeped in dread. His Chaos Warriors look genuinely cursed. A grimdark poet with a brush." },
      { id: "wayne-england", name: "Wayne England", era: "1990s–2010s", tags: ["GW classic","clean lines","dynamic","Old World"], keywords: "Wayne England Games Workshop art style, clean fantasy illustration, dynamic figure poses, classic Warhammer Old World aesthetic, bold comic-influenced lines", description: "The clean face of classic GW. Bold, dynamic, instantly readable. Made every army book feel epic. Quintessential 'peak Warhammer' aesthetic." },
      { id: "langley", name: "Clint Langley", era: "2000s–present", tags: ["digital","2000AD","painted","ultra-detailed"], keywords: "in the style of Clint Langley, ultra-detailed digital painting, 2000AD comic art, painted grimdark figures, dark future warrior portraits", description: "2000AD & GW digital master. Ultra-detailed painted style. Rich color, intense close-ups, every surface textured." },
      { id: "diego-gisbert", name: "Diego Gisbert Llorens", era: "2010s–present", tags: ["concept art","next-gen GW","painterly digital","cinematic"], keywords: "in the style of Diego Gisbert Llorens, modern Warhammer digital concept art, cinematic painterly composition, dramatic grimdark lighting, Age of Sigmar style", description: "Modern Warhammer's cinematic face. Painterly digital with cinematic staging. Gave Age of Sigmar its high-fantasy spectacle." },
    ],
  },
  {
    id: "scifi",
    label: "Sci-Fi",
    icon: "🚀",
    color: "#58a6ff",
    description: "Space opera, hard SF, pulp sci-fi, retro-futurism",
    artists: [
      { id: "burns", name: "Jim Burns", era: "1970s–2000s", tags: ["British SF","painterly","luminous","New Wave"], keywords: "in the style of Jim Burns, British science fiction cover painting, luminous atmospheric light, painterly sci-fi art, New Wave science fiction illustration", description: "Britain's premier SF cover artist. Luminous, painterly, architecturally grand. Won every major SF art award." },
      { id: "chris-moore", name: "Chris Moore", era: "1970s–2000s", tags: ["photorealistic","SF paperback","cool tones","technical"], keywords: "in the style of Chris Moore, photorealistic science fiction cover art, cool-toned space opera painting, technically precise spacecraft illustration", description: "Photorealist SF cover painter. Cool, precise, technically awe-inspiring. Spacecraft that look engineered by real civilizations." },
      { id: "beksinski", name: "Zdzisław Beksiński", era: "1960s–2000s", tags: ["surreal","dystopian","nightmarish","painterly"], keywords: "in the style of Zdzisław Beksiński, dystopian surrealist painting, nightmarish post-apocalyptic landscape, dark surreal architecture, haunting atmospheric oil painting", description: "The painter of nightmare architectures. Post-apocalyptic surrealism of staggering beauty and terror. Ruins outside of time." },
      { id: "roger-dean", name: "Roger Dean", era: "1970s–90s", tags: ["Yes albums","floating islands","organic","psychedelic"], keywords: "in the style of Roger Dean, floating island landscape painting, organic psychedelic fantasy sci-fi art, Yes album cover aesthetic, bioluminescent alien world", description: "Yes and Asia album cover visionary. Floating islands, organic alien skies, impossible rock formations. A universe you want to breathe." },
      { id: "chris-foss", name: "Chris Foss", era: "1970s–80s", tags: ["hard SF","giant spacecraft","geometric","Asimov covers"], keywords: "in the style of Chris Foss, hard science fiction spacecraft painting, massive geometric starships, weathered metal hull illustration, classic Asimov cover art", description: "Defined what spaceships LOOK like. Massive, geometric, sun-striped, battle-scarred. The blueprint that inspired Star Wars designs." },
      { id: "whelan", name: "Michael Whelan", era: "1970s–present", tags: ["luminous","SF&F","detailed","multiple Hugo wins"], keywords: "in the style of Michael Whelan, luminous science fiction and fantasy painting, highly detailed figure and landscape, multiple Hugo Award winning SF cover art", description: "The most decorated SF&F artist alive. Luminous, meticulous, emotionally resonant. Painted Asimov, King, McCaffrey, Le Guin." },
      { id: "ian-miller", name: "Ian Miller", era: "1970s–2000s", tags: ["ink","grotesque","alien","surreal biomechanical"], keywords: "in the style of Ian Miller, intricate surreal ink illustration, alien grotesque biomechanical horror, dense crosshatching, Tolkien and Warhammer art", description: "Master of surreal ink grotesquerie. Dense crosshatching, alien landscapes, biomechanical nightmares. Tolkien calendars and early Warhammer. Utterly singular." },
      { id: "gimenez", name: "Juan Giménez", era: "1970s–2010s", tags: ["Metabarons","painted comic","detailed","space opera"], keywords: "in the style of Juan Giménez, painted comic book science fiction art, The Metabarons space opera illustration, ultra-detailed painted panels, cinematic SF figures", description: "The Metabarons painter. Cinematic painted comics of extraordinary detail. Space opera with the weight of mythology." },
    ],
  },
  {
    id: "misc",
    label: "Misc",
    icon: "🎨",
    color: "#a78bfa",
    description: "Horror, concept art, cross-genre masters, Old Masters",
    artists: [
      { id: "giger", name: "H.R. Giger", era: "1960s–2000s", tags: ["biomechanical","alien","erotic horror","surreal"], keywords: "in the style of H.R. Giger, biomechanical surrealist art, alien organic-mechanical fusion, dark atmospheric painting, Alien creature design aesthetic", description: "Alien's creator. Biomechanical horror fused with Surrealism. The junction where flesh and machine become indistinguishable." },
      { id: "sanjulian", name: "Manuel Sanjulián", era: "1970s–80s", tags: ["Conan","pulp","Spanish master","paperback"], keywords: "in the style of Manuel Sanjulián, Spanish pulp fantasy painting, heroic sword and sorcery cover art, Conan paperback style, warm atmospheric oil painting", description: "Spain's Frazetta. Conan paperbacks, Edgar Rice Burroughs covers. Warm, atmospheric, heroic. Slightly more elegant than Frazetta — no less fierce." },
      { id: "hildebrandts", name: "Brothers Hildebrandt", era: "1970s–80s", tags: ["Tolkien calendars","luminous","fairy-tale","warm"], keywords: "in the style of Brothers Hildebrandt, Tolkien calendar illustration, luminous warm fantasy painting, fairy-tale storybook quality, richly detailed Middle-earth art", description: "The Tolkien calendar artists. Luminous, warm, storybook-perfect. Their Gandalf IS Gandalf. Every painting feels like the memory of a dream about Middle-earth." },
      { id: "dore", name: "Gustave Doré", era: "1850s–80s", tags: ["engraving","biblical epic","light & shadow","divine"], keywords: "in the style of Gustave Doré, wood engraving illustration, dramatic chiaroscuro, biblical epic scenes, divine light rays, 19th century illustrative masterwork", description: "The 19th century's greatest illustrator. Divine light cutting through darkness, angelic multitudes, demonic hordes. Dante, Milton, the Bible — made visible." },
      { id: "simonson", name: "Walt Simonson", era: "1970s–present", tags: ["Thor","epic comics","dynamic","mythological"], keywords: "in the style of Walt Simonson, epic Marvel Comics mythological illustration, dynamic figure composition, bold Thor Norse mythology comic art, powerful ink work", description: "Thor's definitive artist. Bold, mythological, impossibly dynamic. Made Norse gods feel genuinely divine." },
      { id: "klimt", name: "Gustav Klimt", era: "1890s–1910s", tags: ["Art Nouveau","gold leaf","ornate","symbolic"], keywords: "in the style of Gustav Klimt, Art Nouveau gold leaf painting, ornate decorative pattern, symbolic figure in gold and jewel tones, Vienna Secession aesthetic", description: "The gold painter. Art Nouveau at its most transcendent. Figures dissolving into fields of gold and pattern. Applied to fantasy: genuinely unearthly." },
      { id: "mignola", name: "Mike Mignola", era: "1990s–present", tags: ["Hellboy","stark shadows","gothic","folklore"], keywords: "in the style of Mike Mignola, Hellboy comic art, stark shadow blocking, gothic horror illustration, folklore monster design, minimal color with deep black shadow", description: "Hellboy's creator. Stark blocks of shadow, golden folklore light, monsters from the oldest nightmares. Reduced horror to its geometric essence." },
      { id: "geoff-taylor", name: "Geoff Taylor", era: "1980s–2000s", tags: ["Terry Brooks","heroic fantasy","UK covers","painterly"], keywords: "in the style of Geoff Taylor, UK fantasy cover painting, Terry Brooks Shannara illustration, heroic fantasy figures in landscape, warm painterly British fantasy art", description: "Shannara and Dragonbone Chair covers. Britain's answer to Elmore. Warm, painterly, grand. His figures stand in vast landscapes that feel genuinely ancient." },
    ],
  },
];

const ALL_ARTISTS = ARTIST_TABS.flatMap(t => t.artists.map(a => ({ ...a, tabId: t.id })));

// ─── Dropdowns ───────────────────────────────────────────────────────────────

const RACES   = ["Human","Elf","Half-Elf","Dwarf","Gnome","Halfling","Half-Orc","Tiefling","Dragonborn","Aasimar","Orc","Githyanki","Drow","Gnoll","Lizardfolk"];
const CLASSES = ["Fighter","Paladin","Ranger","Cleric","Druid","Mage","Illusionist","Thief","Assassin","Bard","Monk","Barbarian","Warrior","Priest","Rogue","Wizard","Sorcerer"];
const GENDERS = ["Female","Male","Non-binary","Androgynous"];

const SUBJECT_TYPES = [
  { id: "portrait", label: "Portrait", icon: "🧑‍🎨", w: 832,  h: 1216, desc: "Character bust or half-body portrait" },
  { id: "monster",  label: "Monster",  icon: "🐉",   w: 1216, h: 832,  desc: "Creature, beast, or villain" },
  { id: "weapon",   label: "Weapon",   icon: "⚔️",   w: 1024, h: 1024, desc: "Equipment, artifact, or item" },
  { id: "scene",    label: "Scene",    icon: "🏰",   w: 1216, h: 832,  desc: "Location or encounter" },
  { id: "freeform", label: "Freeform", icon: "✨",   w: 1024, h: 1024, desc: "Full manual control" },
];

const MODEL_INFO: Record<string, { label: string; family: string; defaultSteps: number; defaultCfg: number; cost: string }> = {
  "flux-dev":     { label: "FLUX.1 Dev",     family: "flux", defaultSteps: 28, defaultCfg: 3.5, cost: "~$0.035" },
  "flux-schnell": { label: "FLUX.1 Schnell", family: "flux", defaultSteps: 4,  defaultCfg: 0,   cost: "~$0.003" },
  "sdxl":         { label: "SDXL",           family: "sdxl", defaultSteps: 30, defaultCfg: 7.5, cost: "~$0.010" },
};

const PRESETS = [
  { label: "Square",   w: 1024, h: 1024 },
  { label: "Portrait", w: 832,  h: 1216 },
  { label: "Wide",     w: 1216, h: 832  },
  { label: "Small",    w: 512,  h: 512  },
];

// ─── Default face-swap context ────────────────────────────────────────────────
const DEFAULT_FACE_CONTEXT =
  "a debonair neutral evil vampire elf nobleman, pale aristocratic features, ancient knowing eyes, " +
  "immaculate dark velvet doublet with silver trim, on a moonlit balcony overlooking a gothic city";

// ─── Prompt builder ───────────────────────────────────────────────────────────

function buildStyleFragment(ids: string[]): string {
  if (ids.length === 0) return "fantasy RPG illustration, oil painting, masterwork, highly detailed";
  const artists = ids.map(id => ALL_ARTISTS.find(a => a.id === id)).filter(Boolean) as Artist[];
  if (artists.length === 1) return artists[0].keywords;
  const names    = artists.map(a => a.name).join(" and ");
  const combined = artists.map(a => a.keywords.replace(/^in the style of [^,]+,\s*/i, "")).join(", ");
  return `hybrid style blending ${names}, ${combined}`;
}

function buildPrompt(opts: {
  subjectType: string;
  character: any | null;
  gender: string;
  race: string;
  charClass: string;
  customInput: string;
  selectedArtists: string[];
  selectedVibes: string[];
  faceContext: string;
  hasFacePhoto: boolean;
}) {
  const { subjectType, character, gender, race, charClass, customInput, selectedArtists, selectedVibes, faceContext, hasFacePhoto } = opts;
  const styleFragment = buildStyleFragment(selectedArtists);
  const vibePrefixes  = selectedVibes.map(id => VIBES.find(v => v.id === id)?.prefix ?? "").filter(Boolean).join(" ");

  let core = "";

  if (subjectType === "portrait") {
    // If face photo uploaded, use faceContext (custom or default) as the main subject
    if (hasFacePhoto) {
      core = faceContext || DEFAULT_FACE_CONTEXT;
      if (customInput) core += `, ${customInput}`;
    } else {
      const g          = gender.toLowerCase();
      const r          = character?.race  ?? race;
      const c          = character?.class ?? charClass;
      const name       = character?.name;
      const appearance = character?.appearance ?? "";
      const weapon     = character?.weapon_details?.[0]?.name ?? "";
      core = `${g} ${r} ${c}${name ? ` named ${name}` : ""}, character portrait, dramatic three-quarter view, adventurer`;
      if (appearance)  core += `, ${appearance}`;
      if (weapon)      core += `, wielding ${weapon}`;
      if (customInput) core += `, ${customInput}`;
      core += `, battle-worn, heroic bearing, dramatic lighting`;
    }
  } else if (subjectType === "monster") {
    core = customInput ? `${customInput}, fearsome monster, fantasy creature, threatening, detailed anatomy, dramatic lighting`
                       : "fearsome dungeon monster, fantasy creature, threatening, detailed anatomy, dramatic torchlight";
  } else if (subjectType === "weapon") {
    const weapon = character?.weapon_details?.[0]?.name;
    const base   = weapon ?? (customInput || "legendary fantasy weapon");
    core = `${base}${customInput && weapon ? `, ${customInput}` : ""}, fantasy weapon, resting on stone surface, dramatic torchlight, ornate craftsmanship`;
  } else if (subjectType === "scene") {
    core = customInput ? `${customInput}, fantasy RPG encounter scene, atmospheric, rich detail, dramatic lighting`
                       : "fantasy dungeon scene, dramatic torchlight, ancient stonework, adventure atmosphere, mysterious shadows";
  } else {
    core = customInput || "fantasy RPG artwork";
  }

  const assembled = [vibePrefixes, core, styleFragment].filter(Boolean).join(" ").replace(/,\s*,/g, ",").trim();
  return assembled;
}

// ─── Vibe Dropdown Component ─────────────────────────────────────────────────

function VibeDropdown({ selected, onChange }: { selected: string[]; onChange: (ids: string[]) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const toggle = (id: string) => onChange(selected.includes(id) ? selected.filter(x => x !== id) : [...selected, id]);

  const label = selected.length === 0
    ? "None selected"
    : selected.map(id => VIBES.find(v => v.id === id)?.emoji + " " + VIBES.find(v => v.id === id)?.label).join(", ");

  return (
    <div className="vibe-wrap" ref={ref}>
      <button className="vibe-trigger" onClick={() => setOpen(o => !o)}>
        <span className="vibe-trigger-label">{label}</span>
        <span className="vibe-chevron">{open ? "▲" : "▼"}</span>
      </button>
      {open && (
        <div className="vibe-dropdown">
          {VIBES.map(v => {
            const checked = selected.includes(v.id);
            return (
              <label key={v.id} className={`vibe-item ${checked ? "checked" : ""}`}>
                <input type="checkbox" checked={checked} onChange={() => toggle(v.id)} className="vibe-checkbox" />
                <span className="vibe-item-emoji">{v.emoji}</span>
                <div className="vibe-item-text">
                  <span className="vibe-item-name">{v.label}</span>
                  <span className="vibe-item-desc">{v.description}</span>
                </div>
              </label>
            );
          })}
          {selected.length > 0 && (
            <button className="vibe-clear" onClick={() => onChange([])}>✕ Clear all vibes</button>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Face Upload Component ────────────────────────────────────────────────────

function FaceUpload({
  faceDataUrl,
  onFaceChange,
  faceContext,
  onContextChange,
}: {
  faceDataUrl: string | null;
  onFaceChange: (url: string | null) => void;
  faceContext: string;
  onContextChange: (v: string) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);

  function handleFile(file: File) {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (e) => onFaceChange(e.target?.result as string);
    reader.readAsDataURL(file);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }

  return (
    <div className="face-section">
      {/* Drop zone */}
      <div
        className={`face-drop ${faceDataUrl ? "has-photo" : ""}`}
        onDrop={handleDrop}
        onDragOver={e => e.preventDefault()}
        onClick={() => fileRef.current?.click()}
      >
        {faceDataUrl ? (
          <>
            <img src={faceDataUrl} alt="Your face" className="face-preview-img" />
            <div className="face-drop-overlay">
              <span>🔄 Replace</span>
            </div>
          </>
        ) : (
          <>
            <span className="face-drop-icon">📷</span>
            <span className="face-drop-hint">Drop your photo here or click to upload</span>
            <span className="face-drop-sub">Your face will be grafted onto the generated portrait</span>
          </>
        )}
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          style={{ display: "none" }}
          onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
        />
      </div>

      {faceDataUrl && (
        <button className="face-remove" onClick={(e) => { e.stopPropagation(); onFaceChange(null); }}>
          ✕ Remove face photo
        </button>
      )}

      {/* Context textarea */}
      <div className="face-context-label">
        Character Context
        <span className="pg-dim"> — what should I look like? Defaults to vampire elf.</span>
      </div>
      <textarea
        className="pg-ta face-context-ta"
        value={faceContext}
        onChange={e => onContextChange(e.target.value)}
        rows={3}
        placeholder={DEFAULT_FACE_CONTEXT}
      />
      <div className="face-note">
        ⚗️ Phase 1: Generate portrait from prompt. Phase 2: Graft your face onto the result via fal-ai/face-swap.
        <br />
        <span className="face-note-tip">Best results: clear front-facing photo, good lighting.</span>
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function PlaygroundPage() {
  // Builder
  const [subjectType,    setSubjectType]    = useState("portrait");
  const [characters,     setCharacters]     = useState<any[]>([]);
  const [selectedCharId, setSelectedCharId] = useState("");
  const [gender,         setGender]         = useState("Female");
  const [race,           setRace]           = useState("Human");
  const [charClass,      setCharClass]      = useState("Fighter");
  const [customInput,    setCustomInput]    = useState("");

  // Vibe
  const [selectedVibes, setSelectedVibes] = useState<string[]>([]);

  // Face graft
  const [faceDataUrl,   setFaceDataUrl]   = useState<string | null>(null);
  const [faceContext,   setFaceContext]    = useState("");

  // Artist
  const [artistTab,       setArtistTab]       = useState("fantasy");
  const [selectedArtists, setSelectedArtists] = useState<string[]>([]);
  const [hoveredArtist,   setHoveredArtist]   = useState<string | null>(null);

  const [loadingChars, setLoadingChars] = useState(false);

  // Generation
  const [prompt,      setPrompt]      = useState("");
  const [negPrompt,   setNegPrompt]   = useState("");
  const [model,       setModel]       = useState("flux-dev");
  const [width,       setWidth]       = useState(832);
  const [height,      setHeight]      = useState(1216);
  const [steps,       setSteps]       = useState<number | "">("");
  const [cfg,         setCfg]         = useState<number | "">("");
  const [seed,        setSeed]        = useState<number | "">("");
  const [lockedSeed,  setLockedSeed]  = useState<number | null>(null);
  const [generating,  setGenerating]  = useState(false);
  const [genPhase,    setGenPhase]    = useState<"idle"|"generating"|"swapping">("idle");
  const [error,       setError]       = useState<string | null>(null);
  const [warning,     setWarning]     = useState<string | null>(null);
  const [result,      setResult]      = useState<{
    url: string; baseUrl?: string; seed: number; model: string; prompt: string; elapsed: number; faceSwapped?: boolean;
  } | null>(null);
  const [history, setHistory] = useState<Array<{ url: string; prompt: string; model: string; seed: number }>>([]);

  useEffect(() => {
    setLoadingChars(true);
    fetch("/api/characters").then(r => r.json()).then(d => setCharacters(d.characters || [])).catch(() => {}).finally(() => setLoadingChars(false));
  }, []);

  useEffect(() => {
    const st = SUBJECT_TYPES.find(s => s.id === subjectType);
    if (st) { setWidth(st.w); setHeight(st.h); }
  }, [subjectType]);

  const selectedChar = characters.find(c => c.id === selectedCharId) ?? null;
  const mi           = MODEL_INFO[model];
  const currentTab   = ARTIST_TABS.find(t => t.id === artistTab)!;
  const infoArtistId = hoveredArtist ?? (selectedArtists.length > 0 ? selectedArtists[selectedArtists.length - 1] : null);
  const infoArtist   = ALL_ARTISTS.find(a => a.id === infoArtistId) ?? null;
  const isHybrid     = selectedArtists.length > 1;

  function toggleArtist(id: string) {
    setSelectedArtists(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  }

  function handleBuildPrompt() {
    setPrompt(buildPrompt({
      subjectType, character: selectedChar, gender, race, charClass, customInput,
      selectedArtists, selectedVibes, faceContext, hasFacePhoto: !!faceDataUrl,
    }));
  }

  async function generate() {
    if (!prompt.trim() || generating) return;
    setGenerating(true);
    setError(null);
    setWarning(null);
    setGenPhase(faceDataUrl ? "generating" : "generating");
    const start = Date.now();

    try {
      const res = await fetch("/api/playground", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: prompt.trim(),
          negative_prompt: negPrompt.trim(),
          model, width, height,
          num_inference_steps: steps || undefined,
          guidance_scale:      cfg   || undefined,
          seed:                (lockedSeed ?? seed) || undefined,
          face_image_url:      faceDataUrl ?? undefined,
        }),
      });

      if (faceDataUrl) setGenPhase("swapping");

      const data    = await res.json();
      const elapsed = Date.now() - start;

      if (data.image_url) {
        const entry = {
          url:         data.image_url,
          baseUrl:     data.base_image_url,
          seed:        data.seed,
          model,
          prompt:      prompt.trim(),
          elapsed,
          faceSwapped: data.face_swapped ?? false,
        };
        setResult(entry);
        setHistory(prev => [{ url: entry.url, prompt: entry.prompt, model: entry.model, seed: entry.seed }, ...prev].slice(0, 20));
        if (data.face_swap_warning) setWarning(data.face_swap_warning);
      } else {
        setError(data.error || "Generation failed");
      }
    } catch (e: any) {
      setError(e.message);
    }

    setGenerating(false);
    setGenPhase("idle");
  }

  const genLabel = genPhase === "swapping" ? "Grafting face…" : genPhase === "generating" ? "Conjuring…" : "⚡ Generate";

  return (
    <>
      <style>{CSS}</style>
      <main className="pg">
        <div className="pg-container">

          <header className="pg-header">
            <span className="pg-header-rune">⚗️</span>
            <div>
              <h1>Image Forge</h1>
              <p>Smart prompt builder · FLUX.1 Dev · SDXL — images are ephemeral, never stored</p>
            </div>
          </header>

          <div className="pg-layout">
            <aside className="pg-sidebar">

              {/* ① Subject */}
              <div className="pg-card">
                <div className="pg-card-label">① Subject Type</div>
                <div className="pg-subjects">
                  {SUBJECT_TYPES.map(st => (
                    <button key={st.id} className={`pg-subject ${subjectType === st.id ? "active" : ""}`}
                      onClick={() => setSubjectType(st.id)} title={st.desc}>
                      <span>{st.icon}</span><span>{st.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* ② Vibe / Tone */}
              <div className="pg-card">
                <div className="pg-card-label">② Vibe / Tone <span className="pg-dim">— prepended to prompt</span></div>
                <VibeDropdown selected={selectedVibes} onChange={setSelectedVibes} />
              </div>

              {/* ③ Character (portrait/weapon) */}
              {(subjectType === "portrait" || subjectType === "weapon") && (
                <div className="pg-card">
                  <div className="pg-card-label">③ Character <span className="pg-dim">— optional</span></div>
                  <select className="pg-sel" value={selectedCharId}
                    onChange={e => setSelectedCharId(e.target.value)} disabled={loadingChars}>
                    <option value="">— Custom character —</option>
                    {characters.map(c => <option key={c.id} value={c.id}>{c.name} ({c.race} {c.class}, Lv.{c.level})</option>)}
                  </select>
                  {selectedChar?.portrait_url && (
                    <div className="pg-char-strip">
                      <img src={selectedChar.portrait_url} alt="" />
                      <div>
                        <strong>{selectedChar.name}</strong>
                        <span>Lv.{selectedChar.level} {selectedChar.race} {selectedChar.class}</span>
                        {selectedChar.alignment && <span>{selectedChar.alignment}</span>}
                        {selectedChar.weapon_details?.[0] && <span>⚔ {selectedChar.weapon_details[0].name}</span>}
                      </div>
                    </div>
                  )}
                  {!selectedChar && subjectType === "portrait" && (
                    <div className="pg-row3" style={{ marginTop: 8 }}>
                      <div><div className="pg-fl">Gender</div><select className="pg-sel-sm" value={gender} onChange={e => setGender(e.target.value)}>{GENDERS.map(g => <option key={g}>{g}</option>)}</select></div>
                      <div><div className="pg-fl">Race</div><select className="pg-sel-sm" value={race} onChange={e => setRace(e.target.value)}>{RACES.map(r => <option key={r}>{r}</option>)}</select></div>
                      <div><div className="pg-fl">Class</div><select className="pg-sel-sm" value={charClass} onChange={e => setCharClass(e.target.value)}>{CLASSES.map(c => <option key={c}>{c}</option>)}</select></div>
                    </div>
                  )}
                </div>
              )}

              {/* ④ Custom description */}
              <div className="pg-card">
                <div className="pg-card-label">
                  {subjectType === "portrait" ? "④ Appearance / Extras" :
                   subjectType === "monster"  ? "③ Monster Description" :
                   subjectType === "weapon"   ? "④ Weapon / Materials" :
                   subjectType === "scene"    ? "③ Scene Description" : "③ Freeform Prompt"}
                </div>
                <textarea className="pg-ta" value={customInput} onChange={e => setCustomInput(e.target.value)} rows={3}
                  placeholder={
                    subjectType === "portrait" ? "Scarred face, silver hair, emerald eyes, tattered chain mail…" :
                    subjectType === "monster"  ? "A writhing aboleth from black water, tentacles dripping slime…" :
                    subjectType === "weapon"   ? "Rune-etched blade, wrapped in dragon leather, glowing blue runes…" :
                    subjectType === "scene"    ? "Torchlit dungeon corridor, portcullis ahead, shadows beyond…" :
                    "Describe exactly what you want to generate…"
                  }
                />
              </div>

              {/* ⑤ Artist Style */}
              <div className="pg-card">
                <div className="pg-card-label">
                  {subjectType === "portrait" ? "⑤" : subjectType === "scene" || subjectType === "monster" ? "④" : "⑤"} Artist Style
                  {isHybrid && <span className="pg-hybrid-badge">⚗ HYBRID · {selectedArtists.length}</span>}
                  {selectedArtists.length > 0 && (
                    <button className="pg-clear-artists" onClick={() => setSelectedArtists([])}>✕ clear</button>
                  )}
                </div>

                <div className="pg-artist-tabs">
                  {ARTIST_TABS.map(tab => (
                    <button key={tab.id}
                      className={`pg-artist-tab ${artistTab === tab.id ? "active" : ""}`}
                      onClick={() => setArtistTab(tab.id)}
                      style={{ "--tab-color": tab.color } as React.CSSProperties}>
                      <span>{tab.icon}</span><span>{tab.label}</span>
                    </button>
                  ))}
                </div>
                <div className="pg-tab-desc">{currentTab.description}</div>
                <div className="pg-artist-hint">Click to select · multiple = hybrid blend</div>

                <div className="pg-artist-grid">
                  {currentTab.artists.map(a => {
                    const isSelected = selectedArtists.includes(a.id);
                    const selIdx     = selectedArtists.indexOf(a.id);
                    return (
                      <button key={a.id}
                        className={`pg-artist ${isSelected ? "active" : ""}`}
                        style={isSelected ? { "--tab-color": currentTab.color } as React.CSSProperties : undefined}
                        onClick={() => toggleArtist(a.id)}
                        onMouseEnter={() => setHoveredArtist(a.id)}
                        onMouseLeave={() => setHoveredArtist(null)}>
                        {isSelected && <span className="pg-artist-badge">{selIdx + 1}</span>}
                        <span className="pg-artist-name">{a.name}</span>
                        <span className="pg-artist-era">{a.era}</span>
                      </button>
                    );
                  })}
                </div>

                {selectedArtists.some(id => !currentTab.artists.find(a => a.id === id)) && (
                  <div className="pg-cross-tab">
                    <span className="pg-cross-tab-label">Also selected from other tabs:</span>
                    <div className="pg-cross-tab-pills">
                      {selectedArtists.filter(id => !currentTab.artists.find(a => a.id === id)).map(id => {
                        const artist = ALL_ARTISTS.find(a => a.id === id);
                        const tab    = ARTIST_TABS.find(t => t.artists.find(a => a.id === id));
                        return artist ? (
                          <button key={id} className="pg-cross-pill" onClick={() => toggleArtist(id)}
                            style={{ "--tab-color": tab?.color } as React.CSSProperties} title="Click to remove">
                            {tab?.icon} {artist.name} ✕
                          </button>
                        ) : null;
                      })}
                    </div>
                  </div>
                )}

                <div className={`pg-artist-info ${infoArtist ? "visible" : ""}`}>
                  {infoArtist && (
                    <>
                      <div className="pg-artist-info-name">{infoArtist.name}</div>
                      <div className="pg-artist-info-tags">{infoArtist.tags.map(t => <span key={t} className="pg-artist-tag">{t}</span>)}</div>
                      <div className="pg-artist-info-desc">{infoArtist.description}</div>
                    </>
                  )}
                  {!infoArtist && isHybrid && (
                    <div className="pg-hybrid-info">
                      <div className="pg-artist-info-name">Hybrid Style Active</div>
                      <div className="pg-artist-info-desc">
                        Blending: {selectedArtists.map(id => ALL_ARTISTS.find(a => a.id === id)?.name).filter(Boolean).join(" + ")}.
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Build Prompt */}
              <button className="pg-build" onClick={handleBuildPrompt}><span>✦</span> Build Prompt</button>
              <div className="pg-rule" />

              {/* Prompt textarea */}
              <div className="pg-card">
                <div className="pg-card-label">Prompt <span className="pg-dim">— edit freely before generating</span></div>
                <textarea className="pg-ta pg-ta-prompt" value={prompt} onChange={e => setPrompt(e.target.value)} rows={6}
                  placeholder="Click 'Build Prompt' above, or type directly…" />
              </div>

              {mi.family === "sdxl" && (
                <div className="pg-card">
                  <div className="pg-card-label">Negative Prompt <span className="pg-dim">(SDXL only)</span></div>
                  <textarea className="pg-ta" value={negPrompt} onChange={e => setNegPrompt(e.target.value)} rows={2}
                    placeholder="blurry, low quality, deformed, text, watermark…" />
                </div>
              )}

              {/* Model */}
              <div className="pg-card">
                <div className="pg-card-label">Model</div>
                <select className="pg-sel" value={model} onChange={e => setModel(e.target.value)}>
                  {Object.entries(MODEL_INFO).map(([k, v]) => <option key={k} value={k}>{v.label} — {v.cost}/image</option>)}
                </select>
              </div>

              {/* Dimensions */}
              <div className="pg-card">
                <div className="pg-card-label">Dimensions</div>
                <div className="pg-presets">
                  {PRESETS.map(p => (
                    <button key={p.label} className={`pg-preset ${width === p.w && height === p.h ? "active" : ""}`}
                      onClick={() => { setWidth(p.w); setHeight(p.h); }}>{p.label}</button>
                  ))}
                </div>
                <div className="pg-dims">
                  <input className="pg-num" type="number" value={width} onChange={e => setWidth(+e.target.value)} min={256} max={2048} step={64} />
                  <span>×</span>
                  <input className="pg-num" type="number" value={height} onChange={e => setHeight(+e.target.value)} min={256} max={2048} step={64} />
                </div>
              </div>

              {/* Advanced */}
              <div className="pg-card">
                <div className="pg-card-label">Advanced</div>
                <div className="pg-adv">
                  <div><div className="pg-fl">Steps</div><input className="pg-num" type="number" value={steps} onChange={e => setSteps(e.target.value ? +e.target.value : "")} placeholder={String(mi.defaultSteps)} min={1} max={50} /></div>
                  <div><div className="pg-fl">CFG</div><input className="pg-num" type="number" value={cfg} onChange={e => setCfg(e.target.value ? +e.target.value : "")} placeholder={String(mi.defaultCfg)} min={0} max={20} step={0.5} /></div>
                  <div>
                    <div className="pg-fl">Seed {lockedSeed && "🔒"}</div>
                    <input className="pg-num" type="number" value={lockedSeed ?? seed}
                      onChange={e => { setLockedSeed(null); setSeed(e.target.value ? +e.target.value : ""); }} placeholder="random" />
                  </div>
                </div>
              </div>

              {/* Face Graft — optional, always at the bottom */}
              <div className="pg-card">
                <div className="pg-card-label">
                  📷 Face Graft
                  <span className="pg-dim"> — optional · portrait only</span>
                  {faceDataUrl && <span className="face-active-badge">ACTIVE</span>}
                </div>
                <FaceUpload
                  faceDataUrl={faceDataUrl}
                  onFaceChange={setFaceDataUrl}
                  faceContext={faceContext}
                  onContextChange={setFaceContext}
                />
              </div>

              {/* Generate */}
              <button className="pg-gen" onClick={generate} disabled={generating || !prompt.trim()}>
                {generating ? <><span className="spin">◌</span> {genLabel}</> : <>⚡ Generate{faceDataUrl ? " + Graft Face" : ""}</>}
              </button>

              {error   && <div className="pg-error">{error}</div>}
              {warning && <div className="pg-warning">{warning}</div>}
            </aside>

            {/* ════════ RIGHT ════════ */}
            <div className="pg-right">
              <div className="pg-result-card">
                {result ? (
                  <>
                    <div className="pg-img-wrap">
                      <img src={result.url} alt="Generated" className="pg-img" />
                      {generating && (
                        <div className="pg-img-overlay">
                          <div className="pg-overlay-inner">
                            <span className="spin-lg">◌</span>
                            <p>{genPhase === "swapping" ? "Grafting your face…" : "Conjuring portrait…"}</p>
                          </div>
                        </div>
                      )}
                    </div>
                    {result.faceSwapped && result.baseUrl && (
                      <div className="pg-base-strip">
                        <span className="pg-base-label">Pre-graft base →</span>
                        <img src={result.baseUrl} alt="Pre-swap" className="pg-base-thumb" />
                      </div>
                    )}
                    <div className="pg-result-foot">
                      <div className="pg-tags">
                        <span className="pg-tag">{MODEL_INFO[result.model]?.label}</span>
                        <span className="pg-tag">Seed: {result.seed}</span>
                        <span className="pg-tag">{(result.elapsed/1000).toFixed(1)}s</span>
                        <span className="pg-tag">{width}×{height}</span>
                        {result.faceSwapped && <span className="pg-tag pg-tag-face">📷 Face Grafted</span>}
                      </div>
                      <div className="pg-result-prompt">{result.prompt}</div>
                      <div className="pg-actions">
                        <a href={result.url} download={`forge_${result.seed}.png`} className="pg-btn" target="_blank" rel="noopener">💾 Download</a>
                        <button className={`pg-btn ${lockedSeed === result.seed ? "active" : ""}`}
                          onClick={() => setLockedSeed(prev => prev === result.seed ? null : result.seed)}>
                          {lockedSeed === result.seed ? "🔒 Seed Locked" : "🎲 Lock Seed"}
                        </button>
                        <button className="pg-btn" onClick={() => { setPrompt(result.prompt); setModel(result.model); }}>↩ Reuse</button>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="pg-empty">
                    {generating ? (
                      <>
                        <span className="spin-xl">◌</span>
                        <p>{genPhase === "swapping" ? "Grafting your face onto the portrait…" : "Conjuring your vision…"}</p>
                        <p className="pg-dim">{faceDataUrl ? "Phase 1: generate · Phase 2: face graft" : "10–30 seconds"}</p>
                      </>
                    ) : (
                      <>
                        <span className="pg-empty-icon">⚗️</span>
                        <p>Your image will manifest here</p>
                        <p className="pg-dim">Choose a subject · Build a prompt · Generate</p>
                      </>
                    )}
                  </div>
                )}
              </div>

              {history.length > 0 && (
                <div className="pg-history">
                  <div className="pg-history-label">Session History <span className="pg-dim">— {history.length} image{history.length !== 1 ? "s" : ""} · not saved</span></div>
                  <div className="pg-history-thumbs">
                    {history.map((h, i) => (
                      <button key={i} className={`pg-thumb ${result?.url === h.url ? "active" : ""}`}
                        onClick={() => { setResult({ url: h.url, seed: h.seed, model: h.model, prompt: h.prompt, elapsed: 0 }); setPrompt(h.prompt); setModel(h.model); }}
                        title={h.prompt.slice(0, 100)}>
                        <img src={h.url} alt="" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=Crimson+Text:ital,wght@0,400;0,600;1,400&family=IBM+Plex+Mono:wght@400;500&display=swap');

  :root {
    --bg:      #090c11;
    --surf:    #0d1117;
    --surf2:   #111823;
    --b1:      #1a2230;
    --b2:      #243040;
    --gold:    #c9a84c;
    --gold2:   rgba(201,168,76,0.15);
    --blue:    #58a6ff;
    --text:    #c9d1d9;
    --muted:   #50606e;
    --danger:  #f85149;
    --warning: #e3a93a;
    --purple:  #a78bfa;
    --green:   #56d364;
  }

  .pg { min-height: calc(100vh - 49px); padding: 24px 24px 80px;
    background:
      radial-gradient(ellipse 70% 50% at 85% -5%, rgba(201,168,76,0.05) 0%, transparent 55%),
      radial-gradient(ellipse 50% 40% at 5% 90%, rgba(88,166,255,0.03) 0%, transparent 50%),
      var(--bg);
    color: var(--text); font-family: 'Crimson Text', Georgia, serif; }

  .pg-container { max-width: 1340px; margin: 0 auto; }

  .pg-header { display: flex; align-items: center; gap: 14px; margin-bottom: 28px; }
  .pg-header-rune { font-size: 34px; opacity: 0.5; }
  .pg-header h1 { font-family: 'Cinzel', serif; font-size: 28px; font-weight: 700; color: var(--gold); margin: 0; letter-spacing: 1px; }
  .pg-header p { font-size: 13px; color: var(--muted); margin: 3px 0 0; font-style: italic; }

  .pg-layout { display: grid; grid-template-columns: 430px 1fr; gap: 20px; align-items: start; }

  .pg-sidebar {
    display: flex; flex-direction: column; gap: 8px;
    position: sticky; top: 73px;
    max-height: calc(100vh - 100px);
    overflow-y: auto; scrollbar-width: thin; scrollbar-color: var(--b2) transparent;
    padding-right: 4px;
  }

  .pg-card { background: var(--surf); border: 1px solid var(--b1); border-radius: 10px; padding: 12px 14px; }

  .pg-card-label {
    font-family: 'IBM Plex Mono', monospace; font-size: 10px; font-weight: 500;
    text-transform: uppercase; letter-spacing: 0.8px; color: var(--muted);
    margin-bottom: 8px; display: flex; align-items: center; gap: 8px; flex-wrap: wrap;
  }
  .pg-dim { color: #354050; font-family: 'Crimson Text', serif; font-style: italic; text-transform: none; letter-spacing: 0; font-size: 11px; font-weight: normal; }

  .pg-subjects { display: grid; grid-template-columns: repeat(5, 1fr); gap: 5px; }
  .pg-subject {
    display: flex; flex-direction: column; align-items: center; gap: 4px;
    padding: 8px 2px; border: 1px solid var(--b1); border-radius: 8px;
    background: transparent; cursor: pointer;
    font-family: 'Crimson Text', serif; font-size: 11px; color: var(--muted); transition: all 0.15s;
  }
  .pg-subject span:first-child { font-size: 18px; }
  .pg-subject:hover { border-color: var(--b2); color: var(--text); background: var(--surf2); }
  .pg-subject.active { border-color: rgba(201,168,76,0.45); background: var(--gold2); color: var(--gold); }

  /* ── Vibe Dropdown ── */
  .vibe-wrap { position: relative; }
  .vibe-trigger {
    width: 100%; padding: 7px 10px; border: 1px solid var(--b1); border-radius: 6px;
    background: var(--surf2); color: var(--text); font-family: 'Crimson Text', serif; font-size: 13px;
    cursor: pointer; display: flex; align-items: center; justify-content: space-between; text-align: left;
  }
  .vibe-trigger:hover { border-color: var(--b2); }
  .vibe-trigger-label { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .vibe-chevron { font-size: 9px; color: var(--muted); flex-shrink: 0; margin-left: 8px; }

  .vibe-dropdown {
    position: absolute; z-index: 200; top: calc(100% + 4px); left: 0; right: 0;
    background: var(--surf); border: 1px solid var(--b2); border-radius: 8px;
    padding: 4px; box-shadow: 0 8px 24px rgba(0,0,0,0.5);
    max-height: 340px; overflow-y: auto;
  }
  .vibe-item {
    display: flex; align-items: flex-start; gap: 10px;
    padding: 8px 10px; border-radius: 6px; cursor: pointer;
    transition: background 0.1s;
  }
  .vibe-item:hover { background: var(--surf2); }
  .vibe-item.checked { background: rgba(201,168,76,0.07); }
  .vibe-checkbox { appearance: none; width: 14px; height: 14px; border: 1px solid var(--b2); border-radius: 3px; background: var(--surf2); flex-shrink: 0; margin-top: 3px; cursor: pointer; position: relative; }
  .vibe-checkbox:checked { background: var(--gold); border-color: var(--gold); }
  .vibe-checkbox:checked::after { content: '✓'; position: absolute; top: -1px; left: 2px; font-size: 10px; color: #000; font-weight: 700; }
  .vibe-item-emoji { font-size: 18px; flex-shrink: 0; }
  .vibe-item-text { display: flex; flex-direction: column; gap: 2px; }
  .vibe-item-name { font-family: 'Crimson Text', serif; font-size: 13px; color: var(--text); font-weight: 600; }
  .vibe-item-desc { font-size: 11px; color: var(--muted); font-style: italic; line-height: 1.4; }
  .vibe-clear { width: 100%; margin-top: 4px; padding: 6px; border: 1px dashed var(--b2); border-radius: 6px; background: transparent; color: var(--muted); font-size: 11px; cursor: pointer; font-family: 'IBM Plex Mono', monospace; }
  .vibe-clear:hover { color: var(--danger); border-color: rgba(248,81,73,0.3); }

  /* ── Selects ── */
  .pg-sel, .pg-sel-sm {
    width: 100%; padding: 7px 10px; border: 1px solid var(--b1); border-radius: 6px;
    background: var(--surf2); color: var(--text); font-family: 'Crimson Text', serif; font-size: 13px;
    outline: none; cursor: pointer; box-sizing: border-box;
  }
  .pg-sel-sm { font-size: 12px; padding: 5px 8px; }
  .pg-sel:focus, .pg-sel-sm:focus { border-color: var(--b2); }
  .pg-sel:disabled { opacity: 0.5; cursor: default; }

  .pg-char-strip { display: flex; gap: 10px; margin-top: 8px; padding: 8px; border: 1px solid var(--b1); border-radius: 8px; background: var(--surf2); align-items: center; }
  .pg-char-strip img { width: 48px; height: 48px; border-radius: 6px; object-fit: cover; border: 1px solid var(--b2); flex-shrink: 0; }
  .pg-char-strip div { display: flex; flex-direction: column; gap: 2px; }
  .pg-char-strip strong { font-size: 13px; color: var(--gold); }
  .pg-char-strip span { font-size: 11px; color: var(--muted); }

  .pg-row3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 7px; }
  .pg-fl { font-family: 'IBM Plex Mono', monospace; font-size: 9px; text-transform: uppercase; letter-spacing: 0.5px; color: var(--muted); margin-bottom: 4px; }

  /* ── Face Graft ── */
  .face-active-badge {
    padding: 1px 7px; border-radius: 20px;
    background: rgba(86,211,100,0.15); border: 1px solid rgba(86,211,100,0.35);
    color: var(--green); font-size: 9px; font-weight: 700; letter-spacing: 0.5px;
  }

  .face-section { display: flex; flex-direction: column; gap: 8px; }

  .face-drop {
    border: 2px dashed var(--b2); border-radius: 10px;
    min-height: 90px; display: flex; flex-direction: column;
    align-items: center; justify-content: center; gap: 6px;
    cursor: pointer; transition: all 0.2s; padding: 14px;
    position: relative; overflow: hidden; text-align: center;
  }
  .face-drop:hover { border-color: rgba(201,168,76,0.4); background: rgba(201,168,76,0.04); }
  .face-drop.has-photo { border-style: solid; border-color: rgba(86,211,100,0.4); padding: 0; min-height: 120px; }

  .face-preview-img { width: 100%; height: 120px; object-fit: cover; display: block; border-radius: 8px; }
  .face-drop-overlay {
    position: absolute; inset: 0; background: rgba(0,0,0,0.6);
    display: flex; align-items: center; justify-content: center;
    opacity: 0; transition: opacity 0.2s; border-radius: 8px;
    font-family: 'Cinzel', serif; font-size: 13px; color: var(--gold);
  }
  .face-drop:hover .face-drop-overlay { opacity: 1; }
  .face-drop-icon { font-size: 28px; opacity: 0.4; }
  .face-drop-hint { font-family: 'Crimson Text', serif; font-size: 13px; color: var(--text); }
  .face-drop-sub { font-size: 11px; color: var(--muted); font-style: italic; }

  .face-remove {
    background: none; border: 1px dashed rgba(248,81,73,0.3); border-radius: 6px;
    color: rgba(248,81,73,0.7); font-size: 11px; padding: 4px 10px; cursor: pointer;
    font-family: 'IBM Plex Mono', monospace; align-self: flex-start;
  }
  .face-remove:hover { border-color: var(--danger); color: var(--danger); }

  .face-context-label {
    font-family: 'IBM Plex Mono', monospace; font-size: 10px;
    text-transform: uppercase; letter-spacing: 0.5px; color: var(--muted);
  }
  .face-context-ta { font-family: 'Crimson Text', serif !important; font-size: 12px !important; }
  .face-note {
    font-size: 11px; color: #3a4a5a; line-height: 1.5;
    padding: 7px 9px; border: 1px solid var(--b1); border-radius: 6px;
    background: rgba(88,166,255,0.03);
  }
  .face-note-tip { color: #4a6070; font-style: italic; }

  /* Textarea */
  .pg-ta {
    width: 100%; padding: 8px 10px; border: 1px solid var(--b1); border-radius: 6px;
    background: var(--surf2); color: var(--text);
    font-family: 'Crimson Text', serif; font-size: 13px; line-height: 1.5;
    resize: vertical; outline: none; box-sizing: border-box;
  }
  .pg-ta:focus { border-color: var(--b2); }
  .pg-ta::placeholder { color: var(--muted); font-style: italic; }
  .pg-ta-prompt { font-family: 'IBM Plex Mono', monospace; font-size: 11px; line-height: 1.6; border-color: rgba(201,168,76,0.2); }
  .pg-ta-prompt:focus { border-color: rgba(201,168,76,0.4); }

  /* Artist system */
  .pg-hybrid-badge {
    display: inline-flex; align-items: center; gap: 4px; padding: 2px 8px; border-radius: 20px;
    background: rgba(167,139,250,0.15); border: 1px solid rgba(167,139,250,0.35);
    color: var(--purple); font-size: 9px; font-weight: 700; letter-spacing: 0.5px;
    text-transform: uppercase; font-family: 'IBM Plex Mono', monospace;
  }
  .pg-clear-artists {
    margin-left: auto; background: none; border: none; padding: 0;
    color: var(--muted); font-size: 10px; cursor: pointer; font-family: 'IBM Plex Mono', monospace; opacity: 0.7;
  }
  .pg-clear-artists:hover { color: var(--danger); opacity: 1; }

  .pg-artist-tabs { display: flex; gap: 4px; margin-bottom: 6px; border-bottom: 1px solid var(--b1); padding-bottom: 6px; }
  .pg-artist-tab {
    display: flex; align-items: center; gap: 5px; padding: 5px 10px;
    border: 1px solid transparent; border-radius: 6px; background: transparent; color: var(--muted);
    font-family: 'IBM Plex Mono', monospace; font-size: 11px; cursor: pointer; transition: all 0.15s; white-space: nowrap;
  }
  .pg-artist-tab:hover { color: var(--text); background: var(--surf2); }
  .pg-artist-tab.active {
    background: color-mix(in srgb, var(--tab-color) 12%, transparent);
    border-color: color-mix(in srgb, var(--tab-color) 40%, transparent);
    color: var(--tab-color);
  }

  .pg-tab-desc { font-size: 11px; color: #3a4a58; font-style: italic; margin-bottom: 6px; }
  .pg-artist-hint { font-family: 'IBM Plex Mono', monospace; font-size: 9px; color: #2a3840; margin-bottom: 7px; letter-spacing: 0.3px; }

  .pg-artist-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 5px; margin-bottom: 6px; }
  .pg-artist {
    position: relative; display: flex; flex-direction: column; padding: 7px 10px;
    border: 1px solid var(--b1); border-radius: 6px; background: transparent;
    text-align: left; cursor: pointer; transition: all 0.15s; overflow: hidden;
  }
  .pg-artist:hover { border-color: rgba(201,168,76,0.25); background: rgba(201,168,76,0.04); }
  .pg-artist.active {
    border-color: color-mix(in srgb, var(--tab-color, var(--gold)) 55%, transparent);
    background: color-mix(in srgb, var(--tab-color, var(--gold)) 10%, transparent);
  }
  .pg-artist-badge { position: absolute; top: 4px; right: 6px; font-family: 'IBM Plex Mono', monospace; font-size: 9px; color: var(--tab-color, var(--gold)); font-weight: 700; }
  .pg-artist-name { font-size: 12px; color: var(--text); font-family: 'Crimson Text', serif; font-weight: 600; }
  .pg-artist-era  { font-size: 10px; color: var(--muted); margin-top: 1px; font-family: 'IBM Plex Mono', monospace; }

  .pg-cross-tab { margin-bottom: 6px; padding: 7px 8px; border: 1px solid var(--b1); border-radius: 6px; background: var(--surf2); }
  .pg-cross-tab-label { font-family: 'IBM Plex Mono', monospace; font-size: 9px; color: var(--muted); text-transform: uppercase; letter-spacing: 0.5px; display: block; margin-bottom: 5px; }
  .pg-cross-tab-pills { display: flex; flex-wrap: wrap; gap: 4px; }
  .pg-cross-pill {
    padding: 3px 8px; border: 1px solid color-mix(in srgb, var(--tab-color, var(--purple)) 40%, transparent);
    border-radius: 20px; background: color-mix(in srgb, var(--tab-color, var(--purple)) 10%, transparent);
    color: color-mix(in srgb, var(--tab-color, var(--purple)) 90%, var(--text));
    font-size: 10px; cursor: pointer; font-family: 'IBM Plex Mono', monospace; transition: all 0.15s;
  }
  .pg-cross-pill:hover { opacity: 0.7; }

  .pg-artist-info {
    max-height: 0; overflow: hidden; opacity: 0;
    transition: max-height 0.2s ease, opacity 0.2s ease, padding 0.2s ease; border-radius: 6px;
  }
  .pg-artist-info.visible {
    max-height: 160px; opacity: 1; padding: 10px;
    background: rgba(201,168,76,0.05); border: 1px solid rgba(201,168,76,0.15); margin-bottom: 2px;
  }
  .pg-artist-info-name { font-family: 'Cinzel', serif; font-size: 12px; color: var(--gold); margin-bottom: 4px; }
  .pg-artist-info-tags { display: flex; flex-wrap: wrap; gap: 3px; margin-bottom: 5px; }
  .pg-artist-tag {
    padding: 1px 6px; border: 1px solid rgba(201,168,76,0.2); border-radius: 20px;
    font-family: 'IBM Plex Mono', monospace; font-size: 9px; color: #8a6e30;
    background: rgba(201,168,76,0.07);
  }
  .pg-artist-info-desc { font-size: 11.5px; color: #7a8a9a; line-height: 1.5; font-style: italic; }
  .pg-hybrid-info .pg-artist-info-name { color: var(--purple); }

  /* Build / Divider */
  .pg-build {
    width: 100%; padding: 11px; border: 1px solid rgba(201,168,76,0.4); border-radius: 8px;
    background: rgba(201,168,76,0.1); color: var(--gold);
    font-family: 'Cinzel', serif; font-size: 13px; font-weight: 600; cursor: pointer; letter-spacing: 0.5px;
    transition: all 0.15s; display: flex; align-items: center; justify-content: center; gap: 8px;
  }
  .pg-build:hover { background: rgba(201,168,76,0.18); border-color: rgba(201,168,76,0.65); box-shadow: 0 0 14px rgba(201,168,76,0.1); }
  .pg-rule { height: 1px; background: linear-gradient(90deg, transparent, var(--b2), transparent); margin: 2px 0; }

  /* Dimension inputs */
  .pg-presets { display: flex; gap: 4px; margin-bottom: 8px; flex-wrap: wrap; }
  .pg-preset { padding: 3px 10px; border: 1px solid var(--b1); border-radius: 20px; background: transparent; color: var(--muted); font-size: 11px; cursor: pointer; font-family: 'IBM Plex Mono', monospace; transition: all 0.1s; }
  .pg-preset:hover { border-color: var(--b2); color: var(--text); }
  .pg-preset.active { background: rgba(88,166,255,0.1); border-color: rgba(88,166,255,0.35); color: var(--blue); }
  .pg-dims { display: flex; align-items: center; gap: 8px; }
  .pg-dims span { color: var(--muted); }
  .pg-num { flex: 1; width: 100%; padding: 6px 8px; border: 1px solid var(--b1); border-radius: 6px; background: var(--surf2); color: var(--text); font-size: 12px; font-family: 'IBM Plex Mono', monospace; outline: none; box-sizing: border-box; }
  .pg-num:focus { border-color: var(--b2); }
  .pg-adv { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 8px; }

  /* Generate button */
  .pg-gen {
    width: 100%; padding: 14px; border: 1px solid rgba(88,166,255,0.35); border-radius: 10px;
    background: rgba(88,166,255,0.1); color: var(--blue);
    font-family: 'Cinzel', serif; font-size: 15px; font-weight: 700; cursor: pointer; letter-spacing: 1px;
    transition: all 0.2s; display: flex; align-items: center; justify-content: center; gap: 8px;
  }
  .pg-gen:hover:not(:disabled) { background: rgba(88,166,255,0.18); border-color: rgba(88,166,255,0.55); box-shadow: 0 0 20px rgba(88,166,255,0.1); }
  .pg-gen:disabled { opacity: 0.4; cursor: default; }

  .pg-error { padding: 8px 12px; border-radius: 6px; background: rgba(248,81,73,0.1); border: 1px solid rgba(248,81,73,0.3); color: var(--danger); font-size: 12px; }
  .pg-warning { padding: 8px 12px; border-radius: 6px; background: rgba(227,169,58,0.1); border: 1px solid rgba(227,169,58,0.3); color: var(--warning); font-size: 12px; }

  /* Spinners */
  @keyframes spin { to { transform: rotate(360deg); } }
  .spin    { display: inline-block; animation: spin 1s   linear infinite; }
  .spin-lg { display: inline-block; animation: spin 1.5s linear infinite; font-size: 36px; color: var(--blue); opacity: 0.5; }
  .spin-xl { display: inline-block; animation: spin 2s   linear infinite; font-size: 64px; color: var(--blue); opacity: 0.3; }

  /* Right / Result */
  .pg-right { display: flex; flex-direction: column; gap: 16px; }
  .pg-result-card { border: 1px solid var(--b1); border-radius: 14px; background: var(--surf); overflow: hidden; min-height: 420px; display: flex; flex-direction: column; }
  .pg-img-wrap { position: relative; flex: 1; }
  .pg-img { width: 100%; display: block; }
  .pg-img-overlay { position: absolute; inset: 0; background: rgba(9,12,17,0.8); display: flex; align-items: center; justify-content: center; }
  .pg-overlay-inner { display: flex; flex-direction: column; align-items: center; gap: 10px; }
  .pg-overlay-inner p { color: var(--muted); font-size: 14px; margin: 0; font-style: italic; }

  /* Base image strip */
  .pg-base-strip {
    display: flex; align-items: center; gap: 10px;
    padding: 8px 12px; background: rgba(201,168,76,0.05);
    border-top: 1px solid var(--b1); border-bottom: 1px solid var(--b1);
  }
  .pg-base-label { font-family: 'IBM Plex Mono', monospace; font-size: 10px; color: var(--muted); white-space: nowrap; }
  .pg-base-thumb { width: 48px; height: 48px; object-fit: cover; border-radius: 4px; border: 1px solid var(--b2); }

  .pg-empty { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; text-align: center; padding: 60px 20px; }
  .pg-empty-icon { font-size: 60px; opacity: 0.1; }
  .pg-empty p { color: var(--muted); margin: 0; font-size: 15px; }

  .pg-result-foot { padding: 16px; }
  .pg-tags { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 10px; }
  .pg-tag { padding: 3px 10px; border: 1px solid var(--b2); border-radius: 20px; font-size: 11px; color: var(--muted); font-family: 'IBM Plex Mono', monospace; }
  .pg-tag-face { color: var(--green); border-color: rgba(86,211,100,0.35); background: rgba(86,211,100,0.08); }
  .pg-result-prompt { font-size: 11px; font-family: 'IBM Plex Mono', monospace; color: #5a6a7a; line-height: 1.6; background: var(--surf2); padding: 8px 10px; border-radius: 6px; word-break: break-word; margin-bottom: 12px; border: 1px solid var(--b1); }
  .pg-actions { display: flex; gap: 8px; flex-wrap: wrap; }
  .pg-btn { padding: 7px 14px; border: 1px solid var(--b2); border-radius: 6px; background: transparent; color: var(--muted); font-size: 12px; cursor: pointer; text-decoration: none; transition: all 0.15s; font-family: 'Crimson Text', serif; }
  .pg-btn:hover { color: var(--text); border-color: #3a4a5a; }
  .pg-btn.active { color: var(--gold); border-color: rgba(201,168,76,0.4); background: var(--gold2); }

  .pg-history { background: var(--surf); border: 1px solid var(--b1); border-radius: 12px; padding: 14px 16px; }
  .pg-history-label { font-family: 'IBM Plex Mono', monospace; font-size: 10px; text-transform: uppercase; letter-spacing: 1px; color: var(--muted); margin-bottom: 10px; }
  .pg-history-thumbs { display: flex; flex-wrap: wrap; gap: 8px; }
  .pg-thumb { width: 76px; height: 76px; border: 2px solid var(--b1); border-radius: 8px; overflow: hidden; cursor: pointer; padding: 0; background: none; transition: all 0.15s; }
  .pg-thumb:hover { border-color: var(--b2); }
  .pg-thumb.active { border-color: rgba(201,168,76,0.55); }
  .pg-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }

  @media (max-width: 960px) {
    .pg-layout { grid-template-columns: 1fr; }
    .pg-sidebar { position: static; max-height: none; }
  }
`;
