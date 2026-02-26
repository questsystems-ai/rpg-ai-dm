"use client";

import React, { useState, useEffect, useCallback } from "react";

// ── Types ────────────────────────────────────────────────────────────────────

type Generation = {
  id: string; created_at: number; type: "image" | "video";
  prompt: string; model: string; artist_ids: string[];
  width: number; height: number; seed: number;
  file_path: string; file_size: number;
  starred: boolean; tags: string[];
  approximate_cost: number | null;
  video_model: string; duration: number;
};

function fileUrl(rec: Generation): string {
  return `/api/library/file/${rec.file_path.replace("forge-output/", "")}`;
}

function formatDate(ms: number): string {
  return new Date(ms).toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

// ── Main ─────────────────────────────────────────────────────────────────────

const PER_PAGE = 80;

export default function GalleryAI() {
  const [records,  setRecords]  = useState<Generation[]>([]);
  const [total,    setTotal]    = useState(0);
  const [loading,  setLoading]  = useState(true);
  const [page,     setPage]     = useState(0);
  const [search,   setSearch]   = useState("");
  const [filterType, setFilterType] = useState<"" | "image" | "video">("");
  const [filterStarred, setFilterStarred] = useState(false);
  const [models,   setModels]   = useState<string[]>([]);
  const [filterModel, setFilterModel] = useState("");
  const [layout,   setLayout]   = useState<"grid" | "masonry">("grid");

  const load = useCallback(async (p = 0) => {
    setLoading(true);
    const params = new URLSearchParams({ limit: String(PER_PAGE), offset: String(p * PER_PAGE) });
    if (search.trim())   params.set("search", search.trim());
    if (filterType)      params.set("type", filterType);
    if (filterStarred)   params.set("starred", "true");
    if (filterModel)     params.set("model", filterModel);
    try {
      const res = await fetch(`/api/library/records?${params}`);
      const data = await res.json();
      setRecords(data.records || []);
      setTotal(data.total || 0);
      if (data.models) setModels(data.models);
    } catch { /* ignore */ }
    setLoading(false);
  }, [search, filterType, filterStarred, filterModel]);

  useEffect(() => { load(page); }, [page, load]);

  // Debounced search
  const [searchBuf, setSearchBuf] = useState("");
  useEffect(() => {
    const t = setTimeout(() => { setSearch(searchBuf); setPage(0); }, 350);
    return () => clearTimeout(t);
  }, [searchBuf]);

  const totalPages = Math.ceil(total / PER_PAGE);
  const hasFilters = !!search || !!filterType || filterStarred || !!filterModel;

  function clearFilters() {
    setSearch(""); setSearchBuf(""); setFilterType(""); setFilterStarred(false); setFilterModel(""); setPage(0);
  }

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <main className="gal">
        <div className="gal-container">

          {/* Header */}
          <header className="gal-header">
            <div className="gal-header-left">
              <span className="gal-rune">🖼</span>
              <div>
                <h1>Gallery AI</h1>
                <p>Click any image or video to open full-size in a new tab</p>
              </div>
            </div>
            <div className="gal-header-right">
              <a href="/playground" className="gal-link">Forge</a>
              <a href="/library" className="gal-link">Library</a>
              <button className={`gal-layout-btn ${layout === "grid" ? "active" : ""}`} onClick={() => setLayout("grid")} title="Grid">▦</button>
              <button className={`gal-layout-btn ${layout === "masonry" ? "active" : ""}`} onClick={() => setLayout("masonry")} title="Masonry">▥</button>
            </div>
          </header>

          {/* Filters */}
          <div className="gal-filterbar">
            <input className="gal-search" type="text" placeholder="Search prompts..."
              value={searchBuf} onChange={e => setSearchBuf(e.target.value)} />

            <select className="gal-sel" value={filterModel} onChange={e => { setFilterModel(e.target.value); setPage(0); }}>
              <option value="">All models</option>
              {models.map(m => <option key={m} value={m}>{m}</option>)}
            </select>

            <div className="gal-type-toggle">
              {(["", "image", "video"] as const).map(t => (
                <button key={t} className={`gal-type-btn ${filterType === t ? "active" : ""}`}
                  onClick={() => { setFilterType(t); setPage(0); }}>
                  {t === "" ? "All" : t === "image" ? "Images" : "Videos"}
                </button>
              ))}
            </div>

            <button className={`gal-star-btn ${filterStarred ? "active" : ""}`}
              onClick={() => { setFilterStarred(s => !s); setPage(0); }}>
              {filterStarred ? "★" : "☆"}
            </button>

            {hasFilters && <button className="gal-clear" onClick={clearFilters}>Clear</button>}
            <span className="gal-count">{total}</span>
          </div>

          {/* Gallery */}
          {loading ? (
            <div className="gal-loading"><span className="gal-spin">◌</span></div>
          ) : records.length === 0 ? (
            <div className="gal-empty">
              <span className="gal-empty-icon">🏺</span>
              <p>{hasFilters ? "No results match filters." : "Nothing saved yet."}</p>
              {hasFilters && <button className="gal-btn" onClick={clearFilters}>Clear filters</button>}
            </div>
          ) : (
            <div className={layout === "masonry" ? "gal-masonry" : "gal-grid"}>
              {records.map(rec => {
                const url = fileUrl(rec);
                const isVideo = rec.type === "video";
                return (
                  <a key={rec.id} className="gal-card" href={url} target="_blank" rel="noopener noreferrer">
                    <div className="gal-card-media">
                      {isVideo
                        ? <video src={url} muted loop preload="metadata" className="gal-card-img"
                            onMouseOver={e => (e.currentTarget as HTMLVideoElement).play()}
                            onMouseOut={e => { const v = e.currentTarget as HTMLVideoElement; v.pause(); v.currentTime = 0; }} />
                        : <img src={url} alt="" className="gal-card-img" loading="lazy" />}
                      {isVideo && <span className="gal-badge-video">▶ VIDEO</span>}
                      {rec.starred && <span className="gal-badge-star">★</span>}
                    </div>
                    <div className="gal-card-info">
                      <span className="gal-card-model">{rec.model}</span>
                      <span className="gal-card-date">{formatDate(rec.created_at)}</span>
                    </div>
                  </a>
                );
              })}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="gal-pagination">
              <button className="gal-page-btn" onClick={() => { setPage(p => p - 1); }} disabled={page === 0}>← Prev</button>
              <span className="gal-page-info">Page {page + 1} / {totalPages}</span>
              <button className="gal-page-btn" onClick={() => { setPage(p => p + 1); }} disabled={page >= totalPages - 1}>Next →</button>
            </div>
          )}

        </div>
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
    --gold: #c9a84c; --blue: #58a6ff; --text: #c9d1d9; --muted: #50606e;
    --danger: #f85149; --green: #56d364; --purple: #a78bfa;
  }

  @keyframes spin { to { transform: rotate(360deg); } }

  .gal { min-height: 100vh; padding: 20px 20px 80px; background: var(--bg); color: var(--text); font-family: 'Crimson Text', serif; }
  .gal-container { max-width: 1800px; margin: 0 auto; }

  /* Header */
  .gal-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; flex-wrap: wrap; gap: 10px; }
  .gal-header-left { display: flex; align-items: center; gap: 12px; }
  .gal-rune { font-size: 30px; opacity: 0.4; }
  .gal-header h1 { font-family: 'Cinzel', serif; font-size: 22px; font-weight: 700; color: var(--gold); margin: 0; }
  .gal-header p { font-size: 11px; color: var(--muted); margin: 2px 0 0; font-style: italic; }
  .gal-header-right { display: flex; align-items: center; gap: 8px; }
  .gal-link { padding: 6px 14px; border: 1px solid var(--b2); border-radius: 8px; color: var(--muted); font-size: 12px; text-decoration: none; font-family: 'IBM Plex Mono', monospace; transition: all 0.15s; }
  .gal-link:hover { color: var(--text); border-color: var(--b2); background: var(--surf2); }
  .gal-layout-btn { width: 32px; height: 32px; border: 1px solid var(--b1); border-radius: 6px; background: transparent; color: var(--muted); font-size: 16px; cursor: pointer; transition: all 0.15s; }
  .gal-layout-btn:hover { color: var(--text); }
  .gal-layout-btn.active { color: var(--blue); border-color: rgba(88,166,255,0.3); background: rgba(88,166,255,0.06); }

  /* Filter bar */
  .gal-filterbar { display: flex; gap: 8px; margin-bottom: 14px; flex-wrap: wrap; align-items: center; }
  .gal-search { flex: 1; min-width: 160px; max-width: 280px; padding: 7px 12px; border: 1px solid var(--b1); border-radius: 8px; background: var(--surf2); color: var(--text); font-family: 'Crimson Text', serif; font-size: 14px; outline: none; }
  .gal-search:focus { border-color: var(--b2); }
  .gal-sel { padding: 7px 10px; border: 1px solid var(--b1); border-radius: 8px; background: var(--surf2); color: var(--text); font-family: 'Crimson Text', serif; font-size: 13px; outline: none; cursor: pointer; }
  .gal-type-toggle { display: flex; border: 1px solid var(--b1); border-radius: 8px; overflow: hidden; }
  .gal-type-btn { padding: 6px 12px; border: none; background: transparent; color: var(--muted); font-size: 12px; cursor: pointer; font-family: 'IBM Plex Mono', monospace; transition: all 0.15s; border-right: 1px solid var(--b1); }
  .gal-type-btn:last-child { border-right: none; }
  .gal-type-btn:hover { color: var(--text); background: var(--surf2); }
  .gal-type-btn.active { color: var(--blue); background: rgba(88,166,255,0.08); }
  .gal-star-btn { width: 34px; height: 34px; border: 1px solid var(--b1); border-radius: 8px; background: transparent; color: var(--muted); font-size: 16px; cursor: pointer; transition: all 0.15s; display: flex; align-items: center; justify-content: center; }
  .gal-star-btn:hover { color: var(--gold); }
  .gal-star-btn.active { color: var(--gold); border-color: rgba(201,168,76,0.4); background: rgba(201,168,76,0.08); }
  .gal-clear { padding: 6px 10px; border: 1px solid rgba(248,81,73,0.25); border-radius: 8px; background: transparent; color: var(--danger); font-size: 11px; cursor: pointer; font-family: 'IBM Plex Mono', monospace; }
  .gal-count { font-family: 'IBM Plex Mono', monospace; font-size: 11px; color: var(--muted); margin-left: auto; }

  /* Loading / Empty */
  .gal-loading { display: flex; align-items: center; justify-content: center; height: 400px; }
  .gal-spin { display: inline-block; animation: spin 1.5s linear infinite; font-size: 36px; color: var(--blue); opacity: 0.4; }
  .gal-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; height: 400px; gap: 14px; }
  .gal-empty-icon { font-size: 60px; opacity: 0.1; }
  .gal-empty p { color: var(--muted); }
  .gal-btn { padding: 8px 14px; border: 1px solid var(--b2); border-radius: 6px; background: transparent; color: var(--muted); font-size: 13px; cursor: pointer; font-family: 'Crimson Text', serif; }

  /* Grid layout */
  .gal-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 8px; }

  /* Masonry layout */
  .gal-masonry { columns: 5; column-gap: 8px; }
  @media (max-width: 1400px) { .gal-masonry { columns: 4; } }
  @media (max-width: 1000px) { .gal-masonry { columns: 3; } }
  @media (max-width: 640px)  { .gal-masonry { columns: 2; } }
  .gal-masonry .gal-card { break-inside: avoid; margin-bottom: 8px; display: inline-block; width: 100%; }

  /* Card */
  .gal-card { display: block; border: 1px solid var(--b1); border-radius: 8px; background: var(--surf); overflow: hidden; text-decoration: none; color: inherit; transition: border-color 0.15s, transform 0.15s; }
  .gal-card:hover { border-color: var(--b2); transform: translateY(-2px); }
  .gal-card-media { position: relative; overflow: hidden; background: var(--surf2); }
  .gal-grid .gal-card-media { aspect-ratio: 1; }
  .gal-card-img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform 0.25s; }
  .gal-card:hover .gal-card-img { transform: scale(1.04); }

  .gal-badge-video { position: absolute; bottom: 6px; left: 6px; padding: 2px 7px; border-radius: 4px; background: rgba(0,0,0,0.8); color: var(--purple); font-size: 9px; font-family: 'IBM Plex Mono', monospace; font-weight: 700; pointer-events: none; }
  .gal-badge-star { position: absolute; top: 6px; right: 6px; font-size: 14px; color: var(--gold); pointer-events: none; text-shadow: 0 1px 3px rgba(0,0,0,0.7); }

  .gal-card-info { padding: 6px 8px; display: flex; align-items: center; justify-content: space-between; }
  .gal-card-model { font-family: 'IBM Plex Mono', monospace; font-size: 9px; color: var(--blue); text-transform: uppercase; letter-spacing: 0.5px; }
  .gal-card-date { font-size: 9px; color: var(--muted); }

  /* Pagination */
  .gal-pagination { display: flex; align-items: center; justify-content: center; gap: 16px; margin-top: 28px; }
  .gal-page-btn { padding: 8px 18px; border: 1px solid var(--b1); border-radius: 8px; background: var(--surf2); color: var(--muted); font-size: 13px; cursor: pointer; font-family: 'Crimson Text', serif; transition: all 0.15s; }
  .gal-page-btn:hover:not(:disabled) { color: var(--text); border-color: var(--b2); }
  .gal-page-btn:disabled { opacity: 0.3; cursor: default; }
  .gal-page-info { font-family: 'IBM Plex Mono', monospace; font-size: 11px; color: var(--muted); }
`;
