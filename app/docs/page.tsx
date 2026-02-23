"use client";

import React, { useState, useEffect } from "react";

type Doc = {
  id: string;
  title: string;
  doc_type: string;
  page_count: number | null;
  chunk_count: number;
  ingest_status: string;
  ingest_error: string | null;
  created_at: string;
};

export default function DocsPage() {
  const [docs, setDocs] = useState<Doc[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);

  function loadDocs() {
    fetch("/api/documents")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setDocs(data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }

  useEffect(() => { loadDocs(); }, []);

  async function handleDelete(doc: Doc) {
    if (!confirm(`Delete "${doc.title}" and all its chunks? This cannot be undone.`)) {
      return;
    }

    setDeleting(doc.id);
    try {
      const res = await fetch(`/api/documents?docId=${encodeURIComponent(doc.id)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setDocs((prev) => prev.filter((d) => d.id !== doc.id));
      } else {
        const data = await res.json();
        alert(data.error || "Delete failed");
      }
    } catch {
      alert("Network error");
    }
    setDeleting(null);
  }

  const statusColor = (s: string) => {
    switch (s) {
      case "done": return "#3fb950";
      case "failed": return "#f85149";
      case "processing": return "#d29922";
      default: return "#8b949e";
    }
  };

  const typeLabel = (t: string) => {
    switch (t) {
      case "rulebook": return "📖 Rulebook";
      case "adventure": return "🗺️ Adventure";
      case "setting": return "🌍 Setting";
      default: return "📄 Document";
    }
  };

  return (
    <main style={{ minHeight: "calc(100vh - 50px)", padding: 24 }}>
      <div style={{ maxWidth: 960, margin: "0 auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
          <h1 style={{ margin: 0 }}>Ingested Documents</h1>
          <a
            href="/ingest"
            style={{
              padding: "8px 16px",
              borderRadius: 8,
              background: "#2f81f7",
              color: "#fff",
              textDecoration: "none",
              fontWeight: 600,
              fontSize: 13,
            }}
          >
            + Upload PDF
          </a>
        </div>

        {loading && <p style={{ opacity: 0.6, marginTop: 20 }}>Loading…</p>}

        {!loading && docs.length === 0 && (
          <p style={{ opacity: 0.7, marginTop: 20 }}>
            No documents yet.{" "}
            <a href="/ingest" style={{ color: "#58a6ff" }}>
              Upload a PDF →
            </a>
          </p>
        )}

        {docs.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 20 }}>
            {docs.map((doc) => (
              <div
                key={doc.id}
                style={{
                  padding: 16,
                  background: "#0d1117",
                  border: "1px solid #1c2333",
                  borderRadius: 12,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: 8,
                  }}
                >
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 15 }}>{doc.title}</div>
                    <div style={{ fontSize: 13, opacity: 0.6, marginTop: 2 }}>
                      {typeLabel(doc.doc_type)} · uploaded{" "}
                      {new Date(doc.created_at).toLocaleDateString()}
                    </div>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <span
                        style={{
                          display: "inline-block",
                          width: 8,
                          height: 8,
                          borderRadius: "50%",
                          background: statusColor(doc.ingest_status),
                        }}
                      />
                      <span style={{ fontSize: 13, opacity: 0.8 }}>
                        {doc.ingest_status}
                      </span>
                    </div>

                    <button
                      onClick={() => handleDelete(doc)}
                      disabled={deleting === doc.id}
                      title="Delete document"
                      style={{
                        background: "none",
                        border: "1px solid #2a2a2a",
                        borderRadius: 6,
                        color: deleting === doc.id ? "#4a4a4a" : "#8b949e",
                        padding: "4px 8px",
                        cursor: deleting === doc.id ? "not-allowed" : "pointer",
                        fontSize: 12,
                        transition: "color 0.15s, border-color 0.15s",
                      }}
                      onMouseEnter={(e) => {
                        if (deleting !== doc.id) {
                          e.currentTarget.style.color = "#f85149";
                          e.currentTarget.style.borderColor = "#f85149";
                        }
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.color = "#8b949e";
                        e.currentTarget.style.borderColor = "#2a2a2a";
                      }}
                    >
                      {deleting === doc.id ? "…" : "✕"}
                    </button>
                  </div>
                </div>

                {doc.ingest_status === "done" && (
                  <div
                    style={{
                      display: "flex",
                      gap: 20,
                      marginTop: 10,
                      fontSize: 13,
                      opacity: 0.75,
                    }}
                  >
                    <span>{doc.page_count ?? "?"} pages</span>
                    <span>{doc.chunk_count} chunks</span>
                  </div>
                )}

                {doc.ingest_error && (
                  <div
                    style={{
                      marginTop: 8,
                      fontSize: 13,
                      color: "#f85149",
                    }}
                  >
                    Error: {doc.ingest_error}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
