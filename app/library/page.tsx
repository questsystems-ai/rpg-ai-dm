"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";

// ── Artist name lookup (id → display name) ───────────────────────────────────
// Mirrors the artist database in page.tsx so the filter shows readable names.
const ARTIST_NAMES: Record<string, string> = {
  // Comics
  "kirby": "Jack Kirby", "neal-adams": "Neal Adams", "frank-miller": "Frank Miller",
  "jim-lee": "Jim Lee", "mcfarlane": "Todd McFarlane", "eastman-laird": "Eastman & Laird",
  "elfquest": "Wendy Pini / Elfquest", "sienkiewicz": "Bill Sienkiewicz",
  "mignola": "Mike Mignola", "dave-gibbons": "Dave Gibbons",
  // Anime
  "miyazaki": "Hayao Miyazaki", "shirow": "Masamune Shirow", "mikimoto": "Haruhiko Mikimoto",
  "toriyama": "Akira Toriyama", "otomo": "Katsuhiro Otomo", "clamp": "CLAMP",
  "yoshida": "Akihiko Yoshida", "amano": "Yoshitaka Amano",
  // (existing entries below)
  elmore: "Larry Elmore", caldwell: "Clyde Caldwell", easley: "Jeff Easley",
  brom: "Brom", frazetta: "Frank Frazetta", parkinson: "Keith Parkinson",
  vallejo: "Boris Vallejo", lockwood: "Todd Lockwood", diterlizzi: "Tony DiTerlizzi",
  rackham: "Arthur Rackham", blanche: "John Blanche", kopinski: "Karl Kopinski",
  gallagher: "Dave Gallagher", "adrian-smith": "Adrian Smith",
  "wayne-england": "Wayne England", langley: "Clint Langley",
  "diego-gisbert": "Diego Gisbert Llorens", burns: "Jim Burns",
  "chris-moore": "Chris Moore", beksinski: "Zdzisław Beksiński",
  "roger-dean": "Roger Dean", "chris-foss": "Chris Foss",
  whelan: "Michael Whelan", "ian-miller": "Ian Miller", gimenez: "Juan Giménez",
  giger: "H.R. Giger", sanjulian: "Manuel Sanjulián",
  hildebrandts: "Brothers Hildebrandt", dore: "Gustave Doré",
  simonson: "Walt Simonson", klimt: "Gustav Klimt",
  "geoff-taylor": "Geoff Taylor",
  // Photo & Film
  "photorealistic": "Photorealistic",
  "avedon": "Richard Avedon", "irving-penn": "Irving Penn",
  "herb-ritts": "Herb Ritts", "annie-leibovitz": "Annie Leibovitz",
  "helmut-newton": "Helmut Newton", "peter-lindbergh": "Peter Lindbergh",
  "roger-deakins": "Roger Deakins", "lubezki": "Emmanuel Lubezki",
  "wally-pfister": "Wally Pfister", "james-cameron": "James Cameron",
  "ridley-scott": "Ridley Scott", "denis-villeneuve": "Denis Villeneuve",
  // Game Art
  "pixel-art": "Pixel Art", "concept-art-classic": "Classic Concept Art",
  "warcraft-blizzard": "Blizzard / Warcraft", "diablo-gothic": "Diablo / Gothic",
  "final-fantasy-cgi": "Final Fantasy CGI", "fromsoftware": "FromSoftware / Soulsborne",
  "league-of-legends": "League of Legends", "god-of-war": "God of War",
  "unreal-engine-5": "Unreal Engine 5", "cyberpunk-2077": "Cyberpunk 2077",
  "horizon-guerrilla": "Horizon / Guerrilla", "concept-art-modern": "AAA Concept Art",
  // Realm-specific
  "julie-bell": "Julie Bell", "luis-royo": "Luis Royo",
  "dorian-cleavenger": "Dorian Cleavenger", "stephanie-law": "Stephanie Pui-Mun Law",
  "kinuko-craft": "Kinuko Y. Craft", "waterhouse": "John William Waterhouse",
  "mucha": "Alphonse Mucha", "leighton": "Edmund Blair Leighton",
  "sargent": "John Singer Sargent",
};

type Generation = {
  id: string; created_at: number; type: "image" | "video";
  prompt: string; negative_prompt: string; model: string;
  artist_ids: string[]; vibe_ids: string[]; recraft_style: string;
  width: number; height: number; steps: number; cfg: number; seed: number;
  face_swapped: boolean; approximate_cost: number | null; video_model: string; video_prompt: string; duration: number;
  file_path: string; file_size: number; original_url: string;
  starred: boolean; tags: string[]; notes: string; pushed_to_supabase: boolean;
};

function fileUrl(rec: Generation): string {
  return `/api/library/file/${rec.file_path.replace("forge-output/", "")}`;
}
function formatBytes(b: number): string {
  if (!b) return "";
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(0)}KB`;
  return `${(b / (1024 * 1024)).toFixed(1)}MB`;
}
function formatDate(ms: number): string {
  return new Date(ms).toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

// ── Star button (standalone, so card re-renders without closing detail) ───────
function StarBtn({ starred, onToggle }: { starred: boolean; onToggle: () => void }) {
  return (
    <button className={`lib-star-btn ${starred ? "starred" : ""}`} onClick={onToggle} title={starred ? "Unstar" : "Star"}>
      {starred ? "★" : "☆"}
    </button>
  );
}

// ── Detail Panel ─────────────────────────────────────────────────────────────
function DetailPanel({ rec, onClose, onUpdate, onDelete }: {
  rec: Generation; onClose: () => void;
  onUpdate: (id: string, patch: any) => void;
  onDelete: (id: string) => void;
}) {
  const [notes,    setNotes]    = useState(rec.notes   || "");
  const [tagInput, setTagInput] = useState("");
  const [tags,     setTags]     = useState<string[]>(rec.tags || []);
  const [saving,   setSaving]   = useState(false);
  const isVideo = rec.type === "video";

  async function save() {
    setSaving(true);
    await fetch(`/api/library/records/${rec.id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notes, tags }),
    });
    onUpdate(rec.id, { notes, tags });
    setSaving(false);
  }

  function addTag() {
    const t = tagInput.trim().toLowerCase().replace(/[^a-z0-9-]/g, "-");
    if (!t || tags.includes(t)) return;
    setTags(prev => [...prev, t]);
    setTagInput("");
  }

  const url = fileUrl(rec);
  const artistNames = (rec.artist_ids || []).map(id => ARTIST_NAMES[id] || id);

  return (
    <div className="lib-detail-backdrop" onClick={onClose}>
      <div className="lib-detail" onClick={e => e.stopPropagation()}>
        <button className="lib-detail-close" onClick={onClose}>✕</button>

        <div className="lib-detail-media">
          {isVideo
            ? <video src={url} controls autoPlay loop className="lib-detail-video" />
            : <img src={url} alt="" className="lib-detail-img" />}
        </div>

        <div className="lib-detail-body">
          {/* Meta chips */}
          <div className="lib-detail-meta">
            <span className="lib-chip lib-chip-blue">{rec.model}</span>
            {rec.seed > 0   && <span className="lib-chip">Seed {rec.seed}</span>}
            {rec.width > 0  && <span className="lib-chip">{rec.width}×{rec.height}</span>}
            {rec.steps > 0  && <span className="lib-chip">{rec.steps} steps</span>}
            {rec.cfg > 0    && <span className="lib-chip">CFG {rec.cfg}</span>}
            {rec.face_swapped && <span className="lib-chip lib-chip-green">📷 Face Grafted</span>}
            {rec.approximate_cost != null && <span className="lib-chip lib-chip-green">${rec.approximate_cost.toFixed(3)}</span>}
            {isVideo && rec.video_model && <span className="lib-chip lib-chip-purple">{rec.video_model} · {rec.duration}s</span>}
            <span className="lib-chip">{formatBytes(rec.file_size)}</span>
            <span className="lib-chip lib-chip-time">{formatDate(rec.created_at)}</span>
          </div>

          {/* Artist styles */}
          {artistNames.length > 0 && (
            <div className="lib-detail-section">
              <div className="lib-section-label">Artist Style</div>
              <div className="lib-chip-row">
                {artistNames.map((name, i) => (
                  <span key={i} className="lib-chip lib-chip-gold">{name}</span>
                ))}
                {(rec.vibe_ids || []).map(v => (
                  <span key={v} className="lib-chip">{v}</span>
                ))}
              </div>
            </div>
          )}

          {/* Prompt */}
          <div className="lib-detail-section">
            <div className="lib-section-label">Prompt</div>
            <div className="lib-prompt-box">{rec.prompt}</div>
            <button className="lib-copy-btn" onClick={() => navigator.clipboard.writeText(rec.prompt)}>
              Copy prompt
            </button>
          </div>

          {/* Motion prompt for videos */}
          {isVideo && rec.video_prompt && (
            <div className="lib-detail-section">
              <div className="lib-section-label">Motion Prompt</div>
              <div className="lib-prompt-box lib-prompt-purple">{rec.video_prompt}</div>
            </div>
          )}

          {/* Negative prompt */}
          {rec.negative_prompt && (
            <div className="lib-detail-section">
              <div className="lib-section-label">Negative Prompt</div>
              <div className="lib-prompt-box lib-prompt-dim">{rec.negative_prompt}</div>
            </div>
          )}

          {/* Tags */}
          <div className="lib-detail-section">
            <div className="lib-section-label">Tags</div>
            <div className="lib-tag-row">
              {tags.map(t => (
                <span key={t} className="lib-tag">
                  {t}
                  <button className="lib-tag-x" onClick={() => setTags(p => p.filter(x => x !== t))}>✕</button>
                </span>
              ))}
              <input className="lib-tag-input" value={tagInput}
                onChange={e => setTagInput(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter" || e.key === ",") { e.preventDefault(); addTag(); }}}
                placeholder="add tag…" />
            </div>
          </div>

          {/* Notes */}
          <div className="lib-detail-section">
            <div className="lib-section-label">Notes <span className="lib-dim">— what worked, what to try next</span></div>
            <textarea className="lib-notes" value={notes} onChange={e => setNotes(e.target.value)} rows={3}
              placeholder="E.g. 'FLUX Pro + Brom + Dark vibe nails the grimdark look, try with Heroic next…'" />
          </div>

          {/* Actions */}
          <div className="lib-detail-actions">
            <button className="lib-btn lib-btn-save" onClick={save} disabled={saving}>
              {saving ? "Saving…" : "💾 Save Notes & Tags"}
            </button>
            <a href={url} download={rec.file_path.split("/").pop()} className="lib-btn">
              ⬇ Download
            </a>
            <button className="lib-btn lib-btn-danger"
              onClick={() => { if (confirm("Delete this record and file from disk?")) onDelete(rec.id); }}>
              🗑 Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function LibraryPage() {
  const [records,       setRecords]       = useState<Generation[]>([]);
  const [total,         setTotal]         = useState(0);
  const [models,        setModels]        = useState<string[]>([]);
  const [artists,       setArtists]       = useState<string[]>([]);
  const [loading,       setLoading]       = useState(true);
  const [search,        setSearch]        = useState("");
  const [filterModel,   setFilterModel]   = useState("");
  const [filterArtist,  setFilterArtist]  = useState("");
  const [filterType,    setFilterType]    = useState("");
  const [filterStarred, setFilterStarred] = useState(false);
  const [selected,      setSelected]      = useState<Generation | null>(null);
  const [page,          setPage]          = useState(0);
  const PER_PAGE    = 60;
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const load = useCallback(async (pg = 0) => {
    setLoading(true);
    const params = new URLSearchParams({ limit: String(PER_PAGE), offset: String(pg * PER_PAGE) });
    if (search)        params.set("search",  search);
    if (filterModel)   params.set("model",   filterModel);
    if (filterArtist)  params.set("artist",  filterArtist);
    if (filterType)    params.set("type",    filterType);
    if (filterStarred) params.set("starred", "1");

    const res  = await fetch(`/api/library/records?${params}`);
    const data = await res.json();
    setRecords(data.records || []);
    setTotal(data.total    || 0);
    setModels(data.models  || []);
    setArtists(data.artists || []);
    setLoading(false);
  }, [search, filterModel, filterArtist, filterType, filterStarred]);

  useEffect(() => {
    if (searchTimer.current) clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => { setPage(0); load(0); }, 300);
  }, [search, filterModel, filterArtist, filterType, filterStarred, load]);

  function handleUpdate(id: string, patch: any) {
    setRecords(prev => prev.map(r => r.id === id ? { ...r, ...patch } : r));
    setSelected(prev => (prev?.id === id ? { ...prev, ...patch } : prev));
  }

  async function toggleStar(id: string, current: boolean) {
    await fetch(`/api/library/records/${id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ starred: !current }),
    });
    handleUpdate(id, { starred: !current });
  }

  function handleDelete(id: string) {
    fetch(`/api/library/records/${id}`, { method: "DELETE" });
    setRecords(prev => prev.filter(r => r.id !== id));
    setSelected(null);
    setTotal(prev => prev - 1);
  }

  function clearFilters() {
    setSearch(""); setFilterModel(""); setFilterArtist("");
    setFilterType(""); setFilterStarred(false);
  }

  const hasFilters = !!(search || filterModel || filterArtist || filterType || filterStarred);
  const totalPages = Math.ceil(total / PER_PAGE);

  return (
    <>
      <style>{CSS}</style>
      <main className="lib">
        <div className="lib-container">

          {/* Header */}
          <header className="lib-header">
            <div className="lib-header-left">
              <span className="lib-header-rune">📚</span>
              <div>
                <h1>Forge Library</h1>
                <p>Local-only · {total} generation{total !== 1 ? "s" : ""} · never synced until curated</p>
              </div>
            </div>
            <a href="/playground" className="lib-back-btn">← Back to Forge</a>
          </header>

          {/* Filter bar */}
          <div className="lib-filterbar">
            <input className="lib-search" value={search} onChange={e => setSearch(e.target.value)}
              placeholder="🔍 Search prompts, notes…" />

            <select className="lib-sel" value={filterModel} onChange={e => setFilterModel(e.target.value)}>
              <option value="">All models</option>
              {models.map(m => <option key={m} value={m}>{m}</option>)}
            </select>

            <select className="lib-sel lib-sel-artist" value={filterArtist} onChange={e => setFilterArtist(e.target.value)}>
              <option value="">All artists</option>
              {artists.map(id => (
                <option key={id} value={id}>{ARTIST_NAMES[id] || id}</option>
              ))}
            </select>

            <div className="lib-type-toggle">
              {(["", "image", "video"] as const).map(t => (
                <button key={t} className={`lib-type-btn ${filterType === t ? "active" : ""}`}
                  onClick={() => setFilterType(t)}>
                  {t === "" ? "All" : t === "image" ? "🖼 Images" : "🎬 Videos"}
                </button>
              ))}
            </div>

            <button className={`lib-star-filter ${filterStarred ? "active" : ""}`}
              onClick={() => setFilterStarred(s => !s)}>
              {filterStarred ? "★" : "☆"} Starred
            </button>

            {hasFilters && (
              <button className="lib-clear-btn" onClick={clearFilters}>✕ Clear</button>
            )}

            <span className="lib-count">{total} result{total !== 1 ? "s" : ""}</span>
          </div>

          {/* Active filter chips */}
          {hasFilters && (
            <div className="lib-active-filters">
              {filterModel  && <span className="lib-af-chip lib-chip-blue">{filterModel} <button onClick={() => setFilterModel("")}>✕</button></span>}
              {filterArtist && <span className="lib-af-chip lib-chip-gold">{ARTIST_NAMES[filterArtist] || filterArtist} <button onClick={() => setFilterArtist("")}>✕</button></span>}
              {filterType   && <span className="lib-af-chip">{filterType} <button onClick={() => setFilterType("")}>✕</button></span>}
              {filterStarred && <span className="lib-af-chip lib-chip-gold">★ starred <button onClick={() => setFilterStarred(false)}>✕</button></span>}
              {search       && <span className="lib-af-chip">"{search}" <button onClick={() => setSearch("")}>✕</button></span>}
            </div>
          )}

          {/* Grid */}
          {loading ? (
            <div className="lib-loading"><span className="spin-lg">◌</span></div>
          ) : records.length === 0 ? (
            <div className="lib-empty">
              <span className="lib-empty-icon">🏺</span>
              <p>{hasFilters
                ? "No results match your filters."
                : "No generations saved yet. Generate something and click 'Save to Library'."}</p>
              {hasFilters && <button className="lib-btn" onClick={clearFilters}>Clear filters</button>}
            </div>
          ) : (
            <div className="lib-grid">
              {records.map(rec => (
                <div key={rec.id} className="lib-card">
                  <div className="lib-card-media" onClick={() => setSelected(rec)}>
                    {rec.type === "video"
                      ? <video src={fileUrl(rec)} muted loop className="lib-card-img"
                          onMouseOver={e => (e.currentTarget as HTMLVideoElement).play()}
                          onMouseOut={e => { const v = e.currentTarget as HTMLVideoElement; v.pause(); v.currentTime = 0; }} />
                      : <img src={fileUrl(rec)} alt="" className="lib-card-img" loading="lazy" />}
                    {rec.type === "video" && <span className="lib-card-video-badge">▶</span>}
                  </div>

                  <div className="lib-card-foot">
                    <div className="lib-card-top-row">
                      <span className="lib-card-model">{rec.model}</span>
                      <StarBtn starred={rec.starred} onToggle={() => toggleStar(rec.id, rec.starred)} />
                    </div>
                    <span className="lib-card-date">{formatDate(rec.created_at)}</span>

                    {(rec.artist_ids || []).length > 0 && (
                      <div className="lib-card-artists">
                        {rec.artist_ids.slice(0, 2).map(id => (
                          <button key={id} className="lib-card-artist-pill"
                            onClick={() => setFilterArtist(id)}>
                            {ARTIST_NAMES[id] || id}
                          </button>
                        ))}
                        {rec.artist_ids.length > 2 && (
                          <span className="lib-card-artist-pill lib-pill-more">+{rec.artist_ids.length - 2}</span>
                        )}
                      </div>
                    )}

                    {(rec.tags || []).length > 0 && (
                      <div className="lib-card-tags">
                        {rec.tags.slice(0, 3).map(t => <span key={t} className="lib-card-tag">{t}</span>)}
                      </div>
                    )}

                    <p className="lib-card-prompt" onClick={() => setSelected(rec)}>
                      {rec.prompt.slice(0, 90)}{rec.prompt.length > 90 ? "…" : ""}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="lib-pagination">
              <button className="lib-page-btn" onClick={() => { const p = page - 1; setPage(p); load(p); }} disabled={page === 0}>← Prev</button>
              <span className="lib-page-info">Page {page + 1} / {totalPages}</span>
              <button className="lib-page-btn" onClick={() => { const p = page + 1; setPage(p); load(p); }} disabled={page >= totalPages - 1}>Next →</button>
            </div>
          )}

        </div>

        {selected && (
          <DetailPanel rec={selected} onClose={() => setSelected(null)}
            onUpdate={handleUpdate} onDelete={handleDelete} />
        )}
      </main>
    </>
  );
}

// ── Styles ───────────────────────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=Crimson+Text:ital,wght@0,400;0,600;1,400&family=IBM+Plex+Mono:wght@400;500&display=swap');
  :root {
    --bg: #090c11; --surf: #0d1117; --surf2: #111823;
    --b1: #1a2230; --b2: #243040;
    --gold: #c9a84c; --gold2: rgba(201,168,76,0.15);
    --blue: #58a6ff; --text: #c9d1d9; --muted: #50606e;
    --danger: #f85149; --green: #56d364; --purple: #a78bfa;
  }
  @keyframes spin { to { transform: rotate(360deg); } }
  .spin-lg { display: inline-block; animation: spin 1.5s linear infinite; font-size: 36px; color: var(--blue); opacity: 0.4; }

  .lib { min-height: 100vh; padding: 24px 24px 80px; background: var(--bg); color: var(--text); font-family: 'Crimson Text', serif; }
  .lib-container { max-width: 1600px; margin: 0 auto; }

  /* Header */
  .lib-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; flex-wrap: wrap; gap: 12px; }
  .lib-header-left { display: flex; align-items: center; gap: 14px; }
  .lib-header-rune { font-size: 34px; opacity: 0.5; }
  .lib-header h1 { font-family: 'Cinzel', serif; font-size: 24px; font-weight: 700; color: var(--gold); margin: 0; }
  .lib-header p { font-size: 12px; color: var(--muted); margin: 3px 0 0; font-style: italic; }
  .lib-back-btn { padding: 8px 16px; border: 1px solid var(--b2); border-radius: 8px; color: var(--muted); font-size: 13px; text-decoration: none; transition: all 0.15s; }
  .lib-back-btn:hover { color: var(--text); border-color: var(--b2); background: var(--surf2); }

  /* Filter bar */
  .lib-filterbar { display: flex; gap: 8px; margin-bottom: 10px; flex-wrap: wrap; align-items: center; }
  .lib-search { flex: 1; min-width: 180px; padding: 8px 12px; border: 1px solid var(--b1); border-radius: 8px; background: var(--surf2); color: var(--text); font-family: 'Crimson Text', serif; font-size: 14px; outline: none; }
  .lib-search:focus { border-color: var(--b2); }
  .lib-sel { padding: 8px 10px; border: 1px solid var(--b1); border-radius: 8px; background: var(--surf2); color: var(--text); font-family: 'Crimson Text', serif; font-size: 13px; outline: none; cursor: pointer; max-width: 160px; }
  .lib-sel-artist { max-width: 180px; }

  .lib-type-toggle { display: flex; border: 1px solid var(--b1); border-radius: 8px; overflow: hidden; }
  .lib-type-btn { padding: 7px 12px; border: none; background: transparent; color: var(--muted); font-size: 12px; cursor: pointer; font-family: 'IBM Plex Mono', monospace; transition: all 0.15s; border-right: 1px solid var(--b1); }
  .lib-type-btn:last-child { border-right: none; }
  .lib-type-btn:hover { color: var(--text); background: var(--surf2); }
  .lib-type-btn.active { color: var(--blue); background: rgba(88,166,255,0.08); }

  .lib-star-filter { padding: 7px 14px; border: 1px solid var(--b1); border-radius: 8px; background: transparent; color: var(--muted); font-size: 13px; cursor: pointer; font-family: 'Crimson Text', serif; transition: all 0.15s; }
  .lib-star-filter:hover { color: var(--gold); }
  .lib-star-filter.active { color: var(--gold); border-color: rgba(201,168,76,0.4); background: var(--gold2); }
  .lib-clear-btn { padding: 7px 12px; border: 1px solid rgba(248,81,73,0.25); border-radius: 8px; background: transparent; color: var(--danger); font-size: 12px; cursor: pointer; font-family: 'IBM Plex Mono', monospace; }
  .lib-count { font-family: 'IBM Plex Mono', monospace; font-size: 11px; color: var(--muted); margin-left: auto; white-space: nowrap; }

  /* Active filter chips */
  .lib-active-filters { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 14px; }
  .lib-af-chip { display: flex; align-items: center; gap: 5px; padding: 3px 10px; border-radius: 20px; border: 1px solid var(--b2); background: var(--surf2); font-family: 'IBM Plex Mono', monospace; font-size: 11px; color: var(--muted); }
  .lib-af-chip button { background: none; border: none; color: var(--muted); cursor: pointer; font-size: 10px; padding: 0; }
  .lib-af-chip button:hover { color: var(--danger); }

  /* Loading / empty */
  .lib-loading { display: flex; align-items: center; justify-content: center; height: 300px; }
  .lib-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px; height: 300px; text-align: center; }
  .lib-empty-icon { font-size: 60px; opacity: 0.1; }
  .lib-empty p { color: var(--muted); max-width: 420px; line-height: 1.6; }

  /* Grid */
  .lib-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 10px; }
  .lib-card { border: 1px solid var(--b1); border-radius: 10px; background: var(--surf); overflow: hidden; display: flex; flex-direction: column; transition: border-color 0.15s; }
  .lib-card:hover { border-color: var(--b2); }
  .lib-card-media { aspect-ratio: 4/5; overflow: hidden; background: var(--surf2); cursor: pointer; position: relative; }
  .lib-card-img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform 0.2s; }
  .lib-card:hover .lib-card-img { transform: scale(1.02); }
  .lib-card-video-badge { position: absolute; bottom: 6px; left: 6px; padding: 2px 7px; border-radius: 4px; background: rgba(0,0,0,0.75); color: var(--purple); font-size: 9px; font-family: 'IBM Plex Mono', monospace; font-weight: 700; pointer-events: none; }

  .lib-card-foot { padding: 8px 10px; display: flex; flex-direction: column; gap: 4px; }
  .lib-card-top-row { display: flex; align-items: center; justify-content: space-between; }
  .lib-card-model { font-family: 'IBM Plex Mono', monospace; font-size: 9px; color: var(--blue); text-transform: uppercase; letter-spacing: 0.5px; }
  .lib-card-date { font-size: 10px; color: var(--muted); }

  /* Artist pills on card — clickable to filter */
  .lib-card-artists { display: flex; flex-wrap: wrap; gap: 3px; margin-top: 2px; }
  .lib-card-artist-pill {
    padding: 1px 6px; border-radius: 10px; border: 1px solid rgba(201,168,76,0.25);
    background: rgba(201,168,76,0.07); color: #8a7040; font-size: 9px;
    font-family: 'IBM Plex Mono', monospace; cursor: pointer; transition: all 0.1s;
  }
  .lib-card-artist-pill:hover { border-color: rgba(201,168,76,0.5); color: var(--gold); background: rgba(201,168,76,0.12); }
  .lib-pill-more { cursor: default; color: var(--muted); border-color: var(--b1); background: transparent; }

  .lib-card-tags { display: flex; flex-wrap: wrap; gap: 3px; }
  .lib-card-tag { padding: 1px 5px; border-radius: 10px; border: 1px solid rgba(167,139,250,0.25); background: rgba(167,139,250,0.06); color: var(--purple); font-size: 9px; font-family: 'IBM Plex Mono', monospace; }
  .lib-card-prompt { font-size: 11px; color: var(--muted); margin: 2px 0 0; line-height: 1.4; font-style: italic; cursor: pointer; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }

  /* Star button on card */
  .lib-star-btn { background: none; border: none; cursor: pointer; font-size: 16px; color: var(--muted); padding: 0; line-height: 1; transition: color 0.1s; }
  .lib-star-btn:hover, .lib-star-btn.starred { color: var(--gold); }

  /* Pagination */
  .lib-pagination { display: flex; align-items: center; justify-content: center; gap: 16px; margin-top: 32px; }
  .lib-page-btn { padding: 8px 18px; border: 1px solid var(--b1); border-radius: 8px; background: var(--surf2); color: var(--muted); font-size: 13px; cursor: pointer; font-family: 'Crimson Text', serif; transition: all 0.15s; }
  .lib-page-btn:hover:not(:disabled) { color: var(--text); border-color: var(--b2); }
  .lib-page-btn:disabled { opacity: 0.3; cursor: default; }
  .lib-page-info { font-family: 'IBM Plex Mono', monospace; font-size: 11px; color: var(--muted); }

  /* Chips (shared) */
  .lib-chip { padding: 2px 8px; border: 1px solid var(--b2); border-radius: 20px; font-size: 11px; color: var(--muted); font-family: 'IBM Plex Mono', monospace; background: var(--surf2); }
  .lib-chip-blue   { color: var(--blue);   border-color: rgba(88,166,255,0.3);   background: rgba(88,166,255,0.06); }
  .lib-chip-gold   { color: var(--gold);   border-color: rgba(201,168,76,0.3);   background: rgba(201,168,76,0.06); }
  .lib-chip-green  { color: var(--green);  border-color: rgba(86,211,100,0.3);   background: rgba(86,211,100,0.06); }
  .lib-chip-purple { color: var(--purple); border-color: rgba(167,139,250,0.3);  background: rgba(167,139,250,0.06); }
  .lib-chip-time   { margin-left: auto; }
  .lib-chip-row { display: flex; flex-wrap: wrap; gap: 5px; }
  .lib-af-chip.lib-chip-blue   { color: var(--blue);  border-color: rgba(88,166,255,0.3); }
  .lib-af-chip.lib-chip-gold   { color: var(--gold);  border-color: rgba(201,168,76,0.3); }

  /* Detail panel */
  .lib-detail-backdrop { position: fixed; inset: 0; background: rgba(0,0,0,0.88); z-index: 1000; display: flex; align-items: center; justify-content: center; padding: 20px; }
  .lib-detail { position: relative; background: var(--surf); border: 1px solid var(--b2); border-radius: 16px; max-width: 920px; width: 100%; max-height: 92vh; overflow-y: auto; display: grid; grid-template-columns: 1fr 1fr; }
  .lib-detail-close { position: absolute; top: 12px; right: 14px; background: none; border: none; color: var(--muted); font-size: 18px; cursor: pointer; z-index: 10; padding: 4px 8px; border-radius: 4px; }
  .lib-detail-close:hover { color: var(--text); background: var(--surf2); }
  .lib-detail-media { position: sticky; top: 0; background: #000; display: flex; align-items: center; justify-content: center; min-height: 300px; border-radius: 16px 0 0 16px; overflow: hidden; max-height: 92vh; }
  .lib-detail-img, .lib-detail-video { max-width: 100%; max-height: 90vh; object-fit: contain; display: block; }
  .lib-detail-body { padding: 20px 22px; display: flex; flex-direction: column; gap: 14px; overflow-y: auto; }
  .lib-detail-meta { display: flex; flex-wrap: wrap; gap: 5px; align-items: center; }
  .lib-detail-section { display: flex; flex-direction: column; gap: 5px; }
  .lib-section-label { font-family: 'IBM Plex Mono', monospace; font-size: 9px; text-transform: uppercase; letter-spacing: 0.8px; color: var(--muted); }
  .lib-dim { text-transform: none; letter-spacing: 0; font-style: italic; }

  .lib-prompt-box { font-size: 12px; font-family: 'IBM Plex Mono', monospace; line-height: 1.6; background: var(--surf2); padding: 8px 10px; border-radius: 6px; color: var(--text); border: 1px solid var(--b1); word-break: break-word; white-space: pre-wrap; }
  .lib-prompt-purple { border-color: rgba(167,139,250,0.2); background: rgba(167,139,250,0.05); color: #c4b5fd; }
  .lib-prompt-dim { color: var(--muted); }
  .lib-copy-btn { align-self: flex-start; padding: 3px 10px; border: 1px solid var(--b2); border-radius: 6px; background: transparent; color: var(--muted); font-size: 11px; cursor: pointer; font-family: 'IBM Plex Mono', monospace; transition: all 0.15s; }
  .lib-copy-btn:hover { color: var(--text); }

  .lib-tag-row { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
  .lib-tag { display: flex; align-items: center; gap: 4px; padding: 3px 8px; border: 1px solid rgba(167,139,250,0.3); border-radius: 20px; background: rgba(167,139,250,0.07); color: var(--purple); font-size: 11px; font-family: 'IBM Plex Mono', monospace; }
  .lib-tag-x { background: none; border: none; color: var(--purple); cursor: pointer; padding: 0; font-size: 10px; opacity: 0.7; }
  .lib-tag-x:hover { opacity: 1; }
  .lib-tag-input { padding: 3px 8px; border: 1px dashed var(--b2); border-radius: 20px; background: transparent; color: var(--text); font-size: 11px; font-family: 'IBM Plex Mono', monospace; outline: none; width: 100px; }

  .lib-notes { width: 100%; padding: 8px 10px; border: 1px solid var(--b1); border-radius: 6px; background: var(--surf2); color: var(--text); font-family: 'Crimson Text', serif; font-size: 13px; resize: vertical; outline: none; box-sizing: border-box; line-height: 1.5; }
  .lib-notes:focus { border-color: var(--b2); }

  .lib-detail-actions { display: flex; flex-wrap: wrap; gap: 8px; padding-top: 4px; }
  .lib-btn { padding: 8px 14px; border: 1px solid var(--b2); border-radius: 6px; background: transparent; color: var(--muted); font-size: 13px; cursor: pointer; text-decoration: none; font-family: 'Crimson Text', serif; transition: all 0.15s; }
  .lib-btn:hover { color: var(--text); border-color: #3a4a5a; }
  .lib-btn-save   { color: var(--blue);   border-color: rgba(88,166,255,0.3); }
  .lib-btn-save:hover   { background: rgba(88,166,255,0.08); }
  .lib-btn-danger { color: var(--danger); border-color: rgba(248,81,73,0.3); }
  .lib-btn-danger:hover { background: rgba(248,81,73,0.08); }

  @media (max-width: 720px) {
    .lib-detail { grid-template-columns: 1fr; }
    .lib-detail-media { border-radius: 16px 16px 0 0; min-height: 200px; max-height: 300px; }
    .lib-sel-artist { max-width: 140px; }
  }
`;
