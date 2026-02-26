export type Spell = {
  name: string;
  level: number;
  school:
    | "Abjuration"
    | "Conjuration"
    | "Divination"
    | "Enchantment"
    | "Evocation"
    | "Illusion"
    | "Necromancy"
    | "Transmutation";
  classes: string[];
  casting_time: string;
  range: string;
  components: string;
  duration: string;
  description: string;
  prompt_desc: string;
};

export const SPELLS: Spell[] = [
  // ─── Cantrips / Level 0 ───────────────────────────────────────────────
  {
    name: "Light",
    level: 0,
    school: "Evocation",
    classes: ["Wizard", "Cleric"],
    casting_time: "1 action",
    range: "Touch",
    components: "V, M (a firefly or phosphorescent moss)",
    duration: "1 hour",
    description:
      "You touch one object that is no larger than 10 feet in any dimension. The object sheds bright light in a 20-foot radius and dim light for an additional 20 feet. The light can be colored as you like. Covering the object with something opaque blocks the light.",
    prompt_desc:
      "A wizard's hand touching a crystal orb that erupts with warm radiant light, illuminating a dark stone corridor with golden rays streaming outward.",
  },
  {
    name: "Prestidigitation",
    level: 0,
    school: "Transmutation",
    classes: ["Wizard"],
    casting_time: "1 action",
    range: "10 feet",
    components: "V, S",
    duration: "Up to 1 hour",
    description:
      "A minor magical trick used by novice spellcasters for practice. You create a small sensory effect, light or snuff a small flame, clean or soil a small object, chill or warm material, or create a small trinket. Up to three effects can be active at once.",
    prompt_desc:
      "A mage's fingers trailing tiny sparks and motes of multicolored light, conjuring small illusory butterflies and swirling dust motes that glow faintly in a tavern setting.",
  },
  {
    name: "Mending",
    level: 0,
    school: "Transmutation",
    classes: ["Wizard", "Cleric", "Druid"],
    casting_time: "1 minute",
    range: "Touch",
    components: "V, S, M (two lodestones)",
    duration: "Instantaneous",
    description:
      "This spell repairs a single break or tear in an object you touch, such as a broken chain link, two halves of a broken key, or a torn cloak. As long as the break is no larger than 1 foot, you mend it seamlessly. The spell can repair magic items but does not restore their magic.",
    prompt_desc:
      "Glowing amber threads of magical energy weaving across a shattered sword blade, pulling the broken pieces back together as golden light seals the cracks.",
  },
  {
    name: "Message",
    level: 0,
    school: "Transmutation",
    classes: ["Wizard"],
    casting_time: "1 action",
    range: "120 feet",
    components: "V, S, M (a short piece of copper wire)",
    duration: "1 round",
    description:
      "You point your finger toward a creature within range and whisper a message. The target hears the message and can reply in a whisper that only you can hear. You can cast this through solid objects if you are familiar with the target's location.",
    prompt_desc:
      "A thin glowing thread of silver energy stretching from a wizard's pointed finger across a crowded marketplace to a distant companion's ear, shimmering faintly in the air.",
  },
  {
    name: "Dancing Lights",
    level: 0,
    school: "Evocation",
    classes: ["Wizard"],
    casting_time: "1 action",
    range: "120 feet",
    components: "V, S, M (a bit of phosphorus or wychwood)",
    duration: "Concentration, up to 1 minute",
    description:
      "You create up to four torch-sized lights within range, making them appear as torches, lanterns, or glowing orbs that hover in the air. You can combine the lights into one glowing vaguely humanoid form of Medium size. Each light sheds dim light in a 10-foot radius.",
    prompt_desc:
      "Four glowing orbs of pale blue-white light floating and dancing through a dark cavern, casting shifting shadows on damp stone walls, trailing wisps of luminous mist.",
  },

  // ─── Level 1 ──────────────────────────────────────────────────────────
  {
    name: "Magic Missile",
    level: 1,
    school: "Evocation",
    classes: ["Wizard"],
    casting_time: "1 action",
    range: "120 feet",
    components: "V, S",
    duration: "Instantaneous",
    description:
      "You create three glowing darts of magical force. Each dart unerringly strikes a creature of your choice that you can see within range, dealing 1d4+1 force damage. The darts all strike simultaneously and you can direct them at one or multiple targets.",
    prompt_desc:
      "Three blazing bolts of violet-white arcane energy streaking from a wizard's outstretched hand toward a shadowy foe, leaving trails of sparkling magical residue in the air.",
  },
  {
    name: "Shield",
    level: 1,
    school: "Abjuration",
    classes: ["Wizard"],
    casting_time: "1 reaction",
    range: "Self",
    components: "V, S",
    duration: "1 round",
    description:
      "An invisible barrier of magical force appears and protects you, granting a +5 bonus to AC until the start of your next turn. This includes against the triggering attack. You also take no damage from magic missile while the shield persists.",
    prompt_desc:
      "A translucent golden disc of arcane energy shimmering into existence before a wizard, rippling with protective runes as incoming arrows shatter against its surface.",
  },
  {
    name: "Burning Hands",
    level: 1,
    school: "Evocation",
    classes: ["Wizard"],
    casting_time: "1 action",
    range: "Self (15-foot cone)",
    components: "V, S",
    duration: "Instantaneous",
    description:
      "As you hold your hands with thumbs touching and fingers spread, a thin sheet of flames shoots forth from your outstretched fingertips. Each creature in a 15-foot cone must make a Dexterity saving throw, taking 3d6 fire damage on a failed save or half on a success.",
    prompt_desc:
      "A roaring fan of orange-red flames erupting from a mage's spread fingertips, engulfing a group of goblins in a 15-foot cone of searing fire, scorching the stone floor.",
  },
  {
    name: "Charm Person",
    level: 1,
    school: "Enchantment",
    classes: ["Wizard"],
    casting_time: "1 action",
    range: "30 feet",
    components: "V, S",
    duration: "1 hour",
    description:
      "You attempt to charm a humanoid you can see within range. It must make a Wisdom saving throw, with advantage if you or your companions are fighting it. If it fails, it is charmed by you and regards you as a friendly acquaintance for the duration.",
    prompt_desc:
      "Swirling tendrils of soft purple enchantment energy flowing from a spellcaster's eyes toward a guard, whose expression shifts from suspicion to warm friendliness, tiny hearts of light floating around his head.",
  },
  {
    name: "Sleep",
    level: 1,
    school: "Enchantment",
    classes: ["Wizard"],
    casting_time: "1 action",
    range: "90 feet",
    components: "V, S, M (a pinch of fine sand, rose petals, or a cricket)",
    duration: "1 minute",
    description:
      "This spell sends creatures into a magical slumber. Roll 5d8; the total is how many hit points of creatures this spell can affect. Starting with the creature with the lowest current hit points, each creature falls unconscious until the spell ends or it takes damage.",
    prompt_desc:
      "A shimmering cloud of golden sand and tiny rose petals drifting down over a group of bandits, their eyes fluttering closed as they slump to the ground in magical slumber.",
  },
  {
    name: "Detect Magic",
    level: 1,
    school: "Divination",
    classes: ["Wizard", "Cleric", "Druid"],
    casting_time: "1 action",
    range: "Self (30-foot radius)",
    components: "V, S",
    duration: "Concentration, up to 10 minutes",
    description:
      "For the duration, you sense the presence of magic within 30 feet of you. If you sense magic, you can use your action to see a faint aura around any visible creature or object that bears magic, and you learn its school of magic if any.",
    prompt_desc:
      "A wizard with eyes glowing silver-white, arcane sigils orbiting their head as faint colorful auras become visible around enchanted objects in a treasure hoard — blue, red, and green glows outlining hidden magic.",
  },
  {
    name: "Cure Light Wounds",
    level: 1,
    school: "Evocation",
    classes: ["Cleric", "Druid"],
    casting_time: "1 action",
    range: "Touch",
    components: "V, S",
    duration: "Instantaneous",
    description:
      "A creature you touch regains 1d8+1 hit points as warm healing energy flows into them. This spell has no effect on undead or constructs. The wounds visibly close and bruises fade as divine power mends the flesh.",
    prompt_desc:
      "A cleric's hands glowing with warm golden-white light pressed against a wounded warrior's side, cuts sealing shut and bruises fading as radiant healing energy flows into the body.",
  },
  {
    name: "Bless",
    level: 1,
    school: "Enchantment",
    classes: ["Cleric"],
    casting_time: "1 action",
    range: "30 feet",
    components: "V, S, M (a sprinkling of holy water)",
    duration: "Concentration, up to 1 minute",
    description:
      "You bless up to three creatures of your choice within range. Whenever a target makes an attack roll or saving throw before the spell ends, the target can roll a d4 and add the result. The blessing manifests as a warm glow of divine favor.",
    prompt_desc:
      "Three warriors bathed in columns of soft golden divine light descending from above, holy symbols glowing on their foreheads as a cleric raises a vial of shimmering holy water.",
  },

  // ─── Level 2 ──────────────────────────────────────────────────────────
  {
    name: "Invisibility",
    level: 2,
    school: "Illusion",
    classes: ["Wizard"],
    casting_time: "1 action",
    range: "Touch",
    components: "V, S, M (an eyelash encased in gum arabic)",
    duration: "Concentration, up to 1 hour",
    description:
      "A creature you touch becomes invisible until the spell ends. Anything the target is wearing or carrying is invisible as long as it is on the target's person. The spell ends if the target attacks or casts a spell.",
    prompt_desc:
      "A rogue's body shimmering and dissolving into transparency as a wizard completes the incantation, only a faint outline and ghostly footprints visible against the dungeon floor.",
  },
  {
    name: "Web",
    level: 2,
    school: "Conjuration",
    classes: ["Wizard"],
    casting_time: "1 action",
    range: "60 feet",
    components: "V, S, M (a bit of spiderweb)",
    duration: "Concentration, up to 1 hour",
    description:
      "You conjure a mass of thick, sticky webbing at a point within range, filling a 20-foot cube. The webs are difficult terrain and lightly obscure the area. Creatures caught in the web are restrained. The webs are flammable.",
    prompt_desc:
      "Massive strands of glistening white magical webbing erupting from a wizard's hands and filling a corridor from floor to ceiling, trapping armored soldiers who struggle against the sticky threads.",
  },
  {
    name: "Mirror Image",
    level: 2,
    school: "Illusion",
    classes: ["Wizard"],
    casting_time: "1 action",
    range: "Self",
    components: "V, S",
    duration: "1 minute",
    description:
      "Three illusory duplicates of yourself appear in your space. Each time a creature targets you with an attack, roll to determine whether the attack targets one of your duplicates instead. A duplicate's AC is 10 + your Dexterity modifier. A duplicate is destroyed by a hit.",
    prompt_desc:
      "Four identical wizards standing in overlapping positions, each a perfect shimmering copy, shifting and weaving as attackers struggle to determine which is real, the illusions flickering with faint prismatic edges.",
  },
  {
    name: "Silence",
    level: 2,
    school: "Illusion",
    classes: ["Cleric"],
    casting_time: "1 action",
    range: "120 feet",
    components: "V, S",
    duration: "Concentration, up to 10 minutes",
    description:
      "For the duration, no sound can be created within or pass through a 20-foot-radius sphere centered on a point you choose. Any creature or object entirely inside the sphere is immune to thunder damage. Creatures inside are deafened and cannot cast spells with verbal components.",
    prompt_desc:
      "A dome of absolute stillness surrounding an enemy spellcaster, visible as a faint rippling sphere where sound waves visibly die at the boundary, the mage's mouth open in a silent, futile scream.",
  },
  {
    name: "Hold Person",
    level: 2,
    school: "Enchantment",
    classes: ["Wizard", "Cleric"],
    casting_time: "1 action",
    range: "60 feet",
    components: "V, S, M (a small straight piece of iron)",
    duration: "Concentration, up to 1 minute",
    description:
      "Choose a humanoid you can see within range. The target must succeed on a Wisdom saving throw or be paralyzed for the duration. At the end of each of its turns, the target can make another saving throw, ending the effect on a success.",
    prompt_desc:
      "A humanoid warrior frozen mid-stride, encased in crackling bands of blue-white paralytic energy, their face contorted in strain as they fight against the invisible magical bonds holding every muscle rigid.",
  },
  {
    name: "Spiritual Weapon",
    level: 2,
    school: "Evocation",
    classes: ["Cleric"],
    casting_time: "1 bonus action",
    range: "60 feet",
    components: "V, S",
    duration: "1 minute",
    description:
      "You create a floating spectral weapon that lasts for the duration and appears within range. When you cast the spell and as a bonus action on subsequent turns, you can move the weapon and make a melee spell attack dealing 1d8 + spellcasting modifier force damage.",
    prompt_desc:
      "A glowing spectral warhammer made of translucent golden divine energy floating in the air beside a cleric, swinging at a foe with trailing arcs of holy light.",
  },
  {
    name: "Acid Arrow",
    level: 2,
    school: "Evocation",
    classes: ["Wizard"],
    casting_time: "1 action",
    range: "90 feet",
    components: "V, S, M (powdered rhubarb leaf and an adder's stomach)",
    duration: "Instantaneous",
    description:
      "A shimmering green arrow of acid streaks toward a target within range. Make a ranged spell attack. On a hit, the target takes 4d4 acid damage immediately and 2d4 acid damage at the end of its next turn. On a miss, it takes half the initial damage and no ongoing damage.",
    prompt_desc:
      "A sizzling bolt of bright green acid spiraling through the air from a wizard's fingertip, splashing against a troll's chest and eating through armor with clouds of acrid smoke.",
  },
  {
    name: "Knock",
    level: 2,
    school: "Transmutation",
    classes: ["Wizard"],
    casting_time: "1 action",
    range: "60 feet",
    components: "V",
    duration: "Instantaneous",
    description:
      "Choose an object that you can see within range. The object can be a door, a box, a chest, a set of manacles, a padlock, or another object that contains a mundane or magical means that prevents access. A loud knock audible from 300 feet away emanates as the lock or seal is opened.",
    prompt_desc:
      "A massive iron-bound dungeon door blasting open as a wave of amber transmutation energy slams into it, the lock mechanism exploding outward in a shower of sparks and broken metal.",
  },

  // ─── Level 3 ──────────────────────────────────────────────────────────
  {
    name: "Fireball",
    level: 3,
    school: "Evocation",
    classes: ["Wizard"],
    casting_time: "1 action",
    range: "150 feet",
    components: "V, S, M (a tiny ball of bat guano and sulfur)",
    duration: "Instantaneous",
    description:
      "A bright streak flashes from your pointing finger to a point you choose within range and then blossoms with a low roar into an explosion of flame. Each creature in a 20-foot-radius sphere must make a Dexterity saving throw, taking 8d6 fire damage on a failed save, or half on a success.",
    prompt_desc:
      "A massive sphere of orange-red fire erupting in the middle of a battlefield, incinerating orcs and sending flaming debris flying outward, the wizard silhouetted against the blast with arm outstretched.",
  },
  {
    name: "Lightning Bolt",
    level: 3,
    school: "Evocation",
    classes: ["Wizard"],
    casting_time: "1 action",
    range: "Self (100-foot line)",
    components: "V, S, M (a bit of fur and a rod of amber, crystal, or glass)",
    duration: "Instantaneous",
    description:
      "A stroke of lightning forming a 100-foot-long, 5-foot-wide line blasts out from you in a direction you choose. Each creature in the line must make a Dexterity saving throw, taking 8d6 lightning damage on a failed save, or half on a success. It ignites flammable objects.",
    prompt_desc:
      "A blinding bolt of blue-white lightning cracking from a wizard's outstretched crystal rod through a line of enemies, arcing electricity scorching the ground and illuminating the dark dungeon in stark white light.",
  },
  {
    name: "Fly",
    level: 3,
    school: "Transmutation",
    classes: ["Wizard"],
    casting_time: "1 action",
    range: "Touch",
    components: "V, S, M (a wing feather from any bird)",
    duration: "Concentration, up to 10 minutes",
    description:
      "You touch a willing creature. The target gains a flying speed of 60 feet for the duration. When the spell ends, the target falls if it is still aloft unless it can stop the fall. Only one creature can be affected at a time.",
    prompt_desc:
      "A wizard soaring through a moonlit sky over a castle, amber magical energy swirling around their boots and cloak billowing dramatically, a feather glowing in their hand dissolving into sparkling motes.",
  },
  {
    name: "Dispel Magic",
    level: 3,
    school: "Abjuration",
    classes: ["Wizard", "Cleric", "Druid"],
    casting_time: "1 action",
    range: "120 feet",
    components: "V, S",
    duration: "Instantaneous",
    description:
      "Choose one creature, object, or magical effect within range. Any spell of 3rd level or lower on the target ends. For each spell of 4th level or higher, make an ability check using your spellcasting ability. The DC equals 10 + the spell's level. On success, the spell ends.",
    prompt_desc:
      "A wave of golden anti-magic energy radiating outward from a wizard's hand, shattering a glowing barrier spell into thousands of dissolving magical fragments that scatter like broken glass.",
  },
  {
    name: "Haste",
    level: 3,
    school: "Transmutation",
    classes: ["Wizard"],
    casting_time: "1 action",
    range: "30 feet",
    components: "V, S, M (a shaving of licorice root)",
    duration: "Concentration, up to 1 minute",
    description:
      "Choose a willing creature you can see. Until the spell ends, the target's speed is doubled, it gains +2 to AC, advantage on Dexterity saves, and an additional action each turn. When the spell ends, the target is lethargic and cannot move or take actions until after its next turn.",
    prompt_desc:
      "A fighter surrounded by streaking amber-gold afterimages as they move at supernatural speed, their sword a blur of motion leaving trails of golden light, time seeming to bend around them.",
  },
  {
    name: "Animate Dead",
    level: 3,
    school: "Necromancy",
    classes: ["Wizard", "Cleric"],
    casting_time: "1 minute",
    range: "10 feet",
    components: "V, S, M (a drop of blood, a piece of flesh, and a pinch of bone dust)",
    duration: "Instantaneous",
    description:
      "This spell creates an undead servant. Choose a pile of bones or a corpse of a Medium or Small humanoid within range. The spell imbues the target with a foul mimicry of life, raising it as a skeleton or zombie that obeys your verbal commands.",
    prompt_desc:
      "A necromancer standing over a corpse as sickly green-black energy pours from their hands into the body, the dead warrior's eyes flickering open with an unholy green glow as it jerkily rises from the ground.",
  },
  {
    name: "Vampiric Touch",
    level: 3,
    school: "Necromancy",
    classes: ["Wizard"],
    casting_time: "1 action",
    range: "Self",
    components: "V, S",
    duration: "Concentration, up to 1 minute",
    description:
      "The touch of your shadow-wreathed hand can siphon life force from others to heal your wounds. Make a melee spell attack against a creature within reach. On a hit, the target takes 3d6 necrotic damage and you regain hit points equal to half the necrotic damage dealt.",
    prompt_desc:
      "A wizard's hand wreathed in writhing dark purple-black tendrils of necrotic energy gripping an enemy's face, streams of glowing red life force flowing from the victim into the caster's veins.",
  },
  {
    name: "Prayer",
    level: 3,
    school: "Enchantment",
    classes: ["Cleric"],
    casting_time: "1 action",
    range: "30 feet",
    components: "V, S, M (a holy symbol)",
    duration: "Concentration, up to 1 minute",
    description:
      "You call upon your deity to grant a boon to your allies and a bane to your enemies. All allies within 30 feet gain +1 to attack rolls, damage rolls, and saving throws, while all enemies within range suffer -1 to the same. The prayer manifests as a faint hymn in the air.",
    prompt_desc:
      "A cleric kneeling with holy symbol raised high as beams of divine golden light cascade down upon allies, while dark shadows creep over nearby enemies, a faint celestial choir visible as glowing runes in the air.",
  },

  // ─── Level 4 ──────────────────────────────────────────────────────────
  {
    name: "Dimension Door",
    level: 4,
    school: "Conjuration",
    classes: ["Wizard"],
    casting_time: "1 action",
    range: "500 feet",
    components: "V",
    duration: "Instantaneous",
    description:
      "You teleport yourself from your current location to any other spot within range. You arrive at exactly the spot desired, which can be a place you can see, visualize, or describe by distance and direction. You can bring one willing creature of your size or smaller.",
    prompt_desc:
      "A shimmering rectangular portal of swirling blue-violet energy opening in midair, a wizard stepping through from a dungeon corridor into a moonlit forest, both locations visible simultaneously through the doorway.",
  },
  {
    name: "Polymorph",
    level: 4,
    school: "Transmutation",
    classes: ["Wizard", "Druid"],
    casting_time: "1 action",
    range: "60 feet",
    components: "V, S, M (a caterpillar cocoon)",
    duration: "Concentration, up to 1 hour",
    description:
      "This spell transforms a creature you can see into a new beast form. An unwilling creature must make a Wisdom saving throw to avoid the effect. The target's statistics are replaced by the statistics of the chosen beast, though it retains its alignment and personality.",
    prompt_desc:
      "A warrior mid-transformation into a massive brown bear, their body swirling with amber transmutation magic as limbs elongate and fur sprouts, half-human half-bear surrounded by golden magical motes.",
  },
  {
    name: "Ice Storm",
    level: 4,
    school: "Evocation",
    classes: ["Wizard"],
    casting_time: "1 action",
    range: "300 feet",
    components: "V, S, M (a pinch of dust and a few drops of water)",
    duration: "Instantaneous",
    description:
      "A hail of rock-hard ice pounds to the ground in a 20-foot-radius, 40-foot-high cylinder. Each creature in the area takes 2d8 bludgeoning damage and 4d6 cold damage on a failed Dexterity save, or half on a success. The ground becomes difficult terrain until the end of your next turn.",
    prompt_desc:
      "Massive jagged chunks of ice and hailstones raining down from a dark swirling storm cloud onto a battlefield, shattering on impact and coating everything in frost, soldiers reeling under the icy bombardment.",
  },
  {
    name: "Greater Invisibility",
    level: 4,
    school: "Illusion",
    classes: ["Wizard"],
    casting_time: "1 action",
    range: "Touch",
    components: "V, S",
    duration: "Concentration, up to 1 minute",
    description:
      "You or a creature you touch becomes invisible until the spell ends. Unlike lesser invisibility, anything the target does — including attacking and casting spells — does not end the spell. The target remains completely invisible for the full duration.",
    prompt_desc:
      "A faint shimmering outline of a rogue mid-sword-strike, nearly completely invisible except for a subtle prismatic distortion in the air, their blade appearing to swing from nowhere as sparks fly from the struck armor.",
  },
  {
    name: "Stoneskin",
    level: 4,
    school: "Abjuration",
    classes: ["Wizard", "Druid"],
    casting_time: "1 action",
    range: "Touch",
    components: "V, S, M (diamond dust worth 100 gp, which the spell consumes)",
    duration: "Concentration, up to 1 hour",
    description:
      "This spell turns the flesh of a willing creature you touch as hard as stone. Until the spell ends, the target has resistance to nonmagical bludgeoning, piercing, and slashing damage. Diamond dust is consumed in the casting.",
    prompt_desc:
      "A warrior's skin transforming into grey living stone, cracks of golden protective energy running through the surface like veins, swords bouncing harmlessly off the hardened flesh as diamond dust swirls around them.",
  },
  {
    name: "Wall of Fire",
    level: 4,
    school: "Evocation",
    classes: ["Wizard", "Druid"],
    casting_time: "1 action",
    range: "120 feet",
    components: "V, S, M (a small piece of phosphorus)",
    duration: "Concentration, up to 1 minute",
    description:
      "You create a wall of fire on a solid surface within range. The wall can be up to 60 feet long, 20 feet high, and 1 foot thick, or a ringed wall up to 20 feet in diameter. One side of the wall deals 5d8 fire damage to creatures within 10 feet, and 5d8 to any who pass through.",
    prompt_desc:
      "A towering curtain of roaring orange-yellow flames stretching across a battlefield, heat shimmering the air above it, enemies recoiling from the intense blaze as the wizard commands the inferno with a raised hand.",
  },
  {
    name: "Confusion",
    level: 4,
    school: "Enchantment",
    classes: ["Wizard"],
    casting_time: "1 action",
    range: "90 feet",
    components: "V, S, M (three nut shells)",
    duration: "Concentration, up to 1 minute",
    description:
      "This spell assaults and twists creatures' minds, spawning delusions and provoking uncontrolled action. Each creature in a 10-foot-radius sphere must succeed on a Wisdom save or be affected. On each turn, an affected target rolls a d10 to determine its chaotic behavior.",
    prompt_desc:
      "A group of soldiers clutching their heads as swirling purple-pink chaotic energy spirals around them, their eyes glazed with madness, some attacking allies while others wander aimlessly through the battlefield.",
  },

  // ─── Level 5 ──────────────────────────────────────────────────────────
  {
    name: "Teleport",
    level: 5,
    school: "Conjuration",
    classes: ["Wizard"],
    casting_time: "1 action",
    range: "10 feet",
    components: "V",
    duration: "Instantaneous",
    description:
      "This spell instantly transports you and up to eight willing creatures to a destination you select. The accuracy of the teleportation depends on your familiarity with the destination. Mishaps can scatter travelers or send them to similar locations.",
    prompt_desc:
      "A party of adventurers dissolving into swirling columns of blue-white arcane energy, their forms breaking apart into motes of light as they vanish, the air crackling with residual conjuration magic.",
  },
  {
    name: "Cone of Cold",
    level: 5,
    school: "Evocation",
    classes: ["Wizard"],
    casting_time: "1 action",
    range: "Self (60-foot cone)",
    components: "V, S, M (a small crystal or glass cone)",
    duration: "Instantaneous",
    description:
      "A blast of cold air erupts from your hands in a 60-foot cone. Each creature in the area must make a Constitution saving throw, taking 8d8 cold damage on a failed save, or half on a success. A creature killed by this spell becomes a frozen statue until it thaws.",
    prompt_desc:
      "A devastating wave of arctic blue-white frost blasting from a wizard's outstretched palms, flash-freezing everything in a wide cone, enemies encased in glistening ice crystals as the temperature plummets visibly.",
  },
  {
    name: "Wall of Force",
    level: 5,
    school: "Evocation",
    classes: ["Wizard"],
    casting_time: "1 action",
    range: "120 feet",
    components: "V, S, M (a pinch of powder from a clear gemstone)",
    duration: "Concentration, up to 10 minutes",
    description:
      "An invisible wall of force springs into existence at a point you choose. The wall can be a flat panel of up to ten 10-foot-square sections, or a dome or sphere. Nothing can physically pass through the wall. It is immune to all damage and cannot be dispelled by dispel magic.",
    prompt_desc:
      "A faintly shimmering transparent dome of pure force energy encasing a dragon, the beast slamming against the invisible barrier sending ripples of blue-white energy across the wall's surface with each impact.",
  },
  {
    name: "Cloudkill",
    level: 5,
    school: "Conjuration",
    classes: ["Wizard"],
    casting_time: "1 action",
    range: "120 feet",
    components: "V, S",
    duration: "Concentration, up to 10 minutes",
    description:
      "You create a 20-foot-radius sphere of poisonous yellowish-green fog centered on a point within range. The fog spreads around corners and its area is heavily obscured. Creatures that enter or start their turn in the fog take 5d8 poison damage on a failed Constitution save.",
    prompt_desc:
      "A billowing cloud of sickly yellow-green poisonous fog rolling across a battlefield, tendrils of toxic vapor reaching into every corner, enemies choking and collapsing within the lethal miasma.",
  },
  {
    name: "Raise Dead",
    level: 5,
    school: "Necromancy",
    classes: ["Cleric"],
    casting_time: "1 hour",
    range: "Touch",
    components: "V, S, M (a diamond worth at least 500 gp, which the spell consumes)",
    duration: "Instantaneous",
    description:
      "You return a dead creature that has been dead for no more than 10 days to life. If its soul is willing and free to rejoin the body, the creature returns to life with 1 hit point. This spell neutralizes poisons and cures normal diseases but does not remove magical diseases or curses.",
    prompt_desc:
      "A cleric kneeling over a fallen warrior, a brilliant diamond floating above the body shattering into a thousand points of divine white light that pour into the corpse, color returning to the face as the warrior gasps back to life.",
  },
  {
    name: "Flame Strike",
    level: 5,
    school: "Evocation",
    classes: ["Cleric"],
    casting_time: "1 action",
    range: "60 feet",
    components: "V, S, M (a pinch of sulfur)",
    duration: "Instantaneous",
    description:
      "A vertical column of divine fire roars down from the heavens in a location you specify. Each creature in a 10-foot-radius, 40-foot-high cylinder must make a Dexterity save, taking 4d6 fire damage and 4d6 radiant damage on a failure, or half on a success.",
    prompt_desc:
      "A massive pillar of blinding white-gold divine fire crashing down from a break in storm clouds, incinerating the undead horde below as the cleric raises their holy symbol skyward.",
  },

  // ─── Level 6 ──────────────────────────────────────────────────────────
  {
    name: "Disintegrate",
    level: 6,
    school: "Transmutation",
    classes: ["Wizard"],
    casting_time: "1 action",
    range: "60 feet",
    components: "V, S, M (a lodestone and a pinch of dust)",
    duration: "Instantaneous",
    description:
      "A thin green ray springs from your pointing finger to a target within range. The target takes 10d6+40 force damage. If this damage reduces the target to 0 hit points, it is disintegrated, leaving only a pile of fine gray dust. This spell automatically disintegrates a Large or smaller nonmagical object or creation of force.",
    prompt_desc:
      "A searing beam of bright green energy lancing from a wizard's finger into a stone golem, the creature's body crumbling to fine grey dust from the point of impact outward, particles scattering on the wind.",
  },
  {
    name: "Globe of Invulnerability",
    level: 6,
    school: "Abjuration",
    classes: ["Wizard"],
    casting_time: "1 action",
    range: "Self (10-foot radius)",
    components: "V, S, M (a glass or crystal bead that shatters when the spell ends)",
    duration: "Concentration, up to 1 minute",
    description:
      "An immobile, faintly shimmering barrier springs into existence in a 10-foot radius around you. Any spell of 5th level or lower cast from outside the barrier cannot affect creatures or objects within it. Such spells can target creatures within the barrier but have no effect on them.",
    prompt_desc:
      "A wizard standing within a perfect sphere of shimmering golden translucent energy, enemy spells splashing harmlessly against the barrier in cascades of sparks, the mage calmly preparing their next spell inside.",
  },
  {
    name: "Chain Lightning",
    level: 6,
    school: "Evocation",
    classes: ["Wizard"],
    casting_time: "1 action",
    range: "150 feet",
    components: "V, S, M (a bit of fur, a piece of amber, and three silver pins)",
    duration: "Instantaneous",
    description:
      "You create a bolt of lightning that arcs toward a target within range. Three bolts then leap from that target to as many as three other targets, each of which must be within 30 feet of the first. A target takes 10d8 lightning damage on a failed Dexterity save, or half on success.",
    prompt_desc:
      "A devastating bolt of blue-white lightning striking an ogre then arcing in branching chains to three nearby enemies, electricity crawling across armor and weapons, the air filled with the deafening crack of thunder.",
  },
  {
    name: "Heal",
    level: 6,
    school: "Evocation",
    classes: ["Cleric", "Druid"],
    casting_time: "1 action",
    range: "60 feet",
    components: "V, S",
    duration: "Instantaneous",
    description:
      "Choose a creature you can see within range. A surge of positive energy washes through the creature, restoring 70 hit points. This spell also ends blindness, deafness, and any diseases affecting the target. It has no effect on undead or constructs.",
    prompt_desc:
      "A blinding surge of warm golden divine energy enveloping a dying warrior, grievous wounds closing in seconds, shattered bones mending as the cleric channels an overwhelming wave of healing power.",
  },
  {
    name: "Blade Barrier",
    level: 6,
    school: "Evocation",
    classes: ["Cleric"],
    casting_time: "1 action",
    range: "90 feet",
    components: "V, S",
    duration: "Concentration, up to 10 minutes",
    description:
      "You create a vertical wall of whirling blades made of magical energy. The wall is up to 100 feet long, 20 feet high, and 5 feet thick. A creature takes 6d10 slashing damage when it enters the wall's area for the first time on a turn or starts its turn there.",
    prompt_desc:
      "A towering wall of thousands of spinning silver-white energy blades whirling in a deadly curtain, enemies recoiling from the razor-sharp barrier as fragments of sliced arrows and debris scatter from its surface.",
  },

  // ─── Level 7 ──────────────────────────────────────────────────────────
  {
    name: "Finger of Death",
    level: 7,
    school: "Necromancy",
    classes: ["Wizard"],
    casting_time: "1 action",
    range: "60 feet",
    components: "V, S",
    duration: "Instantaneous",
    description:
      "You send negative energy coursing through a creature you can see within range, causing it searing pain. The target takes 7d8+30 necrotic damage on a failed Constitution save, or half on a success. A humanoid killed by this spell rises as a zombie permanently under your command at the start of your next turn.",
    prompt_desc:
      "A necromancer pointing a skeletal finger at a terrified knight, a beam of sickly black-green death energy striking the victim whose veins turn black and skin withers, dark tendrils of necrotic power consuming their life force.",
  },
  {
    name: "Teleport Without Error",
    level: 7,
    school: "Conjuration",
    classes: ["Wizard"],
    casting_time: "1 action",
    range: "10 feet",
    components: "V",
    duration: "Instantaneous",
    description:
      "This spell is similar to teleport, except there is no chance of error. You and up to eight willing creatures are instantly transported to any destination you choose on the same plane of existence. You need not have seen the destination, and the transport is always perfectly accurate.",
    prompt_desc:
      "A group of adventurers stepping through a perfectly stable portal of brilliant white-blue light, the destination — a distant mountain fortress — clearly visible through the flawless gateway, not a single mote out of place.",
  },
  {
    name: "Power Word Stun",
    level: 7,
    school: "Enchantment",
    classes: ["Wizard"],
    casting_time: "1 action",
    range: "60 feet",
    components: "V",
    duration: "Instantaneous",
    description:
      "You speak a word of power that can overwhelm the mind of one creature you can see within range. If the target has 150 hit points or fewer, it is stunned. Otherwise, the spell has no effect. A stunned target makes a Constitution save at the end of each turn to end the effect.",
    prompt_desc:
      "A wizard speaking a single thunderous word of power that manifests as a shockwave of purple arcane runes slamming into a demon lord, the creature freezing mid-roar as the word reverberates through its skull.",
  },
  {
    name: "Resurrection",
    level: 7,
    school: "Necromancy",
    classes: ["Cleric"],
    casting_time: "1 hour",
    range: "Touch",
    components: "V, S, M (a diamond worth at least 1,000 gp, which the spell consumes)",
    duration: "Instantaneous",
    description:
      "You touch a dead creature that has been dead for no more than a century, did not die of old age, and is not undead. The target returns to life with all its hit points. This spell neutralizes any poisons, cures all nonmagical diseases, and restores any lost limbs.",
    prompt_desc:
      "A cleric holding a massive diamond aloft in a cathedral as blinding white divine light pours from the heavens, a long-dead warrior reassembling from bones and dust on the altar, flesh knitting over the skeleton in a cascade of holy radiance.",
  },
  {
    name: "Prismatic Spray",
    level: 7,
    school: "Evocation",
    classes: ["Wizard"],
    casting_time: "1 action",
    range: "Self (60-foot cone)",
    components: "V, S",
    duration: "Instantaneous",
    description:
      "Eight multicolored rays of light flash from your hand in a 60-foot cone. Each creature in the area is struck by a random ray: red (fire), orange (acid), yellow (lightning), green (poison), blue (cold), indigo (restrained/petrified), violet (blinded/banished). Each deals 10d6 damage of its type or imposes a condition.",
    prompt_desc:
      "A dazzling fan of eight distinct colored beams — red, orange, yellow, green, blue, indigo, violet, and white — erupting from a wizard's palm in a wide cone, each ray striking different enemies with devastating elemental effects, the scene awash in rainbow light.",
  },

  // ─── Level 8 ──────────────────────────────────────────────────────────
  {
    name: "Power Word Blind",
    level: 8,
    school: "Enchantment",
    classes: ["Wizard"],
    casting_time: "1 action",
    range: "30 feet",
    components: "V",
    duration: "Instantaneous",
    description:
      "You speak a word of power that causes one creature you can see to become blinded. If the target has 200 hit points or fewer, it is blinded permanently until the spell is removed by a remove curse, heal, or wish spell. If it has more hit points, it is blinded for 1d4+1 minutes instead.",
    prompt_desc:
      "A wizard uttering a terrible word of power, visible as blazing white runes erupting from their mouth, the word searing into an enemy's eyes which flash white then go dark, the victim clutching their face in agony.",
  },
  {
    name: "Maze",
    level: 8,
    school: "Conjuration",
    classes: ["Wizard"],
    casting_time: "1 action",
    range: "60 feet",
    components: "V, S",
    duration: "Concentration, up to 10 minutes",
    description:
      "You banish a creature you can see within range into a labyrinthine demiplane. The target remains there for the duration or until it escapes. It can use its action to attempt to escape by making a DC 20 Intelligence check. When the spell ends, the target reappears in the nearest unoccupied space.",
    prompt_desc:
      "A massive swirling portal opening beneath an enemy, pulling them down into a vast impossible labyrinth visible through the gateway — endless twisting corridors of grey stone shifting and rearranging under an alien sky.",
  },
  {
    name: "Mind Blank",
    level: 8,
    school: "Abjuration",
    classes: ["Wizard"],
    casting_time: "1 action",
    range: "Touch",
    components: "V, S",
    duration: "24 hours",
    description:
      "Until the spell ends, one willing creature you touch is immune to psychic damage, any effect that would sense its emotions or read its thoughts, divination spells, and the charmed condition. This even foils wish spells and similar effects used to affect the target's mind.",
    prompt_desc:
      "A wizard's head surrounded by an impenetrable sphere of shimmering silver psychic armor, probing tendrils of purple divination magic bouncing off the barrier, the caster's expression serene and utterly unreadable.",
  },
  {
    name: "Holy Aura",
    level: 8,
    school: "Abjuration",
    classes: ["Cleric"],
    casting_time: "1 action",
    range: "Self (30-foot radius)",
    components: "V, S, M (a tiny reliquary worth at least 1,000 gp containing a sacred relic)",
    duration: "Concentration, up to 1 minute",
    description:
      "Divine light washes out from you in a 30-foot radius. Creatures of your choice in that radius have advantage on all saving throws, and other creatures have disadvantage on attack rolls against them. Fiends and undead that strike a protected creature must make a Constitution save or be blinded.",
    prompt_desc:
      "A cleric at the center of a radiant dome of pure white-gold divine light, allies within the aura glowing with protective halos, undead creatures recoiling and shielding their eyes from the overwhelming holy brilliance.",
  },

  // ─── Level 9 ──────────────────────────────────────────────────────────
  {
    name: "Wish",
    level: 9,
    school: "Conjuration",
    classes: ["Wizard"],
    casting_time: "1 action",
    range: "Self",
    components: "V",
    duration: "Instantaneous",
    description:
      "Wish is the mightiest spell a mortal creature can cast. By simply speaking aloud, you can alter the very foundations of reality. The basic use is to duplicate any other spell of 8th level or lower without components. Greater wishes risk the spell never being castable again and cause immense strain.",
    prompt_desc:
      "A wizard floating in a void of pure cosmic energy, reality itself warping and reshaping around them in impossible geometries, stars and galaxies swirling as the fundamental forces of creation bend to the caster's spoken will.",
  },
  {
    name: "Power Word Kill",
    level: 9,
    school: "Enchantment",
    classes: ["Wizard"],
    casting_time: "1 action",
    range: "60 feet",
    components: "V",
    duration: "Instantaneous",
    description:
      "You utter a word of power that can compel one creature you can see within range to die instantly. If the creature you choose has 100 hit points or fewer, it dies. Otherwise, the spell has no effect. No saving throw, no resistance — the word simply kills.",
    prompt_desc:
      "A wizard speaking the ultimate word of death, a single massive blood-red rune exploding from their mouth and burning through the air to strike a demon, which crumbles to ash instantly as the word of absolute power takes hold.",
  },
  {
    name: "Time Stop",
    level: 9,
    school: "Transmutation",
    classes: ["Wizard"],
    casting_time: "1 action",
    range: "Self",
    components: "V",
    duration: "Instantaneous",
    description:
      "You briefly stop the flow of time for everyone but yourself. You take 1d4+1 turns in a row, during which you can use actions and move as normal. The spell ends if any action you take affects a creature other than you or an object worn or carried by someone else.",
    prompt_desc:
      "A wizard moving freely through a frozen battlefield where raindrops hang suspended in midair, arrows frozen mid-flight, and combatants locked in place — everything tinted in a grey-blue temporal stasis while amber energy crackles around the caster.",
  },
  {
    name: "Gate",
    level: 9,
    school: "Conjuration",
    classes: ["Wizard", "Cleric"],
    casting_time: "1 action",
    range: "60 feet",
    components: "V, S, M (a diamond worth at least 5,000 gp)",
    duration: "Concentration, up to 1 minute",
    description:
      "You conjure a portal linking an unoccupied space you can see within range to a precise location on a different plane of existence. The portal is a circular opening 5 to 20 feet in diameter. You can also use the spell to call a specific extraplanar creature by name, compelling it to appear.",
    prompt_desc:
      "A colossal circular portal of swirling cosmic energy ripping open in the sky, the fires of the Nine Hells or the silver clouds of Mount Celestia visible on the other side, a massive extraplanar entity emerging through the gate as the caster holds a blazing diamond aloft.",
  },
];

export const SPELL_COUNT = SPELLS.length;

export function buildSpellPrompt(spell: Spell): string {
  const style =
    "painted fantasy illustration, dramatic magical lighting, rich oil painting texture, masterpiece quality";
  const schoolColors: Record<string, string> = {
    Abjuration: "golden protective",
    Conjuration: "swirling ethereal",
    Divination: "shimmering silver",
    Enchantment: "hypnotic purple",
    Evocation: "blazing elemental",
    Illusion: "shifting iridescent",
    Necromancy: "dark necrotic",
    Transmutation: "flowing amber",
  };
  const color = schoolColors[spell.school] || "magical";
  return `A dramatic magical scene showing the spell ${spell.name} being cast with ${color} energy. ${spell.prompt_desc} ${style}, AD&D fantasy roleplaying game spell illustration, magical spell effect.`;
}
