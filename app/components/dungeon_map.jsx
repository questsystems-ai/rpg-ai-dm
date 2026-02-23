import { useState, useCallback, useMemo, useEffect, useRef } from "react";

// ─── All map data from FA1 Halls of the High King ───
const ALL_MAPS = {
  "The House of the Black Hand": {
    name: "The House of the Black Hand",
    type: "building_interior",
    scale: "1 square = 10 feet",
    rooms: [
      { id: 1, name: "Entry Hall", description: "Main entrance area", features: [] },
      { id: 2, name: "Corridor", description: "Central hallway", features: [] },
      { id: 3, name: "Chamber", description: "Side room off main corridor", features: [] },
      { id: 4, name: "Storage Room", description: "Storage area", features: [] },
      { id: 5, name: "Guard Room", description: "Guard post with table", features: ["furniture"] },
      { id: 6, name: "Chamber", description: "Side chamber", features: [] },
      { id: 7, name: "Kitchen", description: "Food preparation area", features: [] },
      { id: 8, name: "Hall", description: "Large hall area", features: [] },
      { id: 9, name: "Meeting Room", description: "Room with long tables", features: ["long tables", "benches"] },
      { id: 10, name: "Chamber", description: "Upper level room", features: [] },
      { id: 11, name: "Private Room", description: "Upper level chamber", features: [] },
      { id: 12, name: "Corridor", description: "Upper level hallway", features: [] },
      { id: 13, name: "Stair Area", description: "Stairway access", features: [] },
      { id: 14, name: "Lower Chamber", description: "Basement room with pillar", features: ["pillar"] },
      { id: 15, name: "Columns Hall", description: "Hall with multiple columns", features: ["multiple columns"] },
      { id: 16, name: "Corridor", description: "Connecting passage", features: [] },
      { id: 17, name: "Large Hall", description: "Spacious chamber with circular feature", features: ["circular feature"] },
    ],
    connections: [
      { from: 1, to: 2, type: "corridor" }, { from: 2, to: 3, type: "door" },
      { from: 2, to: 5, type: "corridor" }, { from: 5, to: 7, type: "door" },
      { from: 5, to: 8, type: "corridor" }, { from: 8, to: 9, type: "door" },
      { from: 8, to: 6, type: "door" }, { from: 8, to: 4, type: "corridor" },
      { from: 8, to: 12, type: "stairs_up" }, { from: 12, to: 10, type: "door" },
      { from: 12, to: 11, type: "door" }, { from: 8, to: 13, type: "stairs_down" },
      { from: 13, to: 15, type: "corridor" }, { from: 15, to: 14, type: "door" },
      { from: 15, to: 16, type: "corridor" }, { from: 16, to: 17, type: "corridor" },
    ],
  },
  "The Cellars of Darkhorn Castle": {
    name: "The Cellars of Darkhorn Castle",
    type: "dungeon_floor_plan",
    scale: "1 square = 10 feet",
    rooms: [
      { id: 1, name: "Main Cellar", description: "Primary storage area", features: [] },
      { id: 2, name: "Wine Storage", description: "Wine cellar area", features: [] },
      { id: 3, name: "Storage Room", description: "General storage chamber", features: [] },
      { id: 4, name: "Guard Chamber", description: "Security post", features: [] },
      { id: 5, name: "Access Corridor", description: "Connecting passage", features: [] },
      { id: 6, name: "Secret Chamber", description: "Hidden room", features: [] },
      { id: 7, name: "Lower Storage", description: "Deep storage area", features: [] },
      { id: 8, name: "Passage", description: "Connecting tunnel", features: [] },
      { id: 9, name: "Exit Stairs", description: "Stairs to upper levels", features: [] },
      { id: 10, name: "Guard Post", description: "Security station with table", features: ["table"] },
      { id: 11, name: "Equipment Room", description: "Storage for equipment", features: [] },
      { id: 12, name: "Side Chamber", description: "Small side room", features: [] },
    ],
    connections: [
      { from: 1, to: 2, type: "door" }, { from: 1, to: 5, type: "corridor" },
      { from: 5, to: 3, type: "door" }, { from: 5, to: 4, type: "door" },
      { from: 3, to: 6, type: "secret_door" }, { from: 4, to: 7, type: "door" },
      { from: 7, to: 8, type: "corridor" }, { from: 8, to: 9, type: "stairs_up" },
      { from: 10, to: 11, type: "door" }, { from: 11, to: 12, type: "door" },
      { from: 9, to: 10, type: "corridor" },
    ],
  },
  "Caer Callidyrr": {
    name: "Partial Interior of Caer Callidyrr",
    type: "building_interior",
    scale: "1 square = 10 feet",
    rooms: [
      { id: 1, name: "Great Hall", description: "Large ceremonial hall", features: ["high ceiling"] },
      { id: 2, name: "Side Chamber", description: "Adjoining room", features: [] },
      { id: 3, name: "Upper Gallery", description: "Elevated viewing area", features: [] },
      { id: 4, name: "Tower Stairs", description: "Spiral staircase", features: [] },
      { id: 5, name: "Guard Post", description: "Security station", features: [] },
      { id: 6, name: "Armory", description: "Weapons storage", features: [] },
      { id: 7, name: "Corridor", description: "Main passage", features: [] },
      { id: 8, name: "Audience Chamber", description: "Meeting hall", features: [] },
      { id: 9, name: "Private Room", description: "Secured chamber", features: [] },
      { id: 10, name: "Upper Landing", description: "Stairway landing", features: [] },
      { id: 11, name: "Royal Suite", description: "Noble quarters", features: [] },
      { id: 12, name: "Study", description: "Reading room", features: [] },
      { id: 13, name: "Chapel", description: "Place of worship", features: [] },
      { id: 14, name: "Council Room", description: "Meeting chamber", features: [] },
      { id: 15, name: "Passage", description: "Connecting hallway", features: [] },
      { id: 16, name: "Storage", description: "Supply room", features: [] },
      { id: 17, name: "Lower Hall", description: "Ground level hall", features: [] },
      { id: 18, name: "Service Area", description: "Utility space", features: [] },
      { id: 19, name: "Exit Passage", description: "Rear exit", features: [] },
      { id: 20, name: "Kitchen Area", description: "Food preparation", features: [] },
      { id: 21, name: "Servants' Quarters", description: "Staff housing", features: [] },
      { id: 22, name: "Main Chamber", description: "Primary room", features: [] },
    ],
    connections: [
      { from: 1, to: 2, type: "door" }, { from: 1, to: 7, type: "open" },
      { from: 1, to: 3, type: "stairs_up" }, { from: 2, to: 5, type: "corridor" },
      { from: 5, to: 6, type: "door" }, { from: 7, to: 8, type: "door" },
      { from: 8, to: 9, type: "door" }, { from: 4, to: 10, type: "stairs_up" },
      { from: 10, to: 11, type: "door" }, { from: 10, to: 12, type: "door" },
      { from: 15, to: 17, type: "corridor" }, { from: 17, to: 22, type: "door" },
      { from: 17, to: 18, type: "door" }, { from: 18, to: 20, type: "door" },
      { from: 18, to: 21, type: "door" }, { from: 21, to: 19, type: "door" },
    ],
  },
  "The Mermaid Sword": {
    name: "The Mermaid Sword",
    type: "ship_plan",
    scale: "1 square = 5 feet",
    rooms: [
      { id: 1, name: "Bow Section", description: "Forward part of ship", features: [] },
      { id: 2, name: "Main Deck", description: "Central deck area with mast", features: ["mast", "rigging"] },
      { id: 3, name: "Stern Section", description: "Rear of ship", features: ["cabin structures"] },
      { id: 4, name: "Port Cabin", description: "Left side cabin", features: [] },
      { id: 5, name: "Starboard Cabin", description: "Right side cabin", features: [] },
      { id: 6, name: "Captain's Cabin", description: "Rear cabin area", features: [] },
      { id: 7, name: "Hold Access", description: "Access to cargo area", features: [] },
      { id: 8, name: "Lower Deck", description: "Below deck area", features: [] },
    ],
    connections: [
      { from: 1, to: 2, type: "open" }, { from: 2, to: 3, type: "open" },
      { from: 3, to: 4, type: "door" }, { from: 3, to: 5, type: "door" },
      { from: 3, to: 6, type: "door" }, { from: 2, to: 7, type: "hatch" },
      { from: 7, to: 8, type: "ladder" },
    ],
  },
  "Darkhorn Undertomb": {
    name: "Darkhorn Castle: The Undertomb",
    type: "dungeon_floor_plan",
    scale: "1 square = 10 feet",
    rooms: [
      { id: 1, name: "Entry Chamber", description: "Entrance to undertomb", features: [] },
      { id: 2, name: "Tomb Hall", description: "Long hall with burial chambers", features: ["burial niches"] },
      { id: 3, name: "Exit Passage", description: "Passage leading out", features: [] },
    ],
    connections: [
      { from: 1, to: 2, type: "corridor" }, { from: 2, to: 3, type: "corridor" },
    ],
  },
};

// ─── Connection type symbols ───
const CONN_SYMBOLS = {
  door: "│",
  corridor: "░",
  open: "·",
  secret_door: "▓",
  stairs_up: "▲",
  stairs_down: "▼",
  ladder: "≡",
  hatch: "⊞",
  locked_door: "╫",
  portcullis: "╬",
  concealed: "▒",
};

const CONN_LABELS = {
  door: "Door",
  corridor: "Corridor",
  open: "Open",
  secret_door: "Secret Door",
  stairs_up: "Stairs Up",
  stairs_down: "Stairs Down",
  ladder: "Ladder",
  hatch: "Hatch",
  locked_door: "Locked Door",
  portcullis: "Portcullis",
  concealed: "Concealed",
};

// ─── Layout engine: position rooms using force-directed-ish placement ───
function layoutRooms(map) {
  const { rooms, connections } = map;
  const positions = {};
  const visited = new Set();
  const adj = {};

  rooms.forEach((r) => { adj[r.id] = []; });
  connections.forEach((c) => {
    if (adj[c.from]) adj[c.from].push({ to: c.to, type: c.type });
    if (adj[c.to]) adj[c.to].push({ to: c.from, type: c.type });
  });

  // BFS from room 1 (or first room)
  const startId = rooms[0]?.id || 1;
  const queue = [{ id: startId, x: 0, y: 0, fromDir: null }];
  visited.add(startId);
  positions[startId] = { x: 0, y: 0 };

  const dirOffsets = [
    { dx: 0, dy: -2 },  // up
    { dx: 2, dy: 0 },   // right
    { dx: 0, dy: 2 },   // down
    { dx: -2, dy: 0 },  // left
    { dx: 2, dy: -2 },  // up-right
    { dx: -2, dy: -2 }, // up-left
    { dx: 2, dy: 2 },   // down-right
    { dx: -2, dy: 2 },  // down-left
  ];

  const occupied = new Set();
  occupied.add("0,0");

  while (queue.length > 0) {
    const { id, x, y } = queue.shift();
    const neighbors = adj[id] || [];
    let dirIdx = 0;

    for (const neighbor of neighbors) {
      if (visited.has(neighbor.to)) continue;
      visited.add(neighbor.to);

      let placed = false;
      // Try each direction offset, finding an unoccupied spot
      for (let attempt = 0; attempt < dirOffsets.length; attempt++) {
        const tryIdx = (dirIdx + attempt) % dirOffsets.length;
        const nx = x + dirOffsets[tryIdx].dx;
        const ny = y + dirOffsets[tryIdx].dy;
        const key = `${nx},${ny}`;

        if (!occupied.has(key)) {
          positions[neighbor.to] = { x: nx, y: ny };
          occupied.add(key);
          queue.push({ id: neighbor.to, x: nx, y: ny });
          placed = true;
          dirIdx = (tryIdx + 1) % dirOffsets.length;
          break;
        }
      }

      // Fallback: spiral outward
      if (!placed) {
        for (let r = 3; r < 20; r++) {
          for (const off of dirOffsets) {
            const nx = x + off.dx * (r / 2);
            const ny = y + off.dy * (r / 2);
            const key = `${Math.round(nx)},${Math.round(ny)}`;
            if (!occupied.has(key)) {
              positions[neighbor.to] = { x: Math.round(nx), y: Math.round(ny) };
              occupied.add(key);
              queue.push({ id: neighbor.to, x: Math.round(nx), y: Math.round(ny) });
              placed = true;
              break;
            }
          }
          if (placed) break;
        }
      }
    }
  }

  // Handle disconnected rooms
  rooms.forEach((r) => {
    if (!positions[r.id]) {
      for (let sx = -10; sx < 20; sx++) {
        for (let sy = -10; sy < 20; sy++) {
          const key = `${sx},${sy}`;
          if (!occupied.has(key)) {
            positions[r.id] = { x: sx, y: sy };
            occupied.add(key);
            return;
          }
        }
      }
    }
  });

  return positions;
}

// ─── Main Component ───
export default function DungeonAutomap() {
  const [selectedMap, setSelectedMap] = useState("The House of the Black Hand");
  const [visitedRooms, setVisitedRooms] = useState(new Set([1]));
  const [currentRoom, setCurrentRoom] = useState(1);
  const [hoveredRoom, setHoveredRoom] = useState(null);
  const [fogOfWar, setFogOfWar] = useState(true);
  const [log, setLog] = useState(["You stand at the entrance..."]);
  const svgRef = useRef(null);

  const map = ALL_MAPS[selectedMap];
  const positions = useMemo(() => layoutRooms(map), [map]);

  // Build adjacency for navigation
  const adjacency = useMemo(() => {
    const adj = {};
    map.rooms.forEach((r) => { adj[r.id] = []; });
    map.connections.forEach((c) => {
      if (adj[c.from]) adj[c.from].push({ roomId: c.to, type: c.type });
      if (adj[c.to]) adj[c.to].push({ roomId: c.from, type: c.type });
    });
    return adj;
  }, [map]);

  // What rooms are visible (visited + adjacent to current)
  const visibleRooms = useMemo(() => {
    const vis = new Set(visitedRooms);
    const neighbors = adjacency[currentRoom] || [];
    neighbors.forEach((n) => vis.add(n.roomId));
    return vis;
  }, [visitedRooms, currentRoom, adjacency]);

  // Move to a room
  const moveToRoom = useCallback((roomId) => {
    const neighbors = adjacency[currentRoom] || [];
    const connection = neighbors.find((n) => n.roomId === roomId);
    if (!connection && fogOfWar) return;

    const room = map.rooms.find((r) => r.id === roomId);
    const connType = connection ? CONN_LABELS[connection.type] || connection.type : "teleport";

    setCurrentRoom(roomId);
    setVisitedRooms((prev) => new Set([...prev, roomId]));
    setLog((prev) => [
      ...prev.slice(-19),
      `» Moved through ${connType} to Room ${roomId}: ${room?.name || "Unknown"}`,
    ]);
  }, [currentRoom, adjacency, map, fogOfWar]);

  // Reset exploration
  const resetExploration = useCallback(() => {
    const startId = map.rooms[0]?.id || 1;
    setVisitedRooms(new Set([startId]));
    setCurrentRoom(startId);
    setLog(["You stand at the entrance..."]);
  }, [map]);

  // Reveal all
  const revealAll = useCallback(() => {
    setVisitedRooms(new Set(map.rooms.map((r) => r.id)));
    setLog((prev) => [...prev.slice(-19), "» MAP FULLY REVEALED"]);
  }, [map]);

  // SVG coordinate transformation
  const allX = Object.values(positions).map((p) => p.x);
  const allY = Object.values(positions).map((p) => p.y);
  const minX = Math.min(...allX) - 2;
  const maxX = Math.max(...allX) + 2;
  const minY = Math.min(...allY) - 2;
  const maxY = Math.max(...allY) + 2;
  const svgWidth = (maxX - minX) * 50;
  const svgHeight = (maxY - minY) * 50;

  const toSvg = (x, y) => ({
    sx: (x - minX) * 50,
    sy: (y - minY) * 50,
  });

  // Current room info
  const currentRoomData = map.rooms.find((r) => r.id === currentRoom);
  const currentNeighbors = adjacency[currentRoom] || [];

  return (
    <div style={{
      background: "#0a0a0f",
      minHeight: "100vh",
      fontFamily: "'Courier New', Courier, monospace",
      color: "#c8b88a",
      display: "flex",
      flexDirection: "column",
    }}>
      {/* Header */}
      <div style={{
        borderBottom: "1px solid #2a2520",
        padding: "12px 20px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        background: "#0d0d14",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <span style={{ color: "#d4a841", fontSize: 18, fontWeight: "bold", letterSpacing: 2 }}>
            ⚔ {fogOfWar ? "AUTOMAP" : "DM MAP"}
          </span>
          {!fogOfWar && (
            <select
              value={selectedMap}
              onChange={(e) => {
                setSelectedMap(e.target.value);
                const m = ALL_MAPS[e.target.value];
                const startId = m.rooms[0]?.id || 1;
                setVisitedRooms(new Set([startId]));
                setCurrentRoom(startId);
                setLog(["You stand at the entrance..."]);
              }}
              style={{
                background: "#1a1a24",
                color: "#c8b88a",
                border: "1px solid #3a3530",
                padding: "6px 12px",
                fontFamily: "inherit",
                fontSize: 13,
                cursor: "pointer",
              }}
            >
              {Object.keys(ALL_MAPS).map((k) => (
                <option key={k} value={k}>{ALL_MAPS[k].name}</option>
              ))}
            </select>
          )}
          {fogOfWar && (
            <span style={{ color: "#5a5040", fontSize: 12 }}>
              {map.name}
            </span>
          )}
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={() => setFogOfWar(!fogOfWar)} style={btnStyle}>
            {fogOfWar ? "◐ Player View" : "◑ DM View"}
          </button>
          {!fogOfWar && (
            <>
              <button onClick={revealAll} style={btnStyle}>⊕ Reveal All</button>
              <button onClick={resetExploration} style={btnStyle}>↺ Reset</button>
            </>
          )}
        </div>
      </div>

      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
        {/* Map Area */}
        <div style={{ flex: 1, overflow: "auto", position: "relative" }}>
          <svg
            ref={svgRef}
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            style={{ width: "100%", height: "100%", minHeight: 500 }}
          >
            {/* Background */}
            <rect x="0" y="0" width={svgWidth} height={svgHeight} fill="#0a0a0f" />

            {/* Grid dots */}
            {Array.from({ length: Math.ceil(svgWidth / 50) }).map((_, i) =>
              Array.from({ length: Math.ceil(svgHeight / 50) }).map((_, j) => (
                <circle
                  key={`g${i}-${j}`}
                  cx={i * 50}
                  cy={j * 50}
                  r={0.5}
                  fill="#1a1a24"
                />
              ))
            )}

            {/* Connections */}
            {map.connections.map((conn, idx) => {
              const fromPos = positions[conn.from];
              const toPos = positions[conn.to];
              if (!fromPos || !toPos) return null;

              const fromVisible = !fogOfWar || visibleRooms.has(conn.from);
              const toVisible = !fogOfWar || visibleRooms.has(conn.to);
              if (!fromVisible && !toVisible) return null;

              const from = toSvg(fromPos.x, fromPos.y);
              const to = toSvg(toPos.x, toPos.y);

              const isSecret = conn.type === "secret_door" || conn.type === "concealed";
              const isStairs = conn.type === "stairs_up" || conn.type === "stairs_down";
              const bothVisited = visitedRooms.has(conn.from) && visitedRooms.has(conn.to);
              const opacity = bothVisited ? 0.8 : 0.3;

              let strokeColor = "#4a4030";
              if (isSecret) strokeColor = "#8b3a3a";
              else if (isStairs) strokeColor = "#3a5a8b";
              else if (conn.type === "door") strokeColor = "#6a5a3a";

              const midX = (from.sx + to.sx) / 2;
              const midY = (from.sy + to.sy) / 2;

              return (
                <g key={`c${idx}`}>
                  <line
                    x1={from.sx} y1={from.sy}
                    x2={to.sx} y2={to.sy}
                    stroke={strokeColor}
                    strokeWidth={isStairs ? 3 : 2}
                    strokeDasharray={isSecret ? "4,4" : conn.type === "corridor" ? "2,2" : "none"}
                    opacity={opacity}
                  />
                  <text
                    x={midX} y={midY - 6}
                    textAnchor="middle"
                    fontSize="10"
                    fill={strokeColor}
                    opacity={opacity}
                  >
                    {CONN_SYMBOLS[conn.type] || "·"}
                  </text>
                </g>
              );
            })}

            {/* Rooms */}
            {map.rooms.map((room) => {
              const pos = positions[room.id];
              if (!pos) return null;

              const isVisible = !fogOfWar || visibleRooms.has(room.id);
              const isVisited = visitedRooms.has(room.id);
              const isCurrent = room.id === currentRoom;
              const isHovered = room.id === hoveredRoom;
              const isNavigable = currentNeighbors.some((n) => n.roomId === room.id);

              if (!isVisible) return (
                <g key={`r${room.id}`}>
                  <circle
                    cx={toSvg(pos.x, pos.y).sx}
                    cy={toSvg(pos.x, pos.y).sy}
                    r={16}
                    fill="#111118"
                    stroke="#1a1a24"
                    strokeWidth={1}
                  />
                  <text
                    x={toSvg(pos.x, pos.y).sx}
                    y={toSvg(pos.x, pos.y).sy + 1}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontSize="11"
                    fill="#222"
                  >?</text>
                </g>
              );

              const { sx, sy } = toSvg(pos.x, pos.y);
              let fillColor = "#1a1820";
              let strokeColor = "#3a3530";
              let textColor = "#6a6050";

              if (isCurrent) {
                fillColor = "#2a2210";
                strokeColor = "#d4a841";
                textColor = "#d4a841";
              } else if (isVisited) {
                fillColor = "#181820";
                strokeColor = "#5a5040";
                textColor = "#a89870";
              } else {
                textColor = "#5a5a6a";
                strokeColor = "#3a3a4a";
              }

              if (isHovered && (isNavigable || !fogOfWar)) {
                strokeColor = "#e8c84a";
                fillColor = "#2a2418";
              }

              const cursor = (isNavigable || !fogOfWar) ? "pointer" : "default";

              return (
                <g
                  key={`r${room.id}`}
                  onClick={() => (isNavigable || !fogOfWar) && moveToRoom(room.id)}
                  onMouseEnter={() => setHoveredRoom(room.id)}
                  onMouseLeave={() => setHoveredRoom(null)}
                  style={{ cursor }}
                >
                  {/* Glow for current room */}
                  {isCurrent && (
                    <circle cx={sx} cy={sy} r={24} fill="none" stroke="#d4a841" strokeWidth={1} opacity={0.3}>
                      <animate attributeName="r" values="22;26;22" dur="2s" repeatCount="indefinite" />
                      <animate attributeName="opacity" values="0.3;0.1;0.3" dur="2s" repeatCount="indefinite" />
                    </circle>
                  )}

                  {/* Room shape */}
                  <rect
                    x={sx - 18} y={sy - 18}
                    width={36} height={36}
                    rx={4}
                    fill={fillColor}
                    stroke={strokeColor}
                    strokeWidth={isCurrent ? 2 : 1}
                  />

                  {/* Room number */}
                  <text
                    x={sx} y={sy + 1}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontSize="14"
                    fontWeight="bold"
                    fill={textColor}
                  >
                    {room.id}
                  </text>

                  {/* Room name label */}
                  {(isVisited || !fogOfWar) && (
                    <text
                      x={sx} y={sy + 30}
                      textAnchor="middle"
                      fontSize="8"
                      fill={textColor}
                      opacity={0.7}
                    >
                      {room.name.length > 14 ? room.name.slice(0, 12) + "…" : room.name}
                    </text>
                  )}

                  {/* Player marker */}
                  {isCurrent && (
                    <text
                      x={sx} y={sy - 24}
                      textAnchor="middle"
                      fontSize="14"
                      fill="#d4a841"
                    >
                      ⚑
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Sidebar */}
        <div style={{
          width: 300,
          borderLeft: "1px solid #2a2520",
          display: "flex",
          flexDirection: "column",
          background: "#0d0d14",
        }}>
          {/* Current Room Info */}
          <div style={{
            padding: 16,
            borderBottom: "1px solid #2a2520",
          }}>
            <div style={{ color: "#d4a841", fontSize: 11, letterSpacing: 2, marginBottom: 4 }}>
              CURRENT LOCATION
            </div>
            <div style={{ fontSize: 16, fontWeight: "bold", marginBottom: 4 }}>
              Room {currentRoom}: {currentRoomData?.name}
            </div>
            <div style={{ fontSize: 12, color: "#8a7a60", marginBottom: 8 }}>
              {currentRoomData?.description}
            </div>
            {currentRoomData?.features?.length > 0 && (
              <div style={{ fontSize: 11, color: "#6a8a5a" }}>
                Features: {currentRoomData.features.join(", ")}
              </div>
            )}
          </div>

          {/* Exits */}
          <div style={{
            padding: 16,
            borderBottom: "1px solid #2a2520",
          }}>
            <div style={{ color: "#d4a841", fontSize: 11, letterSpacing: 2, marginBottom: 8 }}>
              EXITS ({currentNeighbors.length})
            </div>
            {currentNeighbors.map((n) => {
              const targetRoom = map.rooms.find((r) => r.id === n.roomId);
              const isVisited = visitedRooms.has(n.roomId);
              return (
                <div
                  key={n.roomId}
                  onClick={() => moveToRoom(n.roomId)}
                  style={{
                    padding: "6px 8px",
                    marginBottom: 4,
                    background: "#1a1820",
                    border: "1px solid #2a2520",
                    cursor: "pointer",
                    fontSize: 12,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = "#d4a841";
                    setHoveredRoom(n.roomId);
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = "#2a2520";
                    setHoveredRoom(null);
                  }}
                >
                  <span>
                    <span style={{ color: "#6a5a3a" }}>{CONN_SYMBOLS[n.type]} </span>
                    <span style={{ color: isVisited ? "#a89870" : "#5a5a6a" }}>
                      {isVisited || !fogOfWar
                        ? `Room ${n.roomId}: ${targetRoom?.name}`
                        : `${CONN_LABELS[n.type] || n.type} → ???`
                      }
                    </span>
                  </span>
                  <span style={{ color: "#5a5040", fontSize: 10 }}>
                    {CONN_LABELS[n.type] || n.type}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Legend */}
          <div style={{ padding: 16, borderBottom: "1px solid #2a2520" }}>
            <div style={{ color: "#d4a841", fontSize: 11, letterSpacing: 2, marginBottom: 8 }}>
              LEGEND
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2px 12px", fontSize: 10 }}>
              {Object.entries(CONN_SYMBOLS).slice(0, 8).map(([type, sym]) => (
                <div key={type} style={{ color: "#6a6050" }}>
                  <span style={{ color: "#8a7a60" }}>{sym}</span> {CONN_LABELS[type]}
                </div>
              ))}
            </div>
          </div>

          {/* DM-only: Exploration Stats */}
          {!fogOfWar && (
            <div style={{ padding: 16, borderBottom: "1px solid #2a2520" }}>
              <div style={{ color: "#d4a841", fontSize: 11, letterSpacing: 2, marginBottom: 8 }}>
                DM VIEW — EXPLORED
              </div>
              <div style={{ fontSize: 12 }}>
                {visitedRooms.size} / {map.rooms.length} rooms
              </div>
              <div style={{
                marginTop: 6,
                height: 4,
                background: "#1a1820",
                borderRadius: 2,
                overflow: "hidden",
              }}>
                <div style={{
                  width: `${(visitedRooms.size / map.rooms.length) * 100}%`,
                  height: "100%",
                  background: "linear-gradient(90deg, #6a4a10, #d4a841)",
                  borderRadius: 2,
                  transition: "width 0.3s",
                }} />
              </div>
            </div>
          )}

          {/* Movement Log */}
          <div style={{
            flex: 1,
            padding: 16,
            overflow: "auto",
          }}>
            <div style={{ color: "#d4a841", fontSize: 11, letterSpacing: 2, marginBottom: 8 }}>
              LOG
            </div>
            <div style={{ fontSize: 11, lineHeight: 1.6 }}>
              {log.map((entry, i) => (
                <div key={i} style={{
                  color: i === log.length - 1 ? "#c8b88a" : "#5a5040",
                }}>
                  {entry}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const btnStyle = {
  background: "#1a1820",
  color: "#a89870",
  border: "1px solid #3a3530",
  padding: "4px 12px",
  fontFamily: "'Courier New', monospace",
  fontSize: 12,
  cursor: "pointer",
};
