"use client";

import React, { useState, useEffect, useCallback } from "react";
import { PHB_WEAPONS, PHBWeapon } from "@/lib/phb-weapons";

// ─── Types ───

type CachedImage = {
  id: string;
  image_url: string | null;
  prompt: string;
  reference_key: string;
};

// ─── Equipment Page ───

export default function EquipmentPage() {
  const [filter, setFilter] = useState<"all" | "melee" | "missile" | "ammo">("all");
  const [search, setSearch] = useState("");
  const [imageCache, setImageCache] = useState<Record<string, CachedImage>>({});
  const [selected, setSelected] = useState<PHBWeapon | null>(null);
  const [customPrompt, setCustomPrompt] = useState("");
  const [generating, setGenerating] = useState<string | null>(null);
  const [genError, setGenError] = useState<string | null>(null);
  const [selectedModel, setSelectedModel] = useState("flux-schnell");

  // Load cached images
  const loadCache = useCallback(async () => {
    try {
      const res = await fetch("/api/portraits?type=weapon&system=ad%26d-2e");
      if (res.ok) {
        const data = await res.json();
        const map: Record<string, CachedImage> = {};
        for (const p of data.portraits || []) {
          map[p.reference_key] = p;
        }
        // Also load "item" type for things like ammo
        const res2 = await fetch("/api/portraits?type=item&system=ad%26d-2e");
        if (res2.ok) {
          const data2 = await res2.json();
          for (const p of data2.portraits || []) {
            map[p.reference_key] = p;
          }
        }
        setImageCache(map);
      }
    } catch {}
  }, []);

  useEffect(() => {
    loadCache();
  }, [loadCache]);

  function cacheKey(name: string) {
    return name.toLowerCase().replace(/[^a-z0-9]+/g, "_");
  }

  function getCachedImage(weapon: PHBWeapon): string | null {
    const entry = imageCache[cacheKey(weapon.name)];
    return entry?.image_url || null;
  }

  // ─── Generate Image ───

  async function generateImage(weapon: PHBWeapon, promptOverride?: string) {
    const key = cacheKey(weapon.name);
    setGenerating(key);
    setGenError(null);

    try {
      const prompt = promptOverride || customPrompt.trim() || buildWeaponPrompt(weapon);

      const res = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          image_type: weapon.category === "ammo" ? "item" : "weapon",
          reference_key: key,
          game_system: "ad&d-2e",
          model: selectedModel,
          force_regenerate: true,
        }),
      });

      const data = await res.json();
      if (data.image_url) {
        setImageCache((prev) => ({
          ...prev,
          [key]: { id: data.image_cache_id, image_url: data.image_url, prompt, reference_key: key },
        }));
      } else if (data.error) {
        setGenError(data.error);
      }
    } catch (e: any) {
      setGenError(e.message);
    }
    setGenerating(null);
  }

  async function generateAll() {
    const filtered = getFilteredWeapons();
    const uncached = filtered.filter((w) => !getCachedImage(w));
    if (uncached.length === 0) return;

    if (!confirm(`Generate ${uncached.length} weapon images? This will cost approximately $${(uncached.length * (selectedModel === "flux-dev" ? 0.035 : 0.003)).toFixed(2)}.`)) return;

    for (const weapon of uncached) {
      await generateImage(weapon);
      // Small delay to be nice to the API
      await new Promise((r) => setTimeout(r, 500));
    }
  }

  // ─── Filter & Search ───

  function getFilteredWeapons(): PHBWeapon[] {
    let list = PHB_WEAPONS;
    if (filter !== "all") {
      list = list.filter((w) => w.category === filter);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (w) =>
          w.name.toLowerCase().includes(q) ||
          w.type.toLowerCase().includes(q) ||
          w.description.toLowerCase().includes(q)
      );
    }
    return list;
  }

  const filtered = getFilteredWeapons();
  const cachedCount = filtered.filter((w) => getCachedImage(w)).length;

  // ─── Render ───

  return (
    <>
      <style>{styles}</style>
      <main className="equip-page">
        <div className="equip-container">
          {/* Header */}
          <div className="equip-header">
            <div>
              <h1>Armory</h1>
              <p className="equip-subtitle">
                AD&D 2nd Edition Player&apos;s Handbook — Complete Weapon Compendium
              </p>
            </div>
            <div className="equip-stats">
              <span className="stat-pill">{filtered.length} weapons</span>
              <span className="stat-pill">{cachedCount} illustrated</span>
            </div>
          </div>

          {/* Controls */}
          <div className="equip-controls">
            <div className="equip-filters">
              {(["all", "melee", "missile", "ammo"] as const).map((f) => (
                <button
                  key={f}
                  className={`filter-btn ${filter === f ? "active" : ""}`}
                  onClick={() => setFilter(f)}
                >
                  {f === "all" ? "All" : f === "melee" ? "⚔ Melee" : f === "missile" ? "🏹 Missile" : "🎯 Ammo"}
                </button>
              ))}
            </div>
            <input
              className="equip-search"
              type="text"
              placeholder="Search weapons…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <div className="equip-gen-controls">
              <select
                className="equip-select"
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
              >
                <option value="flux-schnell">Schnell — fast (~$0.003)</option>
                <option value="flux-dev">FLUX Dev — quality (~$0.035)</option>
                <option value="sdxl">SDXL — painterly</option>
              </select>
              <button
                className="btn-gen-all"
                onClick={generateAll}
                disabled={generating !== null || cachedCount === filtered.length}
              >
                ⚡ Generate All ({filtered.length - cachedCount} remaining)
              </button>
            </div>
          </div>

          {genError && <div className="equip-error">{genError}</div>}

          {/* Weapon Grid */}
          <div className="weapon-grid">
            {filtered.map((weapon) => {
              const img = getCachedImage(weapon);
              const key = cacheKey(weapon.name);
              const isGenerating = generating === key;

              return (
                <button
                  key={weapon.name}
                  className={`weapon-card ${img ? "has-img" : ""} ${isGenerating ? "generating" : ""}`}
                  onClick={() => {
                    setSelected(weapon);
                    const cached = imageCache[cacheKey(weapon.name)];
                    setCustomPrompt(cached?.prompt || buildWeaponPrompt(weapon));
                  }}
                >
                  <div className="weapon-card-img">
                    {img ? (
                      <img src={img} alt={weapon.name} />
                    ) : isGenerating ? (
                      <div className="weapon-card-loading">
                        <span className="spin-icon">⚒</span>
                        <span>Forging…</span>
                      </div>
                    ) : (
                      <div className="weapon-card-empty">
                        <span className="weapon-card-icon">
                          {weapon.category === "melee" ? "⚔" : weapon.category === "missile" ? "🏹" : "🎯"}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="weapon-card-info">
                    <div className="weapon-card-name">{weapon.name}</div>
                    <div className="weapon-card-meta">
                      {weapon.dmg_sm !== "-" && <span>{weapon.dmg_sm}</span>}
                      {weapon.speed > 0 && <span>Spd {weapon.speed}</span>}
                      <span>{weapon.weight} lb</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* ─── Detail Modal ─── */}
        {selected && (
          <div className="detail-overlay" onClick={() => setSelected(null)}>
            <div className="detail-modal" onClick={(e) => e.stopPropagation()}>
              <button className="detail-close" onClick={() => setSelected(null)}>✕</button>

              {/* Image */}
              <div className="detail-img-area">
                {getCachedImage(selected) ? (
                  <img src={getCachedImage(selected)!} alt={selected.name} className="detail-img" />
                ) : (
                  <div className="detail-img-empty">
                    <span>{selected.category === "melee" ? "⚔" : selected.category === "missile" ? "🏹" : "🎯"}</span>
                    <p>No illustration yet</p>
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="detail-body">
                <h2 className="detail-name">{selected.name}</h2>

                <div className="detail-stat-grid">
                  <div className="detail-stat">
                    <span className="detail-stat-label">Cost</span>
                    <span className="detail-stat-value">{selected.cost}</span>
                  </div>
                  <div className="detail-stat">
                    <span className="detail-stat-label">Weight</span>
                    <span className="detail-stat-value">{selected.weight} lb</span>
                  </div>
                  <div className="detail-stat">
                    <span className="detail-stat-label">Size</span>
                    <span className="detail-stat-value">{selected.size}</span>
                  </div>
                  <div className="detail-stat">
                    <span className="detail-stat-label">Type</span>
                    <span className="detail-stat-value">{selected.type || "—"}</span>
                  </div>
                  <div className="detail-stat">
                    <span className="detail-stat-label">Speed</span>
                    <span className="detail-stat-value">{selected.speed || "—"}</span>
                  </div>
                  <div className="detail-stat">
                    <span className="detail-stat-label">Dmg (S-M)</span>
                    <span className="detail-stat-value">{selected.dmg_sm}</span>
                  </div>
                  <div className="detail-stat">
                    <span className="detail-stat-label">Dmg (L)</span>
                    <span className="detail-stat-value">{selected.dmg_lg}</span>
                  </div>
                  <div className="detail-stat">
                    <span className="detail-stat-label">Category</span>
                    <span className="detail-stat-value">{selected.category}</span>
                  </div>
                </div>

                <p className="detail-description">{selected.description}</p>

                {selected.notes && (
                  <div className="detail-notes">⚑ {selected.notes}</div>
                )}

                {/* Prompt editor */}
                <div className="detail-prompt-section">
                  <div className="detail-prompt-header">
                    <label className="detail-prompt-label">Prompt</label>
                    <button
                      className="btn-reset-prompt"
                      onClick={() => setCustomPrompt(buildWeaponPrompt(selected))}
                      title="Reset to default prompt"
                    >
                      ↺ Reset
                    </button>
                  </div>
                  <textarea
                    className="detail-prompt-textarea"
                    value={customPrompt}
                    onChange={(e) => setCustomPrompt(e.target.value)}
                    rows={4}
                  />
                </div>

                {/* Generate / Regenerate button */}
                <button
                  className="btn-generate-detail"
                  onClick={() => generateImage(selected)}
                  disabled={generating !== null}
                >
                  {generating === cacheKey(selected.name)
                    ? "Forging…"
                    : getCachedImage(selected)
                    ? "🔄 Regenerate illustration"
                    : "⚡ Generate illustration"}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </>
  );
}

// ─── Prompt Builder ───

function buildWeaponPrompt(weapon: PHBWeapon): string {
  const style = "painted fantasy illustration, dramatic lighting against a dark background, rich oil painting texture, detailed metalwork and materials, masterpiece quality";

  const magicalNote = weapon.cost.includes("gp") && parseInt(weapon.cost) >= 100
    ? ", finely crafted and ornate"
    : ", well-used and practical";

  return `A single ${weapon.name.toLowerCase()} displayed prominently on a dark background. ${weapon.description} The weapon appears${magicalNote}. ${style}, AD&D fantasy roleplaying game equipment illustration.`;
}

// ─── Styles ───

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=Crimson+Text:ital,wght@0,400;0,600;1,400&display=swap');

  .equip-page {
    min-height: calc(100vh - 49px);
    padding: 24px;
    background:
      radial-gradient(ellipse at 20% 0%, rgba(160, 120, 40, 0.04) 0%, transparent 50%),
      radial-gradient(ellipse at 80% 100%, rgba(88, 100, 120, 0.03) 0%, transparent 50%),
      #0b0f14;
    color: #c9d1d9;
  }

  .equip-container {
    max-width: 1200px;
    margin: 0 auto;
  }

  /* Header */
  .equip-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    flex-wrap: wrap;
    gap: 16px;
    margin-bottom: 24px;
  }

  .equip-header h1 {
    font-family: 'Cinzel', serif;
    font-size: 28px;
    font-weight: 700;
    color: #d4a837;
    margin: 0;
    letter-spacing: 1px;
  }

  .equip-subtitle {
    font-family: 'Crimson Text', serif;
    font-size: 15px;
    color: #6a7a8a;
    margin: 4px 0 0;
    font-style: italic;
  }

  .equip-stats {
    display: flex;
    gap: 8px;
  }

  .stat-pill {
    padding: 4px 12px;
    border-radius: 12px;
    font-size: 12px;
    font-weight: 600;
    background: rgba(212, 168, 55, 0.1);
    color: #d4a837;
    border: 1px solid rgba(212, 168, 55, 0.2);
  }

  /* Controls */
  .equip-controls {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    align-items: center;
    margin-bottom: 24px;
    padding: 14px 16px;
    background: rgba(15, 20, 28, 0.8);
    border: 1px solid #1c2333;
    border-radius: 12px;
  }

  .equip-filters {
    display: flex;
    gap: 4px;
  }

  .filter-btn {
    padding: 6px 14px;
    border: 1px solid #1c2333;
    border-radius: 8px;
    background: transparent;
    color: #6a7a8a;
    font-size: 12px;
    cursor: pointer;
    transition: all 0.15s;
  }
  .filter-btn:hover { border-color: #2a3444; color: #c9d1d9; }
  .filter-btn.active {
    background: rgba(212, 168, 55, 0.1);
    border-color: rgba(212, 168, 55, 0.3);
    color: #d4a837;
  }

  .equip-search {
    flex: 1;
    min-width: 180px;
    padding: 7px 12px;
    border: 1px solid #1c2333;
    border-radius: 8px;
    background: rgba(10, 14, 20, 0.6);
    color: #c9d1d9;
    font-size: 13px;
    outline: none;
  }
  .equip-search:focus { border-color: rgba(212, 168, 55, 0.4); }
  .equip-search::placeholder { color: #3a4a5a; }

  .equip-gen-controls {
    display: flex;
    gap: 8px;
    align-items: center;
  }

  .equip-select {
    padding: 7px 10px;
    border: 1px solid #1c2333;
    border-radius: 8px;
    background: rgba(10, 14, 20, 0.6);
    color: #c9d1d9;
    font-size: 12px;
  }

  .btn-gen-all {
    padding: 7px 16px;
    border: 1px solid rgba(212, 168, 55, 0.3);
    border-radius: 8px;
    background: rgba(212, 168, 55, 0.1);
    color: #d4a837;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.15s;
    white-space: nowrap;
  }
  .btn-gen-all:hover:not(:disabled) {
    background: rgba(212, 168, 55, 0.2);
  }
  .btn-gen-all:disabled {
    opacity: 0.4;
    cursor: default;
  }

  .equip-error {
    margin-bottom: 16px;
    padding: 10px 14px;
    border-radius: 8px;
    background: rgba(248, 81, 73, 0.1);
    border: 1px solid rgba(248, 81, 73, 0.3);
    color: #f85149;
    font-size: 13px;
  }

  /* Weapon Grid */
  .weapon-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
    gap: 12px;
  }

  .weapon-card {
    display: flex;
    flex-direction: column;
    border: 1px solid #1c2333;
    border-radius: 10px;
    background: rgba(15, 20, 28, 0.6);
    overflow: hidden;
    cursor: pointer;
    transition: all 0.2s;
    text-align: left;
    color: inherit;
    padding: 0;
  }
  .weapon-card:hover {
    border-color: rgba(212, 168, 55, 0.3);
    transform: translateY(-2px);
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
  }
  .weapon-card.has-img {
    border-color: rgba(212, 168, 55, 0.15);
  }
  .weapon-card.generating {
    border-color: rgba(212, 168, 55, 0.4);
    animation: pulse-border 1.5s ease-in-out infinite;
  }

  @keyframes pulse-border {
    0%, 100% { border-color: rgba(212, 168, 55, 0.2); }
    50% { border-color: rgba(212, 168, 55, 0.6); }
  }

  .weapon-card-img {
    width: 100%;
    aspect-ratio: 1;
    overflow: hidden;
    background: rgba(10, 14, 20, 0.8);
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .weapon-card-img img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .weapon-card-empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
  }
  .weapon-card-icon {
    font-size: 28px;
    opacity: 0.3;
  }

  .weapon-card-loading {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    color: #d4a837;
    font-size: 12px;
  }
  .spin-icon {
    font-size: 24px;
    animation: spin 1.5s linear infinite;
    display: inline-block;
  }
  @keyframes spin { to { transform: rotate(360deg); } }

  .weapon-card-info {
    padding: 8px 10px 10px;
  }

  .weapon-card-name {
    font-family: 'Cinzel', serif;
    font-size: 12px;
    font-weight: 600;
    color: #e6edf3;
    line-height: 1.3;
    margin-bottom: 4px;
  }

  .weapon-card-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    font-size: 10px;
    color: #4a5a6a;
  }

  /* Detail Modal */
  .detail-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.75);
    z-index: 9999;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
  }

  .detail-modal {
    background: #111820;
    border: 1px solid #222c3a;
    border-radius: 16px;
    max-width: 520px;
    width: 100%;
    max-height: 90vh;
    overflow-y: auto;
    position: relative;
  }

  .detail-close {
    position: absolute;
    top: 12px;
    right: 12px;
    z-index: 2;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    border: none;
    background: rgba(0, 0, 0, 0.6);
    color: #e6edf3;
    font-size: 16px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .detail-img-area {
    width: 100%;
    aspect-ratio: 1;
    overflow: hidden;
    background: rgba(8, 10, 16, 0.9);
    border-radius: 16px 16px 0 0;
  }
  .detail-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .detail-img-empty {
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
    font-size: 48px;
    color: #2a3444;
  }
  .detail-img-empty p {
    font-size: 14px;
    color: #3a4a5a;
  }

  .detail-body {
    padding: 20px 24px 24px;
  }

  .detail-name {
    font-family: 'Cinzel', serif;
    font-size: 22px;
    font-weight: 700;
    color: #d4a837;
    margin: 0 0 16px;
  }

  .detail-stat-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
    margin-bottom: 16px;
  }

  .detail-stat {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 8px;
    border-radius: 8px;
    background: rgba(20, 28, 38, 0.5);
    border: 1px solid #1c2333;
  }

  .detail-stat-label {
    font-size: 10px;
    color: #4a5a6a;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .detail-stat-value {
    font-family: 'Cinzel', serif;
    font-size: 14px;
    font-weight: 600;
    color: #e6edf3;
  }

  .detail-description {
    font-family: 'Crimson Text', serif;
    font-size: 15px;
    line-height: 1.6;
    color: #9aa8b8;
    margin: 0 0 12px;
  }

  .detail-notes {
    padding: 8px 12px;
    border-radius: 6px;
    background: rgba(212, 168, 55, 0.08);
    border: 1px solid rgba(212, 168, 55, 0.15);
    color: #c5a040;
    font-size: 12px;
    margin-bottom: 16px;
  }

  .detail-prompt-section {
    margin-bottom: 12px;
  }
  .detail-prompt-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 6px;
  }
  .detail-prompt-label {
    font-size: 11px;
    color: #4a5a6a;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
  .btn-reset-prompt {
    padding: 2px 8px;
    border: 1px solid #1c2333;
    border-radius: 4px;
    background: transparent;
    color: #4a5a6a;
    font-size: 11px;
    cursor: pointer;
  }
  .btn-reset-prompt:hover { color: #c9d1d9; border-color: #2a3444; }

  .detail-prompt-textarea {
    width: 100%;
    padding: 10px 12px;
    border: 1px solid #1c2333;
    border-radius: 8px;
    background: rgba(10, 14, 20, 0.6);
    color: #c9d1d9;
    font-size: 12px;
    font-family: monospace;
    line-height: 1.5;
    resize: vertical;
    outline: none;
    box-sizing: border-box;
  }
  .detail-prompt-textarea:focus { border-color: rgba(212, 168, 55, 0.4); }

  .btn-generate-detail {
    width: 100%;
    padding: 10px 16px;
    border: 1px solid rgba(212, 168, 55, 0.3);
    border-radius: 8px;
    background: rgba(212, 168, 55, 0.1);
    color: #d4a837;
    font-family: 'Cinzel', serif;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.15s;
  }
  .btn-generate-detail:hover:not(:disabled) {
    background: rgba(212, 168, 55, 0.2);
    border-color: rgba(212, 168, 55, 0.5);
  }
  .btn-generate-detail:disabled {
    opacity: 0.5;
    cursor: default;
  }

  /* Responsive */
  @media (max-width: 768px) {
    .equip-controls { flex-direction: column; }
    .weapon-grid { grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); }
    .detail-stat-grid { grid-template-columns: repeat(2, 1fr); }
  }
`;
