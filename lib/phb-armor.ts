/**
 * AD&D 2nd Edition Player's Handbook — Complete Armor List (Table 46)
 *
 * Source: PHB Chapter 6, Table 46: Armor
 * AC: Armor Class (lower = better in 2e; 10 = unarmored)
 * Shields provide a bonus (AC -1) applied to the wearer's base AC
 * Weight in lbs
 */

export type PHBArmor = {
  name: string;
  ac: number; // Base AC (lower = better in 2e)
  cost: string; // e.g. "5 gp"
  weight: number; // lbs
  type: "heavy" | "medium" | "light" | "shield" | "other";
  bulk: string; // Fairly Bulky, Bulky, Non-bulky, etc.
  donning_time: string; // e.g. "1 round", "1d4+1 rounds"
  max_move: number; // movement rate when worn (12 = full, 6 = heavy)
  description: string; // visual description for image generation
};

export const PHB_ARMOR: PHBArmor[] = [
  // ─── No Armor ───
  {
    name: "No Armor",
    ac: 10,
    cost: "-",
    weight: 0,
    type: "other",
    bulk: "Non-bulky",
    donning_time: "-",
    max_move: 12,
    description:
      "Simple cloth garments — a linen tunic, breeches, and perhaps a cloak. No protective materials whatsoever, leaving the wearer completely exposed to blows. The default state of an unarmored commoner or wizard.",
  },

  // ─── Light Armor ───
  {
    name: "Leather Armor",
    ac: 8,
    cost: "5 gp",
    weight: 15,
    type: "light",
    bulk: "Non-bulky",
    donning_time: "5 rounds",
    max_move: 12,
    description:
      "A cuirass and shoulder pieces made from stiffened, boiled leather (cuir bouilli), dyed a rich brown or black. The leather is molded to the torso and hardened over a fire, providing flexibility with modest protection. Often worn over a padded undergarment with leather bracers on the forearms.",
  },
  {
    name: "Studded Leather",
    ac: 7,
    cost: "20 gp",
    weight: 25,
    type: "light",
    bulk: "Non-bulky",
    donning_time: "5 rounds",
    max_move: 12,
    description:
      "Hardened leather armor reinforced with close-set metal rivets or studs across the chest, shoulders, and limbs. The polished steel studs glint in rows against the dark leather, adding both deflective power and an intimidating appearance. A leather skirt protects the thighs, also studded with metal.",
  },
  {
    name: "Padded Armor",
    ac: 8,
    cost: "4 gp",
    weight: 10,
    type: "light",
    bulk: "Non-bulky",
    donning_time: "5 rounds",
    max_move: 12,
    description:
      "A thick quilted gambeson of layered linen or wool batting stitched into channels, worn as a full-length coat reaching the knees. The multiple layers of compressed fabric absorb blows surprisingly well. Often off-white or undyed, it is the cheapest true armor available and commonly worn by militia.",
  },

  // ─── Medium Armor ───
  {
    name: "Ring Mail",
    ac: 7,
    cost: "100 gp",
    weight: 30,
    type: "medium",
    bulk: "Fairly Bulky",
    donning_time: "5 rounds",
    max_move: 9,
    description:
      "A leather coat or heavy fabric surcoat sewn with large overlapping metal rings across its surface. The iron rings are individually riveted to the backing, creating a scaly, metallic texture. Less flexible than chain mail but simpler to manufacture, it catches light along its rows of dull iron circles.",
  },
  {
    name: "Hide Armor",
    ac: 6,
    cost: "15 gp",
    weight: 30,
    type: "medium",
    bulk: "Fairly Bulky",
    donning_time: "1d4+1 rounds",
    max_move: 9,
    description:
      "Thick, crudely prepared animal hides — often from bears, oxen, or giant creatures — shaped into a breastplate, shoulder guards, and leggings. The fur or hair is sometimes left on the outside for an imposing, barbaric appearance. Stiff and unyielding, it is favored by rangers of the wild and barbarian tribes.",
  },
  {
    name: "Brigandine",
    ac: 6,
    cost: "120 gp",
    weight: 35,
    type: "medium",
    bulk: "Fairly Bulky",
    donning_time: "1 round",
    max_move: 9,
    description:
      "A cloth or leather garment lined on the inside with small oblong steel plates riveted in overlapping rows. The rivet heads are visible on the outside surface, forming neat decorative patterns across the green or crimson fabric. It resembles a long coat or vest, offering good torso protection while allowing reasonable movement.",
  },
  {
    name: "Scale Mail",
    ac: 6,
    cost: "120 gp",
    weight: 40,
    type: "medium",
    bulk: "Fairly Bulky",
    donning_time: "1d4+1 rounds",
    max_move: 6,
    description:
      "A coat of many small overlapping metal scales laced or riveted to a leather backing, resembling the skin of a great fish or dragon. Each scale is a polished leaf of steel wired at the top so it hangs downward, shedding blows. The armor covers torso and arms, with a scale skirt reaching to mid-thigh.",
  },
  {
    name: "Chain Mail",
    ac: 5,
    cost: "75 gp",
    weight: 40,
    type: "medium",
    bulk: "Fairly Bulky",
    donning_time: "1d4+1 rounds",
    max_move: 9,
    description:
      "A full hauberk of interlocking metal rings, each ring linked to four others, forming a flexible mesh of steel. The mail shirt reaches to mid-thigh and includes an integral coif covering the head and neck. Thousands of tiny riveted rings shimmer silver-grey, flowing like metallic cloth over the padded gambeson beneath.",
  },

  // ─── Heavy Armor ───
  {
    name: "Splint Mail",
    ac: 4,
    cost: "80 gp",
    weight: 40,
    type: "heavy",
    bulk: "Bulky",
    donning_time: "1d4+1 rounds",
    max_move: 6,
    description:
      "Narrow vertical strips of metal riveted to a leather backing over a chain mail undercoat. The splints run parallel down the torso, arms, and legs, creating a ridged, segmented appearance like an armored insect. The vertical strips deflect blows outward and provide rigid protection against crushing weapons.",
  },
  {
    name: "Banded Mail",
    ac: 4,
    cost: "200 gp",
    weight: 35,
    type: "heavy",
    bulk: "Bulky",
    donning_time: "1d4+1 rounds",
    max_move: 9,
    description:
      "Overlapping horizontal strips of steel banded around the torso and limbs, riveted to a chain mail and leather backing. The broad steel bands are polished bright and laced together, giving a layered, laminar appearance. Chain mail fills the gaps at joints and the groin, allowing the wearer to move despite the rigid bands.",
  },
  {
    name: "Bronze Plate Mail",
    ac: 4,
    cost: "400 gp",
    weight: 45,
    type: "heavy",
    bulk: "Bulky",
    donning_time: "1d4+1 rounds",
    max_move: 6,
    description:
      "A full suit of shaped bronze plates covering the torso, shoulders, and limbs, fitted over a padded undergarment. The bronze has a warm golden-amber sheen, often engraved with classical geometric patterns or heroic motifs. An ancient style of armor reminiscent of Greek hoplites, including a muscled cuirass and greaves.",
  },
  {
    name: "Plate Mail",
    ac: 3,
    cost: "600 gp",
    weight: 50,
    type: "heavy",
    bulk: "Bulky",
    donning_time: "1d4+1 rounds",
    max_move: 6,
    description:
      "Shaped steel plates covering the chest, back, shoulders, and limbs, worn over a complete suit of chain mail. The bright steel plates are strapped and buckled together at the joints, with chain mail filling the gaps at elbows, knees, and armpits. A full suit includes gauntlets, greaves, and a gorget protecting the throat.",
  },
  {
    name: "Field Plate Armor",
    ac: 2,
    cost: "2,000 gp",
    weight: 60,
    type: "heavy",
    bulk: "Bulky",
    donning_time: "1d4+1 rounds",
    max_move: 6,
    description:
      "A complete suit of custom-fitted steel plates covering the entire body, with articulated joints and carefully shaped fluting to deflect blows. Every surface is covered in interlocking plates — from sabatons on the feet to a full bevor and visor on the helm. The steel is polished to a mirror sheen and the edges are rolled for strength, representing the pinnacle of practical armoring.",
  },
  {
    name: "Full Plate Armor",
    ac: 1,
    cost: "4,000-10,000 gp",
    weight: 70,
    type: "heavy",
    bulk: "Bulky",
    donning_time: "1d4+1 rounds",
    max_move: 6,
    description:
      "The finest armor ever forged: a masterwork suit of perfectly fitted, interlocking steel plates covering every inch of the body. Each piece is individually shaped to the wearer by a master armorer, with ornate fluting, etched borders, and articulated lames at every joint. The breastplate is often decorated with heraldic devices in gold inlay, and the entire suit gleams like a silver mirror.",
  },

  // ─── Shields ───
  {
    name: "Buckler",
    ac: -1,
    cost: "1 gp",
    weight: 3,
    type: "shield",
    bulk: "Non-bulky",
    donning_time: "1 round",
    max_move: 12,
    description:
      "A very small round shield, barely a foot across, gripped in the fist by a central handle behind a domed steel boss. Used to parry and deflect blows in close combat rather than to hide behind. Often carried by duelists and swashbucklers alongside a rapier or sword.",
  },
  {
    name: "Small Shield",
    ac: -1,
    cost: "3 gp",
    weight: 5,
    type: "shield",
    bulk: "Non-bulky",
    donning_time: "1 round",
    max_move: 12,
    description:
      "A round or square shield about two feet across, strapped to the forearm and gripped by a handle. Made of wood with a leather facing and an iron boss at the center. Light enough for fast combat, it protects against attacks from one direction at a time.",
  },
  {
    name: "Medium Shield",
    ac: -1,
    cost: "7 gp",
    weight: 10,
    type: "shield",
    bulk: "Non-bulky",
    donning_time: "1 round",
    max_move: 12,
    description:
      "A sturdy kite-shaped or heater shield about three feet tall, constructed of planks covered in leather and edged with iron. A large iron or steel boss protects the grip, and the face is often painted with heraldic arms or religious symbols. The standard shield of medieval knights and men-at-arms.",
  },
  {
    name: "Body Shield",
    ac: -1,
    cost: "10 gp",
    weight: 15,
    type: "shield",
    bulk: "Fairly Bulky",
    donning_time: "1 round",
    max_move: 9,
    description:
      "A massive tower shield standing four to five feet tall, covering the wielder from chin to ankle. Constructed of thick oak planks reinforced with iron bands and covered in heavy leather. Too large to be used offensively, it is a mobile wall providing excellent cover, especially against missile fire. Often used by siege troops.",
  },

  // ─── Special Armor ───
  {
    name: "Elven Chain Mail",
    ac: 5,
    cost: "Special",
    weight: 15,
    type: "light",
    bulk: "Non-bulky",
    donning_time: "1 round",
    max_move: 12,
    description:
      "An exquisitely crafted hauberk of impossibly fine mithral or elven steel rings, each link no bigger than a pinhead and lighter than silk thread. The mail has a silvery-blue luminescence and flows like liquid metal over the body. Forged by elven smiths using secret techniques lost to humans, it is as light as leather yet as strong as steel chain, and can be worn beneath normal clothing.",
  },

  // ─── Helmets ───
  {
    name: "Great Helm",
    ac: 10,
    cost: "30 gp",
    weight: 10,
    type: "other",
    bulk: "Bulky",
    donning_time: "1 round",
    max_move: 12,
    description:
      "A massive, barrel-shaped steel helm that completely encloses the head, resting on the shoulders. Narrow eye slits and small breathing holes are the only openings in its flat or slightly rounded faceplate. Often topped with a crest or plume, it provides superb head protection but severely limits vision and breathing.",
  },
  {
    name: "Basinet",
    ac: 10,
    cost: "8 gp",
    weight: 5,
    type: "other",
    bulk: "Non-bulky",
    donning_time: "1 round",
    max_move: 12,
    description:
      "A conical or rounded steel helmet with a pointed crown, fitted closely to the skull and extending down to protect the cheeks and back of the neck with a mail aventail. Many have a hinged visor with a pointed snout shape for deflecting blows. Lighter and more practical than the great helm, it is the standard head protection of men-at-arms.",
  },
];

export const ARMOR_COUNT = PHB_ARMOR.length;

export function buildArmorPrompt(armor: PHBArmor): string {
  const style =
    "painted fantasy illustration, dramatic lighting against a dark background, rich oil painting texture, detailed metalwork and materials, masterpiece quality";
  const qualityNote =
    armor.ac <= 3
      ? ", masterfully crafted and ornate"
      : armor.ac <= 6
        ? ", well-forged and sturdy"
        : ", practical and well-worn";
  return `A suit of ${armor.name.toLowerCase()} displayed on a wooden armor stand against a dark background. ${armor.description} The armor appears${qualityNote}. ${style}, AD&D fantasy roleplaying game equipment illustration.`;
}
