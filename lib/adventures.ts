/**
 * Classic AD&D Starter Adventures
 *
 * Each adventure includes setting info, monster references, and fully-described
 * NPCs with visual prompt descriptions for portrait generation.
 */

export type AdventureNPC = {
  name: string;
  race: string;
  class_or_role: string;
  alignment: string;
  description: string;    // Backstory and personality, 2-3 sentences
  prompt_desc: string;    // Visual description for portrait generation
};

export type Adventure = {
  id: string;
  name: string;
  setting: string;
  level_range: string;
  description: string;       // Adventure overview, 3-4 sentences
  monster_keys: string[];    // References to monster names in monsters.ts
  npcs: AdventureNPC[];
};

export const ADVENTURES: Adventure[] = [
  // ─── Adventure 1: The Lost Mine of Phandelver ───
  {
    id: "lost_mine",
    name: "The Lost Mine of Phandelver",
    setting: "Sword Coast, near Neverwinter",
    level_range: "1-5",
    description:
      "The Rockseeker brothers have discovered the entrance to the long-lost Wave Echo Cave, a legendary mine where a powerful forge once channeled the magic of the planes to craft wondrous items. But when Gundren Rockseeker is ambushed and kidnapped on the road to Phandalin, a sinister villain known as the Black Spider sets his web of schemes into motion. The adventurers must rescue Gundren, unravel the conspiracy threatening the frontier town of Phandalin, and delve into the echoing depths of Wave Echo Cave before its ancient magic falls into evil hands.",
    monster_keys: [
      "Goblin",
      "Bugbear",
      "Orc",
      "Skeleton",
      "Zombie",
      "Black Dragon (Adult)",
      "Giant Spider",
      "Ochre Jelly",
    ],
    npcs: [
      {
        name: "Gundren Rockseeker",
        race: "Dwarf",
        class_or_role: "Merchant/Explorer",
        alignment: "Lawful Good",
        description:
          "Gundren is the most ambitious of the three Rockseeker brothers, a prospector who has spent decades chasing legends of the lost mines of Phandelver. He is boisterous, generous with coin, and fiercely loyal to those he considers friends. His discovery of Wave Echo Cave has made him a target, but his stubborn dwarven resolve refuses to let him abandon his lifelong dream.",
        prompt_desc:
          "A stout, broad-shouldered dwarf with a thick braided auburn beard adorned with small iron rings and bright, eager eyes. He wears a travel-worn leather coat over a chainmail shirt, with a pickaxe strapped across his back and a pouch of gemstones at his belt. His weathered face is tanned and creased from years on the road, with a wide grin beneath a dust-covered wide-brimmed hat.",
      },
      {
        name: "Sildar Hallwinter",
        race: "Human",
        class_or_role: "Knight/Agent",
        alignment: "Lawful Good",
        description:
          "Sildar is a retired soldier and a member of the Lords' Alliance, tasked with bringing law and order to the frontier town of Phandalin. He is honorable, measured in his speech, and carries himself with the quiet discipline of a career military man. Though past his prime, he remains a capable fighter driven by a deep sense of duty to civilized society.",
        prompt_desc:
          "A tall, clean-shaven human man in his early fifties with short-cropped silver hair and a strong jaw. He wears polished half-plate armor bearing the crest of the Lords' Alliance, a blue cloak draped over one shoulder, and a longsword at his hip. His steel-gray eyes are calm and assessing, and his posture is ramrod straight with an air of commanding authority.",
      },
      {
        name: "Nezznar the Black Spider",
        race: "Drow Elf",
        class_or_role: "Wizard",
        alignment: "Neutral Evil",
        description:
          "Nezznar is a cunning drow outcast who seeks the Forge of Spells in Wave Echo Cave to amass enough power to reclaim his standing in the Underdark. He is patient, manipulative, and utterly ruthless, spinning webs of intrigue through hired mercenaries and bugbear thugs. He views surface-dwellers as pawns to be used and discarded, and his cold intellect makes him a dangerous adversary.",
        prompt_desc:
          "A slender drow elf with obsidian-dark skin, sharp angular features, and long white hair swept back from a high forehead. He is clad in black spider-silk robes embroidered with silver web patterns, a dark staff topped with a carved spider clutched in one hand. His red eyes gleam with malevolent intelligence beneath a hooded cloak, and thin lips are curved in a cruel, knowing smile.",
      },
      {
        name: "Sister Garaele",
        race: "Half-Elf",
        class_or_role: "Cleric of Tymora",
        alignment: "Chaotic Good",
        description:
          "Sister Garaele tends the Shrine of Luck in Phandalin, serving as the town's spiritual guide and a covert agent of the Harpers. She is warm-hearted and quick to laugh but conceals a sharp mind adept at gathering information. Her faith in Tymora's favor gives her a fearless streak that sometimes puts her in over her head.",
        prompt_desc:
          "A young half-elf woman with delicate pointed ears, warm olive skin, and wavy chestnut hair falling past her shoulders. She wears simple white-and-gold vestments of Tymora adorned with a silver coin pendant, a wooden holy symbol in one hand and a mace at her belt. Her hazel eyes are bright and kind, with a mischievous smile on her freckled face.",
      },
      {
        name: "Halia Thornton",
        race: "Human",
        class_or_role: "Merchant/Spy",
        alignment: "Lawful Evil",
        description:
          "Halia runs the Phandalin Miner's Exchange with ruthless efficiency, but her true allegiance is to the Zhentarim, the shadowy network of mercenaries and merchants. She is poised, calculating, and always working an angle, seeking to seize control of Phandalin's wealth for herself and her masters. Beneath her pleasant demeanor lies an iron will and a willingness to eliminate anyone who stands in her way.",
        prompt_desc:
          "A striking human woman in her mid-thirties with sharp cheekbones, cold blue eyes, and sleek black hair pulled into a tight bun. She wears an elegant dark burgundy doublet with gold clasps over a fine silk blouse, a jeweled dagger concealed at her waist. Her expression is composed and unreadable, with perfectly manicured hands folded before her and an appraising gaze that misses nothing.",
      },
    ],
  },

  // ─── Adventure 2: The Tomb of Horrors ───
  {
    id: "tomb_of_horrors",
    name: "The Tomb of Horrors",
    setting: "Vast Swamp, near Chathold",
    level_range: "10-14",
    description:
      "Somewhere beneath a desolate hill in the Vast Swamp lies the tomb of the demilich Acererak, a death-trap dungeon legendary for its ruthless and ingenious lethality. Designed by the archlich himself as both a monument to his ego and a harvester of souls, the tomb is riddled with false passages, lethal puzzles, and illusions that have claimed the lives of countless adventurers. Only the most clever, cautious, and resourceful heroes have any hope of navigating its horrors and confronting the jeweled skull that waits in the final crypt. The Tomb of Horrors is not a test of strength but of wits, and those who charge in heedlessly will find only an unmarked grave.",
    monster_keys: [
      "Lich",
      "Skeleton",
      "Zombie",
      "Wraith",
      "Animated Armor",
      "Gelatinous Cube",
    ],
    npcs: [
      {
        name: "Acererak",
        race: "Undead",
        class_or_role: "Demilich",
        alignment: "Neutral Evil",
        description:
          "Acererak was once an impossibly powerful wizard-king who transcended mortality through dark rituals, ascending beyond even lichdom to become a demilich whose essence resides in a jeweled skull. He is ancient beyond reckoning, supremely arrogant, and views all living beings as nothing more than soul-fuel for his endless experiments. His tomb is both his masterwork and his trap, a monument to cruelty designed to lure the ambitious to their doom.",
        prompt_desc:
          "A floating human skull encrusted with gemstones where the eyes and teeth once were, emanating a sickly green and violet phosphorescence. The skull is cracked and yellowed with age, with a massive ruby set in one eye socket and a sapphire in the other, diamond teeth glinting in the darkness. Wisps of necrotic energy curl around the skull like dark smoke, and the faint outline of a once-regal crown is etched into the bone above the brow.",
      },
      {
        name: "Desatysso",
        race: "Human",
        class_or_role: "Sage",
        alignment: "True Neutral",
        description:
          "Desatysso is an elderly scholar who has spent a lifetime compiling lore about Acererak and the Tomb of Horrors from crumbling manuscripts and survivor accounts. He is meticulous, cautious to the point of cowardice, and will share his knowledge only for a steep price or a compelling reason. He has never set foot in the tomb himself and has no intention of doing so, believing that knowledge is best gathered from a safe distance.",
        prompt_desc:
          "A gaunt, elderly human man with a long wispy white beard, deeply sunken dark eyes behind round spectacles, and parchment-pale skin. He is draped in a faded indigo scholar's robe covered in ink stains, surrounded by rolled scrolls and open tomes, a quill tucked behind one ear. His bony fingers are stained with ink, and his hunched posture and squinting expression suggest decades spent poring over texts by candlelight.",
      },
      {
        name: "Sather",
        race: "Human",
        class_or_role: "Grave Robber/Rogue",
        alignment: "Chaotic Neutral",
        description:
          "Sather is one of the very few people to have entered the Tomb of Horrors and emerged alive, though the experience left him deeply scarred both physically and mentally. He is jumpy, paranoid, and prone to muttering warnings about false doors and green devil faces to anyone who will listen. Despite his terror, greed occasionally overcomes his fear, and he can be persuaded to share what he remembers of the tomb's layout for the right price.",
        prompt_desc:
          "A wiry, nervous-looking human man in his thirties with a jagged scar running from his left temple to his jaw and wild, darting brown eyes. He wears battered leather armor patched together from mismatched pieces, with an array of lockpicks and small tools hanging from his belt. His hair is unkempt and prematurely streaked with gray, his face gaunt and twitchy, with hands that never stop fidgeting.",
      },
      {
        name: "Nerrisa the Pale",
        race: "Elf",
        class_or_role: "Priestess",
        alignment: "Neutral Good",
        description:
          "Nerrisa is a devoted priestess of Sehanine Moonbow who has dedicated her long elven life to eradicating the undead scourge of Acererak from the world. She is serene, soft-spoken, and possesses an unshakeable resolve forged by centuries of witnessing the suffering caused by the demilich's lingering evil. She seeks worthy allies to accompany her into the tomb, knowing full well that the mission may cost her life.",
        prompt_desc:
          "A tall, ethereally beautiful elf woman with luminous pale skin, floor-length silver-white hair, and piercing pale blue eyes that seem to glow faintly. She wears flowing white-and-silver ceremonial robes bearing the crescent moon symbol of Sehanine Moonbow, and carries a slender silver mace wreathed in soft moonlight. Her expression is calm and resolute, with an otherworldly stillness about her, and a faint halo of silver radiance surrounds her head.",
      },
    ],
  },
];

export const ADVENTURE_COUNT = ADVENTURES.length;

export function buildNpcPrompt(npc: AdventureNPC): string {
  const style =
    "painted fantasy portrait, dramatic lighting, dark atmospheric background, rich oil painting texture, masterpiece quality";
  return `A portrait of ${npc.name}, a ${npc.race.toLowerCase()} ${npc.class_or_role.toLowerCase()}. ${npc.prompt_desc} ${style}, AD&D fantasy roleplaying game character portrait.`;
}
