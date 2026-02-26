"use client";

import React, { useState, useEffect, useCallback } from "react";
import { PHB_WEAPONS, PHBWeapon } from "@/lib/phb-weapons";
import { PHB_ARMOR, PHBArmor, buildArmorPrompt } from "@/lib/phb-armor";
import { PHB_GEAR, PHBGear, buildGearPrompt } from "@/lib/phb-gear";
import { MAGIC_ITEMS, MagicItem, buildMagicItemPrompt } from "@/lib/magic-items";
import { MONSTERS, Monster, buildMonsterPrompt } from "@/lib/monsters";
import { SPELLS, Spell, buildSpellPrompt } from "@/lib/spells";
import { ADVENTURES, Adventure, AdventureNPC, buildNpcPrompt } from "@/lib/adventures";

// ─── Types ───

type CachedImage = {
  id: string;
  image_url: string | null;
  prompt: string;
  reference_key: string;
};

type MainTab = "armory" | "magic" | "monsters" | "spells" | "adventures";
type ArmorySubTab = "weapons" | "armor" | "gear";

// ─── Prompt Builder (weapons — copied from equipment page) ───

function buildWeaponPrompt(weapon: PHBWeapon): string {
  const style =
    "painted fantasy illustration, dramatic lighting against a dark background, rich oil painting texture, detailed metalwork and materials, masterpiece quality";

  const magicalNote =
    weapon.cost.includes("gp") && parseInt(weapon.cost) >= 100
      ? ", finely crafted and ornate"
      : ", well-used and practical";

  return `A single ${weapon.name.toLowerCase()} displayed prominently on a dark background. ${weapon.description} The weapon appears${magicalNote}. ${style}, AD&D fantasy roleplaying game equipment illustration.`;
}

// ─── Color Maps ───

const rarityColors: Record<string, string> = {
  common: "#9aa8b8",
  uncommon: "#2dc770",
  rare: "#4a90d9",
  very_rare: "#a855f7",
  legendary: "#f59e0b",
  artifact: "#ef4444",
};

const schoolColors: Record<string, string> = {
  Abjuration: "#f59e0b",
  Conjuration: "#6366f1",
  Divination: "#a3a3a3",
  Enchantment: "#ec4899",
  Evocation: "#ef4444",
  Illusion: "#8b5cf6",
  Necromancy: "#22c55e",
  Transmutation: "#f97316",
};

function rarityLabel(r: string): string {
  return r === "very_rare" ? "Very Rare" : r.charAt(0).toUpperCase() + r.slice(1);
}

// ─── Compendium Page ───

export default function CompendiumPage() {
  const [activeTab, setActiveTab] = useState<MainTab>("armory");
  const [armorySubTab, setArmorySubTab] = useState<ArmorySubTab>("weapons");
  const [imageCache, setImageCache] = useState<Record<string, CachedImage>>({});
  const [selected, setSelected] = useState<any>(null);
  const [selectedType, setSelectedType] = useState<string>("");
  const [customPrompt, setCustomPrompt] = useState("");
  const [generating, setGenerating] = useState<string | null>(null);
  const [genError, setGenError] = useState<string | null>(null);
  const [selectedModel, setSelectedModel] = useState("flux-schnell");
  const [search, setSearch] = useState("");

  // Filters
  const [weaponFilter, setWeaponFilter] = useState<string>("all");
  const [armorFilter, setArmorFilter] = useState<string>("all");
  const [gearFilter, setGearFilter] = useState<string>("all");
  const [magicFilter, setMagicFilter] = useState<string>("all");
  const [monsterTypeFilter, setMonsterTypeFilter] = useState<string>("all");
  const [monsterCrFilter, setMonsterCrFilter] = useState<string>("all");
  const [spellLevel, setSpellLevel] = useState<number>(-1);
  const [spellClassFilter, setSpellClassFilter] = useState<string>("all");
  const [selectedAdventure, setSelectedAdventure] = useState<string>(
    ADVENTURES[0]?.id || ""
  );

  // Track which image types have been loaded
  const [loadedTypes, setLoadedTypes] = useState<Set<string>>(new Set());

  // ─── Cache Key ───

  function cacheKey(prefix: string, name: string) {
    return `${prefix}:${name.toLowerCase().replace(/[^a-z0-9]+/g, "_")}`;
  }

  // ─── Load Cache ───

  const loadCacheForTypes = useCallback(
    async (types: string[]) => {
      const newTypes = types.filter((t) => !loadedTypes.has(t));
      if (newTypes.length === 0) return;

      const map: Record<string, CachedImage> = {};
      for (const type of newTypes) {
        try {
          const res = await fetch(`/api/portraits?type=${type}&system=ad%26d-2e`);
          if (res.ok) {
            const data = await res.json();
            for (const p of data.portraits || []) {
              map[`${type}:${p.reference_key}`] = p;
            }
          }
        } catch {}
      }
      setImageCache((prev) => ({ ...prev, ...map }));
      setLoadedTypes((prev) => new Set([...prev, ...newTypes]));
    },
    [loadedTypes]
  );

  // Load weapon/armor/gear/item on mount
  useEffect(() => {
    loadCacheForTypes(["weapon", "item", "armor", "gear"]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Load per tab
  useEffect(() => {
    if (activeTab === "magic") loadCacheForTypes(["magic_item"]);
    else if (activeTab === "monsters") loadCacheForTypes(["monster"]);
    else if (activeTab === "spells") loadCacheForTypes(["spell"]);
    else if (activeTab === "adventures") loadCacheForTypes(["npc", "monster"]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  // ─── Get Cached Image Helpers ───

  function getCachedImageUrl(imageType: string, name: string): string | null {
    const key = cacheKey(imageType, name);
    return imageCache[key]?.image_url || null;
  }

  function getCachedEntry(imageType: string, name: string): CachedImage | undefined {
    const key = cacheKey(imageType, name);
    return imageCache[key];
  }

  // ─── Generate Image ───

  async function generateImage(
    imageType: string,
    referenceKey: string,
    prompt: string
  ) {
    const key = `${imageType}:${referenceKey}`;
    setGenerating(key);
    setGenError(null);

    try {
      const res = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          image_type: imageType,
          reference_key: referenceKey,
          game_system: "ad&d-2e",
          model: selectedModel,
          force_regenerate: true,
        }),
      });

      const data = await res.json();
      if (data.image_url) {
        setImageCache((prev) => ({
          ...prev,
          [key]: {
            id: data.image_cache_id,
            image_url: data.image_url,
            prompt,
            reference_key: referenceKey,
          },
        }));
      } else if (data.error) {
        setGenError(data.error);
      }
    } catch (e: any) {
      setGenError(e.message);
    }
    setGenerating(null);
  }

  // ─── Generate All ───

  async function generateAll(
    items: { imageType: string; referenceKey: string; prompt: string }[]
  ) {
    const uncached = items.filter(
      (i) => !imageCache[`${i.imageType}:${i.referenceKey}`]?.image_url
    );
    if (uncached.length === 0) return;

    const cost =
      selectedModel === "flux-dev"
        ? uncached.length * 0.035
        : uncached.length * 0.003;
    if (
      !confirm(
        `Generate ${uncached.length} images? This will cost approximately $${cost.toFixed(2)}.`
      )
    )
      return;

    for (const item of uncached) {
      await generateImage(item.imageType, item.referenceKey, item.prompt);
      await new Promise((r) => setTimeout(r, 500));
    }
  }

  // ─── Filter Functions ───

  function getFilteredWeapons(): PHBWeapon[] {
    let list = PHB_WEAPONS as PHBWeapon[];
    if (weaponFilter !== "all") {
      list = list.filter((w) => w.category === weaponFilter);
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

  function getFilteredArmor(): PHBArmor[] {
    let list = PHB_ARMOR as PHBArmor[];
    if (armorFilter !== "all") {
      list = list.filter((a) => a.type === armorFilter);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (a) =>
          a.name.toLowerCase().includes(q) ||
          a.type.toLowerCase().includes(q) ||
          a.description.toLowerCase().includes(q)
      );
    }
    return list;
  }

  function getFilteredGear(): PHBGear[] {
    let list = PHB_GEAR as PHBGear[];
    if (gearFilter !== "all") {
      list = list.filter((g) => g.category === gearFilter);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (g) =>
          g.name.toLowerCase().includes(q) ||
          g.category.toLowerCase().includes(q) ||
          g.description.toLowerCase().includes(q)
      );
    }
    return list;
  }

  function getFilteredMagicItems(): MagicItem[] {
    let list = MAGIC_ITEMS as MagicItem[];
    if (magicFilter !== "all") {
      list = list.filter((i) => i.category === magicFilter);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (i) =>
          i.name.toLowerCase().includes(q) ||
          i.category.toLowerCase().includes(q) ||
          i.rarity.toLowerCase().includes(q) ||
          i.description.toLowerCase().includes(q)
      );
    }
    return list;
  }

  function getFilteredMonsters(): Monster[] {
    let list = MONSTERS as Monster[];
    if (monsterTypeFilter !== "all") {
      list = list.filter((m) => m.type === monsterTypeFilter);
    }
    if (monsterCrFilter !== "all") {
      list = list.filter((m) => {
        const cr = m.cr_numeric;
        switch (monsterCrFilter) {
          case "0-1":
            return cr >= 0 && cr <= 1;
          case "2-5":
            return cr >= 2 && cr <= 5;
          case "6-10":
            return cr >= 6 && cr <= 10;
          case "11-15":
            return cr >= 11 && cr <= 15;
          case "16-20":
            return cr >= 16 && cr <= 20;
          case "21+":
            return cr >= 21;
          default:
            return true;
        }
      });
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.type.toLowerCase().includes(q) ||
          m.alignment.toLowerCase().includes(q) ||
          m.description.toLowerCase().includes(q)
      );
    }
    return list;
  }

  function getFilteredSpells(): Spell[] {
    let list = SPELLS as Spell[];
    if (spellLevel !== -1) {
      list = list.filter((s) => s.level === spellLevel);
    }
    if (spellClassFilter !== "all") {
      list = list.filter((s) => s.classes.includes(spellClassFilter));
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.school.toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q)
      );
    }
    return list;
  }

  // ─── Current adventure helper ───

  function getCurrentAdventure(): Adventure | undefined {
    return ADVENTURES.find((a) => a.id === selectedAdventure);
  }

  function getAdventureMonsters(adventure: Adventure): Monster[] {
    return MONSTERS.filter((m) => adventure.monster_keys.includes(m.name));
  }

  // ─── Image type helpers ───

  function weaponImageType(w: PHBWeapon): string {
    return w.category === "ammo" ? "item" : "weapon";
  }

  function refKey(name: string): string {
    return name.toLowerCase().replace(/[^a-z0-9]+/g, "_");
  }

  // ─── Count helpers for current view ───

  function getArmoryGenerateAllItems(): {
    imageType: string;
    referenceKey: string;
    prompt: string;
  }[] {
    if (armorySubTab === "weapons") {
      return getFilteredWeapons().map((w) => ({
        imageType: weaponImageType(w),
        referenceKey: refKey(w.name),
        prompt: buildWeaponPrompt(w),
      }));
    } else if (armorySubTab === "armor") {
      return getFilteredArmor().map((a) => ({
        imageType: "armor",
        referenceKey: refKey(a.name),
        prompt: buildArmorPrompt(a),
      }));
    } else {
      return getFilteredGear().map((g) => ({
        imageType: "gear",
        referenceKey: refKey(g.name),
        prompt: buildGearPrompt(g),
      }));
    }
  }

  function countCached(
    items: { imageType: string; referenceKey: string }[]
  ): number {
    return items.filter(
      (i) => imageCache[`${i.imageType}:${i.referenceKey}`]?.image_url
    ).length;
  }

  // ─── Select Item Helpers ───

  function selectWeapon(w: PHBWeapon) {
    setSelected(w);
    setSelectedType("weapon");
    const it = weaponImageType(w);
    const cached = getCachedEntry(it, w.name);
    setCustomPrompt(cached?.prompt || buildWeaponPrompt(w));
  }

  function selectArmor(a: PHBArmor) {
    setSelected(a);
    setSelectedType("armor");
    const cached = getCachedEntry("armor", a.name);
    setCustomPrompt(cached?.prompt || buildArmorPrompt(a));
  }

  function selectGear(g: PHBGear) {
    setSelected(g);
    setSelectedType("gear");
    const cached = getCachedEntry("gear", g.name);
    setCustomPrompt(cached?.prompt || buildGearPrompt(g));
  }

  function selectMagicItem(item: MagicItem) {
    setSelected(item);
    setSelectedType("magic_item");
    const cached = getCachedEntry("magic_item", item.name);
    setCustomPrompt(cached?.prompt || buildMagicItemPrompt(item));
  }

  function selectMonster(m: Monster) {
    setSelected(m);
    setSelectedType("monster");
    const cached = getCachedEntry("monster", m.name);
    setCustomPrompt(cached?.prompt || buildMonsterPrompt(m));
  }

  function selectSpell(s: Spell) {
    setSelected(s);
    setSelectedType("spell");
    const cached = getCachedEntry("spell", s.name);
    setCustomPrompt(cached?.prompt || buildSpellPrompt(s));
  }

  function selectNpc(npc: AdventureNPC) {
    setSelected(npc);
    setSelectedType("npc");
    const cached = getCachedEntry("npc", npc.name);
    setCustomPrompt(cached?.prompt || buildNpcPrompt(npc));
  }

  // ─── Generate for selected ───

  function generateForSelected() {
    if (!selected) return;
    let imageType = selectedType;
    if (selectedType === "weapon" && selected.category === "ammo") {
      imageType = "item";
    }
    const key = refKey(selected.name);
    generateImage(imageType, key, customPrompt.trim() || "");
  }

  function getSelectedImageUrl(): string | null {
    if (!selected) return null;
    let imageType = selectedType;
    if (selectedType === "weapon" && selected.category === "ammo") {
      imageType = "item";
    }
    return getCachedImageUrl(imageType, selected.name);
  }

  function getSelectedGeneratingKey(): string {
    if (!selected) return "";
    let imageType = selectedType;
    if (selectedType === "weapon" && selected.category === "ammo") {
      imageType = "item";
    }
    return cacheKey(imageType, selected.name);
  }

  function resetPromptForSelected() {
    if (!selected) return;
    switch (selectedType) {
      case "weapon":
        setCustomPrompt(buildWeaponPrompt(selected as PHBWeapon));
        break;
      case "armor":
        setCustomPrompt(buildArmorPrompt(selected as PHBArmor));
        break;
      case "gear":
        setCustomPrompt(buildGearPrompt(selected as PHBGear));
        break;
      case "magic_item":
        setCustomPrompt(buildMagicItemPrompt(selected as MagicItem));
        break;
      case "monster":
        setCustomPrompt(buildMonsterPrompt(selected as Monster));
        break;
      case "spell":
        setCustomPrompt(buildSpellPrompt(selected as Spell));
        break;
      case "npc":
        setCustomPrompt(buildNpcPrompt(selected as AdventureNPC));
        break;
    }
  }

  // ─── Render: Armory Tab ───

  function renderArmoryTab() {
    const armoryItems = getArmoryGenerateAllItems();
    const cached = countCached(armoryItems);
    const remaining = armoryItems.length - cached;

    return (
      <>
        {/* Sub-tab bar */}
        <div className="comp-subtabs">
          {(["weapons", "armor", "gear"] as const).map((st) => (
            <button
              key={st}
              className={`comp-subtab ${armorySubTab === st ? "active" : ""}`}
              onClick={() => {
                setArmorySubTab(st);
                setSelected(null);
              }}
            >
              {st === "weapons" ? "Weapons" : st === "armor" ? "Armor" : "Gear"}
            </button>
          ))}
        </div>

        {/* Controls bar */}
        <div className="comp-controls">
          {armorySubTab === "weapons" && (
            <div className="comp-filters">
              {(["all", "melee", "missile", "ammo"] as const).map((f) => (
                <button
                  key={f}
                  className={`filter-btn ${weaponFilter === f ? "active" : ""}`}
                  onClick={() => setWeaponFilter(f)}
                >
                  {f === "all"
                    ? "All"
                    : f === "melee"
                      ? "Melee"
                      : f === "missile"
                        ? "Missile"
                        : "Ammo"}
                </button>
              ))}
            </div>
          )}
          {armorySubTab === "armor" && (
            <div className="comp-filters">
              {(
                ["all", "heavy", "medium", "light", "shield", "other"] as const
              ).map((f) => (
                <button
                  key={f}
                  className={`filter-btn ${armorFilter === f ? "active" : ""}`}
                  onClick={() => setArmorFilter(f)}
                >
                  {f === "all" ? "All" : f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>
          )}
          {armorySubTab === "gear" && (
            <div className="comp-filters">
              {(
                [
                  "all",
                  "camping",
                  "exploration",
                  "provisions",
                  "containers",
                  "tools",
                ] as const
              ).map((f) => (
                <button
                  key={f}
                  className={`filter-btn ${gearFilter === f ? "active" : ""}`}
                  onClick={() => setGearFilter(f)}
                >
                  {f === "all" ? "All" : f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>
          )}

          <input
            className="comp-search"
            type="text"
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="comp-gen-controls">
            <select
              className="comp-select"
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
            >
              <option value="flux-schnell">Schnell -- fast (~$0.003)</option>
              <option value="flux-dev">FLUX Dev -- quality (~$0.035)</option>
              <option value="sdxl">SDXL -- painterly</option>
            </select>
            <button
              className="btn-gen-all"
              onClick={() => generateAll(armoryItems)}
              disabled={generating !== null || remaining === 0}
            >
              Generate All ({remaining} remaining)
            </button>
          </div>
        </div>

        {genError && <div className="comp-error">{genError}</div>}

        {/* Card Grid */}
        <div className="card-grid">
          {armorySubTab === "weapons" &&
            getFilteredWeapons().map((w) => {
              const it = weaponImageType(w);
              const img = getCachedImageUrl(it, w.name);
              const key = cacheKey(it, w.name);
              const isGenerating = generating === key;

              return (
                <button
                  key={w.name}
                  className={`item-card ${img ? "has-img" : ""} ${isGenerating ? "generating" : ""}`}
                  onClick={() => selectWeapon(w)}
                >
                  <div className="item-card-img">
                    {img ? (
                      <img src={img} alt={w.name} />
                    ) : isGenerating ? (
                      <div className="item-card-loading">
                        <span className="spin-icon">&#9876;</span>
                        <span>Forging...</span>
                      </div>
                    ) : (
                      <div className="item-card-empty">
                        <span className="item-card-icon">
                          {w.category === "melee"
                            ? "\u2694"
                            : w.category === "missile"
                              ? "\uD83C\uDFF9"
                              : "\uD83C\uDFAF"}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="item-card-info">
                    <div className="item-card-name">{w.name}</div>
                    <div className="item-card-meta">
                      {w.dmg_sm !== "-" && <span>{w.dmg_sm}</span>}
                      {w.speed > 0 && <span>Spd {w.speed}</span>}
                      <span>{w.weight} lb</span>
                    </div>
                  </div>
                </button>
              );
            })}

          {armorySubTab === "armor" &&
            getFilteredArmor().map((a) => {
              const img = getCachedImageUrl("armor", a.name);
              const key = cacheKey("armor", a.name);
              const isGenerating = generating === key;

              return (
                <button
                  key={a.name}
                  className={`item-card ${img ? "has-img" : ""} ${isGenerating ? "generating" : ""}`}
                  onClick={() => selectArmor(a)}
                >
                  <div className="item-card-img">
                    {img ? (
                      <img src={img} alt={a.name} />
                    ) : isGenerating ? (
                      <div className="item-card-loading">
                        <span className="spin-icon">&#9876;</span>
                        <span>Forging...</span>
                      </div>
                    ) : (
                      <div className="item-card-empty">
                        <span className="item-card-icon">{"\uD83D\uDEE1"}</span>
                      </div>
                    )}
                  </div>
                  <div className="item-card-info">
                    <div className="item-card-name">{a.name}</div>
                    <div className="item-card-meta">
                      <span>AC {a.ac}</span>
                      <span>{a.weight} lb</span>
                      <span>{a.type}</span>
                    </div>
                  </div>
                </button>
              );
            })}

          {armorySubTab === "gear" &&
            getFilteredGear().map((g) => {
              const img = getCachedImageUrl("gear", g.name);
              const key = cacheKey("gear", g.name);
              const isGenerating = generating === key;

              return (
                <button
                  key={g.name}
                  className={`item-card ${img ? "has-img" : ""} ${isGenerating ? "generating" : ""}`}
                  onClick={() => selectGear(g)}
                >
                  <div className="item-card-img">
                    {img ? (
                      <img src={img} alt={g.name} />
                    ) : isGenerating ? (
                      <div className="item-card-loading">
                        <span className="spin-icon">&#9876;</span>
                        <span>Forging...</span>
                      </div>
                    ) : (
                      <div className="item-card-empty">
                        <span className="item-card-icon">{"\uD83C\uDF92"}</span>
                      </div>
                    )}
                  </div>
                  <div className="item-card-info">
                    <div className="item-card-name">{g.name}</div>
                    <div className="item-card-meta">
                      <span>{g.cost}</span>
                      <span>{g.weight} lb</span>
                      <span>{g.category}</span>
                    </div>
                  </div>
                </button>
              );
            })}
        </div>
      </>
    );
  }

  // ─── Render: Magic Items Tab ───

  function renderMagicTab() {
    const filtered = getFilteredMagicItems();
    const items = filtered.map((i) => ({
      imageType: "magic_item" as const,
      referenceKey: refKey(i.name),
      prompt: buildMagicItemPrompt(i),
    }));
    const cached = countCached(items);
    const remaining = items.length - cached;

    return (
      <>
        <div className="comp-controls">
          <div className="comp-filters">
            {(
              [
                "all",
                "weapon",
                "armor",
                "ring",
                "rod",
                "wand",
                "potion",
                "scroll",
                "wondrous",
                "artifact",
              ] as const
            ).map((f) => (
              <button
                key={f}
                className={`filter-btn ${magicFilter === f ? "active" : ""}`}
                onClick={() => setMagicFilter(f)}
              >
                {f === "all" ? "All" : f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>

          <input
            className="comp-search"
            type="text"
            placeholder="Search magic items..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="comp-gen-controls">
            <select
              className="comp-select"
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
            >
              <option value="flux-schnell">Schnell -- fast (~$0.003)</option>
              <option value="flux-dev">FLUX Dev -- quality (~$0.035)</option>
              <option value="sdxl">SDXL -- painterly</option>
            </select>
            <button
              className="btn-gen-all"
              onClick={() => generateAll(items)}
              disabled={generating !== null || remaining === 0}
            >
              Generate All ({remaining} remaining)
            </button>
          </div>
        </div>

        {genError && <div className="comp-error">{genError}</div>}

        <div className="card-grid">
          {filtered.map((item) => {
            const img = getCachedImageUrl("magic_item", item.name);
            const key = cacheKey("magic_item", item.name);
            const isGenerating = generating === key;
            const rColor = rarityColors[item.rarity] || "#9aa8b8";

            return (
              <button
                key={item.name}
                className={`item-card ${img ? "has-img" : ""} ${isGenerating ? "generating" : ""}`}
                onClick={() => selectMagicItem(item)}
              >
                <div className="item-card-img">
                  {img ? (
                    <img src={img} alt={item.name} />
                  ) : isGenerating ? (
                    <div className="item-card-loading">
                      <span className="spin-icon">&#9876;</span>
                      <span>Forging...</span>
                    </div>
                  ) : (
                    <div className="item-card-empty">
                      <span className="item-card-icon">{"\u2728"}</span>
                    </div>
                  )}
                </div>
                <div className="item-card-info">
                  <div className="item-card-name">{item.name}</div>
                  <div className="item-card-meta">
                    <span
                      className="badge"
                      style={{
                        background: `${rColor}22`,
                        color: rColor,
                        borderColor: `${rColor}44`,
                      }}
                    >
                      {rarityLabel(item.rarity)}
                    </span>
                    <span>{item.category}</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </>
    );
  }

  // ─── Render: Monsters Tab ───

  function renderMonstersTab() {
    const filtered = getFilteredMonsters();
    const items = filtered.map((m) => ({
      imageType: "monster" as const,
      referenceKey: refKey(m.name),
      prompt: buildMonsterPrompt(m),
    }));
    const cached = countCached(items);
    const remaining = items.length - cached;

    const monsterTypes = [
      "all",
      "aberration",
      "beast",
      "celestial",
      "construct",
      "dragon",
      "elemental",
      "fey",
      "fiend",
      "giant",
      "humanoid",
      "monstrosity",
      "ooze",
      "undead",
    ];

    const crRanges = ["all", "0-1", "2-5", "6-10", "11-15", "16-20", "21+"];

    return (
      <>
        <div className="comp-controls">
          <div className="comp-filters">
            {monsterTypes.map((f) => (
              <button
                key={f}
                className={`filter-btn ${monsterTypeFilter === f ? "active" : ""}`}
                onClick={() => setMonsterTypeFilter(f)}
              >
                {f === "all" ? "All" : f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>

          <div className="comp-filters">
            <span
              style={{
                fontSize: "11px",
                color: "#4a5a6a",
                marginRight: "4px",
                whiteSpace: "nowrap",
              }}
            >
              CR:
            </span>
            {crRanges.map((f) => (
              <button
                key={f}
                className={`filter-btn ${monsterCrFilter === f ? "active" : ""}`}
                onClick={() => setMonsterCrFilter(f)}
              >
                {f === "all" ? "All" : f}
              </button>
            ))}
          </div>

          <input
            className="comp-search"
            type="text"
            placeholder="Search monsters..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="comp-gen-controls">
            <select
              className="comp-select"
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
            >
              <option value="flux-schnell">Schnell -- fast (~$0.003)</option>
              <option value="flux-dev">FLUX Dev -- quality (~$0.035)</option>
              <option value="sdxl">SDXL -- painterly</option>
            </select>
            <button
              className="btn-gen-all"
              onClick={() => generateAll(items)}
              disabled={generating !== null || remaining === 0}
            >
              Generate All ({remaining} remaining)
            </button>
          </div>
        </div>

        {genError && <div className="comp-error">{genError}</div>}

        <div className="card-grid">
          {filtered.map((m) => {
            const img = getCachedImageUrl("monster", m.name);
            const key = cacheKey("monster", m.name);
            const isGenerating = generating === key;

            return (
              <button
                key={m.name}
                className={`item-card ${img ? "has-img" : ""} ${isGenerating ? "generating" : ""}`}
                onClick={() => selectMonster(m)}
              >
                <div className="item-card-img">
                  {img ? (
                    <img src={img} alt={m.name} />
                  ) : isGenerating ? (
                    <div className="item-card-loading">
                      <span className="spin-icon">&#9876;</span>
                      <span>Forging...</span>
                    </div>
                  ) : (
                    <div className="item-card-empty">
                      <span className="item-card-icon">{"\uD83D\uDC32"}</span>
                    </div>
                  )}
                </div>
                <div className="item-card-info">
                  <div className="item-card-name">{m.name}</div>
                  <div className="item-card-meta">
                    <span
                      className="badge"
                      style={{
                        background: "rgba(239, 68, 68, 0.15)",
                        color: "#ef4444",
                        borderColor: "rgba(239, 68, 68, 0.3)",
                      }}
                    >
                      CR {m.cr}
                    </span>
                    <span>{m.type}</span>
                    <span>{m.size}</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </>
    );
  }

  // ─── Render: Spells Tab ───

  function renderSpellsTab() {
    const filtered = getFilteredSpells();
    const items = filtered.map((s) => ({
      imageType: "spell" as const,
      referenceKey: refKey(s.name),
      prompt: buildSpellPrompt(s),
    }));
    const cached = countCached(items);
    const remaining = items.length - cached;

    return (
      <>
        <div className="comp-controls">
          <div className="comp-filters">
            <span
              style={{
                fontSize: "11px",
                color: "#4a5a6a",
                marginRight: "4px",
                whiteSpace: "nowrap",
              }}
            >
              Level:
            </span>
            {[-1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((lvl) => (
              <button
                key={lvl}
                className={`filter-btn ${spellLevel === lvl ? "active" : ""}`}
                onClick={() => setSpellLevel(lvl)}
              >
                {lvl === -1 ? "All" : lvl === 0 ? "Cantrip" : `${lvl}`}
              </button>
            ))}
          </div>

          <div className="comp-filters">
            <span
              style={{
                fontSize: "11px",
                color: "#4a5a6a",
                marginRight: "4px",
                whiteSpace: "nowrap",
              }}
            >
              Class:
            </span>
            {["all", "Wizard", "Cleric", "Druid", "Paladin", "Ranger", "Bard"].map(
              (c) => (
                <button
                  key={c}
                  className={`filter-btn ${spellClassFilter === c ? "active" : ""}`}
                  onClick={() => setSpellClassFilter(c)}
                >
                  {c === "all" ? "All" : c}
                </button>
              )
            )}
          </div>

          <input
            className="comp-search"
            type="text"
            placeholder="Search spells..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="comp-gen-controls">
            <select
              className="comp-select"
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
            >
              <option value="flux-schnell">Schnell -- fast (~$0.003)</option>
              <option value="flux-dev">FLUX Dev -- quality (~$0.035)</option>
              <option value="sdxl">SDXL -- painterly</option>
            </select>
            <button
              className="btn-gen-all"
              onClick={() => generateAll(items)}
              disabled={generating !== null || remaining === 0}
            >
              Generate All ({remaining} remaining)
            </button>
          </div>
        </div>

        {genError && <div className="comp-error">{genError}</div>}

        <div className="card-grid">
          {filtered.map((s) => {
            const img = getCachedImageUrl("spell", s.name);
            const key = cacheKey("spell", s.name);
            const isGenerating = generating === key;
            const sColor = schoolColors[s.school] || "#9aa8b8";

            return (
              <button
                key={s.name}
                className={`item-card ${img ? "has-img" : ""} ${isGenerating ? "generating" : ""}`}
                onClick={() => selectSpell(s)}
              >
                <div className="item-card-img">
                  {img ? (
                    <img src={img} alt={s.name} />
                  ) : isGenerating ? (
                    <div className="item-card-loading">
                      <span className="spin-icon">&#9876;</span>
                      <span>Forging...</span>
                    </div>
                  ) : (
                    <div className="item-card-empty">
                      <span className="item-card-icon">{"\uD83D\uDD2E"}</span>
                    </div>
                  )}
                </div>
                <div className="item-card-info">
                  <div className="item-card-name">{s.name}</div>
                  <div className="item-card-meta">
                    <span>Lvl {s.level}</span>
                    <span
                      className="badge"
                      style={{
                        background: `${sColor}22`,
                        color: sColor,
                        borderColor: `${sColor}44`,
                      }}
                    >
                      {s.school}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </>
    );
  }

  // ─── Render: Adventures Tab ───

  function renderAdventuresTab() {
    const adventure = getCurrentAdventure();
    if (!adventure) {
      return <div style={{ color: "#6a7a8a", padding: "40px", textAlign: "center" }}>No adventures available.</div>;
    }

    const advMonsters = getAdventureMonsters(adventure);
    const npcItems = adventure.npcs.map((npc) => ({
      imageType: "npc" as const,
      referenceKey: refKey(npc.name),
      prompt: buildNpcPrompt(npc),
    }));
    const monsterItems = advMonsters.map((m) => ({
      imageType: "monster" as const,
      referenceKey: refKey(m.name),
      prompt: buildMonsterPrompt(m),
    }));
    const allItems = [...npcItems, ...monsterItems];
    const cached = countCached(allItems);
    const remaining = allItems.length - cached;

    return (
      <>
        <div className="comp-controls">
          <div className="comp-filters">
            <span
              style={{
                fontSize: "11px",
                color: "#4a5a6a",
                marginRight: "4px",
                whiteSpace: "nowrap",
              }}
            >
              Adventure:
            </span>
            <select
              className="comp-select"
              value={selectedAdventure}
              onChange={(e) => setSelectedAdventure(e.target.value)}
            >
              {ADVENTURES.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>

          <div className="comp-gen-controls">
            <select
              className="comp-select"
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
            >
              <option value="flux-schnell">Schnell -- fast (~$0.003)</option>
              <option value="flux-dev">FLUX Dev -- quality (~$0.035)</option>
              <option value="sdxl">SDXL -- painterly</option>
            </select>
            <button
              className="btn-gen-all"
              onClick={() => generateAll(allItems)}
              disabled={generating !== null || remaining === 0}
            >
              Generate All ({remaining} remaining)
            </button>
          </div>
        </div>

        {genError && <div className="comp-error">{genError}</div>}

        {/* Adventure Info */}
        <div className="adventure-info">
          <h2 className="adventure-title">{adventure.name}</h2>
          <div className="adventure-meta-row">
            <span className="stat-pill">{adventure.setting}</span>
            <span className="stat-pill">Levels {adventure.level_range}</span>
          </div>
          <p className="adventure-desc">{adventure.description}</p>
        </div>

        {/* Monsters Section */}
        {advMonsters.length > 0 && (
          <>
            <h3 className="section-heading">Monsters</h3>
            <div className="card-grid">
              {advMonsters.map((m) => {
                const img = getCachedImageUrl("monster", m.name);
                const key = cacheKey("monster", m.name);
                const isGenerating = generating === key;

                return (
                  <button
                    key={m.name}
                    className={`item-card ${img ? "has-img" : ""} ${isGenerating ? "generating" : ""}`}
                    onClick={() => selectMonster(m)}
                  >
                    <div className="item-card-img">
                      {img ? (
                        <img src={img} alt={m.name} />
                      ) : isGenerating ? (
                        <div className="item-card-loading">
                          <span className="spin-icon">&#9876;</span>
                          <span>Forging...</span>
                        </div>
                      ) : (
                        <div className="item-card-empty">
                          <span className="item-card-icon">{"\uD83D\uDC32"}</span>
                        </div>
                      )}
                    </div>
                    <div className="item-card-info">
                      <div className="item-card-name">{m.name}</div>
                      <div className="item-card-meta">
                        <span
                          className="badge"
                          style={{
                            background: "rgba(239, 68, 68, 0.15)",
                            color: "#ef4444",
                            borderColor: "rgba(239, 68, 68, 0.3)",
                          }}
                        >
                          CR {m.cr}
                        </span>
                        <span>{m.type}</span>
                        <span>{m.size}</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {/* NPCs Section */}
        {adventure.npcs.length > 0 && (
          <>
            <h3 className="section-heading">NPCs</h3>
            <div className="card-grid">
              {adventure.npcs.map((npc) => {
                const img = getCachedImageUrl("npc", npc.name);
                const key = cacheKey("npc", npc.name);
                const isGenerating = generating === key;

                return (
                  <button
                    key={npc.name}
                    className={`item-card ${img ? "has-img" : ""} ${isGenerating ? "generating" : ""}`}
                    onClick={() => selectNpc(npc)}
                  >
                    <div className="item-card-img">
                      {img ? (
                        <img src={img} alt={npc.name} />
                      ) : isGenerating ? (
                        <div className="item-card-loading">
                          <span className="spin-icon">&#9876;</span>
                          <span>Forging...</span>
                        </div>
                      ) : (
                        <div className="item-card-empty">
                          <span className="item-card-icon">{"\uD83E\uDDD9"}</span>
                        </div>
                      )}
                    </div>
                    <div className="item-card-info">
                      <div className="item-card-name">{npc.name}</div>
                      <div className="item-card-meta">
                        <span>{npc.race}</span>
                        <span>{npc.class_or_role}</span>
                        <span>{npc.alignment}</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </>
    );
  }

  // ─── Render: Detail Modal ───

  function renderDetailModal() {
    const imgUrl = getSelectedImageUrl();
    const genKey = getSelectedGeneratingKey();
    const isGen = generating === genKey;

    return (
      <div className="detail-overlay" onClick={() => setSelected(null)}>
        <div className="detail-modal" onClick={(e) => e.stopPropagation()}>
          <button className="detail-close" onClick={() => setSelected(null)}>
            &#10005;
          </button>

          {/* Image */}
          <div className="detail-img-area">
            {imgUrl ? (
              <img src={imgUrl} alt={selected.name} className="detail-img" />
            ) : (
              <div className="detail-img-empty">
                <span>
                  {selectedType === "weapon"
                    ? "\u2694"
                    : selectedType === "armor"
                      ? "\uD83D\uDEE1"
                      : selectedType === "gear"
                        ? "\uD83C\uDF92"
                        : selectedType === "magic_item"
                          ? "\u2728"
                          : selectedType === "monster"
                            ? "\uD83D\uDC32"
                            : selectedType === "spell"
                              ? "\uD83D\uDD2E"
                              : "\uD83E\uDDD9"}
                </span>
                <p>No illustration yet</p>
              </div>
            )}
          </div>

          {/* Info */}
          <div className="detail-body">
            <h2 className="detail-name">{selected.name}</h2>

            {/* Stat grids vary by type */}
            {selectedType === "weapon" && renderWeaponStats(selected as PHBWeapon)}
            {selectedType === "armor" && renderArmorStats(selected as PHBArmor)}
            {selectedType === "gear" && renderGearStats(selected as PHBGear)}
            {selectedType === "magic_item" && renderMagicItemStats(selected as MagicItem)}
            {selectedType === "monster" && renderMonsterStats(selected as Monster)}
            {selectedType === "spell" && renderSpellStats(selected as Spell)}
            {selectedType === "npc" && renderNpcStats(selected as AdventureNPC)}

            {/* Description */}
            <p className="detail-description">{selected.description}</p>

            {/* Notes (weapon-specific) */}
            {selectedType === "weapon" && (selected as PHBWeapon).notes && (
              <div className="detail-notes">
                &#9873; {(selected as PHBWeapon).notes}
              </div>
            )}

            {/* Stat block (monster-specific) */}
            {selectedType === "monster" && (
              <pre className="stat-block-pre">
                {(selected as Monster).stat_block}
              </pre>
            )}

            {/* Prompt editor */}
            <div className="detail-prompt-section">
              <div className="detail-prompt-header">
                <label className="detail-prompt-label">Prompt</label>
                <button
                  className="btn-reset-prompt"
                  onClick={resetPromptForSelected}
                  title="Reset to default prompt"
                >
                  &#8634; Reset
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
              onClick={generateForSelected}
              disabled={generating !== null}
            >
              {isGen
                ? "Forging..."
                : imgUrl
                  ? "Regenerate illustration"
                  : "Generate illustration"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ─── Stat Grid Renderers ───

  function renderWeaponStats(w: PHBWeapon) {
    return (
      <div className="detail-stat-grid">
        <div className="detail-stat">
          <span className="detail-stat-label">Cost</span>
          <span className="detail-stat-value">{w.cost}</span>
        </div>
        <div className="detail-stat">
          <span className="detail-stat-label">Weight</span>
          <span className="detail-stat-value">{w.weight} lb</span>
        </div>
        <div className="detail-stat">
          <span className="detail-stat-label">Size</span>
          <span className="detail-stat-value">{w.size}</span>
        </div>
        <div className="detail-stat">
          <span className="detail-stat-label">Type</span>
          <span className="detail-stat-value">{w.type || "\u2014"}</span>
        </div>
        <div className="detail-stat">
          <span className="detail-stat-label">Speed</span>
          <span className="detail-stat-value">{w.speed || "\u2014"}</span>
        </div>
        <div className="detail-stat">
          <span className="detail-stat-label">Dmg (S-M)</span>
          <span className="detail-stat-value">{w.dmg_sm}</span>
        </div>
        <div className="detail-stat">
          <span className="detail-stat-label">Dmg (L)</span>
          <span className="detail-stat-value">{w.dmg_lg}</span>
        </div>
        <div className="detail-stat">
          <span className="detail-stat-label">Category</span>
          <span className="detail-stat-value">{w.category}</span>
        </div>
      </div>
    );
  }

  function renderArmorStats(a: PHBArmor) {
    return (
      <div className="detail-stat-grid">
        <div className="detail-stat">
          <span className="detail-stat-label">AC</span>
          <span className="detail-stat-value">{a.ac}</span>
        </div>
        <div className="detail-stat">
          <span className="detail-stat-label">Cost</span>
          <span className="detail-stat-value">{a.cost}</span>
        </div>
        <div className="detail-stat">
          <span className="detail-stat-label">Weight</span>
          <span className="detail-stat-value">{a.weight} lb</span>
        </div>
        <div className="detail-stat">
          <span className="detail-stat-label">Type</span>
          <span className="detail-stat-value">{a.type}</span>
        </div>
        <div className="detail-stat">
          <span className="detail-stat-label">Bulk</span>
          <span className="detail-stat-value">{a.bulk}</span>
        </div>
        <div className="detail-stat">
          <span className="detail-stat-label">Donning</span>
          <span className="detail-stat-value">{a.donning_time}</span>
        </div>
        <div className="detail-stat">
          <span className="detail-stat-label">Max Move</span>
          <span className="detail-stat-value">{a.max_move}</span>
        </div>
      </div>
    );
  }

  function renderGearStats(g: PHBGear) {
    return (
      <div className="detail-stat-grid">
        <div className="detail-stat">
          <span className="detail-stat-label">Cost</span>
          <span className="detail-stat-value">{g.cost}</span>
        </div>
        <div className="detail-stat">
          <span className="detail-stat-label">Weight</span>
          <span className="detail-stat-value">{g.weight} lb</span>
        </div>
        <div className="detail-stat">
          <span className="detail-stat-label">Category</span>
          <span className="detail-stat-value">{g.category}</span>
        </div>
      </div>
    );
  }

  function renderMagicItemStats(item: MagicItem) {
    const rColor = rarityColors[item.rarity] || "#9aa8b8";
    return (
      <div className="detail-stat-grid">
        <div className="detail-stat">
          <span className="detail-stat-label">Category</span>
          <span className="detail-stat-value">{item.category}</span>
        </div>
        <div className="detail-stat">
          <span className="detail-stat-label">Rarity</span>
          <span className="detail-stat-value" style={{ color: rColor }}>
            {rarityLabel(item.rarity)}
          </span>
        </div>
      </div>
    );
  }

  function renderMonsterStats(m: Monster) {
    return (
      <div className="detail-stat-grid">
        <div className="detail-stat">
          <span className="detail-stat-label">AC</span>
          <span className="detail-stat-value">{m.ac}</span>
        </div>
        <div className="detail-stat">
          <span className="detail-stat-label">HP</span>
          <span className="detail-stat-value">{m.hp}</span>
        </div>
        <div className="detail-stat">
          <span className="detail-stat-label">CR</span>
          <span className="detail-stat-value">{m.cr}</span>
        </div>
        <div className="detail-stat">
          <span className="detail-stat-label">Size</span>
          <span className="detail-stat-value">{m.size}</span>
        </div>
        <div className="detail-stat">
          <span className="detail-stat-label">Alignment</span>
          <span className="detail-stat-value">{m.alignment}</span>
        </div>
        <div className="detail-stat">
          <span className="detail-stat-label">Type</span>
          <span className="detail-stat-value">{m.type}</span>
        </div>
      </div>
    );
  }

  function renderSpellStats(s: Spell) {
    const sColor = schoolColors[s.school] || "#9aa8b8";
    return (
      <div className="detail-stat-grid">
        <div className="detail-stat">
          <span className="detail-stat-label">Level</span>
          <span className="detail-stat-value">
            {s.level === 0 ? "Cantrip" : s.level}
          </span>
        </div>
        <div className="detail-stat">
          <span className="detail-stat-label">School</span>
          <span className="detail-stat-value" style={{ color: sColor }}>
            {s.school}
          </span>
        </div>
        <div className="detail-stat">
          <span className="detail-stat-label">Classes</span>
          <span className="detail-stat-value">{s.classes.join(", ")}</span>
        </div>
        <div className="detail-stat">
          <span className="detail-stat-label">Casting Time</span>
          <span className="detail-stat-value">{s.casting_time}</span>
        </div>
        <div className="detail-stat">
          <span className="detail-stat-label">Range</span>
          <span className="detail-stat-value">{s.range}</span>
        </div>
        <div className="detail-stat">
          <span className="detail-stat-label">Components</span>
          <span className="detail-stat-value">{s.components}</span>
        </div>
        <div className="detail-stat">
          <span className="detail-stat-label">Duration</span>
          <span className="detail-stat-value">{s.duration}</span>
        </div>
      </div>
    );
  }

  function renderNpcStats(npc: AdventureNPC) {
    return (
      <div className="detail-stat-grid">
        <div className="detail-stat">
          <span className="detail-stat-label">Race</span>
          <span className="detail-stat-value">{npc.race}</span>
        </div>
        <div className="detail-stat">
          <span className="detail-stat-label">Class / Role</span>
          <span className="detail-stat-value">{npc.class_or_role}</span>
        </div>
        <div className="detail-stat">
          <span className="detail-stat-label">Alignment</span>
          <span className="detail-stat-value">{npc.alignment}</span>
        </div>
      </div>
    );
  }

  // ─── Main Render ───

  return (
    <>
      <style>{styles}</style>
      <main className="comp-page">
        <div className="comp-container">
          {/* Header */}
          <div className="comp-header">
            <div>
              <h1>Compendium</h1>
              <p className="comp-subtitle">
                AD&amp;D 2nd Edition &mdash; Complete Reference
              </p>
            </div>
          </div>

          {/* Main Tab Bar */}
          <div className="comp-tabs">
            {(
              [
                ["armory", "Armory"],
                ["magic", "Magic Items"],
                ["monsters", "Monsters"],
                ["spells", "Spells"],
                ["adventures", "Adventures"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                className={`comp-tab ${activeTab === key ? "active" : ""}`}
                onClick={() => {
                  setActiveTab(key);
                  setSelected(null);
                  setSearch("");
                  setGenError(null);
                }}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          {activeTab === "armory" && renderArmoryTab()}
          {activeTab === "magic" && renderMagicTab()}
          {activeTab === "monsters" && renderMonstersTab()}
          {activeTab === "spells" && renderSpellsTab()}
          {activeTab === "adventures" && renderAdventuresTab()}
        </div>

        {/* Detail Modal */}
        {selected && renderDetailModal()}
      </main>
    </>
  );
}

// ─── Styles ───

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=Crimson+Text:ital,wght@0,400;0,600;1,400&display=swap');

  .comp-page {
    min-height: calc(100vh - 49px);
    padding: 24px;
    background:
      radial-gradient(ellipse at 20% 0%, rgba(160, 120, 40, 0.04) 0%, transparent 50%),
      radial-gradient(ellipse at 80% 100%, rgba(88, 100, 120, 0.03) 0%, transparent 50%),
      #0b0f14;
    color: #c9d1d9;
  }

  .comp-container {
    max-width: 1200px;
    margin: 0 auto;
  }

  /* Header */
  .comp-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    flex-wrap: wrap;
    gap: 16px;
    margin-bottom: 24px;
  }

  .comp-header h1 {
    font-family: 'Cinzel', serif;
    font-size: 28px;
    font-weight: 700;
    color: #d4a837;
    margin: 0;
    letter-spacing: 1px;
  }

  .comp-subtitle {
    font-family: 'Crimson Text', serif;
    font-size: 15px;
    color: #6a7a8a;
    margin: 4px 0 0;
    font-style: italic;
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

  /* Main Tab Bar */
  .comp-tabs {
    display: flex;
    gap: 4px;
    margin-bottom: 20px;
    overflow-x: auto;
    padding-bottom: 4px;
  }

  .comp-tab {
    padding: 10px 20px;
    border: 1px solid #1c2333;
    border-radius: 10px;
    background: transparent;
    color: #6a7a8a;
    font-family: 'Cinzel', serif;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.15s;
    white-space: nowrap;
  }
  .comp-tab:hover {
    border-color: #2a3444;
    color: #c9d1d9;
  }
  .comp-tab.active {
    background: rgba(212, 168, 55, 0.1);
    border-color: rgba(212, 168, 55, 0.3);
    color: #d4a837;
  }

  /* Sub-tab bar */
  .comp-subtabs {
    display: flex;
    gap: 4px;
    margin-bottom: 16px;
  }

  .comp-subtab {
    padding: 7px 16px;
    border: 1px solid #1c2333;
    border-radius: 8px;
    background: transparent;
    color: #6a7a8a;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.15s;
  }
  .comp-subtab:hover {
    border-color: #2a3444;
    color: #c9d1d9;
  }
  .comp-subtab.active {
    background: rgba(212, 168, 55, 0.08);
    border-color: rgba(212, 168, 55, 0.25);
    color: #d4a837;
  }

  /* Controls */
  .comp-controls {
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

  .comp-filters {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    align-items: center;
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

  .comp-search {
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
  .comp-search:focus { border-color: rgba(212, 168, 55, 0.4); }
  .comp-search::placeholder { color: #3a4a5a; }

  .comp-gen-controls {
    display: flex;
    gap: 8px;
    align-items: center;
  }

  .comp-select {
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

  .comp-error {
    margin-bottom: 16px;
    padding: 10px 14px;
    border-radius: 8px;
    background: rgba(248, 81, 73, 0.1);
    border: 1px solid rgba(248, 81, 73, 0.3);
    color: #f85149;
    font-size: 13px;
  }

  /* Card Grid */
  .card-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
    gap: 12px;
  }

  .item-card {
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
  .item-card:hover {
    border-color: rgba(212, 168, 55, 0.3);
    transform: translateY(-2px);
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
  }
  .item-card.has-img {
    border-color: rgba(212, 168, 55, 0.15);
  }
  .item-card.generating {
    border-color: rgba(212, 168, 55, 0.4);
    animation: pulse-border 1.5s ease-in-out infinite;
  }

  @keyframes pulse-border {
    0%, 100% { border-color: rgba(212, 168, 55, 0.2); }
    50% { border-color: rgba(212, 168, 55, 0.6); }
  }

  .item-card-img {
    width: 100%;
    aspect-ratio: 1;
    overflow: hidden;
    background: rgba(10, 14, 20, 0.8);
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .item-card-img img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .item-card-empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
  }
  .item-card-icon {
    font-size: 28px;
    opacity: 0.3;
  }

  .item-card-loading {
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

  .item-card-info {
    padding: 8px 10px 10px;
  }

  .item-card-name {
    font-family: 'Cinzel', serif;
    font-size: 12px;
    font-weight: 600;
    color: #e6edf3;
    line-height: 1.3;
    margin-bottom: 4px;
  }

  .item-card-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    font-size: 10px;
    color: #4a5a6a;
  }

  /* Badge */
  .badge {
    display: inline-block;
    padding: 1px 7px;
    border-radius: 6px;
    font-size: 10px;
    font-weight: 600;
    border: 1px solid;
    white-space: nowrap;
  }

  /* Section heading for adventures */
  .section-heading {
    font-family: 'Cinzel', serif;
    font-size: 18px;
    font-weight: 600;
    color: #d4a837;
    margin: 28px 0 14px;
    letter-spacing: 0.5px;
  }

  /* Adventure info */
  .adventure-info {
    margin-bottom: 24px;
    padding: 20px;
    background: rgba(15, 20, 28, 0.6);
    border: 1px solid #1c2333;
    border-radius: 12px;
  }

  .adventure-title {
    font-family: 'Cinzel', serif;
    font-size: 22px;
    font-weight: 700;
    color: #d4a837;
    margin: 0 0 10px;
  }

  .adventure-meta-row {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    margin-bottom: 12px;
  }

  .adventure-desc {
    font-family: 'Crimson Text', serif;
    font-size: 15px;
    line-height: 1.6;
    color: #9aa8b8;
    margin: 0;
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

  /* Stat block for monsters */
  .stat-block-pre {
    font-family: 'IBM Plex Mono', monospace;
    font-size: 11px;
    line-height: 1.6;
    color: #9aa8b8;
    background: rgba(10, 14, 20, 0.6);
    border: 1px solid #1c2333;
    border-radius: 8px;
    padding: 12px;
    margin: 0 0 16px;
    white-space: pre-wrap;
    word-break: break-word;
    overflow-x: auto;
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
    .comp-controls { flex-direction: column; }
    .card-grid { grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); }
    .detail-stat-grid { grid-template-columns: repeat(2, 1fr); }
    .comp-tabs { gap: 2px; }
    .comp-tab { padding: 8px 14px; font-size: 12px; }
  }
`;
