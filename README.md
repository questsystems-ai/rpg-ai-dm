# RPG Auto-DM

An AI Dungeon Master for AD&D 2nd Edition (and any tabletop RPG system). Upload your rulebooks and adventure modules as PDFs — the AI handles the rest.

## What It Does

- **PDF Ingestion**: Upload any RPG PDF → per-page text extraction → heading-aware chunking (~2100 chars) → OpenAI embeddings → stored in Supabase with pgvector
- **Page Classification**: Claude Vision classifies each page as map / art / text / cover
- **Map Processing**: Claude Vision + text cross-reference extracts rooms, connections, symbols as structured JSON from dungeon maps
- **Semantic Search**: Every DM turn retrieves the most relevant rules and adventure text via cosine similarity
- **AI Dungeon Master**: Claude narrates the adventure with full AD&D 2e rules (THAC0, saving throws, spell slots, encumbrance) using retrieved context
- **State Tracking**: Room movement, HP changes, inventory, XP — all persisted per turn
- **Automap**: SVG dungeon map with fog of war, revealed as you explore
- **Play Interface**: Chat-based game UI with automap, party panel, and inventory tracking

## Architecture

```
Next.js 14 (App Router)
├── /app
│   ├── page.tsx              # Home / landing
│   ├── /play/page.tsx        # Game UI — chat + automap + party panel
│   ├── /ingest/page.tsx      # PDF upload UI
│   ├── /docs/page.tsx        # Browse ingested documents
│   └── /api
│       ├── /dm/turn/route.ts # DM brain — the core game loop
│       ├── /campaigns/       # Campaign list + detail APIs
│       ├── /ingest/route.ts  # PDF upload + ingestion trigger
│       ├── /documents/       # Document listing
│       └── /jobs/            # Ingestion job status polling
├── /lib
│   ├── /ingest/              # PDF text extraction, chunking, embedding
│   ├── search.ts             # Semantic search (embed query → pgvector)
│   └── supabaseAdmin.ts      # Supabase client
├── /scripts
│   ├── seed_campaign.ts      # Create test party + campaign + upload maps
│   ├── classify_pages.ts     # Classify PDF pages with Claude Vision
│   ├── process_maps_v2.ts    # Extract room/connection data from maps
│   └── ...                   # Other processing scripts
└── /supabase/migrations/
    ├── 0001_init.sql          # Documents, chunks, pgvector, parties, campaigns
    └── 0002_maps_and_game.sql # Maps, characters, turns, game state
```

## The DM Turn Loop

Each turn through `/api/dm/turn`:

1. Load campaign state from Supabase
2. Load party characters
3. Load current map (rooms, connections)
4. Get last 10 turns for conversation context
5. Build search query from player input + spatial context
6. Semantic search for relevant adventure text (scoped to adventure doc)
7. Semantic search for relevant rules (PHB, DMG, MM)
8. Build system prompt with party stats, current room, exits, map structure
9. Call Claude with full context
10. Parse structured response (narrative + state changes)
11. Apply state changes (room movement, HP, inventory, XP)
12. Log the turn
13. Return narrative + updated state to the UI

## Setup

### Prerequisites

- Node.js 18+
- Supabase project with pgvector enabled
- OpenAI API key (for embeddings)
- Anthropic API key (for Claude DM)

### Environment

```bash
cp .env.example .env.local
```

Fill in:
```
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...
```

### Database

Run both migrations in your Supabase SQL editor:

1. `supabase/migrations/0001_init.sql` — Documents, chunks, pgvector
2. `supabase/migrations/0002_maps_and_game.sql` — Maps, characters, turns, game state

### Ingest Your Books

```bash
npm install
npm run dev
```

Go to `http://localhost:3000/ingest` and upload:
- **Player's Handbook** (rulebook)
- **Dungeon Master's Guide** (rulebook)
- **Monstrous Manual** (rulebook)
- **FA1 Halls of the High King** (adventure) — or any adventure module

### Seed a Campaign

After ingesting FA1 (or your adventure), process the maps and seed:

```bash
npx tsx scripts/classify_pages.ts    # Classify pages
npx tsx scripts/process_maps_v2.ts   # Extract map data
npx tsx scripts/seed_campaign.ts     # Create campaign + party
```

### Play

Go to `http://localhost:3000/play`, select your campaign, and start adventuring.

Or test via API:

```bash
curl -X POST http://localhost:3000/api/dm/turn \
  -H "Content-Type: application/json" \
  -d '{"campaignId": "YOUR_CAMPAIGN_ID", "playerInput": "I look around the entry hall"}'
```

## System-Agnostic Design

While built for AD&D 2e, the engine works with any tabletop RPG system. Upload any edition's rulebooks and Claude adapts rules automatically. Works with Palladium, GURPS, Shadowrun, Call of Cthulhu — any system with a PDF rulebook.

## Roadmap

- [ ] TTS/STT for voice interaction
- [ ] Multi-volume module support (e.g., Night Below)
- [ ] Campaign creation UI
- [ ] Character creation wizard
- [ ] Combat tracker with initiative
- [ ] Edition selector dropdown
- [ ] DriveThruRPG affiliate integration
