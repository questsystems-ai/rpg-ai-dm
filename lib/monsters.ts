export type Monster = {
  name: string;
  type:
    | "aberration"
    | "beast"
    | "celestial"
    | "construct"
    | "dragon"
    | "elemental"
    | "fey"
    | "fiend"
    | "giant"
    | "humanoid"
    | "monstrosity"
    | "ooze"
    | "undead";
  cr: string;
  cr_numeric: number;
  ac: number;
  hp: string;
  size: "Tiny" | "Small" | "Medium" | "Large" | "Huge" | "Gargantuan";
  alignment: string;
  description: string;
  stat_block: string;
  prompt_desc: string;
  adventure_tags?: string[];
};

export const MONSTERS: Monster[] = [
  // ── Aberrations (4) ──────────────────────────────────────────────────
  {
    name: "Beholder",
    type: "aberration",
    cr: "13",
    cr_numeric: 13,
    ac: 18,
    hp: "180 (19d10 + 76)",
    size: "Large",
    alignment: "Lawful Evil",
    description:
      "A beholder is a floating orb of flesh with a single great central eye and numerous smaller eyestalks, each capable of projecting a different magical ray. Vain, paranoid, and megalomaniacal, these tyrants carve out subterranean lairs from which they scheme endlessly against all other creatures. Few monsters inspire as much dread as the eye tyrant.",
    stat_block:
      "STR 10 DEX 14 CON 18 INT 17 WIS 15 CHA 17 | Attacks: Bite +5 (4d6), Eye Rays (varies) | Special: Antimagic Cone, 10 Eye Rays (Charm, Paralyze, Fear, Slow, Enervation, Telekinesis, Sleep, Petrification, Disintegration, Death)",
    prompt_desc:
      "A massive spherical aberration hovering in a dark cavern, its leathery hide mottled with veins, a single enormous bloodshot central eye glaring with malevolent intelligence, ten writhing eyestalks each tipped with a smaller glowing eye radiating beams of unearthly color. Its wide maw is filled with jagged teeth, drool glistening in the eldritch light.",
    adventure_tags: ["tomb_of_horrors"],
  },
  {
    name: "Mind Flayer",
    type: "aberration",
    cr: "7",
    cr_numeric: 7,
    ac: 15,
    hp: "71 (13d8 + 13)",
    size: "Medium",
    alignment: "Lawful Evil",
    description:
      "Mind flayers, also called illithids, are psionic tyrants that feast on the brains of sentient creatures. They dwell in the lightless depths of the Underdark, building vast subterranean empires ruled by an elder brain. Their four facial tentacles writhe with a terrible hunger, and their psychic blasts can reduce the strongest warrior to a drooling husk.",
    stat_block:
      "STR 11 DEX 12 CON 12 INT 19 WIS 17 CHA 17 | Attacks: Tentacles +7 (2d10+4, grapple), Extract Brain | Special: Mind Blast (60 ft cone, 4d8+4 psychic, DC 15 Int save or stunned), Innate Spellcasting (dominate monster, plane shift, levitate)",
    prompt_desc:
      "A tall humanoid figure draped in dark robes, its head a bulbous mauve mass with four writhing facial tentacles hanging below pupilless white eyes. Its slender hands crackle with psionic energy, and a faint nimbus of psychic power distorts the air around its elongated cranium.",
  },
  {
    name: "Aboleth",
    type: "aberration",
    cr: "10",
    cr_numeric: 10,
    ac: 17,
    hp: "135 (18d10 + 36)",
    size: "Large",
    alignment: "Lawful Evil",
    description:
      "Aboleths are primordial aquatic aberrations that predate the gods themselves, dwelling in the deepest subterranean lakes and ocean trenches. They possess perfect racial memory spanning eons and enslave lesser creatures through psychic domination. Their slimy bodies are covered in mucus that transforms the flesh of those who touch it.",
    stat_block:
      "STR 21 DEX 9 CON 15 INT 18 WIS 15 CHA 18 | Attacks: Tentacle +9 (2d6+5, DC 14 Con or diseased), Tail +9 (3d6+5) | Special: Mucous Cloud, Enslave (DC 14 Wis), Probing Telepathy, Amphibious",
    prompt_desc:
      "A massive eel-like creature floating in murky subterranean water, its body a sickly green-blue covered in glistening mucus. Three pulsating red eyes stare with ancient intelligence from its flattened head, and long tentacles trail from its underbelly, surrounded by an aura of telepathic dread.",
  },
  {
    name: "Intellect Devourer",
    type: "aberration",
    cr: "2",
    cr_numeric: 2,
    ac: 12,
    hp: "21 (6d6)",
    size: "Tiny",
    alignment: "Lawful Evil",
    description:
      "An intellect devourer resembles a walking brain on four bestial legs, created by mind flayers to serve as scouts and assassins. It feeds on the intellect of sentient creatures, consuming their brain and inhabiting the empty skull to puppet the body. These insidious creatures are the vanguard of illithid invasions.",
    stat_block:
      "STR 6 DEX 14 CON 13 INT 12 WIS 11 CHA 10 | Attacks: Claws +4 (2d4+2) | Special: Devour Intellect (DC 12 Int, 3d6 psychic), Body Thief (DC 12 Int or possessed), Detect Sentience",
    prompt_desc:
      "A glistening, exposed brain scuttling on four clawed bestial legs, pulsing with veins and sinew, its surface slick with cerebral fluid. Tiny malevolent eyes peer from the folds of gray matter as it creeps through a dark stone corridor.",
  },

  // ── Beasts (3) ───────────────────────────────────────────────────────
  {
    name: "Dire Wolf",
    type: "beast",
    cr: "1",
    cr_numeric: 1,
    ac: 14,
    hp: "37 (5d10 + 10)",
    size: "Large",
    alignment: "Unaligned",
    description:
      "Dire wolves are prehistoric predators that roam the wilderness in packs, far larger and more ferocious than their common cousins. Standing as tall as a man at the shoulder, their powerful jaws can drag down prey many times their size. Goblinoids and other savage humanoids often train them as mounts and war beasts.",
    stat_block:
      "STR 17 DEX 15 CON 15 INT 3 WIS 12 CHA 7 | Attacks: Bite +5 (2d6+3, DC 13 Str or prone) | Special: Keen Hearing and Smell, Pack Tactics",
    prompt_desc:
      "An enormous wolf the size of a horse with shaggy dark gray fur, massive fangs bared in a snarl, eyes gleaming with predatory cunning. Muscles ripple beneath its thick pelt as it stalks through a snowy pine forest, breath misting in the cold air.",
    adventure_tags: ["lost_mine"],
  },
  {
    name: "Giant Spider",
    type: "beast",
    cr: "1",
    cr_numeric: 1,
    ac: 14,
    hp: "26 (4d10 + 4)",
    size: "Large",
    alignment: "Unaligned",
    description:
      "Giant spiders lurk in dark forests, caves, and dungeons, spinning vast webs to trap unwary prey. Their venomous bite can paralyze a grown man, and they are cunning ambush predators that attack from above or from concealment. Many dungeon complexes are home to entire colonies of these arachnid horrors.",
    stat_block:
      "STR 14 DEX 16 CON 12 INT 2 WIS 11 CHA 4 | Attacks: Bite +5 (1d8+3 + 2d8 poison, DC 11 Con), Web +5 (restrained, DC 12) | Special: Spider Climb, Web Sense, Web Walker",
    prompt_desc:
      "A massive spider the size of a pony with glistening black chitin, eight segmented legs poised on a thick web, multiple gleaming eyes reflecting torchlight. Venom drips from curved fangs as silk strands trail from its spinnerets in a cobweb-choked dungeon passage.",
    adventure_tags: ["lost_mine"],
  },
  {
    name: "Owlbear",
    type: "beast",
    cr: "3",
    cr_numeric: 3,
    ac: 13,
    hp: "59 (7d10 + 21)",
    size: "Large",
    alignment: "Unaligned",
    description:
      "The owlbear is a monstrous cross between a bear and a giant owl, possessing the worst temperament of both. With the body of a bear and the head and talons of an owl, it is an aggressive and territorial predator that attacks anything it perceives as a threat. Scholars debate whether owlbears are the result of mad wizardry or some freak of nature.",
    stat_block:
      "STR 20 DEX 12 CON 17 INT 3 WIS 12 CHA 7 | Attacks: Beak +7 (1d10+5), Claws +7 (2d8+5) | Special: Keen Sight and Smell, Multiattack",
    prompt_desc:
      "A hulking hybrid creature with a muscular bear body covered in thick brown fur and the feathered head of a great horned owl, its enormous curved beak open in a shriek. Sharp talons extend from powerful forelimbs, tufted ears laid back in rage as it charges through a dense forest clearing.",
  },

  // ── Celestials (2) ───────────────────────────────────────────────────
  {
    name: "Deva",
    type: "celestial",
    cr: "10",
    cr_numeric: 10,
    ac: 17,
    hp: "136 (16d8 + 64)",
    size: "Medium",
    alignment: "Lawful Good",
    description:
      "Devas are angelic messengers sent to the Material Plane to guide and protect mortals of exceptional virtue. They appear as strikingly beautiful humanoids with luminous skin and feathered wings, wielding maces that blaze with divine radiance. Devas can assume any humanoid form to walk undetected among mortals.",
    stat_block:
      "STR 18 DEX 18 CON 18 INT 17 WIS 20 CHA 20 | Attacks: Mace +8 (1d6+4 + 4d8 radiant) | Special: Angelic Weapons, Change Shape, Innate Spellcasting (raise dead, commune, cure wounds), Magic Resistance",
    prompt_desc:
      "A radiant angelic figure with luminous golden skin and brilliant white feathered wings spread wide, clad in flowing silver armor. A blazing mace is held aloft in one hand, casting holy light across marble temple columns, a serene and commanding expression on a face of unearthly beauty.",
  },
  {
    name: "Planetar",
    type: "celestial",
    cr: "16",
    cr_numeric: 16,
    ac: 19,
    hp: "200 (16d10 + 112)",
    size: "Large",
    alignment: "Lawful Good",
    description:
      "Planetars are mighty warrior-angels who serve as generals in the armies of the Upper Planes and executors of divine will. Their emerald skin and towering muscular frames radiate an aura of overwhelming power and righteousness. When a planetar descends to the mortal world, it is to deliver judgment upon the most terrible of evils.",
    stat_block:
      "STR 24 DEX 20 CON 24 INT 19 WIS 22 CHA 25 | Attacks: Greatsword +12 (4d6+7 + 5d8 radiant) | Special: Divine Awareness, Angelic Weapons, Innate Spellcasting (blade barrier, resurrection, insect plague), Magic Resistance, Multiattack",
    prompt_desc:
      "A towering muscular angel with deep emerald-green skin, massive white-feathered wings, and a stern noble face framed by a golden halo. It wields a colossal greatsword wreathed in holy fire, wearing ornate celestial plate armor etched with divine sigils, standing on a cloud-wreathed mountaintop.",
  },

  // ── Constructs (3) ───────────────────────────────────────────────────
  {
    name: "Iron Golem",
    type: "construct",
    cr: "16",
    cr_numeric: 16,
    ac: 20,
    hp: "210 (20d10 + 100)",
    size: "Large",
    alignment: "Unaligned",
    description:
      "Iron golems are the mightiest of the common golems, forged from massive plates of enchanted iron and animated by elemental spirits bound through powerful magic. They are nigh-indestructible guardians that follow their creator's commands without question or hesitation. Fire heals their iron bodies, and they exhale clouds of deadly poison gas.",
    stat_block:
      "STR 24 DEX 9 CON 20 INT 3 WIS 11 CHA 1 | Attacks: Slam +13 (3d8+7) | Special: Fire Absorption, Immutable Form, Magic Resistance, Magic Weapons, Poison Breath (DC 19 Con, 10d8 poison), Multiattack",
    prompt_desc:
      "A hulking humanoid figure forged from massive riveted iron plates, standing twelve feet tall with glowing red eyes set in a featureless helm-like face. Steam vents from joints in its segmented armor, its enormous iron fists clenched, standing guard in a torch-lit forge chamber.",
    adventure_tags: ["tomb_of_horrors"],
  },
  {
    name: "Clay Golem",
    type: "construct",
    cr: "9",
    cr_numeric: 9,
    ac: 14,
    hp: "133 (14d10 + 56)",
    size: "Large",
    alignment: "Unaligned",
    description:
      "Clay golems are sculpted from enchanted clay and animated through divine rituals, often crafted by priests to guard holy sites. Their malleable bodies are resistant to most weapons, and their fists deliver cursed wounds that resist magical healing. When driven berserk, a clay golem becomes an indiscriminate engine of destruction.",
    stat_block:
      "STR 20 DEX 9 CON 18 INT 3 WIS 8 CHA 1 | Attacks: Slam +8 (2d10+5, cursed wound) | Special: Acid Absorption, Berserk, Immutable Form, Magic Resistance, Magic Weapons, Multiattack, Haste (1/day)",
    prompt_desc:
      "A massive humanoid figure roughly shaped from reddish-brown clay, its surface cracked and glistening with moisture, eyeless face a crude mask of hollow sockets and a gaping slit mouth. Thick limbs end in club-like fists, and deep cracks in its body glow faintly with arcane runes.",
  },
  {
    name: "Animated Armor",
    type: "construct",
    cr: "1",
    cr_numeric: 1,
    ac: 18,
    hp: "33 (6d8 + 6)",
    size: "Medium",
    alignment: "Unaligned",
    description:
      "Animated armor is a suit of enchanted plate mail that moves and fights as though worn by an invisible warrior. Wizards create these guardians to protect their towers and treasure vaults, and they stand motionless until intruders trigger their commands. They are hollow inside, collapsing into a pile of metal when destroyed.",
    stat_block:
      "STR 14 DEX 11 CON 13 INT 1 WIS 3 CHA 1 | Attacks: Slam +4 (1d6+2) | Special: Antimagic Susceptibility, False Appearance, Multiattack",
    prompt_desc:
      "A complete suit of ornate medieval plate armor standing upright with no visible wearer, its visor dark and empty, gauntlets gripping a longsword and shield. A faint arcane glow emanates from the joints as it stands sentinel in a dust-covered wizard's study.",
    adventure_tags: ["lost_mine"],
  },

  // ── Dragons (5) ──────────────────────────────────────────────────────
  {
    name: "Ancient Red Dragon",
    type: "dragon",
    cr: "24",
    cr_numeric: 24,
    ac: 22,
    hp: "546 (28d20 + 252)",
    size: "Gargantuan",
    alignment: "Chaotic Evil",
    description:
      "The ancient red dragon is the most fearsome of all chromatic dragons, a living cataclysm of fire and destruction that has terrorized the world for millennia. Its crimson scales are as hard as adamantine, and its breath can melt castle walls to slag. Red dragons are supremely arrogant, hoarding treasure beyond measure in volcanic lairs.",
    stat_block:
      "STR 30 DEX 10 CON 29 INT 18 WIS 15 CHA 23 | Attacks: Bite +17 (2d10+10 + 4d6 fire), Claw +17 (2d6+10), Tail +17 (2d8+10) | Special: Frightful Presence (DC 21), Fire Breath (90 ft cone, 26d6 fire, DC 24 Dex), Legendary Actions (3), Lair Actions",
    prompt_desc:
      "A colossal red dragon with scales like molten iron perched atop a mountain of gold coins and gemstones, wings spread to fill a vast volcanic cavern. Smoke curls from its nostrils, its eyes blaze like furnaces, and rivers of magma flow behind it casting the beast in hellish orange light.",
    adventure_tags: ["tomb_of_horrors"],
  },
  {
    name: "Adult Black Dragon",
    type: "dragon",
    cr: "14",
    cr_numeric: 14,
    ac: 19,
    hp: "195 (17d12 + 85)",
    size: "Huge",
    alignment: "Chaotic Evil",
    description:
      "Adult black dragons are cruel and sadistic creatures that lair in fetid swamps and crumbling ruins. Their acid breath dissolves flesh and bone alike, and they delight in watching prey suffer before delivering the killing blow. Their curved horns and skeletal features give them a distinctly sinister appearance among dragonkind.",
    stat_block:
      "STR 23 DEX 14 CON 21 INT 14 WIS 13 CHA 17 | Attacks: Bite +11 (2d10+6 + 1d8 acid), Claw +11 (2d6+6), Tail +11 (2d8+6) | Special: Frightful Presence (DC 16), Acid Breath (60 ft line, 12d8 acid, DC 18 Dex), Legendary Actions (3), Amphibious",
    prompt_desc:
      "A massive black dragon rising from a dark swamp, its angular skull-like head dripping with acid, curved horns sweeping back from a bony crest. Tattered membranous wings spread against a stormy sky, obsidian scales slick with bog water, dead trees and mist surrounding it.",
  },
  {
    name: "Adult Gold Dragon",
    type: "dragon",
    cr: "17",
    cr_numeric: 17,
    ac: 19,
    hp: "256 (19d12 + 133)",
    size: "Huge",
    alignment: "Lawful Good",
    description:
      "Adult gold dragons are the noblest and most powerful of the metallic dragons, wise beyond mortal reckoning and devoted to the cause of justice. They can assume humanoid form to walk among mortals, often serving as advisors to kings or guardians of sacred relics. Their breath weapon unleashes both searing fire and a cone of weakening gas.",
    stat_block:
      "STR 27 DEX 14 CON 25 INT 16 WIS 15 CHA 24 | Attacks: Bite +14 (2d10+8), Claw +14 (2d6+8), Tail +14 (2d8+8) | Special: Frightful Presence (DC 21), Fire Breath (60 ft cone, 12d10 fire, DC 21 Dex), Weakening Breath (60 ft cone, DC 21 Str), Legendary Actions (3), Change Shape, Amphibious",
    prompt_desc:
      "A magnificent gold dragon with burnished metallic scales that shimmer like hammered gold, twin sail-like whiskers framing a wise noble face with deep amber eyes. It is coiled atop a marble dais in a sunlit cathedral, golden light streaming through stained glass windows, radiating an aura of majesty and benevolence.",
  },
  {
    name: "Young Green Dragon",
    type: "dragon",
    cr: "8",
    cr_numeric: 8,
    ac: 18,
    hp: "136 (16d10 + 48)",
    size: "Large",
    alignment: "Lawful Evil",
    description:
      "Young green dragons are cunning manipulators that prefer to corrupt and deceive rather than fight directly. They lair in ancient forests, surrounding themselves with charmed minions and webs of intrigue. Their poisonous breath can wither an entire grove, and they delight in bending others to their will through lies and intimidation.",
    stat_block:
      "STR 19 DEX 12 CON 17 INT 16 WIS 13 CHA 15 | Attacks: Bite +7 (2d10+4 + 1d6 poison), Claw +7 (2d6+4) | Special: Poison Breath (30 ft cone, 12d6 poison, DC 14 Con), Amphibious, Multiattack",
    prompt_desc:
      "A sleek emerald-scaled dragon coiled among the canopy of a primeval forest, its serpentine body winding through ancient oaks. Luminous green eyes gleam with cunning intelligence, wisps of toxic green gas curl from its nostrils, and dappled sunlight plays across its jade scales.",
    adventure_tags: ["lost_mine"],
  },
  {
    name: "Young White Dragon",
    type: "dragon",
    cr: "6",
    cr_numeric: 6,
    ac: 17,
    hp: "133 (14d10 + 56)",
    size: "Large",
    alignment: "Chaotic Evil",
    description:
      "Young white dragons are the most feral and least intelligent of the chromatic dragons, driven primarily by hunger and territorial instinct. They lair in icy caverns and frozen mountain peaks, preferring to freeze their prey and consume it at leisure. Though less cunning than their kin, they are savage and relentless in combat.",
    stat_block:
      "STR 18 DEX 10 CON 18 INT 6 WIS 11 CHA 12 | Attacks: Bite +7 (2d10+4 + 1d6 cold), Claw +7 (2d6+4) | Special: Cold Breath (30 ft cone, 10d8 cold, DC 15 Con), Ice Walk, Multiattack",
    prompt_desc:
      "A lithe white dragon crouched on a glacier shelf, pale scales glittering like frost crystals, icicles hanging from its jaw and wing tips. Its pale blue eyes are cold and feral, breath misting in a sub-zero cavern of blue ice, claws gouging deep furrows into the frozen ground.",
  },

  // ── Elementals (4) ───────────────────────────────────────────────────
  {
    name: "Fire Elemental",
    type: "elemental",
    cr: "5",
    cr_numeric: 5,
    ac: 13,
    hp: "102 (12d10 + 36)",
    size: "Large",
    alignment: "Neutral",
    description:
      "A fire elemental is a living pillar of roaring flame summoned from the Elemental Plane of Fire. It sets ablaze everything it touches and races across the battlefield leaving trails of cinders in its wake. Fire elementals are wrathful and destructive, and water is their bane.",
    stat_block:
      "STR 10 DEX 17 CON 16 INT 6 WIS 10 CHA 7 | Attacks: Touch +6 (2d6+3 fire, ignites) | Special: Fire Form (ignites creatures in its space), Illumination, Water Susceptibility, Multiattack",
    prompt_desc:
      "A towering humanoid shape composed entirely of roaring orange and yellow flames, its body a swirling vortex of fire with ember eyes and a gaping maw of white-hot heat. The ground beneath it is charred black and glowing, sparks and cinders swirl around it in a burning maelstrom.",
  },
  {
    name: "Earth Elemental",
    type: "elemental",
    cr: "5",
    cr_numeric: 5,
    ac: 17,
    hp: "126 (12d10 + 60)",
    size: "Large",
    alignment: "Neutral",
    description:
      "An earth elemental is a hulking mass of stone and soil given animate form, summoned from the Elemental Plane of Earth. It can glide through solid rock as easily as a fish swims through water, emerging to crush foes with devastating blows. Earth elementals are ponderous but immensely strong.",
    stat_block:
      "STR 20 DEX 8 CON 20 INT 5 WIS 10 CHA 5 | Attacks: Slam +8 (2d8+5) | Special: Earth Glide, Siege Monster (double damage to objects/structures), Multiattack",
    prompt_desc:
      "A massive humanoid figure composed of jagged boulders, packed earth, and crystalline mineral veins, its eyes glowing like molten amber deep within a craggy face. Dust and pebbles cascade from its joints as it rises from cracked stone ground, fists like granite sledgehammers.",
  },
  {
    name: "Water Elemental",
    type: "elemental",
    cr: "5",
    cr_numeric: 5,
    ac: 14,
    hp: "114 (12d10 + 48)",
    size: "Large",
    alignment: "Neutral",
    description:
      "A water elemental is a surging wave of animate water that can drown foes by engulfing them within its liquid body. Summoned from the Elemental Plane of Water, it crashes through enemies with the force of a tidal wave. Water elementals are most dangerous near large bodies of water where they can draw on additional mass.",
    stat_block:
      "STR 18 DEX 14 CON 18 INT 5 WIS 10 CHA 8 | Attacks: Slam +7 (2d8+4) | Special: Whelm (DC 15 Str, engulf and restrain), Water Form, Freeze (vulnerable to cold), Multiattack",
    prompt_desc:
      "A churning column of translucent blue-green water shaped into a vaguely humanoid form, its surface rippling with currents and foam. Dark hollow eyes and a gaping mouth swirl within the liquid mass, suspended debris and fish tumbling through its torso as it surges forward in a spray of mist.",
  },
  {
    name: "Air Elemental",
    type: "elemental",
    cr: "5",
    cr_numeric: 5,
    ac: 15,
    hp: "90 (12d10 + 24)",
    size: "Large",
    alignment: "Neutral",
    description:
      "An air elemental is a whirling vortex of wind and cloud given sentient form, summoned from the Elemental Plane of Air. It can transform into a devastating whirlwind that hurls creatures through the air like ragdolls. Air elementals are swift and nearly invisible, striking with the force of a hurricane.",
    stat_block:
      "STR 14 DEX 20 CON 14 INT 6 WIS 10 CHA 6 | Attacks: Slam +8 (2d8+5) | Special: Whirlwind (DC 13 Str, flung 20 ft), Air Form (squeeze through 1-inch gaps), Multiattack",
    prompt_desc:
      "A swirling tornado-like vortex of wind and cloud condensed into a towering humanoid shape, semi-transparent with flashes of lightning crackling within its misty form. Leaves, dust, and debris orbit its body as it hovers above the ground, its face a shifting impression of hollow eyes in a cyclone of vapor.",
  },

  // ── Fey (2) ──────────────────────────────────────────────────────────
  {
    name: "Dryad",
    type: "fey",
    cr: "1",
    cr_numeric: 1,
    ac: 11,
    hp: "22 (5d8)",
    size: "Medium",
    alignment: "Neutral",
    description:
      "A dryad is a shy woodland spirit bound to a single great tree, from which she draws her life force. She appears as a strikingly beautiful woman with bark-like skin and hair of leaves, and she uses charm magic to protect her grove from those who would harm it. If her tree is destroyed, the dryad perishes.",
    stat_block:
      "STR 10 DEX 12 CON 11 INT 14 WIS 15 CHA 18 | Attacks: Club +2 (1d4) | Special: Innate Spellcasting (entangle, goodberry, barkskin, pass without trace, shillelagh), Fey Charm (DC 14 Wis), Tree Stride, Speak with Plants",
    prompt_desc:
      "A beautiful fey woman emerging from the trunk of an ancient oak tree, her skin the color of pale birch bark with delicate leaf patterns, hair cascading in a waterfall of autumn leaves and living vines. Her eyes are deep forest green, and wildflowers bloom in her footsteps in a sunlit enchanted glade.",
  },
  {
    name: "Pixie",
    type: "fey",
    cr: "1/4",
    cr_numeric: 0.25,
    ac: 15,
    hp: "1 (1d4 - 1)",
    size: "Tiny",
    alignment: "Neutral Good",
    description:
      "Pixies are tiny, mischievous fey creatures with gossamer wings and a talent for illusion and invisibility. They dwell in enchanted forests and delight in playing tricks on travelers, though they are rarely malicious. Despite their diminutive size, their innate magic is surprisingly potent.",
    stat_block:
      "STR 2 DEX 20 CON 8 INT 10 WIS 14 CHA 15 | Attacks: None (relies on magic) | Special: Innate Spellcasting (confusion, dancing lights, detect thoughts, dispel magic, entangle, fly, phantasmal force, polymorph, sleep), Superior Invisibility, Magic Resistance",
    prompt_desc:
      "A tiny luminous fey creature no larger than a hand, with delicate translucent dragonfly wings shimmering with iridescent color. It has elfin features, pointed ears, and wears clothing woven from flower petals, trailing a stream of glittering pixie dust through a moonlit forest clearing.",
  },

  // ── Fiends (5) ───────────────────────────────────────────────────────
  {
    name: "Pit Fiend",
    type: "fiend",
    cr: "20",
    cr_numeric: 20,
    ac: 19,
    hp: "300 (24d10 + 168)",
    size: "Large",
    alignment: "Lawful Evil",
    description:
      "Pit fiends stand at the apex of the infernal hierarchy, serving as generals and governors of the Nine Hells. These towering devils are among the most powerful non-archdevil beings in existence, commanding legions of lesser fiends with iron authority. Their flaming bodies radiate an aura of dread, and their tactical brilliance is matched only by their cruelty.",
    stat_block:
      "STR 26 DEX 14 CON 24 INT 22 WIS 18 CHA 24 | Attacks: Bite +14 (4d6+8 + poison), Claw +14 (2d8+8), Mace +14 (2d6+8 + 6d6 fire), Tail +14 (3d10+8) | Special: Fear Aura (DC 21), Innate Spellcasting (fireball, hold monster, wall of fire), Magic Resistance, Multiattack (4 attacks)",
    prompt_desc:
      "A towering winged devil with deep crimson skin, massive bat-like wings, and a crown of twisted iron horns. Its muscular body is wreathed in hellfire, a barbed tail lashing behind it, wielding a flaming mace in one clawed hand as it stands before the iron gates of a hellish fortress.",
    adventure_tags: ["tomb_of_horrors"],
  },
  {
    name: "Balor",
    type: "fiend",
    cr: "19",
    cr_numeric: 19,
    ac: 19,
    hp: "262 (21d12 + 126)",
    size: "Huge",
    alignment: "Chaotic Evil",
    description:
      "Balors are the most terrible of all demons, towering engines of destruction that serve as generals in the endless armies of the Abyss. They wield flaming whips and lightning swords, and their death throes produce a devastating explosion. Few mortals have faced a balor and survived to tell the tale.",
    stat_block:
      "STR 26 DEX 15 CON 22 INT 20 WIS 16 CHA 22 | Attacks: Longsword +14 (3d8+8 + 3d8 lightning), Whip +14 (2d6+8 + 3d6 fire, pull 25 ft) | Special: Death Throes (20d6 fire, DC 20 Dex), Fire Aura (3d6 fire), Magic Resistance, Teleport, Multiattack",
    prompt_desc:
      "A colossal horned demon wreathed in flames and shadow, towering wings of fire spread wide, one hand gripping a crackling lightning sword and the other a whip of living flame. Its body is charred obsidian muscle, eyes blazing with abyssal fury, standing in a landscape of fire and brimstone.",
  },
  {
    name: "Succubus",
    type: "fiend",
    cr: "4",
    cr_numeric: 4,
    ac: 15,
    hp: "66 (12d8 + 12)",
    size: "Medium",
    alignment: "Neutral Evil",
    description:
      "Succubi are fiends that assume beautiful humanoid forms to seduce and corrupt mortals, draining their life force through intimate contact. They infiltrate mortal society to sow discord and tempt the virtuous into damnation. A succubus can read the desires of any creature and craft the perfect disguise to exploit them.",
    stat_block:
      "STR 8 DEX 17 CON 13 INT 15 WIS 12 CHA 20 | Attacks: Claw +5 (1d6+3) | Special: Draining Kiss (DC 15 Con, 5d10+5 psychic), Charm (DC 15 Wis), Etherealness, Shapechanger, Telepathic Bond",
    prompt_desc:
      "A darkly alluring fiend in a humanoid female form with small curved horns, bat-like wings folded behind the back, and a sinuous barbed tail. Shadows cling to its form like living silk, eyes glowing a smoldering violet, standing in a candlelit chamber with an expression of dangerous seduction.",
  },
  {
    name: "Imp",
    type: "fiend",
    cr: "1",
    cr_numeric: 1,
    ac: 13,
    hp: "10 (3d4 + 3)",
    size: "Tiny",
    alignment: "Lawful Evil",
    description:
      "Imps are the lowest-ranking devils, serving as spies, messengers, and familiars to more powerful fiends and mortal warlocks. Despite their small size, they are cunning and malicious, delighting in leading mortals to ruin through whispered temptations. An imp can assume the form of a rat, raven, or spider to move undetected.",
    stat_block:
      "STR 6 DEX 17 CON 13 INT 11 WIS 12 CHA 14 | Attacks: Sting +5 (1d4+3 + 3d6 poison, DC 11 Con) | Special: Shapechanger (rat, raven, spider), Devil's Sight, Invisibility, Magic Resistance",
    prompt_desc:
      "A tiny red-skinned devil no taller than a cat, with a bulbous head, pointed ears, needle-like teeth, and small leathery wings. Its barbed tail curls mischievously as it perches on a dusty tome, beady yellow eyes gleaming with infernal cunning in the candlelight of a warlock's study.",
  },
  {
    name: "Bone Devil",
    type: "fiend",
    cr: "9",
    cr_numeric: 9,
    ac: 19,
    hp: "142 (15d10 + 60)",
    size: "Large",
    alignment: "Lawful Evil",
    description:
      "Bone devils, or osyluths, serve as the taskmasters and inquisitors of the Nine Hells, overseeing lesser devils with sadistic glee. Their skeletal frames are deceptively strong, and their scorpion-like tails deliver a poison that saps the will. They are feared even among other devils for their capacity for cruelty.",
    stat_block:
      "STR 18 DEX 16 CON 18 INT 13 WIS 14 CHA 16 | Attacks: Claw +8 (1d8+4), Sting +8 (2d8+4 + 5d6 poison, DC 14 Con) | Special: Devil's Sight, Magic Resistance, Multiattack (3 attacks), Innate Spellcasting (fly, invisibility, wall of ice)",
    prompt_desc:
      "A tall gaunt devil with an exposed skeletal frame of bleached bone wrapped in dry sinew, a skull-like face with hollow burning eye sockets, and a segmented scorpion tail arching over its back. Its long clawed fingers drip with ichor as it stands in a frozen cavern of the Nine Hells.",
  },

  // ── Giants (4) ───────────────────────────────────────────────────────
  {
    name: "Hill Giant",
    type: "giant",
    cr: "5",
    cr_numeric: 5,
    ac: 13,
    hp: "105 (10d12 + 40)",
    size: "Huge",
    alignment: "Chaotic Evil",
    description:
      "Hill giants are the most common and least intelligent of the true giants, brutish gluttons that live to eat and bully smaller creatures. They are found in hilly terrain where they raid farms and villages for food, devouring anything they can catch. Despite their stupidity, their immense strength makes them extremely dangerous.",
    stat_block:
      "STR 21 DEX 8 CON 19 INT 5 WIS 9 CHA 6 | Attacks: Greatclub +8 (3d8+5), Rock +8 (3d10+5, range 60/240) | Special: Multiattack (2 greatclub)",
    prompt_desc:
      "A massive slope-shouldered giant with dull piggy eyes, mottled brown skin covered in dirt and grime, wearing crude animal hides. It clutches an uprooted tree trunk as a club, its enormous belly hanging over a belt of rope, standing among rolling green hills near a ransacked farmstead.",
    adventure_tags: ["lost_mine"],
  },
  {
    name: "Fire Giant",
    type: "giant",
    cr: "9",
    cr_numeric: 9,
    ac: 18,
    hp: "162 (13d12 + 78)",
    size: "Huge",
    alignment: "Lawful Evil",
    description:
      "Fire giants are master smiths and ruthless military tacticians who dwell in volcanic fortresses and forge mighty weapons in rivers of magma. Their coal-black skin and fiery red hair mark them as creatures born of flame, and their rigid militaristic society values strength and conquest above all. They enslave lesser creatures to toil in their mines and foundries.",
    stat_block:
      "STR 25 DEX 9 CON 23 INT 10 WIS 14 CHA 13 | Attacks: Greatsword +11 (6d6+7), Rock +11 (4d10+7, range 60/240) | Special: Multiattack (2 greatsword), Immune to fire",
    prompt_desc:
      "A towering giant with coal-black skin and a mane of fiery red hair braided with iron rings, clad in dark plate armor forged in volcanic fire. It hefts a massive iron greatsword glowing cherry-red with heat, standing before an immense forge with rivers of molten lava flowing behind it.",
  },
  {
    name: "Frost Giant",
    type: "giant",
    cr: "8",
    cr_numeric: 8,
    ac: 15,
    hp: "138 (12d12 + 60)",
    size: "Huge",
    alignment: "Neutral Evil",
    description:
      "Frost giants are savage raiders who dwell in frozen glaciers and icy mountain strongholds, valuing martial prowess and plunder above all else. Their pale blue skin and white hair mark them as children of the arctic wastes, and they can hurl massive boulders of ice with devastating accuracy. Frost giant jarls lead their clans on raids against lowland settlements.",
    stat_block:
      "STR 23 DEX 9 CON 21 INT 9 WIS 10 CHA 12 | Attacks: Greataxe +9 (3d12+6), Rock +9 (4d10+6, range 60/240) | Special: Multiattack (2 greataxe), Immune to cold",
    prompt_desc:
      "A hulking giant with pale blue skin and a mane of frost-white hair, wearing armor of thick furs and ice-crusted iron, a great battleaxe resting on one massive shoulder. Breath misting in freezing air, it stands atop a glacier overlooking a frozen fjord, ice crystals forming in its braided beard.",
  },
  {
    name: "Storm Giant",
    type: "giant",
    cr: "13",
    cr_numeric: 13,
    ac: 16,
    hp: "230 (20d12 + 100)",
    size: "Huge",
    alignment: "Chaotic Good",
    description:
      "Storm giants are the mightiest and most noble of the true giants, dwelling in cloud castles and undersea palaces far from the affairs of lesser races. They wield lightning as a weapon and can breathe both air and water. Storm giants are contemplative and prophetic, intervening in mortal affairs only when the balance of the world is threatened.",
    stat_block:
      "STR 29 DEX 14 CON 20 INT 16 WIS 18 CHA 18 | Attacks: Greatsword +14 (6d6+9), Rock +14 (4d12+9, range 60/240) | Special: Lightning Strike (DC 17 Dex, 12d8 lightning), Innate Spellcasting (control weather, water breathing, levitate), Multiattack (2 greatsword), Amphibious",
    prompt_desc:
      "A regal giant with purple-tinged skin and flowing silver-white hair standing twenty-six feet tall, wearing robes of thundercloud gray embroidered with lightning motifs. Bolts of electricity arc between its fingers as it stands on a wind-swept cliff top, storm clouds swirling around its crown, eyes crackling with electric power.",
  },

  // ── Humanoids (5) ────────────────────────────────────────────────────
  {
    name: "Goblin",
    type: "humanoid",
    cr: "1/4",
    cr_numeric: 0.25,
    ac: 15,
    hp: "7 (2d6)",
    size: "Small",
    alignment: "Neutral Evil",
    description:
      "Goblins are small, cunning, and cowardly humanoids that infest caves and ruins across the world, attacking in overwhelming numbers when they have the advantage. They serve as minions to hobgoblins and bugbears, and they breed rapidly enough to replace their frequent losses. What they lack in individual strength they make up for in sheer malicious numbers.",
    stat_block:
      "STR 8 DEX 14 CON 10 INT 10 WIS 8 CHA 8 | Attacks: Scimitar +4 (1d6+2), Shortbow +4 (1d6+2) | Special: Nimble Escape (Disengage or Hide as bonus action)",
    prompt_desc:
      "A small green-skinned humanoid with oversized pointed ears, a flat nose, and beady yellow eyes full of malice, wearing scavenged leather armor and clutching a crude scimitar. It crouches in a torchlit cave among piles of stolen trinkets, baring sharp needle-like teeth in a feral grin.",
    adventure_tags: ["lost_mine"],
  },
  {
    name: "Orc",
    type: "humanoid",
    cr: "1/2",
    cr_numeric: 0.5,
    ac: 13,
    hp: "15 (2d8 + 6)",
    size: "Medium",
    alignment: "Chaotic Evil",
    description:
      "Orcs are savage, aggressive humanoids driven by a lust for battle and destruction instilled by their god Gruumsh. They form war bands that raid civilized lands, leaving devastation in their wake. Orcs respect only strength and will follow the most powerful warrior among them without question.",
    stat_block:
      "STR 16 DEX 12 CON 16 INT 7 WIS 11 CHA 10 | Attacks: Greataxe +5 (1d12+3), Javelin +5 (1d6+3) | Special: Aggressive (bonus action move toward hostile creature)",
    prompt_desc:
      "A broad-shouldered gray-green skinned humanoid with a brutish jutting jaw, prominent tusks, and a single scarred eye socket bearing the mark of Gruumsh. It wears crude plate armor pieced together from looted gear, wielding a notched greataxe, war paint streaked across its face.",
    adventure_tags: ["lost_mine"],
  },
  {
    name: "Kobold",
    type: "humanoid",
    cr: "1/8",
    cr_numeric: 0.125,
    ac: 12,
    hp: "5 (2d6 - 2)",
    size: "Small",
    alignment: "Lawful Evil",
    description:
      "Kobolds are small reptilian humanoids obsessed with dragons, claiming kinship with dragonkind and serving true dragons with fanatical devotion. What they lack in size and strength they compensate for with cunning traps and overwhelming numbers. Their warrens are labyrinths of deadfalls, pit traps, and murder holes.",
    stat_block:
      "STR 7 DEX 15 CON 9 INT 8 WIS 7 CHA 8 | Attacks: Dagger +4 (1d4+2), Sling +4 (1d4+2) | Special: Pack Tactics, Sunlight Sensitivity",
    prompt_desc:
      "A tiny reptilian humanoid with rusty-red scales, a long snout filled with small sharp teeth, and nervous darting yellow eyes with slit pupils. It wears a patchwork of scavenged leather scraps and clutches a crude dagger, standing in a narrow torchlit tunnel rigged with tripwires and pit traps.",
    adventure_tags: ["lost_mine"],
  },
  {
    name: "Gnoll",
    type: "humanoid",
    cr: "1/2",
    cr_numeric: 0.5,
    ac: 15,
    hp: "22 (5d8)",
    size: "Medium",
    alignment: "Chaotic Evil",
    description:
      "Gnolls are hyena-headed humanoids born from the demonic influence of the demon lord Yeenoghu, driven by an insatiable hunger for flesh and destruction. They roam the wilderness in savage war bands, leaving nothing but bones and ash in their wake. Gnolls do not build or create; they exist only to consume and destroy.",
    stat_block:
      "STR 14 DEX 12 CON 11 INT 6 WIS 10 CHA 7 | Attacks: Bite +4 (1d4+2), Spear +4 (1d6+2) | Special: Rampage (bonus action bite after reducing creature to 0 hp)",
    prompt_desc:
      "A tall lean humanoid with a matted hyena head, spotted brown fur, and a hunched predatory posture, jaws dripping with saliva. It wears a necklace of bones and tattered hide armor, gripping a blood-stained spear, cackling in the firelight of a burning village.",
  },
  {
    name: "Bugbear",
    type: "humanoid",
    cr: "1",
    cr_numeric: 1,
    ac: 16,
    hp: "27 (5d8 + 5)",
    size: "Medium",
    alignment: "Chaotic Evil",
    description:
      "Bugbears are hulking goblinoids that rely on stealth and ambush tactics despite their large size, preferring to strike from the shadows with devastating first blows. They are lazy, cruel bullies that dominate goblin tribes through intimidation and violence. A bugbear's shaggy fur and quiet tread make it surprisingly effective at lurking in darkness.",
    stat_block:
      "STR 15 DEX 14 CON 13 INT 8 WIS 11 CHA 9 | Attacks: Morningstar +4 (2d8+2), Javelin +4 (1d6+2) | Special: Brute (extra damage die on melee), Surprise Attack (+2d6 on first round), Stealth +6",
    prompt_desc:
      "A large hairy goblinoid with matted brown-black fur covering its muscular frame, beady orange eyes peering from beneath a heavy brow, long pointed ears swept back. It wields a heavy morningstar, lurking in the shadows of a dungeon corridor with surprising stealth for its bulk.",
    adventure_tags: ["lost_mine"],
  },

  // ── Monstrosities (5) ───────────────────────────────────────────────
  {
    name: "Mimic",
    type: "monstrosity",
    cr: "2",
    cr_numeric: 2,
    ac: 12,
    hp: "58 (9d8 + 18)",
    size: "Medium",
    alignment: "Neutral",
    description:
      "Mimics are shapeshifting predators that can alter their form to resemble ordinary objects such as treasure chests, doors, or furniture. When prey draws close enough to touch, the mimic reveals its true nature, lashing out with a powerful adhesive pseudopod. Dungeon delvers learn quickly to poke suspicious objects with a pole before reaching for treasure.",
    stat_block:
      "STR 17 DEX 12 CON 15 INT 5 WIS 13 CHA 8 | Attacks: Pseudopod +5 (1d8+3 + adhesive), Bite +5 (1d8+3 + 1d8 acid) | Special: Shapechanger, Adhesive (DC 13 Str to escape), Grappler, False Appearance",
    prompt_desc:
      "A treasure chest in a dungeon that has sprung open to reveal rows of jagged teeth, a long sticky tongue, and a single malevolent eye, its wooden surface morphing into glistening fleshy tissue. Pseudopods extend from its sides like muscular tentacles, the stone floor around it slick with adhesive drool.",
    adventure_tags: ["lost_mine", "tomb_of_horrors"],
  },
  {
    name: "Basilisk",
    type: "monstrosity",
    cr: "3",
    cr_numeric: 3,
    ac: 15,
    hp: "52 (8d8 + 16)",
    size: "Medium",
    alignment: "Unaligned",
    description:
      "The basilisk is an eight-legged reptilian horror whose gaze can turn living creatures to stone. It lurks in dark caverns surrounded by the petrified remains of its victims, which serve as both decoration and a warning. Travelers in basilisk territory learn to avert their eyes and use mirrors to navigate.",
    stat_block:
      "STR 16 DEX 8 CON 15 INT 2 WIS 8 CHA 7 | Attacks: Bite +5 (2d6+3 + 2d6 poison) | Special: Petrifying Gaze (DC 12 Con or restrained, then petrified)",
    prompt_desc:
      "An eight-legged reptilian creature with dull brown scales and a thick serpentine body, its jaws lined with serrated teeth and its terrible yellow eyes glowing with petrifying power. Stone statues of adventurers in poses of terror surround it in a rubble-strewn cavern.",
  },
  {
    name: "Hydra",
    type: "monstrosity",
    cr: "8",
    cr_numeric: 8,
    ac: 15,
    hp: "172 (15d12 + 75)",
    size: "Huge",
    alignment: "Unaligned",
    description:
      "The hydra is a reptilian horror with multiple serpentine heads that regenerate when severed, growing two new heads for each one lost unless the stumps are cauterized with fire or acid. It lurks in swamps and waterways, ambushing anything that ventures too close. The more heads a hydra possesses, the more dangerous and difficult it becomes to slay.",
    stat_block:
      "STR 20 DEX 12 CON 20 INT 2 WIS 10 CHA 7 | Attacks: Bite +8 (1d10+5, one per head) | Special: Multiple Heads (5), Reactive Heads (opportunity attack per head), Wakeful (always alert), Head Regrowth (2 new heads if not cauterized)",
    prompt_desc:
      "A massive five-headed reptilian beast rising from a murky swamp, each serpentine neck ending in a fanged head with glowing yellow eyes. Its scaled body is dark green and mottled with algae, powerful clawed legs planted in shallow water, all five heads hissing and snapping in different directions.",
  },
  {
    name: "Manticore",
    type: "monstrosity",
    cr: "3",
    cr_numeric: 3,
    ac: 14,
    hp: "68 (8d10 + 24)",
    size: "Large",
    alignment: "Lawful Evil",
    description:
      "A manticore has the body of a lion, bat-like wings, and a human-like face twisted into a permanent expression of savage hunger, with a tail studded with iron spikes it can hurl at prey. It is a cruel and cunning predator that toys with its food, engaging victims in mocking conversation before devouring them. Manticores are solitary hunters that claim vast territories.",
    stat_block:
      "STR 17 DEX 16 CON 17 INT 7 WIS 12 CHA 8 | Attacks: Bite +5 (1d8+3), Claw +5 (1d6+3), Tail Spike +5 (1d8+3, range 100/200) | Special: Multiattack (bite + 2 claws or 3 tail spikes), Tail Spike Regrowth (24 spikes)",
    prompt_desc:
      "A fearsome creature with the tawny muscular body of a great lion, leathery bat wings spread wide, and a disturbingly human face with rows of sharp teeth set in a cruel grin. Its leonine tail bristles with iron spikes, several already launched and embedded in a nearby tree, as it prowls a rocky mountain ledge.",
  },
  {
    name: "Displacer Beast",
    type: "monstrosity",
    cr: "3",
    cr_numeric: 3,
    ac: 13,
    hp: "85 (10d10 + 30)",
    size: "Large",
    alignment: "Lawful Evil",
    description:
      "A displacer beast resembles a sleek black panther with six legs and two barbed tentacles sprouting from its shoulders, but its most dangerous feature is its ability to project an illusion that makes it appear to be standing a few feet from its actual position. This displacement effect makes them extraordinarily difficult to strike. They are prized as hunting companions by the Unseelie fey.",
    stat_block:
      "STR 18 DEX 15 CON 16 INT 6 WIS 12 CHA 8 | Attacks: Tentacle +6 (1d6+4 + 1d6 piercing) | Special: Displacement (disadvantage on attacks against it until hit), Avoidance (half damage on Dex saves), Multiattack (2 tentacles)",
    prompt_desc:
      "A sleek six-legged panther-like beast with glossy midnight-black fur, two long barbed tentacles rising from its muscular shoulders. Its image shimmers and shifts, appearing slightly offset from its true position, green eyes glinting with predatory intelligence as it stalks through a shadowy forest.",
  },

  // ── Oozes (3) ────────────────────────────────────────────────────────
  {
    name: "Gelatinous Cube",
    type: "ooze",
    cr: "2",
    cr_numeric: 2,
    ac: 6,
    hp: "84 (8d10 + 40)",
    size: "Large",
    alignment: "Unaligned",
    description:
      "A gelatinous cube is a nearly transparent ooze that fills dungeon corridors exactly, silently gliding through passageways and dissolving everything organic in its path. Unwary adventurers often walk directly into one before realizing their peril, as the cube is almost invisible. The bones, coins, and equipment of dissolved victims can sometimes be seen floating within its body.",
    stat_block:
      "STR 14 DEX 3 CON 20 INT 1 WIS 6 CHA 1 | Attacks: Pseudopod +4 (3d6 acid) | Special: Engulf (DC 12 Dex or engulfed, 6d6 acid per turn), Transparent (DC 15 to notice), Ooze Cube (fills 10 ft space)",
    prompt_desc:
      "A ten-foot cube of nearly transparent gelatinous ooze filling a stone dungeon corridor, barely visible except for the suspended remains within it: corroded armor, floating bones, coins, and a half-dissolved adventurer's pack. The walls behind it shimmer with a faint acidic sheen.",
    adventure_tags: ["tomb_of_horrors"],
  },
  {
    name: "Black Pudding",
    type: "ooze",
    cr: "4",
    cr_numeric: 4,
    ac: 7,
    hp: "85 (10d10 + 30)",
    size: "Large",
    alignment: "Unaligned",
    description:
      "The black pudding is a tar-like ooze that dissolves flesh and metal alike with powerful acid. It can squeeze through the tiniest cracks and splits into smaller copies when struck with slashing or lightning damage. Black puddings are the bane of armored warriors, as their acid corrodes weapons and shields on contact.",
    stat_block:
      "STR 16 DEX 5 CON 16 INT 1 WIS 6 CHA 1 | Attacks: Pseudopod +5 (1d6+3 + 4d8 acid, corrodes armor/weapons) | Special: Amorphous, Corrosive Form (corrodes nonmagical armor/weapons on contact), Spider Climb, Split (slashing/lightning splits into two puddings)",
    prompt_desc:
      "A massive amorphous blob of tar-black slime oozing across a dungeon floor, its surface glistening with corrosive acid that pits and dissolves the stone beneath it. Partially digested metal equipment protrudes from its mass, and acidic tendrils reach outward seeking new material to consume.",
  },
  {
    name: "Ochre Jelly",
    type: "ooze",
    cr: "2",
    cr_numeric: 2,
    ac: 8,
    hp: "45 (6d10 + 12)",
    size: "Large",
    alignment: "Unaligned",
    description:
      "An ochre jelly is a yellowish-brown ooze that clings to dungeon ceilings and drops onto unsuspecting prey below. Like all oozes, it is mindless and driven purely by a chemical hunger, dissolving organic matter with potent acid. It can squeeze through gaps as narrow as an inch and splits into smaller jellies when struck with slashing or lightning.",
    stat_block:
      "STR 15 DEX 6 CON 14 INT 2 WIS 6 CHA 1 | Attacks: Pseudopod +4 (2d6+2 + 1d6 acid) | Special: Amorphous, Spider Climb, Split (slashing/lightning creates two jellies)",
    prompt_desc:
      "A large quivering mass of translucent ochre-yellow slime clinging to a dungeon ceiling, its amorphous body pulsing with slow digestive contractions. Faint shapes of dissolved bones are visible within, and drops of corrosive acid drip from its underside to the stone floor below.",
  },

  // ── Undead (5) ───────────────────────────────────────────────────────
  {
    name: "Lich",
    type: "undead",
    cr: "21",
    cr_numeric: 21,
    ac: 17,
    hp: "135 (18d8 + 54)",
    size: "Medium",
    alignment: "Neutral Evil",
    description:
      "A lich is an undead spellcaster who has bound its soul to a phylactery to achieve a twisted form of immortality. Only the most powerful and depraved wizards undertake the ritual of lichdom, sacrificing their humanity for eternal unlife and arcane mastery. As long as its phylactery endures, a lich cannot be permanently destroyed.",
    stat_block:
      "STR 11 DEX 16 CON 16 INT 20 WIS 14 CHA 16 | Attacks: Paralyzing Touch +12 (3d6 cold, DC 18 Con or paralyzed) | Special: Spellcasting (9th level, power word kill, meteor swarm, globe of invulnerability), Legendary Resistance (3/day), Legendary Actions (3), Rejuvenation (reforms at phylactery), Frightening Gaze (DC 18 Wis), Turn Resistance",
    prompt_desc:
      "A skeletal figure in tattered arcane robes of deep purple and black, its skull wreathed in eldritch green flame, pinpoints of malevolent light burning in hollow eye sockets. Bony fingers clutch a gnarled staff crackling with necrotic energy, surrounded by floating spell components and ancient tomes in a ruined wizard's sanctum.",
    adventure_tags: ["tomb_of_horrors"],
  },
  {
    name: "Vampire",
    type: "undead",
    cr: "13",
    cr_numeric: 13,
    ac: 16,
    hp: "144 (17d8 + 68)",
    size: "Medium",
    alignment: "Lawful Evil",
    description:
      "Vampires are undead predators that feed on the blood of the living, possessing supernatural charm, shapeshifting abilities, and devastating combat prowess. They are cunning manipulators who build networks of thralls and vampire spawn to serve their will. A vampire can only be truly destroyed by sunlight, a stake through the heart, or immersion in running water.",
    stat_block:
      "STR 18 DEX 18 CON 18 INT 17 WIS 15 CHA 18 | Attacks: Unarmed +9 (1d8+4, grapple), Bite +9 (1d6+4 + 3d6 necrotic, reduces max HP) | Special: Shapechanger (bat, mist, wolf), Legendary Resistance (3/day), Legendary Actions (3), Regeneration 20, Charm (DC 17 Wis), Children of the Night, Misty Escape, Spider Climb, Vampire Weaknesses",
    prompt_desc:
      "A pale aristocratic figure in elegant dark clothing with a high collar, blood-red eyes with slit pupils, elongated canine fangs, and slicked-back dark hair. Shadows gather around it like a living cloak, one pale hand extended with razor-sharp nails, standing in a candlelit gothic castle hall with crimson drapes.",
    adventure_tags: ["tomb_of_horrors"],
  },
  {
    name: "Zombie",
    type: "undead",
    cr: "1/4",
    cr_numeric: 0.25,
    ac: 8,
    hp: "22 (3d8 + 9)",
    size: "Medium",
    alignment: "Neutral Evil",
    description:
      "Zombies are the animated corpses of the dead, raised by dark magic to serve as tireless, unthinking servants. They shamble forward with single-minded determination, attacking the living with crude bludgeoning strikes. Though slow and stupid, zombies are disturbingly resilient, often continuing to fight even after suffering grievous wounds.",
    stat_block:
      "STR 13 DEX 6 CON 16 INT 3 WIS 6 CHA 5 | Attacks: Slam +3 (1d6+1) | Special: Undead Fortitude (DC 5 + damage, Con save to drop to 1 HP instead of 0)",
    prompt_desc:
      "A shambling humanoid corpse in various stages of decomposition, gray-green rotting flesh hanging from exposed bones, one arm hanging at a broken angle. Milky dead eyes stare vacantly, its jaw hangs loose revealing blackened teeth, tattered burial clothes caked with grave dirt as it lurches through a misty cemetery.",
    adventure_tags: ["lost_mine"],
  },
  {
    name: "Skeleton",
    type: "undead",
    cr: "1/4",
    cr_numeric: 0.25,
    ac: 13,
    hp: "13 (2d8 + 4)",
    size: "Medium",
    alignment: "Lawful Evil",
    description:
      "Skeletons are the reanimated bones of the dead, held together and animated by dark necromantic energy. They are more agile than zombies and can wield weapons and armor with grim proficiency. Skeletons obey their creator's commands with mechanical precision, making them favored minions of necromancers and liches.",
    stat_block:
      "STR 10 DEX 14 CON 15 INT 6 WIS 8 CHA 5 | Attacks: Shortsword +4 (1d6+2), Shortbow +4 (1d6+2) | Special: Damage Vulnerability (bludgeoning), Immune to poison/exhaustion",
    prompt_desc:
      "A bleached human skeleton animated by flickering points of red light in its hollow eye sockets, wearing rusted chainmail and a dented helm. It grips a notched shortsword in bony fingers, standing at attention in a torch-lit crypt alongside ranks of identical skeletal warriors.",
    adventure_tags: ["lost_mine", "tomb_of_horrors"],
  },
  {
    name: "Wraith",
    type: "undead",
    cr: "5",
    cr_numeric: 5,
    ac: 13,
    hp: "67 (9d8 + 27)",
    size: "Medium",
    alignment: "Neutral Evil",
    description:
      "A wraith is an incorporeal undead born from the lingering malice of an evil soul denied rest, appearing as a dark hooded figure of shifting shadow. Its life-draining touch can reduce the hardiest warrior to a withered husk, and those slain by a wraith rise as specters under its command. Wraiths are creatures of pure hatred, despising all living things.",
    stat_block:
      "STR 6 DEX 16 CON 16 INT 12 WIS 14 CHA 15 | Attacks: Life Drain +6 (4d8+3 necrotic, DC 14 Con or max HP reduced) | Special: Incorporeal Movement, Create Specter (from humanoid slain), Sunlight Sensitivity, Damage Resistances (acid, cold, fire, lightning, thunder), Immune to necrotic/poison",
    prompt_desc:
      "A hooded figure of swirling dark shadow and tattered black robes hovering above the ground, no visible face beneath the cowl save two burning points of baleful white light. Wisps of dark energy trail from its outstretched clawed hands, the air around it freezing and darkening, gravestones crumbling in its presence.",
  },
];

export const MONSTER_COUNT = MONSTERS.length;

export function buildMonsterPrompt(monster: Monster): string {
  const style =
    "painted fantasy illustration, dramatic lighting, dark atmospheric background, rich oil painting texture, masterpiece quality";
  const sizeDesc =
    monster.size === "Gargantuan"
      ? "towering colossal"
      : monster.size === "Huge"
        ? "massive"
        : monster.size === "Large"
          ? "imposing"
          : "";
  const prefix = sizeDesc ? `A ${sizeDesc} ` : "A ";
  return `${prefix}${monster.name} in a dramatic pose. ${monster.prompt_desc} ${style}, AD&D Monster Manual illustration, classic fantasy RPG creature.`;
}
