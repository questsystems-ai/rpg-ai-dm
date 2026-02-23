import React from "react";

export const metadata = {
  title: "RPG Auto-DM",
  description: "AD&D 2e Auto-DM — PDF ingestion, character creation, and AI dungeon mastering",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          fontFamily:
            "ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif",
          background: "#0b0f14",
          color: "#e6edf3",
        }}
      >
        <nav
          style={{
            display: "flex",
            gap: 16,
            padding: "12px 24px",
            borderBottom: "1px solid #1c2333",
            fontSize: 14,
          }}
        >
          <a href="/" style={{ color: "#e6edf3", textDecoration: "none", fontWeight: 600 }}>
            RPG Auto‑DM
          </a>
          <a href="/ingest" style={{ color: "#8b949e", textDecoration: "none" }}>
            Ingest
          </a>
          <a href="/docs" style={{ color: "#8b949e", textDecoration: "none" }}>
            Documents
          </a>
          <a href="/characters" style={{ color: "#8b949e", textDecoration: "none" }}>
            Characters
          </a>
          <a href="/portraits" style={{ color: "#8b949e", textDecoration: "none" }}>
            Portraits
          </a>
          <a href="/equipment" style={{ color: "#8b949e", textDecoration: "none" }}>
            Armory
          </a>
          <a href="/playground" style={{ color: "#8b949e", textDecoration: "none" }}>
            Playground
          </a>
          <a href="/play" style={{ color: "#d4a837", textDecoration: "none", fontWeight: 600 }}>
            Play
          </a>
        </nav>
        {children}
      </body>
    </html>
  );
}
