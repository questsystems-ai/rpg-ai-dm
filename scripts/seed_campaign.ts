/**
 * Upload processed map data to Supabase and create a test campaign.
 *
 * Usage:
 *   npx tsx scripts/seed_campaign.ts
 *
 * Reads map JSON files from extracted_images/*_map_data/
 * Creates maps in Supabase, then creates a test campaign + party.
 */

import { resolve } from "path";
import { readFileSync, readdirSync, existsSync } from "fs";
import { config } from "dotenv";

config({ path: resolve(".env.local") });

import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { persistSession: false } }
);

async function main() {
  // ── 1. Find the FA1 document in Supabase ──
  console.log("Looking for FA1 document...");
  const { data: docs } = await supabase
    .from("documents")
    .select("id, title")
    .ilike("title", "%Halls%High%King%")
    .limit(1);

  let adventureDocId: string;

  if (docs && docs.length > 0) {
    adventureDocId = docs[0].id;
    console.log(`  Found: ${docs[0].title} (${adventureDocId})`);
  } else {
    console.log("  FA1 not found in documents table. Have you ingested it?");
    console.log("  Continuing without adventure doc link...");
    adventureDocId = "";
  }

  // ── 2. Upload map data ──
  const mapDataDir = resolve("extracted_images/FA1_Halls_of_the_High_King_2e_map_data");

  if (!existsSync(mapDataDir)) {
    console.error(`No map data at ${mapDataDir}. Run process_maps_v2.ts first.`);
    process.exit(1);
  }

  const mapFiles = readdirSync(mapDataDir)
    .filter((f) => f.endsWith("_v2.json"))
    .sort();

  console.log(`\nUploading maps from ${mapFiles.length} files...`);

  // Player-visible map types
  const playerVisibleTypes = new Set(["regional", "town", "ship_plan"]);

  let totalMaps = 0;

  for (const file of mapFiles) {
    const data = JSON.parse(readFileSync(resolve(mapDataDir, file), "utf-8"));
    const pageNumber = data.page;

    for (const map of data.maps || []) {
      const isPlayerVisible = playerVisibleTypes.has(map.type);

      const { error } = await supabase.from("maps").insert({
        doc_id: adventureDocId || null,
        page_number: pageNumber,
        map_name: map.name,
        map_type: map.type,
        scale: map.scale || null,
        player_visible: isPlayerVisible,
        rooms: map.rooms || [],
        connections: map.connections || [],
        symbols: map.symbols || [],
        notes: map.notes || null,
      });

      if (error) {
        console.error(`  Error inserting ${map.name}: ${error.message}`);
      } else {
        console.log(`  ✓ ${map.name} (${map.rooms?.length || 0} rooms, ${isPlayerVisible ? "player-visible" : "fog-of-war"})`);
        totalMaps++;
      }
    }
  }

  console.log(`\n  Uploaded ${totalMaps} maps total.`);

  // ── 3. Create test party + campaign ──
  console.log("\nCreating test party and campaign...");

  const { data: party, error: partyErr } = await supabase
    .from("parties")
    .insert({ name: "The Silver Swords" })
    .select()
    .single();

  if (partyErr) {
    console.error(`Party creation failed: ${partyErr.message}`);
    process.exit(1);
  }

  console.log(`  Party: ${party.name} (${party.id})`);

  // Find the House of the Black Hand map for starting location
  const { data: startMap } = await supabase
    .from("maps")
    .select("id")
    .ilike("map_name", "%House%Black%Hand%")
    .limit(1);

  const startMapId = startMap?.[0]?.id || null;

  const { data: campaign, error: campErr } = await supabase
    .from("campaigns")
    .insert({
      party_id: party.id,
      name: "Halls of the High King",
      adventure_doc_id: adventureDocId || null,
      current_map_id: startMapId,
      current_room_id: 1,
      visited_rooms: startMapId
        ? [{ map_id: startMapId, room_id: 1, visited_at: new Date().toISOString() }]
        : [],
      state: { chapter: 5, notes: "Party has entered the House of the Black Hand" },
    })
    .select()
    .single();

  if (campErr) {
    console.error(`Campaign creation failed: ${campErr.message}`);
    process.exit(1);
  }

  console.log(`  Campaign: ${campaign.name} (${campaign.id})`);

  // ── 4. Create test characters ──
  const testCharacters = [
    {
      campaign_id: campaign.id,
      name: "Thorin Ironforge",
      class: "Fighter",
      race: "Dwarf",
      level: 5,
      hp_current: 44,
      hp_max: 44,
      ac: 2,
      thac0: 16,
      stats: { str: 17, dex: 12, con: 16, int: 10, wis: 11, cha: 8 },
      inventory: ["battleaxe +1", "plate mail", "shield", "50gp", "rope 50ft", "torches x6"],
      spells: [],
      conditions: [],
      game_system: "ad&d-2e",
      alignment: "Lawful Good",
      backstory: "Thorin was born in the deep halls of Clan Ironforge beneath the Sunset Mountains. When a dragon raid collapsed the lower mines, killing his father and trapping dozens of miners, young Thorin led the rescue effort — digging for three days without rest. He swore an oath to defend the defenseless, and left the mountains to honor that vow with steel and courage. He speaks little of his past, but the clan sigil branded on his shield arm tells its own story.",
      appearance: "Stocky even for a dwarf, with copper-red braided beard reaching his belt. A ragged scar crosses his left cheek from brow to jawline. Wears battered but well-maintained plate armor with Clan Ironforge's anvil-and-mountain crest. Eyes are steel grey, constantly scanning for threats.",
      portrait_prompt: "half-body portrait of a stocky dwarf fighter, copper-red braided beard reaching his belt, ragged scar across left cheek from brow to jawline, battered but well-maintained plate armor with anvil-and-mountain clan crest on shield, steel grey eyes scanning for threats, holding a gleaming battleaxe, art by Larry Elmore, oil painting, classic fantasy illustration, dramatic torchlight in stone dungeon, masterpiece, best quality, highly detailed",
      weapon_details: [{ name: "Battleaxe +1", type: "melee", damage: "1d8+1", speed: 7 }],
      proficiencies: ["Battleaxe", "Warhammer", "Crossbow", "Armorer", "Mining", "Endurance"],
    },
    {
      campaign_id: campaign.id,
      name: "Elara Moonwhisper",
      class: "Mage",
      race: "Elf",
      level: 5,
      hp_current: 18,
      hp_max: 18,
      ac: 7,
      thac0: 19,
      stats: { str: 9, dex: 16, con: 12, int: 18, wis: 13, cha: 14 },
      inventory: ["quarterstaff", "spellbook", "component pouch", "30gp", "dagger"],
      spells: ["magic missile", "sleep", "fireball", "detect magic", "shield", "mirror image", "knock"],
      conditions: [],
      game_system: "ad&d-2e",
      alignment: "Chaotic Good",
      backstory: "Elara grew up in the elven court of Evermeet, where she was apprenticed to the High Mage Aelindra. But Elara's curiosity was insatiable — she broke into the Forbidden Archive to study the Nether Scrolls and was exiled for it. Now she wanders the Realms seeking lost magical knowledge, driven by equal parts guilt and wonder. She keeps a journal of every spell she encounters, annotated with her own theories. She joined the Silver Swords after they saved her from a bandit ambush on the Trade Way.",
      appearance: "Tall and slender with silver-white hair worn long and loose. Violet eyes that glow faintly when she casts. Wears deep blue robes embroidered with silver star patterns. Carries a gnarled oak quarterstaff topped with a pale blue crystal. Has ink-stained fingers from constant writing.",
      portrait_prompt: "half-body portrait of an elegant elf mage woman, silver-white long flowing hair, glowing violet eyes, deep blue robes embroidered with silver star patterns, gnarled oak quarterstaff topped with pale blue crystal, ink-stained fingers, arcane energy swirling around hands, art by Clyde Caldwell, oil painting, classic fantasy illustration, mysterious forest background with dappled moonlight, masterpiece, best quality, highly detailed",
      weapon_details: [{ name: "Quarterstaff", type: "melee", damage: "1d6", speed: 4 }, { name: "Dagger", type: "melee/thrown", damage: "1d4", speed: 2 }],
      proficiencies: ["Dagger", "Quarterstaff", "Spellcraft", "Ancient History", "Reading/Writing", "Herbalism"],
    },
    {
      campaign_id: campaign.id,
      name: "Brother Aldric",
      class: "Cleric",
      race: "Human",
      level: 5,
      hp_current: 35,
      hp_max: 35,
      ac: 4,
      thac0: 18,
      stats: { str: 14, dex: 10, con: 14, int: 12, wis: 17, cha: 13 },
      inventory: ["mace +1", "chain mail", "shield", "holy symbol", "40gp", "healing herbs"],
      spells: ["cure light wounds x3", "bless", "hold person", "spiritual hammer", "silence 15ft"],
      conditions: [],
      game_system: "ad&d-2e",
      alignment: "Neutral Good",
      deity: "Lathander",
      backstory: "Aldric was a soldier before he was a priest. He served in the militia of Daggerford, and watched his entire company die in an undead ambush during the Dragonspear War. The sole survivor, he was found by a wandering priest of Lathander who healed his wounds and his spirit. Aldric took holy orders and now serves the Morninglord with the same discipline he once gave to the sword. He fights undead with particular ferocity, and always says a prayer for fallen enemies — even monstrous ones.",
      appearance: "Broad-shouldered human with close-cropped brown hair going grey at the temples. Clean-shaven with a strong jaw and kind brown eyes that harden in combat. Wears polished chain mail under a rose-gold tabard bearing Lathander's sunrise symbol. A faded militia tattoo is visible on his right forearm.",
      portrait_prompt: "holding a heavy round-headed flanged mace, mace has a short thick handle and a round metal crushing head with flanges, half-body portrait of a broad-shouldered human cleric, close-cropped brown hair going grey at temples, kind brown eyes that harden in combat, polished chain mail armor under rose-gold tabard bearing Lathander sunrise holy symbol, warm golden divine light radiating from holy symbol, art by Larry Elmore, oil painting, classic fantasy illustration, temple interior with stained glass, masterpiece, best quality, highly detailed",
      weapon_details: [{ name: "Mace +1", type: "melee", damage: "1d6+2", speed: 7 }],
      proficiencies: ["Mace", "Warhammer", "Sling", "Healing", "Religion", "Herbalism"],
    },
    {
      campaign_id: campaign.id,
      name: "Pip Shadowstep",
      class: "Thief",
      race: "Halfling",
      level: 5,
      hp_current: 25,
      hp_max: 25,
      ac: 5,
      thac0: 18,
      stats: { str: 11, dex: 18, con: 13, int: 14, wis: 10, cha: 12 },
      inventory: ["short sword +1", "leather armor", "thieves tools", "60gp", "grappling hook", "caltrops"],
      spells: [],
      conditions: [],
      game_system: "ad&d-2e",
      alignment: "Chaotic Neutral",
      backstory: "Pip grew up on the streets of Waterdeep's Dock Ward, orphaned as an infant and raised by a gang of halfling pickpockets called the Quick Fingers. He learned to survive by wit and nimble hands. When the gang's leader sold them out to the City Watch, Pip was the only one who escaped — over the rooftops of Castle Ward at midnight. He's been running ever since, never staying in one city long enough to get comfortable. He joined the Silver Swords because, for the first time, he found people worth trusting. He'll never admit it, but he'd die for any of them.",
      appearance: "Small even for a halfling, with unruly dark curly hair and mischievous green eyes. Perpetual half-grin. Wears dark brown leather armor that's been carefully oiled for silence. Has a collection of small pouches and hidden pockets sewn into every garment. Moves with an almost unsettling quiet — you often don't notice him until he speaks.",
      portrait_prompt: "half-body portrait of a small halfling thief, unruly dark curly hair, mischievous green eyes, perpetual half-grin smirk, dark brown oiled leather armor with multiple hidden pouches, holding lockpicks in one hand and gleaming short sword in the other, lurking in shadows of a medieval alley, art by Brom, oil painting, classic fantasy illustration, dramatic chiaroscuro lighting, masterpiece, best quality, highly detailed",
      weapon_details: [{ name: "Short Sword +1", type: "melee", damage: "1d6+1", speed: 3 }],
      proficiencies: ["Short Sword", "Sling", "Dagger", "Tumbling", "Disguise", "Rope Use"],
      notes: "Pick Pockets 55%, Open Locks 62%, Find/Remove Traps 55%, Move Silently 60%, Hide in Shadows 55%, Detect Noise 35%, Climb Walls 85%, Read Languages 20%",
    },
  ];

  for (const char of testCharacters) {
    const { data: created, error } = await supabase
      .from("characters")
      .insert(char)
      .select()
      .single();

    if (error) {
      console.error(`  Error creating ${char.name}: ${error.message}`);
    } else {
      console.log(`  ✓ ${char.name} (Lvl ${char.level} ${char.race} ${char.class})`);

      // Add to campaign_characters join table
      await supabase.from("campaign_characters").upsert({
        campaign_id: campaign.id,
        character_id: created.id,
        is_active: true,
      }, { onConflict: "campaign_id,character_id" });

      // Seed the image_cache with portrait prompts
      if (char.portrait_prompt) {
        await supabase.from("image_cache").upsert({
          image_type: "character_portrait",
          reference_key: created.id,
          game_system: char.game_system,
          prompt: char.portrait_prompt,
        }, { onConflict: "image_type,reference_key,game_system" });
      }
    }
  }

  // ── Summary ──
  console.log("\n━━━ Ready to play! ━━━");
  console.log(`Campaign ID: ${campaign.id}`);
  console.log(`Starting location: House of the Black Hand, Room 1 (Entry Hall)`);
  console.log(`\nTest with:`);
  console.log(`  curl -X POST http://localhost:3000/api/dm/turn \\`);
  console.log(`    -H "Content-Type: application/json" \\`);
  console.log(`    -d '{"campaignId": "${campaign.id}", "playerInput": "I look around the entry hall"}'`);
  console.log();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
