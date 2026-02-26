"use client";

import { useState, useRef, useCallback } from "react";

interface FaceDescribeProps {
  onDescription: (description: string) => void;
  onClear: () => void;
  accentColor?: string;
}

export default function FaceDescribe({
  onDescription,
  onClear,
  accentColor = "#c9a84c",
}: FaceDescribeProps) {
  const [phase, setPhase] = useState<
    "idle" | "preview" | "analyzing" | "editing" | "error"
  >("idle");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [description, setDescription] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ── Load image client-side only ─────────────────────────────────
  const handleFileSelect = useCallback(
    async (file: File) => {
      if (!file.type.startsWith("image/")) {
        setErrorMsg("Please upload an image file.");
        setPhase("error");
        return;
      }

      const objectUrl = URL.createObjectURL(file);
      setPreviewUrl(objectUrl);
      setPhase("preview");
    },
    []
  );

  // ── Send to API — image leaves browser only for this call ────────
  const handleAnalyze = useCallback(async () => {
    if (!previewUrl) return;
    setPhase("analyzing");

    try {
      const response = await fetch(previewUrl);
      const blob = await response.blob();
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = reader.result as string;
          resolve(result.split(",")[1]);
        };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });

      const res = await fetch("/api/face-describe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageData: base64,
          mediaType: blob.type,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.error === "refused_minor") {
          setErrorMsg("This feature is only available for adults (18+).");
        } else if (data.error === "no_face") {
          setErrorMsg("No face detected. Please upload a clear photo of a face.");
        } else {
          setErrorMsg(data.message || "Analysis failed. Please try again.");
        }
        setPhase("error");
        URL.revokeObjectURL(previewUrl);
        setPreviewUrl(null);
        return;
      }

      // SUCCESS — discard image, keep only text
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);

      setDescription(data.description);
      setPhase("editing");

    } catch (err) {
      setErrorMsg("Network error. Please try again.");
      setPhase("error");
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        setPreviewUrl(null);
      }
    }
  }, [previewUrl]);

  // ── Apply description to prompt ──────────────────────────────────
  const handleApply = useCallback(() => {
    if (description.trim()) {
      onDescription(description.trim());
    }
  }, [description, onDescription]);

  // ── Clear everything ─────────────────────────────────────────────
  const handleClear = useCallback(() => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setDescription("");
    setPhase("idle");
    setErrorMsg("");
    onClear();
  }, [previewUrl, onClear]);

  // ── Drag and drop ────────────────────────────────────────────────
  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const file = e.dataTransfer.files[0];
      if (file) handleFileSelect(file);
    },
    [handleFileSelect]
  );

  const accent = accentColor;
  const accentDim = `${accentColor}26`;

  return (
    <div style={{ fontFamily: "'IBM Plex Mono', monospace" }}>

      {/* ── IDLE: drop zone ───────────────────────────────────────── */}
      {phase === "idle" && (
        <div
          onDrop={handleDrop}
          onDragOver={e => e.preventDefault()}
          onClick={() => fileInputRef.current?.click()}
          style={{
            border: `1px dashed ${accent}80`,
            borderRadius: "8px",
            padding: "20px",
            textAlign: "center",
            cursor: "pointer",
            background: accentDim,
            transition: "all 0.15s",
          }}
        >
          <div style={{ fontSize: "28px", marginBottom: "6px" }}>🎭</div>
          <div style={{ fontSize: "11px", color: "#888", lineHeight: 1.5 }}>
            Upload a photo to generate a facial description<br />
            <span style={{ fontSize: "10px", color: "#555" }}>
              Photo is never stored — only the text description is kept
            </span>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            style={{ display: "none" }}
            onChange={e => {
              const file = e.target.files?.[0];
              if (file) handleFileSelect(file);
            }}
          />
        </div>
      )}

      {/* ── PREVIEW: confirm before analyzing ─────────────────────── */}
      {phase === "preview" && previewUrl && (
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <div style={{
            display: "flex", alignItems: "center", gap: "10px",
            padding: "8px", background: "#1a1a1f", borderRadius: "6px",
            border: "1px solid #333",
          }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewUrl}
              alt="Preview"
              style={{
                width: "56px", height: "56px",
                objectFit: "cover", borderRadius: "4px",
                border: `1px solid ${accent}40`,
              }}
            />
            <div style={{ flex: 1, fontSize: "10px", color: "#666", lineHeight: 1.5 }}>
              Photo loaded locally.<br />
              Click Analyze to generate a text description.<br />
              <span style={{ color: "#444" }}>The photo will be discarded after analysis.</span>
            </div>
          </div>
          <div style={{ display: "flex", gap: "6px" }}>
            <button
              onClick={handleAnalyze}
              style={{
                flex: 1, padding: "7px",
                background: accent, color: "#0d0d0f",
                border: "none", borderRadius: "5px",
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: "11px", fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Analyze Face
            </button>
            <button
              onClick={handleClear}
              style={{
                padding: "7px 10px",
                background: "transparent",
                color: "#666",
                border: "1px solid #333",
                borderRadius: "5px",
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: "11px", cursor: "pointer",
              }}
            >
              X
            </button>
          </div>
        </div>
      )}

      {/* ── ANALYZING ─────────────────────────────────────────────── */}
      {phase === "analyzing" && (
        <div style={{
          padding: "16px", textAlign: "center",
          border: "1px solid #333", borderRadius: "8px",
          background: "#0f0f12",
        }}>
          <div style={{
            fontSize: "11px", color: accent,
            fontFamily: "'IBM Plex Mono', monospace",
            animation: "pulse 1.5s ease-in-out infinite",
          }}>
            Generating facial description...
          </div>
          <div style={{ fontSize: "10px", color: "#444", marginTop: "6px" }}>
            Photo will be discarded when complete
          </div>
        </div>
      )}

      {/* ── EDITING: show description, let user edit ───────────────── */}
      {phase === "editing" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <div style={{
            fontSize: "10px", color: accent,
            fontFamily: "'IBM Plex Mono', monospace",
            display: "flex", alignItems: "center", gap: "6px",
          }}>
            Face described — photo discarded
            <span style={{ color: "#444", fontSize: "9px" }}>
              (edit as needed)
            </span>
          </div>
          <textarea
            value={description}
            onChange={e => setDescription(e.target.value)}
            rows={5}
            style={{
              width: "100%", boxSizing: "border-box",
              background: "#0f0f12",
              border: `1px solid ${accent}40`,
              borderRadius: "6px",
              color: "#ccc",
              fontFamily: "'Crimson Text', serif",
              fontSize: "13px",
              lineHeight: 1.6,
              padding: "8px 10px",
              resize: "vertical",
            }}
          />
          <div style={{ fontSize: "9px", color: "#444", lineHeight: 1.5 }}>
            Tip: You can customize — change eye color to violet, add pointed ears,
            adjust for your character concept.
          </div>
          <div style={{ display: "flex", gap: "6px" }}>
            <button
              onClick={handleApply}
              style={{
                flex: 1, padding: "7px",
                background: accent, color: "#0d0d0f",
                border: "none", borderRadius: "5px",
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: "11px", fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Apply to Portrait
            </button>
            <button
              onClick={handleClear}
              style={{
                padding: "7px 10px",
                background: "transparent", color: "#666",
                border: "1px solid #333", borderRadius: "5px",
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: "11px", cursor: "pointer",
              }}
            >
              Clear
            </button>
          </div>
        </div>
      )}

      {/* ── ERROR ─────────────────────────────────────────────────── */}
      {phase === "error" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <div style={{
            padding: "10px", background: "rgba(220,50,50,0.1)",
            border: "1px solid rgba(220,50,50,0.3)", borderRadius: "6px",
            fontSize: "11px", color: "#f87171", lineHeight: 1.5,
          }}>
            {errorMsg}
          </div>
          <button
            onClick={handleClear}
            style={{
              padding: "7px",
              background: "transparent", color: "#666",
              border: "1px solid #333", borderRadius: "5px",
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: "11px", cursor: "pointer",
            }}
          >
            Try Again
          </button>
        </div>
      )}
    </div>
  );
}
