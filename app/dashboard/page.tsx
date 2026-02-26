"use client";

import React, { useState, useEffect } from "react";
import { useSession } from "../components/SessionProvider";
import CarbonDashboard from "@/app/components/CarbonDashboard";

// ── Types ──────────────────────────────────────────────────────────────────────

type CostSummary = {
  total_cost: number;
  total_generations: number;
  image_count: number;
  video_count: number;
};

type ModelBreakdown = {
  model: string;
  type: string;
  count: number;
  total_cost: number;
};

type DailyCost = {
  date: string;
  count: number;
  total_cost: number;
};

type StatsData = {
  summary: CostSummary;
  byModel: ModelBreakdown[];
  daily: DailyCost[];
  monthly: DailyCost[];
};

// ── Helpers ────────────────────────────────────────────────────────────────────

function formatCost(n: number): string {
  if (n === 0) return "$0.00";
  if (n < 0.01) return "<$0.01";
  return `$${n.toFixed(2)}`;
}

function formatMinutes(m: number): string {
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  const rm = m % 60;
  return rm > 0 ? `${h}h ${rm}m` : `${h}h`;
}

function shortDate(dateStr: string): string {
  const d = new Date(dateStr + "T12:00:00");
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function modelDisplayName(model: string): string {
  const map: Record<string, string> = {
    "fal-ai/flux/dev": "FLUX.1 Dev",
    "fal-ai/flux/schnell": "FLUX.1 Schnell",
    "fal-ai/flux-pro/v1.1": "FLUX 1.1 Pro",
    "fal-ai/flux-pro/v1.1-ultra": "FLUX 1.1 Pro Ultra",
    "fal-ai/stable-diffusion-v35-large": "SD 3.5 Large",
    "fal-ai/recraft/v3/text-to-image": "Recraft V3",
    "fal-ai/sana": "Sana",
    "fal-ai/imagen4/preview": "Imagen 4",
    "fal-ai/kling-video/v1.6/pro/image-to-video": "Kling 2.1 Pro",
    "fal-ai/wan-i2v": "WAN 2.1",
  };
  return map[model] || model;
}

// ── Wellbeing thresholds (weekly minutes) ──────────────────────────────────────

function getWellbeingTier(weeklyMinutes: number): { color: string; bg: string; border: string; message: string } {
  const hours = weeklyMinutes / 60;
  if (hours < 4) return {
    color: "#56d364", bg: "rgba(86,211,100,0.08)", border: "#56d364",
    message: "You're keeping a healthy balance.",
  };
  if (hours < 7) return {
    color: "#d4a837", bg: "rgba(212,168,55,0.08)", border: "#d4a837",
    message: "You're spending a fair amount of time here — make sure you're getting outside too.",
  };
  if (hours < 10) return {
    color: "#f0883e", bg: "rgba(240,136,62,0.08)", border: "#f0883e",
    message: "You've hit the recommended weekly limit. Science suggests a break does wonders for creativity and health.",
  };
  return {
    color: "#f85149", bg: "rgba(248,81,73,0.08)", border: "#f85149",
    message: "You've been here a lot this week. We genuinely care about your wellbeing more than your engagement — please take a real break.",
  };
}

function barColor(minutes: number): string {
  const h = minutes / 60;
  if (h < 1) return "#56d364";
  if (h < 2) return "#d4a837";
  if (h < 3) return "#f0883e";
  return "#f85149";
}

// ── Component ──────────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const [stats, setStats] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { dailyMinutes, weeklyTotal, monthlyTotal, playtimeLog, resetUsageData } = useSession();

  useEffect(() => {
    fetch("/api/library/stats")
      .then(r => r.json())
      .then(data => {
        if (data.error) throw new Error(data.error);
        setStats(data);
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  // Build 14-day playtime array
  const last14Days: { date: string; label: string; minutes: number }[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    last14Days.push({
      date: key,
      label: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      minutes: playtimeLog[key] || 0,
    });
  }
  const maxPlaytime = Math.max(1, ...last14Days.map(d => d.minutes));

  const tier = getWellbeingTier(weeklyTotal);

  // Daily cost chart
  const dailyCosts = stats?.daily || [];
  const maxDailyCost = Math.max(0.01, ...dailyCosts.map(d => d.total_cost));

  // Fill 30-day grid for cost chart
  const last30Days: { date: string; label: string; cost: number; count: number }[] = [];
  const costMap = new Map(dailyCosts.map(d => [d.date, d]));
  for (let i = 29; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const entry = costMap.get(key);
    last30Days.push({
      date: key,
      label: shortDate(key),
      cost: entry?.total_cost || 0,
      count: entry?.count || 0,
    });
  }
  const maxCost30 = Math.max(0.01, ...last30Days.map(d => d.cost));

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div className="dash-page">
        <h1 className="dash-title">Dashboard</h1>

        {/* ═══════════════════════════ SECTION A: COST TRACKING ═══════════════════════════ */}
        <h2 className="dash-section-header">Cost Tracking</h2>

        {loading && <p className="dash-loading">Loading stats...</p>}
        {error && <p className="dash-error">Error: {error}</p>}

        {!loading && !error && stats && (
          <>
            {stats.summary.total_generations === 0 ? (
              <div className="dash-empty">
                <p>No generation data yet.</p>
                <p className="dash-empty-sub">Generate some images in the Playground and save them to your library to see cost tracking here.</p>
              </div>
            ) : (
              <>
                {/* Summary cards */}
                <div className="dash-cards">
                  <div className="dash-card">
                    <div className="dash-card-label">Total Spend</div>
                    <div className="dash-card-value cost">{formatCost(stats.summary.total_cost)}</div>
                  </div>
                  <div className="dash-card">
                    <div className="dash-card-label">Generations</div>
                    <div className="dash-card-value">{stats.summary.total_generations}</div>
                  </div>
                  <div className="dash-card">
                    <div className="dash-card-label">Images</div>
                    <div className="dash-card-value">{stats.summary.image_count}</div>
                  </div>
                  <div className="dash-card">
                    <div className="dash-card-label">Videos</div>
                    <div className="dash-card-value">{stats.summary.video_count}</div>
                  </div>
                </div>

                {/* Spend by Model */}
                {stats.byModel.length > 0 && (
                  <div className="dash-table-wrap">
                    <h3 className="dash-h3">Spend by Model</h3>
                    <table className="dash-table">
                      <thead>
                        <tr>
                          <th>Model</th>
                          <th>Type</th>
                          <th>Count</th>
                          <th>Cost</th>
                        </tr>
                      </thead>
                      <tbody>
                        {stats.byModel.map((row, i) => (
                          <tr key={i}>
                            <td>{modelDisplayName(row.model)}</td>
                            <td className="dash-type-badge">{row.type}</td>
                            <td className="dash-num">{row.count}</td>
                            <td className="dash-num cost">{formatCost(row.total_cost)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Daily Spend Chart */}
                <div className="dash-chart-section">
                  <h3 className="dash-h3">Daily Spend (Last 30 Days)</h3>
                  <div className="dash-chart">
                    {last30Days.map((d, i) => (
                      <div key={i} className="dash-bar-col" title={`${d.label}: ${formatCost(d.cost)} (${d.count} gen${d.count !== 1 ? "s" : ""})`}>
                        <div
                          className="dash-bar cost-bar"
                          style={{ height: `${d.cost > 0 ? Math.max(4, (d.cost / maxCost30) * 100) : 0}%` }}
                        />
                        {i % 5 === 0 && <span className="dash-bar-label">{d.label}</span>}
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </>
        )}

        {/* ═══════════════════════════ SECTION B: WELLBEING ═══════════════════════════ */}
        <h2 className="dash-section-header" style={{ marginTop: 48 }}>Wellbeing</h2>

        <p className="dash-privacy">
          Your usage data never leaves your device. We track this for you, not for us.
        </p>

        {/* 14-day playtime chart */}
        <div className="dash-chart-section">
          <h3 className="dash-h3">Playtime (Last 14 Days)</h3>
          <div className="dash-chart">
            {last14Days.map((d, i) => (
              <div key={i} className="dash-bar-col playtime-col" title={`${d.label}: ${formatMinutes(d.minutes)}`}>
                <div
                  className="dash-bar"
                  style={{
                    height: `${d.minutes > 0 ? Math.max(4, (d.minutes / maxPlaytime) * 100) : 0}%`,
                    background: barColor(d.minutes),
                  }}
                />
                <span className="dash-bar-label">{d.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Weekly / Monthly cards */}
        <div className="dash-cards" style={{ maxWidth: 480 }}>
          <div className="dash-card" style={{ borderColor: tier.border, background: tier.bg }}>
            <div className="dash-card-label">This Week</div>
            <div className="dash-card-value" style={{ color: tier.color }}>{formatMinutes(weeklyTotal)}</div>
          </div>
          <div className="dash-card">
            <div className="dash-card-label">This Month</div>
            <div className="dash-card-value">{formatMinutes(monthlyTotal)}</div>
          </div>
          <div className="dash-card">
            <div className="dash-card-label">Today</div>
            <div className="dash-card-value">{formatMinutes(dailyMinutes)}</div>
          </div>
        </div>

        {/* Threshold message */}
        <div className="dash-threshold" style={{ borderLeftColor: tier.border, background: tier.bg }}>
          <p style={{ color: tier.color, margin: 0 }}>{tier.message}</p>
        </div>

        {/* Reset button */}
        <button
          className="dash-reset-btn"
          onClick={() => {
            if (confirm("This will permanently clear all your playtime data. Are you sure?")) {
              resetUsageData();
            }
          }}
        >
          Reset my usage data
        </button>

        {/* ═══════════════════════════ SECTION C: CARBON ═══════════════════════════ */}
        <h2 className="dash-section-header" style={{ marginTop: 48 }}>Carbon Footprint</h2>

        <p className="dash-privacy">
          Estimated CO2 from your AI generations. Data stored locally — never sent to our servers.
        </p>

        <div className="dash-carbon-wrap">
          <CarbonDashboard accentColor="#4ade80" />
        </div>
      </div>
    </>
  );
}

// ── Styles ─────────────────────────────────────────────────────────────────────

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;700&family=Crimson+Text:ital,wght@0,400;0,600;1,400&family=IBM+Plex+Mono:wght@400;500&display=swap');

.dash-page {
  max-width: 900px;
  margin: 0 auto;
  padding: 32px 24px 80px;
}

.dash-title {
  font-family: 'Cinzel', serif;
  font-size: 28px;
  color: #e6edf3;
  margin: 0 0 8px;
}

.dash-section-header {
  font-family: 'Cinzel', serif;
  font-size: 18px;
  color: #d4a837;
  margin: 32px 0 16px;
  padding-bottom: 8px;
  border-bottom: 1px solid #1c2333;
}

.dash-loading {
  color: #8b949e;
  font-family: 'Crimson Text', serif;
}

.dash-error {
  color: #f85149;
  font-family: 'IBM Plex Mono', monospace;
  font-size: 13px;
}

.dash-empty {
  background: #161b22;
  border: 1px solid #1c2333;
  border-radius: 8px;
  padding: 32px;
  text-align: center;
  color: #8b949e;
  font-family: 'Crimson Text', serif;
  font-size: 16px;
}
.dash-empty-sub {
  font-size: 14px;
  margin-top: 8px;
  color: #6e7681;
}

/* ── Cards ── */
.dash-cards {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 24px;
}
.dash-card {
  flex: 1;
  min-width: 120px;
  background: #161b22;
  border: 1px solid #1c2333;
  border-radius: 8px;
  padding: 16px;
}
.dash-card-label {
  font-family: 'Crimson Text', serif;
  font-size: 13px;
  color: #8b949e;
  margin-bottom: 4px;
}
.dash-card-value {
  font-family: 'IBM Plex Mono', monospace;
  font-size: 24px;
  font-weight: 500;
  color: #e6edf3;
}
.dash-card-value.cost {
  color: #56d364;
}

/* ── Table ── */
.dash-table-wrap {
  margin-bottom: 24px;
}
.dash-h3 {
  font-family: 'Cinzel', serif;
  font-size: 14px;
  color: #8b949e;
  margin: 0 0 10px;
  font-weight: 400;
}
.dash-table {
  width: 100%;
  border-collapse: collapse;
  font-family: 'IBM Plex Mono', monospace;
  font-size: 13px;
}
.dash-table th {
  text-align: left;
  color: #8b949e;
  font-weight: 400;
  padding: 6px 12px;
  border-bottom: 1px solid #1c2333;
  font-size: 12px;
}
.dash-table td {
  padding: 8px 12px;
  border-bottom: 1px solid #0d1117;
  color: #e6edf3;
}
.dash-table tr:hover td {
  background: rgba(86,211,100,0.04);
}
.dash-type-badge {
  color: #8b949e;
}
.dash-num {
  text-align: right;
}
.dash-num.cost {
  color: #56d364;
}

/* ── Bar Charts ── */
.dash-chart-section {
  margin-bottom: 28px;
}
.dash-chart {
  display: flex;
  align-items: flex-end;
  gap: 3px;
  height: 140px;
  background: #161b22;
  border: 1px solid #1c2333;
  border-radius: 8px;
  padding: 16px 12px 28px;
  position: relative;
}
.dash-bar-col {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  height: 100%;
  position: relative;
}
.dash-bar {
  width: 100%;
  border-radius: 2px 2px 0 0;
  min-width: 4px;
  transition: height 0.3s ease;
}
.cost-bar {
  background: #56d364;
}
.dash-bar-label {
  position: absolute;
  bottom: -22px;
  font-family: 'IBM Plex Mono', monospace;
  font-size: 9px;
  color: #6e7681;
  white-space: nowrap;
}
.playtime-col .dash-bar-label {
  font-size: 9px;
}

/* ── Wellbeing ── */
.dash-privacy {
  font-family: 'Crimson Text', serif;
  font-size: 14px;
  color: #6e7681;
  font-style: italic;
  margin-bottom: 20px;
}

.dash-threshold {
  border-left: 3px solid #56d364;
  background: rgba(86,211,100,0.06);
  border-radius: 0 8px 8px 0;
  padding: 14px 18px;
  margin: 20px 0;
  font-family: 'Crimson Text', serif;
  font-size: 15px;
}

.dash-reset-btn {
  background: none;
  border: 1px solid #30363d;
  color: #8b949e;
  padding: 8px 16px;
  border-radius: 6px;
  cursor: pointer;
  font-family: 'IBM Plex Mono', monospace;
  font-size: 12px;
  margin-top: 8px;
  transition: all 0.2s;
}
.dash-reset-btn:hover {
  border-color: #f85149;
  color: #f85149;
}

/* ── Carbon ── */
.dash-carbon-wrap {
  background: #161b22;
  border: 1px solid #1c2333;
  border-radius: 10px;
  padding: 20px;
}
`;
