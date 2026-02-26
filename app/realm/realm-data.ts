// ─── Realm-Specific Data ─────────────────────────────────────────────────────
// Moods, artists, motion presets, models, settings, lighting for Romance Realm

import { Artist, ArtistTab, ARTIST_TABS, buildStyleFragment } from "@/lib/artists";
import { SHOT_TYPES, getHeritageKeywords } from "@/lib/forge-data";

export { SHOT_TYPES, buildStyleFragment };

// ─── Moods ───────────────────────────────────────────────────────────────────

export const REALM_MOODS: Record<string, { label: string; icon: string; keywords: string }> = {
  alluring:     { label: "Alluring",      icon: "💋", keywords: "alluring, smoldering, magnetic presence" },
  romantic:     { label: "Romantic",       icon: "🌹", keywords: "romantic atmosphere, soft intimate lighting, tender" },
  charged:      { label: "Charged",        icon: "⚡", keywords: "electric tension, charged moment, anticipation" },
  ethereal:     { label: "Ethereal",       icon: "🌙", keywords: "ethereal, luminous, otherworldly beauty" },
  passionate:   { label: "Passionate",     icon: "🔥", keywords: "passionate, intense, heat and desire" },
  "dark-romance": { label: "Dark Romance", icon: "🖤", keywords: "dark romantic, gothic atmosphere, dangerous beauty" },
  regal:        { label: "Regal",          icon: "👑", keywords: "regal, commanding presence, noble bearing" },
  natural:      { label: "Natural",        icon: "🌿", keywords: "natural setting, soft light, organic beauty" },
};

// ─── Realm Artists ───────────────────────────────────────────────────────────

const ROMANTASY_ARTISTS: Artist[] = [
  { id: "vallejo",   name: "Boris Vallejo",         era: "1970s–90s", tags: ["hyperrealist","fantasy","mythological"], keywords: "in the style of Boris Vallejo, hyper-realistic fantasy figures, dramatic muscle definition, gleaming skin, classic paperback fantasy cover painting", description: "Hyperrealist fantasy physiques. Gleaming skin, anatomical perfection, mythological grandeur." },
  { id: "julie-bell", name: "Julie Bell",           era: "1990s–present", tags: ["luminous","athletic","fantasy"], keywords: "in the style of Julie Bell, luminous athletic fantasy figures, hyper-real skin and muscle, dramatic romantic lighting, vibrant color palette", description: "Luminous athletic figures with incredible skin rendering. Dynamic poses, vibrant palette." },
  { id: "luis-royo", name: "Luis Royo",             era: "1980s–2000s", tags: ["dark","sensual","gothic"], keywords: "in the style of Luis Royo, dark sensual fantasy illustration, gothic romanticism, dramatic shadow and light, intimate charged atmosphere", description: "Dark sensual fantasy. Gothic romanticism with dramatic chiaroscuro and intimate atmosphere." },
  { id: "dorian-cleavenger", name: "Dorian Cleavenger", era: "1990s–present", tags: ["ethereal","feminine","soft light"], keywords: "in the style of Dorian Cleavenger, ethereal feminine fantasy art, soft dramatic lighting, luminous skin, dreamlike romantic atmosphere", description: "Ethereal feminine fantasy. Soft dramatic lighting with a dreamlike romantic quality." },
  { id: "whelan",    name: "Michael Whelan",        era: "1970s–present", tags: ["painterly","emotional","luminous"], keywords: "in the style of Michael Whelan, luminous science fiction and fantasy painting, highly detailed figure and landscape, multiple Hugo Award winning SF cover art", description: "Luminous, meticulous, emotionally resonant. Painted Asimov, King, McCaffrey, Le Guin." },
  { id: "stephanie-law", name: "Stephanie Pui-Mun Law", era: "2000s–present", tags: ["watercolor","fairy tale","delicate"], keywords: "in the style of Stephanie Pui-Mun Law, delicate watercolor fantasy illustration, fairy tale romance, soft flowing organic forms, luminous ethereal color", description: "Delicate watercolor fantasy. Fairy tale romance with flowing organic forms and ethereal color." },
  { id: "kinuko-craft", name: "Kinuko Y. Craft",   era: "1980s–present", tags: ["Old Master","fairy tale","elegant"], keywords: "in the style of Kinuko Y. Craft, Old Master technique fantasy painting, fairy tale elegance, rich jewel-toned color, ornate costume detail, romantic narrative", description: "Old Master technique meets fairy tale elegance. Rich jewel tones and ornate romantic narrative." },
];

// Pull relevant tabs from shared artists (exclude grimdark, comics — wrong vibe for Realm)
const REALM_SHARED_IDS = ["fantasy", "scifi", "misc", "anime", "photo", "games"];
const SHARED_TABS = ARTIST_TABS.filter(t => REALM_SHARED_IDS.includes(t.id));

const FINE_ART_ARTISTS: Artist[] = [
  { id: "waterhouse", name: "John William Waterhouse", era: "1880s–1910s", tags: ["Pre-Raphaelite","romantic","mythological"], keywords: "in the style of John William Waterhouse, Pre-Raphaelite romantic painting, mythological scenes, luminous feminine figures, rich saturated color, dramatic natural settings", description: "Pre-Raphaelite romantic scenes. Mythological beauty, luminous figures in dramatic natural settings." },
  { id: "mucha",      name: "Alphonse Mucha",          era: "1890s–1910s", tags: ["Art Nouveau","flowing","feminine"], keywords: "in the style of Alphonse Mucha, Art Nouveau illustration, flowing feminine figures, ornate decorative borders, soft pastel with gold, elegant organic forms", description: "Art Nouveau master. Flowing feminine figures in ornate organic compositions." },
  { id: "leighton",   name: "Edmund Blair Leighton",    era: "1880s–1920s", tags: ["medieval","chivalry","romantic"], keywords: "in the style of Edmund Blair Leighton, romantic medieval painting, chivalric scenes, warm golden light, tender emotional moments, courtly love aesthetic", description: "Romantic medieval scenes. Chivalry, tender moments, and courtly love in warm golden light." },
  { id: "klimt",      name: "Gustav Klimt",             era: "1890s–1910s", tags: ["Art Nouveau","gold leaf","ornate"], keywords: "in the style of Gustav Klimt, Art Nouveau gold leaf painting, ornate decorative pattern, symbolic figure in gold and jewel tones, Vienna Secession aesthetic", description: "The gold painter. Ornate symbolism, figures dissolving into fields of gold and pattern." },
  { id: "sargent",    name: "John Singer Sargent",      era: "1880s–1920s", tags: ["realism","intimate","brushwork"], keywords: "in the style of John Singer Sargent, painterly realism portrait, confident virtuoso brushwork, intimate character study, dramatic natural light, elegant composition", description: "Painterly realism at its peak. Virtuoso brushwork, intimate portraits, dramatic natural light." },
];

export const REALM_ARTIST_TABS: ArtistTab[] = [
  { id: "romantasy", label: "Romantasy",  icon: "🌹", color: "#e879a0", description: "Romantic fantasy, sensual, mythological", artists: ROMANTASY_ARTISTS },
  { id: "fine-art",  label: "Fine Art",   icon: "🎨", color: "#c9a84c", description: "Pre-Raphaelite, Art Nouveau, classical romance", artists: FINE_ART_ARTISTS },
  ...SHARED_TABS,
];

export const REALM_ALL_ARTISTS = REALM_ARTIST_TABS.flatMap(t => t.artists.map(a => ({ ...a, tabId: t.id })));

// ─── Motion Presets ──────────────────────────────────────────────────────────

export const REALM_MOTION_PRESETS = [
  { id: "hair-fabric", label: "Hair & Fabric",  icon: "💨", prompt: "hair and clothing moving in gentle breeze" },
  { id: "eyes-alive",  label: "Eyes Alive",     icon: "👁", prompt: "eyes blinking naturally, subtle facial movement, breathing" },
  { id: "magic-glow",  label: "Magic Glow",     icon: "✨", prompt: "soft magical light pulsing, ethereal energy drifting" },
  { id: "atmospheric", label: "Atmospheric",     icon: "🌹", prompt: "warm light shifting, ambient particles, romantic atmosphere" },
  { id: "ethereal",    label: "Ethereal",        icon: "💫", prompt: "translucent wisps drifting, supernatural shimmer" },
];

// ─── Realm Models (subset) ───────────────────────────────────────────────────

export const REALM_MODELS = [
  { id: "imagen4",        label: "Imagen 4",          cost: "~$0.040", note: "best for scenes", star: true },
  { id: "flux-pro-ultra", label: "FLUX 1.1 Pro Ultra", cost: "~$0.060", note: "best portraits" },
  { id: "ideogram-v3",    label: "Ideogram V3",       cost: "~$0.080", note: "stylized" },
  { id: "flux-pro",       label: "FLUX 1.1 Pro",      cost: "~$0.040", note: "fast" },
];

export const REALM_VIDEO_MODELS = [
  { id: "wan-2.2",       label: "WAN 2.2",        note: "fast" },
  { id: "kling-2.6-pro", label: "Kling 2.6 Pro",  note: "quality" },
  { id: "kling-3.0",     label: "Kling 3.0",      note: "latest" },
];

// ─── Scene Data ──────────────────────────────────────────────────────────────

export const SCENE_TYPES: Record<string, { label: string; icon: string; template: string }> = {
  "first-meeting":     { label: "First Meeting",            icon: "🤝", template: "two figures, first encounter, tension and awareness, eyes meeting" },
  "enemies-tension":   { label: "Enemies to Lovers Tension", icon: "⚔️", template: "two figures facing each other, charged hostile tension, barely contained conflict" },
  "charged-convo":     { label: "Charged Conversation",     icon: "💬", template: "intimate conversation, close proximity, emotional intensity" },
  "moonlit-moment":    { label: "Moonlit Moment",           icon: "🌙", template: "romantic scene, moonlit, quiet intimate moment" },
  "court-intrigue":    { label: "Court Intrigue",           icon: "👑", template: "court setting, political tension, glamour and danger" },
  "creature-encounter":{ label: "Creature Encounter",       icon: "🐉", template: "figure and creature, complex dynamic, neither fully threatening" },
  "magic-scene":       { label: "Magic Scene",              icon: "✨", template: "magical energy, spell casting or magical phenomenon, wonder and power" },
  // Romantasy situations
  "warm-embrace":      { label: "Warm Embrace",             icon: "🫂", template: "two figures in a tender embrace, arms wrapped around each other, foreheads touching, warmth and safety" },
  "cuddling-in-bed":   { label: "Cuddling in Bed",          icon: "🛏️", template: "two figures tangled together in soft bedsheets, lazy morning light, intimate comfortable closeness, half-asleep warmth" },
  "almost-kiss":       { label: "Almost Kiss",              icon: "💋", template: "two figures inches apart, breath mingling, lips almost touching, unbearable tension, neither pulling away" },
  "dance-together":    { label: "Dancing Together",          icon: "💃", template: "two figures dancing closely, one hand on waist, elegant movement, eyes locked, the room forgotten" },
  "healing-wounds":    { label: "Healing Their Wounds",      icon: "🩹", template: "one figure gently tending to the other's injuries, careful hands, vulnerability and trust, soft worried expression" },
  "caught-in-rain":    { label: "Caught in the Rain",        icon: "🌧️", template: "two figures drenched in rainfall, clothes clinging, hair wet, laughing or staring intensely, electric and alive" },
  "forehead-kiss":     { label: "Forehead Kiss",             icon: "😘", template: "one figure pressing a gentle kiss to the other's forehead, protective tenderness, eyes closed, quiet devotion" },
  "pinned-against-wall":{ label: "Pinned Against a Wall",   icon: "🔥", template: "one figure bracing the other against a stone wall, close bodies, intense eye contact, charged dangerous proximity" },
  "stargazing":        { label: "Stargazing Together",       icon: "🌌", template: "two figures lying side by side under a vast starry sky, shoulders touching, peaceful intimacy, shared wonder" },
  "jealous-confession":{ label: "Jealous Confession",        icon: "💢", template: "two figures in heated emotional confrontation, one confessing feelings through anger, raw vulnerability breaking through" },
  "custom":            { label: "Custom Scene",             icon: "📖", template: "" },
};

export const SCENE_SETTINGS: Record<string, string> = {
  "dark-forest":       "dark enchanted forest, ancient twisted trees, shafts of moonlight through canopy",
  "moonlit-balcony":   "moonlit marble balcony overlooking a vast landscape, night sky full of stars",
  "throne-room":       "grand throne room, vaulted stone ceiling, banners, dramatic torchlight",
  "ancient-library":   "vast ancient library, towering bookshelves, floating candles, dust motes",
  "enchanted-garden":  "enchanted garden at twilight, glowing flowers, fireflies, winding paths",
  "sea-cliff":         "dramatic sea cliff at sunset, crashing waves below, wind in hair",
  "underground-court": "underground fae court, bioluminescent cavern, crystal formations, otherworldly",
  "misty-highlands":   "misty highland moors, rolling fog, standing stones, dramatic sky",
  "ruined-castle":     "ruined castle at dusk, ivy-covered walls, broken towers, romantic decay",
};

export const SCENE_LIGHTING: Record<string, string> = {
  candlelight:     "warm candlelight, flickering shadows, intimate golden glow",
  moonlight:       "cool moonlight, silver-blue illumination, dramatic shadows",
  "golden-hour":   "golden hour sunlight, warm amber glow, long shadows, rich color",
  firelight:       "firelight, dancing orange and red glow, dramatic rim light",
  "ethereal-glow": "ethereal magical glow, soft luminous light from no source, otherworldly",
  "dramatic-shadow":"dramatic chiaroscuro, deep shadows, single strong light source",
};

// ─── Prompt Builders ─────────────────────────────────────────────────────────

export function buildRealmPrompt(opts: {
  archetype?: { promptKeywords: string };
  shotType: string;
  moods: string[];
  artists: string[];
  customInput: string;
  heritage?: string;
  heritageOverride?: string;
  faceDescription?: string;
}): string {
  const subject = opts.archetype?.promptKeywords ?? "fantasy character";
  const shot = SHOT_TYPES[opts.shotType] ?? SHOT_TYPES["three-quarter"];
  const moodPrefix = opts.moods
    .map(m => REALM_MOODS[m]?.keywords)
    .filter(Boolean)
    .join(", ");
  const artistSuffix = buildStyleFragment(opts.artists);
  const heritageStr = opts.heritageOverride?.trim() ? opts.heritageOverride.trim() : getHeritageKeywords(opts.heritage ?? "");
  const faceStr = opts.faceDescription ? `face resemblance: ${opts.faceDescription}` : "";

  return [moodPrefix, subject, heritageStr, faceStr, shot, opts.customInput?.trim(), artistSuffix]
    .filter(Boolean)
    .join(", ");
}

export function buildScenePrompt(opts: {
  sceneType: string;
  char1?: { promptKeywords: string };
  char2?: { promptKeywords: string };
  setting: string;
  moods: string[];
  lighting: string;
  details: string;
}): string {
  const template = SCENE_TYPES[opts.sceneType]?.template || opts.details;
  const c1 = opts.char1?.promptKeywords ?? "fantasy figure";
  const c2 = opts.char2?.promptKeywords ?? "";
  const settingDesc = SCENE_SETTINGS[opts.setting] ?? opts.setting;
  const moodStr = opts.moods
    .map(m => REALM_MOODS[m]?.keywords)
    .filter(Boolean)
    .join(", ");
  const lightStr = SCENE_LIGHTING[opts.lighting] ?? "";

  return [moodStr, c1, c2 ? `with ${c2}` : "", template, settingDesc, lightStr, opts.details?.trim()]
    .filter(Boolean)
    .join(", ") + ", fantasy illustration, cinematic composition";
}

// ─── Shared CSS ──────────────────────────────────────────────────────────────

export const REALM_CSS_VARS = `
  --rose: #e879a0;
  --rose-dim: rgba(232, 121, 160, 0.15);
  --rose-border: rgba(232, 121, 160, 0.35);
  --bg: #0d0d0f; --surf: #111318; --surf2: #16181e;
  --b1: #1e2028; --b2: #282a34;
  --gold: #c9a84c; --gold2: rgba(201,168,76,0.15);
  --blue: #58a6ff; --text: #c9d1d9; --muted: #50606e;
  --danger: #f85149; --green: #56d364; --purple: #a78bfa;
`;
