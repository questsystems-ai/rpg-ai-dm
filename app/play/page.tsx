"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";

// ─── Types ───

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
  conditions: string[];
  inventory: string[];
  spells: string[];
  notes?: string;
  portrait_url?: string | null;
  appearance?: string | null;
};

type MapRoom = {
  id: number;
  name: string;
  description: string;
  features: string[];
};

type MapConnection = {
  from: number;
  to: number;
  type: string;
  notes?: string;
};

type MapData = {
  id: number;
  map_name: string;
  map_type: string;
  rooms: MapRoom[];
  connections: MapConnection[];
  player_visible: boolean;
};

type Turn = {
  turn_number: number;
  player_input: string;
  dm_response: string;
  state_changes: Record<string, any>;
  created_at: string;
};

type Campaign = {
  id: string;
  name: string;
  current_map_id: number | null;
  current_room_id: number | null;
  visited_rooms: { map_id: number; room_id: number; visited_at: string }[];
  party_inventory: string[];
  state: Record<string, any>;
};

type GameData = {
  campaign: Campaign;
  characters: Character[];
  currentMap: MapData | null;
  turns: Turn[];
  allMaps: MapData[];
};

// ─── Campaign Selector ───

function CampaignSelect({ onSelect }: { onSelect: (id: string) => void }) {
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/campaigns")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setCampaigns(data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="campaign-select">
      <div className="campaign-select-inner">
        <div className="title-block">
          <h1>RPG Auto‑DM</h1>
          <p className="subtitle">Select a campaign to begin your adventure</p>
        </div>

        {loading && <p className="muted">Loading campaigns…</p>}

        {!loading && campaigns.length === 0 && (
          <div className="empty-state">
            <p>No campaigns found.</p>
            <p className="muted">
              Run <code>npx tsx scripts/seed_campaign.ts</code> to create a test
              campaign, or ingest your adventure modules first.
            </p>
          </div>
        )}

        <div className="campaign-grid">
          {campaigns.map((c) => (
            <button
              key={c.id}
              className="campaign-card"
              onClick={() => onSelect(c.id)}
            >
              <div className="card-name">{c.name}</div>
              <div className="card-meta">
                {c.characters?.length ?? 0} characters ·{" "}
                {c.current_map_name ?? "No map loaded"}
              </div>
              {c.characters && c.characters.length > 0 && (
                <div className="card-party">
                  {c.characters.map((ch: any) => (
                    <span key={ch.id} className="char-badge">
                      {ch.name.split(" ")[0]}
                      <span className="badge-class">{ch.class[0]}{ch.level}</span>
                    </span>
                  ))}
                </div>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Automap Component ───

function DungeonAutomap({
  map,
  currentRoomId,
  visitedRooms,
}: {
  map: MapData;
  currentRoomId: number | null;
  visitedRooms: { map_id: number; room_id: number }[];
}) {
  const visitedSet = new Set(
    visitedRooms
      .filter((v) => v.map_id === map.id)
      .map((v) => v.room_id)
  );

  // Layout rooms in a force-directed-ish grid
  const positions = computeRoomPositions(map.rooms, map.connections);

  const PAD = 40;
  const minX = Math.min(...positions.map((p) => p.x)) - PAD;
  const minY = Math.min(...positions.map((p) => p.y)) - PAD;
  const maxX = Math.max(...positions.map((p) => p.x)) + PAD;
  const maxY = Math.max(...positions.map((p) => p.y)) + PAD;

  return (
    <div className="automap-wrap">
      <div className="automap-title">{map.map_name}</div>
      <svg
        viewBox={`${minX} ${minY} ${maxX - minX} ${maxY - minY}`}
        className="automap-svg"
      >
        {/* Connections */}
        {map.connections.map((conn, i) => {
          const fromPos = positions.find((p) => p.id === conn.from);
          const toPos = positions.find((p) => p.id === conn.to);
          if (!fromPos || !toPos) return null;
          const fromVisible = visitedSet.has(conn.from);
          const toVisible = visitedSet.has(conn.to);
          if (!fromVisible && !toVisible) return null;

          const isDoor = conn.type?.includes("door");
          const isSecret = conn.type?.includes("secret");
          const isLocked = conn.type?.includes("locked");

          return (
            <g key={`conn-${i}`}>
              <line
                x1={fromPos.x}
                y1={fromPos.y}
                x2={toPos.x}
                y2={toPos.y}
                stroke={
                  isSecret
                    ? "#584430"
                    : isLocked
                    ? "#c93c37"
                    : isDoor
                    ? "#987654"
                    : "#3a4a5a"
                }
                strokeWidth={isDoor ? 2.5 : 1.5}
                strokeDasharray={isSecret ? "4 3" : "none"}
                opacity={0.7}
              />
              {isDoor && (
                <rect
                  x={(fromPos.x + toPos.x) / 2 - 3}
                  y={(fromPos.y + toPos.y) / 2 - 3}
                  width={6}
                  height={6}
                  fill={isLocked ? "#c93c37" : "#987654"}
                  rx={1}
                />
              )}
            </g>
          );
        })}

        {/* Rooms */}
        {map.rooms.map((room) => {
          const pos = positions.find((p) => p.id === room.id);
          if (!pos) return null;
          const visited = visitedSet.has(room.id);
          const isCurrent = room.id === currentRoomId;

          if (!visited && !isCurrent) {
            // Check if adjacent to a visited room
            const adjacentToVisited = map.connections.some(
              (c) =>
                (c.from === room.id && visitedSet.has(c.to)) ||
                (c.to === room.id && visitedSet.has(c.from))
            );
            if (!adjacentToVisited) return null;

            // Show as mystery
            return (
              <g key={`room-${room.id}`}>
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={12}
                  fill="none"
                  stroke="#2a3a4a"
                  strokeWidth={1}
                  strokeDasharray="3 2"
                />
                <text
                  x={pos.x}
                  y={pos.y + 1}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill="#3a4a5a"
                  fontSize={8}
                >
                  ?
                </text>
              </g>
            );
          }

          return (
            <g key={`room-${room.id}`}>
              {isCurrent && (
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={18}
                  fill="none"
                  stroke="#d4a837"
                  strokeWidth={2}
                  opacity={0.6}
                >
                  <animate
                    attributeName="r"
                    values="16;20;16"
                    dur="2s"
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="opacity"
                    values="0.6;0.3;0.6"
                    dur="2s"
                    repeatCount="indefinite"
                  />
                </circle>
              )}
              <circle
                cx={pos.x}
                cy={pos.y}
                r={14}
                fill={isCurrent ? "#1a2a1a" : "#111922"}
                stroke={isCurrent ? "#d4a837" : "#4a5a6a"}
                strokeWidth={isCurrent ? 2 : 1.2}
              />
              <text
                x={pos.x}
                y={pos.y + 1}
                textAnchor="middle"
                dominantBaseline="middle"
                fill={isCurrent ? "#d4a837" : "#8b949e"}
                fontSize={8}
                fontWeight={isCurrent ? "bold" : "normal"}
              >
                {room.id}
              </text>
              <text
                x={pos.x}
                y={pos.y + 24}
                textAnchor="middle"
                fill={isCurrent ? "#d4a837" : "#6a7a8a"}
                fontSize={6}
                opacity={0.9}
              >
                {room.name.length > 14
                  ? room.name.slice(0, 12) + "…"
                  : room.name}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function computeRoomPositions(
  rooms: MapRoom[],
  connections: MapConnection[]
): { id: number; x: number; y: number }[] {
  // Simple BFS layout from room 1
  const adj = new Map<number, number[]>();
  for (const room of rooms) adj.set(room.id, []);
  for (const conn of connections) {
    adj.get(conn.from)?.push(conn.to);
    adj.get(conn.to)?.push(conn.from);
  }

  const positions: { id: number; x: number; y: number }[] = [];
  const placed = new Set<number>();
  const SPACING = 60;

  // Start from room 1 (or lowest ID)
  const startId = rooms.length > 0 ? Math.min(...rooms.map((r) => r.id)) : 1;
  const queue: { id: number; x: number; y: number; angle: number }[] = [
    { id: startId, x: 0, y: 0, angle: 0 },
  ];

  while (queue.length > 0) {
    const current = queue.shift()!;
    if (placed.has(current.id)) continue;
    placed.add(current.id);
    positions.push({ id: current.id, x: current.x, y: current.y });

    const neighbors = (adj.get(current.id) || []).filter((n) => !placed.has(n));
    const angleStep = neighbors.length > 0 ? (2 * Math.PI) / Math.max(neighbors.length, 3) : 0;

    neighbors.forEach((nId, i) => {
      const angle = current.angle + angleStep * i - Math.PI / 4;
      // Slight randomness to avoid overlap
      const jitter = (nId * 7) % 11 - 5;
      queue.push({
        id: nId,
        x: current.x + Math.cos(angle) * SPACING + jitter,
        y: current.y + Math.sin(angle) * SPACING + jitter,
        angle,
      });
    });
  }

  // Place any disconnected rooms
  for (const room of rooms) {
    if (!placed.has(room.id)) {
      positions.push({
        id: room.id,
        x: (room.id % 5) * SPACING,
        y: Math.floor(room.id / 5) * SPACING + 200,
      });
    }
  }

  return positions;
}

// ─── Party Panel ───

function PartyPanel({ characters }: { characters: Character[] }) {
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <div className="party-panel">
      <div className="panel-header">The Party</div>
      {characters.map((char) => {
        const hpPct = char.hp_max > 0 ? (char.hp_current / char.hp_max) * 100 : 0;
        const hpColor =
          hpPct > 60 ? "#3fb950" : hpPct > 30 ? "#d29922" : "#f85149";
        const isExpanded = expanded === char.id;
        const classIcon = getClassIcon(char.class);

        return (
          <div
            key={char.id}
            className={`char-row ${isExpanded ? "expanded" : ""}`}
            onClick={() => setExpanded(isExpanded ? null : char.id)}
          >
            <div className="char-header">
              <div className="char-avatar">
                {char.portrait_url ? (
                  <img src={char.portrait_url} alt={char.name} className="char-avatar-img" />
                ) : (
                  <div className="char-avatar-icon">{classIcon}</div>
                )}
              </div>
              <div className="char-info">
                <div className="char-name">{char.name}</div>
                <div className="char-meta">
                  Lvl {char.level} {char.race} {char.class}
                </div>
              </div>
              <div className="char-hp-col">
                <div className="hp-text">{char.hp_current}/{char.hp_max}</div>
                <div className="hp-bar">
                  <div
                    className="hp-fill"
                    style={{ width: `${hpPct}%`, background: hpColor }}
                  />
                </div>
              </div>
            </div>
            {isExpanded && (
              <div className="char-details">
                {char.portrait_url && (
                  <div className="char-portrait-expanded">
                    <img src={char.portrait_url} alt={char.name} className="char-portrait-img" />
                  </div>
                )}
                <div className="stat-row">
                  <span>AC {char.ac}</span>
                  <span>THAC0 {char.thac0}</span>
                </div>
                {char.conditions.length > 0 && (
                  <div className="conditions">
                    {char.conditions.map((c, i) => (
                      <span key={i} className="condition-tag">{c}</span>
                    ))}
                  </div>
                )}
                {char.spells.length > 0 && (
                  <div className="spell-list">
                    <span className="detail-label">Spells:</span>{" "}
                    {char.spells.join(", ")}
                  </div>
                )}
                {char.notes && (
                  <div className="char-notes">{char.notes}</div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function getClassIcon(cls: string): string {
  switch (cls.toLowerCase()) {
    case "fighter": return "⚔";
    case "mage": case "wizard": return "🔮";
    case "cleric": case "priest": return "✝";
    case "thief": case "rogue": return "🗡";
    case "ranger": return "🏹";
    case "paladin": return "🛡";
    case "bard": return "🎵";
    case "druid": return "🌿";
    default: return "👤";
  }
}

// ─── Chat Messages ───

function ChatMessage({
  turn,
  isLatest,
}: {
  turn: Turn;
  isLatest: boolean;
}) {
  const [sceneImg, setSceneImg] = useState<string | null>(null);
  const [sceneLoading, setSceneLoading] = useState(false);

  // Detect if this is a significant narrative moment worth illustrating
  const isCombat = turn.state_changes?.combat_initiated;
  const isMovement = turn.state_changes?.moved_to;
  const hasAction = /attack|cast|fight|battle|open|discover|enter|trap|monster|creature|dragon|undead/i.test(
    turn.dm_response
  );
  const showSceneBtn = isLatest && (isCombat || isMovement || hasAction);

  async function generateScene() {
    setSceneLoading(true);
    try {
      const enemies: string[] = [];
      // Try to extract enemy names from the narrative
      const monsterMatch = turn.dm_response.match(
        /(?:a|an|the|several|two|three)\s+([\w\s]+?)(?:\s+(?:attack|appear|emerge|charge|leap|lunge|stand|guard|block))/gi
      );
      if (monsterMatch) {
        enemies.push(...monsterMatch.map((m) => m.replace(/^(?:a|an|the|several|two|three)\s+/i, "").replace(/\s+(?:attack|appear|emerge|charge|leap|lunge|stand|guard|block).*$/i, "")));
      }

      const res = await fetch("/api/generate-image/scene", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          narrative: turn.dm_response.slice(0, 500),
          enemies,
          action: isCombat ? "combat" : isMovement ? "exploration" : "exploration",
        }),
      });
      const data = await res.json();
      if (data.image_url) {
        setSceneImg(data.image_url);
      }
    } catch {}
    setSceneLoading(false);
  }

  return (
    <div className={`turn-block ${isLatest ? "latest" : ""}`}>
      <div className="player-msg">
        <span className="msg-label">You</span>
        <span className="msg-text">{turn.player_input}</span>
      </div>
      <div className="dm-msg">
        <span className="msg-label">DM</span>
        <div className="dm-text">{turn.dm_response}</div>
        {sceneImg && (
          <div className="scene-image-wrap">
            <img src={sceneImg} alt="Scene" className="scene-image" />
          </div>
        )}
        {turn.state_changes && Object.keys(turn.state_changes).length > 0 && (
          <div className="state-changes">
            {turn.state_changes.moved_to && (
              <span className="change-tag move">
                → Room {turn.state_changes.moved_to.room_id}
              </span>
            )}
            {turn.state_changes.combat_initiated && (
              <span className="change-tag combat">⚔ Combat!</span>
            )}
            {turn.state_changes.items_gained?.map((item: string, i: number) => (
              <span key={`gain-${i}`} className="change-tag item-gain">+ {item}</span>
            ))}
            {turn.state_changes.items_lost?.map((item: string, i: number) => (
              <span key={`lose-${i}`} className="change-tag item-lose">- {item}</span>
            ))}
            {turn.state_changes.xp_gained > 0 && (
              <span className="change-tag xp">+{turn.state_changes.xp_gained} XP</span>
            )}
            {showSceneBtn && !sceneImg && (
              <button
                className="change-tag scene-btn"
                onClick={(e) => { e.stopPropagation(); generateScene(); }}
                disabled={sceneLoading}
              >
                {sceneLoading ? "Painting…" : "🎨 Illustrate"}
              </button>
            )}
          </div>
        )}
        {showSceneBtn && !sceneImg && (!turn.state_changes || Object.keys(turn.state_changes).length === 0) && (
          <div className="state-changes">
            <button
              className="change-tag scene-btn"
              onClick={(e) => { e.stopPropagation(); generateScene(); }}
              disabled={sceneLoading}
            >
              {sceneLoading ? "Painting…" : "🎨 Illustrate this scene"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Main Play Page ───

export default function PlayPage() {
  const [campaignId, setCampaignId] = useState<string | null>(null);
  const [gameData, setGameData] = useState<GameData | null>(null);
  const [loading, setLoading] = useState(false);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sidePanel, setSidePanel] = useState<"map" | "party">("map");
  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Load campaign data
  const loadCampaign = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/campaigns/${id}`);
      if (!res.ok) throw new Error("Failed to load campaign");
      const data = await res.json();
      setGameData(data);
      setCampaignId(id);
    } catch (e: any) {
      setError(e.message);
    }
    setLoading(false);
  }, []);

  // Scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [gameData?.turns]);

  // Focus input
  useEffect(() => {
    if (gameData && !sending) {
      inputRef.current?.focus();
    }
  }, [gameData, sending]);

  // Send a turn
  async function sendTurn() {
    if (!campaignId || !input.trim() || sending) return;
    setSending(true);
    setError(null);

    try {
      const res = await fetch("/api/dm/turn", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          campaignId,
          playerInput: input.trim(),
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || `HTTP ${res.status}`);
      }

      const turnResult = await res.json();
      setInput("");

      // Reload full state to get updated characters, map position, etc.
      await loadCampaign(campaignId);
    } catch (e: any) {
      setError(e.message);
    }
    setSending(false);
  }

  function handleKey(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendTurn();
    }
  }

  // ── Campaign selector ──
  if (!campaignId) {
    return (
      <>
        <style>{globalStyles}</style>
        <CampaignSelect onSelect={(id) => loadCampaign(id)} />
      </>
    );
  }

  // ── Loading ──
  if (loading && !gameData) {
    return (
      <>
        <style>{globalStyles}</style>
        <div className="loading-screen">
          <div className="loading-text">Preparing your adventure…</div>
        </div>
      </>
    );
  }

  if (!gameData) {
    return (
      <>
        <style>{globalStyles}</style>
        <div className="loading-screen">
          <div className="error-text">{error || "Failed to load campaign"}</div>
          <button onClick={() => setCampaignId(null)} className="btn-back">
            ← Back to campaigns
          </button>
        </div>
      </>
    );
  }

  const { campaign, characters, currentMap, turns } = gameData;
  const currentRoom = currentMap?.rooms.find(
    (r) => r.id === campaign.current_room_id
  );

  return (
    <>
      <style>{globalStyles}</style>

      <div className="game-layout">
        {/* ── Left: Chat area ── */}
        <div className="chat-panel">
          {/* Campaign header */}
          <div className="game-header">
            <button
              onClick={() => { setCampaignId(null); setGameData(null); }}
              className="btn-back-small"
              title="Back to campaigns"
            >
              ←
            </button>
            <div className="header-info">
              <div className="header-title">{campaign.name}</div>
              {currentRoom && currentMap && (
                <div className="header-location">
                  {currentMap.map_name} — Room {currentRoom.id}: {currentRoom.name}
                </div>
              )}
            </div>
            <div className="header-actions">
              <button
                className={`tab-btn ${sidePanel === "map" ? "active" : ""}`}
                onClick={() => setSidePanel("map")}
              >
                Map
              </button>
              <button
                className={`tab-btn ${sidePanel === "party" ? "active" : ""}`}
                onClick={() => setSidePanel("party")}
              >
                Party
              </button>
            </div>
          </div>

          {/* Message history */}
          <div className="chat-messages">
            {turns.length === 0 && (
              <div className="dm-intro">
                <div className="dm-intro-icon">📜</div>
                <p>Your adventure awaits. What would you like to do?</p>
                {currentRoom && (
                  <p className="intro-hint">
                    You are in <strong>{currentRoom.name}</strong>.
                    {currentRoom.description && ` ${currentRoom.description}`}
                  </p>
                )}
              </div>
            )}

            {turns.map((turn, i) => (
              <ChatMessage
                key={turn.turn_number}
                turn={turn}
                isLatest={i === turns.length - 1}
              />
            ))}

            {sending && (
              <div className="dm-thinking">
                <div className="thinking-dots">
                  <span>.</span><span>.</span><span>.</span>
                </div>
                <span className="thinking-text">The DM considers your action…</span>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* Input */}
          <div className="input-area">
            {error && <div className="input-error">{error}</div>}
            <div className="input-row">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKey}
                placeholder="What do you do?"
                disabled={sending}
                className="chat-input"
                autoFocus
              />
              <button
                onClick={sendTurn}
                disabled={!input.trim() || sending}
                className="send-btn"
              >
                {sending ? "…" : "⏎"}
              </button>
            </div>
            <div className="input-hints">
              <span>Try: "I look around the room"</span>
              <span>·</span>
              <span>"I search for traps"</span>
              <span>·</span>
              <span>"We go through the north door"</span>
            </div>
          </div>
        </div>

        {/* ── Right: Side panel (map or party) ── */}
        <div className="side-panel">
          {sidePanel === "map" && currentMap ? (
            <DungeonAutomap
              map={currentMap}
              currentRoomId={campaign.current_room_id}
              visitedRooms={campaign.visited_rooms || []}
            />
          ) : sidePanel === "map" && !currentMap ? (
            <div className="no-map">
              <p className="muted">No map loaded for current location.</p>
            </div>
          ) : (
            <PartyPanel characters={characters} />
          )}

          {/* Inventory summary */}
          {campaign.party_inventory && campaign.party_inventory.length > 0 && (
            <div className="inventory-panel">
              <div className="panel-header">Party Inventory</div>
              <div className="inventory-list">
                {campaign.party_inventory.map((item, i) => (
                  <span key={i} className="inv-item">{item}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

// ─── Styles ───

const globalStyles = `
  /* ── Layout ── */
  .game-layout {
    display: grid;
    grid-template-columns: 1fr 320px;
    height: calc(100vh - 49px);
    overflow: hidden;
  }

  @media (max-width: 840px) {
    .game-layout {
      grid-template-columns: 1fr;
    }
    .side-panel {
      display: none;
    }
  }

  /* ── Campaign Select ── */
  .campaign-select {
    min-height: calc(100vh - 49px);
    display: grid;
    place-items: center;
    padding: 24px;
  }

  .campaign-select-inner {
    width: min(700px, 100%);
  }

  .title-block h1 {
    font-family: 'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif;
    font-size: 2.2rem;
    margin: 0 0 6px;
    color: #d4a837;
    letter-spacing: 0.02em;
  }

  .subtitle {
    opacity: 0.6;
    margin: 0 0 28px;
    font-size: 15px;
  }

  .campaign-grid {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .campaign-card {
    text-align: left;
    padding: 18px 20px;
    background: rgba(17, 25, 34, 0.8);
    border: 1px solid #1c2333;
    border-radius: 12px;
    cursor: pointer;
    transition: border-color 0.2s, background 0.2s;
    color: inherit;
    font: inherit;
    width: 100%;
  }

  .campaign-card:hover {
    border-color: #d4a837;
    background: rgba(212, 168, 55, 0.05);
  }

  .card-name {
    font-family: 'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif;
    font-size: 1.15rem;
    font-weight: 600;
    color: #e6edf3;
    margin-bottom: 4px;
  }

  .card-meta {
    font-size: 13px;
    opacity: 0.55;
  }

  .card-party {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    margin-top: 10px;
  }

  .char-badge {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 12px;
    padding: 3px 8px;
    background: rgba(212, 168, 55, 0.08);
    border: 1px solid rgba(212, 168, 55, 0.2);
    border-radius: 6px;
    color: #c8b880;
  }

  .badge-class {
    font-size: 10px;
    opacity: 0.6;
  }

  /* ── Game Header ── */
  .game-header {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 16px;
    border-bottom: 1px solid #1c2333;
    background: rgba(13, 17, 23, 0.9);
    backdrop-filter: blur(8px);
    flex-shrink: 0;
  }

  .btn-back-small {
    background: none;
    border: 1px solid #2a3444;
    border-radius: 8px;
    color: #8b949e;
    padding: 4px 10px;
    cursor: pointer;
    font-size: 14px;
    transition: border-color 0.2s;
  }

  .btn-back-small:hover {
    border-color: #d4a837;
    color: #d4a837;
  }

  .header-info {
    flex: 1;
    min-width: 0;
  }

  .header-title {
    font-family: 'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif;
    font-size: 1rem;
    font-weight: 600;
    color: #d4a837;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .header-location {
    font-size: 12px;
    opacity: 0.55;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .header-actions {
    display: flex;
    gap: 4px;
  }

  .tab-btn {
    background: none;
    border: 1px solid transparent;
    color: #6a7a8a;
    padding: 4px 12px;
    border-radius: 6px;
    cursor: pointer;
    font-size: 12px;
    font-weight: 600;
    transition: all 0.2s;
  }

  .tab-btn.active {
    color: #d4a837;
    border-color: rgba(212, 168, 55, 0.3);
    background: rgba(212, 168, 55, 0.06);
  }

  .tab-btn:hover {
    color: #c8b880;
  }

  /* ── Chat Panel ── */
  .chat-panel {
    display: flex;
    flex-direction: column;
    height: 100%;
    overflow: hidden;
    border-right: 1px solid #1c2333;
  }

  .chat-messages {
    flex: 1;
    overflow-y: auto;
    padding: 16px;
    scroll-behavior: smooth;
  }

  .chat-messages::-webkit-scrollbar {
    width: 6px;
  }

  .chat-messages::-webkit-scrollbar-track {
    background: transparent;
  }

  .chat-messages::-webkit-scrollbar-thumb {
    background: #2a3444;
    border-radius: 3px;
  }

  /* ── Messages ── */
  .turn-block {
    margin-bottom: 20px;
  }

  .turn-block.latest .dm-msg {
    animation: fadeIn 0.4s ease;
  }

  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(8px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .player-msg {
    display: flex;
    gap: 8px;
    align-items: flex-start;
    margin-bottom: 8px;
  }

  .msg-label {
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    padding: 2px 6px;
    border-radius: 4px;
    flex-shrink: 0;
    margin-top: 1px;
  }

  .player-msg .msg-label {
    background: rgba(47, 129, 247, 0.15);
    color: #58a6ff;
  }

  .dm-msg .msg-label {
    background: rgba(212, 168, 55, 0.12);
    color: #d4a837;
  }

  .msg-text {
    font-size: 14px;
    color: #b0bac5;
  }

  .dm-msg {
    padding: 12px 14px;
    background: rgba(17, 25, 34, 0.6);
    border: 1px solid #1c2333;
    border-radius: 10px;
    border-top-left-radius: 2px;
  }

  .dm-text {
    font-size: 14px;
    line-height: 1.65;
    color: #d0d7de;
    margin-top: 6px;
    white-space: pre-wrap;
    font-family: 'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif;
  }

  .state-changes {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
    margin-top: 10px;
    padding-top: 8px;
    border-top: 1px solid #1c2333;
  }

  .change-tag {
    font-size: 11px;
    padding: 2px 7px;
    border-radius: 4px;
    font-weight: 600;
  }

  .change-tag.move { background: rgba(63, 185, 80, 0.1); color: #3fb950; }
  .change-tag.combat { background: rgba(248, 81, 73, 0.12); color: #f85149; }
  .change-tag.item-gain { background: rgba(212, 168, 55, 0.1); color: #d4a837; }
  .change-tag.item-lose { background: rgba(248, 81, 73, 0.08); color: #da6d63; }
  .change-tag.xp { background: rgba(136, 132, 216, 0.1); color: #9b95e0; }

  /* ── DM Intro ── */
  .dm-intro {
    text-align: center;
    padding: 40px 20px;
    opacity: 0.8;
  }

  .dm-intro-icon {
    font-size: 2.5rem;
    margin-bottom: 12px;
  }

  .dm-intro p {
    font-family: 'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif;
    font-size: 1.1rem;
    color: #c8b880;
    margin: 0 0 8px;
  }

  .intro-hint {
    font-size: 0.85rem !important;
    opacity: 0.6;
    color: #8b949e !important;
    font-family: inherit !important;
  }

  /* ── Thinking indicator ── */
  .dm-thinking {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 14px;
    color: #8b949e;
    font-size: 13px;
    font-style: italic;
  }

  .thinking-dots span {
    animation: blink 1.4s infinite;
    font-size: 20px;
    line-height: 1;
  }

  .thinking-dots span:nth-child(2) { animation-delay: 0.2s; }
  .thinking-dots span:nth-child(3) { animation-delay: 0.4s; }

  @keyframes blink {
    0%, 60%, 100% { opacity: 0.2; }
    30% { opacity: 1; }
  }

  /* ── Input ── */
  .input-area {
    padding: 12px 16px;
    border-top: 1px solid #1c2333;
    background: rgba(13, 17, 23, 0.9);
    backdrop-filter: blur(8px);
    flex-shrink: 0;
  }

  .input-error {
    font-size: 12px;
    color: #f85149;
    padding: 6px 10px;
    background: rgba(248, 81, 73, 0.08);
    border-radius: 6px;
    margin-bottom: 8px;
  }

  .input-row {
    display: flex;
    gap: 8px;
  }

  .chat-input {
    flex: 1;
    padding: 10px 14px;
    border-radius: 10px;
    border: 1px solid #2a3444;
    background: #0d1117;
    color: #e6edf3;
    font-size: 14px;
    font-family: inherit;
    outline: none;
    transition: border-color 0.2s;
  }

  .chat-input:focus {
    border-color: #d4a837;
  }

  .chat-input::placeholder {
    color: #4a5a6a;
  }

  .chat-input:disabled {
    opacity: 0.5;
  }

  .send-btn {
    padding: 10px 16px;
    border-radius: 10px;
    border: none;
    background: #d4a837;
    color: #0d1117;
    font-size: 16px;
    font-weight: 700;
    cursor: pointer;
    transition: opacity 0.2s;
  }

  .send-btn:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }

  .send-btn:hover:not(:disabled) {
    opacity: 0.9;
  }

  .input-hints {
    display: flex;
    gap: 8px;
    margin-top: 6px;
    font-size: 11px;
    color: #3a4a5a;
    flex-wrap: wrap;
  }

  /* ── Side Panel ── */
  .side-panel {
    display: flex;
    flex-direction: column;
    overflow-y: auto;
    background: rgba(10, 14, 19, 0.6);
  }

  .side-panel::-webkit-scrollbar {
    width: 4px;
  }

  .side-panel::-webkit-scrollbar-thumb {
    background: #1c2333;
    border-radius: 2px;
  }

  /* ── Automap ── */
  .automap-wrap {
    padding: 12px;
    flex: 1;
  }

  .automap-title {
    font-family: 'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif;
    font-size: 13px;
    color: #8b949e;
    text-align: center;
    margin-bottom: 8px;
  }

  .automap-svg {
    width: 100%;
    height: auto;
    max-height: 360px;
    display: block;
  }

  .no-map {
    padding: 40px 16px;
    text-align: center;
  }

  /* ── Party Panel ── */
  .party-panel {
    padding: 8px;
  }

  .panel-header {
    font-family: 'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif;
    font-size: 13px;
    color: #d4a837;
    padding: 8px 10px 6px;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    font-weight: 600;
  }

  .char-row {
    padding: 10px;
    border-radius: 8px;
    cursor: pointer;
    transition: background 0.15s;
    border: 1px solid transparent;
  }

  .char-row:hover {
    background: rgba(212, 168, 55, 0.03);
  }

  .char-row.expanded {
    background: rgba(17, 25, 34, 0.6);
    border-color: #1c2333;
  }

  .char-header {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .char-icon {
    font-size: 18px;
    flex-shrink: 0;
    width: 28px;
    text-align: center;
  }

  .char-avatar {
    flex-shrink: 0;
    width: 36px;
    height: 36px;
    border-radius: 8px;
    overflow: hidden;
    border: 1px solid #1c2333;
    background: #0d1117;
  }

  .char-avatar-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .char-avatar-icon {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 18px;
  }

  .char-portrait-expanded {
    width: 100%;
    max-width: 180px;
    border-radius: 8px;
    overflow: hidden;
    border: 1px solid #2a3444;
    margin-bottom: 8px;
  }

  .char-portrait-img {
    width: 100%;
    display: block;
  }

  /* Scene images */
  .scene-image-wrap {
    margin: 10px 0 6px;
    border-radius: 10px;
    overflow: hidden;
    border: 1px solid #2a3444;
    max-width: 560px;
  }

  .scene-image {
    width: 100%;
    display: block;
  }

  .scene-btn {
    cursor: pointer;
    background: rgba(212, 168, 55, 0.08) !important;
    border-color: rgba(212, 168, 55, 0.25) !important;
    color: #d4a837 !important;
    transition: background 0.15s;
  }

  .scene-btn:hover:not(:disabled) {
    background: rgba(212, 168, 55, 0.15) !important;
  }

  .scene-btn:disabled {
    opacity: 0.5;
    cursor: wait;
  }

  .char-info {
    flex: 1;
    min-width: 0;
  }

  .char-name {
    font-size: 13px;
    font-weight: 600;
    color: #e6edf3;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .char-meta {
    font-size: 11px;
    color: #6a7a8a;
  }

  .char-hp-col {
    text-align: right;
    flex-shrink: 0;
  }

  .hp-text {
    font-size: 11px;
    font-weight: 600;
    color: #8b949e;
    font-variant-numeric: tabular-nums;
  }

  .hp-bar {
    width: 48px;
    height: 4px;
    background: #1c2333;
    border-radius: 2px;
    overflow: hidden;
    margin-top: 3px;
  }

  .hp-fill {
    height: 100%;
    border-radius: 2px;
    transition: width 0.5s ease;
  }

  .char-details {
    padding: 8px 0 0 36px;
    font-size: 12px;
    color: #8b949e;
  }

  .stat-row {
    display: flex;
    gap: 16px;
    margin-bottom: 4px;
  }

  .conditions {
    display: flex;
    gap: 4px;
    flex-wrap: wrap;
    margin-top: 4px;
  }

  .condition-tag {
    font-size: 10px;
    padding: 1px 5px;
    background: rgba(248, 81, 73, 0.1);
    color: #f85149;
    border-radius: 3px;
  }

  .spell-list {
    margin-top: 4px;
    line-height: 1.4;
  }

  .detail-label {
    color: #6a7a8a;
    font-weight: 600;
  }

  .char-notes {
    margin-top: 4px;
    font-size: 11px;
    color: #5a6a7a;
    line-height: 1.3;
  }

  /* ── Inventory Panel ── */
  .inventory-panel {
    padding: 8px;
    border-top: 1px solid #1c2333;
  }

  .inventory-list {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    padding: 4px 10px;
  }

  .inv-item {
    font-size: 11px;
    padding: 2px 6px;
    background: rgba(139, 148, 158, 0.06);
    border: 1px solid #1c2333;
    border-radius: 4px;
    color: #8b949e;
  }

  /* ── Loading / Error screens ── */
  .loading-screen {
    display: grid;
    place-items: center;
    min-height: calc(100vh - 49px);
  }

  .loading-text {
    font-family: 'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif;
    font-size: 1.1rem;
    color: #c8b880;
    animation: pulse 2s ease infinite;
  }

  @keyframes pulse {
    0%, 100% { opacity: 0.5; }
    50% { opacity: 1; }
  }

  .error-text {
    color: #f85149;
    font-size: 14px;
    margin-bottom: 12px;
  }

  .btn-back {
    background: none;
    border: 1px solid #2a3444;
    color: #8b949e;
    padding: 8px 16px;
    border-radius: 8px;
    cursor: pointer;
    font-size: 14px;
  }

  .btn-back:hover {
    border-color: #d4a837;
    color: #d4a837;
  }

  .muted {
    color: #4a5a6a;
    font-size: 14px;
  }

  .empty-state {
    padding: 24px;
    border: 1px dashed #2a3444;
    border-radius: 12px;
    text-align: center;
  }

  .empty-state code {
    background: rgba(212, 168, 55, 0.1);
    color: #d4a837;
    padding: 2px 6px;
    border-radius: 4px;
    font-size: 13px;
  }
`;
