# CO2 Emissions Calculator — Build Spec
> Paste as first message in Claude Code session.
> Execute tasks sequentially. Verify each before proceeding.

---

## Concept

Show users an honest, clearly-estimated carbon footprint for their AI generations.
Displayed in the account dashboard alongside the usage/playtime data.

**Design principles:**
- Clearly labeled as ESTIMATES — not false precision
- Framed with relatable comparisons, not guilt
- Green color, leaf icon — informational not punitive
- Optional micro-donation offset at checkout (never forced)
- Methodology link so users can verify our math

---

## Task 1 — Create `lib/carbon.ts`

```typescript
/**
 * CO2 Emissions Estimates for AI Generation
 *
 * METHODOLOGY (show this to users via "How we calculate this" link):
 *
 * Estimates based on:
 * - GPU power draw: A100/H100 ~350W average under inference load
 * - PUE (Power Usage Effectiveness): 1.2 (typical hyperscaler data center)
 * - Grid carbon intensity: 0.233 kg CO2/kWh
 *   (blended estimate: US grid avg 0.386 kg/kWh adjusted for hyperscaler
 *    renewable energy commitments ~40% — conservative estimate)
 * - GPU utilization time per model estimated from published benchmarks
 *
 * These are ORDER-OF-MAGNITUDE estimates. fal.ai does not publish
 * per-inference carbon data. Actual values may vary ±50%.
 *
 * Sources:
 * - EPA eGRID 2023 average US grid: 0.386 kg CO2/kWh
 * - Google/Microsoft renewable energy procurement: ~60-70% (2023)
 * - MLPerf inference benchmarks for A100 GPU timing
 * - IEA Data Centers and Data Transmission Networks report 2023
 */

export interface CarbonEstimate {
  grams: number;        // CO2 in grams
  joules: number;       // energy in joules (for display)
  gpuSeconds: number;   // estimated GPU seconds
}

// ── Per-generation carbon estimates (grams CO2) ──────────────────────────────

export const CARBON_PER_GENERATION: Record<string, CarbonEstimate> = {
  // Fast models
  "flux-schnell":     { grams: 0.04, joules: 0.17, gpuSeconds: 2 },
  "sana":             { grams: 0.05, joules: 0.21, gpuSeconds: 2.5 },

  // Standard image models
  "flux-dev":         { grams: 0.11, joules: 0.48, gpuSeconds: 6 },
  "sdxl":             { grams: 0.10, joules: 0.42, gpuSeconds: 5 },
  "sd35-large":       { grams: 0.13, joules: 0.55, gpuSeconds: 7 },
  "recraft-v3":       { grams: 0.11, joules: 0.48, gpuSeconds: 6 },

  // Pro image models
  "flux-pro":         { grams: 0.14, joules: 0.58, gpuSeconds: 7.5 },
  "flux-pro-ultra":   { grams: 0.17, joules: 0.71, gpuSeconds: 9 },
  "ideogram-v2":      { grams: 0.14, joules: 0.58, gpuSeconds: 7.5 },
  "ideogram-v3":      { grams: 0.17, joules: 0.71, gpuSeconds: 9 },

  // Imagen — heavier text encoder (Gemini backbone)
  "imagen4":          { grams: 0.19, joules: 0.79, gpuSeconds: 10 },

  // Video — significantly higher compute
  "wan-2.2":          { grams: 1.05, joules: 4.41, gpuSeconds: 55 },
  "kling-2.6-pro":    { grams: 1.40, joules: 5.88, gpuSeconds: 75 },
  "kling-3.0":        { grams: 1.90, joules: 7.98, gpuSeconds: 100 },

  // Fallback
  "default":          { grams: 0.14, joules: 0.58, gpuSeconds: 7.5 },
};

// ── Comparison benchmarks (grams CO2) ────────────────────────────────────────
// Sources: Carbon Trust, OCC, various peer-reviewed studies

export const CARBON_COMPARISONS = [
  { label: "Google searches",     gramsEach: 0.2,   icon: "🔍" },
  { label: "emails sent",         gramsEach: 0.3,   icon: "📧" },
  { label: "minutes of Netflix",  gramsEach: 0.6,   icon: "📺" },
  { label: "cups of coffee",      gramsEach: 200,   icon: "☕" },
  { label: "miles driven",        gramsEach: 251,   icon: "🚗" },
  { label: "hours of phone use",  gramsEach: 8.9,   icon: "📱" },
];

// ── Helper: get best comparison for a given gram value ───────────────────────

export function getBestComparison(totalGrams: number): {
  text: string;
  icon: string;
} {
  // Find the comparison that gives a number between 0.1 and 100
  for (const comp of CARBON_COMPARISONS) {
    const equivalent = totalGrams / comp.gramsEach;
    if (equivalent >= 0.1 && equivalent <= 200) {
      const rounded = equivalent < 1
        ? equivalent.toFixed(2)
        : equivalent < 10
        ? equivalent.toFixed(1)
        : Math.round(equivalent).toString();
      return {
        text: `≈ ${rounded} ${comp.label}`,
        icon: comp.icon,
      };
    }
  }
  // Fallback: always use Google searches
  const searches = (totalGrams / 0.2).toFixed(1);
  return { text: `≈ ${searches} Google searches`, icon: "🔍" };
}

// ── Helper: format grams into readable string ─────────────────────────────────

export function formatCarbon(grams: number): string {
  if (grams < 1) return `${(grams * 1000).toFixed(0)}mg`;
  if (grams < 1000) return `${grams.toFixed(1)}g`;
  return `${(grams / 1000).toFixed(2)}kg`;
}

// ── Helper: get estimate for a model ─────────────────────────────────────────

export function getCarbonEstimate(model: string): CarbonEstimate {
  return CARBON_PER_GENERATION[model] ?? CARBON_PER_GENERATION["default"];
}

// ── Carbon offset pricing ─────────────────────────────────────────────────────
// Gold Standard certified offsets ~$17/tonne = $0.000017/gram
// $0.01 offset donation covers ~588g CO2 — vastly more than any session

export const OFFSET_DONATION_CENTS = 1;   // $0.01
export const OFFSET_GRAMS_PER_CENT = 588; // grams CO2 offset per cent donated
export const OFFSET_PROJECT_NAME = "Gold Standard Certified Reforestation";
export const OFFSET_PROJECT_URL = "https://www.goldstandard.org";
```

**Verify:** File exports cleanly, no TypeScript errors.

---

## Task 2 — Track Carbon in Generation API

**Edit `app/api/playground/route.ts`:**

After a successful generation, include carbon estimate in the response:

```typescript
import { getCarbonEstimate } from "@/lib/carbon";

// In the POST handler, after successful generation:
const carbonEstimate = getCarbonEstimate(model);

return NextResponse.json({
  image_url: result.image_url,
  // ... existing fields ...
  carbon: {
    grams: carbonEstimate.grams,
    model,
    estimated: true,   // always flag as estimate
  },
});
```

**Edit `app/api/playground/animate/route.ts`:**

Same addition — include carbon in animation result response:

```typescript
const carbonEstimate = getCarbonEstimate(animModel); // animModel from request body

return NextResponse.json({
  video_url: result.video_url,
  // ... existing fields ...
  carbon: {
    grams: carbonEstimate.grams,
    model: animModel,
    estimated: true,
  },
});
```

**Verify:** Generation response includes `carbon.grams` field.

---

## Task 3 — Track Carbon in localStorage

The carbon data lives alongside the playtime data — all client-side,
never sent to server.

**Edit wherever generation results are handled in the frontend
(`app/playground/page.tsx` and `app/realm/forge/page.tsx`):**

After receiving a successful generation response, call:

```typescript
function trackCarbonGeneration(grams: number, type: "image" | "video") {
  try {
    const today = new Date().toISOString().split("T")[0]; // "2026-02-24"
    const stored = localStorage.getItem("forge_carbon_log");
    const log: Record<string, { images: number; videos: number; grams: number }> =
      stored ? JSON.parse(stored) : {};

    if (!log[today]) {
      log[today] = { images: 0, videos: 0, grams: 0 };
    }

    log[today].grams += grams;
    if (type === "image") log[today].images += 1;
    if (type === "video") log[today].videos += 1;

    // Keep only last 365 days
    const keys = Object.keys(log).sort();
    if (keys.length > 365) {
      delete log[keys[0]];
    }

    localStorage.setItem("forge_carbon_log", JSON.stringify(log));
  } catch {
    // localStorage unavailable — silently skip
  }
}

// Call after successful image generation:
if (result.carbon?.grams) {
  trackCarbonGeneration(result.carbon.grams, "image");
}

// Call after successful video generation:
if (result.carbon?.grams) {
  trackCarbonGeneration(result.carbon.grams, "video");
}
```

**Verify:** After generating an image, `localStorage.getItem("forge_carbon_log")`
shows today's entry with grams accumulated.

---

## Task 4 — Create `app/components/CarbonDashboard.tsx`

```typescript
"use client";

import { useEffect, useState } from "react";
import {
  formatCarbon,
  getBestComparison,
  OFFSET_DONATION_CENTS,
  OFFSET_GRAMS_PER_CENT,
  OFFSET_PROJECT_NAME,
  OFFSET_PROJECT_URL,
} from "@/lib/carbon";

interface DailyLog {
  images: number;
  videos: number;
  grams: number;
}

interface CarbonDashboardProps {
  accentColor?: string;
}

export default function CarbonDashboard({
  accentColor = "#4ade80", // green default
}: CarbonDashboardProps) {
  const [log, setLog] = useState<Record<string, DailyLog>>({});
  const [offsetAdded, setOffsetAdded] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("forge_carbon_log");
      if (stored) setLog(JSON.parse(stored));
    } catch {}
  }, []);

  // ── Calculations ────────────────────────────────────────────────
  const today = new Date().toISOString().split("T")[0];
  const thisMonth = today.slice(0, 7); // "2026-02"

  const todayGrams = log[today]?.grams ?? 0;

  const monthGrams = Object.entries(log)
    .filter(([date]) => date.startsWith(thisMonth))
    .reduce((sum, [, day]) => sum + day.grams, 0);

  const lifetimeGrams = Object.values(log)
    .reduce((sum, day) => sum + day.grams, 0);

  const lifetimeImages = Object.values(log)
    .reduce((sum, day) => sum + day.images, 0);

  const lifetimeVideos = Object.values(log)
    .reduce((sum, day) => sum + day.videos, 0);

  // Bar chart — last 14 days
  const last14 = Array.from({ length: 14 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (13 - i));
    const key = d.toISOString().split("T")[0];
    return { date: key, label: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }), grams: log[key]?.grams ?? 0 };
  });

  const maxGrams = Math.max(...last14.map(d => d.grams), 0.1);

  const comparison = getBestComparison(lifetimeGrams || 0.14);

  // Offset math
  const offsetGrams = OFFSET_GRAMS_PER_CENT; // $0.01 offsets 588g
  const isOffsetPositive = offsetGrams > lifetimeGrams;

  const green = accentColor;
  const greenDim = `${accentColor}20`;

  if (lifetimeImages === 0 && lifetimeVideos === 0) {
    return (
      <div style={{
        padding: "16px", border: "1px solid #222",
        borderRadius: "8px", background: "#0f0f12",
        fontFamily: "'IBM Plex Mono', monospace",
      }}>
        <div style={{ fontSize: "11px", color: "#444", textAlign: "center" }}>
          🌱 Carbon tracking will appear after your first generation
        </div>
      </div>
    );
  }

  return (
    <div style={{
      fontFamily: "'IBM Plex Mono', monospace",
      display: "flex", flexDirection: "column", gap: "12px",
    }}>

      {/* ── Header ─────────────────────────────────────────────── */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ fontSize: "12px", color: green, fontWeight: 700 }}>
          🌱 Estimated Carbon Footprint
        </div>
        <a
          href="#carbon-methodology"
          style={{ fontSize: "9px", color: "#444", textDecoration: "underline" }}
          onClick={(e) => {
            e.preventDefault();
            alert(
              "HOW WE CALCULATE THIS\n\n" +
              "Estimates based on:\n" +
              "• GPU power draw: ~350W (A100/H100 under inference load)\n" +
              "• Data center PUE: 1.2 (typical hyperscaler)\n" +
              "• Grid carbon intensity: 0.233 kg CO2/kWh\n" +
              "  (US average adjusted for hyperscaler renewable commitments)\n\n" +
              "Actual values may vary ±50%. fal.ai does not publish\n" +
              "per-inference carbon data.\n\n" +
              "Sources: EPA eGRID 2023, IEA Data Centers Report 2023,\n" +
              "MLPerf inference benchmarks."
            );
          }}
        >
          How we calculate this ↗
        </a>
      </div>

      {/* ── Summary stats ──────────────────────────────────────── */}
      <div style={{
        display: "grid", gridTemplateColumns: "repeat(3, 1fr)",
        gap: "6px",
      }}>
        {[
          { label: "Today", value: formatCarbon(todayGrams) },
          { label: "This month", value: formatCarbon(monthGrams) },
          { label: "All time", value: formatCarbon(lifetimeGrams) },
        ].map(({ label, value }) => (
          <div key={label} style={{
            padding: "10px 8px", background: "#0f0f12",
            border: `1px solid ${green}30`,
            borderRadius: "6px", textAlign: "center",
          }}>
            <div style={{ fontSize: "14px", color: green, fontWeight: 700 }}>{value}</div>
            <div style={{ fontSize: "9px", color: "#555", marginTop: "2px" }}>{label}</div>
          </div>
        ))}
      </div>

      {/* ── Comparison ─────────────────────────────────────────── */}
      <div style={{
        padding: "10px 12px", background: greenDim,
        border: `1px solid ${green}30`, borderRadius: "6px",
        fontSize: "11px", color: "#888",
        display: "flex", alignItems: "center", gap: "8px",
      }}>
        <span style={{ fontSize: "18px" }}>{comparison.icon}</span>
        <span>
          Your lifetime usage ({lifetimeImages} images, {lifetimeVideos} videos):{" "}
          <span style={{ color: green }}>{comparison.text}</span>
          <span style={{ fontSize: "9px", color: "#444", display: "block", marginTop: "2px" }}>
            estimated — see methodology above
          </span>
        </span>
      </div>

      {/* ── Bar chart — last 14 days ────────────────────────────── */}
      <div>
        <div style={{ fontSize: "9px", color: "#444", marginBottom: "6px" }}>
          Daily CO₂ — last 14 days
        </div>
        <div style={{
          display: "flex", alignItems: "flex-end",
          gap: "3px", height: "48px",
        }}>
          {last14.map(({ date, label, grams }) => {
            const height = maxGrams > 0 ? Math.max((grams / maxGrams) * 44, grams > 0 ? 3 : 0) : 0;
            const isToday = date === today;
            return (
              <div
                key={date}
                title={`${label}: ${formatCarbon(grams)}`}
                style={{
                  flex: 1, height: `${height}px`,
                  background: isToday ? green : `${green}50`,
                  borderRadius: "2px 2px 0 0",
                  cursor: "default",
                  transition: "height 0.3s ease",
                  minHeight: grams > 0 ? "2px" : "0",
                }}
              />
            );
          })}
        </div>
        <div style={{
          display: "flex", justifyContent: "space-between",
          fontSize: "8px", color: "#333", marginTop: "3px",
        }}>
          <span>{last14[0]?.label}</span>
          <span>Today</span>
        </div>
      </div>

      {/* ── Offset option ───────────────────────────────────────── */}
      {!offsetAdded ? (
        <div style={{
          padding: "10px 12px",
          border: "1px solid #222",
          borderRadius: "6px",
          fontSize: "10px", color: "#555",
        }}>
          <div style={{ marginBottom: "6px", color: "#666" }}>
            🌳 Optional: Add $0.01 to your next purchase to offset your estimated emissions
            {isOffsetPositive && (
              <span style={{ color: green }}> (makes you net-positive — offset covers {formatCarbon(offsetGrams)})</span>
            )}
          </div>
          <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
            <button
              onClick={() => setOffsetAdded(true)}
              style={{
                padding: "5px 10px",
                background: greenDim,
                border: `1px solid ${green}50`,
                borderRadius: "4px",
                color: green,
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: "10px", cursor: "pointer",
              }}
            >
              + Add $0.01 offset
            </button>
            <a
              href={OFFSET_PROJECT_URL}
              target="_blank"
              rel="noopener noreferrer"
              style={{ fontSize: "9px", color: "#444", textDecoration: "underline" }}
            >
              {OFFSET_PROJECT_NAME} ↗
            </a>
          </div>
        </div>
      ) : (
        <div style={{
          padding: "10px 12px",
          border: `1px solid ${green}40`,
          borderRadius: "6px",
          fontSize: "10px", color: green,
          background: greenDim,
        }}>
          ✓ $0.01 carbon offset added to your next purchase.
          Your session will be carbon net-positive.
        </div>
      )}

      {/* ── Reset ───────────────────────────────────────────────── */}
      <button
        onClick={() => {
          if (confirm("Reset carbon tracking data? This only clears your local estimates.")) {
            localStorage.removeItem("forge_carbon_log");
            setLog({});
          }
        }}
        style={{
          background: "transparent", border: "none",
          color: "#333", fontFamily: "'IBM Plex Mono', monospace",
          fontSize: "9px", cursor: "pointer", textAlign: "left",
          padding: "0",
        }}
      >
        Reset carbon data
      </button>
    </div>
  );
}
```

**Verify:** Component renders in isolation, bar chart shows, comparison text appears, offset button toggles.

---

## Task 5 — Add to Account Dashboard

**Edit `app/account/page.tsx`** (or wherever the account/dashboard page lives):

Import and add the component:

```typescript
import CarbonDashboard from "@/app/components/CarbonDashboard";
```

Add as a section after the playtime/wellbeing section:

```tsx
{/* ── Carbon Footprint ──────────────────────────────────────── */}
<section style={{
  background: "#0d0d0f",
  border: "1px solid #1e1e24",
  borderRadius: "10px",
  padding: "20px",
}}>
  <CarbonDashboard accentColor="#4ade80" />
</section>
```

For Realm account page, use a slightly different green that harmonizes
with the rose accent: `accentColor="#34d399"` (emerald).

---

## Task 6 — Offset Flag in Checkout

**Edit `app/api/billing/checkout/route.ts`** (or Stripe checkout session creator):

Accept an optional `includeOffset: boolean` in the request body.
If true, add $0.01 to the line items:

```typescript
const { amount, includeOffset = false } = await req.json();

const lineItems = [
  {
    price_data: {
      currency: "usd",
      product_data: { name: "FORGE Credits" },
      unit_amount: amount, // in cents
    },
    quantity: 1,
  },
  ...(includeOffset ? [{
    price_data: {
      currency: "usd",
      product_data: {
        name: "Carbon Offset",
        description: "Gold Standard certified reforestation offset (~588g CO2)",
      },
      unit_amount: 1, // $0.01
    },
    quantity: 1,
  }] : []),
];
```

The $0.01 collected goes into a separate Stripe line item so you can
track it separately and actually donate it to a Gold Standard project
quarterly.

**Wire up:** When user clicks "+ Add $0.01 offset" in CarbonDashboard,
store `offsetRequested: true` in localStorage. The CreditBar/checkout
component reads this flag and passes `includeOffset: true` when opening
the Stripe checkout session.

---

## Summary

| File | Change |
|------|--------|
| `lib/carbon.ts` | New — all carbon data, helpers, comparison benchmarks |
| `app/api/playground/route.ts` | Add carbon estimate to image response |
| `app/api/playground/animate/route.ts` | Add carbon estimate to video response |
| `app/playground/page.tsx` | Track carbon in localStorage after generation |
| `app/realm/forge/page.tsx` | Same tracking (if file exists) |
| `app/components/CarbonDashboard.tsx` | New — full dashboard component |
| `app/account/page.tsx` | Add CarbonDashboard section |
| `app/api/billing/checkout/route.ts` | Add optional $0.01 offset line item |

After all tasks, verify end-to-end:
1. Generate an image → check localStorage for carbon entry
2. Navigate to account page → carbon section shows
3. Bar chart reflects today's usage
4. Comparison text is sensible (not "0.00 Google searches")
5. Offset button adds $0.01 to checkout
6. Methodology alert shows correct source info
7. No TypeScript errors
