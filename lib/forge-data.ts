// ─── Forge shared data (used by Playground and Character Forge) ──────────────

// ─── Vibe / Tone Modifiers ───────────────────────────────────────────────────

export type Vibe = {
  id: string;
  label: string;
  emoji: string;
  prefix: string;
  description: string;
};

export const VIBES: Vibe[] = [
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

// ─── Heritage / Skin Tone ────────────────────────────────────────────────────

export interface Heritage {
  id: string;
  label: string;
  emoji: string;
  keywords: string;
  description: string;
}

export const HERITAGE_OPTIONS: Heritage[] = [
  { id: "", label: "Unspecified", emoji: "🌐", keywords: "", description: "Let the model decide — defaults to whatever the style/artist suggests." },
  { id: "nordic", label: "Nordic", emoji: "❄️", keywords: "pale skin, light features, northern European heritage", description: "Pale complexion, light eyes and hair typical of Northern European ancestry." },
  { id: "mediterranean", label: "Mediterranean", emoji: "🌊", keywords: "olive skin tone, warm Mediterranean features, dark eyes", description: "Olive-toned skin, dark eyes — Southern European, Greek, Italian, Spanish." },
  { id: "middle-eastern", label: "Middle Eastern", emoji: "🌙", keywords: "warm olive skin, dark expressive eyes, Middle Eastern features", description: "Warm olive complexion, strong dark eyes — Arabic, Persian, Levantine heritage." },
  { id: "west-african", label: "West African", emoji: "🌍", keywords: "deep ebony skin, rich dark complexion, West African features", description: "Deep ebony complexion — West and Central African heritage." },
  { id: "east-african", label: "East African", emoji: "🦁", keywords: "rich dark brown skin, East African features, elegant bone structure", description: "Rich dark brown skin, often with distinctive elegant bone structure — Ethiopian, Somali, Kenyan heritage." },
  { id: "south-asian", label: "South Asian", emoji: "🪔", keywords: "warm brown skin tone, South Asian features, dark eyes and hair", description: "Warm brown complexion — Indian, Pakistani, Sri Lankan, Bangladeshi heritage." },
  { id: "east-asian", label: "East Asian", emoji: "🏮", keywords: "golden skin tone, East Asian features, dark straight hair", description: "Golden to light complexion — Chinese, Japanese, Korean heritage." },
  { id: "southeast-asian", label: "Southeast Asian", emoji: "🌴", keywords: "warm golden brown skin, Southeast Asian features, dark eyes", description: "Warm golden-brown complexion — Thai, Vietnamese, Filipino, Indonesian heritage." },
  { id: "indigenous", label: "Indigenous", emoji: "🦅", keywords: "warm ochre skin tone, Indigenous features, strong cheekbones", description: "Warm ochre complexion, strong features — Native American, First Nations, Aboriginal heritage." },
  { id: "latin", label: "Latin / Caribbean", emoji: "🌺", keywords: "warm brown skin, Latin American features, expressive dark eyes", description: "Warm brown complexion across a wide range — Latin American, Caribbean heritage." },
  { id: "mixed", label: "Mixed / Ambiguous", emoji: "✨", keywords: "mixed heritage, ambiguous ethnicity, universally striking features", description: "Intentionally ambiguous — universally beautiful, no single heritage dominant." },
];

export function getHeritageKeywords(id: string): string {
  return HERITAGE_OPTIONS.find(h => h.id === id)?.keywords ?? "";
}

// ─── Shot Types ──────────────────────────────────────────────────────────────

export const SHOT_TYPES: Record<string, string> = {
  "three-quarter":  "dramatic three-quarter view, below waist to above head, adventurer pose",
  "full-length":    "full length standing portrait, head to toe, confident resting stance",
  "bust":           "bust portrait, shoulders and above, intense close-up",
  "closeup-face":   "extreme close-up, face only, intense gaze, cinematic",
  "action":         "dynamic action pose, mid-combat, dramatic angle",
  "seated-throne":  "seated on throne or royal divan, regal relaxed pose, full body visible",
  "low-angle":      "low angle heroic shot, looking up at figure, monumental presence",
  "over-shoulder":  "over-shoulder shot, subject facing away, looking toward horizon or enemy",
  "vs-monster":     "full body action shot, facing enormous dragon or creature, dramatic scale contrast",
  "group":          "group composition, party of adventurers, varied poses, ensemble portrait",
};

// ─── Model Info ──────────────────────────────────────────────────────────────

export const MODEL_INFO: Record<string, { label: string; family: string; defaultSteps: number; defaultCfg: number; cost: string; note?: string }> = {
  "flux-dev":       { label: "FLUX.1 Dev",          family: "flux",      defaultSteps: 28, defaultCfg: 3.5, cost: "~$0.035" },
  "flux-schnell":   { label: "FLUX.1 Schnell",       family: "flux",      defaultSteps: 4,  defaultCfg: 0,   cost: "~$0.003" },
  "sdxl":           { label: "SDXL",                 family: "sdxl",      defaultSteps: 30, defaultCfg: 7.5, cost: "~$0.010" },
  "flux-pro":       { label: "FLUX1.1 Pro",          family: "flux-pro",  defaultSteps: 28, defaultCfg: 3.5, cost: "~$0.040", note: "aspect ratio" },
  "flux-pro-ultra": { label: "FLUX1.1 Pro Ultra",    family: "flux-pro",  defaultSteps: 28, defaultCfg: 3.5, cost: "~$0.060", note: "aspect ratio · 4MP" },
  "sd35-large":     { label: "SD 3.5 Large",         family: "sdxl",      defaultSteps: 28, defaultCfg: 4.5, cost: "~$0.020" },
  "recraft-v3":     { label: "Recraft V3",           family: "recraft",   defaultSteps: 28, defaultCfg: 0,   cost: "~$0.022", note: "style selector" },
  "sana":           { label: "Sana",                 family: "sana",      defaultSteps: 18, defaultCfg: 5.0, cost: "~$0.008", note: "fast · 4K capable" },
  "imagen4":        { label: "Imagen 4",             family: "imagen4",   defaultSteps: 28, defaultCfg: 0,   cost: "~$0.040", note: "aspect ratio" },
  "ideogram-v2":    { label: "Ideogram V2",          family: "ideogram",  defaultSteps: 0,  defaultCfg: 0,   cost: "~$0.040", note: "style selector" },
  "ideogram-v3":    { label: "Ideogram V3",          family: "ideogram",  defaultSteps: 0,  defaultCfg: 0,   cost: "~$0.080", note: "style selector" },
};

// ─── Class-Specific Gear ─────────────────────────────────────────────────────

export type GearItem = { label: string; prompt: string };
export type GearCategory = { category: string; items: GearItem[] };

export const CLASS_GEAR: Record<string, GearCategory[]> = {
  Fighter: [
    { category: "Armor", items: [
      { label: "Full Plate", prompt: "wearing full plate armor, heavy steel plates covering entire body, polished metal" },
      { label: "Half Plate", prompt: "wearing half-plate armor, metal breastplate and pauldrons with exposed arms" },
      { label: "Chain Mail", prompt: "wearing chain mail armor, interlocking metal rings, mail coif" },
      { label: "Studded Leather", prompt: "wearing studded leather armor, riveted leather with metal studs" },
    ]},
    { category: "Helm", items: [
      { label: "Great Helm", prompt: "wearing a great helm with narrow eye slits, imposing steel bucket helmet" },
      { label: "Open-Face Helm", prompt: "wearing an open-face steel helmet with nose guard" },
      { label: "Plumed Helm", prompt: "wearing a helmet with a tall red horsehair plume, decorative crest" },
      { label: "No Helm", prompt: "bare-headed, no helmet" },
    ]},
    { category: "Shield", items: [
      { label: "Tower Shield", prompt: "carrying a large tower shield with heraldic emblem" },
      { label: "Round Shield", prompt: "carrying a round wooden shield banded with iron" },
      { label: "Buckler", prompt: "small steel buckler strapped to forearm" },
    ]},
    { category: "Weapons", items: [
      { label: "Longsword", prompt: "wielding a longsword, straight double-edged blade" },
      { label: "Greatsword", prompt: "wielding a massive two-handed greatsword, broad blade" },
      { label: "Battleaxe", prompt: "wielding a heavy battleaxe, crescent blade" },
      { label: "Warhammer", prompt: "wielding a steel warhammer, blunt crushing head" },
      { label: "Halberd", prompt: "wielding a halberd, long polearm with axe blade and spike" },
      { label: "Spear & Shield", prompt: "wielding a spear and shield, classic infantry stance" },
    ]},
    { category: "Extras", items: [
      { label: "Battle-Scarred", prompt: "battle-scarred veteran, dented armor, notched blade, war-worn" },
      { label: "Cloak", prompt: "wearing a heavy traveling cloak over armor, wind-swept" },
      { label: "Banner", prompt: "carrying a tattered war banner on back, regiment colors" },
      { label: "Trophy Belt", prompt: "belt hung with enemy tokens and trophies of past victories" },
    ]},
  ],
  Paladin: [
    { category: "Armor", items: [
      { label: "Blessed Plate", prompt: "wearing gleaming blessed full plate armor, radiant holy symbols etched into steel" },
      { label: "Crusader Mail", prompt: "wearing chain mail with white tabard emblazoned with holy symbol, crusader knight" },
      { label: "Ceremonial Plate", prompt: "wearing ornate ceremonial plate armor, gold filigree, polished to mirror shine" },
    ]},
    { category: "Shield", items: [
      { label: "Holy Shield", prompt: "carrying a shield emblazoned with radiant holy symbol, divine light emanating" },
      { label: "Tower Shield", prompt: "carrying a tall tower shield with painted saint iconography" },
    ]},
    { category: "Weapons", items: [
      { label: "Holy Sword", prompt: "wielding a radiant holy sword, blade glowing with divine light" },
      { label: "Warhammer", prompt: "wielding a consecrated warhammer, silver-inlaid head" },
      { label: "Mace of Light", prompt: "wielding a flanged mace radiating holy energy, golden glow" },
      { label: "Lance", prompt: "carrying a jousting lance, mounted warrior presence" },
    ]},
    { category: "Holy", items: [
      { label: "Halo Glow", prompt: "faint divine halo of golden light behind head, blessed aura" },
      { label: "Holy Amulet", prompt: "wearing a prominent holy amulet around neck, glowing with faith" },
      { label: "Prayer Book", prompt: "carrying a leather-bound prayer book at belt, holy scripture" },
      { label: "Angelic Wings", prompt: "spectral angelic wings of light manifesting behind shoulders" },
    ]},
    { category: "Extras", items: [
      { label: "White Cloak", prompt: "wearing a pristine white cloak with gold clasps, righteous bearing" },
      { label: "War Horse", prompt: "astride an armored war horse, barded destrier, mounted knight" },
      { label: "Battle Standard", prompt: "carrying a holy battle standard, divine banner unfurling" },
    ]},
  ],
  Ranger: [
    { category: "Armor", items: [
      { label: "Leather Armor", prompt: "wearing worn leather armor, flexible ranger garb, forest-stained" },
      { label: "Studded Leather", prompt: "wearing studded leather armor with forest-green dye, ranger patrol gear" },
      { label: "Hide & Fur", prompt: "wearing layered hide and fur armor, wilderness-crafted protection" },
    ]},
    { category: "Weapons", items: [
      { label: "Longbow", prompt: "carrying a tall yew longbow, quiver of arrows on back" },
      { label: "Dual Swords", prompt: "wielding two short swords in a dual-wield stance, ranger fighting style" },
      { label: "Hand Axes", prompt: "wielding a pair of hand axes, woodsman weapons" },
      { label: "Spear", prompt: "carrying a hunting spear, woodsman weapon" },
    ]},
    { category: "Gear", items: [
      { label: "Hooded Cloak", prompt: "wearing a deep hooded cloak in forest green, face half-shadowed" },
      { label: "Quiver", prompt: "leather quiver full of arrows slung over shoulder, fletched feathers visible" },
      { label: "Bedroll & Pack", prompt: "carrying a weathered adventurer's pack with bedroll, rope, and gear" },
      { label: "Hunting Knife", prompt: "a well-used hunting knife sheathed at the hip" },
    ]},
    { category: "Companion", items: [
      { label: "Wolf", prompt: "accompanied by a loyal wolf companion, fierce forest predator at side" },
      { label: "Hawk", prompt: "a trained hawk perched on leather gauntlet, raptor companion" },
      { label: "Bear", prompt: "accompanied by a massive bear companion, towering ursine ally" },
    ]},
    { category: "Extras", items: [
      { label: "Face Paint", prompt: "wearing tribal face paint, camouflage markings, wilderness warrior" },
      { label: "Trophies", prompt: "wearing animal teeth and claws as trophies, hunter's necklace" },
      { label: "Torch", prompt: "carrying a lit torch, warm firelight illuminating face in darkness" },
    ]},
  ],
  Cleric: [
    { category: "Armor", items: [
      { label: "Chain Mail", prompt: "wearing chain mail armor under holy vestments, battle-priest" },
      { label: "Scale Mail", prompt: "wearing polished scale mail armor, overlapping metal scales" },
      { label: "Breastplate", prompt: "wearing a breastplate with embossed holy symbol, clerical armor" },
      { label: "Holy Robes", prompt: "wearing layered holy robes with armored pauldrons, battle cleric garb" },
    ]},
    { category: "Shield", items: [
      { label: "Holy Shield", prompt: "carrying a shield embossed with radiant holy symbol, divine protection" },
      { label: "Buckler", prompt: "small buckler inscribed with protective wards and prayers" },
    ]},
    { category: "Weapons", items: [
      { label: "Mace", prompt: "wielding a heavy flanged mace, blunt weapon of the faith" },
      { label: "Warhammer", prompt: "wielding a warhammer inscribed with holy runes, divine weapon" },
      { label: "Morningstar", prompt: "wielding a morningstar, spiked ball-and-chain weapon" },
      { label: "Staff", prompt: "carrying an ornate holy staff topped with sacred symbol" },
    ]},
    { category: "Holy", items: [
      { label: "Holy Symbol", prompt: "prominently wearing a large holy symbol pendant, glowing with divine power" },
      { label: "Healing Light", prompt: "hands emanating warm healing light, divine restoration magic" },
      { label: "Prayer Beads", prompt: "wearing a string of prayer beads, rosary of devotion" },
      { label: "Incense", prompt: "carrying a censer trailing holy incense smoke, ritual purification" },
    ]},
    { category: "Extras", items: [
      { label: "Tonsure", prompt: "with tonsured haircut, monastic devotion, shaved crown" },
      { label: "Holy Text", prompt: "carrying a heavy illuminated holy text, sacred scripture" },
      { label: "Vestments", prompt: "wearing ornate ecclesiastical vestments over armor, priestly regalia" },
    ]},
  ],
  Druid: [
    { category: "Attire", items: [
      { label: "Living Bark", prompt: "wearing armor of living bark and woven vines, nature-grown protection" },
      { label: "Hide Armor", prompt: "wearing rough animal hide armor, wild and primal garb" },
      { label: "Leaf Cloak", prompt: "wearing a cloak woven from living leaves and moss, forest spirit" },
      { label: "Fur Wraps", prompt: "wearing fur wraps and animal pelts, primitive wilderness garb" },
    ]},
    { category: "Weapons", items: [
      { label: "Gnarled Staff", prompt: "carrying a gnarled wooden staff with living branches and leaves sprouting from top" },
      { label: "Scimitar", prompt: "wielding a curved scimitar, druidic harvest blade" },
      { label: "Sickle", prompt: "wielding a golden sickle, druid ritual blade for harvesting sacred herbs" },
    ]},
    { category: "Focus", items: [
      { label: "Mistletoe", prompt: "clutching a sprig of sacred mistletoe, druidic focus glowing with nature magic" },
      { label: "Totem", prompt: "wearing a carved wooden totem around neck, spirit animal focus" },
      { label: "Crystal", prompt: "holding a rough natural crystal pulsing with green earth energy" },
      { label: "Living Wreath", prompt: "wearing a crown wreath of living flowers and holly, nature spirit" },
    ]},
    { category: "Companion", items: [
      { label: "Wolf", prompt: "accompanied by a large grey wolf, loyal animal companion" },
      { label: "Owl", prompt: "with a wise owl perched on shoulder, nocturnal familiar" },
      { label: "Stag", prompt: "accompanied by a majestic stag with massive antlers, forest guardian" },
      { label: "Serpent", prompt: "with a large serpent coiled around arm, reptilian companion" },
    ]},
    { category: "Extras", items: [
      { label: "Antler Crown", prompt: "wearing a crown of real antlers, druid chieftain, primal authority" },
      { label: "Woad Tattoos", prompt: "covered in blue woad tattoos, Celtic knot patterns across skin" },
      { label: "Mushroom Pouch", prompt: "belt hung with leather pouches of herbs, mushrooms, and dried plants" },
    ]},
  ],
  Mage: [
    { category: "Robes", items: [
      { label: "Arcane Robes", prompt: "wearing flowing arcane robes embroidered with silver sigils and constellations" },
      { label: "Battle Robes", prompt: "wearing reinforced battle robes with leather shoulders, practical spellcaster garb" },
      { label: "Starry Mantle", prompt: "wearing a dark mantle that shimmers with moving stars, cosmic wizard cloak" },
      { label: "Minimal / Bare", prompt: "minimal clothing, revealing attire, arcane tattoos visible on skin" },
    ]},
    { category: "Headwear", items: [
      { label: "Wizard Hat", prompt: "wearing a tall pointed wizard hat with arcane runes stitched into brim" },
      { label: "Circlet", prompt: "wearing a thin silver circlet with a glowing gemstone on brow" },
      { label: "Hood", prompt: "wearing a deep hood casting mysterious shadows across face" },
    ]},
    { category: "Weapons", items: [
      { label: "Staff", prompt: "wielding an ornate wizard staff topped with a glowing crystal orb" },
      { label: "Wand", prompt: "holding a slender wand crackling with arcane energy" },
      { label: "Dagger", prompt: "carrying an athame ritual dagger with rune-etched blade" },
    ]},
    { category: "Arcana", items: [
      { label: "Spellbook", prompt: "carrying a massive leather-bound spellbook with glowing pages and metal clasps" },
      { label: "Glowing Orb", prompt: "holding a levitating glass orb swirling with captured magical energy" },
      { label: "Scroll Case", prompt: "carrying a bandolier of scroll cases, ancient parchment scrolls visible" },
      { label: "Potion Vials", prompt: "belt lined with colorful potion vials, bubbling alchemical mixtures" },
    ]},
    { category: "Familiar", items: [
      { label: "Cat", prompt: "accompanied by a sleek black cat familiar with glowing eyes" },
      { label: "Owl", prompt: "with a spectral owl perched on shoulder, ghostly familiar" },
      { label: "Raven", prompt: "accompanied by a clever raven familiar, dark-feathered messenger" },
      { label: "Imp", prompt: "with a tiny imp familiar hovering nearby, mischievous fiendish servant" },
    ]},
    { category: "Extras", items: [
      { label: "Arcane Glow", prompt: "hands crackling with arcane energy, magical sparks and runes floating in air" },
      { label: "Long Beard", prompt: "with a long flowing wizard beard, ancient sage appearance" },
      { label: "Eye Glow", prompt: "eyes glowing with raw magical power, otherworldly arcane sight" },
    ]},
  ],
  Illusionist: [
    { category: "Attire", items: [
      { label: "Shimmering Robes", prompt: "wearing iridescent robes that shift color as they move, illusion-woven fabric" },
      { label: "Mirror Cloak", prompt: "wearing a cloak of tiny mirror shards reflecting distorted light" },
      { label: "Motley", prompt: "wearing jester-like motley in clashing vivid colors, trickster mage" },
    ]},
    { category: "Headwear", items: [
      { label: "Masquerade Mask", prompt: "wearing an ornate masquerade half-mask, mysterious and theatrical" },
      { label: "Crystal Circlet", prompt: "wearing a circlet with prismatic crystal refracting rainbow light" },
      { label: "Hood of Shadows", prompt: "deep hood that seems to contain shifting shadows and phantom faces" },
    ]},
    { category: "Weapons", items: [
      { label: "Glass Staff", prompt: "carrying a staff of transparent glass filled with swirling colored mist" },
      { label: "Trick Dagger", prompt: "holding a dagger that seems to phase in and out of reality" },
      { label: "Wand", prompt: "wielding a thin crystal wand trailing sparkling illusion dust" },
    ]},
    { category: "Arcana", items: [
      { label: "Phantasms", prompt: "surrounded by floating phantasmal images, ghostly illusions swirling" },
      { label: "Mirror Images", prompt: "flanked by translucent mirror images of self, illusory duplicates" },
      { label: "Prism", prompt: "holding a levitating prism refracting light into impossible rainbow patterns" },
      { label: "Smoke Orbs", prompt: "belt hung with glass orbs filled with colored smoke, illusionist tools" },
    ]},
    { category: "Extras", items: [
      { label: "Heterochromia", prompt: "with heterochromatic eyes, one eye each a different vivid color" },
      { label: "Fading Edges", prompt: "body edges seem to blur and fade, partially invisible, between realities" },
      { label: "Butterflies", prompt: "surrounded by a cloud of illusory glowing butterflies" },
    ]},
  ],
  Thief: [
    { category: "Armor", items: [
      { label: "Dark Leather", prompt: "wearing dark leather armor, fitted black leather for stealth" },
      { label: "Shadow Garb", prompt: "wearing skin-tight shadow garb, dark fabric wraps, assassin attire" },
      { label: "Studded Leather", prompt: "wearing blackened studded leather armor, reinforced for urban work" },
    ]},
    { category: "Headwear", items: [
      { label: "Hood", prompt: "wearing a dark hood pulled low, face half-hidden in shadow" },
      { label: "Mask", prompt: "wearing a black half-mask covering nose and mouth, thief's disguise" },
      { label: "Bandana", prompt: "wearing a dark bandana tied around head, street rogue" },
    ]},
    { category: "Weapons", items: [
      { label: "Daggers", prompt: "wielding a pair of sharp daggers, quick stabbing blades" },
      { label: "Shortsword", prompt: "wielding a shortsword, compact urban blade" },
      { label: "Hand Crossbow", prompt: "carrying a compact hand crossbow, silent ranged weapon" },
      { label: "Rapier", prompt: "wielding a thin rapier, duelist's weapon" },
    ]},
    { category: "Tools", items: [
      { label: "Lockpicks", prompt: "carrying a set of fine lockpicks and thieves' tools, delicate instruments" },
      { label: "Grappling Hook", prompt: "carrying a grappling hook and rope, rooftop infiltration gear" },
      { label: "Coin Pouch", prompt: "belt heavy with stolen coin pouches, ill-gotten gold" },
      { label: "Smoke Bombs", prompt: "belt hung with small smoke bombs, escape tools" },
    ]},
    { category: "Extras", items: [
      { label: "Scars", prompt: "facial scars from close calls, street-hardened survivor" },
      { label: "Shadows", prompt: "emerging from deep shadow, half-concealed in darkness, stealthy" },
      { label: "Jeweled Ring", prompt: "wearing a conspicuously expensive stolen ring, flashy trophy" },
    ]},
  ],
  Assassin: [
    { category: "Armor", items: [
      { label: "Shadow Leather", prompt: "wearing matte black leather armor, silent-treated for stealth kills" },
      { label: "Reinforced Dark", prompt: "wearing dark reinforced leather with hidden blade sheaths sewn in" },
      { label: "Hooded Cloak", prompt: "wrapped in a dark hooded cloak over light armor, faceless killer" },
    ]},
    { category: "Headwear", items: [
      { label: "Cowl", prompt: "wearing a fitted black cowl covering head and lower face, only eyes visible" },
      { label: "Skull Mask", prompt: "wearing a bone-white skull half-mask, death's visage" },
      { label: "Deep Hood", prompt: "deep black hood casting face entirely in shadow, anonymous killer" },
    ]},
    { category: "Weapons", items: [
      { label: "Hidden Blades", prompt: "wrist-mounted hidden blades sliding from bracers, concealed weapons" },
      { label: "Poisoned Dagger", prompt: "wielding a dagger with greenish poison dripping from the blade" },
      { label: "Garrote", prompt: "holding a thin garrote wire between gloved hands, silent strangling tool" },
      { label: "Crossbow", prompt: "carrying a compact crossbow with poisoned bolts" },
    ]},
    { category: "Tools", items: [
      { label: "Poison Vials", prompt: "belt lined with small vials of deadly poisons, toxic arsenal" },
      { label: "Caltrops", prompt: "carrying pouches of caltrops and distracting tools" },
      { label: "Disguise Kit", prompt: "carrying a compact disguise kit, master of false identities" },
    ]},
    { category: "Extras", items: [
      { label: "Dead Eyes", prompt: "cold dead eyes showing no emotion, professional killer's stare" },
      { label: "Blood Spatter", prompt: "subtle blood spatter on clothing, fresh from a contract" },
      { label: "Mark's Token", prompt: "holding a token or sigil representing their next target, contract killer" },
    ]},
  ],
  Bard: [
    { category: "Attire", items: [
      { label: "Fine Doublet", prompt: "wearing a fine embroidered doublet in rich colors, performer's finery" },
      { label: "Traveling Clothes", prompt: "wearing colorful traveling clothes with scarves and sashes, wandering minstrel" },
      { label: "Leather Vest", prompt: "wearing an open leather vest over loose shirt, rakish adventurer" },
      { label: "Noble Finery", prompt: "wearing elaborate noble court finery, silk and velvet, courtier bard" },
    ]},
    { category: "Headwear", items: [
      { label: "Feathered Hat", prompt: "wearing a wide-brimmed hat with a jaunty feather plume, swashbuckler style" },
      { label: "Flower Crown", prompt: "wearing a crown of fresh flowers, fey-touched troubadour" },
      { label: "Beret", prompt: "wearing a stylish tilted beret, artistic flair" },
    ]},
    { category: "Weapons", items: [
      { label: "Rapier", prompt: "wielding an elegant rapier, swashbuckler's blade" },
      { label: "Hand Crossbow", prompt: "carrying a small hand crossbow, concealed backup weapon" },
      { label: "Dagger", prompt: "carrying a jeweled dagger, ornamental yet deadly" },
    ]},
    { category: "Instruments", items: [
      { label: "Lute", prompt: "carrying an ornate lute, polished wood stringed instrument" },
      { label: "Violin", prompt: "carrying a finely crafted violin and bow, haunting melodies" },
      { label: "Flute", prompt: "carrying a silver flute, enchanting wind instrument" },
      { label: "Drum", prompt: "carrying a hand drum with painted symbols, rhythmic beat-keeper" },
      { label: "Harp", prompt: "carrying a small golden harp, celestial-sounding strings" },
    ]},
    { category: "Extras", items: [
      { label: "Musical Notes", prompt: "glowing musical notes floating in air around performer, magical song" },
      { label: "Charming Smile", prompt: "with a dashing charming smile, charismatic bearing, twinkling eyes" },
      { label: "Tankard", prompt: "carrying a tankard of ale, tavern storyteller, jovial demeanor" },
    ]},
  ],
  Monk: [
    { category: "Attire", items: [
      { label: "Gi & Sash", prompt: "wearing a simple martial arts gi with cloth sash belt, disciplined warrior" },
      { label: "Bare-Chested", prompt: "bare-chested, wrapped hand bindings, muscular martial artist physique" },
      { label: "Monastery Robes", prompt: "wearing simple monastery robes, humble ascetic garb, wrapped sandals" },
      { label: "Silk Wraps", prompt: "wearing flowing silk wraps and loose pants, elegant combat attire" },
    ]},
    { category: "Headwear", items: [
      { label: "Shaved Head", prompt: "with cleanly shaved head, monastic discipline, focused expression" },
      { label: "Topknot", prompt: "hair pulled into a tight warrior topknot, severe and disciplined" },
      { label: "Straw Hat", prompt: "wearing a wide conical straw hat, wandering monk" },
    ]},
    { category: "Weapons", items: [
      { label: "Bare Fists", prompt: "in open-handed fighting stance, calloused powerful fists, martial arts pose" },
      { label: "Bo Staff", prompt: "wielding a long wooden bo staff, spinning martial weapon" },
      { label: "Nunchaku", prompt: "wielding nunchaku, chained fighting sticks in fluid motion" },
      { label: "Kama", prompt: "wielding a pair of kama, sickle-like monk weapons" },
    ]},
    { category: "Spiritual", items: [
      { label: "Ki Aura", prompt: "surrounded by visible ki energy aura, inner power manifesting as light" },
      { label: "Prayer Beads", prompt: "wearing a mala of wooden prayer beads, spiritual focus" },
      { label: "Meditation", prompt: "in serene meditation pose, floating slightly off ground, inner peace" },
      { label: "Incense", prompt: "trailing wisps of incense smoke, temple atmosphere" },
    ]},
    { category: "Extras", items: [
      { label: "Tattoos", prompt: "covered in sacred monastery tattoos, prayer scripts and mandalas across body" },
      { label: "Scars of Training", prompt: "hands and forearms scarred from years of iron-body training" },
      { label: "Sandals", prompt: "wearing simple rope sandals, humble traveling monk" },
    ]},
  ],
  Barbarian: [
    { category: "Attire", items: [
      { label: "Fur & Hide", prompt: "wearing crude fur and animal hide armor, primal tribal warrior" },
      { label: "Bare-Chested", prompt: "bare-chested and muscular, wearing only a loincloth and belt, raw primal power" },
      { label: "Bone Armor", prompt: "wearing armor made of lashed bones and thick hide, savage protection" },
      { label: "War Harness", prompt: "wearing leather war harness across chest with metal studs, berserker gear" },
    ]},
    { category: "Headwear", items: [
      { label: "Horned Helm", prompt: "wearing a horned helmet, savage war chief crown" },
      { label: "Skull Helm", prompt: "wearing a beast skull as a helmet, massive animal cranium headdress" },
      { label: "Wild Hair", prompt: "wild untamed hair matted with braids and bone ornaments" },
    ]},
    { category: "Weapons", items: [
      { label: "Greataxe", prompt: "wielding a massive greataxe, heavy brutal chopping blade" },
      { label: "Greatsword", prompt: "wielding a crude greatsword, rough-forged massive blade" },
      { label: "Dual Axes", prompt: "wielding two hand axes in berserker fighting stance" },
      { label: "Maul", prompt: "wielding an enormous stone maul, crushing primitive weapon" },
    ]},
    { category: "Trophies", items: [
      { label: "Skull Necklace", prompt: "wearing a necklace of enemy skulls and teeth, war trophies" },
      { label: "Beast Pelt", prompt: "wearing a massive beast pelt as a cloak, bear or wolf hide draped over shoulders" },
      { label: "Bone Trophies", prompt: "adorned with bone trophies and tooth necklaces, tribal warrior decorations" },
      { label: "Warpaint", prompt: "covered in tribal warpaint, fierce red and black markings across face and body" },
    ]},
    { category: "Extras", items: [
      { label: "Rage Veins", prompt: "veins bulging with berserker rage, reddened skin, fury in eyes" },
      { label: "Battle Scars", prompt: "covered in massive battle scars, each one a story of brutal combat" },
      { label: "Tribal Brands", prompt: "ritual scarification and tribal brands burned into skin, rite of passage marks" },
    ]},
  ],
  Priest: [
    { category: "Attire", items: [
      { label: "Temple Robes", prompt: "wearing ornate temple robes in white and gold, high priest vestments" },
      { label: "Simple Cassock", prompt: "wearing a simple dark cassock, humble servant of the faith" },
      { label: "Armored Vestments", prompt: "wearing chain mail beneath priestly vestments, battle priest" },
    ]},
    { category: "Headwear", items: [
      { label: "Mitre", prompt: "wearing a tall ceremonial mitre, high priest headpiece, religious authority" },
      { label: "Skullcap", prompt: "wearing a simple skullcap, devout and humble" },
      { label: "Veil", prompt: "wearing a translucent holy veil, mystery of faith" },
    ]},
    { category: "Weapons", items: [
      { label: "Mace", prompt: "wielding a ceremonial mace, weapon of clerical authority" },
      { label: "Censer Flail", prompt: "wielding a heavy censer on a chain as a flail, burning incense weapon" },
      { label: "Staff", prompt: "carrying a tall staff topped with holy symbol, priestly authority" },
    ]},
    { category: "Holy", items: [
      { label: "Holy Symbol", prompt: "holding aloft a glowing holy symbol, divine power radiating outward" },
      { label: "Sacred Flame", prompt: "hands wreathed in sacred golden flame, divine fire magic" },
      { label: "Healing Hands", prompt: "hands glowing with warm healing light, restoration magic" },
      { label: "Blessed Water", prompt: "carrying a font of holy water, blessed liquid rippling with divine energy" },
    ]},
    { category: "Extras", items: [
      { label: "Halo", prompt: "subtle golden halo hovering above head, saintly presence" },
      { label: "Rosary", prompt: "clutching a long rosary of wooden beads, prayer chain" },
      { label: "Cathedral Light", prompt: "bathed in colored light as through stained glass windows, cathedral atmosphere" },
    ]},
  ],
  Sorcerer: [
    { category: "Attire", items: [
      { label: "Wild Robes", prompt: "wearing robes that crackle with uncontrolled magical energy, fabric shifting colors" },
      { label: "Ornate Garb", prompt: "wearing exotic ornate garb with gemstones that pulse with inner light, sorcerous finery" },
      { label: "Minimal / Bare", prompt: "minimal clothing, arcane energy visible across exposed skin, raw magical power" },
      { label: "Dragon Scale Cloak", prompt: "wearing a cloak of iridescent dragon scales, draconic sorcerer bloodline" },
    ]},
    { category: "Headwear", items: [
      { label: "Third Eye", prompt: "with a glowing third eye on forehead, innate magical sight, sorcerous mark" },
      { label: "Wild Hair", prompt: "hair floating and crackling with static energy, wild magical aura" },
      { label: "Crown of Fire", prompt: "wearing a crown of hovering flames, elemental sorcerer power" },
    ]},
    { category: "Weapons", items: [
      { label: "Bare Hands", prompt: "magic flowing directly from bare hands, no focus needed, raw innate power" },
      { label: "Crystal Staff", prompt: "wielding a staff of raw crystal humming with chaotic energy" },
      { label: "Dagger", prompt: "carrying a ritual dagger pulsing with the sorcerer's bloodline power" },
    ]},
    { category: "Innate", items: [
      { label: "Dragon Blood", prompt: "scales partially visible on skin, dragon-blooded sorcerer, draconic heritage" },
      { label: "Storm Power", prompt: "lightning crackling between fingers, storm sorcerer, thunder aura" },
      { label: "Shadow Magic", prompt: "tendrils of shadow swirling around body, shadow sorcerer, darkness magic" },
      { label: "Wild Magic", prompt: "surrounded by chaotic magical sparks and random magical effects, wild magic sorcerer" },
    ]},
    { category: "Extras", items: [
      { label: "Glowing Eyes", prompt: "eyes blazing with raw magical power, otherworldly sorcerous gaze" },
      { label: "Arcane Marks", prompt: "glowing arcane birthmarks across skin, innate magical bloodline markings" },
      { label: "Elemental Aura", prompt: "surrounded by swirling elemental energy — fire, ice, lightning, wind" },
    ]},
  ],
};

// Shared / alias classes
CLASS_GEAR["Warrior"] = CLASS_GEAR["Fighter"];
CLASS_GEAR["Rogue"] = [
  { category: "Armor", items: [
    { label: "Dark Leather", prompt: "wearing dark leather armor, fitted black leather for stealth and agility" },
    { label: "Studded Leather", prompt: "wearing blackened studded leather armor, reinforced but flexible" },
    { label: "Shadow Cloak", prompt: "wearing a dark cloak over light leather, urban shadow operative" },
  ]},
  { category: "Headwear", items: [
    { label: "Hood", prompt: "wearing a deep hood in shadow, face partially concealed, mysterious" },
    { label: "Domino Mask", prompt: "wearing a sleek domino mask, stylish thief's disguise" },
    { label: "Tricorn Hat", prompt: "wearing a dark tricorn hat, dashing rogue, pirate flair" },
  ]},
  { category: "Weapons", items: [
    { label: "Rapier", prompt: "wielding an elegant rapier, precise duelist blade" },
    { label: "Dual Daggers", prompt: "wielding twin daggers in reverse grip, street fighter style" },
    { label: "Shortsword", prompt: "wielding a shortsword, versatile urban weapon" },
    { label: "Hand Crossbow", prompt: "carrying a hand crossbow, silent and concealable" },
  ]},
  { category: "Tools", items: [
    { label: "Lockpicks", prompt: "carrying fine lockpicks and thieves' tools, master burglar kit" },
    { label: "Grappling Hook", prompt: "carrying coiled rope and grappling hook, rooftop runner gear" },
    { label: "Smoke Bombs", prompt: "belt pouches of smoke bombs and flash powder, escape artist" },
    { label: "Coin Pouch", prompt: "heavy coin pouch at belt, successful heist proceeds" },
  ]},
  { category: "Extras", items: [
    { label: "Cocky Grin", prompt: "with a cocky knowing grin, confident roguish charm" },
    { label: "Shadows", prompt: "partially melting into shadows, rogueish stealth, darkness affinity" },
    { label: "Wanted Poster", prompt: "a wanted poster visible in background, notorious reputation" },
  ]},
];
CLASS_GEAR["Wizard"] = [
  { category: "Robes", items: [
    { label: "Scholarly Robes", prompt: "wearing formal scholarly robes with university sigils, learned wizard" },
    { label: "Astral Robes", prompt: "wearing robes embroidered with astral patterns, stars and moons in silver thread" },
    { label: "Battle Robes", prompt: "wearing reinforced battle robes with leather shoulders, combat wizard" },
    { label: "Ancient Garb", prompt: "wearing ancient tattered robes of immense age, elder wizard" },
  ]},
  { category: "Headwear", items: [
    { label: "Wizard Hat", prompt: "wearing a tall classic pointed wizard hat, iconic spellcaster" },
    { label: "Skullcap", prompt: "wearing an embroidered skullcap with arcane symbols" },
    { label: "No Hat", prompt: "bare-headed, long flowing hair, unadorned wizard" },
  ]},
  { category: "Weapons", items: [
    { label: "Ornate Staff", prompt: "wielding an ornate wizard staff with crystalline focus at top, carved runes along shaft" },
    { label: "Wand", prompt: "holding a polished wand of rare wood, precise magical instrument" },
    { label: "Dagger", prompt: "carrying a silver athame, wizard's ritual blade" },
  ]},
  { category: "Arcana", items: [
    { label: "Spellbook", prompt: "carrying a massive ancient spellbook overflowing with bookmarks and loose pages" },
    { label: "Scrolls", prompt: "carrying bundled scrolls and parchments, extensive magical research" },
    { label: "Crystal Ball", prompt: "with a crystal ball hovering nearby, scrying focus, divination sphere" },
    { label: "Potion Bandolier", prompt: "wearing a bandolier of potion vials in various colors, alchemical preparations" },
  ]},
  { category: "Familiar", items: [
    { label: "Cat", prompt: "with a sleek cat familiar winding between legs, arcane companion" },
    { label: "Raven", prompt: "with a raven familiar perched on shoulder, dark-feathered scholar's companion" },
    { label: "Toad", prompt: "with a large toad familiar sitting on shoulder, wart-covered arcane companion" },
    { label: "Pseudodragon", prompt: "with a tiny pseudodragon familiar perched on shoulder, miniature dragon companion" },
  ]},
  { category: "Extras", items: [
    { label: "Spectacles", prompt: "wearing small round spectacles, scholarly wizard, bookish appearance" },
    { label: "Long Beard", prompt: "with an enormously long wizard beard, ancient sage" },
    { label: "Pipe", prompt: "smoking a long-stemmed pipe, contemplative wizard, curling smoke" },
  ]},
];

// ─── Class Gear Defaults ─────────────────────────────────────────────────────

export const CLASS_GEAR_DEFAULTS: Record<string, string[]> = {
  Fighter:      ["Full Plate", "Longsword"],
  Paladin:      ["Blessed Plate", "Holy Sword", "Holy Shield"],
  Ranger:       ["Leather Armor", "Longbow", "Hooded Cloak"],
  Cleric:       ["Chain Mail", "Mace", "Holy Symbol"],
  Druid:        ["Living Bark", "Gnarled Staff", "Mistletoe"],
  Mage:         ["Arcane Robes", "Staff", "Spellbook"],
  Illusionist:  ["Shimmering Robes", "Glass Staff", "Phantasms"],
  Thief:        ["Dark Leather", "Hood", "Daggers", "Lockpicks"],
  Assassin:     ["Shadow Leather", "Cowl", "Hidden Blades"],
  Bard:         ["Fine Doublet", "Rapier", "Lute"],
  Monk:         ["Gi & Sash", "Bare Fists"],
  Barbarian:    ["Bare-Chested", "Greataxe", "Warpaint"],
  Warrior:      ["Full Plate", "Longsword"],
  Priest:       ["Temple Robes", "Staff", "Holy Symbol"],
  Rogue:        ["Dark Leather", "Hood", "Rapier", "Lockpicks"],
  Wizard:       ["Scholarly Robes", "Ornate Staff", "Spellbook"],
  Sorcerer:     ["Wild Robes", "Bare Hands", "Dragon Blood"],
};
