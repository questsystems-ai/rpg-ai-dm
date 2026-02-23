-- RPG Auto-DM: Stage 2 schema
-- Character roster, image generation, cross-system support

-- ============================================================
-- Character roster: characters exist independently of campaigns
-- ============================================================

-- Add new columns to characters table
alter table public.characters
  alter column campaign_id drop not null,
  add column if not exists game_system text not null default 'ad&d-2e',
    -- 'ad&d-2e', 'ad&d-1e', 'd&d-5e', 'palladium', 'gurps', etc.
  add column if not exists backstory text,
  add column if not exists portrait_url text,
    -- URL to generated character portrait
  add column if not exists portrait_prompt text,
    -- The prompt used/editable for image generation
  add column if not exists weapon_details jsonb not null default '[]'::jsonb,
    -- [{name, type, damage, speed, weight, image_url, image_prompt}]
  add column if not exists item_details jsonb not null default '[]'::jsonb,
    -- [{name, description, weight, value, image_url, image_prompt}]
  add column if not exists proficiencies jsonb not null default '[]'::jsonb,
    -- Weapon and non-weapon proficiencies
  add column if not exists alignment text,
  add column if not exists deity text,
  add column if not exists age int,
  add column if not exists height text,
  add column if not exists weight_lbs int,
  add column if not exists appearance text,
    -- Physical description for image gen
  add column if not exists source_system text,
    -- Original system before transmutation (if converted)
  add column if not exists source_data jsonb;
    -- Original stats before transmutation

-- ============================================================
-- Campaign-Character join table: which characters are in which campaign
-- ============================================================
create table if not exists public.campaign_characters (
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  character_id uuid not null references public.characters(id) on delete cascade,
  is_active boolean not null default true,
    -- false = benched/inactive for this campaign
  joined_at timestamptz not null default now(),
  primary key (campaign_id, character_id)
);

-- ============================================================
-- Image cache: store generated images for reuse
-- ============================================================
create table if not exists public.image_cache (
  id uuid primary key default uuid_generate_v4(),
  image_type text not null,
    -- 'character_portrait', 'monster', 'item', 'weapon', 'encounter_scene'
  reference_key text not null,
    -- For monsters: monster name. For items: item name. For characters: character_id.
  game_system text not null default 'ad&d-2e',
  prompt text not null,
  image_url text,
  storage_path text,
  created_at timestamptz not null default now(),
  unique(image_type, reference_key, game_system)
);

create index if not exists idx_image_cache_lookup
  on public.image_cache(image_type, reference_key);

-- ============================================================
-- Migrate existing campaign-bound characters into join table
-- ============================================================
insert into public.campaign_characters (campaign_id, character_id)
select campaign_id, id from public.characters
where campaign_id is not null
on conflict do nothing;

-- ============================================================
-- RLS
-- ============================================================
alter table public.campaign_characters enable row level security;
alter table public.image_cache enable row level security;
