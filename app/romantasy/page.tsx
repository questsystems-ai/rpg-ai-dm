"use client";

import React, { useState } from "react";
import { ARCHETYPES, type Archetype } from "./data";
import { CREATURE_TYPES, type CreatureType } from "./creatures";

type FilterGender = "all" | "male" | "female" | "creatures";
type Card = (Archetype | CreatureType) & { _kind: "archetype" | "creature" };

function tagged(list: Archetype[], kind: "archetype"): Card[];
function tagged(list: CreatureType[], kind: "creature"): Card[];
function tagged(list: any[], kind: string): Card[] {
  return list.map(item => ({ ...item, _kind: kind }));
}

export default function RomantasyPage() {
  const [filter, setFilter] = useState<FilterGender>("all");
  const [selected, setSelected] = useState<Card | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cards: Card[] = filter === "creatures"
    ? tagged(CREATURE_TYPES, "creature")
    : [
        ...tagged(ARCHETYPES.filter(a => filter === "all" || a.gender === filter), "archetype"),
      ];

  async function generate(promptKeywords: string) {
    setLoading(true);
    setError(null);
    setImageUrl(null);
    try {
      const res = await fetch("/api/playground", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: promptKeywords, model: "flux-dev", width: 832, height: 1216 }),
      });
      const data = await res.json();
      if (!res.ok || data.error) { setError(data.error || "Generation failed"); return; }
      setImageUrl(data.image_url);
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }

  const isCreature = (c: Card): c is CreatureType & { _kind: "creature" } => c._kind === "creature";

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <main className="rm">
        <div className="rm-container">
          <div className="rm-header">
            <h1>Realm</h1>
            <p>Romantasy character portraits &amp; creature encounters</p>
          </div>

          {/* Filter pills */}
          <div className="rm-filters">
            {(["all", "male", "female", "creatures"] as FilterGender[]).map(f => (
              <button key={f} className={`rm-pill ${filter === f ? "active" : ""}`}
                onClick={() => { setFilter(f); setSelected(null); setImageUrl(null); }}>
                {f === "all" ? "All" : f === "male" ? "Male" : f === "female" ? "Female" : "Creatures"}
              </button>
            ))}
          </div>

          <div className="rm-layout">
            {/* Card grid */}
            <div className="rm-grid">
              {cards.map(c => (
                <button key={c.id} className={`rm-card ${selected?.id === c.id ? "active" : ""}`}
                  onClick={() => { setSelected(c); setImageUrl(null); setError(null); }}>
                  <div className="rm-card-name">{c.name}</div>
                  <div className="rm-card-species">{c.species}</div>
                  <div className="rm-card-tagline">{c.tagline}</div>
                </button>
              ))}
            </div>

            {/* Selected panel */}
            <div className="rm-panel">
              {selected ? (
                <>
                  <div className="rm-panel-name">{selected.name}</div>
                  <div className="rm-panel-species">{selected.species}</div>
                  <div className="rm-panel-tagline">{selected.tagline}</div>

                  <div className="rm-panel-section">
                    <div className="rm-panel-label">
                      {isCreature(selected) ? "Nature" : "Physical Description"}
                    </div>
                    <p className="rm-panel-text">
                      {isCreature(selected) ? selected.nature : (selected as Archetype).physicalDescription}
                    </p>
                  </div>

                  {isCreature(selected) && (
                    <div className="rm-panel-section">
                      <div className="rm-panel-label">Desire</div>
                      <p className="rm-panel-text">{selected.desire}</p>
                    </div>
                  )}

                  <div className="rm-panel-section">
                    <div className="rm-panel-label">Romantic Dynamic</div>
                    <p className="rm-panel-text">{selected.romanticDynamic}</p>
                  </div>

                  <button className="rm-gen" disabled={loading} onClick={() => generate(selected.promptKeywords)}>
                    {loading ? <><span className="spin">◌</span> Generating…</> : "Generate Portrait"}
                  </button>

                  {error && <div className="rm-error">{error}</div>}

                  {imageUrl && (
                    <div className="rm-result">
                      <img src={imageUrl} alt={selected.name} className="rm-result-img" />
                    </div>
                  )}

                  {loading && !imageUrl && (
                    <div className="rm-loading">
                      <span className="spin-lg">◌</span>
                      <p>Conjuring portrait…</p>
                    </div>
                  )}

                  <div className="rm-opening">
                    <em>{selected.openingLine}</em>
                  </div>
                </>
              ) : (
                <div className="rm-panel-empty">
                  <span style={{ fontSize: 48, opacity: 0.15 }}>💕</span>
                  <p>Select a character or creature to begin</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=Crimson+Text:ital,wght@0,400;0,600;1,400&family=IBM+Plex+Mono:wght@400;500&display=swap');

  :root {
    --bg:    #090c11;
    --surf:  #0d1117;
    --surf2: #111823;
    --b1:    #1a2230;
    --b2:    #243040;
    --gold:  #c9a84c;
    --gold2: rgba(201,168,76,0.15);
    --rose:  #e8a0bf;
    --rose2: rgba(232,160,191,0.12);
    --blue:  #58a6ff;
    --text:  #c9d1d9;
    --muted: #50606e;
    --danger:#f85149;
  }

  .rm { min-height: calc(100vh - 49px); padding: 24px 24px 80px;
    background: radial-gradient(ellipse 70% 50% at 50% -10%, rgba(232,160,191,0.06) 0%, transparent 55%), var(--bg);
    color: var(--text); font-family: 'Crimson Text', Georgia, serif; }

  .rm-container { max-width: 1200px; margin: 0 auto; }

  .rm-header { margin-bottom: 24px; }
  .rm-header h1 { font-family: 'Cinzel', serif; font-size: 28px; font-weight: 700; color: var(--rose); margin: 0; letter-spacing: 1px; }
  .rm-header p { font-size: 13px; color: var(--muted); margin: 4px 0 0; font-style: italic; }

  .rm-filters { display: flex; gap: 6px; margin-bottom: 20px; }
  .rm-pill {
    padding: 5px 16px; border: 1px solid var(--b2); border-radius: 20px;
    background: transparent; color: var(--muted); font-size: 13px;
    font-family: 'Crimson Text', serif; cursor: pointer; transition: all 0.15s;
  }
  .rm-pill:hover { border-color: rgba(232,160,191,0.4); color: var(--text); }
  .rm-pill.active { border-color: rgba(232,160,191,0.55); background: var(--rose2); color: var(--rose); }

  .rm-layout { display: grid; grid-template-columns: 380px 1fr; gap: 20px; align-items: start; }

  .rm-grid {
    display: flex; flex-direction: column; gap: 6px;
    max-height: calc(100vh - 180px); overflow-y: auto;
    scrollbar-width: thin; scrollbar-color: var(--b2) transparent; padding-right: 4px;
  }
  .rm-card {
    text-align: left; padding: 10px 14px; border: 1px solid var(--b1); border-radius: 10px;
    background: var(--surf); cursor: pointer; transition: all 0.15s;
  }
  .rm-card:hover { border-color: var(--b2); background: var(--surf2); }
  .rm-card.active { border-color: rgba(232,160,191,0.5); background: var(--rose2); }
  .rm-card-name { font-family: 'Cinzel', serif; font-size: 14px; color: var(--gold); font-weight: 600; }
  .rm-card-species { font-family: 'IBM Plex Mono', monospace; font-size: 10px; color: var(--muted); margin-top: 2px; text-transform: uppercase; letter-spacing: 0.5px; }
  .rm-card-tagline { font-size: 12px; color: #7a8a9a; margin-top: 4px; font-style: italic; }

  .rm-panel {
    background: var(--surf); border: 1px solid var(--b1); border-radius: 14px;
    padding: 20px 24px; min-height: 300px;
  }
  .rm-panel-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; min-height: 300px; }
  .rm-panel-empty p { color: var(--muted); font-size: 15px; }
  .rm-panel-name { font-family: 'Cinzel', serif; font-size: 20px; color: var(--rose); font-weight: 700; }
  .rm-panel-species { font-family: 'IBM Plex Mono', monospace; font-size: 11px; color: var(--muted); margin-top: 2px; text-transform: uppercase; letter-spacing: 0.8px; }
  .rm-panel-tagline { font-size: 14px; color: var(--gold); font-style: italic; margin-top: 6px; }

  .rm-panel-section { margin-top: 16px; }
  .rm-panel-label { font-family: 'IBM Plex Mono', monospace; font-size: 10px; text-transform: uppercase; letter-spacing: 0.8px; color: var(--muted); margin-bottom: 4px; }
  .rm-panel-text { font-size: 14px; line-height: 1.6; color: #9aa8b6; margin: 0; }

  .rm-gen {
    width: 100%; margin-top: 18px; padding: 12px;
    border: 1px solid rgba(232,160,191,0.4); border-radius: 10px;
    background: rgba(232,160,191,0.1); color: var(--rose);
    font-family: 'Cinzel', serif; font-size: 14px; font-weight: 600; cursor: pointer;
    letter-spacing: 0.5px; transition: all 0.2s;
    display: flex; align-items: center; justify-content: center; gap: 8px;
  }
  .rm-gen:hover:not(:disabled) { background: rgba(232,160,191,0.18); border-color: rgba(232,160,191,0.6); box-shadow: 0 0 16px rgba(232,160,191,0.08); }
  .rm-gen:disabled { opacity: 0.45; cursor: default; }

  .rm-error { margin-top: 10px; padding: 8px 12px; border-radius: 6px; background: rgba(248,81,73,0.1); border: 1px solid rgba(248,81,73,0.3); color: var(--danger); font-size: 12px; }

  .rm-result { margin-top: 14px; }
  .rm-result-img { width: 100%; border-radius: 12px; border: 1px solid var(--b2); display: block; }

  .rm-loading { display: flex; flex-direction: column; align-items: center; gap: 10px; margin-top: 20px; padding: 30px; }
  .rm-loading p { color: var(--muted); font-size: 14px; font-style: italic; margin: 0; }

  .rm-opening { margin-top: 16px; padding: 12px 16px; border-left: 3px solid rgba(232,160,191,0.35); background: rgba(232,160,191,0.04); border-radius: 0 8px 8px 0; font-size: 14px; color: #8a7a90; line-height: 1.6; }

  @keyframes spin { to { transform: rotate(360deg); } }
  .spin { display: inline-block; animation: spin 1s linear infinite; }
  .spin-lg { display: inline-block; animation: spin 1.5s linear infinite; font-size: 36px; color: var(--rose); opacity: 0.5; }

  @media (max-width: 800px) {
    .rm-layout { grid-template-columns: 1fr; }
    .rm-grid { max-height: none; }
  }
`;
