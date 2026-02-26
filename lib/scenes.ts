export type Scene = {
  name: string;
  category: "dungeon" | "cave" | "town" | "stronghold" | "mansion" | "wilderness" | "ruins" | "planar";
  mood: string;
  description: string;
  prompt_desc: string;
};

export const SCENES: Scene[] = [
  // ── Dungeon (6) ────────────────────────────────────────────────────────────
  {
    name: "Stone Corridor",
    category: "dungeon",
    mood: "tense",
    description:
      "A long, narrow passageway cut from living rock, lined with guttering torches in rusty iron sconces. The flagstones are worn smooth by centuries of boots and claws. Water seeps through cracks in the ceiling, leaving mineral stains on the walls. Somewhere ahead, the corridor branches into darkness.",
    prompt_desc:
      "A long narrow dungeon corridor of rough-hewn grey stone blocks, lit by flickering orange torches in iron wall sconces casting dancing shadows. The flagstone floor is worn smooth and slick with moisture. Water drips from cracks in the low arched ceiling, and the passage disappears into impenetrable darkness ahead. Cobwebs cling to the corners and ancient scratches mark the walls.",
  },
  {
    name: "Trap Room",
    category: "dungeon",
    mood: "deadly",
    description:
      "A deceptively ordinary chamber concealing lethal mechanisms — pressure plates in the floor, dart holes in the walls, and a ceiling that may descend without warning. The bones of previous adventurers serve as grim testimony to the room's dangers. Only the most observant survive.",
    prompt_desc:
      "A square dungeon chamber with a checkered stone floor hiding pressure plates, small dark holes lining the walls at chest height for poison darts. Scattered bones and rusted equipment of fallen adventurers litter the edges. A heavy stone ceiling block hangs ominously low on thick chains. Faint mechanical clicking echoes from within the walls, and a thin tripwire glints in the torchlight.",
  },
  {
    name: "Treasure Vault",
    category: "dungeon",
    mood: "awe",
    description:
      "A sealed chamber filled with the accumulated wealth of ages — gold coins piled in drifts, gemstones glittering in ornate chests, and magical items radiating faint auras on stone pedestals. The air is thick with the smell of old metal and ancient enchantments. But such hoards are never unguarded.",
    prompt_desc:
      "A grand underground vault chamber with reinforced stone walls, overflowing with mountains of gold coins, jeweled chalices, ornate crowns, and glittering gemstones spilling from iron-bound wooden chests. Magical weapons and artifacts rest on carved stone pedestals, each radiating a faint colored glow. Golden light reflects off every surface, and ancient protective runes are carved into the heavy vault door.",
  },
  {
    name: "Boss Chamber",
    category: "dungeon",
    mood: "ominous",
    description:
      "The deepest room of the dungeon, vast and imposing, clearly the lair of something terrible. Massive columns hold up a vaulted ceiling lost in shadow. The floor bears scorch marks, claw gouges, and dark stains. A raised dais at the far end suggests a throne or altar. The air thrums with malevolent power.",
    prompt_desc:
      "An enormous underground throne chamber with towering stone columns carved with demonic faces, supporting a vaulted ceiling lost in darkness far above. The stone floor is scarred with deep claw marks and blackened scorch patterns. A raised stone dais at the far end holds a massive dark throne flanked by burning braziers of green flame. Chains hang from the walls and an oppressive magical darkness gathers in the corners.",
  },
  {
    name: "Prison Cells",
    category: "dungeon",
    mood: "grim",
    description:
      "A row of cramped iron-barred cells carved into the dungeon rock, each barely large enough for a person to lie down. Rusty manacles hang from the walls, and the stench of misery lingers. Some cells still hold occupants — or what remains of them. A jailer's table sits at the corridor's end, covered in cruel implements.",
    prompt_desc:
      "A grim dungeon prison corridor lined with iron-barred cells carved into rough stone walls. Rusty manacles and chains hang from brackets inside each tiny cell. Dirty straw covers the floors, and a jailer's heavy wooden table at the end holds keys, whips, and branding irons. A single lantern casts harsh shadows through the bars, and rats scurry along the drainage channel in the floor.",
  },
  {
    name: "Flooded Passage",
    category: "dungeon",
    mood: "eerie",
    description:
      "A dungeon section where underground water has breached the stonework, flooding the corridor to waist depth. The dark water conceals the floor and whatever lurks beneath. Bioluminescent fungi on the walls provide a ghostly blue-green light, and ripples suggest something moving just below the surface.",
    prompt_desc:
      "A partially flooded dungeon passage with dark murky water reaching waist height, the stone walls slick with moisture and patches of glowing blue-green bioluminescent fungus. The ceiling drips steadily, creating expanding ripples on the still black water surface. Submerged archways lead deeper into flooded chambers, and something creates subtle disturbances just beneath the waterline. Ancient stonework crumbles where water has eroded the mortar.",
  },

  // ── Cave (6) ───────────────────────────────────────────────────────────────
  {
    name: "Cavern Hall",
    category: "cave",
    mood: "vast",
    description:
      "A natural cavern of staggering proportions, its ceiling vanishing into darkness hundreds of feet above. Massive stalactites and stalagmites form pillars where they've joined over millennia. The sound of dripping water echoes endlessly, and the scale makes torchlight feel insignificant against the ancient dark.",
    prompt_desc:
      "An immense natural cavern hall with a ceiling lost in darkness far overhead, massive stalactites and stalagmites forming natural pillars of pale limestone where they have merged over millennia. The cave floor is uneven with flowstone formations and shallow pools of crystal-clear water. A tiny campfire or torch provides the only warm light, dwarfed by the enormous scale of the natural cathedral. Mineral deposits streak the walls in bands of ochre, white, and grey.",
  },
  {
    name: "Underground Lake",
    category: "cave",
    mood: "mysterious",
    description:
      "A vast subterranean lake stretching beyond the reach of any light, its surface black and mirror-still. The water is impossibly deep and cold. Strange pale fish glide through the depths, and the cavern ceiling glitters with mineral deposits that resemble a starfield. A narrow stone shore provides the only dry ground.",
    prompt_desc:
      "A vast underground lake inside a massive cavern, the water perfectly still and black as obsidian, reflecting the glittering mineral deposits on the ceiling like an inverted night sky. The narrow rocky shore is lined with smooth water-worn stones. Pale blind fish are visible in the crystal-clear shallows near the edge. A small wooden boat is tied to a natural stone post, and the far shore is lost in absolute darkness.",
  },
  {
    name: "Crystal Grotto",
    category: "cave",
    mood: "wondrous",
    description:
      "A breathtaking natural chamber where massive crystals — amethyst, quartz, and selenite — jut from every surface, refracting and multiplying any light into a dazzling prismatic display. The crystals hum with a faint harmonic resonance. Some are large enough to walk through, creating a labyrinth of translucent walls.",
    prompt_desc:
      "A spectacular underground grotto filled with enormous natural crystals of purple amethyst, clear quartz, and translucent selenite jutting from the floor, walls, and ceiling at dramatic angles. Torchlight refracts through the crystal formations creating dazzling rainbow prismatic patterns across every surface. Some crystals are massive, taller than a person, forming a natural labyrinth of translucent walls that glow with inner light. The air shimmers with refracted color.",
  },
  {
    name: "Spider Nest",
    category: "cave",
    mood: "horrifying",
    description:
      "A cavern choked with layers of thick, sticky webbing stretching from wall to wall and floor to ceiling. Bundled cocoons hang everywhere — some disturbingly humanoid in shape. The webs vibrate with the movement of their enormous builders lurking in the shadows above. Bones and drained husks litter the floor beneath.",
    prompt_desc:
      "A cave chamber completely choked with layers of thick white spider webbing stretching between stalactites and across every surface. Dozens of wrapped cocoons hang from web strands, some clearly humanoid in shape. Enormous spiders with glossy black bodies lurk in the shadows of the ceiling, their many eyes glinting in the torchlight. Drained husks and scattered bones cover the sticky floor, and web-wrapped skeletons dangle from above.",
  },
  {
    name: "Dragon's Lair",
    category: "cave",
    mood: "terrifying",
    description:
      "A colossal cavern scorched and shaped by dragonfire over centuries. The walls are glazed smooth from intense heat, and the floor is carpeted with a vast hoard of gold, gems, and stolen treasures. Claw marks the size of wagon ruts scar every surface. The air is thick with the sulfurous smell of the beast and shimmering with residual heat.",
    prompt_desc:
      "An enormous dragon's lair cavern with walls glazed smooth and blackened by centuries of dragonfire. A vast hoard of gold coins, gemstones, crowns, and treasures is piled into mountains across the cavern floor. Massive claw gouges score the stone surfaces, and the air shimmers with heat haze. Charred bones of previous challengers are scattered among the treasure. Pools of molten rock glow orange in crevices, and sulfurous smoke drifts through the superheated air.",
  },
  {
    name: "Mushroom Forest",
    category: "cave",
    mood: "alien",
    description:
      "A vast underground cavern where enormous fungi have grown into a subterranean forest. Towering mushroom caps form a canopy overhead, their gills releasing clouds of luminous spores. Smaller fungi carpet the floor in every color, and strange creatures adapted to the eternal dark scuttle between the enormous stalks.",
    prompt_desc:
      "An underground cavern filled with an alien forest of enormous mushrooms and fungi, their massive caps forming a canopy high above. Bioluminescent mushrooms in blues, purples, and greens cast an otherworldly glow across the scene. Clouds of glowing spores drift through the air like slow-motion snow. The ground is carpeted with smaller colorful fungi, mosses, and strange pale plants. Thick fungal stalks the width of trees rise from the rich dark soil, and faint mist drifts between them.",
  },

  // ── Town (6) ───────────────────────────────────────────────────────────────
  {
    name: "Tavern Interior",
    category: "town",
    mood: "warm",
    description:
      "The heart of any adventuring town — a bustling common room filled with the smell of roasting meat, spilled ale, and pipe smoke. A massive stone hearth dominates one wall, and the barkeep works behind a scarred oak counter. Adventurers, merchants, and locals fill the heavy wooden tables, trading stories and striking bargains.",
    prompt_desc:
      "A bustling medieval fantasy tavern interior with a massive stone fireplace blazing with warm orange light. Heavy oak tables and benches fill the room, scarred by years of knife games and spilled drinks. A long wooden bar with beer taps and hanging tankards runs along one wall. Candles in iron chandeliers and wall sconces provide warm ambient light. The ceiling is low with exposed dark timber beams, and a wooden staircase leads to an upper floor.",
  },
  {
    name: "Marketplace",
    category: "town",
    mood: "vibrant",
    description:
      "A sprawling open-air market where merchants hawk exotic wares under colorful canvas awnings. Stalls overflow with spices, fabrics, weapons, potions, and curiosities from distant lands. The air is thick with the cries of vendors, the smell of street food, and the press of crowds from every race and walk of life.",
    prompt_desc:
      "A bustling medieval fantasy marketplace with rows of colorful canvas-covered merchant stalls selling exotic wares. Bolts of dyed fabric, racks of weapons, crates of spices, hanging dried herbs, and shelves of potion bottles fill the stalls. A diverse crowd of humans, elves, dwarves, and other fantasy races fills the cobblestone square. Banners and pennants flutter from poles, smoke rises from a street food vendor's grill, and a stone fountain stands at the center.",
  },
  {
    name: "Temple Sanctuary",
    category: "town",
    mood: "sacred",
    description:
      "The inner sanctum of a grand temple, where towering stained-glass windows cast colored light across polished marble floors. A great altar stands at the center, flanked by ever-burning holy flames. The vaulted ceiling is painted with scenes of divine glory, and the air hums with residual divine power that makes the skin tingle.",
    prompt_desc:
      "A grand medieval fantasy temple interior with soaring vaulted ceilings painted with divine scenes in gold and azure. Massive stained-glass windows cast shafts of colored light across polished white marble floors. A magnificent altar of white stone stands at the center, flanked by pillars of carved alabaster and ever-burning golden holy flames in ornate braziers. Rows of wooden pews line the nave, and incense smoke curls through beams of multicolored light.",
  },
  {
    name: "Harbor Docks",
    category: "town",
    mood: "adventurous",
    description:
      "A busy waterfront where tall-masted ships creak at their moorings and longshoremen haul cargo along weathered wooden piers. The salt air mingles with tar, fish, and exotic spices from foreign holds. Seagulls wheel overhead, and the water slaps against barnacle-crusted pilings. Every ship represents a possible adventure.",
    prompt_desc:
      "A busy medieval fantasy harbor with tall-masted sailing ships moored at weathered wooden piers. Longshoremen carry barrels and crates along the docks, and fishing boats bob in the choppy water. The waterfront is lined with warehouses, chandler shops, and seaside taverns. Seagulls wheel in the overcast sky, salt spray mists the air, and coils of thick rope, fishing nets, and anchor chains are piled on the dock planks. A lighthouse stands on the rocky breakwater in the distance.",
  },
  {
    name: "Back Alley",
    category: "town",
    mood: "dangerous",
    description:
      "A narrow, refuse-strewn alley between leaning timber-frame buildings, where the town's law rarely reaches. Shadows pool in doorways and behind stacked crates, perfect for ambushes and clandestine meetings. A cat hisses from a windowsill, and the distant sound of the main street feels a world away.",
    prompt_desc:
      "A narrow dark alley between tall leaning timber-frame medieval buildings, their upper stories almost touching overhead and blocking most of the sky. Refuse and broken crates litter the muddy cobblestones. A single dim lantern hangs from a rusty bracket, casting harsh shadows. Suspicious doorways and dark alcoves line the walls, a mangy cat perches on a rain barrel, and fog drifts through the passage. Laundry lines with tattered cloth stretch between the buildings above.",
  },
  {
    name: "Town Gate",
    category: "town",
    mood: "imposing",
    description:
      "The main entrance to a walled settlement — a fortified gatehouse with heavy iron-bound oak doors, a raised portcullis, and murder holes in the ceiling of the passage. Guards in town livery check travelers and merchants, while the road beyond leads into the wider world of adventure and danger.",
    prompt_desc:
      "A massive fortified medieval town gatehouse with two round towers flanking heavy iron-bound oak double doors beneath a pointed stone arch. A heavy iron portcullis is raised in its grooves, and murder holes are visible in the ceiling of the gate passage. Guards in matching livery with halberds stand at attention. The cobblestone road passes through the gate, with a wooden drawbridge over a dry moat visible in front. Town walls of thick grey stone extend to either side, with crenellated battlements above.",
  },

  // ── Stronghold (6) ─────────────────────────────────────────────────────────
  {
    name: "Throne Room",
    category: "stronghold",
    mood: "majestic",
    description:
      "The seat of power — a vast hall dominated by a raised dais bearing an ornate throne. Rich tapestries depicting the realm's history line the walls, and a crimson carpet runs from the great doors to the throne's steps. Courtiers and guards line the sides, and the weight of authority fills the air like a physical force.",
    prompt_desc:
      "A magnificent medieval throne room with a soaring vaulted ceiling supported by massive stone columns. A grand throne of carved dark wood and gold leaf sits atop a raised stone dais at the far end, beneath a massive heraldic banner. A long crimson carpet runs the length of the polished marble floor from ornate double doors to the throne steps. Rich tapestries depicting battles and coronations line the walls, and tall arched windows let in dramatic shafts of light. Iron chandeliers with dozens of candles hang from chains above.",
  },
  {
    name: "Castle Battlements",
    category: "stronghold",
    mood: "windswept",
    description:
      "The top of the castle walls, with crenellated parapets offering a commanding view of the surrounding lands. The wind whips banners on their poles and tugs at cloaks. Arrow slits and machicolations line the walls, and watch towers rise at regular intervals. From here, approaching armies or lone travelers are visible for miles.",
    prompt_desc:
      "Castle battlements atop a high stone curtain wall with crenellated parapets and merlon gaps looking out over a vast landscape below. Heraldic banners snap in the strong wind from tall flagpoles. Arrow slit windows line the inner wall, and a round watchtower rises at the corner. The walkway is wide enough for two soldiers abreast, with worn stone steps leading down. The dramatic sky beyond shows storm clouds gathering on the horizon, and the surrounding countryside stretches to distant mountains.",
  },
  {
    name: "Great Hall",
    category: "stronghold",
    mood: "festive",
    description:
      "The castle's main gathering hall, set for a grand feast. Enormous trestle tables groan under platters of roasted meats, bread, fruit, and flagons of wine. A roaring fire fills the hall's massive hearth, hunting trophies and weapons adorn the walls, and a minstrel gallery overlooks the revelry from above.",
    prompt_desc:
      "A grand medieval castle great hall set for a lavish feast, with enormous trestle tables laden with roasted meats, bread loaves, fruit platters, cheese wheels, and flagons of wine and ale. A massive stone fireplace with a roaring fire dominates one wall, flanked by mounted hunting trophies and crossed weapons. The timber-beamed ceiling is high and smoke-darkened, iron candelabras provide warm light, and a minstrel gallery balcony overlooks the hall from one end. Heraldic shields line the upper walls.",
  },
  {
    name: "Armory",
    category: "stronghold",
    mood: "martial",
    description:
      "A fortified chamber filled with the tools of war — racks of swords, spears, and halberds line the walls, suits of armor stand in silent rows, and barrels of arrows and bolts are stacked in corners. The smell of oil and steel pervades everything. A weapon master's workbench holds tools for maintenance and repair.",
    prompt_desc:
      "A stone-walled castle armory chamber filled with organized racks of swords, spears, halberds, and axes along every wall. Complete suits of plate armor stand on wooden stands in rows like silent sentinels. Barrels of arrows and crossbow bolts are stacked in corners, and shields bearing the castle's heraldry hang from pegs. A heavy wooden workbench is covered with oiling rags, whetstones, and armor repair tools. The room is lit by iron lanterns, and the air smells of steel and weapon oil.",
  },
  {
    name: "War Room",
    category: "stronghold",
    mood: "strategic",
    description:
      "A secure chamber where campaigns are planned and the fate of kingdoms decided. A massive table dominates the center, covered with detailed maps, painted wooden troop markers, and scattered intelligence reports. Candles burn low as commanders argue strategy, and the walls are lined with maps of the realm and enemy territories.",
    prompt_desc:
      "A castle war room with a massive oak table at the center covered with detailed parchment maps, painted wooden troop markers in different colors, quill pens, and sealed letters. Candles in heavy iron holders burn low, dripping wax onto the maps. The stone walls are covered with pinned maps of territories and fortifications, with colored pins marking positions. A suit of armor stands in one corner, and heavy curtains cover the arrow-slit windows. The atmosphere is tense and focused.",
  },
  {
    name: "Drawbridge",
    category: "stronghold",
    mood: "dramatic",
    description:
      "The castle's main entrance — a heavy wooden drawbridge spanning a deep moat, flanked by massive twin gatehouse towers. Heavy chains connect the bridge to a winch mechanism inside. When raised, the castle becomes an island fortress. The bridge creaks under the weight of horses and carts, and the dark water below conceals unknown depths.",
    prompt_desc:
      "A massive medieval castle drawbridge of heavy oak planks reinforced with iron bands, spanning a wide dark moat. Two imposing round gatehouse towers of grey stone flank the entrance, with a heavy iron portcullis between them. Thick chains connect the bridge to the castle walls, and the winch mechanism is visible above. The moat water is dark and murky, reflecting the castle walls. The bridge is wide enough for a cart, and the castle's main keep rises dramatically behind the gatehouse against a cloudy sky.",
  },

  // ── Mansion (6) ────────────────────────────────────────────────────────────
  {
    name: "Grand Ballroom",
    category: "mansion",
    mood: "opulent",
    description:
      "A vast and lavish chamber designed for the grandest social occasions. Crystal chandeliers cast prismatic light across a polished marble dance floor. Gilded mirrors line the walls, multiplying the candlelight infinitely. Tall arched windows open onto a moonlit garden, and a musician's gallery overlooks the space from above.",
    prompt_desc:
      "An enormous opulent ballroom with a gleaming polished white marble floor reflecting the light of three massive crystal chandeliers hanging from an ornately painted ceiling with gold leaf and frescoes. Tall gilded mirrors in rococo frames line the walls between floor-to-ceiling arched windows draped with heavy burgundy velvet curtains. A musician's gallery with gilded railings overlooks the room from a mezzanine level. The style is baroque grandeur with every surface decorated in gold, cream, and crimson.",
  },
  {
    name: "Haunted Library",
    category: "mansion",
    mood: "unsettling",
    description:
      "A two-story library crammed with ancient volumes, where books occasionally fall from shelves on their own and pages turn without wind. A cold draft persists regardless of the season, candles flicker and die without cause, and shadowy figures are glimpsed in peripheral vision. The knowledge here is vast — and some of it was never meant for mortal eyes.",
    prompt_desc:
      "A two-story gothic mansion library with towering dark wood bookshelves crammed with ancient leather-bound books and scrolls. A rolling ladder reaches the upper shelves, and several books hover in midair, their pages turning on their own. Candles flicker erratically in tarnished candelabras, and cold mist drifts along the floor. A ghostly translucent figure is barely visible between the shelves. Dust motes swirl in strange patterns, and a heavy desk is covered with open grimoires and scattered papers.",
  },
  {
    name: "Wine Cellar",
    category: "mansion",
    mood: "secretive",
    description:
      "A cool, vaulted stone cellar lined with dusty wine racks stretching into shadow. Thousands of bottles rest in their cradles, some dating back centuries. The oldest vintages are locked behind iron gates. A tasting table sits under a single lantern, and a concealed door behind one rack leads to chambers the lord prefers to keep hidden.",
    prompt_desc:
      "A deep vaulted stone wine cellar with arched brick ceiling and rows of dark wooden wine racks stretching into shadow, holding thousands of dusty bottles. Cobwebs drape the oldest sections, and some racks are locked behind ornate iron gates. A heavy oak tasting table under a single hanging lantern holds uncorked bottles and crystal glasses. The floor is worn flagstone, the air is cool and still, and one section of wine rack appears slightly askew, hinting at a hidden passage behind it.",
  },
  {
    name: "Portrait Gallery",
    category: "mansion",
    mood: "haunting",
    description:
      "A long gallery lined on both sides with oil paintings of the family's ancestors, their eyes seeming to follow visitors as they pass. The portraits span centuries, showing the family's rise and its darker chapters. Some subjects look noble and proud; others have an unmistakable cruelty in their painted eyes. The newest frame at the end stands conspicuously empty.",
    prompt_desc:
      "A long mansion portrait gallery with dark wood-paneled walls lined with ornate gold-framed oil paintings of aristocratic figures spanning centuries of fashion and style. The portraits are lit by individual brass picture lamps, and the painted eyes seem to follow the viewer. The polished hardwood floor reflects the portraits, and a red velvet rope separates viewers from the oldest paintings. At the far end of the gallery, one ornate frame stands conspicuously empty, its brass nameplate freshly polished.",
  },
  {
    name: "Master Chamber",
    category: "mansion",
    mood: "luxurious",
    description:
      "The lord's private bedchamber — an enormous room dominated by a canopied four-poster bed draped in silk and velvet. A fireplace crackles behind an ornate screen, rich tapestries insulate the stone walls, and a writing desk holds the lord's private correspondence. Every detail speaks of wealth, comfort, and closely guarded secrets.",
    prompt_desc:
      "A lavish nobleman's bedchamber with an enormous four-poster bed draped in deep burgundy silk and velvet curtains with gold fringe. A carved marble fireplace with a crackling fire warms the room, and rich tapestries cover the stone walls. An ornate writing desk near the window holds sealed letters and a quill inkwell. Heavy persian rugs cover the stone floor, a dressing screen of lacquered wood stands in one corner, and the leaded glass windows look out onto moonlit grounds.",
  },
  {
    name: "Courtyard Garden",
    category: "mansion",
    mood: "serene",
    description:
      "An enclosed garden within the mansion's walls, meticulously maintained with geometric hedgerows, flowering bushes, and a central fountain. Stone benches offer quiet contemplation, and climbing roses cover the surrounding walls. By moonlight the garden takes on an ethereal quality, with fireflies drifting among the blossoms and the fountain's gentle music filling the still air.",
    prompt_desc:
      "A beautiful enclosed mansion courtyard garden with geometric boxwood hedgerows, blooming rose bushes, and flowering vines climbing the surrounding stone walls. A ornate stone fountain with a carved cherub centerpiece gently flows at the center, surrounded by a circular gravel path. Stone benches sit beneath flowering arbors, and lanterns on iron posts cast warm pools of light across the manicured grounds. Fireflies drift among the blossoms in the twilight air, and a stone archway leads back into the mansion.",
  },

  // ── Wilderness (6) ─────────────────────────────────────────────────────────
  {
    name: "Forest Path",
    category: "wilderness",
    mood: "enchanted",
    description:
      "A winding trail through ancient old-growth forest, where massive trees form a cathedral-like canopy overhead. Shafts of golden sunlight pierce the leaf cover, illuminating motes of pollen and drifting seeds. The path is soft with centuries of fallen leaves, and the forest hums with birdsong and the rustle of unseen creatures.",
    prompt_desc:
      "A winding dirt path through an ancient old-growth forest with massive gnarled trees whose intertwined branches form a dense green canopy high overhead. Shafts of golden sunlight pierce through gaps in the leaves, illuminating drifting pollen and mist. The path is carpeted with brown and gold fallen leaves, and thick moss covers exposed roots and boulders along the trail. Wildflowers grow in the sun patches, and the forest extends into misty green depths on both sides.",
  },
  {
    name: "Mountain Pass",
    category: "wilderness",
    mood: "perilous",
    description:
      "A narrow trail carved along a sheer mountain face, with a dizzying drop on one side and bare rock on the other. The wind howls through the gap, threatening to tear travelers from the path. Snow and ice make the footing treacherous, and the pass is the only route through the mountain range for a hundred miles.",
    prompt_desc:
      "A narrow dangerous mountain pass trail carved into a sheer cliff face, with a terrifying drop into misty depths on one side and bare grey rock wall on the other. Snow and ice cling to the narrow path, and fierce wind whips clouds of snow horizontally through the gap. Jagged mountain peaks rise on either side against a dramatic stormy sky. The trail is barely wide enough for single file, with crumbling edges and loose scree. Distant snow-capped peaks are visible through gaps in the swirling clouds.",
  },
  {
    name: "Desert Oasis",
    category: "wilderness",
    mood: "refuge",
    description:
      "A miraculous pool of clear water surrounded by date palms and lush vegetation, a jewel of life in an endless sea of sand. The water is fed by an underground spring and attracts all manner of desert creatures. Travelers rest in the shade of the palms, grateful for respite from the merciless sun. Ancient stones near the water suggest this oasis has been a waypoint for millennia.",
    prompt_desc:
      "A lush desert oasis with a pool of crystal-clear turquoise water surrounded by tall date palm trees and green vegetation, set amid vast golden sand dunes under a blazing blue sky. The water reflects the palm fronds and sky perfectly. Ancient weathered stone ruins of a wayshrine sit near the water's edge. A merchant's tent with colorful fabric is pitched in the shade, and camels rest nearby. Heat shimmer distorts the distant sand dunes, and the contrast between the vibrant green oasis and barren desert is stark.",
  },
  {
    name: "Swamp Bog",
    category: "wilderness",
    mood: "oppressive",
    description:
      "A fetid morass of dark water, sucking mud, and tangled vegetation where the ground is never truly solid. Dead trees rise from the muck like skeletal fingers, draped in hanging moss. Clouds of biting insects swarm in the heavy air, and bubbles of swamp gas break the still surface. Unseen things shift and splash in the murky water.",
    prompt_desc:
      "A dark oppressive swamp with stagnant murky water between mounds of spongy moss-covered earth. Dead grey trees stand at twisted angles, their bare branches draped with hanging curtains of spanish moss. Thick fog hugs the water surface, and bubbles of swamp gas rise and pop in the still water. Gnarled roots break the surface like clutching fingers, and patches of sickly green algae cover much of the water. The light is dim and filtered through the fog, giving everything a grey-green cast.",
  },
  {
    name: "Coastal Cliff",
    category: "wilderness",
    mood: "wild",
    description:
      "Towering chalk or granite cliffs battered by the relentless sea, where waves crash and spray reaches hundreds of feet up the rock face. Hardy grasses and wildflowers cling to the clifftop, bent permanently by the wind. Seabirds nest in the cliff faces, and the view from the top stretches to the infinite horizon where sea meets sky.",
    prompt_desc:
      "Dramatic coastal cliffs of weathered grey stone dropping sheer into a churning sea far below, with massive waves crashing against the rock and sending white spray high up the cliff face. The clifftop is covered with windswept green grass and yellow wildflowers bent by the constant ocean wind. Seabirds wheel against a dramatic sky with towering cumulus clouds lit by golden sunlight. A narrow path follows the cliff edge, and a lonely stone cairn or marker stands at the precipice. The vast ocean stretches to the horizon.",
  },
  {
    name: "River Crossing",
    category: "wilderness",
    mood: "uncertain",
    description:
      "A broad river at a shallow ford where the current runs swift and cold over a gravel bed. An old stone bridge — or its ruins — spans part of the crossing, and the banks are churned to mud by the passage of countless travelers and wagons. The river marks a border between settled lands and the wild beyond, and not all who cross do so with good intentions.",
    prompt_desc:
      "A broad river at a shallow ford with swift water flowing over a gravel bed, flanked by muddy churned banks showing signs of heavy traffic. The ruins of an ancient stone bridge stand partially collapsed, its remaining arches rising from the rushing water. Thick forest lines both banks, and a rough trail leads down to the water's edge through trampled mud and wagon ruts. Mist rises from the cold water in the morning light, and the far bank looks wilder and more overgrown than the near side.",
  },

  // ── Ruins (6) ──────────────────────────────────────────────────────────────
  {
    name: "Crumbling Temple",
    category: "ruins",
    mood: "forgotten",
    description:
      "The remains of a once-grand temple to a forgotten god, its roof collapsed and walls crumbling. Vines and trees have invaded the sanctuary, growing through cracks in the marble floor. The altar still stands, worn but intact, and faded murals on the remaining walls hint at the deity's lost domain. A faint residual holiness — or something darker — lingers in the stones.",
    prompt_desc:
      "The overgrown ruins of an ancient stone temple with collapsed roof sections open to the sky, massive columns still standing but cracked and vine-covered. Trees and thick vegetation have invaded through the broken walls, roots splitting the cracked marble floor. A weathered stone altar still stands at the center, mossy but intact. Faded painted murals are barely visible on the remaining wall sections. Shafts of sunlight stream through the gaps in the ruined ceiling, illuminating drifting dust and pollen in the still air.",
  },
  {
    name: "Overgrown Fortress",
    category: "ruins",
    mood: "melancholy",
    description:
      "A military fortress long abandoned, its walls breached and towers half-collapsed. Nature has reclaimed the bailey — grass covers the parade ground, saplings grow from the battlements, and ivy blankets entire sections of wall. The ghost of military order is still visible in the layout, but the fortress now serves only as shelter for wildlife and the occasional bandit.",
    prompt_desc:
      "A ruined medieval fortress with crumbling stone walls partially collapsed and overgrown with thick ivy and climbing vines. A collapsed tower leans at a dangerous angle, and trees grow from the cracked battlements. The inner bailey is a meadow of wild grass and wildflowers where a parade ground once stood. Rusted iron gate hinges hang on the broken gatehouse, and moss covers every stone surface. Birds nest in the arrow slits, and the overall atmosphere is one of nature slowly consuming the works of men.",
  },
  {
    name: "Sunken City",
    category: "ruins",
    mood: "ancient",
    description:
      "The partially submerged remains of a once-great city, its towers and temples rising from shallow coastal waters or a drained lakebed. Barnacles and coral encrust the carved stonework, and seaweed drapes from window frames. At low tide, streets and plazas emerge briefly, offering glimpses of a civilization that rivaled any in the modern world.",
    prompt_desc:
      "The ruins of an ancient city partially submerged in shallow turquoise water, with the tops of stone towers, temple columns, and archways rising above the waterline. Barnacles and coral encrust the carved stonework, and seaweed hangs from empty window frames. At the waterline, worn stone streets and a plaza are visible just beneath the clear surface. Broken statues of forgotten rulers stand waist-deep in the gentle surf. Schools of colorful fish swim through submerged doorways, and the intact dome of a great building rises prominently above the water.",
  },
  {
    name: "Ancient Battlefield",
    category: "ruins",
    mood: "haunted",
    description:
      "A vast field where a terrible battle was fought long ago, the evidence still visible in the landscape. Rusted weapons and fragments of armor still surface after heavy rains. The ground is pockmarked and uneven, and nothing grows quite right here — the grass is a sickly color, and trees are stunted and twisted. On foggy nights, the sounds of battle are said to echo across the field.",
    prompt_desc:
      "A vast ancient battlefield stretching across a desolate plain under an overcast grey sky. Rusted broken swords, shattered shields, and fragments of armor protrude from the churned earth. The grass grows in sickly yellowish patches, and twisted dead trees dot the landscape. Ancient siege engine remains rot in the distance. A thick low fog clings to the ground, and ghostly translucent figures of soldiers are faintly visible in the mist, locked in eternal combat. A crumbling stone monument or cairn marks the center of the field.",
  },
  {
    name: "Wizard's Tower",
    category: "ruins",
    mood: "arcane",
    description:
      "The remains of a wizard's tower, its upper floors blasted away by some catastrophic magical accident or deliberate attack. The surviving lower levels contain shattered alchemical equipment, scorched bookshelves, and magical residue that still sparks and glows. The air itself feels unstable, warping subtly around concentrations of lingering enchantment.",
    prompt_desc:
      "A ruined wizard's tower with its upper half shattered and blasted away, the broken top edge scorched black and crackling with residual magical energy in blue and purple arcs. The surviving lower stone structure is covered in faded arcane symbols and runes that still faintly glow. Shattered glass from blown-out windows glitters on the ground among scattered books and broken alchemical equipment. Wild magical effects distort the air around the tower — floating stones, color-shifted patches, and gravity anomalies where debris hangs suspended in midair.",
  },
  {
    name: "Stone Circle",
    category: "ruins",
    mood: "primal",
    description:
      "A ring of massive standing stones on a windswept hilltop, erected by a civilization so ancient that no records of its builders survive. The stones are carved with spiraling symbols that seem to shift in moonlight. The circle aligns with celestial events, and on certain nights the air within the ring crackles with raw elemental power that draws druids and the fey alike.",
    prompt_desc:
      "A ring of massive standing stones on a windswept hilltop under a dramatic sky with the moon rising between two of the tallest menhirs. The weathered grey stones are twice the height of a person, carved with ancient spiral and knotwork symbols that seem to glow faintly in the moonlight. The grass within the circle is a deeper green than outside, and faint motes of blue-white energy drift between the stones. A worn stone altar sits at the center, and the surrounding moorland stretches to the horizon in all directions. The atmosphere is one of ancient, patient power.",
  },

  // ── Planar (6) ─────────────────────────────────────────────────────────────
  {
    name: "Hellscape",
    category: "planar",
    mood: "infernal",
    description:
      "A blasted wasteland of the lower planes, where rivers of molten rock flow between jagged obsidian crags and the sky burns perpetual crimson. Tortured screams echo across the landscape, and the air reeks of brimstone. Iron fortresses of fiendish design rise from the scorched earth, and chains the size of bridges span impossible chasms.",
    prompt_desc:
      "A hellish infernal landscape with rivers of glowing molten lava flowing between jagged black obsidian rock formations under a sky of perpetual dark crimson and billowing smoke. Massive iron chains span chasms of fire, and cruel iron fortresses with spike-covered towers rise from the scorched basalt. The ground cracks with inner heat, and geysers of flame erupt randomly. Distant mountains of black rock glow red at their peaks, and the entire scene is lit by the hellish orange-red glow of the lava and burning sky. Ash falls like black snow.",
  },
  {
    name: "Feywild Grove",
    category: "planar",
    mood: "intoxicating",
    description:
      "A clearing in the Feywild where reality operates on dream logic and everything is more vivid than the material world. The colors are impossibly saturated, flowers bloom in improbable hues, and the light has a golden quality that makes everything beautiful. Time flows strangely here — minutes may pass as days, or years as moments. The fey court's laughter echoes from nowhere.",
    prompt_desc:
      "An enchanted Feywild forest grove with impossibly vivid saturated colors — trees with silver bark and leaves of gold, purple, and turquoise. Enormous flowers in impossible colors bloom everywhere, and luminous butterflies the size of birds drift through golden shafts of magical light. Tiny glowing fey creatures flit between the branches. The grass sparkles with diamond dew, mushroom rings glow with inner light, and the air is thick with drifting luminous pollen. Everything appears hyper-real and dreamlike, with soft golden light suffusing the entire scene.",
  },
  {
    name: "Astral Void",
    category: "planar",
    mood: "infinite",
    description:
      "The Astral Plane — a vast silvery void where thought is movement and distance is meaningless. Shimmering curtains of color mark portals to other planes, and the petrified corpses of dead gods drift silently through the infinite expanse. Psychic wind occasionally howls through the void, and githyanki war vessels sail the silver seas between the worlds.",
    prompt_desc:
      "The vast Astral Plane rendered as an infinite silvery void filled with drifting motes of light and swirling nebula-like clouds of silver, blue, and purple energy. Enormous shimmering curtains of color hang in space — portals to other planes of existence. The massive petrified body of a dead god drifts in the far distance, its features still recognizable but grey and lifeless. Floating chunks of rock from destroyed worlds tumble slowly through the void, and streams of silver psychic energy flow like rivers through the emptiness.",
  },
  {
    name: "Elemental Chaos",
    category: "planar",
    mood: "cataclysmic",
    description:
      "The roiling boundary where the elemental planes collide — fire meets water in explosions of steam, earth grinds against air in howling sandstorms, and the landscape reshapes itself moment by moment. Islands of relative stability exist briefly before being torn apart. The raw stuff of creation churns in magnificent, terrifying disorder.",
    prompt_desc:
      "A chaotic elemental landscape where all four elements collide violently — a river of molten lava pours into a churning ocean creating massive explosions of steam, while floating islands of rock and earth tumble through howling winds. Tornadoes of fire spiral upward, walls of water hang frozen in midair, and crystal formations of pure elemental ice jut from floating rock platforms. Lightning arcs between the elements, and the sky is a swirling maelstrom of all elemental colors — orange flame, blue water, brown earth, and white wind — in constant violent motion.",
  },
  {
    name: "Shadowfell Gloom",
    category: "planar",
    mood: "despairing",
    description:
      "The Shadowfell — a dark mirror of the material world where colors are muted, joy is drained, and everything exists in a state of decay and entropy. Familiar landmarks appear as twisted, crumbling versions of themselves. The sky is perpetually overcast in shades of grey, shadows move on their own, and the pervasive despair saps the will to continue.",
    prompt_desc:
      "A desolate Shadowfell landscape — a dark twisted mirror version of a normal countryside where all color is drained to shades of grey, black, and muted purple. Dead leafless trees with grasping branch silhouettes stand against a perpetually overcast sky of dark grey clouds. A crumbling version of a familiar village sits abandoned, its buildings sagging and rotting. Shadows move independently of their sources, and a thick dark fog clings to everything. The overall palette is desaturated and oppressive, with the only light being a dim grey glow from the sunless sky.",
  },
  {
    name: "Celestial Court",
    category: "planar",
    mood: "transcendent",
    description:
      "The upper planes made manifest — a realm of impossible beauty where architecture of pure light and crystal rises against a sky of eternal golden dawn. The air itself is warm and carries the sound of distant choral music. Everything radiates benevolence and peace, and mortal visitors often weep at the sheer overwhelming glory. Divine servants move purposefully through halls that would humble any mortal cathedral.",
    prompt_desc:
      "A magnificent celestial realm with soaring architecture of pure white marble, gold, and living crystal rising against a sky of eternal golden sunrise with no sun visible. Massive arched bridges of light span between floating crystalline towers and cathedral-like structures. The air glows with warm golden light, and motes of pure radiance drift like luminous snow. Angelic figures with white wings move along the gleaming paths, and the structures are decorated with divine symbols in brilliant gold. Clouds of soft white and gold form the ground, and shafts of divine light descend from above like solid pillars of brilliance.",
  },
];

export const SCENE_COUNT = SCENES.length;

export function buildScenePrompt(scene: Scene): string {
  return `${scene.prompt_desc} dramatic lighting, rich atmospheric detail, painted fantasy illustration, masterpiece quality, AD&D adventure module illustration.`;
}
