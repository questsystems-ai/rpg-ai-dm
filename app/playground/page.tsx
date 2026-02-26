"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { MONSTERS, Monster, buildMonsterPrompt } from "@/lib/monsters";
import { MAGIC_ITEMS, MagicItem, buildMagicItemPrompt } from "@/lib/magic-items";
import { SCENES, Scene, buildScenePrompt } from "@/lib/scenes";
import { ALL_ARTISTS, ARTIST_TABS, Artist, ArtistTab, buildStyleFragment } from "@/lib/artists";
import { VIBES, Vibe, SHOT_TYPES, MODEL_INFO, CLASS_GEAR, CLASS_GEAR_DEFAULTS, GearItem, GearCategory, HERITAGE_OPTIONS, getHeritageKeywords } from "@/lib/forge-data";
import FaceDescribe from "@/app/components/FaceDescribe";
import { getCarbonEstimate } from "@/lib/carbon";

// ─── Dropdowns ───────────────────────────────────────────────────────────────

const RACES   = ["Human","Elf","Half-Elf","Dwarf","Gnome","Halfling","Half-Orc","Tiefling","Dragonborn","Aasimar","Orc","Githyanki","Drow","Gnoll","Lizardfolk"];
const CLASSES = ["Fighter","Paladin","Ranger","Cleric","Druid","Mage","Illusionist","Thief","Assassin","Bard","Monk","Barbarian","Warrior","Priest","Rogue","Wizard","Sorcerer"];
const GENDERS = ["Female","Male","Non-binary","Androgynous"];

const WEAPONS = [
  { category: "Swords",   items: ["Longsword", "Greatsword", "Shortsword", "Rapier", "Scimitar"] },
  { category: "Axes",     items: ["Battleaxe", "Greataxe", "Hand Axe"] },
  { category: "Blunt",    items: ["Warhammer", "Mace", "Flail", "Morningstar"] },
  { category: "Polearms", items: ["Halberd", "Spear", "Glaive", "Pike"] },
  { category: "Ranged",   items: ["Longbow", "Crossbow", "Shortbow"] },
  { category: "Other",    items: ["Dagger", "Staff", "Quarterstaff", "Trident", "Whip"] },
  { category: "Shield",   items: ["Tower Shield", "Round Shield", "Buckler"] },
];

// ─── Monster Categories ──────────────────────────────────────────────────────

const MONSTER_CATEGORIES: { type: Monster["type"]; label: string; icon: string }[] = [
  { type: "aberration",   label: "Aberrations",   icon: "👁" },
  { type: "beast",        label: "Beasts",        icon: "🐺" },
  { type: "celestial",    label: "Celestials",    icon: "😇" },
  { type: "construct",    label: "Constructs",    icon: "🤖" },
  { type: "dragon",       label: "Dragons",       icon: "🐉" },
  { type: "elemental",    label: "Elementals",    icon: "🔥" },
  { type: "fey",          label: "Fey",           icon: "🧚" },
  { type: "fiend",        label: "Fiends",        icon: "😈" },
  { type: "giant",        label: "Giants",        icon: "🗿" },
  { type: "humanoid",     label: "Humanoids",     icon: "👹" },
  { type: "monstrosity",  label: "Monstrosities", icon: "🦎" },
  { type: "ooze",         label: "Oozes",         icon: "🫠" },
  { type: "undead",       label: "Undead",        icon: "💀" },
];

const MONSTERS_BY_TYPE: Record<string, Monster[]> = {};
for (const m of MONSTERS) {
  (MONSTERS_BY_TYPE[m.type] ??= []).push(m);
}

// ─── Magic Item Categories ───────────────────────────────────────────────────

const ITEM_CATEGORIES: { type: MagicItem["category"]; label: string; icon: string }[] = [
  { type: "weapon",   label: "Weapons",   icon: "⚔️" },
  { type: "armor",    label: "Armor",     icon: "🛡️" },
  { type: "ring",     label: "Rings",     icon: "💍" },
  { type: "rod",      label: "Rods",      icon: "🪄" },
  { type: "wand",     label: "Wands",     icon: "✨" },
  { type: "potion",   label: "Potions",   icon: "🧪" },
  { type: "scroll",   label: "Scrolls",   icon: "📜" },
  { type: "wondrous", label: "Wondrous",  icon: "🌟" },
  { type: "artifact", label: "Artifacts", icon: "👁" },
];

const ITEMS_BY_CATEGORY: Record<string, MagicItem[]> = {};
for (const item of MAGIC_ITEMS) {
  (ITEMS_BY_CATEGORY[item.category] ??= []).push(item);
}

const RARITY_LABELS: Record<string, string> = {
  common: "Common", uncommon: "Uncommon", rare: "Rare",
  very_rare: "Very Rare", legendary: "Legendary", artifact: "Artifact",
};

// ─── Scene Categories ───────────────────────────────────────────────────────

const SCENE_CATEGORIES: { type: Scene["category"]; label: string; icon: string }[] = [
  { type: "dungeon",    label: "Dungeon",    icon: "🏚️" },
  { type: "cave",       label: "Cave",       icon: "🦇" },
  { type: "town",       label: "Town",       icon: "🏘️" },
  { type: "stronghold", label: "Stronghold", icon: "🏰" },
  { type: "mansion",    label: "Mansion",    icon: "🕯️" },
  { type: "wilderness", label: "Wilderness", icon: "🌲" },
  { type: "ruins",      label: "Ruins",      icon: "🏛️" },
  { type: "planar",     label: "Planar",     icon: "🌀" },
];

const SCENES_BY_CATEGORY: Record<string, Scene[]> = {};
for (const s of SCENES) {
  (SCENES_BY_CATEGORY[s.category] ??= []).push(s);
}

const SUBJECT_TYPES = [
  { id: "portrait",   label: "Portrait",   icon: "🧑‍🎨", w: 832,  h: 1216, desc: "Character bust or half-body portrait" },
  { id: "monster",    label: "Monster",    icon: "🐉",   w: 1216, h: 832,  desc: "Creature, beast, or villain" },
  { id: "weapon",     label: "Weapon",     icon: "⚔️",   w: 1024, h: 1024, desc: "Equipment, artifact, or item" },
  { id: "scene",      label: "Scene",      icon: "🏰",   w: 1216, h: 832,  desc: "Location or encounter" },
  { id: "encounter",  label: "Encounter",  icon: "⚔️🐉", w: 1216, h: 832,  desc: "Combine character + monster + scene" },
  { id: "freeform",   label: "Freeform",   icon: "✨",   w: 1024, h: 1024, desc: "Full manual control" },
];

const RECRAFT_STYLES = [
  { id: "realistic_image",            label: "Realistic Photo" },
  { id: "digital_illustration",       label: "Digital Illustration" },
  { id: "digital_illustration/pixel_art", label: "Pixel Art" },
  { id: "digital_illustration/hand_drawn", label: "Hand Drawn" },
  { id: "digital_illustration/watercolor", label: "Watercolour" },
  { id: "vector_illustration",        label: "Vector" },
];

const IDEOGRAM_STYLES = [
  { id: "auto",      label: "Auto" },
  { id: "general",   label: "General" },
  { id: "realistic", label: "Realistic" },
  { id: "design",    label: "Design" },
  { id: "render_3D", label: "3D Render" },
  { id: "anime",     label: "Anime" },
];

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

// ─── Carbon tracking helper ──────────────────────────────────────────────────

function trackCarbonGeneration(grams: number, type: "image" | "video") {
  try {
    const today = new Date().toISOString().split("T")[0];
    const stored = localStorage.getItem("forge_carbon_log");
    const log: Record<string, { images: number; videos: number; grams: number }> =
      stored ? JSON.parse(stored) : {};
    if (!log[today]) log[today] = { images: 0, videos: 0, grams: 0 };
    log[today].grams += grams;
    if (type === "image") log[today].images += 1;
    if (type === "video") log[today].videos += 1;
    const keys = Object.keys(log).sort();
    if (keys.length > 365) delete log[keys[0]];
    localStorage.setItem("forge_carbon_log", JSON.stringify(log));
  } catch {
    // localStorage unavailable — silently skip
  }
}

// ─── Prompt builder ───────────────────────────────────────────────────────────

function buildPrompt(opts: {
  subjectType: string;
  shotType: string;
  character: any | null;
  gender: string;
  race: string;
  charClass: string;
  customInput: string;
  selectedArtists: string[];
  selectedVibes: string[];
  faceContext: string;
  hasFacePhoto: boolean;
  selectedGear: string[];
  selectedWeapons: string[];
  monsterPromptText?: string;
  monsterSceneText?: string;
  itemPromptText?: string;
  itemSceneText?: string;
  scenePromptText?: string;
  sceneExtraText?: string;
  encPromptText?: string;
  heritage?: string;
  heritageOverride?: string;
  faceDescription?: string;
}) {
  const { subjectType, shotType, character, gender, race, charClass, customInput, selectedArtists, selectedVibes, faceContext, hasFacePhoto, selectedGear, selectedWeapons, monsterPromptText, monsterSceneText, itemPromptText, itemSceneText, scenePromptText, sceneExtraText, encPromptText, heritage, heritageOverride, faceDescription } = opts;
  const heritageStr = heritageOverride?.trim() ? heritageOverride.trim() : getHeritageKeywords(heritage ?? "");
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
      const charWeapon = character?.weapon_details?.[0]?.name ?? "";
      const shotDesc = SHOT_TYPES[shotType] ?? SHOT_TYPES["three-quarter"];
      core = `${g} ${r} ${c}${name ? ` named ${name}` : ""}, character portrait, ${shotDesc}, adventurer`;
      if (appearance)  core += `, ${appearance}`;
      if (heritageStr) core += `, ${heritageStr}`;
      if (faceDescription) core += `, face resemblance: ${faceDescription}`;
      // Class-specific gear: look up prompt text for each selected label
      const gearCategories = CLASS_GEAR[c] || CLASS_GEAR["Fighter"];
      const allGearItems = gearCategories.flatMap(cat => cat.items);
      const gearPrompts = selectedGear
        .map(label => allGearItems.find(item => item.label === label)?.prompt)
        .filter(Boolean);
      if (gearPrompts.length > 0) core += `, ${gearPrompts.join(", ")}`;
      // Fallback: if no gear selected but character has a weapon, include it
      if (gearPrompts.length === 0 && charWeapon) core += `, wielding ${charWeapon}`;
      if (customInput) core += `, ${customInput}`;
      core += `, battle-worn, heroic bearing, dramatic lighting`;
    }
  } else if (subjectType === "monster") {
    if (monsterPromptText) {
      const parts = [monsterPromptText];
      if (monsterSceneText) parts.push(monsterSceneText);
      if (customInput) parts.push(customInput);
      core = parts.join(", ");
    } else {
      core = customInput ? `${customInput}, fearsome monster, fantasy creature, threatening, detailed anatomy, dramatic lighting`
                         : "fearsome dungeon monster, fantasy creature, threatening, detailed anatomy, dramatic torchlight";
    }
  } else if (subjectType === "weapon") {
    if (itemPromptText) {
      const parts = [itemPromptText];
      if (itemSceneText) parts.push(itemSceneText);
      if (customInput) parts.push(customInput);
      core = parts.join(", ");
    } else {
      const charWeapon = character?.weapon_details?.[0]?.name;
      const weaponList = selectedWeapons.length > 0 ? selectedWeapons : (charWeapon ? [charWeapon] : []);
      const base = weaponList.length > 0 ? weaponList.join(" and ") : (customInput || "legendary fantasy weapon");
      core = `${base}${customInput && weaponList.length > 0 ? `, ${customInput}` : ""}, fantasy weapon, resting on stone surface, dramatic torchlight, ornate craftsmanship`;
    }
  } else if (subjectType === "scene") {
    if (scenePromptText) {
      const parts = [scenePromptText];
      if (sceneExtraText) parts.push(sceneExtraText);
      if (customInput) parts.push(customInput);
      core = parts.join(", ");
    } else {
      core = customInput ? `${customInput}, fantasy RPG encounter scene, atmospheric, rich detail, dramatic lighting`
                         : "fantasy dungeon scene, dramatic torchlight, ancient stonework, adventure atmosphere, mysterious shadows";
    }
  } else if (subjectType === "encounter") {
    if (encPromptText) {
      const parts = [encPromptText];
      if (customInput) parts.push(customInput);
      core = parts.join(", ");
    } else {
      core = customInput || "epic fantasy encounter scene, dramatic combat, cinematic lighting, painted fantasy illustration";
    }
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


// ─── Battle Arena Presets ──────────────────────────────────────────────────────

// Multi-ref video model config (used in animate panel)
const MULTI_REF_MODELS: Record<string, { maxRefs: number }> = {
  "kling-o1":     { maxRefs: 7 },
  "seedance-2.0": { maxRefs: 9 },
  "pika-scenes":  { maxRefs: 3 },
};
const SORA_DURATIONS = [10, 15, 25];

// Encounter Video model config — maxRefs determines smart ref allocation
const ENC_VIDEO_MODELS = {
  multiRef: [
    { value: "kling-o1",     label: "Kling O1 — multi-ref (up to 7)",     maxRefs: 7 },
    { value: "seedance-2.0", label: "Seedance 2.0 — multi-ref (up to 9)", maxRefs: 9 },
    { value: "pika-scenes",  label: "Pika Scenes 2.2 — multi-ref (up to 3)", maxRefs: 3 },
  ],
  singleRef: [
    { value: "sora",         label: "Sora — OpenAI · ~$3/10s",   maxRefs: 1 },
    { value: "wan-2.2",      label: "WAN 2.2 — fast · ~60s",     maxRefs: 1 },
    { value: "kling-3.0-pro",label: "Kling 3.0 Pro — best · ~5min", maxRefs: 1 },
    { value: "kling-3.0",    label: "Kling 3.0 — fast · ~3min",  maxRefs: 1 },
    { value: "kling-2.6-pro",label: "Kling 2.6 Pro — ~$0.45/5s", maxRefs: 1 },
  ],
};
const ENC_VIDEO_ALL = [...ENC_VIDEO_MODELS.multiRef, ...ENC_VIDEO_MODELS.singleRef];
function getEncVideoMaxRefs(model: string): number {
  return ENC_VIDEO_ALL.find(m => m.value === model)?.maxRefs ?? 1;
}

const BATTLE_PRESETS = [
  { label: "Sword Clash",   prompt: "swords clashing with sparks, intense melee, dramatic camera orbit" },
  { label: "Spell Duel",    prompt: "arcane energy beams colliding, magical explosion, spell particles" },
  { label: "Charge",        prompt: "warrior charging with weapon raised, monster lunging, collision impact" },
  { label: "Dragon Fire",   prompt: "dragon breathing fire at warrior, shield deflection, embers swirling" },
  { label: "Dark Ritual",   prompt: "dark energy tendrils wrapping both combatants, eldritch horror" },
  { label: "Final Blow",    prompt: "decisive killing strike, slow motion, dramatic backlight, victory pose" },
];

type BattleMode = "first-last" | "multi-ref" | "composite";

const BATTLE_MODE_MODELS: Record<BattleMode, { value: string; label: string }[]> = {
  "first-last": [
    { value: "flf-kling-o1", label: "Kling O1 FLF — $0.112/s" },
    { value: "flf-wan",      label: "WAN FLF2V — ~$0.40/clip" },
  ],
  "multi-ref": [
    { value: "ref-kling-o3", label: "Kling O3 Reference — $0.168/s" },
  ],
  "composite": [], // composite uses separate video model picker
};

const COMPOSITE_VIDEO_MODELS = [
  { value: "wan-2.2",       label: "WAN 2.2 — fast · ~60s" },
  { value: "kling-3.0-pro", label: "Kling 3.0 Pro — best · ~5min" },
  { value: "kling-3.0",     label: "Kling 3.0 — fast · ~3min" },
  { value: "kling-2.6-pro", label: "Kling 2.6 Pro — ~$0.45/5s" },
  { value: "kling-2.1-pro", label: "Kling 2.1 Pro — ~$0.45/5s" },
];

// ─── Main Component ───────────────────────────────────────────────────────────

export default function PlaygroundPage() {
  // Builder
  const [subjectType,    setSubjectType]    = useState("portrait");
  const [shotType,       setShotType]       = useState("three-quarter");
  const [characters,     setCharacters]     = useState<any[]>([]);
  const [selectedCharId, setSelectedCharId] = useState("");
  const [gender,         setGender]         = useState("Female");
  const [race,           setRace]           = useState("Human");
  const [charClass,      setCharClass]      = useState("Fighter");
  const [customInput,    setCustomInput]    = useState("");

  // Monster selector
  const [monsterCatIdx,      setMonsterCatIdx]      = useState(0);
  const [selectedMonster,    setSelectedMonster]    = useState<Monster | null>(null);
  const [monsterPromptText,  setMonsterPromptText]  = useState("");
  const [monsterSceneText,   setMonsterSceneText]   = useState("");

  // Magic item selector
  const [itemCatIdx,       setItemCatIdx]       = useState(0);
  const [selectedItem,     setSelectedItem]     = useState<MagicItem | null>(null);
  const [itemPromptText,   setItemPromptText]   = useState("");
  const [itemSceneText,    setItemSceneText]    = useState("");

  // Scene selector
  const [sceneCatIdx,       setSceneCatIdx]       = useState(0);
  const [selectedScene,     setSelectedScene]     = useState<Scene | null>(null);
  const [scenePromptText,   setScenePromptText]   = useState("");
  const [sceneExtraText,    setSceneExtraText]    = useState("");

  // History item type (defined early for encounter builder)
  type HistoryItem = {
    url: string; prompt: string; model: string; seed: number;
    negative_prompt?: string; width?: number; height?: number;
    steps?: number; cfg?: number; artist_ids?: string[]; vibe_ids?: string[];
    recraft_style?: string; face_swapped?: boolean; elapsed?: number; approximate_cost?: number | null;
    subject_type?: string; label?: string;
  };

  // Encounter builder
  const [encCharCount,   setEncCharCount]   = useState(1);
  const [encMonCount,    setEncMonCount]    = useState(1);
  const [encCharacters,  setEncCharacters]  = useState<(HistoryItem | null)[]>([null]);
  const [encMonsters,    setEncMonsters]    = useState<(HistoryItem | null)[]>([null]);
  const [encScene,       setEncScene]       = useState<HistoryItem | null>(null);
  const [encEngagement,  setEncEngagement]  = useState("");
  const [encPromptText,  setEncPromptText]  = useState("");
  const [encPickerSlot,  setEncPickerSlot]  = useState<{ type: "character" | "monster" | "scene"; index: number } | null>(null);

  // Vibe
  const [selectedVibes, setSelectedVibes] = useState<string[]>([]);

  // Heritage
  const [heritage, setHeritage] = useState<string>("");
  const [heritageOverride, setHeritageOverride] = useState("");

  // Face graft (legacy — kept for API compatibility)
  const [faceDataUrl,   setFaceDataUrl]   = useState<string | null>(null);
  const [faceContext,   setFaceContext]    = useState("");

  // Face Describe (new — text-based face resemblance)
  const [faceDescription, setFaceDescription] = useState<string>("");
  const [faceDescriptionActive, setFaceDescriptionActive] = useState(false);

  // Artist
  const [artistTab,       setArtistTab]       = useState("fantasy");
  const [selectedArtists, setSelectedArtists] = useState<string[]>([]);
  const [hoveredArtist,   setHoveredArtist]   = useState<string | null>(null);

  // Class Gear & Weapons (weapons kept for weapon subject type)
  const [selectedGear,    setSelectedGear]    = useState<string[]>(["Full Plate", "Longsword"]);
  const [selectedWeapons, setSelectedWeapons] = useState<string[]>(["Longsword", "Round Shield"]);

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
  const [history, setHistory] = useState<HistoryItem[]>([]);

  // Restore result + history from localStorage on mount
  useEffect(() => {
    try {
      const r = localStorage.getItem("forge_result");
      if (r) setResult(JSON.parse(r));
      const h = localStorage.getItem("forge_history");
      if (h) setHistory(JSON.parse(h));
    } catch {}
  }, []);

  // Persist result + history to localStorage on change
  useEffect(() => {
    try { if (result) localStorage.setItem("forge_result", JSON.stringify(result)); } catch {}
  }, [result]);
  useEffect(() => {
    try { if (history.length) localStorage.setItem("forge_history", JSON.stringify(history)); } catch {}
  }, [history]);

  // Recraft style
  const [recraftStyle, setRecraftStyle] = useState("realistic_image");
  const [ideogramStyle, setIdeogramStyle] = useState("auto");

  // Animation panel
  const [animating,      setAnimating]      = useState(false);
  const [animRequestId,  setAnimRequestId]  = useState<string | null>(null);
  const [animModel,      setAnimModel]      = useState("wan-2.2");
  const [animDuration,   setAnimDuration]   = useState(5);
  const [animPrompt,     setAnimPrompt]     = useState("");
  const [animVideoUrl,   setAnimVideoUrl]   = useState<string | null>(null);
  const [animStatus,     setAnimStatus]     = useState<string | null>(null);
  const [animError,      setAnimError]      = useState<string | null>(null);
  const animPollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Library save
  const [saving,       setSaving]       = useState(false);
  const [savedUrls,    setSavedUrls]    = useState<Set<string>>(new Set());
  const [showLibModal, setShowLibModal] = useState(false);

  // History multi-select
  const [selectMode,    setSelectMode]    = useState(false);
  const [selectedIdxs,  setSelectedIdxs]  = useState<Set<number>>(new Set());

  // Animate file upload
  const [animFileUrl,  setAnimFileUrl]  = useState<string | null>(null);  // local /api/library/file/... URL
  const [animUploading, setAnimUploading] = useState(false);
  const animFileRef = useRef<HTMLInputElement>(null);

  // Multi-ref images for video models (Kling O1, Seedance, Pika Scenes)
  const [animRefImages, setAnimRefImages] = useState<string[]>([]);
  const animRefFileRef = useRef<HTMLInputElement>(null);

  // Encounter Video panel
  const [encVideoTab,      setEncVideoTab]      = useState<"animate" | "enc-video">("enc-video");
  const [encVideoPrompt,   setEncVideoPrompt]   = useState("");
  const [encVideoModel,    setEncVideoModel]    = useState("kling-o1");
  const [encVideoDuration,  setEncVideoDuration]  = useState(10);
  const [encVideoRefs,     setEncVideoRefs]     = useState<{ url: string; prompt: string; label: string }[]>([]);
  const encVideoFileRef = useRef<HTMLInputElement>(null);

  // Encounter picker tabs + library
  const [encPickerTab,  setEncPickerTab]  = useState<"session" | "library">("session");
  const [libItems,      setLibItems]      = useState<HistoryItem[]>([]);
  const [libLoading,    setLibLoading]    = useState(false);
  const encUploadRef = useRef<HTMLInputElement>(null);

  // Battle Arena
  const [battleMode,           setBattleMode]           = useState<BattleMode>("first-last");
  const [battleModel,          setBattleModel]          = useState("flf-kling-o1");
  const [battleDuration,       setBattleDuration]       = useState(5);
  const [battlePrompt,         setBattlePrompt]         = useState("");
  const [battleChampionUrl,    setBattleChampionUrl]    = useState<string | null>(null);
  const [battleChallengerUrl,  setBattleChallengerUrl]  = useState<string | null>(null);
  const [battling,             setBattling]             = useState(false);
  const [battleStatus,         setBattleStatus]         = useState<string | null>(null);
  const [battleVideoUrl,       setBattleVideoUrl]       = useState<string | null>(null);
  const [battleError,          setBattleError]          = useState<string | null>(null);
  const [battleCompositeUrl,   setBattleCompositeUrl]   = useState<string | null>(null);
  const [battleAnimModel,      setBattleAnimModel]      = useState("wan-2.2");
  const battlePollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [battleSelectingSlot,  setBattleSelectingSlot]  = useState<"champion" | "challenger" | null>(null);
  const battleChampionFileRef  = useRef<HTMLInputElement>(null);
  const battleChallengerFileRef = useRef<HTMLInputElement>(null);
  const [battleUploadingSlot,  setBattleUploadingSlot]  = useState<"champion" | "challenger" | null>(null);

  // Track generation metadata for saving
  const lastGenMeta = useRef<any>({});

  useEffect(() => {
    setLoadingChars(true);
    fetch("/api/characters").then(r => r.json()).then(d => setCharacters(d.characters || [])).catch(() => {}).finally(() => setLoadingChars(false));
  }, []);

  useEffect(() => {
    const st = SUBJECT_TYPES.find(s => s.id === subjectType);
    if (st) { setWidth(st.w); setHeight(st.h); }
  }, [subjectType]);

  // Reset monster state when switching away from monster subject
  useEffect(() => {
    if (subjectType !== "monster") {
      setMonsterCatIdx(0);
      setSelectedMonster(null);
      setMonsterPromptText("");
      setMonsterSceneText("");
    }
    // Clear vibes when switching away from portrait (vibes only apply there)
    if (subjectType !== "portrait") {
      setSelectedVibes([]);
    }
  }, [subjectType]);

  // Reset item state when switching away from weapon subject
  useEffect(() => {
    if (subjectType !== "weapon") {
      setItemCatIdx(0);
      setSelectedItem(null);
      setItemPromptText("");
      setItemSceneText("");
    }
  }, [subjectType]);

  // Reset scene state when switching away from scene subject
  useEffect(() => {
    if (subjectType !== "scene") {
      setSceneCatIdx(0);
      setSelectedScene(null);
      setScenePromptText("");
      setSceneExtraText("");
    }
  }, [subjectType]);

  // Reset encounter state when switching away from encounter subject
  useEffect(() => {
    if (subjectType !== "encounter") {
      setEncCharCount(1);
      setEncMonCount(1);
      setEncCharacters([null]);
      setEncMonsters([null]);
      setEncScene(null);
      setEncEngagement("");
      setEncPromptText("");
      setEncPickerSlot(null);
    }
  }, [subjectType]);

  // Auto-set gear when class changes (custom characters)
  useEffect(() => {
    if (selectedCharId) return;
    const defaults = CLASS_GEAR_DEFAULTS[charClass];
    if (defaults) setSelectedGear(defaults);
  }, [charClass, selectedCharId]);

  const selectedChar = characters.find(c => c.id === selectedCharId) ?? null;

  // Auto-set gear when a Supabase character is selected
  useEffect(() => {
    if (!selectedChar) return;
    const cls = selectedChar.class || "Fighter";
    const defaults = CLASS_GEAR_DEFAULTS[cls];
    if (defaults) setSelectedGear(defaults);
  }, [selectedChar]);
  const mi           = MODEL_INFO[model];
  const currentTab   = ARTIST_TABS.find(t => t.id === artistTab)!;
  const infoArtistId = hoveredArtist ?? (selectedArtists.length > 0 ? selectedArtists[selectedArtists.length - 1] : null);
  const infoArtist   = ALL_ARTISTS.find(a => a.id === infoArtistId) ?? null;
  const isHybrid     = selectedArtists.length > 1;

  function toggleArtist(id: string) {
    setSelectedArtists(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  }

  function handleSelectMonster(monster: Monster) {
    if (selectedMonster?.name === monster.name) {
      setSelectedMonster(null);
      setMonsterPromptText("");
    } else {
      setSelectedMonster(monster);
      setMonsterPromptText(buildMonsterPrompt(monster));
    }
  }

  function handleSelectItem(item: MagicItem) {
    if (selectedItem?.name === item.name) {
      setSelectedItem(null);
      setItemPromptText("");
    } else {
      setSelectedItem(item);
      setItemPromptText(buildMagicItemPrompt(item));
    }
  }

  function handleSelectScene(scene: Scene) {
    if (selectedScene?.name === scene.name) {
      setSelectedScene(null);
      setScenePromptText("");
    } else {
      setSelectedScene(scene);
      setScenePromptText(buildScenePrompt(scene));
    }
  }

  // Strip portrait-specific framing from character prompts so they blend into encounter scenes
  function stripPortraitFraming(prompt: string): string {
    let p = prompt;
    const strips = [
      /,?\s*character portrait/gi,
      /,?\s*bust portrait/gi,
      /,?\s*full length standing portrait/gi,
      /,?\s*dramatic three-quarter view[^,]*/gi,
      /,?\s*below waist to above head[^,]*/gi,
      /,?\s*adventurer pose/gi,
      /,?\s*head to toe[^,]*/gi,
      /,?\s*confident resting stance/gi,
      /,?\s*shoulders and above[^,]*/gi,
      /,?\s*intense close-up/gi,
      /,?\s*extreme close-up[^,]*/gi,
      /,?\s*face only[^,]*/gi,
      /,?\s*intense gaze/gi,
      /,?\s*low angle heroic shot[^,]*/gi,
      /,?\s*looking up at figure[^,]*/gi,
      /,?\s*monumental presence/gi,
      /,?\s*over-shoulder shot[^,]*/gi,
      /,?\s*subject facing away[^,]*/gi,
      /,?\s*seated on throne[^,]*/gi,
      /,?\s*regal relaxed pose[^,]*/gi,
      /,?\s*full body action shot[^,]*/gi,
      /,?\s*facing enormous dragon[^,]*/gi,
      /,?\s*dramatic scale contrast/gi,
      /,?\s*group composition[^,]*/gi,
      /,?\s*party of adventurers[^,]*/gi,
      /,?\s*ensemble portrait/gi,
      /,?\s*heroic bearing/gi,
      /,?\s*portrait,/gi,
      /,?\s*cinematic$/gi,
    ];
    for (const re of strips) p = p.replace(re, "");
    return p.replace(/,\s*,/g, ",").replace(/^\s*[,.\s]+/, "").replace(/[,\s]+$/, "").trim();
  }

  function buildEncounterPromptText(chars: (HistoryItem | null)[], mons: (HistoryItem | null)[], scn: HistoryItem | null, engagement: string): string {
    const action = engagement.trim() || "confronts";
    const filledChars = chars.filter(Boolean) as HistoryItem[];
    const filledMons  = mons.filter(Boolean) as HistoryItem[];
    const nChars = filledChars.length;
    const nMons  = filledMons.length;
    const totalFigures = nChars + nMons;
    const parts: string[] = [];

    // Count constraint so the model doesn't hallucinate extra figures
    if (totalFigures > 1) {
      parts.push(`Exactly ${nChars} non-monster character${nChars !== 1 ? "s" : ""} and ${nMons} monster${nMons !== 1 ? "s" : ""} (${totalFigures} figures total, no more, no less).`);
    }

    // Characters — full prompt but with portrait framing stripped, labelled
    filledChars.forEach((c, i) => {
      const tag = nChars === 1 ? "CHARACTER:" : `CHARACTER ${i + 1} of ${nChars}:`;
      const desc = c.prompt ? stripPortraitFraming(c.prompt) : (c.label || "adventurer");
      parts.push(`${tag} ${desc}`);
    });

    // Monsters — full prompt as-is
    filledMons.forEach((m, i) => {
      const tag = nMons === 1 ? "CREATURE:" : `CREATURE ${i + 1} of ${nMons}:`;
      parts.push(`${tag} ${m.prompt || m.label || "fearsome creature"}`);
    });

    // Scene — full prompt as-is
    if (scn?.prompt) {
      parts.push(`SETTING: ${scn.prompt}`);
    } else if (scn?.label) {
      parts.push(`SETTING: ${scn.label}`);
    }

    // Encounter action
    if (nChars > 0 && nMons > 0) {
      const charWord = nChars === 1 ? "The character" : `The ${nChars} characters`;
      const monWord  = nMons === 1 ? "the creature" : `the ${nMons} creatures`;
      parts.push(`ACTION: ${charWord} ${action} ${monWord}.`);
    }

    return parts.join("\n");
  }

  function buildEncounterVideoPrompt(
    chars: (HistoryItem | null)[],
    mons: (HistoryItem | null)[],
    scn: HistoryItem | null,
    engagement: string,
    modelId: string
  ): string {
    const maxRefs = getEncVideoMaxRefs(modelId);
    const isMultiRef = maxRefs > 1;
    if (!isMultiRef) {
      // Single-ref: full combo prompt with all descriptions (same as static encounter)
      return buildEncounterPromptText(chars, mons, scn, engagement);
    }
    // Multi-ref: reference-style prompt — images speak for themselves, just action + setting
    const filledChars = chars.filter(Boolean) as HistoryItem[];
    const filledMons  = mons.filter(Boolean) as HistoryItem[];
    const nChars = filledChars.length;
    const nMons  = filledMons.length;
    const totalFigures = nChars + nMons;
    const parts: string[] = [];
    if (totalFigures > 1) {
      parts.push(`Exactly ${nChars} character${nChars !== 1 ? "s" : ""} and ${nMons} creature${nMons !== 1 ? "s" : ""} in this scene.`);
    }
    if (scn?.prompt) {
      parts.push(`SETTING: ${scn.prompt}`);
    } else if (scn?.label) {
      parts.push(`SETTING: ${scn.label}`);
    }
    const action = engagement.trim() || "cinematic encounter, dramatic action";
    parts.push(`ACTION: ${action}`);
    parts.push("fantasy RPG illustration, oil painting, masterwork, highly detailed");
    return parts.join("\n");
  }

  function handleEncounterPick(item: HistoryItem) {
    if (!encPickerSlot) return;
    const { type, index } = encPickerSlot;
    if (type === "character") {
      setEncCharacters(prev => { const next = [...prev]; next[index] = item; return next; });
      // Inherit the first character's artist style
      if (index === 0 && item.artist_ids && item.artist_ids.length > 0) {
        setSelectedArtists(item.artist_ids);
      }
    } else if (type === "monster") {
      setEncMonsters(prev => { const next = [...prev]; next[index] = item; return next; });
    } else if (type === "scene") {
      setEncScene(item);
    }
    setEncPickerSlot(null);
  }

  // Fetch library images for encounter picker
  async function fetchLibraryForPicker(slotType?: "character" | "monster" | "scene") {
    setLibLoading(true);
    try {
      const terms = slotType === "character" ? "portrait,character"
                  : slotType === "monster"   ? "monster,creature"
                  : slotType === "scene"     ? "scene,location"
                  : "";
      const params = new URLSearchParams({ type: "image", limit: "60" });
      if (terms) params.set("prompt_terms", terms);
      const res = await fetch(`/api/library/records?${params}`);
      const data = await res.json();
      const records = data.records || [];
      // Convert GenerationRecord to HistoryItem
      const items: HistoryItem[] = records.map((rec: any) => ({
        url: `/api/library/file/${rec.file_path?.replace("forge-output/", "") || ""}`,
        prompt: rec.prompt || "",
        model: rec.model || "",
        seed: rec.seed || 0,
        artist_ids: rec.artist_ids || [],
        vibe_ids: rec.vibe_ids || [],
        width: rec.width,
        height: rec.height,
        subject_type: rec.prompt?.includes("portrait") || rec.prompt?.includes("character") ? "portrait"
                    : rec.prompt?.includes("monster") || rec.prompt?.includes("creature") ? "monster"
                    : rec.prompt?.includes("scene") || rec.prompt?.includes("location") ? "scene"
                    : undefined,
        label: rec.notes || rec.prompt?.slice(0, 40) || "Library image",
      }));
      setLibItems(items);

      // If keyword search returned few results, also fetch all images as fallback
      if (items.length < 10 && terms) {
        const fallbackRes = await fetch(`/api/library/records?type=image&limit=60`);
        const fallbackData = await fallbackRes.json();
        const fallbackRecords = fallbackData.records || [];
        const existingUrls = new Set(items.map((h: HistoryItem) => h.url));
        const extraItems: HistoryItem[] = fallbackRecords
          .filter((rec: any) => !existingUrls.has(`/api/library/file/${rec.file_path?.replace("forge-output/", "") || ""}`))
          .map((rec: any) => ({
            url: `/api/library/file/${rec.file_path?.replace("forge-output/", "") || ""}`,
            prompt: rec.prompt || "",
            model: rec.model || "",
            seed: rec.seed || 0,
            artist_ids: rec.artist_ids || [],
            vibe_ids: rec.vibe_ids || [],
            width: rec.width,
            height: rec.height,
            label: rec.notes || rec.prompt?.slice(0, 40) || "Library image",
          }));
        setLibItems(prev => [...prev, ...extraItems]);
      }
    } catch (e) { console.error("library fetch error", e); }
    setLibLoading(false);
  }

  // Upload image for encounter slot
  async function uploadForEncSlot(file: File) {
    if (!encPickerSlot) return;
    const form = new FormData();
    form.append("file", file);
    try {
      const res  = await fetch("/api/library/upload", { method: "POST", body: form });
      const data = await res.json();
      if (data.url) {
        const item: HistoryItem = { url: data.url, prompt: "uploaded image", model: "upload", seed: 0, label: file.name.replace(/\.[^.]+$/, "") };
        handleEncounterPick(item);
      }
    } catch (e) { console.error("enc upload error", e); }
  }

  // Refs for auto-scrolling encounter slots into view
  const encCharSlotsRef = useRef<HTMLDivElement>(null);
  const encMonSlotsRef  = useRef<HTMLDivElement>(null);
  const encBuilderRef   = useRef<HTMLDivElement>(null);

  // Resize character/monster arrays when counts change
  useEffect(() => {
    setEncCharacters(prev => {
      if (prev.length === encCharCount) return prev;
      if (prev.length < encCharCount) return [...prev, ...Array(encCharCount - prev.length).fill(null)];
      return prev.slice(0, encCharCount);
    });
    // Scroll the slots grid into view after DOM update
    setTimeout(() => encCharSlotsRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 50);
  }, [encCharCount]);

  useEffect(() => {
    setEncMonsters(prev => {
      if (prev.length === encMonCount) return prev;
      if (prev.length < encMonCount) return [...prev, ...Array(encMonCount - prev.length).fill(null)];
      return prev.slice(0, encMonCount);
    });
    setTimeout(() => encMonSlotsRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 50);
  }, [encMonCount]);

  // Auto-rebuild encounter prompt when selections or engagement change
  useEffect(() => {
    if (subjectType !== "encounter") return;
    const hasAny = encCharacters.some(Boolean) || encMonsters.some(Boolean) || encScene;
    if (hasAny) {
      setEncPromptText(buildEncounterPromptText(encCharacters, encMonsters, encScene, encEngagement));
    }
  }, [encCharacters, encMonsters, encScene, encEngagement, subjectType]);

  // Encounter mode: only allow models good at multi-character composition
  const ENCOUNTER_MODELS = ["imagen4", "ideogram-v2", "ideogram-v3"];
  const isEncounter = subjectType === "encounter";
  useEffect(() => {
    if (isEncounter && !ENCOUNTER_MODELS.includes(model)) {
      setModel("imagen4");
    }
  }, [isEncounter]);

  // Auto-populate multi-ref animate images from encounter slots when switching to a multi-ref model
  useEffect(() => {
    if (!MULTI_REF_MODELS[animModel]) return;
    if (subjectType !== "encounter") return;
    // Gather URLs from filled encounter slots
    const slotUrls: string[] = [];
    for (const ch of encCharacters) if (ch?.url) slotUrls.push(ch.url);
    for (const mn of encMonsters) if (mn?.url) slotUrls.push(mn.url);
    if (encScene?.url) slotUrls.push(encScene.url);
    if (slotUrls.length === 0) return;
    // Only auto-populate if animRefImages is currently empty (user hasn't manually configured)
    setAnimRefImages(prev => prev.length === 0 ? slotUrls.slice(0, MULTI_REF_MODELS[animModel].maxRefs) : prev);
  }, [animModel, subjectType, encCharacters, encMonsters, encScene]);

  // Auto-populate encounter video refs + prompt from encounter slots
  useEffect(() => {
    if (subjectType !== "encounter") return;
    const refs: { url: string; prompt: string; label: string }[] = [];
    encCharacters.forEach((ch, i) => {
      if (ch?.url) refs.push({ url: ch.url, prompt: ch.prompt || ch.label || `Character ${i + 1}`, label: ch.label || `Character ${i + 1}` });
    });
    encMonsters.forEach((mn, i) => {
      if (mn?.url) refs.push({ url: mn.url, prompt: mn.prompt || mn.label || `Monster ${i + 1}`, label: mn.label || `Monster ${i + 1}` });
    });
    if (encScene?.url) refs.push({ url: encScene.url, prompt: encScene.prompt || encScene.label || "Scene", label: encScene.label || "Scene" });
    setEncVideoRefs(refs);
  }, [subjectType, encCharacters, encMonsters, encScene]);

  // Pre-fill encounter video action prompt from engagement text
  useEffect(() => {
    if (subjectType === "encounter" && encEngagement) {
      setEncVideoPrompt(encEngagement);
    }
  }, [encEngagement, subjectType]);

  // Smart ref allocation: builds payload for encounter video generation
  function buildEncounterVideoPayload(
    refs: { url: string; prompt: string; label: string }[],
    modelId: string,
    chars: (HistoryItem | null)[],
    mons: (HistoryItem | null)[],
    scn: HistoryItem | null,
    engagement: string
  ) {
    const maxRefs = getEncVideoMaxRefs(modelId);
    const isMultiRef = maxRefs > 1;

    // Build smart prompt based on model type
    let promptText = buildEncounterVideoPrompt(chars, mons, scn, engagement, modelId);

    // Priority: characters → monsters → scene (already in that order from refs)
    const imageRefs = refs.slice(0, maxRefs);
    const overflow  = refs.slice(maxRefs);

    // For multi-ref overflow, append descriptions of refs that don't fit
    if (isMultiRef && overflow.length > 0) {
      const descs = overflow.map(r => r.prompt).join("; ");
      promptText += `\n[Also in scene: ${descs}]`;
    }

    if (maxRefs === 1) {
      return { image_url: imageRefs[0]?.url || refs[0]?.url, prompt: promptText, model: modelId, duration: encVideoDuration };
    }
    return {
      image_url: imageRefs[0]?.url || refs[0]?.url,
      image_urls: imageRefs.map(r => r.url),
      prompt: promptText,
      model: modelId,
      duration: encVideoDuration,
    };
  }

  async function startEncounterVideo() {
    if (animating || encVideoRefs.length === 0) return;
    setAnimating(true);
    setAnimVideoUrl(null);
    setAnimError(null);
    setAnimStatus("Submitting encounter video…");
    setAnimRequestId(null);

    const payload = buildEncounterVideoPayload(encVideoRefs, encVideoModel, encCharacters, encMonsters, encScene, encVideoPrompt);
    const isSora = encVideoModel === "sora";

    try {
      const res = await fetch("/api/playground/animate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        setAnimError(data.error || "Failed to start encounter video");
        setAnimating(false);
        return;
      }

      setAnimRequestId(data.request_id);
      setAnimStatus("IN_QUEUE");

      if (animPollRef.current) clearInterval(animPollRef.current);
      let resultRetries = 0;
      const MAX_RESULT_RETRIES = 5;

      const buildPollUrl = () => {
        if (data.provider === "openai") {
          return `/api/playground/animate?provider=openai&video_id=${encodeURIComponent(data.request_id)}&model=${encVideoModel}`;
        }
        return `/api/playground/animate?status_url=${encodeURIComponent(data.status_url)}&response_url=${encodeURIComponent(data.response_url)}&model=${encVideoModel}`;
      };

      animPollRef.current = setInterval(async () => {
        try {
          const poll = await fetch(buildPollUrl());
          const pollData = await poll.json();
          if (pollData.status === "COMPLETED") {
            if (pollData.video_url) {
              clearInterval(animPollRef.current!);
              animPollRef.current = null;
              setAnimVideoUrl(pollData.video_url);
              setAnimStatus("COMPLETED");
              setAnimating(false);
              trackCarbonGeneration(getCarbonEstimate(encVideoModel).grams, "video");
              // Auto-save encounter video to ledger
              fetch("/api/library/save", {
                method: "POST", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ url: pollData.video_url, type: "video", ...lastGenMeta.current,
                  video_model: encVideoModel, video_prompt: encVideoPrompt, duration: encVideoDuration,
                  source_image_urls: encVideoRefs.map(r => r.url) }),
              }).then(r => r.json()).then(d => {
                if (d.record?.id) setSavedUrls(prev => new Set(prev).add(pollData.video_url));
              }).catch(() => {});
            } else {
              resultRetries++;
              if (resultRetries >= MAX_RESULT_RETRIES) {
                clearInterval(animPollRef.current!);
                animPollRef.current = null;
                setAnimError("Video completed but result could not be fetched. Try a different model.");
                setAnimating(false);
              } else {
                setAnimStatus(`COMPLETED — fetching result (${resultRetries}/${MAX_RESULT_RETRIES})...`);
              }
            }
          } else if (pollData.status === "error") {
            clearInterval(animPollRef.current!);
            animPollRef.current = null;
            setAnimError(pollData.detail || "Encounter video failed");
            setAnimating(false);
          } else {
            const pos = pollData.queue_position ? ` · Queue #${pollData.queue_position}` : "";
            setAnimStatus(`${pollData.status}${pos}`);
          }
        } catch (e: any) { /* keep polling on transient errors */ }
      }, isSora ? 8000 : 4000);
    } catch (e: any) {
      setAnimError(e.message);
      setAnimating(false);
    }
  }

  function handleBuildPrompt() {
    setPrompt(buildPrompt({
      subjectType, shotType, character: selectedChar, gender, race, charClass, customInput,
      selectedArtists, selectedVibes, faceContext, hasFacePhoto: !!faceDataUrl,
      selectedGear, selectedWeapons, monsterPromptText, monsterSceneText, itemPromptText, itemSceneText, scenePromptText, sceneExtraText, encPromptText,
      heritage, heritageOverride, faceDescription,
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
          recraft_style:       recraftStyle,
          ideogram_style:      ideogramStyle,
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
        // Store metadata for library save
        const costNum = parseFloat((MODEL_INFO[model]?.cost || "0").replace(/[^0-9.]/g, "")) || null;
        lastGenMeta.current = {
          prompt: prompt.trim(), negative_prompt: negPrompt.trim(),
          model, width, height,
          steps:  steps || undefined,
          cfg:    cfg   || undefined,
          seed:   data.seed,
          artist_ids:   selectedArtists,
          vibe_ids:     selectedVibes,
          recraft_style: recraftStyle,
          face_swapped: data.face_swapped ?? false,
          approximate_cost: costNum,
        };
        setResult(entry);
        if (data.carbon?.grams) trackCarbonGeneration(data.carbon.grams, "image");
        const histLabel =
          subjectType === "portrait"   ? (selectedChar?.name || `${gender} ${race} ${charClass}`)
          : subjectType === "monster"  ? (selectedMonster?.name || "Custom Monster")
          : subjectType === "scene"    ? (selectedScene?.name || "Custom Scene")
          : subjectType === "weapon"   ? (selectedItem?.name || "Custom Item")
          : subjectType === "encounter" ? "Encounter"
          : "Freeform";
        setHistory(prev => [{
          url: entry.url, prompt: entry.prompt, model: entry.model, seed: entry.seed,
          negative_prompt: negPrompt.trim(), width, height,
          steps: steps || undefined, cfg: cfg || undefined,
          artist_ids: selectedArtists, vibe_ids: selectedVibes,
          recraft_style: recraftStyle, face_swapped: data.face_swapped ?? false,
          elapsed, approximate_cost: costNum,
          subject_type: subjectType, label: histLabel,
        }, ...prev].slice(0, 50));
        if (data.face_swap_warning) setWarning(data.face_swap_warning);
        // Auto-save to ledger
        fetch("/api/library/save", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: data.image_url, type: "image", ...lastGenMeta.current }),
        }).then(r => r.json()).then(d => {
          if (d.record?.id) setSavedUrls(prev => new Set(prev).add(data.image_url));
        }).catch(() => {});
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

  async function saveToLibrary(url: string, type: "image" | "video" = "image", videoMeta?: any) {
    if (saving) return;
    setSaving(true);
    try {
      const body = type === "image"
        ? { url, type, ...lastGenMeta.current }
        : { url, type, ...lastGenMeta.current, video_model: animModel, video_prompt: animPrompt, duration: animDuration, ...videoMeta };

      const res  = await fetch("/api/library/save", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
      });
      const data = await res.json();
      if (data.record?.id) {
        setSavedUrls(prev => new Set(prev).add(url));
        if (data.duplicate) setWarning("Already in your library — no duplicate created.");
      }
    } catch (e) { console.error("save error", e); }
    setSaving(false);
  }

  async function uploadAnimFile(file: File) {
    setAnimUploading(true);
    const form = new FormData();
    form.append("file", file);
    try {
      const res  = await fetch("/api/library/upload", { method: "POST", body: form });
      const data = await res.json();
      if (data.url) setAnimFileUrl(data.url);
    } catch (e) { console.error("upload error", e); }
    setAnimUploading(false);
  }

  async function startAnimation(imageUrl: string) {
    if (animating) return;
    setAnimating(true);
    setAnimVideoUrl(null);
    setAnimError(null);
    setAnimStatus("Submitting to queue…");
    setAnimRequestId(null);

    const isSora = animModel === "sora";
    const isMultiRef = !!MULTI_REF_MODELS[animModel];

    try {
      const payload: Record<string, any> = {
        image_url:  imageUrl,
        prompt:     animPrompt || "subtle breathing, chest gently rising and falling, warm light shifting across face, hair and fabric moving slightly",
        model:      animModel,
        duration:   animDuration,
      };

      // Multi-ref: pass image_urls array
      if (isMultiRef && animRefImages.length > 0) {
        payload.image_urls = animRefImages;
        if (!payload.image_urls.includes(imageUrl)) {
          payload.image_urls = [imageUrl, ...payload.image_urls];
        }
      }

      const res = await fetch("/api/playground/animate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        setAnimError(data.error || "Failed to start animation");
        setAnimating(false);
        return;
      }

      setAnimRequestId(data.request_id);
      setAnimStatus("IN_QUEUE");

      // Poll every 4s, max 5 result-fetch retries after COMPLETED
      if (animPollRef.current) clearInterval(animPollRef.current);
      let resultRetries = 0;
      const MAX_RESULT_RETRIES = 5;

      // Build poll URL based on provider
      const buildPollUrl = () => {
        if (data.provider === "openai") {
          return `/api/playground/animate?provider=openai&video_id=${encodeURIComponent(data.request_id)}&model=${animModel}`;
        }
        return `/api/playground/animate?status_url=${encodeURIComponent(data.status_url)}&response_url=${encodeURIComponent(data.response_url)}&model=${animModel}`;
      };

      animPollRef.current = setInterval(async () => {
        try {
          const poll = await fetch(buildPollUrl());
          const pollData = await poll.json();

          if (pollData.status === "COMPLETED") {
            if (pollData.video_url) {
              clearInterval(animPollRef.current!);
              animPollRef.current = null;
              setAnimVideoUrl(pollData.video_url);
              setAnimStatus("COMPLETED");
              setAnimating(false);
              trackCarbonGeneration(getCarbonEstimate(animModel).grams, "video");
              // Auto-save animation video to ledger
              fetch("/api/library/save", {
                method: "POST", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ url: pollData.video_url, type: "video", ...lastGenMeta.current,
                  video_model: animModel, video_prompt: animPrompt, duration: animDuration,
                  source_image_urls: [imageUrl, ...animRefImages.filter(u => u !== imageUrl)] }),
              }).then(r => r.json()).then(d => {
                if (d.record?.id) setSavedUrls(prev => new Set(prev).add(pollData.video_url));
              }).catch(() => {});
            } else {
              resultRetries++;
              if (resultRetries >= MAX_RESULT_RETRIES) {
                clearInterval(animPollRef.current!);
                animPollRef.current = null;
                setAnimError(isSora
                  ? "Sora video completed but result URL could not be fetched."
                  : "Video completed on fal.ai but result could not be fetched (known fal.ai routing issue with some Kling versions). Try Kling 2.6 Pro or WAN 2.2.");
                setAnimating(false);
              } else {
                console.warn(`[animate] COMPLETED but no video_url, retry ${resultRetries}/${MAX_RESULT_RETRIES}`, pollData.detail);
                setAnimStatus(`COMPLETED — fetching result (${resultRetries}/${MAX_RESULT_RETRIES})...`);
              }
            }
          } else if (pollData.status === "error") {
            clearInterval(animPollRef.current!);
            animPollRef.current = null;
            setAnimError(pollData.detail || "Animation failed");
            setAnimating(false);
          } else {
            const pos = pollData.queue_position ? ` · Queue #${pollData.queue_position}` : "";
            setAnimStatus(`${pollData.status}${pos}`);
          }
        } catch (e: any) {
          // keep polling on transient errors
        }
      }, isSora ? 8000 : 4000);  // Sora polls slower (longer generation time)
    } catch (e: any) {
      setAnimError(e.message);
      setAnimating(false);
    }
  }

  // ─── Battle Arena ──────────────────────────────────────────────────────────

  // Sync default model when battle mode changes
  useEffect(() => {
    const models = BATTLE_MODE_MODELS[battleMode];
    if (models.length > 0) setBattleModel(models[0].value);
  }, [battleMode]);

  async function uploadBattleFile(file: File, slot: "champion" | "challenger") {
    setBattleUploadingSlot(slot);
    const form = new FormData();
    form.append("file", file);
    try {
      const res  = await fetch("/api/library/upload", { method: "POST", body: form });
      const data = await res.json();
      if (data.url) {
        if (slot === "champion") setBattleChampionUrl(data.url);
        else setBattleChallengerUrl(data.url);
      }
    } catch (e) { console.error("battle upload error", e); }
    setBattleUploadingSlot(null);
  }

  function selectHistoryForBattle(historyItem: { url: string }, slot: "champion" | "challenger") {
    if (slot === "champion") setBattleChampionUrl(historyItem.url);
    else setBattleChallengerUrl(historyItem.url);
    setBattleSelectingSlot(null);
  }

  function removeFromHistory(index: number) {
    setHistory(prev => prev.filter((_, i) => i !== index));
    setSelectedIdxs(new Set());
  }

  async function downloadSelected() {
    const items = [...selectedIdxs].sort();
    for (let i = 0; i < items.length; i++) {
      const h = history[items[i]];
      if (!h) continue;
      const a = document.createElement("a");
      a.href = h.url;
      a.download = `forge_${h.seed || i}.png`;
      a.target = "_blank";
      a.rel = "noopener";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      if (i < items.length - 1) await new Promise(r => setTimeout(r, 300));
    }
    setSelectMode(false);
    setSelectedIdxs(new Set());
  }

  // ─── Load from Library ──────────────────────────────────────────────────────

  type LibRecord = {
    id: string; created_at: number; type: string; prompt: string; negative_prompt: string;
    model: string; artist_ids: string[]; vibe_ids: string[]; recraft_style: string;
    width: number; height: number; steps: number; cfg: number; seed: number;
    face_swapped: boolean; approximate_cost: number | null;
    file_path: string; file_size: number; original_url: string;
    starred: boolean; tags: string[]; notes: string;
  };

  function loadFromLibrary(records: LibRecord[]) {
    const newEntries = records.map(r => ({
      url: `/api/library/file/${r.file_path.split("/").pop()}`,
      prompt: r.prompt || "",
      model: r.model || "",
      seed: r.seed || 0,
      negative_prompt: r.negative_prompt || undefined,
      width: r.width || undefined,
      height: r.height || undefined,
      steps: r.steps || undefined,
      cfg: r.cfg || undefined,
      artist_ids: r.artist_ids?.length ? r.artist_ids : undefined,
      vibe_ids: r.vibe_ids?.length ? r.vibe_ids : undefined,
      recraft_style: r.recraft_style || undefined,
      face_swapped: r.face_swapped || undefined,
      approximate_cost: r.approximate_cost ?? undefined,
    }));

    // Prepend, skip duplicates by URL
    setHistory(prev => {
      const existing = new Set(prev.map(h => h.url));
      const fresh = newEntries.filter(e => !existing.has(e.url));
      return [...fresh, ...prev];
    });

    // Set first loaded image as current result
    if (newEntries.length > 0) {
      const first = newEntries[0];
      const r = records[0];
      setResult({ url: first.url, seed: first.seed, model: first.model, prompt: first.prompt, elapsed: 0, faceSwapped: r.face_swapped });
      setPrompt(first.prompt);
      setModel(first.model);
      lastGenMeta.current = {
        prompt: first.prompt, negative_prompt: first.negative_prompt || "",
        model: first.model, width: first.width || width, height: first.height || height,
        steps: first.steps, cfg: first.cfg, seed: first.seed,
        artist_ids: first.artist_ids || [], vibe_ids: first.vibe_ids || [],
        recraft_style: first.recraft_style || "", face_swapped: first.face_swapped || false,
        approximate_cost: first.approximate_cost ?? null,
      };
    }

    // Mark all as saved
    setSavedUrls(prev => {
      const next = new Set(prev);
      for (const e of newEntries) next.add(e.url);
      return next;
    });

    setShowLibModal(false);
  }

  async function startBattle() {
    if (battling || !battleChampionUrl || !battleChallengerUrl) return;
    setBattling(true);
    setBattleVideoUrl(null);
    setBattleError(null);
    setBattleCompositeUrl(null);
    setBattleStatus("Submitting to queue…");

    try {
      const res = await fetch("/api/playground/battle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          champion_url:        battleChampionUrl,
          challenger_url:      battleChallengerUrl,
          prompt:              battlePrompt || "epic combat, dramatic clash, cinematic action",
          mode:                battleMode,
          model:               battleModel,
          duration:            battleDuration,
          aspect_ratio:        "16:9",
          composite_anim_model: battleAnimModel,
        }),
      });
      const data = await res.json();

      if (!res.ok || data.error) {
        setBattleError(data.error || "Failed to start battle");
        setBattling(false);
        return;
      }

      if (data.composite_url) setBattleCompositeUrl(data.composite_url);
      setBattleStatus("IN_QUEUE");

      // Poll every 4s
      if (battlePollRef.current) clearInterval(battlePollRef.current);
      battlePollRef.current = setInterval(async () => {
        try {
          const poll = await fetch(
            `/api/playground/battle?status_url=${encodeURIComponent(data.status_url)}&response_url=${encodeURIComponent(data.response_url)}`
          );
          const pollData = await poll.json();

          if (pollData.status === "COMPLETED") {
            clearInterval(battlePollRef.current!);
            battlePollRef.current = null;
            if (pollData.video_url) {
              setBattleVideoUrl(pollData.video_url);
              setBattleStatus("COMPLETED");
            } else {
              console.error("[battle] COMPLETED but no video_url. debug keys:", pollData.debug, "raw:", pollData.raw_snippet);
              setBattleError(`Video completed but URL missing. Keys: [${(pollData.debug || []).join(", ")}]${pollData.raw_snippet ? " — " + pollData.raw_snippet : ""}`);
            }
            setBattling(false);
          } else if (pollData.status === "error") {
            clearInterval(battlePollRef.current!);
            battlePollRef.current = null;
            setBattleError(pollData.detail || "Battle generation failed");
            setBattling(false);
          } else {
            const pos = pollData.queue_position ? ` · Queue #${pollData.queue_position}` : "";
            setBattleStatus(`${pollData.status}${pos}`);
          }
        } catch (e: any) {
          // keep polling on transient errors
        }
      }, 4000);
    } catch (e: any) {
      setBattleError(e.message);
      setBattling(false);
    }
  }

  return (
    <>
      <style>{CSS}</style>
      <main className="pg">
        <div className="pg-container">

          <header className="pg-header">
            <span className="pg-header-rune">⚗️</span>
            <div>
              <h1>Image Forge</h1>
              <p>Smart prompt builder · 9 models · Face Resemblance · Animate — images are ephemeral, never stored</p>
            </div>
            <a href="/library" className="pg-lib-link">📚 Library</a>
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

              {/* ② Heritage — portrait/character only */}
              {(subjectType === "portrait" || subjectType === "character") && (
                <div className="pg-card">
                  <div className="pg-card-label">② Heritage</div>
                  <div className="pg-section-sublabel">
                    Skin tone &amp; features — leave unspecified to let the model decide
                  </div>
                  <div className="pg-heritage-grid">
                    {HERITAGE_OPTIONS.map(h => (
                      <button
                        key={h.id}
                        className={`pg-heritage-btn ${heritage === h.id ? "active" : ""}`}
                        onClick={() => setHeritage(h.id)}
                        title={h.description}
                      >
                        <span className="pg-heritage-emoji">{h.emoji}</span>
                        <span className="pg-heritage-label">{h.label}</span>
                      </button>
                    ))}
                  </div>
                  <div style={{ marginTop: "6px" }}>
                    <input
                      type="text"
                      className="pg-input"
                      placeholder="Override or add detail... (e.g. 'half-elven East Asian features')"
                      value={heritageOverride}
                      onChange={e => setHeritageOverride(e.target.value)}
                      style={{ fontSize: "11px", padding: "5px 8px" }}
                    />
                  </div>
                </div>
              )}

              {/* ③ Shot / Framing — only for portrait */}
              {subjectType === "portrait" && (
                <div className="pg-card">
                  <div className="pg-card-label">③ Shot / Framing</div>
                  <div className="pg-shot-grid">
                    {[
                      { id: "three-quarter",  icon: "🎭", label: "¾ View"         },
                      { id: "bust",           icon: "🪪", label: "Bust"            },
                      { id: "closeup-face",   icon: "👁", label: "Close-up"       },
                      { id: "full-length",    icon: "🧍", label: "Full Length"     },
                      { id: "seated-throne",  icon: "👑", label: "Seated / Regal"  },
                      { id: "low-angle",      icon: "⬆️", label: "Low Angle"       },
                      { id: "action",         icon: "⚔️", label: "Action"          },
                      { id: "over-shoulder",  icon: "🌅", label: "Over Shoulder"   },
                      { id: "vs-monster",     icon: "🐉", label: "Vs Monster"      },
                      { id: "group",          icon: "👥", label: "Group Shot"      },
                    ].map(s => (
                      <button key={s.id}
                        className={`pg-shot-btn ${shotType === s.id ? "active" : ""}`}
                        onClick={() => setShotType(s.id)}>
                        <span>{s.icon}</span>
                        <span>{s.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* ④ Vibe / Tone — portrait only */}
              {subjectType === "portrait" && (
                <div className="pg-card">
                  <div className="pg-card-label">④ Vibe / Tone <span className="pg-dim">— prepended to prompt</span></div>
                  <VibeDropdown selected={selectedVibes} onChange={setSelectedVibes} />
                </div>
              )}

              {/* Monster Selector */}
              {subjectType === "monster" && (() => {
                const cat = MONSTER_CATEGORIES[monsterCatIdx];
                const monstersInCat = MONSTERS_BY_TYPE[cat.type] || [];
                return (
                  <>
                    <div className="pg-card">
                      <div className="pg-card-label">② Monster <span className="pg-dim">— choose creature</span></div>
                      {/* Category navigator */}
                      <div className="pg-monster-nav">
                        <button className="pg-monster-arrow" onClick={() => setMonsterCatIdx(i => (i - 1 + MONSTER_CATEGORIES.length) % MONSTER_CATEGORIES.length)}>‹</button>
                        <div className="pg-monster-cat-display">
                          <span className="pg-monster-cat-icon">{cat.icon}</span>
                          <span className="pg-monster-cat-name">{cat.label}</span>
                          <span className="pg-monster-cat-count">({monstersInCat.length})</span>
                        </div>
                        <button className="pg-monster-arrow" onClick={() => setMonsterCatIdx(i => (i + 1) % MONSTER_CATEGORIES.length)}>›</button>
                      </div>
                      {/* Dot indicators */}
                      <div className="pg-monster-dots">
                        {MONSTER_CATEGORIES.map((c, i) => (
                          <button key={c.type}
                            className={`pg-monster-dot ${i === monsterCatIdx ? "active" : ""}`}
                            onClick={() => setMonsterCatIdx(i)}
                            title={c.label} />
                        ))}
                      </div>
                      {/* Monster pills */}
                      <div className="pg-monster-pills">
                        {monstersInCat.map(m => (
                          <button key={m.name}
                            className={`pg-monster-pill ${selectedMonster?.name === m.name ? "active" : ""}`}
                            onClick={() => handleSelectMonster(m)}>
                            <span className="pg-monster-pill-name">{m.name}</span>
                            <span className="pg-monster-pill-cr">CR {m.cr}</span>
                          </button>
                        ))}
                      </div>
                      {/* Info strip */}
                      {selectedMonster && (
                        <div className="pg-monster-info">
                          <div className="pg-monster-info-header">
                            <span className="pg-monster-info-name">{selectedMonster.name}</span>
                            <span className="pg-monster-info-stats">{selectedMonster.size} {selectedMonster.type} · CR {selectedMonster.cr} · AC {selectedMonster.ac} · HP {selectedMonster.hp}</span>
                          </div>
                          <div className="pg-monster-info-desc">{selectedMonster.description}</div>
                        </div>
                      )}
                    </div>

                    {/* Monster Visual + Scene */}
                    {selectedMonster && (
                      <div className="pg-card">
                        <div className="pg-card-label">② Monster Visual <span className="pg-dim">— pre-filled, editable</span></div>
                        <textarea className="pg-ta pg-monster-visual-ta" value={monsterPromptText}
                          onChange={e => setMonsterPromptText(e.target.value)} rows={4}
                          placeholder="Monster visual description…" />
                        <div className="pg-card-label" style={{ marginTop: 12 }}>② Scene / Composition <span className="pg-dim">— pose, background, camera angle</span></div>
                        <textarea className="pg-ta" value={monsterSceneText}
                          onChange={e => setMonsterSceneText(e.target.value)} rows={2}
                          placeholder="lurking in a flooded dungeon, viewed from below, dramatic torchlight…" />
                      </div>
                    )}
                  </>
                );
              })()}

              {/* ④ Character (portrait/weapon) */}
              {(subjectType === "portrait" || subjectType === "weapon") && (
                <div className="pg-card">
                  <div className="pg-card-label">④ Character <span className="pg-dim">— optional</span></div>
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

              {/* Class Gear (portrait only) */}
              {subjectType === "portrait" && (
                <div className="pg-card">
                  <div className="pg-card-label">
                    Gear <span className="pg-dim">— {(selectedChar?.class ?? charClass).toLowerCase()} equipment</span>
                    {selectedGear.length > 0 && <span className="pg-weapon-count">{selectedGear.length}</span>}
                    {selectedGear.length > 0 && (
                      <button className="pg-clear-artists" onClick={() => setSelectedGear([])}>✕ clear</button>
                    )}
                  </div>
                  <div className="pg-weapon-grid">
                    {(CLASS_GEAR[selectedChar?.class ?? charClass] || CLASS_GEAR["Fighter"]).map(cat => (
                      <div key={cat.category} className="pg-weapon-cat">
                        <div className="pg-weapon-cat-label">{cat.category}</div>
                        <div className="pg-weapon-pills">
                          {cat.items.map(item => (
                            <button key={item.label}
                              className={`pg-weapon-pill ${selectedGear.includes(item.label) ? "active" : ""}`}
                              onClick={() => setSelectedGear(prev => prev.includes(item.label) ? prev.filter(x => x !== item.label) : [...prev, item.label])}
                              title={item.prompt}>
                              {item.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Magic Item Selector (weapon subject type) */}
              {subjectType === "weapon" && (() => {
                const icat = ITEM_CATEGORIES[itemCatIdx];
                const itemsInCat = ITEMS_BY_CATEGORY[icat.type] || [];
                return (
                  <>
                    <div className="pg-card">
                      <div className="pg-card-label">② Magic Item <span className="pg-dim">— choose item</span></div>
                      {/* Category navigator */}
                      <div className="pg-item-nav">
                        <button className="pg-item-arrow" onClick={() => setItemCatIdx(i => (i - 1 + ITEM_CATEGORIES.length) % ITEM_CATEGORIES.length)}>‹</button>
                        <div className="pg-item-cat-display">
                          <span className="pg-item-cat-icon">{icat.icon}</span>
                          <span className="pg-item-cat-name">{icat.label}</span>
                          <span className="pg-item-cat-count">({itemsInCat.length})</span>
                        </div>
                        <button className="pg-item-arrow" onClick={() => setItemCatIdx(i => (i + 1) % ITEM_CATEGORIES.length)}>›</button>
                      </div>
                      {/* Dot indicators */}
                      <div className="pg-item-dots">
                        {ITEM_CATEGORIES.map((c, i) => (
                          <button key={c.type}
                            className={`pg-item-dot ${i === itemCatIdx ? "active" : ""}`}
                            onClick={() => setItemCatIdx(i)}
                            title={c.label} />
                        ))}
                      </div>
                      {/* Item pills */}
                      <div className="pg-item-pills">
                        {itemsInCat.map(item => (
                          <button key={item.name}
                            className={`pg-item-pill ${selectedItem?.name === item.name ? "active" : ""}`}
                            onClick={() => handleSelectItem(item)}>
                            <span className="pg-item-pill-name">{item.name}</span>
                            <span className={`pg-item-pill-rarity rarity-${item.rarity}`}>{RARITY_LABELS[item.rarity]}</span>
                          </button>
                        ))}
                      </div>
                      {/* Info strip */}
                      {selectedItem && (
                        <div className="pg-item-info">
                          <div className="pg-item-info-header">
                            <span className="pg-item-info-name">{selectedItem.name}</span>
                            <span className="pg-item-info-stats">{selectedItem.category} · {RARITY_LABELS[selectedItem.rarity]}</span>
                          </div>
                          <div className="pg-item-info-desc">{selectedItem.description}</div>
                        </div>
                      )}
                    </div>

                    {/* Item Visual + Scene */}
                    {selectedItem && (
                      <div className="pg-card">
                        <div className="pg-card-label">② Item Visual <span className="pg-dim">— pre-filled, editable</span></div>
                        <textarea className="pg-ta pg-item-visual-ta" value={itemPromptText}
                          onChange={e => setItemPromptText(e.target.value)} rows={4}
                          placeholder="Item visual description…" />
                        <div className="pg-card-label" style={{ marginTop: 12 }}>② Scene / Presentation <span className="pg-dim">— surface, lighting, setting</span></div>
                        <textarea className="pg-ta" value={itemSceneText}
                          onChange={e => setItemSceneText(e.target.value)} rows={2}
                          placeholder="resting on a velvet cloth in a treasure vault, dramatic torchlight…" />
                      </div>
                    )}
                  </>
                );
              })()}

              {/* Scene Selector */}
              {subjectType === "scene" && (() => {
                const scat = SCENE_CATEGORIES[sceneCatIdx];
                const scenesInCat = SCENES_BY_CATEGORY[scat.type] || [];
                return (
                  <>
                    <div className="pg-card">
                      <div className="pg-card-label">② Scene <span className="pg-dim">— choose location</span></div>
                      {/* Category navigator */}
                      <div className="pg-scene-nav">
                        <button className="pg-scene-arrow" onClick={() => setSceneCatIdx(i => (i - 1 + SCENE_CATEGORIES.length) % SCENE_CATEGORIES.length)}>‹</button>
                        <div className="pg-scene-cat-display">
                          <span className="pg-scene-cat-icon">{scat.icon}</span>
                          <span className="pg-scene-cat-name">{scat.label}</span>
                          <span className="pg-scene-cat-count">({scenesInCat.length})</span>
                        </div>
                        <button className="pg-scene-arrow" onClick={() => setSceneCatIdx(i => (i + 1) % SCENE_CATEGORIES.length)}>›</button>
                      </div>
                      {/* Dot indicators */}
                      <div className="pg-scene-dots">
                        {SCENE_CATEGORIES.map((c, i) => (
                          <button key={c.type}
                            className={`pg-scene-dot ${i === sceneCatIdx ? "active" : ""}`}
                            onClick={() => setSceneCatIdx(i)}
                            title={c.label} />
                        ))}
                      </div>
                      {/* Scene pills */}
                      <div className="pg-scene-pills">
                        {scenesInCat.map(s => (
                          <button key={s.name}
                            className={`pg-scene-pill ${selectedScene?.name === s.name ? "active" : ""}`}
                            onClick={() => handleSelectScene(s)}>
                            <span className="pg-scene-pill-name">{s.name}</span>
                            <span className="pg-scene-pill-mood">{s.mood}</span>
                          </button>
                        ))}
                      </div>
                      {/* Info strip */}
                      {selectedScene && (
                        <div className="pg-scene-info">
                          <div className="pg-scene-info-header">
                            <span className="pg-scene-info-name">{selectedScene.name}</span>
                            <span className="pg-scene-info-stats">{selectedScene.category} · {selectedScene.mood}</span>
                          </div>
                          <div className="pg-scene-info-desc">{selectedScene.description}</div>
                        </div>
                      )}
                    </div>

                    {/* Scene Visual + Extras */}
                    {selectedScene && (
                      <div className="pg-card">
                        <div className="pg-card-label">② Scene Visual <span className="pg-dim">— pre-filled, editable</span></div>
                        <textarea className="pg-ta pg-scene-visual-ta" value={scenePromptText}
                          onChange={e => setScenePromptText(e.target.value)} rows={4}
                          placeholder="Scene visual description…" />
                        <div className="pg-card-label" style={{ marginTop: 12 }}>② Scene Extras <span className="pg-dim">— characters present, time of day, weather</span></div>
                        <textarea className="pg-ta" value={sceneExtraText}
                          onChange={e => setSceneExtraText(e.target.value)} rows={2}
                          placeholder="three adventurers at a corner table, rain outside, evening, warm candlelight…" />
                      </div>
                    )}
                  </>
                );
              })()}

              {/* Encounter Builder */}
              {subjectType === "encounter" && (() => {
                const charItems  = history.filter(h => h.subject_type === "portrait");
                const monItems   = history.filter(h => h.subject_type === "monster");
                const scnItems   = history.filter(h => h.subject_type === "scene");
                const untagged   = history.filter(h => !h.subject_type);
                const pickerType = encPickerSlot?.type;
                const taggedForPicker = pickerType === "character" ? charItems : pickerType === "monster" ? monItems : pickerType === "scene" ? scnItems : [];
                const firstChar = encCharacters.find(Boolean);
                return (
                  <>
                    <div ref={encBuilderRef} className="pg-card pg-enc-card">
                      <div className="pg-card-label">② Encounter <span className="pg-dim">— pick from history, library, or upload</span></div>

                      {/* ── Characters row ── */}
                      <div className="pg-enc-row-header">
                        <span className="pg-enc-row-title">Characters</span>
                        <div className="pg-enc-count-ctl">
                          <button className="pg-enc-count-btn" disabled={encCharCount <= 1} onClick={() => setEncCharCount(c => Math.max(1, c - 1))}>−</button>
                          <span className="pg-enc-count-val">{encCharCount}</span>
                          <button className="pg-enc-count-btn" disabled={encCharCount >= 4} onClick={() => setEncCharCount(c => Math.min(4, c + 1))}>+</button>
                        </div>
                      </div>
                      <div ref={encCharSlotsRef} className="pg-enc-slots" style={{ gridTemplateColumns: `repeat(${encCharCount}, 1fr)` }}>
                        {encCharacters.map((ch, i) => (
                          <div key={`char-${i}`} className={`pg-enc-slot ${encPickerSlot?.type === "character" && encPickerSlot.index === i ? "picking" : ""}`}>
                            {ch ? (
                              <div className="pg-enc-slot-filled" onClick={() => setEncPickerSlot(encPickerSlot?.type === "character" && encPickerSlot.index === i ? null : { type: "character", index: i })}>
                                <img src={ch.url} alt="" className="pg-enc-thumb" />
                                <span className="pg-enc-slot-name">{ch.label || `Character ${i + 1}`}</span>
                                <button className="pg-enc-slot-x" onClick={e => { e.stopPropagation(); setEncCharacters(prev => { const next = [...prev]; next[i] = null; return next; }); }}>✕</button>
                              </div>
                            ) : (
                              <button className="pg-enc-slot-empty" onClick={() => setEncPickerSlot(encPickerSlot?.type === "character" && encPickerSlot.index === i ? null : { type: "character", index: i })}>
                                <span className="pg-enc-slot-icon">🧑‍🎨</span>
                                <span>Pick portrait</span>
                              </button>
                            )}
                          </div>
                        ))}
                      </div>

                      {/* ── Monsters row ── */}
                      <div className="pg-enc-row-header">
                        <span className="pg-enc-row-title">Monsters</span>
                        <div className="pg-enc-count-ctl">
                          <button className="pg-enc-count-btn" disabled={encMonCount <= 1} onClick={() => setEncMonCount(c => Math.max(1, c - 1))}>−</button>
                          <span className="pg-enc-count-val">{encMonCount}</span>
                          <button className="pg-enc-count-btn" disabled={encMonCount >= 4} onClick={() => setEncMonCount(c => Math.min(4, c + 1))}>+</button>
                        </div>
                      </div>
                      <div ref={encMonSlotsRef} className="pg-enc-slots" style={{ gridTemplateColumns: `repeat(${Math.min(encMonCount, 4)}, 1fr)` }}>
                        {encMonsters.map((mn, i) => (
                          <div key={`mon-${i}`} className={`pg-enc-slot ${encPickerSlot?.type === "monster" && encPickerSlot.index === i ? "picking" : ""}`}>
                            {mn ? (
                              <div className="pg-enc-slot-filled" onClick={() => setEncPickerSlot(encPickerSlot?.type === "monster" && encPickerSlot.index === i ? null : { type: "monster", index: i })}>
                                <img src={mn.url} alt="" className="pg-enc-thumb" />
                                <span className="pg-enc-slot-name">{mn.label || `Monster ${i + 1}`}</span>
                                <button className="pg-enc-slot-x" onClick={e => { e.stopPropagation(); setEncMonsters(prev => { const next = [...prev]; next[i] = null; return next; }); }}>✕</button>
                              </div>
                            ) : (
                              <button className="pg-enc-slot-empty" onClick={() => setEncPickerSlot(encPickerSlot?.type === "monster" && encPickerSlot.index === i ? null : { type: "monster", index: i })}>
                                <span className="pg-enc-slot-icon">🐉</span>
                                <span>Pick monster</span>
                              </button>
                            )}
                          </div>
                        ))}
                      </div>

                      {/* ── Scene row (always 1) ── */}
                      <div className="pg-enc-row-header">
                        <span className="pg-enc-row-title">Scene</span>
                      </div>
                      <div className="pg-enc-slots" style={{ gridTemplateColumns: "1fr" }}>
                        <div className={`pg-enc-slot ${encPickerSlot?.type === "scene" ? "picking" : ""}`}>
                          {encScene ? (
                            <div className="pg-enc-slot-filled pg-enc-slot-wide" onClick={() => setEncPickerSlot(encPickerSlot?.type === "scene" ? null : { type: "scene", index: 0 })}>
                              <img src={encScene.url} alt="" className="pg-enc-thumb pg-enc-thumb-wide" />
                              <span className="pg-enc-slot-name">{encScene.label || "Scene"}</span>
                              <button className="pg-enc-slot-x" onClick={e => { e.stopPropagation(); setEncScene(null); }}>✕</button>
                            </div>
                          ) : (
                            <button className="pg-enc-slot-empty pg-enc-slot-empty-wide" onClick={() => setEncPickerSlot(encPickerSlot?.type === "scene" ? null : { type: "scene", index: 0 })}>
                              <span className="pg-enc-slot-icon">🏰</span>
                              <span>Pick scene</span>
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Tabbed picker strip: Session / Library / Upload */}
                      {encPickerSlot && (
                        <div className="pg-enc-picker">
                          <div className="pg-enc-picker-header">
                            <div className="pg-enc-picker-label">
                              Select {encPickerSlot.type}{encPickerSlot.type !== "scene" ? ` ${encPickerSlot.index + 1}` : ""}:
                            </div>
                            <div className="pg-enc-picker-tabs">
                              <button className={`pg-enc-tab ${encPickerTab === "session" ? "active" : ""}`}
                                onClick={() => setEncPickerTab("session")}>Session</button>
                              <button className={`pg-enc-tab ${encPickerTab === "library" ? "active" : ""}`}
                                onClick={() => { setEncPickerTab("library"); if (libItems.length === 0) fetchLibraryForPicker(encPickerSlot.type); }}>Library</button>
                              <button className="pg-enc-tab pg-enc-tab-upload"
                                onClick={() => encUploadRef.current?.click()}>Upload</button>
                            </div>
                          </div>
                          <input
                            ref={encUploadRef}
                            type="file"
                            accept="image/*"
                            style={{ display: "none" }}
                            onChange={e => { const f = e.target.files?.[0]; if (f) uploadForEncSlot(f); }}
                          />

                          {encPickerTab === "session" && (
                            <div className="pg-enc-picker-grid">
                              {taggedForPicker.map((h, i) => (
                                <button key={`tagged-${i}`} className="pg-enc-picker-thumb tagged" onClick={() => handleEncounterPick(h)} title={h.label || h.prompt.slice(0, 80)}>
                                  <img src={h.url} alt="" />
                                  {h.label && <span className="pg-enc-picker-tag">{h.label}</span>}
                                </button>
                              ))}
                              {untagged.length > 0 && (
                                <>
                                  {taggedForPicker.length > 0 && <div className="pg-enc-picker-divider">older</div>}
                                  {untagged.map((h, i) => (
                                    <button key={`untagged-${i}`} className="pg-enc-picker-thumb" onClick={() => handleEncounterPick(h)} title={h.prompt.slice(0, 80)}>
                                      <img src={h.url} alt="" />
                                    </button>
                                  ))}
                                </>
                              )}
                              {history.length === 0 && (
                                <div className="pg-enc-picker-empty">No images in session history. Generate some first!</div>
                              )}
                            </div>
                          )}

                          {encPickerTab === "library" && (
                            <div className="pg-enc-picker-grid">
                              {libLoading && <div className="pg-enc-picker-empty">Loading library…</div>}
                              {!libLoading && libItems.length === 0 && (
                                <div className="pg-enc-picker-empty">No saved images in library. Save some from generation history first!</div>
                              )}
                              {libItems.map((h, i) => (
                                <button key={`lib-${i}`} className="pg-enc-picker-thumb" onClick={() => handleEncounterPick(h)} title={h.label || h.prompt.slice(0, 80)}>
                                  <img src={h.url} alt="" />
                                  {h.label && <span className="pg-enc-picker-tag">{h.label}</span>}
                                </button>
                              ))}
                            </div>
                          )}

                          <button className="pg-enc-picker-cancel" onClick={() => { setEncPickerSlot(null); setEncPickerTab("session"); }}>Cancel</button>
                        </div>
                      )}
                    </div>

                    {/* Engagement + Encounter Prompt */}
                    <div className="pg-card pg-enc-card">
                      <div className="pg-card-label">② Engagement <span className="pg-dim">— what's happening?</span></div>
                      <textarea className="pg-ta pg-enc-engagement-ta" value={encEngagement}
                        onChange={e => setEncEngagement(e.target.value)} rows={2}
                        placeholder="battles, ambushes, negotiates with, flees from, sneaks past…" />

                      {(encCharacters.some(Boolean) || encMonsters.some(Boolean) || encScene) && (
                        <>
                          <div className="pg-card-label" style={{ marginTop: 12 }}>② Encounter Prompt <span className="pg-dim">— auto-filled, editable</span></div>
                          <textarea className="pg-ta pg-enc-prompt-ta" value={encPromptText}
                            onChange={e => setEncPromptText(e.target.value)} rows={5}
                            placeholder="Encounter visual description…" />
                        </>
                      )}
                    </div>

                    {firstChar?.artist_ids && firstChar.artist_ids.length > 0 && (
                      <div className="pg-enc-artist-note">
                        Art style inherited from {firstChar.label || "character"}: {firstChar.artist_ids.map(id => ALL_ARTISTS.find(a => a.id === id)?.name).filter(Boolean).join(", ")}
                      </div>
                    )}
                  </>
                );
              })()}

              {/* Custom description */}
              <div className="pg-card">
                <div className="pg-card-label">
                  {subjectType === "portrait" ? "⑤ Appearance / Extras" :
                   subjectType === "monster"  ? (selectedMonster ? "③ Extras / Overrides" : "② Monster Description") :
                   subjectType === "weapon"   ? (selectedItem ? "③ Extras / Overrides" : "② Item Description") :
                   subjectType === "scene"    ? (selectedScene ? "③ Extras / Overrides" : "② Scene Description") :
                   subjectType === "encounter" ? (encPromptText ? "③ Extras / Overrides" : "② Description") : "② Freeform Prompt"}
                </div>
                <textarea className="pg-ta" value={customInput} onChange={e => setCustomInput(e.target.value)} rows={3}
                  placeholder={
                    subjectType === "portrait" ? "Scarred face, silver hair, emerald eyes, tattered chain mail…" :
                    subjectType === "monster" && selectedMonster ? "Additional details, style overrides, extra keywords…" :
                    subjectType === "monster"  ? "A writhing aboleth from black water, tentacles dripping slime…" :
                    subjectType === "weapon" && selectedItem ? "Additional details, style overrides, extra keywords…" :
                    subjectType === "weapon"   ? "Rune-etched blade, wrapped in dragon leather, glowing blue runes…" :
                    subjectType === "scene" && selectedScene ? "Additional details, style overrides, extra keywords…" :
                    subjectType === "scene"    ? "Torchlit dungeon corridor, portcullis ahead, shadows beyond…" :
                    subjectType === "encounter" && encPromptText ? "Additional details, style overrides, extra keywords…" :
                    subjectType === "encounter" ? "Epic battle between a warrior and a dragon in a crumbling temple…" :
                    "Describe exactly what you want to generate…"
                  }
                />
              </div>

              {/* ⑥ Artist Style */}
              <div className="pg-card">
                <div className="pg-card-label">
                  {subjectType === "portrait" ? "⑥"
                    : (subjectType === "monster" && selectedMonster) || (subjectType === "weapon" && selectedItem) || (subjectType === "scene" && selectedScene) || (subjectType === "encounter" && encPromptText) ? "④"
                    : "③"} Artist Style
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
                <div className="pg-card-label">Model
                  {mi.note && <span className="pg-model-note">{mi.note}</span>}
                  {isEncounter && <span className="pg-model-note" style={{ color: "#f0883e" }}> — encounter-capable models only</span>}
                </div>
                <select className="pg-sel" value={model} onChange={e => setModel(e.target.value)}>
                  {isEncounter
                    ? ENCOUNTER_MODELS.map(k => <option key={k} value={k}>{MODEL_INFO[k].label} — {MODEL_INFO[k].cost}/image{MODEL_INFO[k].note ? ` · ${MODEL_INFO[k].note}` : ""}</option>)
                    : Object.entries(MODEL_INFO).map(([k, v]) => <option key={k} value={k}>{v.label} — {v.cost}/image{v.note ? ` · ${v.note}` : ""}</option>)
                  }
                </select>
                {model === "recraft-v3" && (
                  <div style={{ marginTop: 8 }}>
                    <div className="pg-fl" style={{ marginBottom: 4 }}>Recraft Style</div>
                    <select className="pg-sel" value={recraftStyle} onChange={e => setRecraftStyle(e.target.value)}>
                      {RECRAFT_STYLES.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
                    </select>
                  </div>
                )}
                {(model === "ideogram-v2" || model === "ideogram-v3") && (
                  <div style={{ marginTop: 8 }}>
                    <div className="pg-fl" style={{ marginBottom: 4 }}>Ideogram Style</div>
                    <select className="pg-sel" value={ideogramStyle} onChange={e => setIdeogramStyle(e.target.value)}>
                      {IDEOGRAM_STYLES.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
                    </select>
                  </div>
                )}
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

              {/* Face Resemblance — replaces direct face upload */}
              {(subjectType === "portrait" || subjectType === "character") && (
                <div className="pg-card">
                  <div className="pg-card-label">
                    🎭 Face Resemblance
                    <span className="pg-dim"> — optional</span>
                    {faceDescriptionActive && (
                      <span className="face-active-badge">ACTIVE</span>
                    )}
                  </div>
                  <div className="pg-section-sublabel">
                    Upload a photo — we generate a text description, discard the photo,
                    then use the description to shape the portrait. Photo never stored.
                  </div>
                  <FaceDescribe
                    onDescription={(desc) => {
                      setFaceDescription(desc);
                      setFaceDescriptionActive(true);
                    }}
                    onClear={() => {
                      setFaceDescription("");
                      setFaceDescriptionActive(false);
                    }}
                    accentColor="#c9a84c"
                  />
                </div>
              )}

              {/* Generate */}
              <button className="pg-gen" onClick={generate} disabled={generating || !prompt.trim()}>
                {generating ? <><span className="spin">◌</span> {genLabel}</> : <>⚡ Generate</>}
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
                        <button className={`pg-btn ${savedUrls.has(result.url) ? "pg-btn-saved" : "pg-btn-save"}`}
                          onClick={() => saveToLibrary(result.url)} disabled={saving || savedUrls.has(result.url)}>
                          {saving ? "Saving…" : savedUrls.has(result.url) ? "✓ Saved" : "📚 Save to Library"}
                        </button>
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
                  <div className="pg-history-header">
                    <div className="pg-history-label">Session History <span className="pg-dim">— {history.length} image{history.length !== 1 ? "s" : ""}</span></div>
                    <div className="pg-history-actions">
                      {selectMode && selectedIdxs.size > 0 && (
                        <button className="pg-btn pg-btn-save pg-btn-sm" onClick={downloadSelected}>
                          Download {selectedIdxs.size}
                        </button>
                      )}
                      <button className="pg-btn pg-btn-sm" onClick={() => setShowLibModal(true)}>Load from Library</button>
                      <button className="pg-btn pg-btn-sm" onClick={() => { setSelectMode(s => !s); setSelectedIdxs(new Set()); }}>
                        {selectMode ? "Cancel" : "Select"}
                      </button>
                      <button className="pg-btn pg-btn-sm pg-btn-clear" onClick={() => { setHistory([]); setResult(null); setSelectMode(false); setSelectedIdxs(new Set()); try { localStorage.removeItem("forge_history"); localStorage.removeItem("forge_result"); } catch {} }}>Clear</button>
                    </div>
                  </div>
                  <div className="pg-history-thumbs">
                    {history.map((h, i) => (
                      <div key={i} className="pg-thumb-wrap">
                        <button className={`pg-thumb ${result?.url === h.url && !selectMode ? "active" : ""} ${selectMode && selectedIdxs.has(i) ? "selected" : ""}`}
                          onClick={() => {
                            if (selectMode) {
                              setSelectedIdxs(prev => { const next = new Set(prev); next.has(i) ? next.delete(i) : next.add(i); return next; });
                            } else {
                              const costNum = h.approximate_cost ?? (parseFloat((MODEL_INFO[h.model]?.cost || "0").replace(/[^0-9.]/g, "")) || null);
                              lastGenMeta.current = {
                                prompt: h.prompt, negative_prompt: h.negative_prompt || "",
                                model: h.model, width: h.width || width, height: h.height || height,
                                steps: h.steps, cfg: h.cfg, seed: h.seed,
                                artist_ids: h.artist_ids || [], vibe_ids: h.vibe_ids || [],
                                recraft_style: h.recraft_style || "", face_swapped: h.face_swapped || false,
                                approximate_cost: costNum,
                              };
                              setResult({ url: h.url, seed: h.seed, model: h.model, prompt: h.prompt, elapsed: h.elapsed || 0, faceSwapped: h.face_swapped });
                              setPrompt(h.prompt); setModel(h.model);
                            }
                          }}
                          title={h.prompt.slice(0, 100)}>
                          <img src={h.url} alt="" />
                          {selectMode && selectedIdxs.has(i) && <span className="pg-thumb-check">✓</span>}
                        </button>
                        {!selectMode && (
                          <button className="pg-thumb-x" onClick={e => { e.stopPropagation(); removeFromHistory(i); }} title="Remove">✕</button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {history.length === 0 && (
                <div style={{ textAlign: "center", padding: "10px 0" }}>
                  <button className="pg-btn" onClick={() => setShowLibModal(true)}>Load from Library</button>
                </div>
              )}

              {showLibModal && <LibraryModal onLoad={loadFromLibrary} onClose={() => setShowLibModal(false)} />}

              {/* ════ ANIMATE / ENCOUNTER VIDEO PANEL ════ */}
              {result && (
                <div className="pg-animate-card">
                  {/* Tab bar — only shown in encounter mode */}
                  {isEncounter ? (
                    <>
                      <div className="pg-enc-video-tabs">
                        <button className={`pg-enc-video-tab ${encVideoTab === "animate" ? "active" : ""}`}
                          onClick={() => setEncVideoTab("animate")}>
                          🎬 Animate
                        </button>
                        <button className={`pg-enc-video-tab ${encVideoTab === "enc-video" ? "active" : ""}`}
                          onClick={() => setEncVideoTab("enc-video")}>
                          ⚔️ Encounter Video
                        </button>
                      </div>

                      {/* ── Animate tab (existing behavior) ── */}
                      {encVideoTab === "animate" && (
                        <>
                          <div className="pg-animate-header">
                            <span className="pg-animate-icon">🎬</span>
                            <div>
                              <div className="pg-animate-title">Animate</div>
                              <div className="pg-animate-sub">Single-image breathe/motion on the generated encounter image</div>
                            </div>
                          </div>

                          <div className="pg-animate-source">
                            <div className="pg-fl" style={{ marginBottom: 6 }}>Source Image</div>
                            <div className="pg-animate-sources">
                              <div className={`pg-anim-src-opt ${!animFileUrl ? "active" : ""}`} onClick={() => setAnimFileUrl(null)}>
                                <img src={result.url} alt="" className="pg-anim-src-thumb" />
                                <span>Generated image</span>
                              </div>
                              <div className={`pg-anim-src-opt ${animFileUrl ? "active" : ""}`} onClick={() => animFileRef.current?.click()}>
                                {animFileUrl ? <img src={animFileUrl} alt="" className="pg-anim-src-thumb" /> : <span className="pg-anim-src-plus">{animUploading ? "⏳" : "＋"}</span>}
                                <span>{animFileUrl ? "Uploaded ✓" : "Upload image"}</span>
                                {animFileUrl && <button className="pg-anim-src-clear" onClick={e => { e.stopPropagation(); setAnimFileUrl(null); }}>✕</button>}
                              </div>
                            </div>
                            <input ref={animFileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={e => { const f = e.target.files?.[0]; if (f) uploadAnimFile(f); }} />
                          </div>

                          <div className="pg-animate-row">
                            <div style={{ flex: 1 }}>
                              <div className="pg-fl" style={{ marginBottom: 4 }}>Video Model</div>
                              <select className="pg-sel" value={animModel} onChange={e => { setAnimModel(e.target.value); setAnimRefImages([]); }}>
                                <optgroup label="Single-ref · Image-to-Video">
                                  <option value="wan-2.2">WAN 2.2 — fast · ~60s · low cost</option>
                                  <option value="kling-3.0-pro">Kling 3.0 Pro — best quality · ~5min</option>
                                  <option value="kling-3.0">Kling 3.0 — fast · ~3min</option>
                                  <option value="kling-2.6-pro">Kling 2.6 Pro — ~$0.45/5s · ~5min</option>
                                  <option value="kling-2.1-pro">Kling 2.1 Pro — ~$0.45/5s · ~5min</option>
                                </optgroup>
                                <optgroup label="Multi-ref · Reference-to-Video">
                                  <option value="kling-o1">Kling O1 — multi-ref (up to 7) · ~$0.17/s</option>
                                  <option value="seedance-2.0">Seedance 2.0 — multi-ref (up to 9)</option>
                                  <option value="pika-scenes">Pika Scenes 2.2 — multi-ref (up to 3)</option>
                                </optgroup>
                                <optgroup label="Premium">
                                  <option value="sora">Sora — OpenAI · single ref · ~$3/10s</option>
                                </optgroup>
                              </select>
                            </div>
                            <div style={{ width: 100 }}>
                              <div className="pg-fl" style={{ marginBottom: 4 }}>Duration</div>
                              <select className="pg-sel" value={animDuration} onChange={e => setAnimDuration(+e.target.value)}>
                                {animModel === "sora" ? (<><option value={10}>10 sec</option><option value={15}>15 sec</option><option value={25}>25 sec</option></>) : (<><option value={5}>5 sec</option><option value={10}>10 sec</option></>)}
                              </select>
                            </div>
                          </div>

                          {MULTI_REF_MODELS[animModel] && (
                            <div style={{ marginTop: 10 }}>
                              <div className="pg-fl" style={{ marginBottom: 6 }}>Reference Images <span className="pg-dim">— up to {MULTI_REF_MODELS[animModel].maxRefs} images</span></div>
                              <div className="pg-anim-refs">
                                {animRefImages.map((url, i) => (
                                  <div key={i} className="pg-anim-ref-chip">
                                    <img src={url} alt="" className="pg-anim-ref-thumb" />
                                    <button className="pg-anim-ref-x" onClick={() => setAnimRefImages(prev => prev.filter((_, j) => j !== i))}>✕</button>
                                  </div>
                                ))}
                                {animRefImages.length < MULTI_REF_MODELS[animModel].maxRefs && (
                                  <button className="pg-anim-ref-add" onClick={() => animRefFileRef.current?.click()}>＋ Add</button>
                                )}
                              </div>
                              {result && !animRefImages.includes(result.url) && animRefImages.length < MULTI_REF_MODELS[animModel].maxRefs && (
                                <button className="pg-btn pg-btn-sm" style={{ marginTop: 4, fontSize: 11 }} onClick={() => setAnimRefImages(prev => [...prev, result.url])}>+ Use generated image</button>
                              )}
                              <input ref={animRefFileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={async e => {
                                const f = e.target.files?.[0]; if (!f) return;
                                const form = new FormData(); form.append("file", f);
                                try { const res = await fetch("/api/library/upload", { method: "POST", body: form }); const data = await res.json(); if (data.url) setAnimRefImages(prev => [...prev, data.url]); } catch (err) { console.error("ref upload error", err); }
                              }} />
                            </div>
                          )}

                          <div style={{ marginTop: 8 }}>
                            <div className="pg-fl" style={{ marginBottom: 6 }}>Motion Prompt <span className="pg-dim">— describes what moves</span></div>
                            <div className="pg-motion-presets">
                              <div className="pg-motion-note">💡 <b>Kling</b> for real character motion &nbsp;·&nbsp; <b>WAN</b> for light/atmosphere only</div>
                              {[
                                { label: "🌬 Hair & Cloak",   kling: "hair and cloak billowing naturally in wind, fabric physics, realistic cloth movement, strands separating", wan: "fabric edges shifting slightly, cloth texture moving" },
                                { label: "👁 Face Alive",     kling: "eyes blinking naturally, pupils tracking slowly, subtle facial muscle movement, lips parting slightly, breathing visible in chest", wan: "subtle breathing, chest gently rising and falling, slight facial micro-expressions" },
                                { label: "🔥 Torch Light",    kling: "warm amber torchlight flickering across face and armor, fire light dancing, shadows shifting dramatically", wan: "warm amber light flickering across face and armor, subtle shadow play" },
                                { label: "⚡ Arcane Power",   kling: "magical energy crackling between fingers, arcane runes materializing and dissolving, luminous particles orbiting hands", wan: "soft magical light pulsing around hands, faint luminous particles drifting" },
                                { label: "⚔ Combat Breath",  kling: "controlled combat breathing, chest heaving slightly, grip tightening on weapon, eyes narrowing and scanning for threats", wan: "slow controlled breathing, gaze steady, slight tension in posture" },
                                { label: "🌊 Otherworldly",   kling: "ghostly wisps materializing and dissipating around figure, ethereal tendrils of energy curling, supernatural presence", wan: "soft diffuse light pulsing, wispy translucent elements drifting slowly" },
                              ].map(p => (
                                <button key={p.label} className={`pg-preset-pill ${animPrompt === (animModel.startsWith("kling") || animModel === "kling-3.0" ? p.kling : p.wan) ? "active" : ""}`}
                                  onClick={() => { const t = animModel.startsWith("kling") || animModel === "kling-3.0" ? p.kling : p.wan; setAnimPrompt(prev => prev === t ? "" : t); }}>
                                  {p.label}
                                </button>
                              ))}
                            </div>
                            <textarea className="pg-ta" rows={2} style={{ marginTop: 6, fontSize: 12 }} value={animPrompt} onChange={e => setAnimPrompt(e.target.value)} placeholder="subtle breathing, warm light shifting across face, hair and fabric gently moving…" />
                          </div>

                          <button className="pg-anim-btn" onClick={() => startAnimation(animFileUrl || result.url)} disabled={animating}>
                            {animating && encVideoTab === "animate" ? <><span className="spin">◌</span> {animStatus || "Processing…"}</> : "🎬 Animate"}
                          </button>
                        </>
                      )}

                      {/* ── Encounter Video tab ── */}
                      {encVideoTab === "enc-video" && (
                        <>
                          <div className="pg-animate-header">
                            <span className="pg-animate-icon">⚔️</span>
                            <div>
                              <div className="pg-animate-title">Encounter Video</div>
                              <div className="pg-animate-sub">Multi-ref cinematic video from slot images · ~15s</div>
                            </div>
                          </div>

                          {/* Structured encounter slot summary */}
                          <div style={{ marginBottom: 10 }}>
                            <div className="pg-fl" style={{ marginBottom: 8 }}>Encounter Slots</div>
                            {encVideoRefs.length === 0 ? (
                              <div className="pg-motion-note" style={{ marginTop: 6 }}>
                                Fill encounter slots above to auto-populate reference images
                                <button className="pg-enc-video-scroll-link" onClick={() => encBuilderRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}>
                                  ↑ Go to Encounter Builder
                                </button>
                              </div>
                            ) : (
                              <div className="pg-enc-video-slots">
                                {/* Characters */}
                                {encCharacters.some(Boolean) && (
                                  <div className="pg-enc-video-slot-row">
                                    <span className="pg-enc-video-slot-label">CHARACTERS</span>
                                    <div className="pg-enc-video-slot-items">
                                      {encCharacters.map((ch, i) => ch ? (
                                        <div key={`vc-${i}`} className="pg-enc-video-slot-item" onClick={() => encBuilderRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })} title="Click to edit in Encounter Builder">
                                          <img src={ch.url} alt="" className="pg-enc-video-slot-thumb" />
                                          <span className="pg-enc-video-slot-name">{ch.label || `Character ${i + 1}`}</span>
                                          <span className="pg-enc-video-slot-check">✓</span>
                                        </div>
                                      ) : null)}
                                    </div>
                                  </div>
                                )}
                                {/* Creatures */}
                                {encMonsters.some(Boolean) && (
                                  <div className="pg-enc-video-slot-row">
                                    <span className="pg-enc-video-slot-label">CREATURES</span>
                                    <div className="pg-enc-video-slot-items">
                                      {encMonsters.map((mn, i) => mn ? (
                                        <div key={`vm-${i}`} className="pg-enc-video-slot-item" onClick={() => encBuilderRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })} title="Click to edit in Encounter Builder">
                                          <img src={mn.url} alt="" className="pg-enc-video-slot-thumb" />
                                          <span className="pg-enc-video-slot-name">{mn.label || `Creature ${i + 1}`}</span>
                                          <span className="pg-enc-video-slot-check">✓</span>
                                        </div>
                                      ) : null)}
                                    </div>
                                  </div>
                                )}
                                {/* Scene */}
                                {encScene && (
                                  <div className="pg-enc-video-slot-row">
                                    <span className="pg-enc-video-slot-label">SCENE</span>
                                    <div className="pg-enc-video-slot-items">
                                      <div className="pg-enc-video-slot-item pg-enc-video-slot-scene" onClick={() => encBuilderRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })} title="Click to edit in Encounter Builder">
                                        <img src={encScene.url} alt="" className="pg-enc-video-slot-thumb-wide" />
                                        <span className="pg-enc-video-slot-name">{encScene.label || "Scene"}</span>
                                        <span className="pg-enc-video-slot-check">✓</span>
                                      </div>
                                    </div>
                                  </div>
                                )}
                                {/* Extra ref upload */}
                                <div className="pg-enc-video-slot-row" style={{ marginTop: 4 }}>
                                  <span className="pg-enc-video-slot-label" style={{ opacity: 0.5 }}></span>
                                  <button className="pg-anim-ref-add" style={{ fontSize: 11 }} onClick={() => encVideoFileRef.current?.click()}>＋ Add extra ref</button>
                                </div>
                              </div>
                            )}
                            <input ref={encVideoFileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={async e => {
                              const f = e.target.files?.[0]; if (!f) return;
                              const form = new FormData(); form.append("file", f);
                              try {
                                const res = await fetch("/api/library/upload", { method: "POST", body: form });
                                const data = await res.json();
                                if (data.url) setEncVideoRefs(prev => [...prev, { url: data.url, prompt: f.name.replace(/\.[^.]+$/, ""), label: f.name.replace(/\.[^.]+$/, "") }]);
                              } catch (err) { console.error("enc video ref upload error", err); }
                            }} />
                          </div>

                          {/* Model + Duration row */}
                          <div className="pg-animate-row">
                            <div style={{ flex: 1 }}>
                              <div className="pg-fl" style={{ marginBottom: 4 }}>Video Model</div>
                              <select className="pg-sel" value={encVideoModel} onChange={e => setEncVideoModel(e.target.value)}>
                                <optgroup label="Multi-ref · All slots as image refs">
                                  {ENC_VIDEO_MODELS.multiRef.map(m => (
                                    <option key={m.value} value={m.value}>{m.label}</option>
                                  ))}
                                </optgroup>
                                <optgroup label="Single-ref · Primary image + text descriptions">
                                  {ENC_VIDEO_MODELS.singleRef.map(m => (
                                    <option key={m.value} value={m.value}>{m.label}</option>
                                  ))}
                                </optgroup>
                              </select>
                              {(() => {
                                const maxRefs = getEncVideoMaxRefs(encVideoModel);
                                const isMulti = maxRefs > 1;
                                const used = Math.min(encVideoRefs.length, maxRefs);
                                const total = encVideoRefs.length;
                                return (
                                  <div className="pg-enc-video-ref-note">
                                    {isMulti ? "Reference-style" : "Combo prompt"} mode
                                    {total > 0 && <> · {used} of {total} ref{total !== 1 ? "s" : ""} as image{used !== 1 ? "s" : ""}</>}
                                    {total > maxRefs && ` — ${total - maxRefs} described in prompt`}
                                  </div>
                                );
                              })()}
                            </div>
                            <div style={{ width: 100 }}>
                              <div className="pg-fl" style={{ marginBottom: 4 }}>Duration</div>
                              <select className="pg-sel" value={encVideoDuration} onChange={e => setEncVideoDuration(+e.target.value)}>
                                {encVideoModel === "sora" ? (<><option value={10}>10 sec</option><option value={15}>15 sec</option><option value={25}>25 sec</option></>) : (<><option value={5}>5 sec</option><option value={10}>10 sec</option></>)}
                              </select>
                            </div>
                          </div>

                          {/* Action Prompt */}
                          <div style={{ marginTop: 8 }}>
                            <div className="pg-fl" style={{ marginBottom: 6 }}>Action Prompt <span className="pg-dim">— {getEncVideoMaxRefs(encVideoModel) > 1 ? "action/setting only (images carry visual detail)" : "full descriptions built from slots + action"}</span></div>
                            <div className="pg-motion-presets">
                              {BATTLE_PRESETS.map(p => (
                                <button key={p.label} className={`pg-preset-pill ${encVideoPrompt === p.prompt ? "active" : ""}`}
                                  onClick={() => setEncVideoPrompt(prev => prev === p.prompt ? "" : p.prompt)}>
                                  {p.label}
                                </button>
                              ))}
                            </div>
                            <textarea className="pg-ta" rows={3} style={{ marginTop: 6, fontSize: 12 }} value={encVideoPrompt} onChange={e => setEncVideoPrompt(e.target.value)}
                              placeholder="Dramatic sword clash, characters charging into battle, spells flying, cinematic camera sweep…" />
                          </div>

                          <button className="pg-anim-btn" onClick={startEncounterVideo} disabled={animating || encVideoRefs.length === 0}>
                            {animating && encVideoTab === "enc-video" ? <><span className="spin">◌</span> {animStatus || "Processing…"}</> : `⚔️ Generate Encounter Video`}
                          </button>
                        </>
                      )}

                      {/* Shared video result — shown in both tabs */}
                      {animError && <div className="pg-error" style={{ marginTop: 8 }}>{animError}</div>}
                      {animVideoUrl && (
                        <div className="pg-video-result">
                          <video src={animVideoUrl} controls autoPlay loop className="pg-video" />
                          <div className="pg-actions" style={{ marginTop: 10 }}>
                            <a href={animVideoUrl} download={`forge_anim_${Date.now()}.mp4`} className="pg-btn" target="_blank" rel="noopener">💾 Download Video</a>
                            <button className="pg-btn pg-btn-save" onClick={() => saveToLibrary(animVideoUrl!, "video")} disabled={saving}>{saving ? "Saving…" : "📚 Save Video"}</button>
                            <button className="pg-btn" onClick={() => { setAnimVideoUrl(null); setAnimStatus(null); }}>✕ Clear</button>
                          </div>
                        </div>
                      )}
                    </>
                  ) : (
                    /* Non-encounter mode — original animate panel unchanged */
                    <>
                      <div className="pg-animate-header">
                        <span className="pg-animate-icon">🎬</span>
                        <div>
                          <div className="pg-animate-title">Animate</div>
                          <div className="pg-animate-sub">Image-to-video · Kling or WAN · use generated image or upload your own</div>
                        </div>
                      </div>

                      <div className="pg-animate-source">
                        <div className="pg-fl" style={{ marginBottom: 6 }}>Source Image</div>
                        <div className="pg-animate-sources">
                          <div className={`pg-anim-src-opt ${!animFileUrl ? "active" : ""}`} onClick={() => setAnimFileUrl(null)}>
                            <img src={result.url} alt="" className="pg-anim-src-thumb" />
                            <span>Generated image</span>
                          </div>
                          <div className={`pg-anim-src-opt ${animFileUrl ? "active" : ""}`} onClick={() => animFileRef.current?.click()}>
                            {animFileUrl ? <img src={animFileUrl} alt="" className="pg-anim-src-thumb" /> : <span className="pg-anim-src-plus">{animUploading ? "⏳" : "＋"}</span>}
                            <span>{animFileUrl ? "Uploaded ✓" : "Upload image"}</span>
                            {animFileUrl && <button className="pg-anim-src-clear" onClick={e => { e.stopPropagation(); setAnimFileUrl(null); }}>✕</button>}
                          </div>
                        </div>
                        <input ref={animFileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={e => { const f = e.target.files?.[0]; if (f) uploadAnimFile(f); }} />
                      </div>

                      <div className="pg-animate-row">
                        <div style={{ flex: 1 }}>
                          <div className="pg-fl" style={{ marginBottom: 4 }}>Video Model</div>
                          <select className="pg-sel" value={animModel} onChange={e => { setAnimModel(e.target.value); setAnimRefImages([]); }}>
                            <optgroup label="Single-ref · Image-to-Video">
                              <option value="wan-2.2">WAN 2.2 — fast · ~60s · low cost</option>
                              <option value="kling-3.0-pro">Kling 3.0 Pro — best quality · ~5min</option>
                              <option value="kling-3.0">Kling 3.0 — fast · ~3min</option>
                              <option value="kling-2.6-pro">Kling 2.6 Pro — ~$0.45/5s · ~5min</option>
                              <option value="kling-2.1-pro">Kling 2.1 Pro — ~$0.45/5s · ~5min</option>
                            </optgroup>
                            <optgroup label="Multi-ref · Reference-to-Video">
                              <option value="kling-o1">Kling O1 — multi-ref (up to 7) · ~$0.17/s</option>
                              <option value="seedance-2.0">Seedance 2.0 — multi-ref (up to 9)</option>
                              <option value="pika-scenes">Pika Scenes 2.2 — multi-ref (up to 3)</option>
                            </optgroup>
                            <optgroup label="Premium">
                              <option value="sora">Sora — OpenAI · single ref · ~$3/10s</option>
                            </optgroup>
                          </select>
                        </div>
                        <div style={{ width: 100 }}>
                          <div className="pg-fl" style={{ marginBottom: 4 }}>Duration</div>
                          <select className="pg-sel" value={animDuration} onChange={e => setAnimDuration(+e.target.value)}>
                            {animModel === "sora" ? (<><option value={10}>10 sec</option><option value={15}>15 sec</option><option value={25}>25 sec</option></>) : (<><option value={5}>5 sec</option><option value={10}>10 sec</option></>)}
                          </select>
                        </div>
                      </div>

                      {MULTI_REF_MODELS[animModel] && (
                        <div style={{ marginTop: 10 }}>
                          <div className="pg-fl" style={{ marginBottom: 6 }}>Reference Images <span className="pg-dim">— up to {MULTI_REF_MODELS[animModel].maxRefs} images</span></div>
                          <div className="pg-anim-refs">
                            {animRefImages.map((url, i) => (
                              <div key={i} className="pg-anim-ref-chip">
                                <img src={url} alt="" className="pg-anim-ref-thumb" />
                                <button className="pg-anim-ref-x" onClick={() => setAnimRefImages(prev => prev.filter((_, j) => j !== i))}>✕</button>
                              </div>
                            ))}
                            {animRefImages.length < MULTI_REF_MODELS[animModel].maxRefs && (
                              <button className="pg-anim-ref-add" onClick={() => animRefFileRef.current?.click()}>＋ Add</button>
                            )}
                          </div>
                          {result && !animRefImages.includes(result.url) && animRefImages.length < MULTI_REF_MODELS[animModel].maxRefs && (
                            <button className="pg-btn pg-btn-sm" style={{ marginTop: 4, fontSize: 11 }} onClick={() => setAnimRefImages(prev => [...prev, result.url])}>+ Use generated image</button>
                          )}
                          <input ref={animRefFileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={async e => {
                            const f = e.target.files?.[0]; if (!f) return;
                            const form = new FormData(); form.append("file", f);
                            try { const res = await fetch("/api/library/upload", { method: "POST", body: form }); const data = await res.json(); if (data.url) setAnimRefImages(prev => [...prev, data.url]); } catch (err) { console.error("ref upload error", err); }
                          }} />
                        </div>
                      )}

                      <div style={{ marginTop: 8 }}>
                        <div className="pg-fl" style={{ marginBottom: 6 }}>Motion Prompt <span className="pg-dim">— describes what moves</span></div>
                        <div className="pg-motion-presets">
                          <div className="pg-motion-note">💡 <b>Kling</b> for real character motion &nbsp;·&nbsp; <b>WAN</b> for light/atmosphere only</div>
                          {[
                            { label: "🌬 Hair & Cloak",   kling: "hair and cloak billowing naturally in wind, fabric physics, realistic cloth movement, strands separating", wan: "fabric edges shifting slightly, cloth texture moving" },
                            { label: "👁 Face Alive",     kling: "eyes blinking naturally, pupils tracking slowly, subtle facial muscle movement, lips parting slightly, breathing visible in chest", wan: "subtle breathing, chest gently rising and falling, slight facial micro-expressions" },
                            { label: "🔥 Torch Light",    kling: "warm amber torchlight flickering across face and armor, fire light dancing, shadows shifting dramatically", wan: "warm amber light flickering across face and armor, subtle shadow play" },
                            { label: "⚡ Arcane Power",   kling: "magical energy crackling between fingers, arcane runes materializing and dissolving, luminous particles orbiting hands", wan: "soft magical light pulsing around hands, faint luminous particles drifting" },
                            { label: "⚔ Combat Breath",  kling: "controlled combat breathing, chest heaving slightly, grip tightening on weapon, eyes narrowing and scanning for threats", wan: "slow controlled breathing, gaze steady, slight tension in posture" },
                            { label: "🌊 Otherworldly",   kling: "ghostly wisps materializing and dissipating around figure, ethereal tendrils of energy curling, supernatural presence", wan: "soft diffuse light pulsing, wispy translucent elements drifting slowly" },
                          ].map(p => (
                            <button key={p.label} className={`pg-preset-pill ${animPrompt === (animModel.startsWith("kling") || animModel === "kling-3.0" ? p.kling : p.wan) ? "active" : ""}`}
                              onClick={() => { const t = animModel.startsWith("kling") || animModel === "kling-3.0" ? p.kling : p.wan; setAnimPrompt(prev => prev === t ? "" : t); }}>
                              {p.label}
                            </button>
                          ))}
                        </div>
                        <textarea className="pg-ta" rows={2} style={{ marginTop: 6, fontSize: 12 }} value={animPrompt} onChange={e => setAnimPrompt(e.target.value)} placeholder="subtle breathing, warm light shifting across face, hair and fabric gently moving…" />
                      </div>

                      <button className="pg-anim-btn" onClick={() => startAnimation(animFileUrl || result.url)} disabled={animating}>
                        {animating ? <><span className="spin">◌</span> {animStatus || "Processing…"}</> : "🎬 Animate"}
                      </button>

                      {animError && <div className="pg-error" style={{ marginTop: 8 }}>{animError}</div>}

                      {animVideoUrl && (
                        <div className="pg-video-result">
                          <video src={animVideoUrl} controls autoPlay loop className="pg-video" />
                          <div className="pg-actions" style={{ marginTop: 10 }}>
                            <a href={animVideoUrl} download={`forge_anim_${Date.now()}.mp4`} className="pg-btn" target="_blank" rel="noopener">💾 Download Video</a>
                            <button className="pg-btn pg-btn-save" onClick={() => saveToLibrary(animVideoUrl!, "video")} disabled={saving}>{saving ? "Saving…" : "📚 Save Video"}</button>
                            <button className="pg-btn" onClick={() => { setAnimVideoUrl(null); setAnimStatus(null); }}>✕ Clear</button>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}

              {/* ════ BATTLE ARENA PANEL ════ */}
              {result && (
                <div className="pg-battle-card">
                  <div className="pg-battle-header">
                    <span className="pg-battle-icon">⚔️</span>
                    <div>
                      <div className="pg-battle-title">Battle Arena</div>
                      <div className="pg-battle-sub">Pit two images against each other · combat video generation</div>
                    </div>
                  </div>

                  {/* ── Image Slots ── */}
                  <div className="pg-battle-slots">
                    {/* Champion */}
                    <div className="pg-battle-slot">
                      <div className="pg-battle-slot-label">Champion</div>
                      {battleChampionUrl ? (
                        <div className="pg-battle-slot-preview">
                          <img src={battleChampionUrl} alt="Champion" />
                          <button className="pg-battle-slot-clear" onClick={() => setBattleChampionUrl(null)}>✕</button>
                        </div>
                      ) : (
                        <div className="pg-battle-slot-empty" onClick={() => setBattleSelectingSlot(battleSelectingSlot === "champion" ? null : "champion")}>
                          <span>{battleUploadingSlot === "champion" ? "⏳" : "＋"}</span>
                        </div>
                      )}
                      <div className="pg-battle-slot-actions">
                        <button className="pg-battle-slot-action" onClick={() => setBattleSelectingSlot(battleSelectingSlot === "champion" ? null : "champion")}>History</button>
                        <button className="pg-battle-slot-action" onClick={() => battleChampionFileRef.current?.click()}>Upload</button>
                        {result && !battleChampionUrl && (
                          <button className="pg-battle-slot-action" onClick={() => setBattleChampionUrl(result.url)}>Current</button>
                        )}
                      </div>
                      <input ref={battleChampionFileRef} type="file" accept="image/*" style={{ display: "none" }}
                        onChange={e => { const f = e.target.files?.[0]; if (f) uploadBattleFile(f, "champion"); }} />
                    </div>

                    <div className="pg-battle-vs">VS</div>

                    {/* Challenger */}
                    <div className="pg-battle-slot">
                      <div className="pg-battle-slot-label">Challenger</div>
                      {battleChallengerUrl ? (
                        <div className="pg-battle-slot-preview">
                          <img src={battleChallengerUrl} alt="Challenger" />
                          <button className="pg-battle-slot-clear" onClick={() => setBattleChallengerUrl(null)}>✕</button>
                        </div>
                      ) : (
                        <div className="pg-battle-slot-empty" onClick={() => setBattleSelectingSlot(battleSelectingSlot === "challenger" ? null : "challenger")}>
                          <span>{battleUploadingSlot === "challenger" ? "⏳" : "＋"}</span>
                        </div>
                      )}
                      <div className="pg-battle-slot-actions">
                        <button className="pg-battle-slot-action" onClick={() => setBattleSelectingSlot(battleSelectingSlot === "challenger" ? null : "challenger")}>History</button>
                        <button className="pg-battle-slot-action" onClick={() => battleChallengerFileRef.current?.click()}>Upload</button>
                        {result && !battleChallengerUrl && (
                          <button className="pg-battle-slot-action" onClick={() => setBattleChallengerUrl(result.url)}>Current</button>
                        )}
                      </div>
                      <input ref={battleChallengerFileRef} type="file" accept="image/*" style={{ display: "none" }}
                        onChange={e => { const f = e.target.files?.[0]; if (f) uploadBattleFile(f, "challenger"); }} />
                    </div>
                  </div>

                  {/* ── History Picker ── */}
                  {battleSelectingSlot && history.length > 0 && (
                    <div className="pg-battle-picker">
                      <div className="pg-battle-picker-label">Select from history for {battleSelectingSlot}:</div>
                      <div className="pg-battle-picker-grid">
                        {history.map((h, i) => (
                          <button key={i} className="pg-thumb" onClick={() => selectHistoryForBattle(h, battleSelectingSlot)} title={h.prompt.slice(0, 100)}>
                            <img src={h.url} alt="" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* ── Battle Mode Toggle ── */}
                  <div className="pg-battle-modes">
                    <div className="pg-fl" style={{ marginBottom: 6 }}>Battle Mode</div>
                    <div className="pg-battle-mode-row">
                      {([
                        { mode: "first-last" as BattleMode, label: "First-Last Frame", tip: "Champion → Challenger morph" },
                        { mode: "multi-ref"  as BattleMode, label: "Multi-Reference",  tip: "Both images as references" },
                        { mode: "composite"  as BattleMode, label: "Composite",         tip: "Merge → animate (2-step)" },
                      ]).map(m => (
                        <button key={m.mode}
                          className={`pg-battle-mode-btn ${battleMode === m.mode ? "active" : ""}`}
                          onClick={() => setBattleMode(m.mode)}
                          title={m.tip}>
                          {m.label}
                        </button>
                      ))}
                    </div>
                    <div className="pg-battle-mode-note">
                      {battleMode === "first-last" && "Uses champion as first frame, challenger as last frame. Model interpolates the battle between them."}
                      {battleMode === "multi-ref" && "Both images fed as character references. Model generates a battle scene featuring both."}
                      {battleMode === "composite" && "Step 1: FLUX.2 merges both images into a battle scene. Step 2: Animate that scene."}
                    </div>
                  </div>

                  {/* ── Model + Duration ── */}
                  <div className="pg-battle-row">
                    <div style={{ flex: 1 }}>
                      <div className="pg-fl" style={{ marginBottom: 4 }}>
                        {battleMode === "composite" ? "Step 2: Video Model" : "Video Model"}
                      </div>
                      {battleMode === "composite" ? (
                        <>
                          <div style={{ fontSize: 10, color: "var(--muted)", marginBottom: 4, fontFamily: "'IBM Plex Mono', monospace" }}>
                            Step 1: FLUX.2 Flex (auto)
                          </div>
                          <select className="pg-sel" value={battleAnimModel} onChange={e => setBattleAnimModel(e.target.value)}>
                            {COMPOSITE_VIDEO_MODELS.map(m => (
                              <option key={m.value} value={m.value}>{m.label}</option>
                            ))}
                          </select>
                        </>
                      ) : (
                        <select className="pg-sel" value={battleModel} onChange={e => setBattleModel(e.target.value)}>
                          {BATTLE_MODE_MODELS[battleMode].map(m => (
                            <option key={m.value} value={m.value}>{m.label}</option>
                          ))}
                        </select>
                      )}
                    </div>
                    <div style={{ width: 90 }}>
                      <div className="pg-fl" style={{ marginBottom: 4 }}>Duration</div>
                      <select className="pg-sel" value={battleDuration} onChange={e => setBattleDuration(+e.target.value)}>
                        <option value={5}>5 sec</option>
                        <option value={10}>10 sec</option>
                      </select>
                    </div>
                  </div>

                  {/* ── Combat Prompt ── */}
                  <div style={{ marginTop: 8 }}>
                    <div className="pg-fl" style={{ marginBottom: 6 }}>Combat Prompt <span className="pg-dim">— describes the battle action</span></div>
                    <div className="pg-motion-presets">
                      {BATTLE_PRESETS.map(p => (
                        <button key={p.label}
                          className={`pg-preset-pill battle ${battlePrompt === p.prompt ? "active" : ""}`}
                          onClick={() => setBattlePrompt(prev => prev === p.prompt ? "" : p.prompt)}>
                          {p.label}
                        </button>
                      ))}
                    </div>
                    <textarea
                      className="pg-ta" rows={2}
                      style={{ marginTop: 6, fontSize: 12 }}
                      value={battlePrompt}
                      onChange={e => setBattlePrompt(e.target.value)}
                      placeholder="epic combat, dramatic clash, cinematic action…"
                    />
                  </div>

                  {/* ── Fight Button ── */}
                  <button
                    className="pg-battle-btn"
                    onClick={startBattle}
                    disabled={battling || !battleChampionUrl || !battleChallengerUrl}
                  >
                    {battling ? <><span className="spin">◌</span> {battleStatus || "Processing…"}</> : "⚔️ Battle!"}
                  </button>

                  {battleError && <div className="pg-error" style={{ marginTop: 8 }}>{battleError}</div>}

                  {/* ── Composite Preview (mode 3) ── */}
                  {battleCompositeUrl && (
                    <div className="pg-battle-composite">
                      <div className="pg-fl" style={{ marginBottom: 4 }}>Composite Scene (Step 1)</div>
                      <img src={battleCompositeUrl} alt="Composite battle scene" className="pg-battle-composite-img" />
                    </div>
                  )}

                  {/* ── Video Result ── */}
                  {battleVideoUrl && (
                    <div className="pg-video-result">
                      <video
                        src={battleVideoUrl}
                        controls
                        autoPlay
                        loop
                        className="pg-video"
                      />
                      <div className="pg-actions" style={{ marginTop: 10 }}>
                        <a href={battleVideoUrl} download={`forge_battle_${Date.now()}.mp4`} className="pg-btn" target="_blank" rel="noopener">💾 Download Video</a>
                        <button className="pg-btn pg-btn-save"
                          onClick={() => saveToLibrary(battleVideoUrl!, "video")} disabled={saving}>
                          {saving ? "Saving…" : "📚 Save Video"}
                        </button>
                        <button className="pg-btn" onClick={() => { setBattleVideoUrl(null); setBattleStatus(null); setBattleCompositeUrl(null); }}>✕ Clear</button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}

// ─── Library Modal ────────────────────────────────────────────────────────────

const PER_PAGE = 30;

function LibraryModal({ onLoad, onClose }: { onLoad: (records: any[]) => void; onClose: () => void }) {
  const [records,      setRecords]      = useState<any[]>([]);
  const [total,        setTotal]        = useState(0);
  const [models,       setModels]       = useState<string[]>([]);
  const [loading,      setLoading]      = useState(false);

  const [search,       setSearch]       = useState("");
  const [filterModel,  setFilterModel]  = useState("");
  const [filterGender, setFilterGender] = useState("");
  const [filterRace,   setFilterRace]   = useState("");
  const [filterClass,  setFilterClass]  = useState("");
  const [sortAsc,      setSortAsc]      = useState(false);
  const [selectedIds,  setSelectedIds]  = useState<Set<string>>(new Set());
  const [page,         setPage]         = useState(0);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchRecords = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams();
    params.set("type", "image");
    params.set("limit", String(PER_PAGE));
    params.set("offset", String(page * PER_PAGE));
    if (search)      params.set("search", search);
    if (filterModel) params.set("model", filterModel);

    const terms: string[] = [];
    if (filterGender) terms.push(filterGender);
    if (filterRace)   terms.push(filterRace);
    if (filterClass)  terms.push(filterClass);
    if (terms.length) params.set("prompt_terms", terms.join(","));

    fetch(`/api/library/records?${params}`)
      .then(r => r.json())
      .then(data => {
        let recs = data.records || [];
        if (sortAsc) recs = [...recs].reverse();
        setRecords(recs);
        setTotal(data.total || 0);
        if (data.models) setModels(data.models);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [search, filterModel, filterGender, filterRace, filterClass, sortAsc, page]);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(fetchRecords, 300);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [fetchRecords]);

  function toggleSelect(id: string) {
    setSelectedIds(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  }

  function clearFilters() {
    setSearch(""); setFilterModel(""); setFilterGender(""); setFilterRace(""); setFilterClass(""); setPage(0);
  }

  const totalPages = Math.ceil(total / PER_PAGE);

  return (
    <div className="pg-lm-backdrop" onClick={onClose}>
      <div className="pg-lm-modal" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="pg-lm-header">
          <div className="pg-lm-title">Load from Library <span className="pg-dim">— {total} image{total !== 1 ? "s" : ""}</span></div>
          <button className="pg-lm-close" onClick={onClose}>✕</button>
        </div>

        {/* Filters */}
        <div className="pg-lm-filters">
          <input className="pg-lm-search" placeholder="Search prompts…" value={search}
            onChange={e => { setSearch(e.target.value); setPage(0); }} />
          <select className="pg-sel-sm" value={filterModel} onChange={e => { setFilterModel(e.target.value); setPage(0); }}>
            <option value="">All Models</option>
            {models.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
          <select className="pg-sel-sm" value={filterGender} onChange={e => { setFilterGender(e.target.value); setPage(0); }}>
            <option value="">Gender</option>
            {GENDERS.map(g => <option key={g} value={g}>{g}</option>)}
          </select>
          <select className="pg-sel-sm" value={filterRace} onChange={e => { setFilterRace(e.target.value); setPage(0); }}>
            <option value="">Race</option>
            {RACES.map(r => <option key={r} value={r}>{r}</option>)}
          </select>
          <select className="pg-sel-sm" value={filterClass} onChange={e => { setFilterClass(e.target.value); setPage(0); }}>
            <option value="">Class</option>
            {CLASSES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <button className="pg-lm-sort" onClick={() => setSortAsc(s => !s)} title={sortAsc ? "Oldest first" : "Newest first"}>
            {sortAsc ? "↑ Old" : "↓ New"}
          </button>
          <button className="pg-lm-clear" onClick={clearFilters}>Clear</button>
        </div>

        {/* Body */}
        <div className="pg-lm-body">
          {loading && records.length === 0 ? (
            <div className="pg-lm-loading"><span className="spin">◌</span> Loading…</div>
          ) : records.length === 0 ? (
            <div className="pg-lm-empty">No images found</div>
          ) : (
            <div className="pg-lm-grid">
              {records.map(r => {
                const fname = r.file_path?.split("/").pop() || "";
                const url = `/api/library/file/${fname}`;
                const sel = selectedIds.has(r.id);
                return (
                  <div key={r.id} className={`pg-lm-card ${sel ? "selected" : ""}`} onClick={() => toggleSelect(r.id)}>
                    <img src={url} alt="" className="pg-lm-card-img" loading="lazy" />
                    <div className="pg-lm-card-info">
                      <span className="pg-lm-card-model">{r.model}</span>
                      <span className="pg-lm-card-prompt">{(r.prompt || "").slice(0, 60)}</span>
                    </div>
                    {sel && <span className="pg-lm-card-check">✓</span>}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="pg-lm-pagination">
            <button className="pg-btn pg-btn-sm" disabled={page === 0} onClick={() => setPage(p => p - 1)}>Prev</button>
            <span className="pg-lm-page-info">Page {page + 1} / {totalPages}</span>
            <button className="pg-btn pg-btn-sm" disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)}>Next</button>
          </div>
        )}

        {/* Footer */}
        <div className="pg-lm-footer">
          <span className="pg-lm-sel-count">{selectedIds.size} selected</span>
          <div className="pg-lm-footer-actions">
            <button className="pg-btn" onClick={onClose}>Cancel</button>
            <button className="pg-btn pg-btn-save" disabled={selectedIds.size === 0}
              onClick={() => { const sel = records.filter(r => selectedIds.has(r.id)); onLoad(sel); }}>
              Load {selectedIds.size > 0 ? selectedIds.size : ""} Selected
            </button>
          </div>
        </div>
      </div>
    </div>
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

  .pg-subjects { display: grid; grid-template-columns: repeat(6, 1fr); gap: 5px; }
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

  .pg-artist-tabs { display: flex; flex-wrap: wrap; gap: 4px; margin-bottom: 6px; border-bottom: 1px solid var(--b1); padding-bottom: 8px; max-height: 72px; overflow-y: auto; }
  .pg-artist-tab {
    display: flex; align-items: center; gap: 5px; padding: 5px 10px;
    border: 1px solid transparent; border-radius: 6px; background: transparent; color: var(--muted);
    font-family: 'IBM Plex Mono', monospace; font-size: 11px; cursor: pointer; transition: all 0.15s; white-space: nowrap; flex-shrink: 0;
  }
  .pg-artist-tab:hover { color: var(--text); background: var(--surf2); }
  .pg-artist-tab.active {
    background: color-mix(in srgb, var(--tab-color) 12%, transparent);
    border-color: color-mix(in srgb, var(--tab-color) 40%, transparent);
    color: var(--tab-color);
  }

  .pg-tab-desc { font-size: 11px; color: #3a4a58; font-style: italic; margin-bottom: 6px; }
  .pg-artist-hint { font-family: 'IBM Plex Mono', monospace; font-size: 9px; color: #2a3840; margin-bottom: 7px; letter-spacing: 0.3px; }

  .pg-artist-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 5px; margin-bottom: 6px; max-height: 260px; overflow-y: auto; scrollbar-width: thin; scrollbar-color: var(--b2) transparent; padding-right: 2px; }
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
  .pg-history-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
  .pg-history-label { font-family: 'IBM Plex Mono', monospace; font-size: 10px; text-transform: uppercase; letter-spacing: 1px; color: var(--muted); }
  .pg-history-actions { display: flex; gap: 6px; align-items: center; }
  .pg-btn-sm { padding: 3px 10px !important; font-size: 10px !important; }
  .pg-btn-clear { color: var(--muted); opacity: 0.6; }
  .pg-btn-clear:hover { color: var(--danger); border-color: rgba(248,81,73,0.4); opacity: 1; }
  .pg-history-thumbs { display: flex; flex-wrap: wrap; gap: 8px; }
  .pg-thumb-wrap { position: relative; }
  .pg-thumb { width: 76px; height: 76px; border: 2px solid var(--b1); border-radius: 8px; overflow: hidden; cursor: pointer; padding: 0; background: none; transition: all 0.15s; position: relative; }
  .pg-thumb:hover { border-color: var(--b2); }
  .pg-thumb.active { border-color: rgba(201,168,76,0.55); }
  .pg-thumb.selected { border-color: rgba(88,166,255,0.7); background: rgba(88,166,255,0.1); }
  .pg-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .pg-thumb-check { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; background: rgba(0,0,0,0.45); color: var(--blue); font-size: 22px; font-weight: bold; pointer-events: none; }
  .pg-thumb-x { position: absolute; top: -6px; right: -6px; width: 18px; height: 18px; border-radius: 50%; background: rgba(20,20,25,0.85); border: 1px solid var(--b2); color: var(--muted); font-size: 10px; cursor: pointer; display: none; align-items: center; justify-content: center; padding: 0; line-height: 1; z-index: 2; }
  .pg-thumb-wrap:hover .pg-thumb-x { display: flex; }
  .pg-thumb-x:hover { color: var(--danger); border-color: rgba(248,81,73,0.5); background: rgba(248,81,73,0.15); }

  /* ── Library link in header ── */
  .pg-header { justify-content: flex-start; }
  .pg-lib-link {
    margin-left: auto; padding: 7px 14px; border: 1px solid var(--b2); border-radius: 8px;
    color: var(--muted); font-size: 13px; text-decoration: none;
    font-family: 'Crimson Text', serif; transition: all 0.15s; white-space: nowrap;
  }
  .pg-lib-link:hover { color: var(--gold); border-color: rgba(201,168,76,0.4); background: var(--gold2); }

  /* ── Save to library button states ── */
  .pg-btn-save   { color: var(--blue);  border-color: rgba(88,166,255,0.3);  }
  .pg-btn-save:hover  { background: rgba(88,166,255,0.08); }
  .pg-btn-saved  { color: var(--green); border-color: rgba(86,211,100,0.3); background: rgba(86,211,100,0.06); cursor: default !important; }

  /* ── Animate source selector ── */
  .pg-animate-source { margin-bottom: 4px; }
  .pg-animate-sources { display: flex; gap: 8px; margin-top: 0; }
  .pg-anim-src-opt {
    flex: 1; display: flex; flex-direction: column; align-items: center; gap: 5px;
    padding: 8px; border: 2px solid var(--b1); border-radius: 8px; cursor: pointer;
    background: var(--surf2); transition: all 0.15s; font-size: 11px; color: var(--muted);
    font-family: 'IBM Plex Mono', monospace; position: relative; overflow: hidden;
  }
  .pg-anim-src-opt:hover { border-color: var(--b2); }
  .pg-anim-src-opt.active { border-color: rgba(167,139,250,0.5); background: rgba(167,139,250,0.07); color: var(--purple); }
  .pg-anim-src-thumb { width: 56px; height: 56px; object-fit: cover; border-radius: 5px; border: 1px solid var(--b2); }
  .pg-anim-src-plus { font-size: 22px; width: 56px; height: 56px; display: flex; align-items: center; justify-content: center; border: 2px dashed var(--b2); border-radius: 5px; color: var(--muted); }
  .pg-anim-src-clear { position: absolute; top: 4px; right: 4px; background: rgba(0,0,0,0.6); border: none; color: var(--muted); border-radius: 50%; width: 18px; height: 18px; font-size: 10px; cursor: pointer; display: flex; align-items: center; justify-content: center; }

  /* ── Shot / framing grid ── */
  .pg-shot-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 5px; }
  .pg-shot-btn {
    display: flex; flex-direction: column; align-items: center; gap: 3px;
    padding: 6px 4px; border: 1px solid var(--b1); border-radius: 7px;
    background: transparent; color: var(--muted); font-size: 10px;
    font-family: 'IBM Plex Mono', monospace; cursor: pointer; transition: all 0.15s;
    line-height: 1.2; text-align: center;
  }
  .pg-shot-btn span:first-child { font-size: 16px; }
  .pg-shot-btn:hover { border-color: var(--b2); color: var(--text); background: var(--surf2); }
  .pg-shot-btn.active { border-color: rgba(201,168,76,0.5); color: var(--gold); background: rgba(201,168,76,0.08); }

  /* ── Heritage grid ── */
  .pg-section-sublabel { font-size: 10px; color: var(--muted); font-family: 'IBM Plex Mono', monospace; margin-bottom: 6px; line-height: 1.4; }
  .pg-heritage-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px; }
  .pg-heritage-btn {
    display: flex; flex-direction: column; align-items: center; gap: 2px;
    padding: 6px 4px; background: var(--surf); border: 1px solid var(--b1);
    border-radius: 6px; cursor: pointer; transition: all 0.15s;
    font-family: 'IBM Plex Mono', monospace;
  }
  .pg-heritage-btn:hover { border-color: var(--gold); background: rgba(201, 168, 76, 0.08); }
  .pg-heritage-btn.active { border-color: var(--gold); background: rgba(201, 168, 76, 0.18); box-shadow: 0 0 0 1px var(--gold); }
  .pg-heritage-emoji { font-size: 18px; line-height: 1; }
  .pg-heritage-label { font-size: 9px; color: var(--muted); text-align: center; line-height: 1.2; }
  .pg-heritage-btn.active .pg-heritage-label { color: var(--gold); }
  .pg-heritage-btn:first-child { grid-column: 1 / -1; flex-direction: row; gap: 8px; justify-content: center; }
  .pg-input { width: 100%; padding: 5px 8px; border: 1px solid var(--b1); border-radius: 6px; background: var(--surf2); color: var(--text); font-family: 'IBM Plex Mono', monospace; font-size: 11px; outline: none; box-sizing: border-box; }
  .pg-input:focus { border-color: var(--b2); }
  .pg-input::placeholder { color: var(--muted); }

  /* ── Motion note ── */
  .pg-motion-note { font-size: 10px; color: var(--muted); font-family: 'IBM Plex Mono', monospace; margin-bottom: 6px; line-height: 1.5; }
  .pg-motion-note b { color: var(--blue); }

  /* ── Motion preset pills ── */
  .pg-motion-presets { display: flex; flex-wrap: wrap; gap: 5px; }
  .pg-preset-pill {
    padding: 4px 10px; border: 1px solid var(--b2); border-radius: 20px;
    background: transparent; color: var(--muted); font-size: 11px;
    font-family: 'IBM Plex Mono', monospace; cursor: pointer; transition: all 0.15s;
    white-space: nowrap;
  }
  .pg-preset-pill:hover { color: var(--purple); border-color: rgba(167,139,250,0.4); background: rgba(167,139,250,0.06); }
  .pg-preset-pill.active { color: var(--purple); border-color: rgba(167,139,250,0.5); background: rgba(167,139,250,0.1); }
  .pg-anim-src-clear:hover { color: var(--danger); }

  @media (max-width: 960px) {
    .pg-layout { grid-template-columns: 1fr; }
    .pg-sidebar { position: static; max-height: none; }
  }

  /* ── Model note badge ── */
  .pg-model-note {
    padding: 1px 7px; border-radius: 20px;
    background: rgba(88,166,255,0.1); border: 1px solid rgba(88,166,255,0.25);
    color: var(--blue); font-size: 9px; font-family: 'IBM Plex Mono', monospace;
    text-transform: none; letter-spacing: 0; font-weight: 500;
  }

  /* ── Animate Panel ── */
  .pg-animate-card {
    border: 1px solid rgba(167,139,250,0.25); border-radius: 14px;
    background: linear-gradient(135deg, rgba(167,139,250,0.04) 0%, rgba(88,166,255,0.03) 100%);
    padding: 18px 20px;
  }
  .pg-animate-header {
    display: flex; align-items: center; gap: 12px; margin-bottom: 14px;
  }
  .pg-animate-icon { font-size: 26px; opacity: 0.7; }
  .pg-animate-title {
    font-family: 'Cinzel', serif; font-size: 14px; font-weight: 600;
    color: var(--purple); letter-spacing: 0.5px;
  }
  .pg-animate-sub { font-size: 11px; color: var(--muted); margin-top: 2px; font-style: italic; }
  .pg-animate-row { display: flex; gap: 10px; align-items: flex-start; }

  .pg-anim-btn {
    width: 100%; margin-top: 12px; padding: 11px;
    border: 1px solid rgba(167,139,250,0.4); border-radius: 8px;
    background: rgba(167,139,250,0.1); color: var(--purple);
    font-family: 'Cinzel', serif; font-size: 13px; font-weight: 600;
    cursor: pointer; letter-spacing: 0.5px; transition: all 0.15s;
    display: flex; align-items: center; justify-content: center; gap: 8px;
  }
  .pg-anim-btn:hover:not(:disabled) {
    background: rgba(167,139,250,0.18); border-color: rgba(167,139,250,0.65);
    box-shadow: 0 0 14px rgba(167,139,250,0.1);
  }
  .pg-anim-btn:disabled { opacity: 0.45; cursor: default; }

  .pg-video-result { margin-top: 14px; }
  .pg-video {
    width: 100%; border-radius: 10px; border: 1px solid var(--b2);
    background: #000; display: block;
    max-height: 500px; object-fit: contain;
  }

  /* ── Encounter Video Tabs ── */
  .pg-enc-video-tabs {
    display: flex; gap: 0; margin-bottom: 14px;
    border-bottom: 1px solid var(--b1);
  }
  .pg-enc-video-tab {
    flex: 1; padding: 9px 12px; border: none; background: transparent;
    color: var(--muted); font-family: 'Cinzel', serif; font-size: 12px;
    font-weight: 600; cursor: pointer; transition: all 0.15s;
    border-bottom: 2px solid transparent; letter-spacing: 0.3px;
  }
  .pg-enc-video-tab:hover { color: var(--text); background: rgba(167,139,250,0.04); }
  .pg-enc-video-tab.active {
    color: var(--purple); border-bottom-color: var(--purple);
    background: rgba(167,139,250,0.06);
  }
  .pg-enc-video-ref-label {
    position: absolute; bottom: 0; left: 0; right: 0;
    background: rgba(0,0,0,0.7); color: #ccc;
    font-size: 8px; font-family: 'IBM Plex Mono', monospace;
    text-align: center; padding: 1px 2px;
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }
  .pg-enc-video-ref-note {
    margin-top: 4px; font-size: 10px; color: var(--muted);
    font-family: 'IBM Plex Mono', monospace;
    font-style: italic;
  }

  /* ── Encounter Video Slot Summary ── */
  .pg-enc-video-slots {
    display: flex; flex-direction: column; gap: 6px;
  }
  .pg-enc-video-slot-row {
    display: flex; align-items: center; gap: 8px;
  }
  .pg-enc-video-slot-label {
    font-family: 'IBM Plex Mono', monospace; font-size: 9px;
    font-weight: 700; letter-spacing: 0.8px; color: var(--muted);
    width: 80px; flex-shrink: 0; text-align: right;
  }
  .pg-enc-video-slot-items {
    display: flex; gap: 6px; flex-wrap: wrap;
  }
  .pg-enc-video-slot-item {
    display: flex; align-items: center; gap: 5px;
    padding: 3px 8px 3px 3px; border-radius: 6px;
    background: rgba(167,139,250,0.08); border: 1px solid rgba(167,139,250,0.2);
    cursor: pointer; transition: all 0.15s;
  }
  .pg-enc-video-slot-item:hover {
    background: rgba(167,139,250,0.15); border-color: rgba(167,139,250,0.4);
  }
  .pg-enc-video-slot-thumb {
    width: 28px; height: 28px; border-radius: 4px; object-fit: cover;
  }
  .pg-enc-video-slot-thumb-wide {
    width: 42px; height: 28px; border-radius: 4px; object-fit: cover;
  }
  .pg-enc-video-slot-name {
    font-size: 10px; color: var(--text); font-family: 'IBM Plex Mono', monospace;
    max-width: 80px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  }
  .pg-enc-video-slot-check {
    font-size: 10px; color: var(--green, #4ade80); font-weight: 700;
  }
  .pg-enc-video-scroll-link {
    display: inline-block; margin-left: 8px; padding: 2px 8px;
    border: 1px solid rgba(167,139,250,0.25); border-radius: 4px;
    background: rgba(167,139,250,0.06); color: var(--purple);
    font-size: 10px; cursor: pointer; font-family: 'IBM Plex Mono', monospace;
    transition: all 0.15s;
  }
  .pg-enc-video-scroll-link:hover {
    background: rgba(167,139,250,0.15); border-color: rgba(167,139,250,0.4);
  }

  /* ── Weapon selector ── */
  .pg-weapon-count {
    padding: 1px 7px; border-radius: 20px;
    background: rgba(88,166,255,0.15); border: 1px solid rgba(88,166,255,0.35);
    color: var(--blue); font-size: 9px; font-weight: 700; letter-spacing: 0.5px;
  }
  .pg-weapon-grid { display: flex; flex-direction: column; gap: 8px; }
  .pg-weapon-cat-label {
    font-family: 'IBM Plex Mono', monospace; font-size: 9px; text-transform: uppercase;
    letter-spacing: 0.5px; color: #2a3840; margin-bottom: 3px;
  }
  .pg-weapon-pills { display: flex; flex-wrap: wrap; gap: 4px; }
  .pg-weapon-pill {
    padding: 3px 9px; border: 1px solid var(--b1); border-radius: 20px;
    background: transparent; color: var(--muted); font-size: 11px;
    font-family: 'Crimson Text', serif; cursor: pointer; transition: all 0.15s;
    white-space: nowrap;
  }
  .pg-weapon-pill:hover { border-color: rgba(88,166,255,0.35); color: var(--text); background: rgba(88,166,255,0.04); }
  .pg-weapon-pill.active { border-color: rgba(88,166,255,0.5); color: var(--blue); background: rgba(88,166,255,0.1); }

  /* ── Monster Selector ── */
  .pg-monster-nav {
    display: flex; align-items: center; justify-content: center; gap: 12px;
    margin-bottom: 8px;
  }
  .pg-monster-arrow {
    width: 32px; height: 32px; border-radius: 50%;
    border: 1px solid rgba(201,168,76,0.35); background: transparent;
    color: var(--gold); font-size: 18px; font-weight: 700;
    cursor: pointer; display: flex; align-items: center; justify-content: center;
    transition: all 0.15s;
  }
  .pg-monster-arrow:hover {
    border-color: rgba(201,168,76,0.65); background: rgba(201,168,76,0.08);
    color: #e8c84a;
  }
  .pg-monster-cat-display {
    display: flex; align-items: center; gap: 6px;
    min-width: 160px; justify-content: center;
  }
  .pg-monster-cat-icon { font-size: 18px; }
  .pg-monster-cat-name {
    font-family: 'Cinzel', serif; font-size: 14px; font-weight: 600;
    color: var(--gold); letter-spacing: 0.5px;
  }
  .pg-monster-cat-count {
    font-family: 'IBM Plex Mono', monospace; font-size: 11px;
    color: var(--muted);
  }

  /* Dot indicators */
  .pg-monster-dots {
    display: flex; align-items: center; justify-content: center;
    gap: 5px; margin-bottom: 10px;
  }
  .pg-monster-dot {
    width: 7px; height: 7px; border-radius: 50%;
    border: 1px solid rgba(201,168,76,0.3); background: transparent;
    cursor: pointer; padding: 0; transition: all 0.15s;
  }
  .pg-monster-dot:hover { border-color: rgba(201,168,76,0.6); background: rgba(201,168,76,0.15); }
  .pg-monster-dot.active { background: var(--gold); border-color: var(--gold); }

  /* Monster pills */
  .pg-monster-pills {
    display: flex; flex-wrap: wrap; gap: 5px; margin-bottom: 10px;
  }
  .pg-monster-pill {
    display: flex; align-items: center; gap: 5px;
    padding: 4px 10px; border: 1px solid rgba(201,168,76,0.25); border-radius: 20px;
    background: transparent; color: var(--muted); font-size: 12px;
    font-family: 'Crimson Text', serif; cursor: pointer; transition: all 0.15s;
    white-space: nowrap;
  }
  .pg-monster-pill:hover {
    border-color: rgba(201,168,76,0.5); color: var(--text);
    background: rgba(201,168,76,0.05);
  }
  .pg-monster-pill.active {
    border-color: rgba(201,168,76,0.65); color: var(--gold);
    background: rgba(201,168,76,0.12);
  }
  .pg-monster-pill-name { font-weight: 600; }
  .pg-monster-pill-cr {
    font-family: 'IBM Plex Mono', monospace; font-size: 9px;
    color: var(--muted); background: rgba(201,168,76,0.08);
    padding: 1px 5px; border-radius: 8px; letter-spacing: 0.3px;
  }
  .pg-monster-pill.active .pg-monster-pill-cr {
    color: var(--gold); background: rgba(201,168,76,0.18);
  }

  /* Info strip */
  .pg-monster-info {
    border: 1px solid rgba(201,168,76,0.2); border-radius: 10px;
    background: rgba(201,168,76,0.04); padding: 10px 12px;
  }
  .pg-monster-info-header {
    display: flex; flex-direction: column; gap: 2px; margin-bottom: 6px;
  }
  .pg-monster-info-name {
    font-family: 'Cinzel', serif; font-size: 14px; font-weight: 700;
    color: var(--gold);
  }
  .pg-monster-info-stats {
    font-family: 'IBM Plex Mono', monospace; font-size: 10px;
    color: var(--muted); letter-spacing: 0.3px;
  }
  .pg-monster-info-desc {
    font-family: 'Crimson Text', serif; font-size: 12px;
    color: var(--text); line-height: 1.5; opacity: 0.85;
  }

  /* Gold-tinted visual textarea */
  .pg-monster-visual-ta {
    background: rgba(201,168,76,0.04) !important;
    border-color: rgba(201,168,76,0.25) !important;
  }
  .pg-monster-visual-ta:focus {
    border-color: rgba(201,168,76,0.45) !important;
  }

  /* ── Magic Item Selector ── */
  .pg-item-nav {
    display: flex; align-items: center; justify-content: center; gap: 12px;
    margin-bottom: 8px;
  }
  .pg-item-arrow {
    width: 32px; height: 32px; border-radius: 50%;
    border: 1px solid rgba(88,166,255,0.35); background: transparent;
    color: var(--blue); font-size: 18px; font-weight: 700;
    cursor: pointer; display: flex; align-items: center; justify-content: center;
    transition: all 0.15s;
  }
  .pg-item-arrow:hover {
    border-color: rgba(88,166,255,0.65); background: rgba(88,166,255,0.08);
  }
  .pg-item-cat-display {
    display: flex; align-items: center; gap: 6px;
    min-width: 160px; justify-content: center;
  }
  .pg-item-cat-icon { font-size: 18px; }
  .pg-item-cat-name {
    font-family: 'Cinzel', serif; font-size: 14px; font-weight: 600;
    color: var(--blue); letter-spacing: 0.5px;
  }
  .pg-item-cat-count {
    font-family: 'IBM Plex Mono', monospace; font-size: 11px;
    color: var(--muted);
  }

  /* Dot indicators */
  .pg-item-dots {
    display: flex; align-items: center; justify-content: center;
    gap: 5px; margin-bottom: 10px;
  }
  .pg-item-dot {
    width: 7px; height: 7px; border-radius: 50%;
    border: 1px solid rgba(88,166,255,0.3); background: transparent;
    cursor: pointer; padding: 0; transition: all 0.15s;
  }
  .pg-item-dot:hover { border-color: rgba(88,166,255,0.6); background: rgba(88,166,255,0.15); }
  .pg-item-dot.active { background: var(--blue); border-color: var(--blue); }

  /* Item pills */
  .pg-item-pills {
    display: flex; flex-wrap: wrap; gap: 5px; margin-bottom: 10px;
  }
  .pg-item-pill {
    display: flex; align-items: center; gap: 5px;
    padding: 4px 10px; border: 1px solid rgba(88,166,255,0.25); border-radius: 20px;
    background: transparent; color: var(--muted); font-size: 12px;
    font-family: 'Crimson Text', serif; cursor: pointer; transition: all 0.15s;
    white-space: nowrap;
  }
  .pg-item-pill:hover {
    border-color: rgba(88,166,255,0.5); color: var(--text);
    background: rgba(88,166,255,0.05);
  }
  .pg-item-pill.active {
    border-color: rgba(88,166,255,0.65); color: var(--blue);
    background: rgba(88,166,255,0.12);
  }
  .pg-item-pill-name { font-weight: 600; }
  .pg-item-pill-rarity {
    font-family: 'IBM Plex Mono', monospace; font-size: 8px; font-weight: 600;
    padding: 1px 5px; border-radius: 8px; letter-spacing: 0.3px;
    text-transform: uppercase;
  }
  .pg-item-pill-rarity.rarity-common    { color: #8b949e; background: rgba(139,148,158,0.1); }
  .pg-item-pill-rarity.rarity-uncommon  { color: #3fb950; background: rgba(63,185,80,0.1); }
  .pg-item-pill-rarity.rarity-rare      { color: #58a6ff; background: rgba(88,166,255,0.1); }
  .pg-item-pill-rarity.rarity-very_rare { color: #bc8cff; background: rgba(188,140,255,0.1); }
  .pg-item-pill-rarity.rarity-legendary { color: #e3a93a; background: rgba(227,169,58,0.1); }
  .pg-item-pill-rarity.rarity-artifact  { color: #f47067; background: rgba(244,112,103,0.1); }

  .pg-item-pill.active .pg-item-pill-rarity { opacity: 0.9; }

  /* Info strip */
  .pg-item-info {
    border: 1px solid rgba(88,166,255,0.2); border-radius: 10px;
    background: rgba(88,166,255,0.04); padding: 10px 12px;
  }
  .pg-item-info-header {
    display: flex; flex-direction: column; gap: 2px; margin-bottom: 6px;
  }
  .pg-item-info-name {
    font-family: 'Cinzel', serif; font-size: 14px; font-weight: 700;
    color: var(--blue);
  }
  .pg-item-info-stats {
    font-family: 'IBM Plex Mono', monospace; font-size: 10px;
    color: var(--muted); letter-spacing: 0.3px; text-transform: capitalize;
  }
  .pg-item-info-desc {
    font-family: 'Crimson Text', serif; font-size: 12px;
    color: var(--text); line-height: 1.5; opacity: 0.85;
  }

  /* Blue-tinted visual textarea */
  .pg-item-visual-ta {
    background: rgba(88,166,255,0.03) !important;
    border-color: rgba(88,166,255,0.25) !important;
  }
  .pg-item-visual-ta:focus {
    border-color: rgba(88,166,255,0.45) !important;
  }

  /* ── Scene Selector ── */
  .pg-scene-nav {
    display: flex; align-items: center; justify-content: center; gap: 12px;
    margin-bottom: 8px;
  }
  .pg-scene-arrow {
    width: 32px; height: 32px; border-radius: 50%;
    border: 1px solid rgba(63,185,80,0.35); background: transparent;
    color: #3fb950; font-size: 18px; font-weight: 700;
    cursor: pointer; display: flex; align-items: center; justify-content: center;
    transition: all 0.15s;
  }
  .pg-scene-arrow:hover {
    border-color: rgba(63,185,80,0.65); background: rgba(63,185,80,0.08);
    color: #56d364;
  }
  .pg-scene-cat-display {
    display: flex; align-items: center; gap: 6px;
    min-width: 160px; justify-content: center;
  }
  .pg-scene-cat-icon { font-size: 18px; }
  .pg-scene-cat-name {
    font-family: 'Cinzel', serif; font-size: 14px; font-weight: 600;
    color: #3fb950; letter-spacing: 0.5px;
  }
  .pg-scene-cat-count {
    font-family: 'IBM Plex Mono', monospace; font-size: 11px;
    color: var(--muted);
  }

  /* Dot indicators */
  .pg-scene-dots {
    display: flex; align-items: center; justify-content: center;
    gap: 5px; margin-bottom: 10px;
  }
  .pg-scene-dot {
    width: 7px; height: 7px; border-radius: 50%;
    border: 1px solid rgba(63,185,80,0.3); background: transparent;
    cursor: pointer; padding: 0; transition: all 0.15s;
  }
  .pg-scene-dot:hover { border-color: rgba(63,185,80,0.6); background: rgba(63,185,80,0.15); }
  .pg-scene-dot.active { background: #3fb950; border-color: #3fb950; }

  /* Scene pills */
  .pg-scene-pills {
    display: flex; flex-wrap: wrap; gap: 5px; margin-bottom: 10px;
  }
  .pg-scene-pill {
    display: flex; align-items: center; gap: 5px;
    padding: 4px 10px; border: 1px solid rgba(63,185,80,0.25); border-radius: 20px;
    background: transparent; color: var(--muted); font-size: 12px;
    font-family: 'Crimson Text', serif; cursor: pointer; transition: all 0.15s;
    white-space: nowrap;
  }
  .pg-scene-pill:hover {
    border-color: rgba(63,185,80,0.5); color: var(--text);
    background: rgba(63,185,80,0.05);
  }
  .pg-scene-pill.active {
    border-color: rgba(63,185,80,0.65); color: #3fb950;
    background: rgba(63,185,80,0.12);
  }
  .pg-scene-pill-name { font-weight: 600; }
  .pg-scene-pill-mood {
    font-family: 'IBM Plex Mono', monospace; font-size: 9px;
    color: var(--muted); background: rgba(63,185,80,0.08);
    padding: 1px 5px; border-radius: 8px; letter-spacing: 0.3px;
    font-style: italic;
  }
  .pg-scene-pill.active .pg-scene-pill-mood {
    color: #3fb950; background: rgba(63,185,80,0.18);
  }

  /* Info strip */
  .pg-scene-info {
    border: 1px solid rgba(63,185,80,0.2); border-radius: 10px;
    background: rgba(63,185,80,0.04); padding: 10px 12px;
  }
  .pg-scene-info-header {
    display: flex; flex-direction: column; gap: 2px; margin-bottom: 6px;
  }
  .pg-scene-info-name {
    font-family: 'Cinzel', serif; font-size: 14px; font-weight: 700;
    color: #3fb950;
  }
  .pg-scene-info-stats {
    font-family: 'IBM Plex Mono', monospace; font-size: 10px;
    color: var(--muted); letter-spacing: 0.3px; text-transform: capitalize;
  }
  .pg-scene-info-desc {
    font-family: 'Crimson Text', serif; font-size: 12px;
    color: var(--text); line-height: 1.5; opacity: 0.85;
  }

  /* Green-tinted visual textarea */
  .pg-scene-visual-ta {
    background: rgba(63,185,80,0.04) !important;
    border-color: rgba(63,185,80,0.25) !important;
  }
  .pg-scene-visual-ta:focus {
    border-color: rgba(63,185,80,0.45) !important;
  }

  /* ── Encounter Builder ── */
  .pg-enc-card {
    border-color: rgba(240,136,62,0.2);
    background: linear-gradient(135deg, rgba(240,136,62,0.03) 0%, rgba(248,81,73,0.02) 100%);
  }

  .pg-enc-row-header {
    display: flex; align-items: center; justify-content: space-between;
    margin-bottom: 6px; margin-top: 8px;
  }
  .pg-enc-row-header:first-of-type { margin-top: 0; }
  .pg-enc-row-title {
    font-family: 'Cinzel', serif; font-size: 11px; font-weight: 600;
    color: #f0883e; letter-spacing: 0.5px; text-transform: uppercase;
  }
  .pg-enc-count-ctl {
    display: flex; align-items: center; gap: 6px;
  }
  .pg-enc-count-btn {
    width: 22px; height: 22px; border-radius: 50%;
    border: 1px solid rgba(240,136,62,0.35); background: transparent;
    color: #f0883e; font-size: 14px; font-weight: 700;
    cursor: pointer; display: flex; align-items: center; justify-content: center;
    transition: all 0.15s; padding: 0; line-height: 1;
  }
  .pg-enc-count-btn:hover:not(:disabled) {
    border-color: rgba(240,136,62,0.65); background: rgba(240,136,62,0.08);
  }
  .pg-enc-count-btn:disabled { opacity: 0.3; cursor: default; }
  .pg-enc-count-val {
    font-family: 'IBM Plex Mono', monospace; font-size: 13px;
    color: #f0883e; min-width: 14px; text-align: center; font-weight: 600;
  }

  .pg-enc-slots {
    display: grid; gap: 8px;
    margin-bottom: 10px;
  }
  .pg-enc-slot {
    border: 1px solid var(--b1); border-radius: 10px;
    padding: 8px; text-align: center; transition: all 0.15s;
  }
  .pg-enc-slot.picking {
    border-color: rgba(240,136,62,0.5); background: rgba(240,136,62,0.06);
  }
  .pg-enc-slot-empty {
    display: flex; flex-direction: column; align-items: center; gap: 4px;
    width: 100%; padding: 14px 4px; border: 1px dashed rgba(240,136,62,0.3);
    border-radius: 8px; background: transparent; color: var(--muted);
    cursor: pointer; font-family: 'Crimson Text', serif; font-size: 11px;
    transition: all 0.15s;
  }
  .pg-enc-slot-empty:hover {
    border-color: rgba(240,136,62,0.5); color: #f0883e;
    background: rgba(240,136,62,0.04);
  }
  .pg-enc-slot-icon { font-size: 22px; opacity: 0.6; }

  .pg-enc-slot-filled {
    position: relative; cursor: pointer;
    border: 1px solid rgba(240,136,62,0.35); border-radius: 8px;
    overflow: hidden; transition: all 0.15s;
  }
  .pg-enc-slot-filled:hover { border-color: rgba(240,136,62,0.6); }
  .pg-enc-thumb {
    width: 100%; aspect-ratio: 1; object-fit: cover; display: block;
    border-radius: 7px 7px 0 0;
  }
  .pg-enc-slot-name {
    display: block; padding: 3px 4px; font-family: 'Crimson Text', serif;
    font-size: 10px; color: #f0883e; white-space: nowrap;
    overflow: hidden; text-overflow: ellipsis; text-align: center;
  }
  .pg-enc-slot-x {
    position: absolute; top: 2px; right: 2px;
    width: 16px; height: 16px; border-radius: 50%;
    border: none; background: rgba(0,0,0,0.7); color: #ccc;
    font-size: 9px; cursor: pointer; display: flex;
    align-items: center; justify-content: center;
    opacity: 0; transition: opacity 0.15s;
  }
  .pg-enc-slot-filled:hover .pg-enc-slot-x { opacity: 1; }
  .pg-enc-slot-x:hover { background: rgba(248,81,73,0.9); color: #fff; }

  /* Wide scene slot */
  .pg-enc-slot-empty-wide { flex-direction: row; gap: 8px; padding: 10px 14px; }
  .pg-enc-slot-wide { display: flex; flex-direction: row; align-items: center; gap: 8px; }
  .pg-enc-thumb-wide { width: 80px; height: 50px; aspect-ratio: auto; border-radius: 6px 0 0 6px; flex-shrink: 0; }
  .pg-enc-slot-wide .pg-enc-slot-name { text-align: left; padding: 0; flex: 1; }
  .pg-enc-slot-wide .pg-enc-slot-x { position: static; opacity: 1; flex-shrink: 0; }

  /* History picker */
  .pg-enc-picker {
    border: 1px solid rgba(240,136,62,0.2); border-radius: 10px;
    background: rgba(240,136,62,0.03); padding: 10px; margin-top: 6px;
  }
  .pg-enc-picker-label {
    font-family: 'Crimson Text', serif; font-size: 12px; color: #f0883e;
    margin-bottom: 8px; font-style: italic;
  }
  .pg-enc-picker-grid {
    display: flex; flex-wrap: wrap; gap: 5px; max-height: 180px;
    overflow-y: auto; margin-bottom: 8px;
  }
  .pg-enc-picker-thumb {
    width: 54px; height: 54px; border-radius: 6px; overflow: hidden;
    border: 2px solid transparent; cursor: pointer; padding: 0;
    background: transparent; position: relative; transition: all 0.15s;
  }
  .pg-enc-picker-thumb img {
    width: 100%; height: 100%; object-fit: cover; display: block;
  }
  .pg-enc-picker-thumb:hover {
    border-color: rgba(240,136,62,0.6);
    transform: scale(1.05);
  }
  .pg-enc-picker-thumb.tagged {
    border-color: rgba(240,136,62,0.3);
  }
  .pg-enc-picker-thumb.tagged:hover {
    border-color: #f0883e;
  }
  .pg-enc-picker-tag {
    position: absolute; bottom: 0; left: 0; right: 0;
    background: rgba(0,0,0,0.75); color: #f0883e;
    font-family: 'IBM Plex Mono', monospace; font-size: 7px;
    padding: 1px 3px; text-align: center; white-space: nowrap;
    overflow: hidden; text-overflow: ellipsis;
  }
  .pg-enc-picker-divider {
    width: 100%; font-family: 'IBM Plex Mono', monospace; font-size: 9px;
    color: var(--muted); text-align: center; padding: 4px 0;
    border-top: 1px solid var(--b1); margin-top: 2px;
  }
  .pg-enc-picker-empty {
    font-family: 'Crimson Text', serif; font-size: 12px;
    color: var(--muted); font-style: italic; padding: 12px; text-align: center;
  }
  .pg-enc-picker-cancel {
    display: block; margin: 0 auto; padding: 3px 14px;
    border: 1px solid rgba(240,136,62,0.3); border-radius: 12px;
    background: transparent; color: var(--muted);
    font-family: 'Crimson Text', serif; font-size: 11px;
    cursor: pointer; transition: all 0.15s;
  }
  .pg-enc-picker-cancel:hover {
    border-color: rgba(240,136,62,0.5); color: #f0883e;
  }
  .pg-enc-picker-header {
    display: flex; justify-content: space-between; align-items: center;
    margin-bottom: 8px; flex-wrap: wrap; gap: 6px;
  }
  .pg-enc-picker-tabs {
    display: flex; gap: 4px;
  }
  .pg-enc-tab {
    padding: 3px 10px; border-radius: 10px;
    border: 1px solid rgba(240,136,62,0.25); background: transparent;
    color: var(--muted); font-family: 'IBM Plex Mono', monospace; font-size: 10px;
    cursor: pointer; transition: all 0.15s;
  }
  .pg-enc-tab:hover { border-color: rgba(240,136,62,0.5); color: #f0883e; }
  .pg-enc-tab.active {
    background: rgba(240,136,62,0.15); border-color: #f0883e; color: #f0883e;
  }
  .pg-enc-tab-upload {
    border-color: rgba(100,200,120,0.3); color: rgba(100,200,120,0.7);
  }
  .pg-enc-tab-upload:hover {
    border-color: rgba(100,200,120,0.6); color: #68c878;
  }

  /* Multi-ref image chips for animate panel */
  .pg-anim-refs {
    display: flex; flex-wrap: wrap; gap: 6px; align-items: center;
  }
  .pg-anim-ref-chip {
    position: relative; width: 52px; height: 52px; border-radius: 6px;
    overflow: hidden; border: 2px solid rgba(240,136,62,0.3);
  }
  .pg-anim-ref-thumb {
    width: 100%; height: 100%; object-fit: cover; display: block;
  }
  .pg-anim-ref-x {
    position: absolute; top: 1px; right: 1px; width: 16px; height: 16px;
    border-radius: 50%; background: rgba(0,0,0,0.7); color: #f0883e;
    border: none; font-size: 9px; cursor: pointer; display: flex;
    align-items: center; justify-content: center; line-height: 1;
  }
  .pg-anim-ref-add {
    width: 52px; height: 52px; border-radius: 6px;
    border: 2px dashed rgba(240,136,62,0.25); background: transparent;
    color: var(--muted); font-size: 11px; cursor: pointer;
    display: flex; align-items: center; justify-content: center;
    transition: all 0.15s;
  }
  .pg-anim-ref-add:hover {
    border-color: rgba(240,136,62,0.5); color: #f0883e;
  }
  .pg-btn-sm {
    padding: 2px 8px; font-size: 11px; border-radius: 8px;
    border: 1px solid rgba(240,136,62,0.3); background: transparent;
    color: var(--muted); cursor: pointer; transition: all 0.15s;
  }
  .pg-btn-sm:hover { border-color: rgba(240,136,62,0.5); color: #f0883e; }

  /* Engagement textarea */
  .pg-enc-engagement-ta {
    background: rgba(240,136,62,0.03) !important;
    border-color: rgba(240,136,62,0.25) !important;
  }
  .pg-enc-engagement-ta:focus {
    border-color: rgba(240,136,62,0.45) !important;
  }

  /* Encounter prompt textarea */
  .pg-enc-prompt-ta {
    background: rgba(240,136,62,0.03) !important;
    border-color: rgba(240,136,62,0.2) !important;
  }
  .pg-enc-prompt-ta:focus {
    border-color: rgba(240,136,62,0.4) !important;
  }

  /* Artist inheritance note */
  .pg-enc-artist-note {
    font-family: 'IBM Plex Mono', monospace; font-size: 10px;
    color: var(--muted); padding: 6px 12px;
    border-left: 2px solid rgba(240,136,62,0.3);
    margin: 4px 0 8px 0; font-style: italic;
  }

  /* ── Battle Arena Panel ── */
  .pg-battle-card {
    border: 1px solid rgba(248,81,73,0.25); border-radius: 14px;
    background: linear-gradient(135deg, rgba(248,81,73,0.04) 0%, rgba(227,169,58,0.03) 100%);
    padding: 18px 20px; margin-top: 16px;
  }
  .pg-battle-header {
    display: flex; align-items: center; gap: 12px; margin-bottom: 14px;
  }
  .pg-battle-icon { font-size: 26px; opacity: 0.7; }
  .pg-battle-title {
    font-family: 'Cinzel', serif; font-size: 14px; font-weight: 600;
    color: var(--danger); letter-spacing: 0.5px;
  }
  .pg-battle-sub { font-size: 11px; color: var(--muted); margin-top: 2px; font-style: italic; }

  /* Slots */
  .pg-battle-slots {
    display: flex; align-items: center; gap: 10px; margin-bottom: 12px;
  }
  .pg-battle-slot {
    flex: 1; display: flex; flex-direction: column; align-items: center; gap: 6px;
  }
  .pg-battle-slot-label {
    font-family: 'IBM Plex Mono', monospace; font-size: 10px; text-transform: uppercase;
    letter-spacing: 1px; color: var(--muted);
  }
  .pg-battle-slot-preview {
    position: relative; width: 100%; aspect-ratio: 1; border-radius: 10px;
    border: 2px solid rgba(248,81,73,0.35); overflow: hidden;
  }
  .pg-battle-slot-preview img {
    width: 100%; height: 100%; object-fit: cover; display: block;
  }
  .pg-battle-slot-clear {
    position: absolute; top: 4px; right: 4px;
    background: rgba(0,0,0,0.7); border: none; color: var(--muted);
    border-radius: 50%; width: 22px; height: 22px; font-size: 11px;
    cursor: pointer; display: flex; align-items: center; justify-content: center;
  }
  .pg-battle-slot-clear:hover { color: var(--danger); }
  .pg-battle-slot-empty {
    width: 100%; aspect-ratio: 1; border: 2px dashed var(--b2); border-radius: 10px;
    display: flex; align-items: center; justify-content: center;
    font-size: 28px; color: var(--muted); cursor: pointer; transition: all 0.15s;
    background: var(--surf2);
  }
  .pg-battle-slot-empty:hover {
    border-color: rgba(248,81,73,0.4); color: var(--danger); background: rgba(248,81,73,0.04);
  }
  .pg-battle-slot-actions {
    display: flex; gap: 4px;
  }
  .pg-battle-slot-action {
    padding: 3px 8px; border: 1px solid var(--b1); border-radius: 4px;
    background: transparent; color: var(--muted); font-size: 10px;
    font-family: 'IBM Plex Mono', monospace; cursor: pointer; transition: all 0.15s;
  }
  .pg-battle-slot-action:hover { border-color: rgba(248,81,73,0.4); color: var(--danger); }
  .pg-battle-vs {
    font-family: 'Cinzel', serif; font-size: 18px; font-weight: 700;
    color: var(--danger); opacity: 0.6; padding-top: 18px;
  }

  /* History picker */
  .pg-battle-picker {
    background: var(--surf2); border: 1px solid var(--b1); border-radius: 8px;
    padding: 10px 12px; margin-bottom: 12px;
  }
  .pg-battle-picker-label {
    font-family: 'IBM Plex Mono', monospace; font-size: 10px; color: var(--muted);
    margin-bottom: 8px; text-transform: uppercase; letter-spacing: 0.5px;
  }
  .pg-battle-picker-grid { display: flex; flex-wrap: wrap; gap: 6px; }

  /* Mode toggles */
  .pg-battle-modes { margin-bottom: 10px; }
  .pg-battle-mode-row { display: flex; gap: 4px; margin-bottom: 6px; }
  .pg-battle-mode-btn {
    flex: 1; padding: 6px 8px; border: 1px solid var(--b2); border-radius: 6px;
    background: transparent; color: var(--muted); font-size: 11px;
    font-family: 'IBM Plex Mono', monospace; cursor: pointer; transition: all 0.15s;
    text-align: center;
  }
  .pg-battle-mode-btn:hover { border-color: rgba(248,81,73,0.4); color: var(--text); }
  .pg-battle-mode-btn.active {
    border-color: rgba(248,81,73,0.5); color: var(--danger);
    background: rgba(248,81,73,0.08);
  }
  .pg-battle-mode-note {
    font-size: 10px; color: var(--muted); font-family: 'IBM Plex Mono', monospace;
    font-style: italic; line-height: 1.5;
  }

  /* Model + duration row */
  .pg-battle-row { display: flex; gap: 10px; align-items: flex-start; margin-top: 8px; }

  /* Battle preset pills (red tint) */
  .pg-preset-pill.battle:hover { color: var(--danger); border-color: rgba(248,81,73,0.4); background: rgba(248,81,73,0.06); }
  .pg-preset-pill.battle.active { color: var(--danger); border-color: rgba(248,81,73,0.5); background: rgba(248,81,73,0.1); }

  /* Fight button */
  .pg-battle-btn {
    width: 100%; margin-top: 12px; padding: 11px;
    border: 1px solid rgba(248,81,73,0.4); border-radius: 8px;
    background: rgba(248,81,73,0.1); color: var(--danger);
    font-family: 'Cinzel', serif; font-size: 13px; font-weight: 600;
    cursor: pointer; letter-spacing: 0.5px; transition: all 0.15s;
    display: flex; align-items: center; justify-content: center; gap: 8px;
  }
  .pg-battle-btn:hover:not(:disabled) {
    background: rgba(248,81,73,0.18); border-color: rgba(248,81,73,0.65);
    box-shadow: 0 0 14px rgba(248,81,73,0.1);
  }
  .pg-battle-btn:disabled { opacity: 0.45; cursor: default; }

  /* Composite preview */
  .pg-battle-composite { margin-top: 12px; }
  .pg-battle-composite-img {
    width: 100%; border-radius: 10px; border: 1px solid rgba(248,81,73,0.25);
    display: block; margin-top: 4px;
  }

  /* ── Library Modal ── */
  .pg-lm-backdrop {
    position: fixed; inset: 0; z-index: 9000;
    background: rgba(0,0,0,0.7); backdrop-filter: blur(4px);
    display: flex; align-items: center; justify-content: center;
  }
  .pg-lm-modal {
    width: 95vw; max-width: 1100px; max-height: 85vh;
    background: var(--surf); border: 1px solid var(--b2); border-radius: 14px;
    display: flex; flex-direction: column; overflow: hidden;
    box-shadow: 0 16px 64px rgba(0,0,0,0.6);
  }
  .pg-lm-header {
    display: flex; align-items: center; justify-content: space-between;
    padding: 14px 18px; border-bottom: 1px solid var(--b1);
  }
  .pg-lm-title {
    font-family: 'Cinzel', serif; font-size: 16px; font-weight: 600; color: var(--gold);
  }
  .pg-lm-close {
    background: none; border: 1px solid var(--b2); border-radius: 6px;
    color: var(--muted); font-size: 14px; width: 28px; height: 28px;
    cursor: pointer; display: flex; align-items: center; justify-content: center;
  }
  .pg-lm-close:hover { color: var(--danger); border-color: rgba(248,81,73,0.4); }

  .pg-lm-filters {
    display: flex; flex-wrap: wrap; gap: 6px; padding: 10px 18px;
    border-bottom: 1px solid var(--b1); align-items: center;
  }
  .pg-lm-search {
    flex: 1; min-width: 160px; padding: 5px 10px;
    border: 1px solid var(--b1); border-radius: 6px;
    background: var(--surf2); color: var(--text);
    font-family: 'Crimson Text', serif; font-size: 13px; outline: none;
  }
  .pg-lm-search:focus { border-color: var(--b2); }
  .pg-lm-search::placeholder { color: var(--muted); font-style: italic; }
  .pg-lm-sort {
    padding: 4px 10px; border: 1px solid var(--b2); border-radius: 6px;
    background: transparent; color: var(--muted); font-size: 11px;
    font-family: 'IBM Plex Mono', monospace; cursor: pointer;
  }
  .pg-lm-sort:hover { color: var(--text); border-color: #3a4a5a; }
  .pg-lm-clear {
    padding: 4px 10px; border: 1px dashed var(--b2); border-radius: 6px;
    background: transparent; color: var(--muted); font-size: 11px;
    font-family: 'IBM Plex Mono', monospace; cursor: pointer;
  }
  .pg-lm-clear:hover { color: var(--danger); border-color: rgba(248,81,73,0.3); }

  .pg-lm-body {
    flex: 1; overflow-y: auto; padding: 14px 18px;
    scrollbar-width: thin; scrollbar-color: var(--b2) transparent;
  }
  .pg-lm-loading, .pg-lm-empty {
    display: flex; align-items: center; justify-content: center; gap: 8px;
    min-height: 200px; color: var(--muted); font-size: 14px; font-style: italic;
  }
  .pg-lm-grid {
    display: grid; grid-template-columns: repeat(auto-fill, minmax(155px, 1fr)); gap: 10px;
  }
  .pg-lm-card {
    position: relative; border: 2px solid var(--b1); border-radius: 10px;
    overflow: hidden; cursor: pointer; transition: all 0.15s; background: var(--surf2);
  }
  .pg-lm-card:hover { border-color: var(--b2); }
  .pg-lm-card.selected { border-color: rgba(88,166,255,0.7); background: rgba(88,166,255,0.06); }
  .pg-lm-card-img { width: 100%; aspect-ratio: 1; object-fit: cover; display: block; }
  .pg-lm-card-info {
    padding: 5px 7px; display: flex; flex-direction: column; gap: 2px;
  }
  .pg-lm-card-model {
    font-family: 'IBM Plex Mono', monospace; font-size: 9px; color: var(--blue);
    text-transform: uppercase; letter-spacing: 0.3px;
  }
  .pg-lm-card-prompt {
    font-size: 10px; color: var(--muted); line-height: 1.3;
    overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  }
  .pg-lm-card-check {
    position: absolute; top: 6px; right: 6px;
    width: 22px; height: 22px; border-radius: 50%;
    background: rgba(88,166,255,0.9); color: #fff;
    font-size: 13px; font-weight: 700;
    display: flex; align-items: center; justify-content: center;
  }

  .pg-lm-pagination {
    display: flex; align-items: center; justify-content: center; gap: 12px;
    padding: 8px 18px; border-top: 1px solid var(--b1);
  }
  .pg-lm-page-info {
    font-family: 'IBM Plex Mono', monospace; font-size: 11px; color: var(--muted);
  }

  .pg-lm-footer {
    display: flex; align-items: center; justify-content: space-between;
    padding: 12px 18px; border-top: 1px solid var(--b1);
  }
  .pg-lm-sel-count {
    font-family: 'IBM Plex Mono', monospace; font-size: 11px; color: var(--muted);
  }
  .pg-lm-footer-actions { display: flex; gap: 8px; }
`;
