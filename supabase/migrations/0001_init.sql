-- RPG Auto-DM: Stage 0 schema
-- Ingestion tables + minimal party scaffolding + pgvector

-- Extensions
create extension if not exists "uuid-ossp";
create extension if not exists "vector";  -- pgvector for similarity search

-- ============================================================
-- Documents: uploaded PDFs
-- ============================================================
create table if not exists public.documents (
  id uuid primary key,
  title text not null,
  doc_type text not null default 'unknown',  -- rulebook | adventure | unknown
  storage_bucket text not null,
  storage_path text not null,
  page_count int,                            -- populated after ingestion
  created_at timestamptz not null default now()
);

-- ============================================================
-- Per-page extracted text
-- ============================================================
create table if not exists public.document_pages (
  id bigserial primary key,
  doc_id uuid not null references public.documents(id) on delete cascade,
  page_number int not null,
  text text not null,
  created_at timestamptz not null default now(),
  unique(doc_id, page_number)
);

create index if not exists idx_document_pages_doc_page
  on public.document_pages(doc_id, page_number);

-- ============================================================
-- Chunks with pgvector embeddings
-- Using vector(1536) for text-embedding-3-small.
-- If you switch to text-embedding-3-large (3072 dims), update the column.
-- ============================================================
create table if not exists public.chunks (
  id bigserial primary key,
  doc_id uuid not null references public.documents(id) on delete cascade,
  page_start int not null,
  page_end int not null,
  content text not null,
  embedding vector(1536) not null,
  section_title text,                        -- detected heading for this chunk
  meta jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_chunks_doc on public.chunks(doc_id);

-- IVFFlat index for fast similarity search.
-- NOTE: IVFFlat requires rows to exist before building the index.
-- For small datasets (<10k chunks) this still works, just less optimized.
-- For production, rebuild the index after bulk ingestion:
--   REINDEX INDEX idx_chunks_embedding;
create index if not exists idx_chunks_embedding
  on public.chunks using ivfflat (embedding vector_cosine_ops)
  with (lists = 100);

-- ============================================================
-- Ingestion jobs (so UI can show progress)
-- ============================================================
create table if not exists public.ingest_jobs (
  id uuid primary key,
  doc_id uuid not null references public.documents(id) on delete cascade,
  status text not null check (status in ('queued','processing','done','failed')),
  detail jsonb not null default '{}'::jsonb,
  error text,
  started_at timestamptz,
  finished_at timestamptz,
  created_at timestamptz not null default now()
);

-- ============================================================
-- Minimal party/campaign scaffolding (expanded in Stage 1)
-- ============================================================
create table if not exists public.parties (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  password_hash text,  -- bcrypt hash (later)
  created_at timestamptz not null default now()
);

create table if not exists public.campaigns (
  id uuid primary key default uuid_generate_v4(),
  party_id uuid references public.parties(id) on delete cascade,
  name text not null,
  state jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- ============================================================
-- Helper function: semantic search over chunks
-- Usage:
--   select * from match_chunks('your query embedding as vector', 5, 0.7);
-- ============================================================
create or replace function match_chunks(
  query_embedding vector(1536),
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
  where 1 - (chunks.embedding <=> query_embedding) > match_threshold
  order by chunks.embedding <=> query_embedding
  limit match_count;
$$;

-- ============================================================
-- RLS (templates)
-- For Stage 0, ingestion endpoints use service role key (bypass RLS).
-- When you add Auth + multi-tenant access, tighten these policies.
-- ============================================================
alter table public.documents enable row level security;
alter table public.document_pages enable row level security;
alter table public.chunks enable row level security;
alter table public.ingest_jobs enable row level security;
alter table public.parties enable row level security;
alter table public.campaigns enable row level security;

-- Placeholder: allow service role full access, deny anon.
-- Expand these when you add Supabase Auth.
