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
  accentColor = "#4ade80",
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
  const thisMonth = today.slice(0, 7);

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
  const offsetGrams = OFFSET_GRAMS_PER_CENT;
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
          Carbon tracking will appear after your first generation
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
          Estimated Carbon Footprint
        </div>
        <a
          href="#carbon-methodology"
          style={{ fontSize: "9px", color: "#444", textDecoration: "underline" }}
          onClick={(e) => {
            e.preventDefault();
            alert(
              "HOW WE CALCULATE THIS\n\n" +
              "Estimates based on:\n" +
              "- GPU power draw: ~350W (A100/H100 under inference load)\n" +
              "- Data center PUE: 1.2 (typical hyperscaler)\n" +
              "- Grid carbon intensity: 0.233 kg CO2/kWh\n" +
              "  (US average adjusted for hyperscaler renewable commitments)\n\n" +
              "Actual values may vary +/-50%. fal.ai does not publish\n" +
              "per-inference carbon data.\n\n" +
              "Sources: EPA eGRID 2023, IEA Data Centers Report 2023,\n" +
              "MLPerf inference benchmarks."
            );
          }}
        >
          How we calculate this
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
          Daily CO2 — last 14 days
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
            Optional: Add $0.01 to your next purchase to offset your estimated emissions
            {isOffsetPositive && (
              <span style={{ color: green }}> (makes you net-positive — offset covers {formatCarbon(offsetGrams)})</span>
            )}
          </div>
          <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
            <button
              onClick={() => {
                setOffsetAdded(true);
                try { localStorage.setItem("forge_carbon_offset", "true"); } catch {}
              }}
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
              {OFFSET_PROJECT_NAME}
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
          $0.01 carbon offset added to your next purchase.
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
