"use client";

import React, { useState, useEffect, useCallback } from "react";

// ─── Random Archetype Data ───

const RACES = ["Human", "Elf", "Dwarf", "Halfling", "Half-Elf", "Half-Orc", "Gnome", "Tiefling", "Dragonborn"];
const CLASSES = ["Fighter", "Mage", "Cleric", "Thief", "Ranger", "Paladin", "Bard", "Druid", "Monk", "Warlock", "Barbarian"];
const ALIGNMENTS = ["Lawful Good", "Neutral Good", "Chaotic Good", "Lawful Neutral", "True Neutral", "Chaotic Neutral", "Lawful Evil", "Neutral Evil", "Chaotic Evil"];

const APPEARANCE_FRAGMENTS: Record<string, string[]> = {
  Human: [
    "weathered face with deep-set eyes, short-cropped greying hair, strong jawline, battle scars across forearms",
    "young woman with braided auburn hair, freckled skin, bright green eyes, wiry athletic build",
    "broad-shouldered man with a thick black beard, hooked nose, piercing dark eyes, olive complexion",
    "slender woman with pale blonde hair in a tight bun, ice-blue eyes, angular cheekbones, long fingers",
  ],
  Elf: [
    "tall and willowy with silver-white hair flowing past the shoulders, luminous violet eyes, high cheekbones, delicately pointed ears",
    "lithe figure with midnight-black hair and amber eyes, bronze skin, intricate vine tattoos on bare arms",
    "elegant with copper hair in elaborate braids, emerald eyes, porcelain skin with a faint shimmer, wearing crescent moon earrings",
  ],
  Dwarf: [
    "stocky and barrel-chested, flaming red beard braided with iron rings, craggy face, steel-grey eyes, nose broken twice",
    "stout woman with coal-black hair in thick plaits, warm brown eyes, ruddy cheeks, hands calloused from the forge",
    "broad and muscular with a snow-white beard, deep blue eyes, prominent brow ridge, gold clan tattoo on forehead",
  ],
  Halfling: [
    "small and nimble with unruly curly brown hair, mischievous hazel eyes, perpetual grin, bare feet with leathery soles",
    "compact figure with straight black hair and dark eyes, round face, quick darting movements, collection of tiny pouches",
  ],
  "Half-Elf": [
    "striking features blending human ruggedness with elven grace, wavy chestnut hair, one green and one blue eye, slightly pointed ears",
    "lean and tall with golden skin, dark wavy hair, warm brown eyes with flecks of gold, faint elven cheekbone structure",
  ],
  "Half-Orc": [
    "towering and heavily muscled, grey-green skin, prominent lower tusks, close-shaved head with ritual scarification, fierce yellow eyes",
    "powerfully built woman with dusky green skin, wild black hair, deep brown eyes that show unexpected warmth, tribal paint on cheeks",
  ],
  Gnome: [
    "tiny and wiry with an enormous nose, wild white hair standing in all directions, sparkling blue eyes behind round spectacles",
    "small with neat auburn hair, bright curious eyes, cheerful round face, fingers perpetually stained with ink and alchemical residue",
  ],
  Tiefling: [
    "lithe with deep crimson skin, curving ram-like horns, solid gold eyes without pupils, long prehensile tail, sharp canines",
    "slender with dusky purple skin, small swept-back horns, glowing amber eyes, dark hair with streaks of flame-orange",
  ],
  Dragonborn: [
    "massive reptilian humanoid with burnished bronze scales, fierce golden eyes with slit pupils, prominent ridge crest along the skull, powerful clawed hands",
    "tall and imposing with deep blue scales that shimmer like sapphire, pale blue eyes, prominent jaw, frill of spines along the neck",
  ],
};

const ARTISTS_BY_CLASS: Record<string, string> = {
  Fighter: "Larry Elmore",
  Mage: "Clyde Caldwell",
  Cleric: "Larry Elmore",
  Thief: "Brom",
  Ranger: "Keith Parkinson",
  Paladin: "Larry Elmore",
  Bard: "Clyde Caldwell",
  Druid: "Keith Parkinson",
  Monk: "Brom",
  Warlock: "Gerald Brom",
  Barbarian: "Frank Frazetta",
};

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateRandomDescription(): {
  race: string;
  cls: string;
  alignment: string;
  appearance: string;
  prompt: string;
} {
  const race = pickRandom(RACES);
  const cls = pickRandom(CLASSES);
  const alignment = pickRandom(ALIGNMENTS);
  const raceAppearances = APPEARANCE_FRAGMENTS[race] || APPEARANCE_FRAGMENTS.Human;
  const appearance = pickRandom(raceAppearances);
  const artist = ARTISTS_BY_CLASS[cls] || "Larry Elmore";

  const prompt = `half-body portrait of a ${race.toLowerCase()} ${cls.toLowerCase()}, ${appearance}, ${alignment.toLowerCase()} demeanor, art by ${artist}, oil painting, classic fantasy illustration, dramatic lighting, masterpiece, best quality, highly detailed`;

  return { race, cls, alignment, appearance, prompt };
}

// ─── Types ───

type PortraitEntry = {
  id: string;
  image_type: string;
  reference_key: string;
  game_system: string;
  prompt: string;
  image_url: string | null;
  created_at: string;
};

type Character = {
  id: string;
  name: string;
  class: string;
  race: string;
  level: number;
  appearance: string | null;
  backstory: string | null;
  alignment: string | null;
  portrait_url: string | null;
  portrait_prompt: string | null;
  game_system: string;
};

// ─── Portrait Studio Page ───

export default function PortraitStudioPage() {
  // Gallery state
  const [gallery, setGallery] = useState<PortraitEntry[]>([]);
  const [galleryLoading, setGalleryLoading] = useState(true);

  // Generator state
  const [prompt, setPrompt] = useState("");
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);
  const [lastGenerated, setLastGenerated] = useState<string | null>(null);
  const [selectedModel, setSelectedModel] = useState("flux-dev");

  // Character pre-fill
  const [characters, setCharacters] = useState<Character[]>([]);
  const [selectedCharId, setSelectedCharId] = useState<string>("");

  // Lightbox
  const [lightbox, setLightbox] = useState<PortraitEntry | null>(null);
  const [lightboxCharId, setLightboxCharId] = useState("");
  const [assignedMsg, setAssignedMsg] = useState<string | null>(null);

  // Load gallery and characters
  const loadGallery = useCallback(async () => {
    try {
      const res = await fetch("/api/portraits");
      if (res.ok) {
        const data = await res.json();
        setGallery(data.portraits || []);
      }
    } catch {}
    setGalleryLoading(false);
  }, []);

  const loadCharacters = useCallback(async () => {
    try {
      const res = await fetch("/api/characters");
      if (res.ok) {
        const data = await res.json();
        setCharacters(data.characters || []);
      }
    } catch {}
  }, []);

  useEffect(() => {
    loadGallery();
    loadCharacters();
  }, [loadGallery, loadCharacters]);

  // Initialize with a random prompt
  useEffect(() => {
    if (!prompt) {
      const random = generateRandomDescription();
      setPrompt(random.prompt);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  function handleRandomize() {
    const random = generateRandomDescription();
    setPrompt(random.prompt);
    setSelectedCharId("");
  }

  function handleCharacterSelect(charId: string) {
    setSelectedCharId(charId);
    if (!charId) {
      handleRandomize();
      return;
    }
    const char = characters.find((c) => c.id === charId);
    if (!char) return;

    const artist = ARTISTS_BY_CLASS[char.class] || "Larry Elmore";

    if (char.portrait_prompt) {
      setPrompt(char.portrait_prompt);
    } else {
      const desc = char.appearance || `${char.race.toLowerCase()} ${char.class.toLowerCase()}`;
      setPrompt(
        `half-body portrait of ${char.name}, a ${char.race.toLowerCase()} ${char.class.toLowerCase()}, ${desc}, ${char.alignment ? char.alignment.toLowerCase() + " demeanor, " : ""}art by ${artist}, oil painting, classic fantasy illustration, dramatic lighting, masterpiece, best quality, highly detailed`
      );
    }
  }

  async function handleGenerate() {
    if (!prompt.trim() || generating) return;
    setGenerating(true);
    setGenError(null);
    setLastGenerated(null);

    try {
      // Create a reference key — use character ID if selected, else a timestamp key
      const refKey = selectedCharId || `portrait_${Date.now()}`;

      const res = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: prompt.trim(),
          negative_prompt: "blurry, low quality, deformed, bad anatomy, bad hands, extra fingers, missing fingers, fused fingers, too many fingers, mutated hands, text, watermark, photo, photograph, 3d render, cartoon, anime, modern clothing, signature, worst quality, jpeg artifacts, ugly, duplicate, poorly drawn hands, poorly drawn face, extra limbs, extra arms, extra legs",
          image_type: "character_portrait",
          reference_key: refKey,
          game_system: "ad&d-2e",
          model: selectedModel,
          force_regenerate: true,
        }),
      });

      const data = await res.json();

      if (data.image_url) {
        setLastGenerated(data.image_url);
        // Refresh gallery
        await loadGallery();
      } else if (data.error) {
        setGenError(data.error);
      }
    } catch (e: any) {
      setGenError(e.message || "Generation failed");
    }
    setGenerating(false);
  }

  async function handleAssignToCharacter(portraitUrl: string, characterId: string) {
    if (!characterId || !portraitUrl) return;
    try {
      const res = await fetch(`/api/characters/${characterId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ portrait_url: portraitUrl }),
      });
      if (res.ok) {
        await loadCharacters();
        setLightbox(null);
        setAssignedMsg(`Portrait assigned!`);
        setTimeout(() => setAssignedMsg(null), 2000);
      }
    } catch {}
  }

  async function handleDeletePortrait(id: string) {
    if (!confirm("Delete this portrait?")) return;
    try {
      const res = await fetch(`/api/portraits?id=${id}`, { method: "DELETE" });
      if (res.ok) {
        setLightbox(null);
        await loadGallery();
      }
    } catch {}
  }

  async function handleGeneratePromptFromAI() {
    setGenError(null);
    try {
      // If a character is selected, use their data
      const char = characters.find((c) => c.id === selectedCharId);
      const randomDesc = generateRandomDescription();

      const res = await fetch("/api/image-prompt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "character_portrait",
          data: char
            ? { ...char, cache_key: char.id }
            : {
                name: `${randomDesc.race} ${randomDesc.cls}`,
                race: randomDesc.race,
                class: randomDesc.cls,
                level: Math.floor(Math.random() * 8) + 1,
                alignment: randomDesc.alignment,
                appearance: randomDesc.appearance,
              },
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setPrompt(data.prompt);
      }
    } catch (e: any) {
      setGenError(e.message);
    }
  }

  return (
    <>
      <style>{styles}</style>
      <main className="studio-page">
        <div className="studio-container">
          {/* ─── Header ─── */}
          <div className="studio-header">
            <div>
              <h1>Portrait Studio</h1>
              <p className="studio-subtitle">
                Generate character portraits with classic fantasy art styles — Elmore, Caldwell, Easley, Brom
              </p>
            </div>
            <div className="studio-stats">
              <span className="stat-pill">{gallery.filter((g) => g.image_url).length} portraits</span>
            </div>
          </div>

          {/* ─── Generator Panel ─── */}
          <div className="gen-panel">
            <div className="gen-left">
              {/* Preview */}
              <div className="gen-preview">
                {generating ? (
                  <div className="gen-preview-loading">
                    <div className="paint-animation">
                      <span>🎨</span>
                    </div>
                    <p>Painting…</p>
                  </div>
                ) : lastGenerated ? (
                  <img src={lastGenerated} alt="Generated" className="gen-preview-img" />
                ) : (
                  <div className="gen-preview-empty">
                    <span className="preview-icon">🖌</span>
                    <p>Your portrait will appear here</p>
                  </div>
                )}
              </div>
            </div>

            <div className="gen-right">
              {/* Model selector */}
              <div className="gen-field">
                <label className="gen-label">Model</label>
                <select
                  className="gen-select"
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                >
                  <option value="flux-dev">⭐ FLUX.1 Dev — best quality &amp; prompt accuracy (~$0.035)</option>
                  <option value="flux-schnell">FLUX.1 Schnell — fast &amp; cheap (~$0.003)</option>
                  <option value="sdxl">SDXL — classic painterly fantasy art</option>
                </select>
              </div>

              {/* Character selector */}
              <div className="gen-field">
                <label className="gen-label">Pre-fill from character</label>
                <select
                  className="gen-select"
                  value={selectedCharId}
                  onChange={(e) => handleCharacterSelect(e.target.value)}
                >
                  <option value="">Random archetype</option>
                  {characters.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} — {c.race} {c.class}
                    </option>
                  ))}
                </select>
              </div>

              {/* Prompt */}
              <div className="gen-field">
                <label className="gen-label">
                  Prompt
                  <span className="gen-label-hint">(edit freely — FLUX follows your description closely)</span>
                </label>
                <textarea
                  className="gen-textarea"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  rows={6}
                  placeholder="Describe the character portrait…"
                />
              </div>

              {/* Action buttons */}
              <div className="gen-actions">
                <button
                  className="btn-generate"
                  onClick={handleGenerate}
                  disabled={generating || !prompt.trim()}
                >
                  {generating ? "Generating…" : "⚡ Generate Portrait"}
                </button>
                <button className="btn-ghost" onClick={handleRandomize}>
                  🎲 Random
                </button>
                <button className="btn-ghost" onClick={handleGeneratePromptFromAI}>
                  🤖 AI Prompt
                </button>
              </div>

              {genError && <div className="gen-error">{genError}</div>}

              {lastGenerated && selectedCharId && (
                <button
                  className="btn-assign"
                  onClick={() => handleAssignToCharacter(lastGenerated, selectedCharId)}
                >
                  ✓ Assign to {characters.find((c) => c.id === selectedCharId)?.name}
                </button>
              )}
            </div>
          </div>

          {/* ─── Gallery ─── */}
          <div className="gallery-section">
            <h2 className="gallery-title">Portrait Gallery</h2>

            {galleryLoading && <p className="muted">Loading gallery…</p>}

            {!galleryLoading && gallery.filter((g) => g.image_url).length === 0 && (
              <div className="gallery-empty">
                <p>No portraits yet. Generate your first one above.</p>
              </div>
            )}

            <div className="gallery-grid">
              {gallery
                .filter((g) => g.image_url)
                .map((entry) => (
                  <button
                    key={entry.id}
                    className="gallery-card"
                    onClick={() => { setLightboxCharId(""); setAssignedMsg(null); setLightbox(entry); }}
                  >
                    <img src={entry.image_url!} alt="" className="gallery-img" />
                    <div className="gallery-card-info">
                      <div className="gallery-card-key">
                        {entry.reference_key.length > 20
                          ? entry.reference_key.slice(0, 8) + "…"
                          : entry.reference_key}
                      </div>
                    </div>
                  </button>
                ))}
            </div>
          </div>
        </div>

        {/* ─── Lightbox ─── */}
        {lightbox && (
          <div className="lightbox-overlay" onClick={() => setLightbox(null)}>
            <div className="lightbox-modal" onClick={(e) => e.stopPropagation()}>
              <button className="lightbox-close" onClick={() => setLightbox(null)}>✕</button>
              <img src={lightbox.image_url!} alt="" className="lightbox-img" />
              <div className="lightbox-body">
                <div className="lightbox-prompt">{lightbox.prompt}</div>
                <div className="lightbox-actions">
                  {/* Assign to character */}
                  <label className="gen-label" style={{ marginBottom: 4 }}>Assign to character:</label>
                  <div className="lightbox-assign-row">
                    <select
                      className="gen-select"
                      value={lightboxCharId}
                      onChange={(e) => setLightboxCharId(e.target.value)}
                    >
                      <option value="">Select character…</option>
                      {characters.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} — {c.race} {c.class}
                        </option>
                      ))}
                    </select>
                    <button
                      className="btn-assign-sm"
                      disabled={!lightboxCharId}
                      onClick={() => {
                        if (lightboxCharId && lightbox.image_url) {
                          handleAssignToCharacter(lightbox.image_url, lightboxCharId);
                        }
                      }}
                    >
                      Assign
                    </button>
                  </div>

                  {assignedMsg && <div className="assign-success">{assignedMsg}</div>}

                  {/* Reuse prompt */}
                  <button
                    className="btn-ghost"
                    style={{ marginTop: 8 }}
                    onClick={() => {
                      setPrompt(lightbox.prompt);
                      setLightbox(null);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                  >
                    📋 Use this prompt
                  </button>

                  {/* Delete */}
                  <button
                    className="btn-danger"
                    style={{ marginTop: 8 }}
                    onClick={() => handleDeletePortrait(lightbox.id)}
                  >
                    🗑 Delete portrait
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </>
  );
}

// ─── Styles ───

const styles = `
  .studio-page {
    min-height: calc(100vh - 49px);
    padding: 24px;
    background:
      radial-gradient(ellipse at 20% 0%, rgba(212, 168, 55, 0.03) 0%, transparent 50%),
      radial-gradient(ellipse at 80% 100%, rgba(88, 166, 255, 0.02) 0%, transparent 50%),
      #0b0f14;
  }

  .studio-container {
    max-width: 1100px;
    margin: 0 auto;
  }

  .studio-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    flex-wrap: wrap;
    gap: 16px;
    margin-bottom: 28px;
  }

  .studio-header h1 {
    margin: 0;
    font-family: 'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif;
    font-size: 1.8rem;
    color: #e6edf3;
    letter-spacing: -0.01em;
  }

  .studio-subtitle {
    margin: 4px 0 0;
    font-size: 14px;
    color: #6a7a8a;
  }

  .stat-pill {
    font-size: 12px;
    padding: 4px 12px;
    background: rgba(212, 168, 55, 0.08);
    border: 1px solid rgba(212, 168, 55, 0.15);
    border-radius: 20px;
    color: #d4a837;
    font-weight: 600;
  }

  /* ── Generator Panel ── */
  .gen-panel {
    display: grid;
    grid-template-columns: 340px 1fr;
    gap: 24px;
    padding: 20px;
    background: rgba(13, 17, 23, 0.6);
    border: 1px solid #1c2333;
    border-radius: 16px;
    margin-bottom: 40px;
  }

  @media (max-width: 768px) {
    .gen-panel { grid-template-columns: 1fr; }
  }

  .gen-preview {
    width: 100%;
    aspect-ratio: 2/3;
    border-radius: 12px;
    overflow: hidden;
    border: 1px solid #2a3444;
    background: #080c10;
  }

  .gen-preview-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }

  .gen-preview-loading, .gen-preview-empty {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 12px;
    color: #4a5a6a;
    font-size: 14px;
    text-align: center;
    padding: 20px;
  }

  .preview-icon { font-size: 48px; opacity: 0.4; }

  .paint-animation {
    font-size: 48px;
    animation: wobble 1.2s ease-in-out infinite;
  }

  @keyframes wobble {
    0%, 100% { transform: rotate(-5deg) scale(1); }
    50% { transform: rotate(5deg) scale(1.1); }
  }

  .gen-preview-loading p {
    font-family: 'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif;
    color: #d4a837;
    font-style: italic;
    animation: pulse 2s ease infinite;
  }

  @keyframes pulse {
    0%, 100% { opacity: 0.5; }
    50% { opacity: 1; }
  }

  .gen-field {
    margin-bottom: 14px;
  }

  .gen-label {
    display: block;
    font-size: 12px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: #8b949e;
    margin-bottom: 6px;
  }

  .gen-label-hint {
    font-weight: 400;
    text-transform: none;
    letter-spacing: 0;
    color: #4a5a6a;
    margin-left: 6px;
    font-size: 11px;
  }

  .gen-select {
    width: 100%;
    padding: 9px 12px;
    border-radius: 8px;
    border: 1px solid #2a3444;
    background: #0d1117;
    color: #e6edf3;
    font-size: 13px;
    font-family: inherit;
    cursor: pointer;
    appearance: none;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='%236a7a8a'%3E%3Cpath d='M6 8L1 3h10z'/%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 12px center;
  }

  .gen-select:focus { border-color: #d4a837; outline: none; }

  .gen-textarea {
    width: 100%;
    padding: 10px 12px;
    border-radius: 8px;
    border: 1px solid #2a3444;
    background: #080c10;
    color: #e6edf3;
    font-size: 13px;
    font-family: inherit;
    resize: vertical;
    line-height: 1.5;
    box-sizing: border-box;
  }

  .gen-textarea:focus { border-color: #d4a837; outline: none; }

  .gen-actions {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    margin-bottom: 10px;
  }

  .btn-generate {
    padding: 10px 20px;
    border-radius: 10px;
    border: none;
    background: linear-gradient(135deg, #d4a837, #b8922d);
    color: #0d1117;
    font-weight: 700;
    font-size: 14px;
    cursor: pointer;
    transition: all 0.15s;
    box-shadow: 0 2px 8px rgba(212, 168, 55, 0.2);
  }

  .btn-generate:hover:not(:disabled) {
    transform: translateY(-1px);
    box-shadow: 0 4px 16px rgba(212, 168, 55, 0.3);
  }

  .btn-generate:disabled { opacity: 0.4; cursor: not-allowed; transform: none; }

  .btn-ghost {
    padding: 9px 14px;
    border-radius: 8px;
    border: 1px solid #2a3444;
    background: transparent;
    color: #8b949e;
    font-size: 13px;
    cursor: pointer;
    transition: all 0.15s;
  }

  .btn-ghost:hover { border-color: #4a5a6a; color: #c8b880; }

  .btn-assign {
    width: 100%;
    padding: 10px 16px;
    border-radius: 8px;
    border: 1px solid rgba(63, 185, 80, 0.3);
    background: rgba(63, 185, 80, 0.08);
    color: #3fb950;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.15s;
  }

  .btn-assign:hover { background: rgba(63, 185, 80, 0.15); }

  .btn-assign-sm {
    padding: 8px 16px;
    border-radius: 8px;
    border: none;
    background: #d4a837;
    color: #0d1117;
    font-weight: 600;
    font-size: 13px;
    cursor: pointer;
    flex-shrink: 0;
  }

  .gen-error {
    font-size: 13px;
    color: #f85149;
    padding: 8px 12px;
    background: rgba(248, 81, 73, 0.06);
    border: 1px solid rgba(248, 81, 73, 0.15);
    border-radius: 8px;
    margin-bottom: 10px;
  }

  /* ── Gallery ── */
  .gallery-section { margin-top: 12px; }

  .gallery-title {
    font-family: 'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif;
    font-size: 1.2rem;
    color: #c8b880;
    margin: 0 0 16px;
    padding-bottom: 12px;
    border-bottom: 1px solid #1c2333;
  }

  .gallery-empty {
    padding: 40px 20px;
    text-align: center;
    border: 1px dashed #2a3444;
    border-radius: 12px;
    color: #4a5a6a;
    font-size: 14px;
  }

  .gallery-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
    gap: 12px;
  }

  .gallery-card {
    position: relative;
    border-radius: 10px;
    overflow: hidden;
    border: 1px solid #1c2333;
    background: #0d1117;
    cursor: pointer;
    transition: all 0.2s;
    padding: 0;
    text-align: left;
    aspect-ratio: 2/3;
  }

  .gallery-card:hover {
    border-color: #d4a837;
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
  }

  .gallery-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }

  .gallery-card-info {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    padding: 8px 10px;
    background: linear-gradient(transparent, rgba(0, 0, 0, 0.8));
  }

  .gallery-card-key {
    font-size: 11px;
    color: #8b949e;
    font-family: monospace;
  }

  /* ── Lightbox ── */
  .lightbox-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.85);
    z-index: 1000;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
    backdrop-filter: blur(4px);
  }

  .lightbox-modal {
    max-width: 700px;
    width: 100%;
    max-height: 90vh;
    overflow-y: auto;
    background: #0d1117;
    border: 1px solid #2a3444;
    border-radius: 16px;
    position: relative;
  }

  .lightbox-close {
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

  .lightbox-img {
    width: 100%;
    display: block;
    border-radius: 16px 16px 0 0;
  }

  .lightbox-body {
    padding: 16px 20px 20px;
  }

  .lightbox-prompt {
    font-size: 12px;
    color: #6a7a8a;
    line-height: 1.5;
    margin-bottom: 16px;
    background: rgba(20, 28, 38, 0.5);
    padding: 10px 12px;
    border-radius: 8px;
    font-family: monospace;
    word-break: break-word;
  }

  .lightbox-assign-row {
    display: flex;
    gap: 8px;
  }

  .btn-danger {
    display: block;
    width: 100%;
    padding: 8px 16px;
    border: 1px solid rgba(248, 81, 73, 0.3);
    border-radius: 8px;
    background: rgba(248, 81, 73, 0.1);
    color: #f85149;
    font-size: 13px;
    cursor: pointer;
    transition: all 0.15s;
  }
  .btn-danger:hover {
    background: rgba(248, 81, 73, 0.2);
    border-color: rgba(248, 81, 73, 0.5);
  }

  .assign-success {
    margin-top: 8px;
    padding: 6px 12px;
    border-radius: 6px;
    background: rgba(63, 185, 80, 0.15);
    color: #3fb950;
    font-size: 12px;
    text-align: center;
  }

  .muted { color: #4a5a6a; font-size: 14px; }
`;
