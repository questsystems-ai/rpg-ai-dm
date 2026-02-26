"use client";

import React, { useState, useCallback } from "react";
import { ARCHETYPES, Archetype } from "@/app/romantasy/data";
import { CREATURE_TYPES, CreatureType } from "@/app/romantasy/creatures";
import {
  REALM_MOODS, REALM_ARTIST_TABS, REALM_ALL_ARTISTS, REALM_MODELS,
  REALM_VIDEO_MODELS, REALM_MOTION_PRESETS, REALM_CSS_VARS,
  SHOT_TYPES, buildRealmPrompt, buildStyleFragment,
} from "../realm-data";
import { HERITAGE_OPTIONS, getHeritageKeywords } from "@/lib/forge-data";
import FaceDescribe from "@/app/components/FaceDescribe";
import { getCarbonEstimate } from "@/lib/carbon";

// ─── Constants ───────────────────────────────────────────────────────────────

const CHAR_TYPES = [
  { id: "archetypes-male",   label: "Male Archetypes",   icon: "👑" },
  { id: "archetypes-female", label: "Female Archetypes",  icon: "👸" },
  { id: "creatures",         label: "Creatures & Beings", icon: "🐉" },
  { id: "custom",            label: "Custom",             icon: "✨" },
];

const ASPECT_RATIOS = [
  { label: "Portrait 2:3", w: 832,  h: 1216 },
  { label: "Square 1:1",   w: 1024, h: 1024 },
  { label: "Wide 3:2",     w: 1216, h: 832  },
];

const MALE   = ARCHETYPES.filter(a => a.gender === "male");
const FEMALE = ARCHETYPES.filter(a => a.gender === "female");

type Selected = Archetype | CreatureType | null;

function trackCarbonGeneration(grams: number, type: "image" | "video") {
  try {
    const today = new Date().toISOString().split("T")[0];
    const stored = localStorage.getItem("forge_carbon_log");
    const log: Record<string, { images: number; videos: number; grams: number }> =
      stored ? JSON.parse(stored) : {};
    if (!log[today]) log[today] = { images: 0, videos: 0, grams: 0 };
    log[today].grams += grams;
    if (type === "image") log[today].images += 1;
    if (type === "video") log[today].videos += 1;
    const keys = Object.keys(log).sort();
    if (keys.length > 365) delete log[keys[0]];
    localStorage.setItem("forge_carbon_log", JSON.stringify(log));
  } catch {}
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default function RealmForge() {
  // Character
  const [charType, setCharType]       = useState("archetypes-female");
  const [selected, setSelected]       = useState<Selected>(null);
  const [shotType, setShotType]       = useState("three-quarter");
  const [moods,    setMoods]          = useState<string[]>([]);
  const [artists,  setArtists]        = useState<string[]>([]);
  const [artistTab, setArtistTab]     = useState(REALM_ARTIST_TABS[0]?.id || "romantasy");
  const [custom,   setCustom]         = useState("");
  const [heritage, setHeritage]       = useState<string>("");
  const [heritageOverride, setHeritageOverride] = useState("");
  const [faceDescription, setFaceDescription] = useState<string>("");
  const [faceDescriptionActive, setFaceDescriptionActive] = useState(false);

  // Generation
  const [model,    setModel]          = useState("imagen4");
  const [aspect,   setAspect]         = useState(0);
  const [generating, setGenerating]   = useState(false);
  const [error,    setError]          = useState<string | null>(null);
  const [result,   setResult]         = useState<{ url: string; seed: number; prompt: string } | null>(null);

  // Animation
  const [animOpen, setAnimOpen]       = useState(false);
  const [animModel, setAnimModel]     = useState("wan-2.2");
  const [animPrompt, setAnimPrompt]   = useState("");
  const [animating, setAnimating]     = useState(false);
  const [animResult, setAnimResult]   = useState<string | null>(null);
  const [animError, setAnimError]     = useState<string | null>(null);

  // Derived
  const characters: (Archetype | CreatureType)[] =
    charType === "archetypes-male"   ? MALE
    : charType === "archetypes-female" ? FEMALE
    : charType === "creatures"         ? CREATURE_TYPES
    : [];

  const currentTab = REALM_ARTIST_TABS.find(t => t.id === artistTab) ?? REALM_ARTIST_TABS[0];

  function toggleMood(id: string) { setMoods(prev => prev.includes(id) ? prev.filter(m => m !== id) : [...prev, id]); }
  function toggleArtist(id: string) { setArtists(prev => prev.includes(id) ? prev.filter(a => a !== id) : prev.length < 3 ? [...prev, id] : prev); }

  // ─── Generate ────────────────────────────────────────────────────────────

  const generate = useCallback(async () => {
    setGenerating(true); setError(null); setResult(null);
    const ar = ASPECT_RATIOS[aspect];
    const prompt = buildRealmPrompt({
      archetype: selected ?? undefined,
      shotType,
      moods,
      artists,
      customInput: custom,
      heritage,
      heritageOverride,
      faceDescription,
    });
    try {
      const res = await fetch("/api/playground", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, model, width: ar.w, height: ar.h, product: "realm" }),
      });
      const data = await res.json();
      if (data.image_url) {
        setResult({ url: data.image_url, seed: data.seed, prompt });
        if (data.carbon?.grams) trackCarbonGeneration(data.carbon.grams, "image");
        // Auto-save
        fetch("/api/library/save", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: data.image_url, type: "image", prompt, model, width: ar.w, height: ar.h, artist_ids: artists, vibe_ids: moods }),
        }).catch(() => {});
      } else {
        setError(data.error || "Generation failed");
      }
    } catch (e: any) { setError(e.message); }
    setGenerating(false);
  }, [selected, shotType, moods, artists, custom, model, aspect, heritage, heritageOverride, faceDescription]);

  // ─── Animate ─────────────────────────────────────────────────────────────

  const animate = useCallback(async () => {
    if (!result?.url) return;
    setAnimating(true); setAnimError(null); setAnimResult(null);
    try {
      const res = await fetch("/api/playground/animate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image_url: result.url, prompt: animPrompt || "subtle breathing, cinematic motion", model: animModel, duration: 5 }),
      });
      const data = await res.json();
      if (data.video_url) {
        setAnimResult(data.video_url);
        trackCarbonGeneration(getCarbonEstimate(animModel).grams, "video");
        fetch("/api/library/save", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: data.video_url, type: "video", prompt: animPrompt, video_model: animModel, source_image_urls: [result.url] }),
        }).catch(() => {});
      } else { setAnimError(data.error || "Animation failed"); }
    } catch (e: any) { setAnimError(e.message); }
    setAnimating(false);
  }, [result, animPrompt, animModel]);

  // ─── Render ──────────────────────────────────────────────────────────────

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <main className="rf">
        {/* Nav */}
        <nav className="rf-nav">
          <a href="/realm" className="rf-nav-brand">Romance Realm</a>
          <div className="rf-nav-links">
            <a href="/realm/forge" className="rf-active">Character Forge</a>
            <a href="/realm/scenes">Story Scenes</a>
            <a href="/library">Library</a>
          </div>
        </nav>

        <div className="rf-layout">
          {/* ── Left: Builder ── */}
          <aside className="rf-sidebar">

            {/* 1. Character Type */}
            <div className="rf-section">
              <div className="rf-label">Character Type</div>
              <div className="rf-pills">
                {CHAR_TYPES.map(ct => (
                  <button key={ct.id} className={`rf-pill ${charType === ct.id ? "active" : ""}`}
                    onClick={() => { setCharType(ct.id); setSelected(null); }}>
                    {ct.icon} {ct.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Select Character */}
            {charType !== "custom" && characters.length > 0 && (
              <div className="rf-section">
                <div className="rf-label">Select Character</div>
                <div className="rf-char-grid">
                  {characters.map(c => (
                    <button key={c.id} className={`rf-char-card ${selected?.id === c.id ? "active" : ""}`}
                      onClick={() => setSelected(selected?.id === c.id ? null : c)}>
                      <span className="rf-char-name">{c.name}</span>
                      <span className="rf-char-species">{c.species}</span>
                      <span className="rf-char-tag">{c.tagline}</span>
                    </button>
                  ))}
                </div>
                {selected && "physicalDescription" in selected && (
                  <p className="rf-char-desc">{selected.physicalDescription}</p>
                )}
                {selected && "nature" in selected && (
                  <p className="rf-char-desc">{(selected as CreatureType).nature}</p>
                )}
              </div>
            )}

            {/* Heritage */}
            {(charType === "archetypes-male" || charType === "archetypes-female" || charType === "custom") && (
              <div className="rf-section">
                <div className="rf-label">Heritage</div>
                <div className="rf-heritage-sub">Skin tone &amp; features — leave unspecified to let the model decide</div>
                <div className="rf-heritage-grid">
                  {HERITAGE_OPTIONS.map(h => (
                    <button
                      key={h.id}
                      className={`rf-heritage-btn ${heritage === h.id ? "active" : ""}`}
                      onClick={() => setHeritage(h.id)}
                      title={h.description}
                    >
                      <span className="rf-heritage-emoji">{h.emoji}</span>
                      <span className="rf-heritage-label">{h.label}</span>
                    </button>
                  ))}
                </div>
                <div style={{ marginTop: "6px" }}>
                  <input
                    type="text"
                    className="rf-textarea"
                    placeholder="Override or add detail... (e.g. 'half-elven East Asian features')"
                    value={heritageOverride}
                    onChange={e => setHeritageOverride(e.target.value)}
                    style={{ fontSize: "11px", padding: "5px 8px" }}
                  />
                </div>
              </div>
            )}

            {/* Face Resemblance */}
            {(charType === "archetypes-male" || charType === "archetypes-female" || charType === "custom") && (
              <div className="rf-section">
                <div className="rf-label">
                  Face Resemblance
                  {faceDescriptionActive && <span className="rf-label-count"> ACTIVE</span>}
                </div>
                <div className="rf-heritage-sub">
                  Upload a photo — we generate a text description, discard the photo,
                  then use the description to shape the portrait. Photo never stored.
                </div>
                <FaceDescribe
                  onDescription={(desc) => {
                    setFaceDescription(desc);
                    setFaceDescriptionActive(true);
                  }}
                  onClear={() => {
                    setFaceDescription("");
                    setFaceDescriptionActive(false);
                  }}
                  accentColor="#e879a0"
                />
              </div>
            )}

            {/* 3. Shot Type */}
            <div className="rf-section">
              <div className="rf-label">Shot / Framing</div>
              <div className="rf-pills rf-pills-wrap">
                {Object.entries(SHOT_TYPES).map(([k, v]) => (
                  <button key={k} className={`rf-pill rf-pill-sm ${shotType === k ? "active" : ""}`}
                    onClick={() => setShotType(k)}>{k.replace(/-/g, " ")}</button>
                ))}
              </div>
            </div>

            {/* 4. Mood */}
            <div className="rf-section">
              <div className="rf-label">Scene Mood</div>
              <div className="rf-pills rf-pills-wrap">
                {Object.entries(REALM_MOODS).map(([k, v]) => (
                  <button key={k} className={`rf-pill rf-pill-sm ${moods.includes(k) ? "active" : ""}`}
                    onClick={() => toggleMood(k)}>{v.icon} {v.label}</button>
                ))}
              </div>
            </div>

            {/* 5. Artists */}
            <div className="rf-section">
              <div className="rf-label">Artist Style {artists.length > 0 && <span className="rf-label-count">({artists.length}/3)</span>}</div>
              <div className="rf-tabs">
                {REALM_ARTIST_TABS.map(t => (
                  <button key={t.id} className={`rf-tab ${artistTab === t.id ? "active" : ""}`}
                    style={{ "--tab-c": t.color } as React.CSSProperties}
                    onClick={() => setArtistTab(t.id)}>{t.icon} {t.label}</button>
                ))}
              </div>
              <div className="rf-artist-grid">
                {currentTab.artists.map(a => (
                  <button key={a.id} className={`rf-artist-btn ${artists.includes(a.id) ? "active" : ""}`}
                    onClick={() => toggleArtist(a.id)}>
                    <span className="rf-artist-name">{a.name}</span>
                    <span className="rf-artist-era">{a.era}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* 6. Custom prompt */}
            <div className="rf-section">
              <div className="rf-label">Custom Details</div>
              <textarea className="rf-textarea" rows={3} value={custom} onChange={e => setCustom(e.target.value)}
                placeholder="Add specific details — hair color, outfit, setting, expression..." />
            </div>

            {/* 7. Model */}
            <div className="rf-section">
              <div className="rf-label">Model</div>
              <select className="rf-sel" value={model} onChange={e => setModel(e.target.value)}>
                {REALM_MODELS.map(m => (
                  <option key={m.id} value={m.id}>{m.label} — {m.cost}{m.star ? " ⭐" : ""}{m.note ? ` · ${m.note}` : ""}</option>
                ))}
              </select>
            </div>
          </aside>

          {/* ── Center: Result ── */}
          <section className="rf-center">
            {/* Aspect ratio */}
            <div className="rf-aspect-row">
              {ASPECT_RATIOS.map((ar, i) => (
                <button key={ar.label} className={`rf-pill rf-pill-sm ${aspect === i ? "active" : ""}`}
                  onClick={() => setAspect(i)}>{ar.label}</button>
              ))}
            </div>

            <button className="rf-gen-btn" onClick={generate} disabled={generating}>
              {generating ? "Generating..." : "Generate"}
            </button>

            {error && <div className="rf-error">{error}</div>}

            {result && (
              <div className="rf-result">
                <img src={result.url} alt="" className="rf-result-img" />
                <div className="rf-result-actions">
                  <a href={result.url} download className="rf-btn">Download</a>
                  <button className="rf-btn" onClick={() => setAnimOpen(!animOpen)}>Animate</button>
                </div>
              </div>
            )}

            {/* Animation panel */}
            {animOpen && result && (
              <div className="rf-anim-panel">
                <div className="rf-label">Animate</div>
                <div className="rf-pills rf-pills-wrap">
                  {REALM_MOTION_PRESETS.map(p => (
                    <button key={p.id} className={`rf-pill rf-pill-sm ${animPrompt === p.prompt ? "active" : ""}`}
                      onClick={() => setAnimPrompt(p.prompt)}>{p.icon} {p.label}</button>
                  ))}
                </div>
                <textarea className="rf-textarea" rows={2} value={animPrompt} onChange={e => setAnimPrompt(e.target.value)}
                  placeholder="Motion description..." />
                <select className="rf-sel" value={animModel} onChange={e => setAnimModel(e.target.value)}>
                  {REALM_VIDEO_MODELS.map(m => (
                    <option key={m.id} value={m.id}>{m.label}{m.note ? ` · ${m.note}` : ""}</option>
                  ))}
                </select>
                <button className="rf-gen-btn rf-anim-btn" onClick={animate} disabled={animating}>
                  {animating ? "Animating..." : "Animate"}
                </button>
                {animError && <div className="rf-error">{animError}</div>}
                {animResult && (
                  <video src={animResult} controls autoPlay loop className="rf-result-img" />
                )}
              </div>
            )}
          </section>
        </div>
      </main>
    </>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=Crimson+Text:ital,wght@0,400;0,600;1,400&family=IBM+Plex+Mono:wght@400;500&display=swap');
  :root { ${REALM_CSS_VARS} }

  .rf { min-height: 100vh; background: var(--bg); color: var(--text); font-family: 'Crimson Text', serif; }

  /* Nav */
  .rf-nav { display: flex; align-items: center; justify-content: space-between; padding: 12px 24px; border-bottom: 1px solid var(--b1); }
  .rf-nav-brand { font-family: 'Cinzel', serif; font-size: 16px; font-weight: 700; color: var(--rose); text-decoration: none; }
  .rf-nav-links { display: flex; gap: 16px; }
  .rf-nav-links a { font-family: 'IBM Plex Mono', monospace; font-size: 11px; color: var(--muted); text-decoration: none; transition: color 0.15s; }
  .rf-nav-links a:hover, .rf-nav-links a.rf-active { color: var(--rose); }

  /* Layout */
  .rf-layout { display: grid; grid-template-columns: 380px 1fr; gap: 0; min-height: calc(100vh - 50px); }
  @media (max-width: 860px) { .rf-layout { grid-template-columns: 1fr; } }

  /* Sidebar */
  .rf-sidebar { padding: 16px 18px; border-right: 1px solid var(--b1); overflow-y: auto; max-height: calc(100vh - 50px); }
  .rf-section { margin-bottom: 16px; }
  .rf-label { font-family: 'IBM Plex Mono', monospace; font-size: 10px; text-transform: uppercase; letter-spacing: 0.8px; color: var(--muted); margin-bottom: 6px; }
  .rf-label-count { color: var(--rose); }

  /* Pills */
  .rf-pills { display: flex; gap: 6px; flex-wrap: wrap; }
  .rf-pills-wrap { flex-wrap: wrap; }
  .rf-pill { padding: 6px 12px; border: 1px solid var(--b2); border-radius: 8px; background: transparent; color: var(--muted); font-family: 'IBM Plex Mono', monospace; font-size: 11px; cursor: pointer; transition: all 0.15s; white-space: nowrap; }
  .rf-pill:hover { color: var(--text); border-color: var(--rose-border); }
  .rf-pill.active { color: var(--rose); border-color: var(--rose); background: var(--rose-dim); }
  .rf-pill-sm { padding: 4px 10px; font-size: 10px; }

  /* Character grid */
  .rf-char-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; max-height: 280px; overflow-y: auto; }
  .rf-char-card { display: flex; flex-direction: column; gap: 2px; padding: 8px 10px; border: 1px solid var(--b1); border-radius: 8px; background: var(--surf); cursor: pointer; text-align: left; transition: all 0.15s; }
  .rf-char-card:hover { border-color: var(--b2); }
  .rf-char-card.active { border-color: var(--rose); background: var(--rose-dim); }
  .rf-char-name { font-family: 'Cinzel', serif; font-size: 11px; font-weight: 600; color: var(--gold); }
  .rf-char-species { font-family: 'IBM Plex Mono', monospace; font-size: 9px; color: var(--muted); }
  .rf-char-tag { font-size: 10px; color: var(--text); font-style: italic; line-height: 1.3; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  .rf-char-desc { font-size: 11px; color: var(--muted); font-style: italic; line-height: 1.5; margin: 6px 0 0; border-left: 2px solid var(--rose-border); padding-left: 10px; }

  /* Heritage grid */
  .rf-heritage-sub { font-size: 10px; color: var(--muted); font-family: 'IBM Plex Mono', monospace; margin-bottom: 6px; line-height: 1.4; }
  .rf-heritage-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px; }
  .rf-heritage-btn {
    display: flex; flex-direction: column; align-items: center; gap: 2px;
    padding: 6px 4px; background: var(--surf); border: 1px solid var(--b1);
    border-radius: 6px; cursor: pointer; transition: all 0.15s;
    font-family: 'IBM Plex Mono', monospace;
  }
  .rf-heritage-btn:hover { border-color: var(--rose); background: var(--rose-dim); }
  .rf-heritage-btn.active { border-color: var(--rose); background: rgba(232, 121, 160, 0.18); box-shadow: 0 0 0 1px var(--rose); }
  .rf-heritage-emoji { font-size: 18px; line-height: 1; }
  .rf-heritage-label { font-size: 9px; color: var(--muted); text-align: center; line-height: 1.2; }
  .rf-heritage-btn.active .rf-heritage-label { color: var(--rose); }
  .rf-heritage-btn:first-child { grid-column: 1 / -1; flex-direction: row; gap: 8px; justify-content: center; }

  /* Artist tabs & grid */
  .rf-tabs { display: flex; flex-wrap: wrap; gap: 4px; margin-bottom: 8px; max-height: 72px; overflow-y: auto; }
  .rf-tab { padding: 5px 10px; border: 1px solid var(--b1); border-radius: 6px; background: transparent; color: var(--muted); font-family: 'IBM Plex Mono', monospace; font-size: 10px; cursor: pointer; transition: all 0.15s; }
  .rf-tab:hover { color: var(--text); }
  .rf-tab.active { color: var(--tab-c); border-color: var(--tab-c); background: rgba(232,121,160,0.06); }
  .rf-artist-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; }
  .rf-artist-btn { display: flex; flex-direction: column; padding: 6px 8px; border: 1px solid var(--b1); border-radius: 6px; background: transparent; cursor: pointer; text-align: left; transition: all 0.15s; }
  .rf-artist-btn:hover { border-color: var(--b2); }
  .rf-artist-btn.active { border-color: var(--rose); background: var(--rose-dim); }
  .rf-artist-name { font-size: 11px; color: var(--text); }
  .rf-artist-era { font-family: 'IBM Plex Mono', monospace; font-size: 9px; color: var(--muted); }

  /* Controls */
  .rf-textarea { width: 100%; padding: 8px 10px; border: 1px solid var(--b1); border-radius: 8px; background: var(--surf2); color: var(--text); font-family: 'Crimson Text', serif; font-size: 13px; resize: vertical; outline: none; box-sizing: border-box; }
  .rf-textarea:focus { border-color: var(--b2); }
  .rf-sel { width: 100%; padding: 8px 10px; border: 1px solid var(--b1); border-radius: 8px; background: var(--surf2); color: var(--text); font-family: 'Crimson Text', serif; font-size: 13px; outline: none; cursor: pointer; }

  /* Center */
  .rf-center { padding: 20px 24px; display: flex; flex-direction: column; align-items: center; gap: 16px; }
  .rf-aspect-row { display: flex; gap: 6px; }
  .rf-gen-btn { padding: 12px 40px; border: none; border-radius: 10px; background: linear-gradient(135deg, #e879a0, #c9a84c); color: #fff; font-family: 'Cinzel', serif; font-size: 15px; font-weight: 600; cursor: pointer; transition: all 0.15s; }
  .rf-gen-btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 6px 24px rgba(232,121,160,0.3); }
  .rf-gen-btn:disabled { opacity: 0.5; cursor: default; }
  .rf-anim-btn { background: linear-gradient(135deg, #a78bfa, #58a6ff); font-size: 13px; padding: 10px 28px; }

  .rf-error { color: var(--danger); font-size: 13px; text-align: center; }

  .rf-result { display: flex; flex-direction: column; align-items: center; gap: 12px; width: 100%; max-width: 560px; }
  .rf-result-img { width: 100%; border-radius: 12px; border: 1px solid var(--b2); }
  .rf-result-actions { display: flex; gap: 8px; }
  .rf-btn { padding: 8px 16px; border: 1px solid var(--b2); border-radius: 8px; background: transparent; color: var(--muted); font-size: 13px; cursor: pointer; font-family: 'Crimson Text', serif; text-decoration: none; transition: all 0.15s; }
  .rf-btn:hover { color: var(--text); border-color: var(--rose-border); }

  /* Anim panel */
  .rf-anim-panel { width: 100%; max-width: 560px; display: flex; flex-direction: column; gap: 10px; padding: 16px; border: 1px solid var(--b2); border-radius: 12px; background: var(--surf); }
`;
