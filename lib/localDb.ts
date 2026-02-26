/**
 * lib/localDb.ts
 * 
 * Local SQLite database for the Image Forge generation library.
 * File lives at .local-db/forge.db — gitignored, never goes to GitHub or Supabase
 * until you explicitly push curated records.
 * 
 * Uses better-sqlite3 (synchronous — fine for local dev tool).
 * Install: npm install better-sqlite3 && npm install -D @types/better-sqlite3
 */

import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

const DB_DIR  = path.join(process.cwd(), ".local-db");
const DB_PATH = path.join(DB_DIR, "forge.db");

// Ensure the directory exists
if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true });

let _db: Database.Database | null = null;

function getDb(): Database.Database {
  if (_db) return _db;
  _db = new Database(DB_PATH);
  _db.pragma("journal_mode = WAL");
  _db.pragma("foreign_keys = ON");
  initSchema(_db);
  return _db;
}

function initSchema(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS generations (
      id                  TEXT    PRIMARY KEY,
      created_at          INTEGER NOT NULL,
      type                TEXT    NOT NULL DEFAULT 'image',  -- 'image' | 'video'

      -- Prompt / generation params
      prompt              TEXT,
      negative_prompt     TEXT,
      model               TEXT,
      artist_ids          TEXT,   -- JSON array of artist ids
      vibe_ids            TEXT,   -- JSON array of vibe ids
      recraft_style       TEXT,
      width               INTEGER,
      height              INTEGER,
      steps               INTEGER,
      cfg                 REAL,
      seed                INTEGER,
      face_swapped        INTEGER DEFAULT 0,
      approximate_cost    REAL,

      -- Video-specific
      video_model         TEXT,
      video_prompt        TEXT,
      duration            INTEGER,
      source_image_urls   TEXT    DEFAULT '[]',  -- JSON array of image URLs used as input

      -- File on disk
      file_path           TEXT,   -- relative to project root, e.g. forge-output/20260222_flux-dev_1234.png
      file_size           INTEGER,
      original_url        TEXT,   -- original fal CDN URL

      -- Curation
      starred             INTEGER DEFAULT 0,
      tags                TEXT    DEFAULT '[]',  -- JSON array
      notes               TEXT    DEFAULT '',
      pushed_to_supabase  INTEGER DEFAULT 0
    );

    CREATE INDEX IF NOT EXISTS idx_gen_created  ON generations(created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_gen_model    ON generations(model);
    CREATE INDEX IF NOT EXISTS idx_gen_starred  ON generations(starred);
    CREATE INDEX IF NOT EXISTS idx_gen_type     ON generations(type);
  `);

  // Migration: add approximate_cost for existing DBs
  try { db.exec("ALTER TABLE generations ADD COLUMN approximate_cost REAL"); } catch {}
  // Migration: add source_image_urls for existing DBs
  try { db.exec("ALTER TABLE generations ADD COLUMN source_image_urls TEXT DEFAULT '[]'"); } catch {}
}

// ── Types ────────────────────────────────────────────────────────────────────

export type GenerationRecord = {
  id:                 string;
  created_at:         number;
  type:               "image" | "video";
  prompt:             string;
  negative_prompt:    string;
  model:              string;
  artist_ids:         string[];
  vibe_ids:           string[];
  recraft_style:      string;
  width:              number;
  height:             number;
  steps:              number;
  cfg:                number;
  seed:               number;
  face_swapped:       boolean;
  approximate_cost:   number | null;
  video_model:        string;
  video_prompt:       string;
  duration:           number;
  source_image_urls:  string[];
  file_path:          string;
  file_size:          number;
  original_url:       string;
  starred:            boolean;
  tags:               string[];
  notes:              string;
  pushed_to_supabase: boolean;
};

type RawRow = Omit<GenerationRecord, "artist_ids"|"vibe_ids"|"source_image_urls"|"tags"|"starred"|"face_swapped"|"pushed_to_supabase"> & {
  artist_ids: string; vibe_ids: string; source_image_urls: string; tags: string;
  starred: number; face_swapped: number; pushed_to_supabase: number;
};

function deserialize(row: RawRow): GenerationRecord {
  return {
    ...row,
    artist_ids:         JSON.parse(row.artist_ids        || "[]"),
    vibe_ids:           JSON.parse(row.vibe_ids          || "[]"),
    source_image_urls:  JSON.parse(row.source_image_urls || "[]"),
    tags:               JSON.parse(row.tags              || "[]"),
    starred:            Boolean(row.starred),
    face_swapped:       Boolean(row.face_swapped),
    pushed_to_supabase: Boolean(row.pushed_to_supabase),
  };
}

// ── Queries ──────────────────────────────────────────────────────────────────

export type InsertGeneration = Omit<GenerationRecord, "starred"|"tags"|"notes"|"pushed_to_supabase">;

export function insertGeneration(gen: InsertGeneration): GenerationRecord {
  const db = getDb();
  const stmt = db.prepare(`
    INSERT INTO generations (
      id, created_at, type, prompt, negative_prompt, model,
      artist_ids, vibe_ids, recraft_style, width, height, steps, cfg, seed,
      face_swapped, approximate_cost, video_model, video_prompt, duration,
      source_image_urls, file_path, file_size, original_url
    ) VALUES (
      @id, @created_at, @type, @prompt, @negative_prompt, @model,
      @artist_ids, @vibe_ids, @recraft_style, @width, @height, @steps, @cfg, @seed,
      @face_swapped, @approximate_cost, @video_model, @video_prompt, @duration,
      @source_image_urls, @file_path, @file_size, @original_url
    )
  `);

  stmt.run({
    ...gen,
    artist_ids:        JSON.stringify(gen.artist_ids        ?? []),
    vibe_ids:          JSON.stringify(gen.vibe_ids          ?? []),
    source_image_urls: JSON.stringify(gen.source_image_urls ?? []),
    face_swapped:      gen.face_swapped ? 1 : 0,
    approximate_cost:  gen.approximate_cost ?? null,
  });

  return getGenerationById(gen.id)!;
}

export function getGenerationById(id: string): GenerationRecord | null {
  const db = getDb();
  const row = db.prepare("SELECT * FROM generations WHERE id = ?").get(id) as RawRow | undefined;
  return row ? deserialize(row) : null;
}

export function findByOriginalUrl(url: string): GenerationRecord | null {
  const db = getDb();
  const row = db.prepare("SELECT * FROM generations WHERE original_url = ? LIMIT 1").get(url) as RawRow | undefined;
  return row ? deserialize(row) : null;
}

export type ListOptions = {
  search?:  string;
  model?:   string;
  artist?:  string;  // filter by artist id in the artist_ids JSON array
  type?:    "image" | "video";
  starred?: boolean;
  tag?:     string;
  prompt_terms?: string[];  // each term adds AND prompt LIKE '%term%'
  limit?:   number;
  offset?:  number;
};

export function listGenerations(opts: ListOptions = {}): { records: GenerationRecord[]; total: number } {
  const db = getDb();
  const { search, model, type, starred, tag, prompt_terms, limit = 50, offset = 0 } = opts;

  const conditions: string[] = [];
  const params: any[]        = [];

  if (search) {
    conditions.push("(prompt LIKE ? OR notes LIKE ? OR model LIKE ?)");
    const like = `%${search}%`;
    params.push(like, like, like);
  }
  if (model)   { conditions.push("model = ?");   params.push(model);   }
  if (opts.artist) { conditions.push("artist_ids LIKE ?"); params.push(`%"${opts.artist}"%`); }
  if (type)    { conditions.push("type = ?");    params.push(type);    }
  if (starred) { conditions.push("starred = 1"); }
  if (tag)     { conditions.push("tags LIKE ?"); params.push(`%"${tag}"%`); }
  if (prompt_terms?.length) {
    for (const term of prompt_terms) {
      conditions.push("prompt LIKE ?");
      params.push(`%${term}%`);
    }
  }

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

  const total  = (db.prepare(`SELECT COUNT(*) as n FROM generations ${where}`).get(...params) as any).n;
  const rows   = db.prepare(`SELECT * FROM generations ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`)
                   .all(...params, limit, offset) as RawRow[];

  return { records: rows.map(deserialize), total };
}

export function updateGeneration(id: string, patch: Partial<Pick<GenerationRecord, "starred"|"tags"|"notes">>) {
  const db = getDb();
  const updates: string[] = [];
  const params: any[]     = [];

  if (patch.starred  !== undefined) { updates.push("starred = ?"); params.push(patch.starred ? 1 : 0); }
  if (patch.tags     !== undefined) { updates.push("tags = ?");    params.push(JSON.stringify(patch.tags)); }
  if (patch.notes    !== undefined) { updates.push("notes = ?");   params.push(patch.notes); }

  if (updates.length === 0) return;
  params.push(id);
  db.prepare(`UPDATE generations SET ${updates.join(", ")} WHERE id = ?`).run(...params);
}

export function deleteGeneration(id: string): string | null {
  const db = getDb();
  const row = db.prepare("SELECT file_path FROM generations WHERE id = ?").get(id) as { file_path: string } | undefined;
  if (!row) return null;
  db.prepare("DELETE FROM generations WHERE id = ?").run(id);
  return row.file_path;
}

export function getDistinctModels(): string[] {
  const db = getDb();
  return (db.prepare("SELECT DISTINCT model FROM generations WHERE model IS NOT NULL ORDER BY model").all() as any[])
    .map(r => r.model);
}

/**
 * Returns all unique artist IDs that appear in any saved generation.
 * artist_ids is stored as a JSON array string e.g. '["elmore","brom"]'
 * We pull all non-empty values and flatten them client-side.
 */
export function getDistinctArtists(): string[] {
  const db   = getDb();
  const rows = db.prepare(
    "SELECT artist_ids FROM generations WHERE artist_ids IS NOT NULL AND artist_ids != '[]'"
  ).all() as { artist_ids: string }[];

  const seen = new Set<string>();
  for (const row of rows) {
    try {
      const ids: string[] = JSON.parse(row.artist_ids);
      for (const id of ids) if (id) seen.add(id);
    } catch {}
  }
  return [...seen].sort();
}

// ── Aggregation Types & Queries ─────────────────────────────────────────────

export type CostSummary = {
  total_cost: number;
  total_generations: number;
  image_count: number;
  video_count: number;
};

export type ModelBreakdown = {
  model: string;
  type: string;
  count: number;
  total_cost: number;
};

export type DailyCost = {
  date: string;
  count: number;
  total_cost: number;
};

export type MonthlyCost = {
  month: string;
  count: number;
  total_cost: number;
};

export function getCostSummary(): CostSummary {
  const db = getDb();
  const row = db.prepare(`
    SELECT
      COALESCE(SUM(approximate_cost), 0) AS total_cost,
      COUNT(*)                           AS total_generations,
      SUM(CASE WHEN type = 'image' THEN 1 ELSE 0 END) AS image_count,
      SUM(CASE WHEN type = 'video' THEN 1 ELSE 0 END) AS video_count
    FROM generations
  `).get() as any;
  return {
    total_cost: row.total_cost,
    total_generations: row.total_generations,
    image_count: row.image_count,
    video_count: row.video_count,
  };
}

export function getCostByModel(): ModelBreakdown[] {
  const db = getDb();
  return db.prepare(`
    SELECT
      model,
      type,
      COUNT(*)                           AS count,
      COALESCE(SUM(approximate_cost), 0) AS total_cost
    FROM generations
    WHERE model IS NOT NULL
    GROUP BY model, type
    ORDER BY total_cost DESC
  `).all() as ModelBreakdown[];
}

export function getDailyCosts(days: number = 30): DailyCost[] {
  const db = getDb();
  const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
  return db.prepare(`
    SELECT
      DATE(created_at / 1000, 'unixepoch') AS date,
      COUNT(*)                              AS count,
      COALESCE(SUM(approximate_cost), 0)    AS total_cost
    FROM generations
    WHERE created_at >= ?
    GROUP BY date
    ORDER BY date ASC
  `).all(cutoff) as DailyCost[];
}

export function getMonthlyCosts(months: number = 6): MonthlyCost[] {
  const db = getDb();
  const cutoff = Date.now() - months * 30 * 24 * 60 * 60 * 1000;
  return db.prepare(`
    SELECT
      STRFTIME('%Y-%m', created_at / 1000, 'unixepoch') AS month,
      COUNT(*)                                           AS count,
      COALESCE(SUM(approximate_cost), 0)                 AS total_cost
    FROM generations
    WHERE created_at >= ?
    GROUP BY month
    ORDER BY month ASC
  `).all(cutoff) as MonthlyCost[];
}
