"use client";

import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from "react";

// ── Types ──────────────────────────────────────────────────────────────────────

type PlaytimeLog = Record<string, number>; // { "2026-02-25": 42, ... } minutes per day

type SessionContextValue = {
  dailyMinutes: number;
  weeklyTotal: number;
  monthlyTotal: number;
  sessionMinutes: number;
  playtimeLog: PlaytimeLog;
  resetUsageData: () => void;
};

const SessionContext = createContext<SessionContextValue>({
  dailyMinutes: 0,
  weeklyTotal: 0,
  monthlyTotal: 0,
  sessionMinutes: 0,
  playtimeLog: {},
  resetUsageData: () => {},
});

export function useSession() {
  return useContext(SessionContext);
}

// ── Helpers ────────────────────────────────────────────────────────────────────

const STORAGE_KEY = "forge_playtime_daily";
const NUDGE_60_KEY = "forge_nudge_60_shown";
const NUDGE_90_KEY = "forge_nudge_90_shown";

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function loadLog(): PlaytimeLog {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveLog(log: PlaytimeLog) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(log));
}

function sumDays(log: PlaytimeLog, days: number): number {
  const now = new Date();
  let total = 0;
  for (let i = 0; i < days; i++) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    total += log[key] || 0;
  }
  return total;
}

// ── Provider ───────────────────────────────────────────────────────────────────

export default function SessionProvider({ children }: { children: React.ReactNode }) {
  const [playtimeLog, setPlaytimeLog] = useState<PlaytimeLog>({});
  const [sessionMinutes, setSessionMinutes] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const nudge60Fired = useRef(false);
  const nudge90Fired = useRef(false);

  // Load log on mount, clear per-session nudge flags
  useEffect(() => {
    setPlaytimeLog(loadLog());
    localStorage.removeItem(NUDGE_60_KEY);
    localStorage.removeItem(NUDGE_90_KEY);
  }, []);

  // Tick every 60s — increment today's playtime
  useEffect(() => {
    const interval = setInterval(() => {
      setSessionMinutes(prev => prev + 1);
      setPlaytimeLog(prev => {
        const key = todayKey();
        const updated = { ...prev, [key]: (prev[key] || 0) + 1 };
        saveLog(updated);
        return updated;
      });
    }, 60_000);
    return () => clearInterval(interval);
  }, []);

  // Check nudge thresholds when sessionMinutes changes
  useEffect(() => {
    if (sessionMinutes >= 60 && !nudge60Fired.current) {
      nudge60Fired.current = true;
      setToast("You've been forging for an hour — stretch your legs when you get a chance.");
      setTimeout(() => setToast(prev =>
        prev === "You've been forging for an hour — stretch your legs when you get a chance." ? null : prev
      ), 12_000);
    }
    if (sessionMinutes >= 90 && !nudge90Fired.current) {
      nudge90Fired.current = true;
      setToast("90 minutes in — your eyes and back will thank you for a break.");
      setTimeout(() => setToast(prev =>
        prev === "90 minutes in — your eyes and back will thank you for a break." ? null : prev
      ), 12_000);
    }
  }, [sessionMinutes]);

  const dailyMinutes = playtimeLog[todayKey()] || 0;
  const weeklyTotal = sumDays(playtimeLog, 7);
  const monthlyTotal = sumDays(playtimeLog, 30);

  const resetUsageData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setPlaytimeLog({});
    setSessionMinutes(0);
  }, []);

  return (
    <SessionContext.Provider value={{ dailyMinutes, weeklyTotal, monthlyTotal, sessionMinutes, playtimeLog, resetUsageData }}>
      {children}
      {toast && (
        <div style={{
          position: "fixed",
          bottom: 24,
          right: 24,
          zIndex: 9999,
          background: "#1c2333",
          border: "1px solid #2d3748",
          borderLeft: "3px solid #d4a837",
          borderRadius: 8,
          padding: "14px 20px",
          maxWidth: 360,
          color: "#e6edf3",
          fontSize: 14,
          fontFamily: "'Crimson Text', Georgia, serif",
          boxShadow: "0 8px 24px rgba(0,0,0,0.5)",
          display: "flex",
          alignItems: "flex-start",
          gap: 12,
        }}>
          <span style={{ flex: 1 }}>{toast}</span>
          <button
            onClick={() => setToast(null)}
            style={{
              background: "none",
              border: "none",
              color: "#8b949e",
              cursor: "pointer",
              fontSize: 16,
              padding: 0,
              lineHeight: 1,
            }}
          >
            ✕
          </button>
        </div>
      )}
    </SessionContext.Provider>
  );
}
