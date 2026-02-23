"use client";

import React, { useState, useEffect, useRef } from "react";

type JobStatus = {
  id: string;
  doc_id: string;
  status: "queued" | "processing" | "done" | "failed";
  detail: Record<string, unknown>;
  error: string | null;
  started_at: string | null;
  finished_at: string | null;
};

export default function IngestPage() {
  const [file, setFile] = useState<File | null>(null);
  const [jobId, setJobId] = useState<string | null>(null);
  const [status, setStatus] = useState<JobStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorDetail, setErrorDetail] = useState<string | null>(null);
  const [detectedType, setDetectedType] = useState<string | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Auto-poll while job is running
  useEffect(() => {
    if (!jobId) return;

    const poll = async () => {
      try {
        const res = await fetch(`/api/jobs?jobId=${encodeURIComponent(jobId)}`);
        if (res.ok) {
          const data: JobStatus = await res.json();
          setStatus(data);
          if (data.status === "done" || data.status === "failed") {
            if (pollRef.current) clearInterval(pollRef.current);
          }
        }
      } catch {
        // Silently retry
      }
    };

    poll();
    pollRef.current = setInterval(poll, 2000);
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [jobId]);

  async function submit() {
    if (!file) return;
    setBusy(true);
    setStatus(null);
    setJobId(null);
    setError(null);
    setErrorDetail(null);
    setDetectedType(null);

    try {
      const form = new FormData();
      form.append("file", file);

      const res = await fetch("/api/ingest", { method: "POST", body: form });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Upload failed");
        setErrorDetail(data.detail || data.hint || null);
        setBusy(false);
        return;
      }

      setJobId(data.jobId);
      setDetectedType(data.docType);
    } catch (e: any) {
      setError(e.message || "Network error");
    }
    setBusy(false);
  }

  const statusColor = (s?: string) => {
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
      case "adventure": return "🗺️ Adventure Module";
      case "setting": return "🌍 Campaign Setting";
      default: return "📄 Document";
    }
  };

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
        <h1 style={{ marginTop: 0 }}>PDF Ingestion</h1>
        <p style={{ opacity: 0.9, lineHeight: 1.5 }}>
          Upload a PDF (&lt;100 MB). The type (rulebook, adventure module, etc.)
          is detected automatically from the filename. Text is extracted,
          chunked, embedded, and stored for the AI DM to search.
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 16 }}>
          <input
            type="file"
            accept="application/pdf"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            style={{ fontSize: 14 }}
          />

          {file && (
            <div
              style={{
                fontSize: 13,
                opacity: 0.65,
                padding: "6px 0",
              }}
            >
              {file.name} ({(file.size / (1024 * 1024)).toFixed(1)} MB)
            </div>
          )}
        </div>

        <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
          <button
            disabled={!file || busy}
            onClick={submit}
            style={{
              padding: "10px 18px",
              borderRadius: 10,
              border: "none",
              background: !file || busy ? "#1c2333" : "#2f81f7",
              color: "#fff",
              fontWeight: 700,
              cursor: !file || busy ? "not-allowed" : "pointer",
              fontSize: 14,
            }}
          >
            {busy ? "Uploading…" : "Upload & Ingest"}
          </button>
        </div>

        {error && (
          <div
            style={{
              marginTop: 16,
              padding: 12,
              background: "rgba(248,81,73,.15)",
              border: "1px solid #f85149",
              borderRadius: 8,
              fontSize: 14,
            }}
          >
            <div>{error}</div>
            {errorDetail && (
              <div style={{ marginTop: 6, fontSize: 12, opacity: 0.8 }}>
                {errorDetail}
              </div>
            )}
          </div>
        )}

        {jobId && (
          <div style={{ marginTop: 20 }}>
            <div style={{ fontSize: 13, opacity: 0.7, marginBottom: 4 }}>
              Job ID: {jobId}
              {detectedType && (
                <span style={{ marginLeft: 12 }}>
                  Detected: {typeLabel(detectedType)}
                </span>
              )}
            </div>

            {status && (
              <div
                style={{
                  padding: 16,
                  background: "#0d1117",
                  borderRadius: 12,
                  border: "1px solid #1c2333",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                  <span
                    style={{
                      display: "inline-block",
                      width: 10,
                      height: 10,
                      borderRadius: "50%",
                      background: statusColor(status.status),
                    }}
                  />
                  <span style={{ fontWeight: 600, fontSize: 15 }}>
                    {status.status.toUpperCase()}
                  </span>
                  {status.status === "processing" && (
                    <span style={{ fontSize: 13, opacity: 0.6 }}>(auto-polling every 2s)</span>
                  )}
                </div>

                {status.detail && (
                  <div style={{ fontSize: 14, opacity: 0.85 }}>
                    {typeof status.detail === "object" &&
                      Object.entries(status.detail).map(([k, v]) => (
                        <div key={k}>
                          <span style={{ opacity: 0.6 }}>{k}:</span> {String(v)}
                        </div>
                      ))}
                  </div>
                )}

                {status.error && (
                  <div
                    style={{
                      marginTop: 8,
                      padding: 8,
                      background: "rgba(248,81,73,.1)",
                      borderRadius: 6,
                      fontSize: 13,
                      color: "#f85149",
                    }}
                  >
                    {status.error}
                  </div>
                )}

                {status.status === "done" && (
                  <div style={{ marginTop: 8, fontSize: 13, color: "#3fb950" }}>
                    ✓ Ingestion complete.{" "}
                    <a href="/docs" style={{ color: "#58a6ff" }}>
                      View documents →
                    </a>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
