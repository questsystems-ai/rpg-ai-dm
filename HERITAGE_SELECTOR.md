# Heritage Selector — Build Spec
> Paste as first message in Claude Code session.
> Execute tasks sequentially. Verify each before proceeding.

---

## Context

`app/playground/page.tsx` has a character builder sidebar with numbered sections:
① Subject Type, ② Shot Type, ③ Armor/Outfit, ④ Weapons, etc.

`lib/forge-data.ts` contains `buildPrompt()` which assembles the final prompt string.

We are adding a **Heritage** selector as a new ② in the sidebar, shifting
existing sections down by one. It applies to human and humanoid characters only
(not creatures, objects, or landscapes).

The same selector must also be added to `app/realm/forge/page.tsx` if it exists.

---

## Task 1 — Add Heritage Data to `lib/forge-data.ts`

Add the following to `forge-data.ts` **before** the `SHOT_TYPES` export:

```typescript
// ─── Heritage / Skin Tone ────────────────────────────────────────────────────
// Design notes:
// - Labels are culturally evocative but not prescriptive
// - Keywords use descriptive skin tone language, not nationality/ethnicity labels
// - Default is empty string (no selection) — lets model decide naturally
// - "features" keyword guides facial structure without over-specifying

export interface Heritage {
  id: string;
  label: string;
  emoji: string;
  keywords: string;
  description: string;
}

export const HERITAGE_OPTIONS: Heritage[] = [
  {
    id: "",
    label: "Unspecified",
    emoji: "🌐",
    keywords: "",
    description: "Let the model decide — defaults to whatever the style/artist suggests.",
  },
  {
    id: "nordic",
    label: "Nordic",
    emoji: "❄️",
    keywords: "pale skin, light features, northern European heritage",
    description: "Pale complexion, light eyes and hair typical of Northern European ancestry.",
  },
  {
    id: "mediterranean",
    label: "Mediterranean",
    emoji: "🌊",
    keywords: "olive skin tone, warm Mediterranean features, dark eyes",
    description: "Olive-toned skin, dark eyes — Southern European, Greek, Italian, Spanish.",
  },
  {
    id: "middle-eastern",
    label: "Middle Eastern",
    emoji: "🌙",
    keywords: "warm olive skin, dark expressive eyes, Middle Eastern features",
    description: "Warm olive complexion, strong dark eyes — Arabic, Persian, Levantine heritage.",
  },
  {
    id: "west-african",
    label: "West African",
    emoji: "🌍",
    keywords: "deep ebony skin, rich dark complexion, West African features",
    description: "Deep ebony complexion — West and Central African heritage.",
  },
  {
    id: "east-african",
    label: "East African",
    emoji: "🦁",
    keywords: "rich dark brown skin, East African features, elegant bone structure",
    description: "Rich dark brown skin, often with distinctive elegant bone structure — Ethiopian, Somali, Kenyan heritage.",
  },
  {
    id: "south-asian",
    label: "South Asian",
    emoji: "🪔",
    keywords: "warm brown skin tone, South Asian features, dark eyes and hair",
    description: "Warm brown complexion — Indian, Pakistani, Sri Lankan, Bangladeshi heritage.",
  },
  {
    id: "east-asian",
    label: "East Asian",
    emoji: "🏮",
    keywords: "golden skin tone, East Asian features, dark straight hair",
    description: "Golden to light complexion — Chinese, Japanese, Korean heritage.",
  },
  {
    id: "southeast-asian",
    label: "Southeast Asian",
    emoji: "🌴",
    keywords: "warm golden brown skin, Southeast Asian features, dark eyes",
    description: "Warm golden-brown complexion — Thai, Vietnamese, Filipino, Indonesian heritage.",
  },
  {
    id: "indigenous",
    label: "Indigenous",
    emoji: "🦅",
    keywords: "warm ochre skin tone, Indigenous features, strong cheekbones",
    description: "Warm ochre complexion, strong features — Native American, First Nations, Aboriginal heritage.",
  },
  {
    id: "latin",
    label: "Latin / Caribbean",
    emoji: "🌺",
    keywords: "warm brown skin, Latin American features, expressive dark eyes",
    description: "Warm brown complexion across a wide range — Latin American, Caribbean heritage.",
  },
  {
    id: "mixed",
    label: "Mixed / Ambiguous",
    emoji: "✨",
    keywords: "mixed heritage, ambiguous ethnicity, universally striking features",
    description: "Intentionally ambiguous — universally beautiful, no single heritage dominant.",
  },
];

// Helper — returns keywords string for a given heritage id
export function getHeritageKeywords(id: string): string {
  return HERITAGE_OPTIONS.find(h => h.id === id)?.keywords ?? "";
}
```

**Verify:** No TypeScript errors, `HERITAGE_OPTIONS` and `getHeritageKeywords` export cleanly.

---

## Task 2 — Add Heritage to `buildPrompt()` in `lib/forge-data.ts`

Find the `buildPrompt()` function signature. Add `heritage: string` to its
options parameter, and inject the keywords into the prompt assembly.

The heritage keywords should appear **directly after the character appearance
description** and **before** the custom input field — so it reads naturally:
*"...tall muscular human male paladin, warm brown skin, South Asian features,
wielding a radiant holy sword..."*

```typescript
// In the buildPrompt options type, add:
heritage?: string;

// In the prompt assembly, after appearance/race/class line:
const heritageStr = heritage ? getHeritageKeywords(heritage) : "";

// Include in final prompt array, after appearance, before customInput:
const parts = [
  // ... existing parts ...
  heritageStr,      // ← add here
  customInput,
  // ... rest of parts ...
].filter(Boolean);
```

**Verify:** `buildPrompt({ ..., heritage: "west-african" })` includes
`"deep ebony skin, rich dark complexion, West African features"` in output.

---

## Task 3 — Add Heritage Selector UI to `app/playground/page.tsx`

### 3a — Add state

```typescript
const [heritage, setHeritage] = useState<string>("");
```

### 3b — Insert Heritage selector as ② in the sidebar

Find the existing ② Shot Type section header and insert the Heritage selector
**above it**, renumbering Shot as ③, Armor as ④, Weapons as ⑤.

Heritage selector UI (matches existing selector style in the file):

```tsx
{/* ② Heritage */}
{(subjectType === "portrait" || subjectType === "character") && (
  <div className="pg-card">
    <div className="pg-section-label">② Heritage</div>
    <div className="pg-section-sublabel">
      Skin tone & features — leave unspecified to let the model decide
    </div>
    <div className="pg-heritage-grid">
      {HERITAGE_OPTIONS.map(h => (
        <button
          key={h.id}
          className={`pg-heritage-btn ${heritage === h.id ? "active" : ""}`}
          onClick={() => setHeritage(h.id)}
          title={h.description}
        >
          <span className="pg-heritage-emoji">{h.emoji}</span>
          <span className="pg-heritage-label">{h.label}</span>
        </button>
      ))}
    </div>
  </div>
)}
```

### 3c — Add CSS (add to the existing style block)

```css
.pg-heritage-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 4px;
}
.pg-heritage-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 6px 4px;
  background: var(--surf);
  border: 1px solid var(--b1);
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.15s;
  font-family: 'IBM Plex Mono', monospace;
}
.pg-heritage-btn:hover {
  border-color: var(--gold);
  background: rgba(201, 168, 76, 0.08);
}
.pg-heritage-btn.active {
  border-color: var(--gold);
  background: rgba(201, 168, 76, 0.18);
  box-shadow: 0 0 0 1px var(--gold);
}
.pg-heritage-emoji {
  font-size: 18px;
  line-height: 1;
}
.pg-heritage-label {
  font-size: 9px;
  color: var(--muted);
  text-align: center;
  line-height: 1.2;
}
.pg-heritage-btn.active .pg-heritage-label {
  color: var(--gold);
}
/* Unspecified button spans full width */
.pg-heritage-btn:first-child {
  grid-column: 1 / -1;
  flex-direction: row;
  gap: 8px;
  justify-content: center;
}
```

### 3d — Pass heritage to buildPrompt

Find the `buildPrompt(...)` call in the generate handler and add:
```typescript
heritage,
```

**Verify:** Heritage selector appears in sidebar, clicking selects with gold
highlight, "Unspecified" spans full width at top, passing heritage to generate
changes prompt output visibly.

---

## Task 4 — Add Heritage Selector to `app/realm/forge/page.tsx`

If `app/realm/forge/page.tsx` exists:

1. Import `HERITAGE_OPTIONS, getHeritageKeywords` from `lib/forge-data.ts`
2. Add `const [heritage, setHeritage] = useState<string>("")` state
3. Add same Heritage selector UI — but use **rose accent** instead of gold:

```css
/* Realm override — swap gold for rose */
.pg-heritage-btn:hover {
  border-color: var(--rose);
  background: var(--rose-dim);
}
.pg-heritage-btn.active {
  border-color: var(--rose);
  background: rgba(232, 121, 160, 0.18);
  box-shadow: 0 0 0 1px var(--rose);
}
.pg-heritage-btn.active .pg-heritage-label {
  color: var(--rose);
}
```

4. Pass `heritage` to the prompt assembly or `buildPrompt()` call

**Verify:** Heritage selector appears in Realm forge with rose highlight color.

---

## Task 5 — Free-Text Heritage Override

Below the heritage grid, add a small optional text input for edge cases
("half-elven South Asian features", "blue-grey skin like a sea elf", etc.):

```tsx
<div style={{ marginTop: "6px" }}>
  <input
    type="text"
    className="pg-input"
    placeholder="Override or add detail... (e.g. 'half-elven East Asian features')"
    value={heritageOverride}
    onChange={e => setHeritageOverride(e.target.value)}
    style={{ fontSize: "11px", padding: "5px 8px" }}
  />
</div>
```

Add `const [heritageOverride, setHeritageOverride] = useState("")` state.

In prompt assembly, if `heritageOverride` is non-empty it **replaces** (not appends)
the heritage keywords — so the user has full control:

```typescript
const heritageStr = heritageOverride.trim()
  ? heritageOverride.trim()
  : getHeritageKeywords(heritage);
```

**Verify:** Typing in override field replaces dropdown selection in prompt output.

---

## Summary

| File | Change |
|------|--------|
| `lib/forge-data.ts` | Add `HERITAGE_OPTIONS`, `getHeritageKeywords`, update `buildPrompt()` |
| `app/playground/page.tsx` | Add Heritage selector UI + state + CSS, renumber sidebar sections |
| `app/realm/forge/page.tsx` | Same selector with rose accent (if file exists) |

After all tasks, verify:
- Heritage selector visible between Subject Type and Shot Type
- "Unspecified" is default (no keywords injected)
- Each option injects correct skin tone keywords into generated prompt
- Free-text override replaces dropdown when filled
- No TypeScript errors
- Works in both Forge and Realm
