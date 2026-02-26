"use client";

import React from "react";
import { ARCHETYPES } from "@/app/romantasy/data";
import { REALM_CSS_VARS } from "./realm-data";

const SAMPLE_NAMES = ARCHETYPES.slice(0, 5).map(a => a.name);

export default function RealmLanding() {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <main className="rl">
        {/* Nav */}
        <nav className="rl-nav">
          <a href="/realm" className="rl-nav-brand">Romance Realm</a>
          <div className="rl-nav-links">
            <a href="/realm/forge">Character Forge</a>
            <a href="/realm/scenes">Story Scenes</a>
            <a href="/realm/illustrator">Illustrator</a>
            <a href="/library">Library</a>
          </div>
        </nav>

        {/* Hero */}
        <section className="rl-hero">
          <h1>Your fantasy. Your vision. Brought to life.</h1>
          <p className="rl-sub">Generate characters, scenes, and stories from the romantasy worlds you love.</p>
          <div className="rl-flavor">
            {SAMPLE_NAMES.map(n => <span key={n} className="rl-flavor-name">{n}</span>)}
          </div>
        </section>

        {/* Cards */}
        <section className="rl-cards">
          <a href="/realm/forge" className="rl-card">
            <span className="rl-card-icon">👑</span>
            <h2>Character Forge</h2>
            <p>Generate portraits of archetypes, creatures, and characters from your imagination</p>
            <span className="rl-card-cta">Start Creating</span>
          </a>
          <a href="/realm/scenes" className="rl-card">
            <span className="rl-card-icon">🌙</span>
            <h2>Story Scenes</h2>
            <p>Describe a scene. Get a visual story. Multi-character romantic and fantasy compositions.</p>
            <span className="rl-card-cta">Build a Scene</span>
          </a>
          <a href="/realm/illustrator" className="rl-card">
            <span className="rl-card-icon">📖</span>
            <h2>Auto-Illustrator</h2>
            <p>Upload your novel. AI reads it, builds a world bible, and illustrates every scene.</p>
            <span className="rl-card-cta">Illustrate a Book</span>
          </a>
        </section>

        <div className="rl-cta-wrap">
          <a href="/realm/forge" className="rl-cta-btn">Start Creating — Free</a>
        </div>
      </main>
    </>
  );
}

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=Crimson+Text:ital,wght@0,400;0,600;1,400&family=IBM+Plex+Mono:wght@400;500&display=swap');
  :root { ${REALM_CSS_VARS} }

  .rl { min-height: 100vh; background: var(--bg); color: var(--text); font-family: 'Crimson Text', serif; }

  /* Nav */
  .rl-nav { display: flex; align-items: center; justify-content: space-between; padding: 14px 28px; border-bottom: 1px solid var(--b1); }
  .rl-nav-brand { font-family: 'Cinzel', serif; font-size: 18px; font-weight: 700; color: var(--rose); text-decoration: none; }
  .rl-nav-links { display: flex; gap: 18px; }
  .rl-nav-links a { font-family: 'IBM Plex Mono', monospace; font-size: 12px; color: var(--muted); text-decoration: none; transition: color 0.15s; }
  .rl-nav-links a:hover { color: var(--rose); }

  /* Hero */
  .rl-hero { text-align: center; padding: 80px 24px 40px; max-width: 720px; margin: 0 auto; }
  .rl-hero h1 { font-family: 'Cinzel', serif; font-size: 36px; font-weight: 700; color: var(--rose); line-height: 1.3; margin: 0 0 16px; }
  .rl-sub { font-size: 18px; color: var(--muted); font-style: italic; line-height: 1.6; margin: 0 0 24px; }
  .rl-flavor { display: flex; justify-content: center; flex-wrap: wrap; gap: 8px; }
  .rl-flavor-name { padding: 4px 12px; border: 1px solid var(--rose-border); border-radius: 20px; background: var(--rose-dim); color: var(--rose); font-family: 'IBM Plex Mono', monospace; font-size: 11px; }

  /* Cards */
  .rl-cards { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; max-width: 800px; margin: 0 auto; padding: 40px 24px; }
  .rl-card { display: flex; flex-direction: column; align-items: center; text-align: center; padding: 40px 28px 32px; border: 1px solid var(--b2); border-radius: 16px; background: var(--surf); text-decoration: none; color: inherit; transition: all 0.2s; }
  .rl-card:hover { border-color: var(--rose-border); transform: translateY(-3px); }
  .rl-card-icon { font-size: 40px; margin-bottom: 16px; }
  .rl-card h2 { font-family: 'Cinzel', serif; font-size: 20px; font-weight: 600; color: var(--gold); margin: 0 0 10px; }
  .rl-card p { font-size: 14px; color: var(--muted); line-height: 1.5; margin: 0 0 20px; }
  .rl-card-cta { font-family: 'IBM Plex Mono', monospace; font-size: 12px; color: var(--rose); border: 1px solid var(--rose-border); padding: 6px 16px; border-radius: 8px; transition: all 0.15s; }
  .rl-card:hover .rl-card-cta { background: var(--rose-dim); }

  /* CTA */
  .rl-cta-wrap { text-align: center; padding: 20px 24px 80px; }
  .rl-cta-btn { display: inline-block; font-family: 'Cinzel', serif; font-size: 16px; font-weight: 600; color: #fff; background: linear-gradient(135deg, #e879a0, #c9a84c); padding: 14px 36px; border-radius: 12px; text-decoration: none; transition: transform 0.15s, box-shadow 0.15s; }
  .rl-cta-btn:hover { transform: translateY(-2px); box-shadow: 0 8px 30px rgba(232,121,160,0.25); }

  @media (max-width: 640px) {
    .rl-cards { grid-template-columns: 1fr; }
    .rl-hero h1 { font-size: 26px; }
  }
`;
