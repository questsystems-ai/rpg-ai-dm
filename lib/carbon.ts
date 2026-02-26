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
