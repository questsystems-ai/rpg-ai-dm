"use client";

import React, { useState, useCallback } from "react";
import { ARCHETYPES, Archetype } from "@/app/romantasy/data";
import { CREATURE_TYPES, CreatureType } from "@/app/romantasy/creatures";
import {
  REALM_MOODS, REALM_MODELS, REALM_VIDEO_MODELS, REALM_MOTION_PRESETS,
  REALM_CSS_VARS, SCENE_TYPES, SCENE_SETTINGS, SCENE_LIGHTING,
  buildScenePrompt,
} from "../realm-data";

// ─── Helpers ─────────────────────────────────────────────────────────────────

const ALL_CHARS = [{ id: "_none", name: "None (solo)", species: "", promptKeywords: "" } as any, ...ARCHETYPES];
const ALL_CREATURES = CREATURE_TYPES;

export default function RealmScenes() {
  // Scene builder
  const [sceneType, setSceneType]     = useState("first-meeting");
  const [char1Id,   setChar1Id]       = useState("");
  const [char2Id,   setChar2Id]       = useState("");
  const [setting,   setSetting]       = useState("moonlit-balcony");
  const [customSetting, setCustomSetting] = useState("");
  const [moods,     setMoods]         = useState<string[]>(["romantic"]);
  const [lighting,  setLighting]      = useState("moonlight");
  const [details,   setDetails]       = useState("");

  // Generation
  const [model,    setModel]          = useState("imagen4");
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
  const isCreatureScene = sceneType === "creature-encounter";
  const char1 = ARCHETYPES.find(a => a.id === char1Id);
  const char2Pick = isCreatureScene
    ? ALL_CREATURES.find(c => c.id === char2Id)
    : ARCHETYPES.find(a => a.id === char2Id);

  function toggleMood(id: string) { setMoods(prev => prev.includes(id) ? prev.filter(m => m !== id) : [...prev, id]); }

  // ─── Generate ────────────────────────────────────────────────────────────

  const generate = useCallback(async () => {
    setGenerating(true); setError(null); setResult(null);
    const settingVal = setting === "custom" ? customSetting : setting;
    const prompt = buildScenePrompt({
      sceneType,
      char1: char1 ?? undefined,
      char2: char2Pick ?? undefined,
      setting: settingVal,
      moods,
      lighting,
      details,
    });
    try {
      const res = await fetch("/api/playground", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, model, width: 1216, height: 832, product: "realm" }),
      });
      const data = await res.json();
      if (data.image_url) {
        setResult({ url: data.image_url, seed: data.seed, prompt });
        fetch("/api/library/save", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: data.image_url, type: "image", prompt, model, width: 1216, height: 832, vibe_ids: moods }),
        }).catch(() => {});
      } else { setError(data.error || "Generation failed"); }
    } catch (e: any) { setError(e.message); }
    setGenerating(false);
  }, [sceneType, char1, char2Pick, setting, customSetting, moods, lighting, details, model]);

  // ─── Animate ─────────────────────────────────────────────────────────────

  const animate = useCallback(async () => {
    if (!result?.url) return;
    setAnimating(true); setAnimError(null); setAnimResult(null);
    try {
      const res = await fetch("/api/playground/animate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image_url: result.url, prompt: animPrompt || "subtle atmospheric motion, cinematic", model: animModel, duration: 5 }),
      });
      const data = await res.json();
      if (data.video_url) {
        setAnimResult(data.video_url);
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
      <main className="rs">
        {/* Nav */}
        <nav className="rs-nav">
          <a href="/realm" className="rs-nav-brand">Romance Realm</a>
          <div className="rs-nav-links">
            <a href="/realm/forge">Character Forge</a>
            <a href="/realm/scenes" className="rs-active">Story Scenes</a>
            <a href="/library">Library</a>
          </div>
        </nav>

        <div className="rs-layout">
          {/* ── Left: Builder ── */}
          <aside className="rs-sidebar">

            {/* 1. Scene Type */}
            <div className="rs-section">
              <div className="rs-label">Scene Type</div>
              <div className="rs-pills">
                {Object.entries(SCENE_TYPES).map(([k, v]) => (
                  <button key={k} className={`rs-pill ${sceneType === k ? "active" : ""}`}
                    onClick={() => setSceneType(k)}>{v.icon} {v.label}</button>
                ))}
              </div>
            </div>

            {/* 2. Characters */}
            <div className="rs-section">
              <div className="rs-label">Character 1</div>
              <select className="rs-sel" value={char1Id} onChange={e => setChar1Id(e.target.value)}>
                <option value="">-- Select --</option>
                {ARCHETYPES.map(a => <option key={a.id} value={a.id}>{a.name} — {a.species}</option>)}
              </select>
            </div>

            <div className="rs-section">
              <div className="rs-label">{isCreatureScene ? "Creature" : "Character 2"}</div>
              <select className="rs-sel" value={char2Id} onChange={e => setChar2Id(e.target.value)}>
                <option value="">None (solo scene)</option>
                {(isCreatureScene ? ALL_CREATURES : ARCHETYPES).map(c => (
                  <option key={c.id} value={c.id}>{c.name} — {c.species}</option>
                ))}
              </select>
            </div>

            {/* 3. Setting */}
            <div className="rs-section">
              <div className="rs-label">Setting</div>
              <div className="rs-pills">
                {Object.entries(SCENE_SETTINGS).map(([k]) => (
                  <button key={k} className={`rs-pill rs-pill-sm ${setting === k ? "active" : ""}`}
                    onClick={() => setSetting(k)}>{k.replace(/-/g, " ")}</button>
                ))}
                <button className={`rs-pill rs-pill-sm ${setting === "custom" ? "active" : ""}`}
                  onClick={() => setSetting("custom")}>Custom</button>
              </div>
              {setting === "custom" && (
                <input className="rs-input" type="text" value={customSetting}
                  onChange={e => setCustomSetting(e.target.value)} placeholder="Describe the setting..." />
              )}
            </div>

            {/* 4. Mood */}
            <div className="rs-section">
              <div className="rs-label">Scene Mood</div>
              <div className="rs-pills">
                {Object.entries(REALM_MOODS).map(([k, v]) => (
                  <button key={k} className={`rs-pill rs-pill-sm ${moods.includes(k) ? "active" : ""}`}
                    onClick={() => toggleMood(k)}>{v.icon} {v.label}</button>
                ))}
              </div>
            </div>

            {/* 5. Lighting */}
            <div className="rs-section">
              <div className="rs-label">Lighting</div>
              <div className="rs-pills">
                {Object.entries(SCENE_LIGHTING).map(([k]) => (
                  <button key={k} className={`rs-pill rs-pill-sm ${lighting === k ? "active" : ""}`}
                    onClick={() => setLighting(k)}>{k.replace(/-/g, " ")}</button>
                ))}
              </div>
            </div>

            {/* 6. Details */}
            <div className="rs-section">
              <div className="rs-label">Additional Details</div>
              <textarea className="rs-textarea" rows={3} value={details} onChange={e => setDetails(e.target.value)}
                placeholder="Specific scene elements, expressions, interactions..." />
            </div>

            {/* 7. Model */}
            <div className="rs-section">
              <div className="rs-label">Model</div>
              <select className="rs-sel" value={model} onChange={e => setModel(e.target.value)}>
                {REALM_MODELS.map(m => (
                  <option key={m.id} value={m.id}>{m.label} — {m.cost}{m.star ? " ⭐" : ""}{m.note ? ` · ${m.note}` : ""}</option>
                ))}
              </select>
            </div>
          </aside>

          {/* ── Center: Result ── */}
          <section className="rs-center">
            <button className="rs-gen-btn" onClick={generate} disabled={generating}>
              {generating ? "Generating..." : "Generate Scene"}
            </button>

            {error && <div className="rs-error">{error}</div>}

            {result && (
              <div className="rs-result">
                <img src={result.url} alt="" className="rs-result-img" />
                <div className="rs-result-actions">
                  <a href={result.url} download className="rs-btn">Download</a>
                  <button className="rs-btn" onClick={generate}>Regenerate</button>
                  <button className="rs-btn" onClick={() => setAnimOpen(!animOpen)}>Animate</button>
                </div>
                <p className="rs-prompt-preview">{result.prompt}</p>
              </div>
            )}

            {/* Animation */}
            {animOpen && result && (
              <div className="rs-anim-panel">
                <div className="rs-label">Animate</div>
                <div className="rs-pills">
                  {REALM_MOTION_PRESETS.map(p => (
                    <button key={p.id} className={`rs-pill rs-pill-sm ${animPrompt === p.prompt ? "active" : ""}`}
                      onClick={() => setAnimPrompt(p.prompt)}>{p.icon} {p.label}</button>
                  ))}
                </div>
                <textarea className="rs-textarea" rows={2} value={animPrompt} onChange={e => setAnimPrompt(e.target.value)}
                  placeholder="Motion description..." />
                <select className="rs-sel" value={animModel} onChange={e => setAnimModel(e.target.value)}>
                  {REALM_VIDEO_MODELS.map(m => (
                    <option key={m.id} value={m.id}>{m.label}{m.note ? ` · ${m.note}` : ""}</option>
                  ))}
                </select>
                <button className="rs-gen-btn rs-anim-btn" onClick={animate} disabled={animating}>
                  {animating ? "Animating..." : "Animate"}
                </button>
                {animError && <div className="rs-error">{animError}</div>}
                {animResult && <video src={animResult} controls autoPlay loop className="rs-result-img" />}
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

  .rs { min-height: 100vh; background: var(--bg); color: var(--text); font-family: 'Crimson Text', serif; }

  .rs-nav { display: flex; align-items: center; justify-content: space-between; padding: 12px 24px; border-bottom: 1px solid var(--b1); }
  .rs-nav-brand { font-family: 'Cinzel', serif; font-size: 16px; font-weight: 700; color: var(--rose); text-decoration: none; }
  .rs-nav-links { display: flex; gap: 16px; }
  .rs-nav-links a { font-family: 'IBM Plex Mono', monospace; font-size: 11px; color: var(--muted); text-decoration: none; transition: color 0.15s; }
  .rs-nav-links a:hover, .rs-nav-links a.rs-active { color: var(--rose); }

  .rs-layout { display: grid; grid-template-columns: 400px 1fr; gap: 0; min-height: calc(100vh - 50px); }
  @media (max-width: 860px) { .rs-layout { grid-template-columns: 1fr; } }

  .rs-sidebar { padding: 16px 18px; border-right: 1px solid var(--b1); overflow-y: auto; max-height: calc(100vh - 50px); }
  .rs-section { margin-bottom: 14px; }
  .rs-label { font-family: 'IBM Plex Mono', monospace; font-size: 10px; text-transform: uppercase; letter-spacing: 0.8px; color: var(--muted); margin-bottom: 6px; }

  .rs-pills { display: flex; gap: 5px; flex-wrap: wrap; }
  .rs-pill { padding: 5px 11px; border: 1px solid var(--b2); border-radius: 8px; background: transparent; color: var(--muted); font-family: 'IBM Plex Mono', monospace; font-size: 11px; cursor: pointer; transition: all 0.15s; white-space: nowrap; }
  .rs-pill:hover { color: var(--text); border-color: var(--rose-border); }
  .rs-pill.active { color: var(--rose); border-color: var(--rose); background: var(--rose-dim); }
  .rs-pill-sm { padding: 4px 9px; font-size: 10px; }

  .rs-sel { width: 100%; padding: 8px 10px; border: 1px solid var(--b1); border-radius: 8px; background: var(--surf2); color: var(--text); font-family: 'Crimson Text', serif; font-size: 13px; outline: none; cursor: pointer; }
  .rs-input { width: 100%; padding: 8px 10px; border: 1px solid var(--b1); border-radius: 8px; background: var(--surf2); color: var(--text); font-family: 'Crimson Text', serif; font-size: 13px; outline: none; margin-top: 6px; box-sizing: border-box; }
  .rs-textarea { width: 100%; padding: 8px 10px; border: 1px solid var(--b1); border-radius: 8px; background: var(--surf2); color: var(--text); font-family: 'Crimson Text', serif; font-size: 13px; resize: vertical; outline: none; box-sizing: border-box; }

  .rs-center { padding: 24px; display: flex; flex-direction: column; align-items: center; gap: 16px; }
  .rs-gen-btn { padding: 12px 40px; border: none; border-radius: 10px; background: linear-gradient(135deg, #e879a0, #c9a84c); color: #fff; font-family: 'Cinzel', serif; font-size: 15px; font-weight: 600; cursor: pointer; transition: all 0.15s; }
  .rs-gen-btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 6px 24px rgba(232,121,160,0.3); }
  .rs-gen-btn:disabled { opacity: 0.5; cursor: default; }
  .rs-anim-btn { background: linear-gradient(135deg, #a78bfa, #58a6ff); font-size: 13px; padding: 10px 28px; }

  .rs-error { color: var(--danger); font-size: 13px; }

  .rs-result { display: flex; flex-direction: column; align-items: center; gap: 12px; width: 100%; max-width: 720px; }
  .rs-result-img { width: 100%; border-radius: 12px; border: 1px solid var(--b2); }
  .rs-result-actions { display: flex; gap: 8px; }
  .rs-btn { padding: 8px 16px; border: 1px solid var(--b2); border-radius: 8px; background: transparent; color: var(--muted); font-size: 13px; cursor: pointer; font-family: 'Crimson Text', serif; text-decoration: none; transition: all 0.15s; }
  .rs-btn:hover { color: var(--text); border-color: var(--rose-border); }
  .rs-prompt-preview { font-family: 'IBM Plex Mono', monospace; font-size: 10px; color: var(--muted); line-height: 1.5; max-width: 720px; word-break: break-word; background: var(--surf); padding: 10px 12px; border-radius: 8px; border: 1px solid var(--b1); }

  .rs-anim-panel { width: 100%; max-width: 720px; display: flex; flex-direction: column; gap: 10px; padding: 16px; border: 1px solid var(--b2); border-radius: 12px; background: var(--surf); }
`;
