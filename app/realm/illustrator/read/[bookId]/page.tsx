"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { useParams } from "next/navigation";
import { REALM_CSS_VARS } from "../../../realm-data";

interface SceneData {
  sceneIndex: number;
  startParagraph: number;
  endParagraph: number;
  location: string;
  charactersPresent: string[];
  sceneType: string;
  emotionalBeat: string;
  isKeyMoment: boolean;
  illustrationPriority: string;
  generatedPrompt?: string;
  imageUrl: string | null;
  videoUrl: string | null;
}

interface ChapterData {
  title: string;
  text: string;
  scenes: SceneData[];
  totalChapters: number;
}

interface ReaderSettings {
  textSize: "small" | "medium" | "large";
  illustrationPos: "left" | "right" | "above";
  autoAdvance: boolean;
  nightMode: boolean;
}

const TEXT_SIZES = { small: 15, medium: 18, large: 22 };

function getToken(): string {
  let t = localStorage.getItem("illustrator-token");
  if (!t) { t = crypto.randomUUID(); localStorage.setItem("illustrator-token", t); }
  return t;
}

export default function ReaderPage() {
  const { bookId } = useParams<{ bookId: string }>();
  const [chapter, setChapter] = useState(1);
  const [data, setData] = useState<ChapterData | null>(null);
  const [activeScene, setActiveScene] = useState<SceneData | null>(null);
  const [loading, setLoading] = useState(true);
  const [animating, setAnimating] = useState<number | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [settings, setSettings] = useState<ReaderSettings>({
    textSize: "medium", illustrationPos: "left", autoAdvance: true, nightMode: false,
  });
  const textRef = useRef<HTMLDivElement>(null);
  const token = typeof window !== "undefined" ? getToken() : "";

  const fetchChapter = useCallback(async (ch: number) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/illustrator/reader?bookId=${bookId}&chapter=${ch}`, {
        headers: { "x-credit-token": token },
      });
      if (!res.ok) throw new Error("Failed to load chapter");
      const d: ChapterData = await res.json();
      setData(d);
      // Set first scene with an image as active
      const firstIllustrated = d.scenes.find(s => s.imageUrl);
      setActiveScene(firstIllustrated ?? d.scenes[0] ?? null);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  }, [bookId, token]);

  useEffect(() => { fetchChapter(chapter); }, [chapter, fetchChapter]);

  // Split text into paragraphs
  const paragraphs = data?.text?.split(/\n+/).filter(p => p.trim()) ?? [];

  // Scroll-based scene tracking
  useEffect(() => {
    if (!settings.autoAdvance || !data?.scenes?.length || !textRef.current) return;

    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          const pIdx = parseInt(entry.target.getAttribute("data-pidx") ?? "0");
          const scene = data.scenes.find(s => pIdx >= s.startParagraph && pIdx <= s.endParagraph);
          if (scene && scene.imageUrl) setActiveScene(scene);
        }
      }
    }, { threshold: 0.5 });

    const pEls = textRef.current.querySelectorAll("[data-pidx]");
    pEls.forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, [data, settings.autoAdvance]);

  // Animate scene
  async function handleAnimate(scene: SceneData) {
    if (!scene.imageUrl) return;
    setAnimating(scene.sceneIndex);
    try {
      const res = await fetch("/api/illustrator/animate-scene", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-credit-token": token },
        body: JSON.stringify({
          bookId,
          chapterNumber: chapter,
          sceneIndex: scene.sceneIndex,
          model: "wan-2.2",
        }),
      });
      const result = await res.json();
      if (result.requestId) {
        // Poll for completion
        pollAnimation(result.requestId, scene.sceneIndex);
      }
    } catch (err) {
      console.error("Animation failed:", err);
      setAnimating(null);
    }
  }

  async function pollAnimation(requestId: string, sceneIndex: number) {
    // Simple polling — check every 5s for up to 3 minutes
    for (let i = 0; i < 36; i++) {
      await new Promise(r => setTimeout(r, 5000));
      try {
        const res = await fetch(`/api/illustrator/reader?bookId=${bookId}&chapter=${chapter}`, {
          headers: { "x-credit-token": token },
        });
        const d: ChapterData = await res.json();
        const scene = d.scenes.find(s => s.sceneIndex === sceneIndex);
        if (scene?.videoUrl) {
          setData(d);
          setActiveScene(scene);
          setAnimating(null);
          return;
        }
      } catch {}
    }
    setAnimating(null);
  }

  function goChapter(ch: number) {
    if (ch >= 1 && ch <= (data?.totalChapters ?? 1)) {
      setChapter(ch);
      window.scrollTo(0, 0);
    }
  }

  const isAbove = settings.illustrationPos === "above";
  const isRight = settings.illustrationPos === "right";

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <main className={`rd ${settings.nightMode ? "rd-night" : ""}`}>
        {/* Top bar */}
        <nav className="rd-topbar">
          <a href="/realm/illustrator" className="rd-back">&larr; Library</a>
          <div className="rd-chapter-title">
            {data?.title ? `Chapter ${chapter}: ${data.title}` : "Loading..."}
          </div>
          <div className="rd-topbar-right">
            <button className="rd-nav-btn" onClick={() => goChapter(chapter - 1)} disabled={chapter <= 1}>&larr;</button>
            <span className="rd-chapter-num">{chapter}/{data?.totalChapters ?? "?"}</span>
            <button className="rd-nav-btn" onClick={() => goChapter(chapter + 1)} disabled={chapter >= (data?.totalChapters ?? 1)}>&rarr;</button>
            <button className="rd-settings-btn" onClick={() => setShowSettings(!showSettings)}>&#9881;</button>
          </div>
        </nav>

        {/* Settings panel */}
        {showSettings && (
          <div className="rd-settings">
            <label>Text size
              <select value={settings.textSize} onChange={e => setSettings(s => ({ ...s, textSize: e.target.value as any }))}>
                <option value="small">Small</option>
                <option value="medium">Medium</option>
                <option value="large">Large</option>
              </select>
            </label>
            <label>Illustration
              <select value={settings.illustrationPos} onChange={e => setSettings(s => ({ ...s, illustrationPos: e.target.value as any }))}>
                <option value="left">Left</option>
                <option value="right">Right</option>
                <option value="above">Above text</option>
              </select>
            </label>
            <label>
              <input type="checkbox" checked={settings.autoAdvance} onChange={e => setSettings(s => ({ ...s, autoAdvance: e.target.checked }))} />
              Auto-advance on scroll
            </label>
            <label>
              <input type="checkbox" checked={settings.nightMode} onChange={e => setSettings(s => ({ ...s, nightMode: e.target.checked }))} />
              Night mode
            </label>
          </div>
        )}

        {loading ? (
          <div className="rd-loading">
            <div className="rd-loading-bar" />
            <div className="rd-loading-text">Loading chapter...</div>
          </div>
        ) : (
          <div className={`rd-layout ${isAbove ? "rd-layout-above" : ""} ${isRight ? "rd-layout-right" : ""}`}>
            {/* Illustration panel */}
            <div className="rd-illus-panel">
              {activeScene?.videoUrl ? (
                <video className="rd-illus-img" src={activeScene.videoUrl} autoPlay loop muted playsInline />
              ) : activeScene?.imageUrl ? (
                <img className="rd-illus-img" src={activeScene.imageUrl} alt={activeScene.emotionalBeat} />
              ) : (
                <div className="rd-illus-placeholder">
                  <div className="rd-illus-placeholder-icon">🎨</div>
                  <div>No illustration for this scene</div>
                </div>
              )}

              {/* Scene info */}
              {activeScene && (
                <div className="rd-scene-info">
                  <div className="rd-scene-beat">{activeScene.emotionalBeat}</div>
                  <div className="rd-scene-meta">
                    {activeScene.location !== "unknown" && <span>{activeScene.location}</span>}
                    <span className="rd-scene-type">{activeScene.sceneType.replace(/_/g, " ")}</span>
                  </div>
                </div>
              )}

              {/* Animate button */}
              {activeScene?.isKeyMoment && activeScene.imageUrl && !activeScene.videoUrl && (
                <button
                  className="rd-animate-btn"
                  onClick={() => handleAnimate(activeScene)}
                  disabled={animating !== null}
                >
                  {animating === activeScene.sceneIndex ? (
                    <span>Animating... <span className="rd-animate-spin">&#x21BB;</span></span>
                  ) : (
                    <span>&#x25B6; Animate this scene — $0.30</span>
                  )}
                </button>
              )}
            </div>

            {/* Text panel */}
            <div className="rd-text-panel" ref={textRef} style={{ fontSize: TEXT_SIZES[settings.textSize] }}>
              {paragraphs.map((p, i) => {
                const scene = data?.scenes.find(s => i >= s.startParagraph && i <= s.endParagraph);
                const isSceneStart = scene && i === scene.startParagraph;
                return (
                  <React.Fragment key={i}>
                    {isSceneStart && scene?.imageUrl && (
                      <div className="rd-scene-marker" onClick={() => setActiveScene(scene)}>
                        Scene {scene.sceneIndex + 1} — {scene.sceneType.replace(/_/g, " ")}
                      </div>
                    )}
                    <p className="rd-paragraph" data-pidx={i}>{p}</p>
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        )}

        {/* Bottom nav */}
        {!loading && (
          <div className="rd-bottom-nav">
            <button className="rd-btn" onClick={() => goChapter(chapter - 1)} disabled={chapter <= 1}>
              &larr; Previous Chapter
            </button>
            <button className="rd-btn" onClick={() => goChapter(chapter + 1)} disabled={chapter >= (data?.totalChapters ?? 1)}>
              Next Chapter &rarr;
            </button>
          </div>
        )}
      </main>
    </>
  );
}

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=Crimson+Text:ital,wght@0,400;0,600;1,400&family=IBM+Plex+Mono:wght@400;500&display=swap');
  :root { ${REALM_CSS_VARS} }

  .rd { min-height: 100vh; background: var(--bg); color: var(--text); font-family: 'Crimson Text', serif; }
  .rd-night { --bg: #050507; --surf: #0a0a0e; --text: #aaa; }

  /* Top bar */
  .rd-topbar { display: flex; align-items: center; justify-content: space-between; padding: 10px 20px; border-bottom: 1px solid var(--b1); background: var(--surf); position: sticky; top: 0; z-index: 100; }
  .rd-back { font-family: 'IBM Plex Mono', monospace; font-size: 12px; color: var(--muted); text-decoration: none; transition: color 0.15s; }
  .rd-back:hover { color: var(--rose); }
  .rd-chapter-title { font-family: 'Cinzel', serif; font-size: 14px; color: var(--gold); }
  .rd-topbar-right { display: flex; align-items: center; gap: 8px; }
  .rd-nav-btn { background: var(--surf2); color: var(--muted); border: 1px solid var(--b2); border-radius: 6px; padding: 4px 10px; font-size: 13px; cursor: pointer; }
  .rd-nav-btn:hover:not(:disabled) { color: var(--rose); border-color: var(--rose-border); }
  .rd-nav-btn:disabled { opacity: 0.3; cursor: default; }
  .rd-chapter-num { font-family: 'IBM Plex Mono', monospace; font-size: 11px; color: var(--muted); }
  .rd-settings-btn { background: none; border: none; color: var(--muted); font-size: 18px; cursor: pointer; padding: 4px; }
  .rd-settings-btn:hover { color: var(--text); }

  /* Settings */
  .rd-settings { display: flex; gap: 20px; padding: 12px 20px; background: var(--surf); border-bottom: 1px solid var(--b1); flex-wrap: wrap; }
  .rd-settings label { display: flex; align-items: center; gap: 8px; font-family: 'IBM Plex Mono', monospace; font-size: 11px; color: var(--muted); }
  .rd-settings select { background: var(--surf2); color: var(--text); border: 1px solid var(--b2); border-radius: 4px; padding: 2px 6px; font-size: 11px; }
  .rd-settings input[type="checkbox"] { accent-color: var(--rose); }

  /* Loading */
  .rd-loading { display: flex; flex-direction: column; align-items: center; justify-content: center; height: 60vh; gap: 16px; }
  .rd-loading-bar { width: 120px; height: 3px; background: var(--b2); border-radius: 2px; overflow: hidden; position: relative; }
  .rd-loading-bar::after { content: ''; position: absolute; left: -40px; width: 40px; height: 100%; background: var(--rose); border-radius: 2px; animation: rd-load 1s ease-in-out infinite; }
  @keyframes rd-load { 0%{left:-40px} 100%{left:120px} }
  .rd-loading-text { font-size: 14px; color: var(--muted); }

  /* Layout */
  .rd-layout { display: grid; grid-template-columns: 380px 1fr; gap: 0; max-width: 1200px; margin: 0 auto; min-height: calc(100vh - 50px); }
  .rd-layout-right { grid-template-columns: 1fr 380px; }
  .rd-layout-right .rd-illus-panel { order: 2; }
  .rd-layout-right .rd-text-panel { order: 1; }
  .rd-layout-above { grid-template-columns: 1fr; }
  .rd-layout-above .rd-illus-panel { max-height: 50vh; }

  /* Illustration panel */
  .rd-illus-panel { position: sticky; top: 50px; height: calc(100vh - 50px); display: flex; flex-direction: column; border-right: 1px solid var(--b1); background: var(--surf); overflow: hidden; }
  .rd-layout-right .rd-illus-panel { border-right: none; border-left: 1px solid var(--b1); }
  .rd-layout-above .rd-illus-panel { position: relative; height: auto; border-right: none; border-bottom: 1px solid var(--b1); }

  .rd-illus-img { width: 100%; flex: 1; object-fit: cover; transition: opacity 0.5s ease; }
  .rd-illus-placeholder { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; color: var(--muted); font-size: 13px; gap: 8px; }
  .rd-illus-placeholder-icon { font-size: 40px; opacity: 0.5; }

  .rd-scene-info { padding: 12px 16px; background: rgba(0,0,0,0.6); }
  .rd-scene-beat { font-style: italic; font-size: 13px; color: var(--text); line-height: 1.4; margin-bottom: 4px; }
  .rd-scene-meta { display: flex; gap: 10px; font-family: 'IBM Plex Mono', monospace; font-size: 10px; color: var(--muted); }
  .rd-scene-type { color: var(--rose); }

  .rd-animate-btn { width: 100%; padding: 10px; background: linear-gradient(135deg, rgba(232,121,160,0.2), rgba(201,168,76,0.2)); border: 1px solid var(--rose-border); color: var(--rose); font-family: 'IBM Plex Mono', monospace; font-size: 12px; cursor: pointer; transition: all 0.15s; }
  .rd-animate-btn:hover:not(:disabled) { background: linear-gradient(135deg, rgba(232,121,160,0.35), rgba(201,168,76,0.35)); }
  .rd-animate-btn:disabled { opacity: 0.6; cursor: default; }
  .rd-animate-spin { display: inline-block; animation: rd-spin 1s linear infinite; }
  @keyframes rd-spin { from{transform:rotate(0)} to{transform:rotate(360deg)} }

  /* Text panel */
  .rd-text-panel { padding: 40px 36px 80px; line-height: 1.8; overflow-y: auto; }
  .rd-paragraph { margin: 0 0 1em; text-indent: 2em; }
  .rd-scene-marker { font-family: 'IBM Plex Mono', monospace; font-size: 10px; color: var(--rose); padding: 4px 10px; margin: 20px 0 8px; border-left: 2px solid var(--rose-border); cursor: pointer; transition: color 0.15s; }
  .rd-scene-marker:hover { color: var(--gold); }

  /* Bottom nav */
  .rd-bottom-nav { display: flex; justify-content: center; gap: 16px; padding: 24px; border-top: 1px solid var(--b1); }
  .rd-btn { font-family: 'Cinzel', serif; font-size: 13px; font-weight: 600; color: var(--muted); background: var(--surf); border: 1px solid var(--b2); border-radius: 8px; padding: 8px 20px; cursor: pointer; transition: all 0.15s; }
  .rd-btn:hover:not(:disabled) { color: var(--rose); border-color: var(--rose-border); }
  .rd-btn:disabled { opacity: 0.3; cursor: default; }

  @media (max-width: 768px) {
    .rd-layout, .rd-layout-right { grid-template-columns: 1fr; }
    .rd-illus-panel { position: relative; height: 300px; border-right: none; border-bottom: 1px solid var(--b1); }
    .rd-layout-right .rd-illus-panel { order: 0; border-left: none; }
    .rd-layout-right .rd-text-panel { order: 0; }
    .rd-text-panel { padding: 24px 20px 60px; }
    .rd-topbar { flex-wrap: wrap; gap: 8px; }
    .rd-chapter-title { font-size: 12px; order: 3; width: 100%; text-align: center; }
  }
`;
