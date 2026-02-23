export default function Home() {
  return (
    <main style={{ minHeight: "calc(100vh - 50px)", display: "grid", placeItems: "center" }}>
      <div
        style={{
          width: "min(900px, 92vw)",
          padding: 32,
          border: "1px solid #1c2333",
          borderRadius: 16,
          background: "rgba(20,26,34,.65)",
        }}
      >
        <h1
          style={{
            marginTop: 0,
            fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif",
            color: "#d4a837",
          }}
        >
          RPG Auto&#x2011;DM
        </h1>
        <p style={{ opacity: 0.9, lineHeight: 1.6 }}>
          An AI Dungeon Master for AD&amp;D 2nd Edition (and beyond). Upload your
          rulebooks and adventure modules as PDFs &mdash; the AI handles the rest.
          Semantic search retrieves relevant rules on every turn. Claude narrates
          your adventure with full THAC0 combat, spell tracking, and dungeon
          exploration with fog&#x2011;of&#x2011;war automapping.
        </p>

        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 24 }}>
          <a
            href="/play"
            style={{
              display: "inline-block",
              padding: "12px 24px",
              borderRadius: 10,
              background: "#d4a837",
              color: "#0d1117",
              textDecoration: "none",
              fontWeight: 700,
              fontSize: 15,
              fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif",
              letterSpacing: "0.02em",
            }}
          >
            Play
          </a>
          <a
            href="/ingest"
            style={{
              display: "inline-block",
              padding: "10px 18px",
              borderRadius: 10,
              background: "#2f81f7",
              color: "#fff",
              textDecoration: "none",
              fontWeight: 600,
              fontSize: 14,
            }}
          >
            Upload &amp; Ingest PDFs
          </a>
          <a
            href="/docs"
            style={{
              display: "inline-block",
              padding: "10px 18px",
              borderRadius: 10,
              border: "1px solid #334",
              background: "transparent",
              color: "#e6edf3",
              textDecoration: "none",
              fontWeight: 600,
              fontSize: 14,
            }}
          >
            Browse Documents
          </a>
        </div>

        <div style={{ marginTop: 28, fontSize: 13, opacity: 0.45, lineHeight: 1.6 }}>
          <strong>Setup:</strong> Run the Supabase migrations &rarr; Ingest PHB, DMG, MM,
          and your adventure module &rarr; Run the seed script &rarr; Hit Play.
        </div>
      </div>
    </main>
  );
}
