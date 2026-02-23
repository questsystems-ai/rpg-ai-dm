"use client";

import React, { useState, useEffect, useCallback } from "react";

// ─── Types ───

type Character = {
  id: string;
  name: string;
  class: string;
  race: string;
  level: number;
  hp_current: number;
  hp_max: number;
  ac: number;
  thac0: number;
  stats: Record<string, number>;
  inventory: string[];
  spells: string[];
  conditions: string[];
  notes: string | null;
  game_system: string;
  backstory: string | null;
  portrait_url: string | null;
  portrait_prompt: string | null;
  weapon_details: any[];
  item_details: any[];
  proficiencies: string[];
  alignment: string | null;
  deity: string | null;
  age: number | null;
  height: string | null;
  weight_lbs: number | null;
  appearance: string | null;
  source_system: string | null;
  source_data: any;
  campaigns?: any[];
  created_at: string;
};

// ─── Constants ───

const GAME_SYSTEMS = [
  { value: "ad&d-2e", label: "AD&D 2nd Edition" },
  { value: "ad&d-1e", label: "AD&D 1st Edition" },
  { value: "d&d-5e", label: "D&D 5th Edition" },
  { value: "d&d-3.5e", label: "D&D 3.5 Edition" },
  { value: "palladium", label: "Palladium / Megaversal" },
  { value: "gurps", label: "GURPS" },
  { value: "shadowrun", label: "Shadowrun" },
  { value: "call-of-cthulhu", label: "Call of Cthulhu" },
  { value: "other", label: "Other" },
];

const SYSTEM_LABEL: Record<string, string> = {};
GAME_SYSTEMS.forEach((s) => (SYSTEM_LABEL[s.value] = s.label));

function getClassIcon(cls: string): string {
  switch (cls.toLowerCase()) {
    case "fighter": case "warrior": return "⚔";
    case "mage": case "wizard": case "magic-user": return "🔮";
    case "cleric": case "priest": return "✝";
    case "thief": case "rogue": return "🗡";
    case "ranger": return "🏹";
    case "paladin": return "🛡";
    case "bard": return "🎵";
    case "druid": return "🌿";
    case "monk": return "👊";
    case "ninja": return "🥷";
    default: return "👤";
  }
}

// ─── Item Helpers ───

function categorizeItem(name: string): string {
  const n = name.toLowerCase();
  if (/sword|axe|bow|mace|dagger|hammer|staff|spear|lance|flail|crossbow|sling|halberd/i.test(n)) return "weapon";
  if (/armor|mail|plate|shield|helm|helmet|bracers|gauntlet/i.test(n)) return "armor";
  if (/potion|elixir|salve|oil|vial/i.test(n)) return "potion";
  if (/scroll|spellbook|tome|book|wand|rod|ring|amulet|cloak|boots|gem|crystal/i.test(n)) return "magic";
  if (/rope|torch|lantern|ration|tent|bedroll|hook|tool|pick|caltrops|herbs/i.test(n)) return "gear";
  if (/holy symbol|component|focus|incense/i.test(n)) return "focus";
  return "item";
}

function itemIcon(name: string): string {
  const cat = categorizeItem(name);
  switch (cat) {
    case "weapon": return "⚔";
    case "armor": return "🛡";
    case "potion": return "🧪";
    case "magic": return "✨";
    case "gear": return "🎒";
    case "focus": return "🔮";
    default: return "📦";
  }
}

// ─── ItemCard Component ───

function ItemCard({
  name,
  meta,
  category,
  characterId,
  fallbackIcon,
}: {
  name: string;
  meta?: string[];
  category: string;
  characterId: string;
  fallbackIcon: string;
}) {
  const [thumb, setThumb] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [detail, setDetail] = useState<{ url: string; prompt: string } | null>(null);
  const [showDetail, setShowDetail] = useState(false);

  // Normalized key for caching
  const cacheKey = `${name.toLowerCase().replace(/[^a-z0-9]+/g, "_")}`;

  // Check cache on mount
  useEffect(() => {
    fetch(`/api/generate-image?type=${category}&key=${cacheKey}&system=ad%26d-2e`)
      .then((r) => r.json())
      .then((d) => {
        if (d.found && d.image_url) {
          setThumb(d.image_url);
          setDetail({ url: d.image_url, prompt: d.prompt || "" });
        }
      })
      .catch(() => {});
  }, [cacheKey, category]);

  async function generateImage() {
    if (loading) return;
    setLoading(true);
    try {
      // Ask Claude for a prompt
      const promptRes = await fetch("/api/image-prompt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: category === "weapon" ? "weapon" : "item",
          data: { name, category, character_id: characterId },
        }),
      });
      let itemPrompt = `${name}, fantasy RPG item, painted illustration, dark background, masterpiece`;
      if (promptRes.ok) {
        const pd = await promptRes.json();
        if (pd.prompt) itemPrompt = pd.prompt;
      }

      // Generate
      const genRes = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: itemPrompt,
          image_type: category,
          reference_key: cacheKey,
          game_system: "ad&d-2e",
          model: "flux-schnell",
          force_regenerate: true,
        }),
      });
      const genData = await genRes.json();
      if (genData.image_url) {
        setThumb(genData.image_url);
        setDetail({ url: genData.image_url, prompt: itemPrompt });
      }
    } catch {}
    setLoading(false);
  }

  return (
    <>
      <div
        className="item-card has-image"
        onClick={() => thumb ? setShowDetail(true) : generateImage()}
        title={thumb ? "Click to view detail" : "Click to generate image"}
      >
        {thumb ? (
          <div className="item-thumb">
            <img src={thumb} alt={name} />
          </div>
        ) : (
          <div className="item-icon">
            {loading ? <span className="item-spin">⏳</span> : fallbackIcon}
          </div>
        )}
        <div className="item-info">
          <div className="item-name">{name}</div>
          {meta && meta.map((m, i) => <div key={i} className="item-meta">{m}</div>)}
          {!thumb && !loading && (
            <div className="item-gen-hint">click to generate</div>
          )}
          {loading && <div className="item-gen-hint">generating…</div>}
        </div>
      </div>

      {/* Detail popup */}
      {showDetail && detail && (
        <div className="item-detail-overlay" onClick={() => setShowDetail(false)}>
          <div className="item-detail-modal" onClick={(e) => e.stopPropagation()}>
            <button className="item-detail-close" onClick={() => setShowDetail(false)}>✕</button>
            <img src={detail.url} alt={name} className="item-detail-img" />
            <div className="item-detail-body">
              <h3 className="item-detail-name">{name}</h3>
              {meta && meta.length > 0 && (
                <div className="item-detail-stats">
                  {meta.map((m, i) => <span key={i} className="item-detail-stat">{m}</span>)}
                </div>
              )}
              <div className="item-detail-prompt">{detail.prompt}</div>
              <button
                className="btn-ghost"
                style={{ marginTop: 8, width: "100%" }}
                onClick={(e) => { e.stopPropagation(); generateImage(); }}
                disabled={loading}
              >
                {loading ? "Regenerating…" : "🔄 Regenerate image"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// ─── Character Sheet Component ───

function CharacterSheet({
  character: initialChar,
  onClose,
  onUpdate,
  onDelete,
}: {
  character: Character;
  onClose: () => void;
  onUpdate: (char: Character) => void;
  onDelete: (id: string) => void;
}) {
  const [char, setChar] = useState<Character>(initialChar);
  const [tab, setTab] = useState<"stats" | "gear" | "spells" | "bio" | "portrait">("stats");
  const [saving, setSaving] = useState(false);
  const [promptLoading, setPromptLoading] = useState(false);
  const [editingBackstory, setEditingBackstory] = useState(false);
  const [backstoryDraft, setBackstoryDraft] = useState(char.backstory || "");
  const [promptDraft, setPromptDraft] = useState(char.portrait_prompt || "");
  const [transmuteTarget, setTransmuteTarget] = useState("");
  const [transmuting, setTransmuting] = useState(false);
  const [transmuteResult, setTransmuteResult] = useState<string | null>(null);
  const [imageGenerating, setImageGenerating] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);
  const [showGallery, setShowGallery] = useState(false);
  const [galleryImages, setGalleryImages] = useState<{id:string;image_url:string;prompt:string}[]>([]);
  const [galleryLoading, setGalleryLoading] = useState(false);

  async function loadGallery() {
    setGalleryLoading(true);
    try {
      const res = await fetch("/api/portraits");
      if (res.ok) {
        const data = await res.json();
        setGalleryImages((data.portraits || []).filter((p: any) => p.image_url));
      }
    } catch {}
    setGalleryLoading(false);
  }

  async function saveField(updates: Partial<Character>) {
    setSaving(true);
    try {
      const res = await fetch(`/api/characters/${char.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      if (res.ok) {
        const updated = await res.json();
        setChar(updated);
        onUpdate(updated);
      }
    } catch {}
    setSaving(false);
  }

  async function generatePortraitPrompt() {
    setPromptLoading(true);
    try {
      const res = await fetch("/api/image-prompt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "character_portrait",
          data: {
            ...char,
            cache_key: char.id,
          },
        }),
      });
      if (res.ok) {
        const data = await res.json();
        // Store the SDXL prompt directly — negative prompt is handled separately by the API
        const fullPrompt = data.prompt;
        setPromptDraft(fullPrompt);
        await saveField({ portrait_prompt: fullPrompt });
      }
    } catch {}
    setPromptLoading(false);
  }

  async function generatePortraitImage(forceRegen = false) {
    if (!promptDraft && !char.portrait_prompt) {
      setImageError("Generate a prompt first, then generate the image.");
      return;
    }
    setImageGenerating(true);
    setImageError(null);
    try {
      const rawPrompt = promptDraft || char.portrait_prompt || "";

      // The prompt is now a single SDXL-formatted string — send it directly
      // Negative prompt is handled by the API defaults or Claude's JSON output
      const res = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: rawPrompt.trim(),
          negative_prompt: "blurry, low quality, deformed, bad anatomy, bad hands, extra fingers, missing fingers, fused fingers, too many fingers, mutated hands, text, watermark, photo, photograph, 3d render, cartoon, anime, modern clothing, signature, worst quality, jpeg artifacts, ugly, duplicate, poorly drawn hands, poorly drawn face, extra limbs, extra arms, extra legs",
          image_type: "character_portrait",
          reference_key: char.id,
          game_system: char.game_system,
          model: "flux-dev",
          force_regenerate: forceRegen,
        }),
      });

      const data = await res.json();

      if (data.image_url) {
        await saveField({ portrait_url: data.image_url });
        setChar((prev) => ({ ...prev, portrait_url: data.image_url }));
      } else if (data.prompt_cached) {
        setImageError("FAL_KEY not configured. Get your API key at fal.ai/dashboard/keys and add FAL_KEY to .env.local");
      } else if (data.error) {
        setImageError(data.error);
      }
    } catch (e: any) {
      setImageError(e.message || "Image generation failed");
    }
    setImageGenerating(false);
  }

  async function handleTransmute() {
    if (!transmuteTarget) return;
    setTransmuting(true);
    setTransmuteResult(null);
    try {
      const res = await fetch("/api/characters/transmute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          characterId: char.id,
          targetSystem: transmuteTarget,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setTransmuteResult(
          `Created "${data.character.name}" for ${SYSTEM_LABEL[transmuteTarget] || transmuteTarget}. ${data.conversion_summary || ""}`
        );
      } else {
        setTransmuteResult(`Error: ${data.error}`);
      }
    } catch (e: any) {
      setTransmuteResult(`Error: ${e.message}`);
    }
    setTransmuting(false);
  }

  async function handleDelete() {
    if (!confirm(`Delete ${char.name}? This cannot be undone.`)) return;
    const res = await fetch(`/api/characters/${char.id}`, { method: "DELETE" });
    if (res.ok) {
      onDelete(char.id);
      onClose();
    }
  }

  const hpPct = char.hp_max > 0 ? (char.hp_current / char.hp_max) * 100 : 0;
  const hpColor = hpPct > 60 ? "#3fb950" : hpPct > 30 ? "#d29922" : "#f85149";
  const statNames = ["str", "dex", "con", "int", "wis", "cha"];

  return (
    <div className="sheet-overlay" onClick={onClose}>
      <div className="sheet-modal" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="sheet-header">
          <div className="sheet-header-left">
            <div className="sheet-icon">{getClassIcon(char.class)}</div>
            <div>
              <h2 className="sheet-name">{char.name}</h2>
              <div className="sheet-subtitle">
                Level {char.level} {char.race} {char.class}
                {char.alignment && <span> · {char.alignment}</span>}
              </div>
              <div className="sheet-system">
                {SYSTEM_LABEL[char.game_system] || char.game_system}
                {char.source_system && (
                  <span className="converted-tag">
                    converted from {SYSTEM_LABEL[char.source_system] || char.source_system}
                  </span>
                )}
              </div>
            </div>
          </div>
          <div className="sheet-header-right">
            <div className="sheet-hp">
              <span className="hp-label">HP</span>
              <span className="hp-value" style={{ color: hpColor }}>
                {char.hp_current}/{char.hp_max}
              </span>
              <div className="hp-bar-lg">
                <div className="hp-fill-lg" style={{ width: `${hpPct}%`, background: hpColor }} />
              </div>
            </div>
            <button className="btn-close" onClick={onClose}>✕</button>
          </div>
        </div>

        {/* Portrait + Quick Stats row */}
        <div className="sheet-top-row">
          <div className="portrait-area">
            {char.portrait_url ? (
              <img src={char.portrait_url} alt={char.name} className="portrait-img" />
            ) : (
              <div className="portrait-placeholder">
                <span>{getClassIcon(char.class)}</span>
                <span className="portrait-hint">No portrait yet</span>
              </div>
            )}
          </div>
          <div className="quick-stats">
            <div className="stat-grid">
              {statNames.map((s) => (
                <div key={s} className="stat-cell">
                  <div className="stat-label">{s.toUpperCase()}</div>
                  <div className="stat-value">{char.stats?.[s] ?? "—"}</div>
                  <div className="stat-mod">
                    {char.stats?.[s] != null ? formatMod(char.stats[s]) : ""}
                  </div>
                </div>
              ))}
            </div>
            <div className="combat-row">
              <div className="combat-cell">
                <span className="combat-label">AC</span>
                <span className="combat-value">{char.ac}</span>
              </div>
              <div className="combat-cell">
                <span className="combat-label">THAC0</span>
                <span className="combat-value">{char.thac0}</span>
              </div>
              <div className="combat-cell">
                <span className="combat-label">Level</span>
                <span className="combat-value">{char.level}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="sheet-tabs">
          {(["stats", "gear", "spells", "bio", "portrait"] as const).map((t) => (
            <button
              key={t}
              className={`sheet-tab ${tab === t ? "active" : ""}`}
              onClick={() => setTab(t)}
            >
              {t === "stats" ? "Stats & Skills" : t === "gear" ? "Equipment" : t === "spells" ? "Spells" : t === "bio" ? "Backstory" : "Portrait"}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="sheet-body">
          {tab === "stats" && (
            <div className="tab-content">
              {char.proficiencies && char.proficiencies.length > 0 && (
                <div className="section">
                  <h3>Proficiencies</h3>
                  <div className="tag-list">
                    {char.proficiencies.map((p, i) => (
                      <span key={i} className="tag">{typeof p === 'string' ? p : JSON.stringify(p)}</span>
                    ))}
                  </div>
                </div>
              )}
              {char.conditions && char.conditions.length > 0 && (
                <div className="section">
                  <h3>Conditions</h3>
                  <div className="tag-list">
                    {char.conditions.map((c, i) => (
                      <span key={i} className="tag condition">{c}</span>
                    ))}
                  </div>
                </div>
              )}
              {char.notes && (
                <div className="section">
                  <h3>Notes</h3>
                  <div className="notes-text">{char.notes}</div>
                </div>
              )}
              {/* Transmute */}
              <div className="section transmute-section">
                <h3>Transmute to Another System</h3>
                <div className="transmute-row">
                  <select
                    value={transmuteTarget}
                    onChange={(e) => setTransmuteTarget(e.target.value)}
                    className="select-input"
                  >
                    <option value="">Select target system…</option>
                    {GAME_SYSTEMS.filter((s) => s.value !== char.game_system).map((s) => (
                      <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                  </select>
                  <button
                    onClick={handleTransmute}
                    disabled={!transmuteTarget || transmuting}
                    className="btn-action"
                  >
                    {transmuting ? "Converting…" : "Transmute"}
                  </button>
                </div>
                {transmuteResult && (
                  <div className="transmute-result">{transmuteResult}</div>
                )}
              </div>
            </div>
          )}

          {tab === "gear" && (
            <div className="tab-content">
              <div className="section">
                <h3>Weapons</h3>
                {char.weapon_details && char.weapon_details.length > 0 ? (
                  <div className="item-grid">
                    {char.weapon_details.map((w: any, i: number) => (
                      <ItemCard
                        key={`w-${i}`}
                        name={w.name}
                        meta={[w.damage && `Dmg: ${w.damage}`, w.speed && `Spd: ${w.speed}`, w.type].filter(Boolean)}
                        category="weapon"
                        characterId={char.id}
                        fallbackIcon="⚔"
                      />
                    ))}
                  </div>
                ) : (
                  <div className="empty-section">Weapons from inventory: {char.inventory.filter(
                    (i) => /sword|axe|bow|mace|dagger|hammer|staff|spear|lance|flail/i.test(i)
                  ).join(", ") || "none detected"}</div>
                )}
              </div>
              <div className="section">
                <h3>Inventory</h3>
                <div className="item-grid">
                  {char.inventory
                    .filter((item) => !/^\d+\s*gp$/i.test(item.trim()))
                    .map((item, i) => (
                      <ItemCard
                        key={`inv-${i}`}
                        name={item}
                        category={categorizeItem(item)}
                        characterId={char.id}
                        fallbackIcon={itemIcon(item)}
                      />
                    ))}
                </div>
                {char.inventory.some((i) => /^\d+\s*gp$/i.test(i.trim())) && (
                  <div className="gold-line">
                    💰 {char.inventory.find((i) => /gp/i.test(i))}
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === "spells" && (
            <div className="tab-content">
              {char.spells && char.spells.length > 0 ? (
                <div className="section">
                  <h3>Spells Known / Memorized</h3>
                  <div className="spell-grid">
                    {char.spells.map((spell, i) => (
                      <div key={i} className="spell-card">
                        <span className="spell-icon">✦</span>
                        <span>{spell}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="empty-section">
                  {/fighter|thief|rogue|ranger/i.test(char.class)
                    ? `${char.class}s don't typically have spells at this level.`
                    : "No spells recorded."}
                </div>
              )}
            </div>
          )}

          {tab === "bio" && (
            <div className="tab-content">
              <div className="section">
                <h3>Details</h3>
                <div className="bio-grid">
                  {char.age && <div><span className="bio-label">Age:</span> {char.age}</div>}
                  {char.height && <div><span className="bio-label">Height:</span> {char.height}</div>}
                  {char.weight_lbs && <div><span className="bio-label">Weight:</span> {char.weight_lbs} lbs</div>}
                  {char.deity && <div><span className="bio-label">Deity:</span> {char.deity}</div>}
                  {char.alignment && <div><span className="bio-label">Alignment:</span> {char.alignment}</div>}
                </div>
                {char.appearance && (
                  <div className="appearance-text">{char.appearance}</div>
                )}
              </div>
              <div className="section">
                <h3>
                  Backstory
                  <button
                    className="btn-edit-inline"
                    onClick={() => { setEditingBackstory(!editingBackstory); setBackstoryDraft(char.backstory || ""); }}
                  >
                    {editingBackstory ? "cancel" : "edit"}
                  </button>
                </h3>
                {editingBackstory ? (
                  <div>
                    <textarea
                      className="bio-textarea"
                      value={backstoryDraft}
                      onChange={(e) => setBackstoryDraft(e.target.value)}
                      rows={8}
                      placeholder="Write your character's backstory…"
                    />
                    <button
                      className="btn-action"
                      disabled={saving}
                      onClick={async () => {
                        await saveField({ backstory: backstoryDraft });
                        setEditingBackstory(false);
                      }}
                    >
                      {saving ? "Saving…" : "Save Backstory"}
                    </button>
                  </div>
                ) : (
                  <div className="backstory-text">
                    {char.backstory || "No backstory yet. Click edit to add one."}
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === "portrait" && (
            <div className="tab-content">
              <div className="section">
                <h3>Character Portrait</h3>
                <div className="portrait-large-area">
                  {char.portrait_url ? (
                    <img src={char.portrait_url} alt={char.name} className="portrait-large" />
                  ) : (
                    <div className="portrait-large-placeholder">
                      <span className="portrait-large-icon">{getClassIcon(char.class)}</span>
                      <p>Generate a prompt, then generate the image</p>
                    </div>
                  )}
                </div>
                {char.portrait_url && (
                  <div className="portrait-actions-row" style={{ marginTop: 8, textAlign: "center" }}>
                    <button
                      className="btn-secondary"
                      onClick={() => generatePortraitImage(true)}
                      disabled={imageGenerating || !promptDraft}
                    >
                      {imageGenerating ? "Regenerating…" : "Regenerate Image"}
                    </button>
                  </div>
                )}
                <div className="portrait-picker-row">
                  <button className="btn-action" onClick={() => { setShowGallery(true); loadGallery(); }}>
                    🖼 Pick from Gallery
                  </button>
                  <a href="/portraits" className="btn-secondary" style={{ textDecoration: "none", display: "inline-block", textAlign: "center" }}>
                    🎨 Open Portrait Studio
                  </a>
                </div>
              </div>
              <div className="section">
                <h3>Image Generation Prompt</h3>
                <div className="prompt-actions" style={{ marginBottom: 8 }}>
                  <button
                    className="btn-action"
                    onClick={generatePortraitPrompt}
                    disabled={promptLoading}
                  >
                    {promptLoading ? "Generating…" : char.portrait_prompt ? "Regenerate Prompt" : "1. Generate Prompt"}
                  </button>
                  <button
                    className="btn-action"
                    onClick={() => generatePortraitImage(false)}
                    disabled={imageGenerating || (!promptDraft && !char.portrait_prompt)}
                    style={{ background: promptDraft ? "#3fb950" : undefined, color: promptDraft ? "#fff" : undefined }}
                  >
                    {imageGenerating ? "Generating Image…" : "2. Generate Image"}
                  </button>
                </div>
                {imageError && (
                  <div className="image-error">{imageError}</div>
                )}
                <textarea
                  className="bio-textarea prompt-textarea"
                  value={promptDraft}
                  onChange={(e) => setPromptDraft(e.target.value)}
                  rows={6}
                  placeholder="AI-generated prompt will appear here. You can edit it before generating."
                />
                <div className="prompt-actions">
                  <button
                    className="btn-secondary"
                    disabled={saving || !promptDraft}
                    onClick={() => saveField({ portrait_prompt: promptDraft })}
                  >
                    {saving ? "Saving…" : "Save Prompt"}
                  </button>
                  {promptDraft && (
                    <button
                      className="btn-secondary"
                      onClick={() => navigator.clipboard.writeText(promptDraft)}
                    >
                      Copy to Clipboard
                    </button>
                  )}
                </div>
                <div className="prompt-hint">
                  Or paste a portrait URL directly:
                </div>
                <div className="url-input-row">
                  <input
                    type="text"
                    placeholder="Paste portrait image URL here…"
                    className="text-input"
                    defaultValue={char.portrait_url || ""}
                    onBlur={(e) => {
                      const url = e.target.value.trim();
                      if (url && url !== char.portrait_url) {
                        saveField({ portrait_url: url });
                      }
                    }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="sheet-footer">
          <button className="btn-danger" onClick={handleDelete}>Delete Character</button>
          <span className="footer-id">ID: {char.id.slice(0, 8)}…</span>
        </div>
      </div>

      {/* Gallery Picker Overlay */}
      {showGallery && (
        <div className="gallery-picker-overlay" onClick={() => setShowGallery(false)}>
          <div className="gallery-picker-modal" onClick={(e) => e.stopPropagation()}>
            <div className="gallery-picker-header">
              <h3>Pick a Portrait</h3>
              <button className="gallery-picker-close" onClick={() => setShowGallery(false)}>✕</button>
            </div>
            {galleryLoading && <p style={{ padding: 20, color: "#6a7a8a", textAlign: "center" }}>Loading…</p>}
            {!galleryLoading && galleryImages.length === 0 && (
              <div style={{ padding: 30, textAlign: "center", color: "#4a5a6a" }}>
                <p>No portraits in gallery yet.</p>
                <a href="/portraits" style={{ color: "#d4a837" }}>Open Portrait Studio to generate some →</a>
              </div>
            )}
            <div className="gallery-picker-grid">
              {galleryImages.map((img) => (
                <button
                  key={img.id}
                  className="gallery-picker-item"
                  onClick={async () => {
                    await saveField({ portrait_url: img.image_url });
                    setChar((prev) => ({ ...prev, portrait_url: img.image_url }));
                    setShowGallery(false);
                  }}
                >
                  <img src={img.image_url} alt="" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function formatMod(stat: number): string {
  // AD&D 2e doesn't use simple +/- mods like 5e, but we show the general direction
  if (stat >= 16) return "↑";
  if (stat <= 8) return "↓";
  return "";
}

// ─── Main Characters Page ───

export default function CharactersPage() {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [grouped, setGrouped] = useState<Record<string, Character[]>>({});
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Character | null>(null);
  const [filterSystem, setFilterSystem] = useState<string>("");

  const loadCharacters = useCallback(async () => {
    try {
      const url = filterSystem
        ? `/api/characters?system=${encodeURIComponent(filterSystem)}`
        : "/api/characters";
      const res = await fetch(url);
      const data = await res.json();
      setCharacters(data.characters || []);
      setGrouped(data.grouped || {});
    } catch {}
    setLoading(false);
  }, [filterSystem]);

  useEffect(() => { loadCharacters(); }, [loadCharacters]);

  function handleUpdate(updated: Character) {
    setCharacters((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    setSelected(updated);
    // Regroup
    const g: Record<string, Character[]> = {};
    const all = characters.map((c) => (c.id === updated.id ? updated : c));
    for (const c of all) {
      const sys = c.game_system || "unknown";
      if (!g[sys]) g[sys] = [];
      g[sys].push(c);
    }
    setGrouped(g);
  }

  function handleDelete(id: string) {
    setCharacters((prev) => prev.filter((c) => c.id !== id));
    loadCharacters(); // refresh grouping
  }

  const systemsPresent = Object.keys(grouped).sort();

  return (
    <>
      <style>{styles}</style>
      <main className="chars-page">
        <div className="chars-container">
          <div className="chars-header">
            <div>
              <h1>Characters</h1>
              <p className="chars-subtitle">
                {characters.length} character{characters.length !== 1 ? "s" : ""} across{" "}
                {systemsPresent.length} system{systemsPresent.length !== 1 ? "s" : ""}
              </p>
            </div>
            <div className="chars-actions">
              <select
                value={filterSystem}
                onChange={(e) => setFilterSystem(e.target.value)}
                className="select-input"
              >
                <option value="">All Systems</option>
                {GAME_SYSTEMS.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>
          </div>

          {loading && <p className="muted">Loading characters…</p>}

          {!loading && characters.length === 0 && (
            <div className="empty-state">
              <p>No characters yet.</p>
              <p className="muted">
                Run <code>npx tsx scripts/seed_campaign.ts</code> to create test characters,
                or create characters through the campaign setup.
              </p>
            </div>
          )}

          {systemsPresent.map((sys) => (
            <div key={sys} className="system-group">
              <div className="system-header">
                <span className="system-name">{SYSTEM_LABEL[sys] || sys}</span>
                <span className="system-count">{grouped[sys]?.length || 0}</span>
              </div>
              <div className="char-grid">
                {(grouped[sys] || []).map((char) => (
                  <button
                    key={char.id}
                    className="char-card"
                    onClick={() => setSelected(char)}
                  >
                    <div className="card-portrait">
                      {char.portrait_url ? (
                        <img src={char.portrait_url} alt="" className="card-portrait-img" />
                      ) : (
                        <span className="card-portrait-icon">{getClassIcon(char.class)}</span>
                      )}
                    </div>
                    <div className="card-info">
                      <div className="card-name">{char.name}</div>
                      <div className="card-class">
                        Lvl {char.level} {char.race} {char.class}
                      </div>
                      <div className="card-hp">
                        <div className="card-hp-bar">
                          <div
                            className="card-hp-fill"
                            style={{
                              width: `${char.hp_max > 0 ? (char.hp_current / char.hp_max) * 100 : 0}%`,
                              background: char.hp_current / char.hp_max > 0.6 ? "#3fb950" : char.hp_current / char.hp_max > 0.3 ? "#d29922" : "#f85149",
                            }}
                          />
                        </div>
                        <span className="card-hp-text">{char.hp_current}/{char.hp_max}</span>
                      </div>
                    </div>
                    {char.source_system && (
                      <div className="card-converted">⇄ from {char.source_system}</div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Character Sheet Modal */}
        {selected && (
          <CharacterSheet
            character={selected}
            onClose={() => setSelected(null)}
            onUpdate={handleUpdate}
            onDelete={handleDelete}
          />
        )}
      </main>
    </>
  );
}

// ─── Styles ───

const styles = `
  .chars-page {
    min-height: calc(100vh - 49px);
    padding: 24px;
  }

  .chars-container {
    max-width: 1100px;
    margin: 0 auto;
  }

  .chars-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    flex-wrap: wrap;
    gap: 16px;
    margin-bottom: 24px;
  }

  .chars-header h1 {
    margin: 0;
    font-family: 'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif;
    color: #d4a837;
  }

  .chars-subtitle {
    font-size: 14px;
    opacity: 0.5;
    margin: 4px 0 0;
  }

  .chars-actions {
    display: flex;
    gap: 8px;
  }

  .select-input {
    padding: 8px 12px;
    border-radius: 8px;
    border: 1px solid #2a3444;
    background: #0d1117;
    color: #e6edf3;
    font-size: 13px;
  }

  .empty-state {
    text-align: center;
    padding: 40px;
    border: 1px dashed #2a3444;
    border-radius: 12px;
  }

  .empty-state code {
    background: rgba(212, 168, 55, 0.1);
    color: #d4a837;
    padding: 2px 6px;
    border-radius: 4px;
    font-size: 13px;
  }

  .muted { color: #4a5a6a; font-size: 14px; }

  /* ── System Groups ── */
  .system-group { margin-bottom: 32px; }

  .system-header {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 12px;
    padding-bottom: 8px;
    border-bottom: 1px solid #1c2333;
  }

  .system-name {
    font-family: 'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif;
    font-size: 1rem;
    color: #c8b880;
    font-weight: 600;
  }

  .system-count {
    font-size: 12px;
    background: rgba(212, 168, 55, 0.1);
    color: #d4a837;
    padding: 1px 7px;
    border-radius: 10px;
  }

  /* ── Character Cards ── */
  .char-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    gap: 12px;
  }

  .char-card {
    text-align: left;
    padding: 14px;
    background: rgba(17, 25, 34, 0.7);
    border: 1px solid #1c2333;
    border-radius: 12px;
    cursor: pointer;
    transition: border-color 0.2s, transform 0.1s;
    color: inherit;
    font: inherit;
    display: flex;
    gap: 12px;
    align-items: center;
    position: relative;
  }

  .char-card:hover {
    border-color: #d4a837;
    transform: translateY(-1px);
  }

  .card-portrait {
    width: 48px;
    height: 48px;
    border-radius: 10px;
    background: #0d1117;
    border: 1px solid #2a3444;
    display: grid;
    place-items: center;
    overflow: hidden;
    flex-shrink: 0;
  }

  .card-portrait-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .card-portrait-icon { font-size: 22px; }

  .card-info { flex: 1; min-width: 0; }

  .card-name {
    font-weight: 600;
    font-size: 14px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .card-class {
    font-size: 12px;
    opacity: 0.55;
    margin-top: 1px;
  }

  .card-hp {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-top: 6px;
  }

  .card-hp-bar {
    flex: 1;
    height: 4px;
    background: #1c2333;
    border-radius: 2px;
    overflow: hidden;
  }

  .card-hp-fill {
    height: 100%;
    border-radius: 2px;
  }

  .card-hp-text {
    font-size: 11px;
    color: #6a7a8a;
    font-variant-numeric: tabular-nums;
  }

  .card-converted {
    position: absolute;
    top: 6px;
    right: 8px;
    font-size: 10px;
    color: #8b6ec0;
    opacity: 0.7;
  }

  /* ── Character Sheet Modal ── */
  .sheet-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.7);
    z-index: 1000;
    display: grid;
    place-items: center;
    padding: 20px;
    overflow-y: auto;
  }

  .sheet-modal {
    width: min(800px, 100%);
    max-height: calc(100vh - 40px);
    background: #0d1117;
    border: 1px solid #1c2333;
    border-radius: 16px;
    overflow-y: auto;
    animation: sheetIn 0.2s ease;
  }

  @keyframes sheetIn {
    from { opacity: 0; transform: translateY(16px) scale(0.98); }
    to { opacity: 1; transform: translateY(0) scale(1); }
  }

  .sheet-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    padding: 20px 24px 16px;
    border-bottom: 1px solid #1c2333;
  }

  .sheet-header-left { display: flex; gap: 14px; align-items: flex-start; }

  .sheet-icon { font-size: 32px; margin-top: 2px; }

  .sheet-name {
    margin: 0;
    font-family: 'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif;
    color: #d4a837;
    font-size: 1.4rem;
  }

  .sheet-subtitle { font-size: 14px; opacity: 0.7; margin-top: 2px; }

  .sheet-system { font-size: 12px; opacity: 0.4; margin-top: 2px; }

  .converted-tag {
    margin-left: 8px;
    background: rgba(139, 110, 192, 0.12);
    color: #8b6ec0;
    padding: 1px 6px;
    border-radius: 4px;
    font-size: 10px;
  }

  .sheet-header-right { display: flex; align-items: flex-start; gap: 16px; }

  .sheet-hp { text-align: right; }
  .hp-label { font-size: 11px; opacity: 0.5; text-transform: uppercase; letter-spacing: 0.05em; }
  .hp-value { font-size: 20px; font-weight: 700; display: block; }
  .hp-bar-lg { width: 80px; height: 5px; background: #1c2333; border-radius: 3px; overflow: hidden; margin-top: 4px; }
  .hp-fill-lg { height: 100%; border-radius: 3px; }

  .btn-close {
    background: none;
    border: none;
    color: #6a7a8a;
    font-size: 18px;
    cursor: pointer;
    padding: 4px;
  }

  .btn-close:hover { color: #e6edf3; }

  /* ── Top Row: portrait + stats ── */
  .sheet-top-row {
    display: flex;
    gap: 20px;
    padding: 16px 24px;
  }

  .portrait-area {
    width: 120px;
    height: 140px;
    border-radius: 12px;
    overflow: hidden;
    border: 1px solid #2a3444;
    flex-shrink: 0;
    background: #080c10;
  }

  .portrait-img { width: 100%; height: 100%; object-fit: cover; }

  .portrait-placeholder {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 6px;
    font-size: 36px;
  }

  .portrait-hint { font-size: 10px; color: #4a5a6a; }

  .quick-stats { flex: 1; }

  .stat-grid {
    display: grid;
    grid-template-columns: repeat(6, 1fr);
    gap: 6px;
    margin-bottom: 12px;
  }

  .stat-cell {
    text-align: center;
    padding: 8px 4px;
    background: rgba(20, 28, 38, 0.6);
    border: 1px solid #1c2333;
    border-radius: 8px;
  }

  .stat-label { font-size: 10px; opacity: 0.5; text-transform: uppercase; letter-spacing: 0.08em; }
  .stat-value { font-size: 18px; font-weight: 700; color: #e6edf3; margin: 2px 0; }
  .stat-mod { font-size: 11px; color: #6a7a8a; height: 14px; }

  .combat-row { display: flex; gap: 8px; }

  .combat-cell {
    flex: 1;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 6px 12px;
    background: rgba(20, 28, 38, 0.6);
    border: 1px solid #1c2333;
    border-radius: 8px;
  }

  .combat-label { font-size: 11px; opacity: 0.5; }
  .combat-value { font-size: 16px; font-weight: 700; color: #d4a837; }

  /* ── Tabs ── */
  .sheet-tabs {
    display: flex;
    gap: 2px;
    padding: 0 24px;
    border-bottom: 1px solid #1c2333;
  }

  .sheet-tab {
    background: none;
    border: none;
    color: #6a7a8a;
    font-size: 13px;
    padding: 10px 14px;
    cursor: pointer;
    border-bottom: 2px solid transparent;
    font-weight: 600;
    transition: color 0.15s;
  }

  .sheet-tab.active {
    color: #d4a837;
    border-bottom-color: #d4a837;
  }

  .sheet-tab:hover { color: #c8b880; }

  /* ── Tab Content ── */
  .sheet-body { padding: 16px 24px 20px; }
  .tab-content { }

  .section { margin-bottom: 20px; }

  .section h3 {
    font-size: 13px;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: #8b949e;
    margin: 0 0 8px;
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .tag-list { display: flex; flex-wrap: wrap; gap: 6px; }

  .tag {
    font-size: 12px;
    padding: 3px 9px;
    background: rgba(139, 148, 158, 0.08);
    border: 1px solid #1c2333;
    border-radius: 6px;
    color: #a0aab5;
  }

  .tag.condition {
    background: rgba(248, 81, 73, 0.08);
    border-color: rgba(248, 81, 73, 0.2);
    color: #f85149;
  }

  .tag.item-tag {
    background: rgba(212, 168, 55, 0.06);
    border-color: rgba(212, 168, 55, 0.15);
    color: #c8b880;
  }

  .notes-text, .backstory-text {
    font-size: 14px;
    line-height: 1.6;
    color: #b0bac5;
    white-space: pre-wrap;
  }

  .empty-section { font-size: 13px; color: #4a5a6a; font-style: italic; }

  /* Gear */
  .item-grid { display: flex; flex-wrap: wrap; gap: 8px; }

  .item-card {
    display: flex;
    gap: 10px;
    align-items: center;
    padding: 10px 12px;
    background: rgba(20, 28, 38, 0.5);
    border: 1px solid #1c2333;
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.15s;
    min-width: 180px;
    flex: 1 1 180px;
    max-width: 280px;
  }
  .item-card:hover {
    border-color: rgba(212, 168, 55, 0.3);
    background: rgba(30, 40, 55, 0.6);
  }

  .item-icon { font-size: 18px; flex-shrink: 0; }
  .item-spin { animation: spin 1s linear infinite; display: inline-block; }
  @keyframes spin { to { transform: rotate(360deg); } }

  .item-thumb {
    width: 44px;
    height: 44px;
    border-radius: 6px;
    overflow: hidden;
    flex-shrink: 0;
    border: 1px solid rgba(212, 168, 55, 0.2);
  }
  .item-thumb img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .item-name { font-weight: 600; font-size: 13px; }
  .item-meta { font-size: 11px; opacity: 0.55; }
  .item-gen-hint { font-size: 10px; color: #4a5a6a; font-style: italic; margin-top: 2px; }

  .gold-line {
    margin-top: 8px;
    font-size: 13px;
    color: #d4a837;
    opacity: 0.8;
  }

  /* Item detail popup */
  .item-detail-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.7);
    z-index: 9999;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
  }

  .item-detail-modal {
    background: #111820;
    border: 1px solid #222c3a;
    border-radius: 16px;
    max-width: 420px;
    width: 100%;
    overflow: hidden;
    position: relative;
  }

  .item-detail-close {
    position: absolute;
    top: 10px;
    right: 10px;
    z-index: 2;
    width: 28px;
    height: 28px;
    border-radius: 50%;
    border: none;
    background: rgba(0, 0, 0, 0.6);
    color: #e6edf3;
    font-size: 14px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .item-detail-img {
    width: 100%;
    display: block;
  }

  .item-detail-body {
    padding: 14px 18px 18px;
  }

  .item-detail-name {
    font-size: 16px;
    font-weight: 700;
    color: #d4a837;
    margin: 0 0 8px 0;
  }

  .item-detail-stats {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-bottom: 10px;
  }
  .item-detail-stat {
    font-size: 11px;
    padding: 3px 8px;
    border-radius: 4px;
    background: rgba(212, 168, 55, 0.1);
    color: #c5a040;
    border: 1px solid rgba(212, 168, 55, 0.2);
  }

  .item-detail-prompt {
    font-size: 11px;
    color: #4a5a6a;
    line-height: 1.4;
    background: rgba(20, 28, 38, 0.5);
    padding: 8px 10px;
    border-radius: 6px;
    font-family: monospace;
    word-break: break-word;
  }

  /* Spells */
  .spell-grid { display: flex; flex-wrap: wrap; gap: 6px; }

  .spell-card {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 5px 10px;
    background: rgba(88, 166, 255, 0.06);
    border: 1px solid rgba(88, 166, 255, 0.15);
    border-radius: 6px;
    font-size: 13px;
    color: #7ab8ff;
  }

  .spell-icon { font-size: 10px; opacity: 0.5; }

  /* Bio */
  .bio-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 12px 24px;
    font-size: 14px;
    color: #a0aab5;
    margin-bottom: 12px;
  }

  .bio-label { opacity: 0.5; }

  .appearance-text {
    font-size: 13px;
    color: #8b949e;
    font-style: italic;
    margin-top: 8px;
  }

  .btn-edit-inline {
    background: none;
    border: none;
    color: #58a6ff;
    font-size: 11px;
    cursor: pointer;
    padding: 0;
  }

  .bio-textarea, .prompt-textarea {
    width: 100%;
    padding: 10px 12px;
    border-radius: 8px;
    border: 1px solid #2a3444;
    background: #080c10;
    color: #e6edf3;
    font-size: 13px;
    font-family: inherit;
    resize: vertical;
    margin-bottom: 8px;
  }

  .bio-textarea:focus, .prompt-textarea:focus {
    border-color: #d4a837;
    outline: none;
  }

  /* Portrait tab */
  .portrait-large-area {
    width: 100%;
    max-width: 320px;
    aspect-ratio: 3/4;
    border-radius: 12px;
    overflow: hidden;
    border: 1px solid #2a3444;
    background: #080c10;
    margin: 0 auto;
  }

  .portrait-large { width: 100%; height: 100%; object-fit: cover; }

  .portrait-large-placeholder {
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

  .portrait-large-icon { font-size: 60px; }

  .prompt-actions { display: flex; gap: 8px; margin-bottom: 8px; }

  .prompt-hint { font-size: 12px; color: #4a5a6a; margin-bottom: 12px; margin-top: 12px; }

  .image-error {
    font-size: 13px;
    color: #f85149;
    padding: 8px 12px;
    background: rgba(248, 81, 73, 0.06);
    border: 1px solid rgba(248, 81, 73, 0.15);
    border-radius: 8px;
    margin-bottom: 10px;
  }

  .url-input-row { display: flex; gap: 8px; }

  .text-input {
    flex: 1;
    padding: 8px 12px;
    border-radius: 8px;
    border: 1px solid #2a3444;
    background: #080c10;
    color: #e6edf3;
    font-size: 13px;
  }

  .text-input:focus { border-color: #d4a837; outline: none; }

  /* Transmute */
  .transmute-section {
    padding-top: 16px;
    border-top: 1px solid #1c2333;
  }

  .transmute-row { display: flex; gap: 8px; align-items: center; }

  .transmute-result {
    margin-top: 8px;
    font-size: 13px;
    color: #3fb950;
    padding: 8px;
    background: rgba(63, 185, 80, 0.06);
    border-radius: 6px;
  }

  /* Buttons */
  .btn-action {
    padding: 7px 14px;
    border-radius: 8px;
    border: none;
    background: #d4a837;
    color: #0d1117;
    font-weight: 600;
    font-size: 13px;
    cursor: pointer;
  }

  .btn-action:disabled { opacity: 0.4; cursor: not-allowed; }

  .btn-secondary {
    padding: 7px 14px;
    border-radius: 8px;
    border: 1px solid #2a3444;
    background: transparent;
    color: #8b949e;
    font-size: 13px;
    cursor: pointer;
  }

  .btn-secondary:hover { border-color: #4a5a6a; }

  .btn-danger {
    padding: 6px 12px;
    border-radius: 6px;
    border: 1px solid rgba(248, 81, 73, 0.3);
    background: transparent;
    color: #f85149;
    font-size: 12px;
    cursor: pointer;
  }

  .btn-danger:hover { background: rgba(248, 81, 73, 0.08); }

  /* Footer */
  .sheet-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 24px;
    border-top: 1px solid #1c2333;
  }

  .footer-id { font-size: 11px; opacity: 0.3; }

  @media (max-width: 640px) {
    .sheet-top-row { flex-direction: column; align-items: center; }
    .stat-grid { grid-template-columns: repeat(3, 1fr); }
    .char-grid { grid-template-columns: 1fr; }
  }

  /* Portrait picker row */
  .portrait-picker-row {
    display: flex;
    gap: 8px;
    justify-content: center;
    margin-top: 12px;
    flex-wrap: wrap;
  }

  /* Gallery Picker Overlay */
  .gallery-picker-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.8);
    z-index: 2000;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
    backdrop-filter: blur(3px);
  }

  .gallery-picker-modal {
    max-width: 680px;
    width: 100%;
    max-height: 80vh;
    overflow-y: auto;
    background: #0d1117;
    border: 1px solid #2a3444;
    border-radius: 16px;
  }

  .gallery-picker-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px 20px;
    border-bottom: 1px solid #1c2333;
  }

  .gallery-picker-header h3 {
    margin: 0;
    font-family: 'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif;
    color: #c8b880;
    font-size: 1.1rem;
  }

  .gallery-picker-close {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    border: none;
    background: rgba(255,255,255,0.05);
    color: #8b949e;
    font-size: 14px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .gallery-picker-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
    gap: 8px;
    padding: 16px;
  }

  .gallery-picker-item {
    border: 2px solid transparent;
    border-radius: 10px;
    overflow: hidden;
    cursor: pointer;
    padding: 0;
    background: #080c10;
    transition: all 0.15s;
    aspect-ratio: 2/3;
  }

  .gallery-picker-item:hover {
    border-color: #d4a837;
    transform: scale(1.03);
    box-shadow: 0 4px 16px rgba(212, 168, 55, 0.2);
  }

  .gallery-picker-item img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
`;
