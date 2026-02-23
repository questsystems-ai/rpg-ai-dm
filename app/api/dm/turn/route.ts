import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { searchChunks } from "@/lib/search";

const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;

// ─── Types ───
type TurnRequest = {
  campaignId: string;
  playerInput: string;
};

type GameState = {
  current_map_id: number | null;
  current_room_id: number | null;
  visited_rooms: { map_id: number; room_id: number; visited_at: string }[];
  party_hp: Record<string, number>;
  party_inventory: string[];
};

type MapData = {
  id: number;
  map_name: string;
  map_type: string;
  scale: string;
  rooms: { id: number; name: string; description: string; features: string[] }[];
  connections: { from: number; to: number; type: string; notes?: string }[];
  notes: string;
};

type Character = {
  id: string;
  name: string;
  class: string;
  race: string;
  level: number;
  hp_current: number;
  hp_max: number;
  ac: number;
  thac0: number;
  stats: Record<string, number>;
  inventory: string[];
  conditions: string[];
};

// ─── POST handler ───
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as TurnRequest;
    const { campaignId, playerInput } = body;

    if (!campaignId || !playerInput) {
      return NextResponse.json(
        { error: "campaignId and playerInput required" },
        { status: 400 }
      );
    }

    if (!ANTHROPIC_API_KEY) {
      return NextResponse.json(
        { error: "ANTHROPIC_API_KEY not configured" },
        { status: 500 }
      );
    }

    // ── 1. Load campaign state ──
    const { data: campaign, error: campErr } = await supabaseAdmin
      .from("campaigns")
      .select("*")
      .eq("id", campaignId)
      .single();

    if (campErr || !campaign) {
      return NextResponse.json(
        { error: "Campaign not found" },
        { status: 404 }
      );
    }

    const state: GameState = {
      current_map_id: campaign.current_map_id,
      current_room_id: campaign.current_room_id,
      visited_rooms: campaign.visited_rooms || [],
      party_hp: campaign.party_hp || {},
      party_inventory: campaign.party_inventory || [],
    };

    // ── 2. Load party characters ──
    // Try join table first, fall back to direct campaign_id for backwards compat
    let party: Character[] = [];

    const { data: joinedChars } = await supabaseAdmin
      .from("campaign_characters")
      .select("character_id, is_active")
      .eq("campaign_id", campaignId)
      .eq("is_active", true);

    if (joinedChars && joinedChars.length > 0) {
      const charIds = joinedChars.map((j) => j.character_id);
      const { data: characters } = await supabaseAdmin
        .from("characters")
        .select("*")
        .in("id", charIds);
      party = (characters || []) as Character[];
    } else {
      // Fallback: legacy direct campaign_id reference
      const { data: characters } = await supabaseAdmin
        .from("characters")
        .select("*")
        .eq("campaign_id", campaignId);
      party = (characters || []) as Character[];
    }

    // ── 3. Load current map (if in a dungeon) ──
    let currentMap: MapData | null = null;
    if (state.current_map_id) {
      const { data: mapRow } = await supabaseAdmin
        .from("maps")
        .select("*")
        .eq("id", state.current_map_id)
        .single();

      if (mapRow) {
        currentMap = mapRow as MapData;
      }
    }

    // ── 4. Get recent turn history (last 10 turns for context) ──
    const { data: recentTurns } = await supabaseAdmin
      .from("turns")
      .select("turn_number, player_input, dm_response")
      .eq("campaign_id", campaignId)
      .order("turn_number", { ascending: false })
      .limit(10);

    const turnHistory = (recentTurns || []).reverse();
    const turnNumber = turnHistory.length > 0
      ? turnHistory[turnHistory.length - 1].turn_number + 1
      : 1;

    // ── 5. Semantic search for relevant rules + adventure content ──
    // Build search query from player input + current context
    const searchQuery = buildSearchQuery(playerInput, currentMap, state);

    // Get adventure doc IDs
    const docIds: string[] = [];
    if (campaign.adventure_doc_id) docIds.push(campaign.adventure_doc_id);

    // Search adventure-specific chunks
    const adventureChunks = docIds.length > 0
      ? await searchChunks(searchQuery, { docIds, matchCount: 5, threshold: 0.15 })
      : [];

    // Search all rulebook chunks (PHB, DMG, MM)
    const ruleChunks = await searchChunks(searchQuery, { matchCount: 5, threshold: 0.15 });

    // Deduplicate and combine
    const seenIds = new Set<number>();
    const allChunks = [...adventureChunks, ...ruleChunks].filter((c) => {
      if (seenIds.has(c.id)) return false;
      seenIds.add(c.id);
      return true;
    }).slice(0, 10);

    // ── 6. Build the DM prompt ──
    const systemPrompt = buildSystemPrompt(party, currentMap, state, turnHistory);
    const userPrompt = buildUserPrompt(playerInput, allChunks);

    // ── 7. Call Claude ──
    const dmResponse = await callClaude(systemPrompt, userPrompt);

    // ── 8. Parse any state changes from the DM response ──
    const stateChanges = parseStateChanges(dmResponse, currentMap, state);

    // ── 9. Apply state changes ──
    await applyStateChanges(campaignId, state, stateChanges);

    // ── 10. Log the turn ──
    await supabaseAdmin.from("turns").insert({
      campaign_id: campaignId,
      turn_number: turnNumber,
      player_input: playerInput,
      dm_response: dmResponse.narrative,
      context_chunks: allChunks.map((c) => ({
        chunk_id: c.id,
        similarity: c.similarity,
        snippet: c.content.slice(0, 100),
      })),
      state_changes: stateChanges,
    });

    // ── 11. Return response ──
    // Check for cached monster images if combat
    let monsterImages: Record<string, string> = {};
    if (dmResponse.combat_initiated) {
      // Try to extract monster names from narrative
      const narrative = dmResponse.narrative || "";
      const monsterPatterns = [
        /(?:a|an|the|several|two|three|four|five)\s+([\w\s]+?)(?:\s+(?:attack|appear|emerge|charge|leap|lunge|stand|guard|block|rush|screech|hiss|growl))/gi,
      ];
      const monsterNames: string[] = [];
      for (const pattern of monsterPatterns) {
        let match;
        while ((match = pattern.exec(narrative)) !== null) {
          monsterNames.push(match[1].trim().toLowerCase());
        }
      }

      if (monsterNames.length > 0) {
        const { data: cachedMonsters } = await supabaseAdmin
          .from("image_cache")
          .select("reference_key, image_url")
          .eq("image_type", "monster")
          .in("reference_key", monsterNames)
          .not("image_url", "is", null);

        if (cachedMonsters) {
          for (const m of cachedMonsters) {
            monsterImages[m.reference_key] = m.image_url;
          }
        }
      }
    }

    return NextResponse.json({
      turnNumber,
      narrative: dmResponse.narrative,
      stateChanges,
      monsterImages,
      currentLocation: {
        mapId: stateChanges.moved_to?.map_id ?? state.current_map_id,
        roomId: stateChanges.moved_to?.room_id ?? state.current_room_id,
        mapName: currentMap?.map_name,
        roomName: currentMap?.rooms.find(
          (r) => r.id === (stateChanges.moved_to?.room_id ?? state.current_room_id)
        )?.name,
      },
      visitedRooms: state.visited_rooms,
    });
  } catch (err: any) {
    console.error("DM turn error:", err);
    return NextResponse.json(
      { error: err.message || "Internal error" },
      { status: 500 }
    );
  }
}

// ─── Helpers ───

function buildSearchQuery(
  playerInput: string,
  map: MapData | null,
  state: GameState
): string {
  const parts = [playerInput];

  // Add spatial context
  if (map && state.current_room_id) {
    const room = map.rooms.find((r) => r.id === state.current_room_id);
    if (room) {
      parts.push(`${map.map_name} room ${room.id} ${room.name}`);
    }
  }

  // If player mentions combat-related words, bias toward rules
  if (/attack|fight|cast|spell|hit|damage|save|roll/i.test(playerInput)) {
    parts.push("combat rules attack rolls THAC0 armor class");
  }

  return parts.join(" ").slice(0, 500);
}

function buildSystemPrompt(
  party: Character[],
  map: MapData | null,
  state: GameState,
  history: { player_input: string; dm_response: string }[]
): string {
  let prompt = `You are a Dungeon Master running an AD&D 2nd Edition campaign. You narrate in second person ("You enter the room...") with vivid, atmospheric prose. You follow AD&D 2e rules faithfully.

CRITICAL RULES:
- Use THAC0 combat system (roll d20, add modifiers, compare to THAC0 - target AC)
- Saving throws follow 2e categories (Paralyzation, Rod/Staff/Wand, Petrification, Breath Weapon, Spell)
- Movement in 10-foot increments in dungeons
- Track encumbrance, spell slots, hit points accurately
- Random encounters per module tables when appropriate
- Death at 0 HP (optional rule: -10 HP death, unconscious at 0)

RESPONSE FORMAT:
Your response must be a JSON object:
{
  "narrative": "Your vivid DM narration here...",
  "moved_to_room": null or room_id_number,
  "combat_initiated": false,
  "hp_changes": {},
  "items_gained": [],
  "items_lost": [],
  "xp_gained": 0
}

The "narrative" field is what the player sees. Keep it atmospheric but concise (2-4 paragraphs).
Only set "moved_to_room" if the party actually moves to a new room.
`;

  // Party info
  if (party.length > 0) {
    prompt += "\nTHE PARTY:\n";
    for (const c of party) {
      prompt += `- ${c.name}: Level ${c.level} ${c.race} ${c.class}, HP ${c.hp_current}/${c.hp_max}, AC ${c.ac}, THAC0 ${c.thac0}`;
      if (c.conditions.length) prompt += ` [${c.conditions.join(", ")}]`;
      prompt += "\n";
    }
  }

  // Current location
  if (map && state.current_room_id) {
    const room = map.rooms.find((r) => r.id === state.current_room_id);
    const exits = map.connections.filter(
      (c) => c.from === state.current_room_id || c.to === state.current_room_id
    );

    prompt += `\nCURRENT LOCATION: ${map.map_name}`;
    prompt += `\nRoom ${state.current_room_id}: ${room?.name || "Unknown"}`;
    if (room?.description) prompt += ` — ${room.description}`;
    if (room?.features?.length) prompt += `\nFeatures: ${room.features.join(", ")}`;

    prompt += `\nEXITS:\n`;
    for (const exit of exits) {
      const targetId = exit.from === state.current_room_id ? exit.to : exit.from;
      const targetRoom = map.rooms.find((r) => r.id === targetId);
      const visited = state.visited_rooms.some(
        (v) => v.map_id === state.current_map_id && v.room_id === targetId
      );
      prompt += `  ${exit.type} → Room ${targetId}`;
      if (visited && targetRoom) prompt += ` (${targetRoom.name})`;
      else prompt += ` (unexplored)`;
      prompt += "\n";
    }

    // Full map structure for DM reference
    prompt += `\nFULL MAP STRUCTURE (DM reference, do not reveal to players):\n`;
    prompt += `Rooms: ${map.rooms.map((r) => `${r.id}:${r.name}`).join(", ")}\n`;
    prompt += `Connections: ${map.connections.map((c) => `${c.from}→${c.to}(${c.type})`).join(", ")}\n`;
  }

  // Recent history
  if (history.length > 0) {
    prompt += "\nRECENT HISTORY:\n";
    for (const h of history.slice(-5)) {
      prompt += `Player: ${h.player_input}\nDM: ${h.dm_response.slice(0, 200)}...\n\n`;
    }
  }

  return prompt;
}

function buildUserPrompt(playerInput: string, chunks: any[]): string {
  let prompt = `PLAYER ACTION: ${playerInput}\n\n`;

  if (chunks.length > 0) {
    prompt += "REFERENCE MATERIAL (from rulebooks and adventure module):\n";
    for (const chunk of chunks) {
      prompt += `---\n[${chunk.section_title || "untitled"}] (p${chunk.page_start})\n${chunk.content.slice(0, 600)}\n`;
    }
    prompt += "---\n\n";
  }

  prompt += "Respond with the JSON object described in your instructions.";
  return prompt;
}

async function callClaude(
  systemPrompt: string,
  userPrompt: string
): Promise<{
  narrative: string;
  moved_to_room: number | null;
  combat_initiated: boolean;
  hp_changes: Record<string, number>;
  items_gained: string[];
  items_lost: string[];
  xp_gained: number;
}> {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": ANTHROPIC_API_KEY!,
      "content-type": "application/json",
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 2048,
      system: systemPrompt,
      messages: [{ role: "user", content: userPrompt }],
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Claude API error ${res.status}: ${text.slice(0, 300)}`);
  }

  const json = await res.json();
  const raw = json.content?.[0]?.text || "";

  // Parse JSON response
  const cleaned = raw.replace(/```json\s*/g, "").replace(/```/g, "").trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    // Try to extract JSON from chatty response
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        return JSON.parse(match[0]);
      } catch {}
    }

    // Fallback: treat the whole response as narrative
    return {
      narrative: raw,
      moved_to_room: null,
      combat_initiated: false,
      hp_changes: {},
      items_gained: [],
      items_lost: [],
      xp_gained: 0,
    };
  }
}

function parseStateChanges(
  dmResponse: any,
  map: MapData | null,
  state: GameState
): Record<string, any> {
  const changes: Record<string, any> = {};

  if (dmResponse.moved_to_room && map) {
    changes.moved_to = {
      map_id: state.current_map_id,
      room_id: dmResponse.moved_to_room,
    };
  }

  if (dmResponse.hp_changes && Object.keys(dmResponse.hp_changes).length > 0) {
    changes.hp_changes = dmResponse.hp_changes;
  }

  if (dmResponse.items_gained?.length) {
    changes.items_gained = dmResponse.items_gained;
  }

  if (dmResponse.items_lost?.length) {
    changes.items_lost = dmResponse.items_lost;
  }

  if (dmResponse.xp_gained) {
    changes.xp_gained = dmResponse.xp_gained;
  }

  if (dmResponse.combat_initiated) {
    changes.combat_initiated = true;
  }

  return changes;
}

async function applyStateChanges(
  campaignId: string,
  state: GameState,
  changes: Record<string, any>
) {
  const updates: Record<string, any> = {
    updated_at: new Date().toISOString(),
  };

  // Room movement
  if (changes.moved_to) {
    updates.current_room_id = changes.moved_to.room_id;
    updates.current_map_id = changes.moved_to.map_id;

    // Add to visited rooms
    const alreadyVisited = state.visited_rooms.some(
      (v) =>
        v.map_id === changes.moved_to.map_id &&
        v.room_id === changes.moved_to.room_id
    );
    if (!alreadyVisited) {
      updates.visited_rooms = [
        ...state.visited_rooms,
        {
          map_id: changes.moved_to.map_id,
          room_id: changes.moved_to.room_id,
          visited_at: new Date().toISOString(),
        },
      ];
    }
  }

  // Inventory changes
  if (changes.items_gained?.length || changes.items_lost?.length) {
    let inv = [...state.party_inventory];
    if (changes.items_gained) inv.push(...changes.items_gained);
    if (changes.items_lost) {
      for (const item of changes.items_lost) {
        const idx = inv.indexOf(item);
        if (idx >= 0) inv.splice(idx, 1);
      }
    }
    updates.party_inventory = inv;
  }

  await supabaseAdmin
    .from("campaigns")
    .update(updates)
    .eq("id", campaignId);

  // HP changes on characters
  if (changes.hp_changes) {
    for (const [charName, delta] of Object.entries(changes.hp_changes)) {
      const { data: chars } = await supabaseAdmin
        .from("characters")
        .select("id, hp_current, hp_max")
        .eq("campaign_id", campaignId)
        .ilike("name", `%${charName}%`)
        .limit(1);

      if (chars?.[0]) {
        const newHp = Math.max(
          0,
          Math.min(chars[0].hp_max, chars[0].hp_current + (delta as number))
        );
        await supabaseAdmin
          .from("characters")
          .update({ hp_current: newHp })
          .eq("id", chars[0].id);
      }
    }
  }
}
