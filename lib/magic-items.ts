export type MagicItem = {
  name: string;
  category: "weapon" | "armor" | "ring" | "rod" | "wand" | "potion" | "scroll" | "wondrous" | "artifact";
  rarity: "common" | "uncommon" | "rare" | "very_rare" | "legendary" | "artifact";
  description: string;
  prompt_desc: string;
};

export const MAGIC_ITEMS: MagicItem[] = [
  // ── Weapons (8) ───────────────────────────────────────────────────────────
  {
    name: "Flame Tongue",
    category: "weapon",
    rarity: "rare",
    description:
      "A longsword that bursts into flame upon command, shedding bright light and searing foes with magical fire. The blade burns with an intensity that can ignite combustibles and deals devastating fire damage in addition to its keen edge. Many a troll has met its final end at the hands of a warrior wielding this feared weapon.",
    prompt_desc:
      "A gleaming steel longsword engulfed in roaring orange and red flames that lick along the entire blade. The crossguard is forged in the shape of stylized phoenix wings, and the leather-wrapped grip is blackened from heat. Embers drift from the blade's edge, casting dancing firelight across a dark stone surface.",
  },
  {
    name: "Frost Brand",
    category: "weapon",
    rarity: "very_rare",
    description:
      "This enchanted blade radiates an aura of bitter cold, extinguishing flames and protecting its wielder from fire-based attacks. When drawn, the air around the sword crystallizes with frost, and each strike delivers a biting chill that can freeze an enemy's blood. It is the eternal rival of the Flame Tongue, forged in opposition to all things burning.",
    prompt_desc:
      "A broad longsword coated in a thick layer of glittering ice crystals, with a blade of pale blue-white steel that seems to smoke with cold vapor. The pommel is set with a sapphire that glows with an inner arctic light. Frost patterns spread outward from the blade onto the surface beneath it, and tiny snowflakes drift in the air around the weapon.",
  },
  {
    name: "Vorpal Sword",
    category: "weapon",
    rarity: "legendary",
    description:
      "The most feared blade in existence, the Vorpal Sword severs heads with supernatural precision. On a perfectly struck blow, the blade passes through the neck as if it were empty air, sending the head tumbling free. Legends speak of this weapon ending the reigns of tyrants and toppling ancient dragons in a single, decisive stroke.",
    prompt_desc:
      "An impossibly sharp greatsword with a mirror-polished blade that seems to cut the very light around it, leaving faint distortions in the air along its edge. The blade is etched with flowing silver runes that pulse with deadly intent. The hilt is wrapped in black dragonhide, and the crossguard curves like crescent moons of adamantine.",
  },
  {
    name: "Holy Avenger",
    category: "weapon",
    rarity: "legendary",
    description:
      "The Holy Avenger is the ultimate weapon of the paladin, a blessed blade that channels divine wrath against the forces of evil. In the hands of a true paladin, it projects a circle of power that dispels hostile magic and shields nearby allies. The sword burns with righteous fury when brought against fiends and undead, dealing devastating holy damage.",
    prompt_desc:
      "A magnificent bastard sword with a blade of brilliant white-gold steel that radiates warm golden light. The crossguard is fashioned as outstretched angel wings in polished silver, and the pommel holds a radiant diamond that blazes like a miniature sun. Holy symbols and prayers are engraved along the fuller in fine celestial script that glows faintly blue.",
  },
  {
    name: "Mace of Disruption",
    category: "weapon",
    rarity: "rare",
    description:
      "Consecrated by high priests of good-aligned faiths, the Mace of Disruption channels positive energy through its head to obliterate undead on contact. A single blow can cause a skeleton or zombie to explode into dust, and even powerful undead lords fear its purifying touch. The weapon hums with a low, resonant tone when undead are near.",
    prompt_desc:
      "A heavy flanged mace with a head of polished electrum that emits a steady warm golden glow. Each flange is inscribed with a different holy symbol representing deities of light and life. The oak haft is reinforced with silver bands etched with prayers of turning, and the grip is wrapped in white leather blessed with holy water.",
  },
  {
    name: "Sun Blade",
    category: "weapon",
    rarity: "rare",
    description:
      "The Sun Blade is a bastard sword hilt that projects a blade of pure, solid sunlight when activated. Its radiance is anathema to undead and creatures of darkness, searing them with the power of the sun itself. The blade can be dimmed to a faint glow or blazed to full intensity, illuminating even the deepest dungeon halls.",
    prompt_desc:
      "An ornate golden sword hilt with no physical blade, instead projecting a shimmering beam of concentrated sunlight that forms the shape of a longsword. The hilt is encrusted with topazes and citrines set in elaborate sunburst patterns. Rays of warm light radiate outward from the luminous blade, casting long dramatic shadows in all directions.",
  },
  {
    name: "Dagger of Venom",
    category: "weapon",
    rarity: "rare",
    description:
      "This wicked blade is imbued with a potent magical toxin that coats the blade once per day upon command. The venom is swift and merciless, coursing through a victim's veins and sapping their strength within seconds. Favored by assassins and those who prefer a subtle kill, the dagger's poison is as magical as it is deadly.",
    prompt_desc:
      "A sleek, curved dagger with a blade of dark blackened steel that weeps a viscous green-yellow liquid from fine channels etched along its length. The crossguard is shaped like coiled serpents with tiny emerald eyes. The hilt is carved from dark jade in a scale pattern, and a faint green mist curls around the dripping blade tip.",
  },
  {
    name: "Hammer of Thunderbolts",
    category: "weapon",
    rarity: "legendary",
    description:
      "A massive warhammer of godlike power, the Hammer of Thunderbolts can only be wielded effectively by one wearing both Gauntlets of Ogre Power and a Girdle of Giant Strength. When hurled, it flies true and returns to its wielder's hand, releasing a deafening thunderclap on impact. It can slay giants outright and has leveled castle walls with a single throw.",
    prompt_desc:
      "An enormous dwarven warhammer with a head of dark grey adamantine carved with storm clouds and lightning bolts. Arcs of blue-white electricity crackle between the striking faces of the hammer head. The haft is ancient ironwood banded with mithril rings covered in giant runes, and the weapon seems impossibly heavy, cracking the stone pedestal beneath it.",
  },

  // ── Armor (5) ──────────────────────────────────────────────────────────────
  {
    name: "Plate Mail of Etherealness",
    category: "armor",
    rarity: "legendary",
    description:
      "This magnificent suit of full plate armor allows its wearer to become ethereal, shifting into the Border Ethereal at will. While ethereal, the wearer can pass through solid objects, walk through walls, and become invisible to creatures on the Material Plane. The armor was forged with metals drawn from the Ethereal Plane itself, giving it a ghostly quality even on the material world.",
    prompt_desc:
      "A full suit of ornate plate armor that appears partially translucent, as if phasing between solid steel and ghostly mist. The plates shimmer with a pearlescent silver-blue sheen, and wisps of ethereal fog drift from the joints and seams. Faint outlines of another plane of existence are visible through the semi-transparent metal, and the armor seems to flicker in and out of reality.",
  },
  {
    name: "Shield of Missile Attraction",
    category: "armor",
    rarity: "rare",
    description:
      "A cursed shield that appears to be a fine magical shield of protection until its true nature is revealed in combat. Once attuned, the shield magnetically draws all ranged attacks in the vicinity toward its bearer, making them the target of every arrow, bolt, and thrown weapon on the battlefield. The curse cannot be removed without powerful magic.",
    prompt_desc:
      "A round steel shield polished to a mirror shine with a large lodestone set in its center boss, surrounded by concentric rings of iron and silver. Faint lines of magnetic force are visible as distortions in the air around the shield. Several broken arrow shafts and crossbow bolt tips are embedded in its scarred face, evidence of its insidious attraction.",
  },
  {
    name: "Armor of Vulnerability",
    category: "armor",
    rarity: "rare",
    description:
      "Another insidious cursed item, this armor radiates a strong magical aura and appears to be enchanted plate of great power. However, once worn in battle, it secretly renders the wearer more vulnerable to one type of damage rather than protecting against it. The curse binds itself to the wearer, who cannot remove the armor without a Remove Curse spell.",
    prompt_desc:
      "A suit of imposing black full plate armor with an unnervingly beautiful design, covered in intricate filigree of dark red gold. Hairline cracks run through the metal like veins, faintly glowing with a sickly crimson light. The armor appears magnificent at first glance, but a closer look reveals subtle skull motifs and ominous runes hidden within the decorative patterns.",
  },
  {
    name: "Elven Chain +1",
    category: "armor",
    rarity: "rare",
    description:
      "Forged by elven master smiths using closely guarded techniques, this chain mail is as light as cloth and can be worn under normal clothing without detection. It provides excellent protection without hindering spellcasting or stealth, making it prized by elven fighter-mages and rangers. Each suit takes decades to forge and is considered a treasure of the elven people.",
    prompt_desc:
      "An exquisitely fine chain mail shirt made of thousands of tiny interlocking mithril rings, each barely larger than a pinhead. The mail has a silvery-blue sheen and is so finely made it drapes like silk fabric. Delicate leaf and vine patterns are woven into the links at the collar and hem, and the entire shirt is light enough to be draped over a wooden stand without bending it.",
  },
  {
    name: "Shield +2",
    category: "armor",
    rarity: "uncommon",
    description:
      "A finely crafted shield imbued with protective enchantments that deflect blows with supernatural efficiency. The magic woven into its surface strengthens the shield far beyond what its materials alone could provide, and it guides the bearer's arm to intercept attacks they might otherwise miss. It is a reliable staple of adventuring warriors across the Realms.",
    prompt_desc:
      "A sturdy kite shield made of layered oak reinforced with steel bands, bearing a softly glowing blue rune of protection at its center. The steel rim is polished bright and etched with geometric ward patterns. A faint blue-white shimmer plays across its surface like moonlight on water, and the heraldic field is painted deep royal blue with a silver chevron.",
  },

  // ── Rings (6) ──────────────────────────────────────────────────────────────
  {
    name: "Ring of Invisibility",
    category: "ring",
    rarity: "legendary",
    description:
      "This powerful ring renders its wearer completely invisible at will, bending light around them so thoroughly that even their shadow vanishes. The effect persists until the wearer attacks or casts a spell, at which point they briefly shimmer into visibility. Many a thief lord and spymaster has owed their career to the possession of such a ring.",
    prompt_desc:
      "A slender band of polished platinum that seems to blur and become difficult to focus on, as if the eye slides off its surface. The ring is set with a perfectly clear diamond that appears to contain a swirling mist within its facets. Light bends strangely around the band, and the surface beneath it is partially visible through the semi-transparent metal.",
  },
  {
    name: "Ring of Protection +1",
    category: "ring",
    rarity: "uncommon",
    description:
      "One of the most commonly sought magical rings, the Ring of Protection surrounds its wearer with an invisible field of force that deflects attacks and bolsters saving throws. The enchantment is subtle but effective, turning aside blows that would otherwise land true. Adventurers consider such a ring an essential piece of equipment for any dungeon delve.",
    prompt_desc:
      "A simple but elegant gold band with a single small ruby set flush into the metal. Tiny protective runes are engraved around the inner circumference of the band. A barely perceptible shimmer of force surrounds the ring like a heat haze, and the gold has a warm, comforting glow that suggests safety and warding.",
  },
  {
    name: "Ring of Spell Turning",
    category: "ring",
    rarity: "legendary",
    description:
      "This extraordinary ring reflects hostile spells back at their casters, turning a wizard's own magic against them. When a spell targets the wearer, the ring absorbs the magical energy and hurls it back along the same path. The effect is unpredictable with area spells, sometimes splitting the magical energy between the caster and the target in spectacular fashion.",
    prompt_desc:
      "A wide band of mirror-polished mithril that reflects light in unnatural prismatic patterns, as if the metal itself were made of crystallized magic. Three small opals set equidistant around the band flash with inner fire, and arcane sigils orbit the ring in a slowly rotating band of translucent blue light. The reflections in the metal show scenes that do not match the surroundings.",
  },
  {
    name: "Ring of Three Wishes",
    category: "ring",
    rarity: "legendary",
    description:
      "Perhaps the most coveted item in all the planes, the Ring of Three Wishes contains the power to reshape reality itself. Each of the three gems set in the ring holds a single Wish spell of extraordinary power, capable of granting nearly any desire the wearer can articulate. Once all three wishes are spent, the ring crumbles to dust, its purpose fulfilled.",
    prompt_desc:
      "An ornate gold ring with three large star sapphires set in a row along the band, each glowing with intense inner light of different hues: deep blue, violet, and white. The band is carved with images of djinn and cosmic swirls. Two of the sapphires blaze with full brilliance while the third has dimmed to a dull grey, indicating one wish has been spent.",
  },
  {
    name: "Ring of Regeneration",
    category: "ring",
    rarity: "very_rare",
    description:
      "The Ring of Regeneration continuously knits its wearer's flesh back together, healing wounds at a remarkable rate. Cuts close within seconds, broken bones mend in minutes, and even severed limbs slowly regrow over days. Only the most catastrophic damage, such as fire or acid, can outpace the ring's restorative magic, and even death can sometimes be reversed if the ring is not removed.",
    prompt_desc:
      "A thick band of living green-gold metal that appears to pulse gently, as if it has a heartbeat. Tiny vein-like channels of emerald energy run through the metal, branching and reconnecting in organic patterns. The ring's surface has a warm, skin-like quality, and where it rests on velvet, small green tendrils of restorative energy reach out and seem to mend the frayed fabric.",
  },
  {
    name: "Ring of the Ram",
    category: "ring",
    rarity: "rare",
    description:
      "The Ring of the Ram projects bolts of invisible force that strike with the impact of a charging ram. Each blast can hurl creatures backward, shatter doors, or breach walls with raw telekinetic power. The ring typically holds charges that replenish at dawn, and an experienced wielder can focus multiple charges into a single devastating strike.",
    prompt_desc:
      "A heavy iron ring with a prominent bezel cast in the shape of a ram's head with curling horns of dark bronze. The ram's eyes are tiny garnets that flare with red light when the ring is activated. The band is covered in angular dwarven force-runes, and a faint ripple of compressed air is visible in front of the ram's open mouth, as if force is building for release.",
  },

  // ── Rods (4) ───────────────────────────────────────────────────────────────
  {
    name: "Rod of Lordly Might",
    category: "rod",
    rarity: "legendary",
    description:
      "A marvel of magical engineering, the Rod of Lordly Might transforms between multiple weapon forms at the press of its hidden buttons. It can become a flame tongue sword, a battle axe, a spear, or even a climbing pole or battering ram. Its wielder commands respect and fear, for the rod's versatility makes them prepared for virtually any combat situation.",
    prompt_desc:
      "A three-foot rod of gleaming black adamantine with six jeweled buttons running along its length, each a different gemstone glowing faintly. One end is capped with a flanged mace head of dark steel, while the other tapers to a blunt point. Faint transformation lines shimmer along its length, suggesting the hidden weapons within, and the rod exudes an aura of authority and martial power.",
  },
  {
    name: "Rod of Absorption",
    category: "rod",
    rarity: "very_rare",
    description:
      "The Rod of Absorption drinks in hostile spell energy directed at its wielder, converting the magical power into stored charges. These charges can later be used to fuel the wielder's own spells, effectively turning an enemy's magic against them. When the rod reaches its maximum capacity, it can absorb no more and risks catastrophic overload if pushed further.",
    prompt_desc:
      "A slender crystal rod about two feet long, made of smoky quartz that swirls with trapped magical energy in shades of purple, blue, and gold. The rod's surface is covered in spiraling absorption glyphs that glow brighter as it stores more energy. Both ends are capped with dark iron finials, and motes of captured spell energy orbit the rod in lazy circles.",
  },
  {
    name: "Rod of Cancellation",
    category: "rod",
    rarity: "rare",
    description:
      "A fearsome tool of magical negation, the Rod of Cancellation permanently drains the enchantment from any magical item it touches. A single touch can reduce a legendary artifact to a mundane trinket, and the effect cannot be reversed by any known magic. The rod itself is consumed in a single use against a powerful item, making its deployment a momentous decision.",
    prompt_desc:
      "A plain, matte black iron rod about three feet long with an eerie quality of seeming to absorb light rather than reflect it. The surface is completely featureless and smooth, devoid of any decoration or rune. A sphere of magical nullification surrounds the rod, visible as a subtle darkening of the air, and nearby magical effects seem to dim and flicker in its presence.",
  },
  {
    name: "Rod of Resurrection",
    category: "rod",
    rarity: "legendary",
    description:
      "One of the most sacred objects in existence, the Rod of Resurrection can restore the dead to full life and health with a single touch. Unlike lesser raising magic, the rod's power leaves no lingering weakness or constitution loss in the restored individual. The rod holds a limited number of charges, and when the last is spent, the rod vanishes in a flash of golden light.",
    prompt_desc:
      "A rod of pure white ivory capped at both ends with golden ankh symbols that radiate warm, life-giving light. The shaft is wrapped in bands of gold inscribed with prayers to deities of life and healing in a dozen different holy scripts. A halo of soft golden motes drifts around the rod like luminous pollen, and the air near it smells of spring flowers and warm rain.",
  },

  // ── Wands (5) ──────────────────────────────────────────────────────────────
  {
    name: "Wand of Magic Missiles",
    category: "wand",
    rarity: "uncommon",
    description:
      "A staple of war-mages and adventuring wizards, this wand unleashes bolts of unerring magical force that strike their target without fail. The missiles cannot miss, requiring no attack roll, and can be split among multiple targets. The wand is often a young wizard's first major magical acquisition, reliable and deadly in equal measure.",
    prompt_desc:
      "A slender wand of pale ash wood tipped with a small glowing blue-white crystal that crackles with arcane force. Three thin silver bands ring the wand at even intervals, each inscribed with evocation runes. Tiny motes of blue-white energy orbit the crystal tip, and faint streaks of force energy trail from the wand like a comet's tail.",
  },
  {
    name: "Wand of Lightning",
    category: "wand",
    rarity: "rare",
    description:
      "This fearsome wand discharges bolts of lightning that blast through everything in their path in a searing line of electrical destruction. The bolt strikes every creature and object in its trajectory, making it devastating against groups of enemies in corridors or tight formations. The wand crackles with static electricity even when idle, causing the wielder's hair to stand on end.",
    prompt_desc:
      "A jagged wand carved from a branch of wood that was struck by lightning, with dark charred streaks running along its twisted length. The tip is capped with a copper coil wrapped around a shard of blue crystal that arcs with miniature lightning bolts. Static sparks jump between the wand and any nearby metal, and the air around it smells of ozone and carries a faint electric hum.",
  },
  {
    name: "Wand of Fire",
    category: "wand",
    rarity: "rare",
    description:
      "The Wand of Fire can produce effects ranging from simple burning hands to devastating fireballs, depending on the charges expended. A versatile weapon of destruction, it allows even non-spellcasters to unleash powerful fire magic. The wand grows uncomfortably warm to the touch as charges are spent, and it has been known to explode spectacularly when its final charge is used recklessly.",
    prompt_desc:
      "A wand of dark red mahogany with an ember-orange crystal at its tip that flickers with an inner flame like a tiny trapped fire elemental. The wood is warm to the touch and faintly charred at the tip, with smoke-like patterns burned into the grain. A heat shimmer distorts the air around the crystal, and tiny tongues of flame occasionally lick along the wand's surface.",
  },
  {
    name: "Wand of Paralyzation",
    category: "wand",
    rarity: "rare",
    description:
      "This wand emits a thin ray of pale energy that locks the target's muscles in place, rendering them completely paralyzed and helpless. Victims remain fully conscious but unable to move, speak, or even blink until the effect wears off. It is a favored tool of slavers, interrogators, and those who prefer to take their enemies alive for questioning.",
    prompt_desc:
      "A rigid wand of petrified bone-white wood with a tip carved into a grasping skeletal hand clutching a pale yellow topaz. The gem emits a sickly pale beam of light that seems to freeze dust motes in the air wherever it passes. Thin lines of paralytic energy crawl along the wand's surface like slow lightning, and the air near it feels thick and heavy.",
  },
  {
    name: "Wand of Wonder",
    category: "wand",
    rarity: "rare",
    description:
      "The most unpredictable magical item ever created, the Wand of Wonder produces a random magical effect each time it is activated. Effects range from harmless (a stream of butterflies) to devastating (a fireball centered on the wielder) to bizarre (the target turns permanently blue). No two activations produce the same result, making the wand as dangerous to its user as to its targets.",
    prompt_desc:
      "A wildly colorful wand that shifts hue constantly, cycling through every color of the rainbow in rippling waves along its length. The tip splits into multiple curling tendrils like a jester's cap, each tipped with a different tiny gemstone. Chaotic sparks of multicolored energy pop and fizzle randomly from the wand's surface, and the wood itself seems to change material from moment to moment.",
  },

  // ── Potions (6) ────────────────────────────────────────────────────────────
  {
    name: "Potion of Healing",
    category: "potion",
    rarity: "common",
    description:
      "The most fundamental and widely brewed magical potion, a Potion of Healing mends wounds and restores vitality when consumed. The warm liquid knits torn flesh, eases pain, and can stabilize a dying creature in seconds. Every adventurer worth their salt carries at least one, and alchemists across the land produce them in great quantities to meet constant demand.",
    prompt_desc:
      "A small glass vial filled with a luminous ruby-red liquid that swirls gently on its own, tiny sparkles of golden light suspended within like miniature stars. The vial is stoppered with a cork sealed in red wax stamped with a healer's cross. The glass is slightly warm to the touch, and the potion emits a faint rosy glow that pulses like a gentle heartbeat.",
  },
  {
    name: "Potion of Invisibility",
    category: "potion",
    rarity: "very_rare",
    description:
      "Drinking this potion causes the imbiber and everything they carry to become completely invisible for a limited duration. The effect is broken if the drinker attacks or casts a spell, shimmering them back into visibility. Rogues and scouts prize these potions above almost all others, as they can turn the tide of an infiltration mission.",
    prompt_desc:
      "A crystal vial that appears almost empty at first glance, but tilting it reveals a perfectly clear liquid that bends light passing through it, creating a lens-like distortion effect. The glass stopper is carved crystal, and the potion makes the vial itself seem to fade in and out of visibility. A faint silvery mist clings to the inside of the glass above the liquid line.",
  },
  {
    name: "Potion of Giant Strength",
    category: "potion",
    rarity: "rare",
    description:
      "This thick, powerful draught temporarily grants the drinker the mighty strength of a giant, allowing them to bend iron bars, hurl boulders, and deliver crushing blows in melee combat. Different variations correspond to different types of giants, from hill giant to storm giant, with proportionally increasing power. The effects are dramatic but temporary, lasting only an hour.",
    prompt_desc:
      "A large, thick-walled clay flask containing a murky brown-gold liquid with the consistency of honey, tiny flecks of powdered iron swirling within. The flask is oversized, as if made for a giant's hand, and is stamped with the rune for strength in multiple giant dialects. Muscles seem to bulge on the arms of anyone who merely holds it, an illusion cast by the potion's aura.",
  },
  {
    name: "Potion of Flying",
    category: "potion",
    rarity: "very_rare",
    description:
      "Upon drinking this effervescent potion, the imbiber gains the ability to fly freely through the air for up to one hour. The flight is fully controlled and maneuverable, allowing hovering, diving, and aerial acrobatics at considerable speed. The sensation is described as exhilarating, though the sudden loss of flight when the potion wears off has proven fatal to the unprepared.",
    prompt_desc:
      "An elegant tall glass bottle filled with a sky-blue liquid that fizzes and bubbles constantly, producing tiny wisps of cloud-like vapor that float upward from the open bottle. The liquid itself seems to defy gravity, rising slightly above the bottle's rim before settling back. White feather-like patterns form and dissolve within the potion, and the bottle feels noticeably lighter than it should.",
  },
  {
    name: "Potion of Speed",
    category: "potion",
    rarity: "very_rare",
    description:
      "The Potion of Speed grants the effects of a Haste spell, doubling the drinker's movement speed and granting an extra action in combat. The world seems to slow down around the imbiber as they move with supernatural quickness. When the effect ends, a wave of lethargy washes over the drinker as their body recovers from the magical acceleration.",
    prompt_desc:
      "A slender vial of quicksilver-bright liquid that sloshes and churns at impossible speed inside the glass, creating a miniature whirlpool. The liquid is pale amber streaked with silver, and it vibrates with visible energy that makes the vial hum on any surface. Motion-blur trails seem to follow the bottle when moved, as if reality struggles to keep up with the potion's inherent speed.",
  },
  {
    name: "Potion of Poison",
    category: "potion",
    rarity: "uncommon",
    description:
      "Appearing identical to other beneficial potions through both sight and magical detection, the Potion of Poison is a deadly trap that deals severe damage to anyone who drinks it. The victim must fight off the virulent toxin or suffer potentially lethal consequences. These foul concoctions are sometimes placed among genuine healing potions by cunning villains to sow chaos and distrust.",
    prompt_desc:
      "A glass vial that appears to contain a healing potion, filled with a red liquid that seems wholesome at first glance. On closer inspection, a faint sickly green tinge lurks beneath the red, and occasional dark tendrils swirl in the depths. The cork is ever so slightly discolored, and a single tiny skull is etched into the bottom of the vial where only a careful examiner would notice.",
  },

  // ── Scrolls (4) ────────────────────────────────────────────────────────────
  {
    name: "Scroll of Protection from Undead",
    category: "scroll",
    rarity: "uncommon",
    description:
      "When read aloud, this scroll creates a barrier that no undead creature can penetrate for the duration of the effect. The protection extends in a circle around the reader, shielding all allies within its radius. Even powerful undead such as vampires and liches find themselves held at bay, unable to cross the invisible ward through physical or magical means.",
    prompt_desc:
      "A scroll of aged yellowed parchment unfurled to reveal densely written holy text in glowing silver ink, surrounded by a border of painted holy symbols and turning signs. The parchment is edged in gold leaf and sealed with a white wax seal bearing the symbol of a sunburst. A faint circle of silver light emanates from the text, and spectral chains seem to extend from the borders.",
  },
  {
    name: "Scroll of Fireball",
    category: "scroll",
    rarity: "uncommon",
    description:
      "This single-use scroll contains the evocation spell Fireball, allowing any spellcaster who can read magical writing to unleash a devastating explosion of flame. The scroll is consumed upon reading, its parchment burning away as the spell takes effect. It is a popular choice for wizards who want to keep an emergency blast of firepower in reserve.",
    prompt_desc:
      "A scroll of heavy vellum with singed and heat-darkened edges, as if the parchment barely contains the power inscribed upon it. The spell formula is written in flowing red and orange ink that seems to flicker like flame on the page. A wax seal shaped like a tiny fireball holds the scroll closed, and the parchment radiates palpable warmth, curling slightly at the corners from its own heat.",
  },
  {
    name: "Scroll of Wish",
    category: "scroll",
    rarity: "legendary",
    description:
      "The rarest and most valuable of all scrolls, the Scroll of Wish contains a single casting of the most powerful spell known to mortal magic. Reading it aloud reshapes reality according to the reader's spoken desire, though the magic is notorious for twisting poorly worded wishes in unexpected and often ironic ways. Wars have been fought over the possession of a single such scroll.",
    prompt_desc:
      "An ancient scroll of celestial vellum that glows with its own inner golden light, the parchment appearing to be made of compressed starlight rather than any earthly material. A single line of text in shimmering prismatic ink dominates the center, shifting between languages as one watches. The scroll hovers slightly above any surface it is placed on, and reality subtly warps at its edges like a heat mirage.",
  },
  {
    name: "Scroll of Ward",
    category: "scroll",
    rarity: "rare",
    description:
      "A powerful protective scroll that, when read and affixed to a doorway or entrance, creates a magical barrier that prevents specific creature types from passing through. The ward persists for days or even weeks, making it invaluable for securing campsites, treasure vaults, and stronghold entrances. Multiple wards can be layered for comprehensive protection against various threats.",
    prompt_desc:
      "A square sheet of thick parchment covered in an intricate geometric pattern of interlocking protective runes drawn in blue and silver ink. The border is lined with tiny ward symbols from a dozen different magical traditions. The parchment is unusually stiff and rigid, and the runes pulse with a slow, steady rhythm of protective energy. A blue seal of arcane wax holds it in a rolled position.",
  },

  // ── Wondrous Items (8) ────────────────────────────────────────────────────
  {
    name: "Bag of Holding",
    category: "wondrous",
    rarity: "uncommon",
    description:
      "The Bag of Holding is an extradimensional container whose interior is far larger than its exterior dimensions suggest. It can hold up to five hundred pounds of material in a space that weighs only fifteen pounds. Placing the bag inside another extradimensional space, such as a Portable Hole, tears a rift to the Astral Plane and destroys both items in a catastrophic implosion.",
    prompt_desc:
      "A simple-looking cloth sack of dark brown leather about two feet tall, with a drawstring of braided golden cord. The bag's mouth opens wider than the bag's exterior should allow, revealing a dark interior that seems to extend far deeper than possible. Faint arcane stitching in silver thread lines the seams, and small items placed near the opening seem to drift gently toward it.",
  },
  {
    name: "Cloak of Elvenkind",
    category: "wondrous",
    rarity: "uncommon",
    description:
      "Woven by elven artisans using ancient techniques and enchanted thread, the Cloak of Elvenkind shifts its color and pattern to blend perfectly with the wearer's surroundings. While the hood is drawn up, the wearer becomes extremely difficult to detect by sight, effectively blending into any environment from deep forest to dungeon stone. Even keen-eyed observers struggle to spot the cloaked figure.",
    prompt_desc:
      "A full-length hooded cloak of impossibly fine elven fabric that shifts color as it drapes, blending from forest green to bark brown to stone grey depending on the angle of view. The fabric has a subtle leaf-pattern weave visible only up close, and the clasp is a silver mallorn leaf. The edges of the cloak seem to blur into the background, making it difficult to see where the cloak ends and the surroundings begin.",
  },
  {
    name: "Boots of Speed",
    category: "wondrous",
    rarity: "rare",
    description:
      "These enchanted boots allow the wearer to move at double their normal speed, clicking the heels together to activate the magic. The boots make the wearer's legs blur with supernatural quickness, allowing them to outrun horses, cross battlefields in seconds, and flee from dangers that would overwhelm slower adventurers. The magic can be activated and deactivated at will.",
    prompt_desc:
      "A pair of sleek leather boots dyed deep crimson with golden wing motifs embossed on each ankle. The soles are thin and flexible, seemingly designed more for speed than protection, with small lightning bolt patterns tooled into the leather. A faint motion blur trails behind the boots even when sitting still, and tiny sparks of golden energy crackle at the heels where they would click together.",
  },
  {
    name: "Gauntlets of Ogre Power",
    category: "wondrous",
    rarity: "uncommon",
    description:
      "These heavy metal gauntlets imbue their wearer with the raw physical strength of an ogre, raising their Strength to 18/00 regardless of their natural ability. A scrawny wizard wearing these gauntlets can bend bars, lift portcullises, and deliver punishing blows in melee. The gauntlets are often found as part of the combination needed to wield the Hammer of Thunderbolts.",
    prompt_desc:
      "A pair of oversized heavy iron gauntlets with thick articulated fingers, each knuckle plate embossed with an ogre face snarling in fury. The gauntlets are dark grey iron with brass rivets, scarred and dented from tremendous feats of strength. The palms are lined with rough grip-enhancing ridges, and the forearm plates are etched with runes of might that glow faintly orange when the gauntlets are worn.",
  },
  {
    name: "Helm of Brilliance",
    category: "wondrous",
    rarity: "very_rare",
    description:
      "A magnificent helmet set with multiple precious gems, each containing stored spells of fire and light. Diamonds cast Prismatic Spray, rubies unleash Wall of Fire, fire opals produce Fireball, and opals create Daylight. The helm also causes undead within its light to suffer damage and allows the wearer to use flaming weapon effects. If all gems are used, the helm explodes in a devastating fireball.",
    prompt_desc:
      "A gleaming golden great helm with an open face, encrusted with rows of brilliant gemstones across the brow and cheeks: large diamonds, deep red rubies, fire opals with inner flame, and milky white opals. Each gem blazes with its own magical light, creating a corona of multicolored brilliance around the wearer's head. The helm itself seems forged from solidified sunlight, and prismatic rays scatter from every facet.",
  },
  {
    name: "Portable Hole",
    category: "wondrous",
    rarity: "rare",
    description:
      "The Portable Hole is a circle of magical black cloth that, when unfolded and placed on a surface, creates a ten-foot-deep extradimensional hole. Items and even creatures can be stored within, and folding the cloth closes the hole, trapping everything inside in stasis. Combining it with a Bag of Holding creates a rift to the Astral Plane, a fact that clever adventurers have used as a weapon of last resort.",
    prompt_desc:
      "A perfectly circular piece of jet-black silk about six feet in diameter, so dark it seems to absorb all light that touches it. When laid flat, its surface becomes an impossibly deep black void, like looking into a hole cut in reality itself. The edges of the cloth are hemmed with a thin silver thread that glows faintly, and the transition from cloth to void is unsettlingly sharp and absolute.",
  },
  {
    name: "Robe of the Archmagi",
    category: "wondrous",
    rarity: "legendary",
    description:
      "The pinnacle of protective garments for spellcasters, the Robe of the Archmagi provides magical protection equivalent to full armor, enhances saving throws, and improves spell potency. The robe comes in three varieties, white for good, grey for neutral, and black for evil, and it will refuse to function for a wearer of incompatible alignment, potentially causing harm to the unworthy.",
    prompt_desc:
      "A sweeping floor-length robe of shimmering white silk that seems to be woven from moonlight and starfire, covered in constantly shifting arcane formulae that write and rewrite themselves in silver thread. The high collar is stiffened with mithril wire, and constellation patterns glitter across the fabric. The hem and cuffs are trimmed with platinum thread, and a subtle protective aura makes the fabric ripple as if in an unfelt breeze.",
  },
  {
    name: "Carpet of Flying",
    category: "wondrous",
    rarity: "very_rare",
    description:
      "A magnificent woven carpet that levitates and flies at its owner's mental command, carrying passengers through the air at considerable speed. The carpet's size determines how many riders it can support, ranging from a small prayer rug for one to a grand carpet that carries eight. It is a favorite mode of transport for wealthy wizards and desert sultans alike, offering comfortable aerial travel in style.",
    prompt_desc:
      "A richly woven rectangular carpet in deep burgundy, royal blue, and gold, featuring elaborate geometric and arabesque patterns with golden tassels at each corner. The carpet hovers a foot above the ground, its tassels swaying gently in an invisible wind. The weave seems to contain hidden images of clouds, birds, and distant mountains, and a faint golden light emanates from the patterns along its border.",
  },

  // ── Artifacts (4) ──────────────────────────────────────────────────────────
  {
    name: "Eye of Vecna",
    category: "artifact",
    rarity: "artifact",
    description:
      "The preserved eye of the dead god Vecna, this artifact grants its user extraordinary powers of sight and dark magic, but at a terrible cost. To use it, one must pluck out their own eye and press the artifact into the empty socket, whereupon it grafts itself permanently. The Eye slowly corrupts its bearer toward evil, whispering Vecna's dark will into their mind until they become little more than a puppet of the undead god.",
    prompt_desc:
      "A single preserved humanoid eye floating in darkness, its iris a sickly glowing green with a slitted pupil like a serpent's. Dark necrotic veins trail from the back of the eye like tendrils, reaching outward as if seeking a host. The eye moves and focuses on its own, following unseen movements, and a dark green miasma of necromantic energy radiates from it in pulsing waves that warp the air.",
  },
  {
    name: "Hand of Vecna",
    category: "artifact",
    rarity: "artifact",
    description:
      "The mummified left hand of the lich-god Vecna, this artifact must be grafted onto the stump of a severed wrist to function. Once attached, it grants tremendous powers over death and destruction, including the ability to kill with a touch. Like the Eye, the Hand corrupts its bearer inexorably, and the pair together grant power rivaling that of a lesser deity, though no mortal has long survived wielding both.",
    prompt_desc:
      "A withered, mummified humanoid left hand with blackened leathery skin stretched tight over skeletal fingers tipped with long yellowed nails. Dark green veins of necromantic energy pulse beneath the dried skin, and the fingers twitch with an independent, malevolent life. A dark aura of death surrounds the hand, wilting any living thing nearby, and faint green fire flickers between the curled fingers.",
  },
  {
    name: "Sphere of Annihilation",
    category: "artifact",
    rarity: "artifact",
    description:
      "The Sphere of Annihilation is a featureless black globe two feet in diameter that obliterates all matter and energy that comes into contact with it. It is not truly an object but a tiny tear in the fabric of reality, a window into absolute nothingness. It can be controlled mentally by a sufficiently powerful wielder, but losing control sends it drifting in a random direction, destroying everything in its path.",
    prompt_desc:
      "A perfectly spherical void of absolute blackness about two feet across, hovering in midair. The sphere is darker than dark, reflecting no light whatsoever, and its edges are perfectly sharp against reality. Matter near it visibly distorts and streams toward it like water circling a drain, and the stone floor beneath it is scooped away in a perfect concave depression. The air around it shimmers with destructive energy.",
  },
  {
    name: "Deck of Many Things",
    category: "artifact",
    rarity: "artifact",
    description:
      "A deck of magical cards that reshapes the fate of anyone bold or foolish enough to draw from it. Each card produces a powerful effect: some grant fabulous wealth, wishes, or loyal followers, while others strip the drawer of all possessions, imprison their soul, or unleash a powerful enemy. The Deck is both the greatest treasure and the most feared object in many a dungeon, for it can make or destroy a hero in an instant.",
    prompt_desc:
      "A deck of oversized tarot-like cards fanned out on a dark velvet cloth, each card illustrated with vivid imagery in gold, crimson, and midnight blue. The visible cards show iconic images: a blazing sun, a grinning skull, a towering throne, and a dark void filled with stars. The cards glow with inner light and seem to shuffle themselves when not observed. Wisps of fate-magic curl from the deck like golden smoke, and the card edges shimmer with potential energy.",
  },
];

export const MAGIC_ITEM_COUNT = MAGIC_ITEMS.length;

export function buildMagicItemPrompt(item: MagicItem): string {
  const style =
    "painted fantasy illustration, dramatic lighting, rich oil painting texture, masterpiece quality";
  const glowMap: Record<string, string> = {
    common: "a faint magical shimmer",
    uncommon: "a soft magical glow",
    rare: "a bright magical aura",
    very_rare: "an intense magical radiance",
    legendary: "a blazing legendary aura of power",
    artifact: "an overwhelming aura of ancient divine power",
  };
  const glow = glowMap[item.rarity] || "a magical glow";
  return `A magical ${item.name} displayed against a dark background with ${glow}. ${item.prompt_desc} ${style}, AD&D fantasy roleplaying game magic item illustration.`;
}
