/**
 * AD&D 2nd Edition Player's Handbook — Adventuring Gear (Table 43)
 *
 * Source: PHB Chapter 6, Table 43: Equipment
 * Costs and weights from the 2e PHB equipment lists.
 * Descriptions written for fantasy image generation prompts.
 */

export type PHBGear = {
  name: string;
  cost: string; // e.g. "5 gp", "2 sp"
  weight: number; // lbs
  category: "camping" | "exploration" | "provisions" | "containers" | "tools";
  description: string; // visual description for image generation
};

export const PHB_GEAR: PHBGear[] = [
  // ─── Camping ───
  {
    name: "Backpack",
    cost: "2 gp",
    weight: 2,
    category: "camping",
    description:
      "A sturdy leather and canvas rucksack with brass buckle straps, reinforced seams, and a drawstring closure at the top. The leather is oiled and weathered from use on the road, with a pair of external loops for tying bedrolls or rope. A wide padded shoulder strap connects to a simple wooden frame inside.",
  },
  {
    name: "Bedroll",
    cost: "2 sp",
    weight: 5,
    category: "camping",
    description:
      "A thick woolen blanket sewn into a sleeping tube and rolled tightly around a thin straw-stuffed pad. Secured with two leather ties when rolled for travel. The outer layer is coarse undyed wool, slightly felted to shed light rain.",
  },
  {
    name: "Blanket (winter)",
    cost: "5 gp",
    weight: 3,
    category: "camping",
    description:
      "A heavy double-layered blanket of dense woven wool, dyed a deep forest green. The inner surface is brushed soft while the outer layer is tightly woven against wind and damp. Edges are finished with leather whipstitching to prevent fraying.",
  },
  {
    name: "Tent (small)",
    cost: "5 gp",
    weight: 10,
    category: "camping",
    description:
      "A simple A-frame tent of oiled canvas stretched over two wooden poles and staked with iron pegs. Large enough for one or two people to sleep inside. The canvas is a dull tan color, patched in places, with a triangular entrance flap that ties shut.",
  },
  {
    name: "Tent (large)",
    cost: "25 gp",
    weight: 20,
    category: "camping",
    description:
      "A spacious pavilion-style tent with a center pole and guy ropes, made of heavy waxed canvas in faded russet. Sleeps up to ten people comfortably. The entrance is a wide flap secured by wooden toggles, and the interior is tall enough to stand in.",
  },
  {
    name: "Firewood (bundle)",
    cost: "1 cp",
    weight: 20,
    category: "camping",
    description:
      "A tightly bound bundle of split hardwood logs and kindling, held together with rough hemp cord. The wood is seasoned oak and ash, pale and dry, with bark still clinging to the outer pieces. Enough fuel for a campfire lasting several hours.",
  },
  {
    name: "Flint & Steel",
    cost: "5 sp",
    weight: 0,
    category: "camping",
    description:
      "A small C-shaped striker of forged steel and a palm-sized piece of sharp grey flint, carried together in a small leather pouch with a wad of charcloth tinder. The steel is darkened from countless strikes, and the flint edge is chipped to a keen angle.",
  },
  {
    name: "Cooking Pot",
    cost: "5 sp",
    weight: 2,
    category: "camping",
    description:
      "A squat cast-iron pot with a bail handle and a snug-fitting lid, blackened from years of campfire use. The handle swings up for hanging over a fire from a tripod. Small enough to nest inside a backpack, it shows a seasoned patina of grease and soot.",
  },
  {
    name: "Mess Kit",
    cost: "3 sp",
    weight: 1,
    category: "camping",
    description:
      "A compact set of a shallow tin plate, a wooden bowl, a tin cup, and a carved wooden spoon, all nesting together and tied with a leather thong. The tin is dented and scratched, and the spoon is worn smooth from use. Everything fits in a small canvas wrap.",
  },
  {
    name: "Hammock",
    cost: "5 sp",
    weight: 3,
    category: "camping",
    description:
      "A length of coarse woven cotton netting with reinforced hemp rope at each end for lashing between trees. The mesh is open and breathable, dyed a faded indigo. When bundled it compresses into a surprisingly small roll the size of a loaf of bread.",
  },

  // ─── Exploration ───
  {
    name: "Rope (50 ft, hemp)",
    cost: "1 gp",
    weight: 20,
    category: "exploration",
    description:
      "A fifty-foot coil of thick three-strand hemp rope, rough and bristly to the touch, about half an inch in diameter. The fibers are a natural golden-tan color, twisted tight and slightly oily with tar for weather resistance. Coiled neatly and tied with a simple hitch.",
  },
  {
    name: "Rope (50 ft, silk)",
    cost: "10 gp",
    weight: 8,
    category: "exploration",
    description:
      "A fifty-foot coil of braided silk rope, remarkably thin yet incredibly strong, only a quarter inch in diameter. The silk is a lustrous cream-white color with an almost pearlescent sheen. Far lighter and smoother than hemp, prized by thieves and mountaineers.",
  },
  {
    name: "Grappling Hook",
    cost: "8 sp",
    weight: 4,
    category: "exploration",
    description:
      "A three-pronged iron hook with sharpened tips that curve inward, attached to a heavy iron ring for tying off rope. The prongs are about six inches long, forged from a single piece of black iron. Scratches and gouges on the tines show heavy use against stone walls.",
  },
  {
    name: "Torch",
    cost: "1 cp",
    weight: 1,
    category: "exploration",
    description:
      "A two-foot length of hardwood wrapped at one end with pitch-soaked rags and tow fiber. The wrapping is black and slightly sticky with pine tar. When lit it produces a smoky orange flame that casts flickering light in a thirty-foot radius for about one hour.",
  },
  {
    name: "Lantern (hooded)",
    cost: "7 gp",
    weight: 2,
    category: "exploration",
    description:
      "A cylindrical tin lantern with glass panes on all sides and a conical top with a carry ring. One side has a hinged metal hood that can be closed to shutter the light entirely. Inside sits a small oil reservoir and cotton wick that burns steadily for six hours.",
  },
  {
    name: "Lantern (bullseye)",
    cost: "12 gp",
    weight: 3,
    category: "exploration",
    description:
      "A heavy brass lantern with a polished concave reflector behind the flame and a single thick glass lens at the front, projecting a focused beam of light. The body is cylindrical with a sturdy bail handle on top. A sliding shutter covers the lens when darkness is needed.",
  },
  {
    name: "Oil Flask",
    cost: "6 cp",
    weight: 1,
    category: "exploration",
    description:
      "A small round-bottomed clay flask sealed with a cork stopper and a wax plug, containing one pint of lamp oil. The clay is unglazed reddish-brown earthenware. The oil inside is a clear amber pressed from olives or rendered from animal fat.",
  },
  {
    name: "Pitons (10)",
    cost: "1 sp",
    weight: 2.5,
    category: "exploration",
    description:
      "A bundle of ten iron spikes about six inches long, each with a flat head for hammering and a pointed tip for driving into rock cracks. Tied together with a strip of leather, the iron is dark and rough-forged with hammer marks still visible on the heads.",
  },
  {
    name: "Chalk",
    cost: "1 cp",
    weight: 0,
    category: "exploration",
    description:
      "A short stick of soft white limestone chalk, about three inches long and half an inch thick. Used by dungeon explorers to mark walls, indicate paths taken, and leave messages for companions. Crumbles easily and leaves a bright white mark on stone.",
  },
  {
    name: "Mirror (small steel)",
    cost: "10 gp",
    weight: 0.5,
    category: "exploration",
    description:
      "A small round mirror of polished steel about five inches across, set in a simple wooden frame with a short handle. The reflection is slightly hazy compared to glass but serviceable. Used to peer around dungeon corners and check for medusa without meeting her gaze directly.",
  },

  // ─── Provisions ───
  {
    name: "Rations (iron, 1 week)",
    cost: "5 gp",
    weight: 7.5,
    category: "provisions",
    description:
      "A tightly wrapped parcel of preserved travel food: hard tack biscuits, dried salted meat, a small block of hard cheese sealed in wax, and dried fruit. Everything is packed in oilcloth to resist damp. The food is bland but nutritious and lasts for months without spoiling.",
  },
  {
    name: "Rations (standard, 1 week)",
    cost: "3 gp",
    weight: 14,
    category: "provisions",
    description:
      "A larger pack of fresh and semi-preserved foodstuffs: a loaf of dark bread, a wedge of soft cheese, a string of sausages, apples, a pot of honey, and a small sack of oats. Wrapped in cloth and tied with twine, this food is tastier than iron rations but heavier and more perishable.",
  },
  {
    name: "Waterskin",
    cost: "8 sp",
    weight: 1,
    category: "provisions",
    description:
      "A goatskin bag stitched with waxed thread and sealed with pine pitch on the inside to hold water. A wooden stopper plugs the narrow neck, secured by a leather thong. When full it holds about a half-gallon and bulges round; when empty it hangs flat from a shoulder strap.",
  },
  {
    name: "Wineskin",
    cost: "8 sp",
    weight: 1,
    category: "provisions",
    description:
      "A soft leather bladder made from a whole goatskin, pitch-lined to hold wine or spirits. Slightly larger than a waterskin with a wider neck and a carved bone stopper. The leather is stained a deep reddish-purple from years of use with red wine.",
  },
  {
    name: "Feed (horse, 1 day)",
    cost: "5 cp",
    weight: 10,
    category: "provisions",
    description:
      "A canvas nosebag filled with a day's measure of mixed oats, barley, and dried corn, enough to sustain a riding horse. The grain is golden-brown and dusty, smelling of harvest. The nosebag has a drawstring top and a strap to hang over the horse's ears.",
  },
  {
    name: "Candle",
    cost: "1 cp",
    weight: 0,
    category: "provisions",
    description:
      "A simple tallow candle about eight inches tall, pale yellow-white and slightly greasy to the touch. The wick is a twisted cotton string. Burns with a small flickering flame casting dim light in a five-foot radius for about one hour, producing a faint smell of rendered fat.",
  },
  {
    name: "Tinder Box",
    cost: "8 sp",
    weight: 1,
    category: "provisions",
    description:
      "A small hinged tin box containing charcloth, wood shavings, and strips of dry birch bark for catching sparks. The lid is dented and the tin is darkened with soot around the edges. A compact fire-starting kit carried by every prepared traveler.",
  },
  {
    name: "Holy Water (vial)",
    cost: "25 gp",
    weight: 0.5,
    category: "provisions",
    description:
      "A small glass vial of crystal-clear water blessed by a priest, stoppered with a silver-capped cork and stamped with a holy sigil. The glass is thick and the water inside seems to catch and hold the light with an almost imperceptible luminous shimmer. Deadly to undead and fiends when splashed upon them.",
  },

  // ─── Containers ───
  {
    name: "Belt Pouch (large)",
    cost: "1 gp",
    weight: 1,
    category: "containers",
    description:
      "A roomy leather pouch about eight inches wide with a flap closure secured by a brass buckle, designed to hang from a belt. The leather is sturdy cowhide, dyed a dark brown, with a reinforced bottom. Can hold coins, spell components, or small items up to about a pound.",
  },
  {
    name: "Belt Pouch (small)",
    cost: "7 sp",
    weight: 0.5,
    category: "containers",
    description:
      "A compact leather pouch about five inches wide that clips to a belt, fastened with a simple drawstring. Made of soft calfskin in a natural tan color. Suitable for a handful of coins, a few gemstones, or other very small items.",
  },
  {
    name: "Sack (large)",
    cost: "2 sp",
    weight: 0.5,
    category: "containers",
    description:
      "A large burlap sack about two feet wide and three feet long, woven from coarse hemp fiber. The mouth is hemmed with a drawstring of braided cord. Rough and utilitarian, it can carry a bushel of goods and is often used to haul dungeon loot.",
  },
  {
    name: "Sack (small)",
    cost: "5 cp",
    weight: 0.5,
    category: "containers",
    description:
      "A small drawstring sack of coarse linen, about one foot wide and eighteen inches long. Useful for separating small items inside a larger pack or carrying a quick handful of plundered coins. The fabric is unbleached and slightly stiff.",
  },
  {
    name: "Chest (wooden)",
    cost: "2 gp",
    weight: 25,
    category: "containers",
    description:
      "A sturdy wooden chest about two feet long, one foot wide, and one foot deep, made of thick oak planks reinforced with iron bands and corner brackets. A heavy iron hasp and staple accept a padlock. The wood is varnished dark and the iron fittings are black from the forge.",
  },
  {
    name: "Barrel",
    cost: "2 gp",
    weight: 30,
    category: "containers",
    description:
      "A standard coopered barrel of oak staves bound with iron hoops, standing about three feet tall. The staves are curved and fitted tight, sealed with pine pitch inside. A bung hole in the side accepts a wooden plug. Used for storing water, ale, salted fish, or dry goods.",
  },
  {
    name: "Scroll Case",
    cost: "8 sp",
    weight: 0.5,
    category: "containers",
    description:
      "A tubular leather case about fifteen inches long and two inches in diameter, with a screw-on cap sealed with a wax gasket to keep out moisture. The leather is tooled with a simple geometric border. Designed to protect a single scroll or a few rolled documents from water and damage.",
  },
  {
    name: "Map Case",
    cost: "8 sp",
    weight: 0.5,
    category: "containers",
    description:
      "A wide leather tube about eighteen inches long and three inches across, with a hinged brass cap on one end. Wider than a scroll case to accommodate folded maps and large parchment sheets. The leather is stiffened with an inner layer of thin wood to prevent crushing.",
  },

  // ─── Tools ───
  {
    name: "Thieves' Tools",
    cost: "30 gp",
    weight: 1,
    category: "tools",
    description:
      "A rolled leather kit containing an assortment of slender steel lockpicks, tension wrenches, a small file, a tiny mirror on a handle, and a set of skeleton keys. The tools are finely made with knurled handles for a sure grip. The roll ties shut with a leather thong to keep the tools from jingling.",
  },
  {
    name: "Healer's Kit",
    cost: "10 gp",
    weight: 3,
    category: "tools",
    description:
      "A leather satchel containing clean linen bandages, a needle and catgut thread for suturing, a small clay pot of healing salve, herbal poultices wrapped in waxed paper, and a pair of thin iron tweezers. The satchel is cross-shaped when unfolded, with pouches and loops for each item.",
  },
  {
    name: "Holy Symbol",
    cost: "25 gp",
    weight: 0,
    category: "tools",
    description:
      "A medallion of polished silver about three inches across, cast in the sacred shape of a deity's symbol and hanging from a heavy silver chain. The face is engraved with fine detail and the back is inscribed with a prayer. Glints brightly in torchlight when brandished against the undead.",
  },
  {
    name: "Spell Component Pouch",
    cost: "5 gp",
    weight: 1,
    category: "tools",
    description:
      "A wide belt pouch of soft leather divided inside into a dozen tiny compartments, each holding a different spell component: bits of bat fur, a pinch of sulphur, a tiny glass rod, a scrap of fleece, powdered iron. The pouch has a quick-release flap for fast access during casting.",
  },
  {
    name: "Ink & Quill",
    cost: "8 sp",
    weight: 0,
    category: "tools",
    description:
      "A small corked glass bottle of deep black iron-gall ink and a trimmed goose feather quill with a carefully split nib. The ink bottle is squat and wide-bottomed to resist tipping, and the quill has been stripped of barbs near the writing end for a clean grip.",
  },
  {
    name: "Parchment (10 sheets)",
    cost: "2 gp",
    weight: 0,
    category: "tools",
    description:
      "Ten sheets of prepared animal skin parchment, scraped thin and smooth, each about eight by twelve inches. The surface is creamy white with a faint grain, stiff yet flexible enough to roll into a scroll case. A vital supply for wizards transcribing spells and cartographers mapping dungeons.",
  },
  {
    name: "Crowbar",
    cost: "2 sp",
    weight: 5,
    category: "tools",
    description:
      "A heavy iron pry bar about three feet long, flattened and slightly curved at one end for leverage, with a hooked claw at the other. The iron is dark and rough-forged, heavy and cold in the hand. Invaluable for forcing open stuck dungeon doors, prying up flagstones, and breaking open chests.",
  },
  {
    name: "Shovel",
    cost: "2 gp",
    weight: 8,
    category: "tools",
    description:
      "A broad-bladed iron shovel on a four-foot ash wood handle, with a flattened step on the blade's shoulder for pressing with a boot. The blade is slightly curved and worn shiny at the cutting edge from digging in rocky soil. Essential for burying treasure or unearthing it.",
  },
];

export const GEAR_COUNT = PHB_GEAR.length;

export function buildGearPrompt(gear: PHBGear): string {
  const style =
    "painted fantasy illustration, dramatic lighting against a dark background, rich oil painting texture, detailed materials, masterpiece quality";
  return `A ${gear.name.toLowerCase()} displayed on a wooden surface against a dark tavern background. ${gear.description} ${style}, AD&D fantasy roleplaying game equipment illustration, adventuring gear.`;
}
