-- RPG Auto-DM: Stage 1 schema
-- Maps, campaign game state, turn history

-- ============================================================
-- Maps: structured spatial data extracted from adventure modules
-- ============================================================
create table if not exists public.maps (
  id bigserial primary key,
  doc_id uuid not null references public.documents(id) on delete cascade,
  page_number int not null,
  map_name text not null,
  map_type text not null default 'dungeon_floor_plan',
    -- dungeon_floor_plan | cave_system | building_interior | ship_plan | regional | tactical | town
  scale text,
  player_visible boolean not null default false,
    -- true = show rendered page image to players (regional, town maps)
    -- false = automap with fog of war (dungeons)
  rooms jsonb not null default '[]'::jsonb,
    -- [{id, name, description, features: []}]
  connections jsonb not null default '[]'::jsonb,
    -- [{from, to, type, notes}]
  symbols jsonb not null default '[]'::jsonb,
    -- [{description, location}]
  notes text,
  page_image_path text,
    -- path to rendered page JPEG for player-visible maps
  created_at timestamptz not null default now()
);

create index if not exists idx_maps_doc on public.maps(doc_id);

-- ============================================================
-- Campaign state: tracks the active game
-- ============================================================
alter table public.campaigns
  add column if not exists adventure_doc_id uuid references public.documents(id),
  add column if not exists current_map_id bigint references public.maps(id),
  add column if not exists current_room_id int,
  add column if not exists visited_rooms jsonb not null default '[]'::jsonb,
    -- [{"map_id": 1, "room_id": 3, "visited_at": "..."}]
  add column if not exists party_inventory jsonb not null default '[]'::jsonb,
  add column if not exists party_hp jsonb not null default '{}'::jsonb,
  add column if not exists session_count int not null default 0,
  add column if not exists updated_at timestamptz not null default now();

-- ============================================================
-- Characters in a campaign
-- ============================================================
create table if not exists public.characters (
  id uuid primary key default uuid_generate_v4(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  name text not null,
  class text not null,
  race text not null,
  level int not null default 1,
  hp_current int not null,
  hp_max int not null,
  ac int not null default 10,
  thac0 int not null default 20,
  stats jsonb not null default '{}'::jsonb,
    -- {str, dex, con, int, wis, cha}
  inventory jsonb not null default '[]'::jsonb,
  spells jsonb not null default '[]'::jsonb,
  conditions jsonb not null default '[]'::jsonb,
    -- ["poisoned", "blessed", etc.]
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists idx_characters_campaign on public.characters(campaign_id);

-- ============================================================
-- Turn history: every DM turn is logged
-- ============================================================
create table if not exists public.turns (
  id bigserial primary key,
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  turn_number int not null,
  player_input text not null,
  dm_response text not null,
  context_chunks jsonb not null default '[]'::jsonb,
    -- [{chunk_id, similarity, snippet}] — what the DM retrieved
  state_changes jsonb not null default '{}'::jsonb,
    -- {moved_to: {map_id, room_id}, hp_changes: {...}, items_gained: [...]}
  created_at timestamptz not null default now()
);

create index if not exists idx_turns_campaign on public.turns(campaign_id, turn_number);

-- ============================================================
-- Helper function: search chunks scoped to specific documents
-- ============================================================
create or replace function match_chunks_for_docs(
  query_embedding vector(1536),
  doc_ids uuid[],
  match_count int default 5,
  match_threshold float default 0.0
)
returns table (
  id bigint,
  doc_id uuid,
  content text,
  section_title text,
  page_start int,
  page_end int,
  similarity float
)
language sql stable
as $$
  select
    chunks.id,
    chunks.doc_id,
    chunks.content,
    chunks.section_title,
    chunks.page_start,
    chunks.page_end,
    1 - (chunks.embedding <=> query_embedding) as similarity
  from chunks
  where chunks.doc_id = any(doc_ids)
    and 1 - (chunks.embedding <=> query_embedding) > match_threshold
  order by chunks.embedding <=> query_embedding
  limit match_count;
$$;

-- ============================================================
-- RLS for new tables
-- ============================================================
alter table public.maps enable row level security;
alter table public.characters enable row level security;
alter table public.turns enable row level security;
