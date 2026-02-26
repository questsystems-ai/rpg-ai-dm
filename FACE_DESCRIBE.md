# FaceDescribe — Photo-to-Text-to-Portrait Feature
> Paste as first message in Claude Code session.
> Execute tasks sequentially. Verify each before proceeding.

---

## Concept

A "police sketch" abstraction layer for face resemblance in generated portraits.

**The chain:**
```
User uploads photo (client only, FileReader API)
  → base64 sent to Claude Vision API (temp memory only)
  → Claude returns forensic text description of face
  → Image data discarded immediately
  → User sees and edits the text description
  → Description injected into portrait prompt
  → Model generates fantasy character with those features
  → Original photo: never stored, never logged, never leaves the describe step
```

**Why this works legally and ethically:**
- No image is ever stored — only a text description
- Output is artistic interpretation, not photographic reproduction
- Can't be used as a deepfake (text → image chain breaks photorealism)
- Celebrities are fair game (fan art of "a paladin with Idris Elba's features"
  is fundamentally different from deepfaking him)
- Child protection: description generation refuses if subject appears under 18

---

## Task 1 — Server Route: `POST /api/face-describe`

**Create `app/api/face-describe/route.ts`**

This route:
1. Accepts a base64 image string + mediaType
2. Calls Claude API (claude-sonnet-4-5 or better) with vision
3. Returns ONLY the text description
4. Logs nothing — no image, no description, no IP

```typescript
import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM_PROMPT = `You are a forensic sketch artist providing neutral physical descriptions for fantasy portrait generation. Your task is to describe only observable facial features.

RULES:
- Describe ONLY physical facial features — face shape, eye details, nose, lips, jaw, brow, skin tone, hair
- Be specific enough that an artist could recreate a likeness
- Do NOT identify or name the person
- Do NOT include age estimates, emotional state, or clothing
- If the subject appears to be under 18 years old, respond only with: REFUSED_MINOR
- If the image contains no face, respond only with: NO_FACE_DETECTED
- Output ONLY the description or a refusal code — no preamble, no explanation

FORMAT — write as a single flowing paragraph of physical descriptors, like a professional forensic description:
"[Face shape] face with [jaw details]. [Eye description including color, shape, spacing, brow weight]. [Nose description]. [Lip description]. [Skin tone]. [Hair color, texture, style]. [Any distinctive features such as dimples, freckles, scars, bone structure details]."`;

export async function POST(req: NextRequest) {
  try {
    const { imageData, mediaType } = await req.json();

    if (!imageData || !mediaType) {
      return NextResponse.json(
        { error: "imageData and mediaType required" },
        { status: 400 }
      );
    }

    // Validate mediaType is an image
    const validTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!validTypes.includes(mediaType)) {
      return NextResponse.json(
        { error: "Invalid image type" },
        { status: 400 }
      );
    }

    const response = await client.messages.create({
      model: "claude-sonnet-4-5",
      max_tokens: 400,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: {
                type: "base64",
                media_type: mediaType as "image/jpeg" | "image/png" | "image/webp" | "image/gif",
                data: imageData,
              },
            },
            {
              type: "text",
              text: "Describe this face for a fantasy portrait artist.",
            },
          ],
        },
      ],
    });

    const description = response.content[0].type === "text"
      ? response.content[0].text.trim()
      : "";

    // Handle refusal codes
    if (description === "REFUSED_MINOR") {
      return NextResponse.json(
        { error: "refused_minor", message: "This feature is only available for adults." },
        { status: 403 }
      );
    }

    if (description === "NO_FACE_DETECTED") {
      return NextResponse.json(
        { error: "no_face", message: "No face detected in the uploaded image." },
        { status: 422 }
      );
    }

    // Return only the text description — image data is gone
    return NextResponse.json({ description });

  } catch (err) {
    console.error("face-describe error:", err);
    return NextResponse.json(
      { error: "Description failed" },
      { status: 500 }
    );
  }
}
```

**Verify:** POST with a base64 test image returns a text description. POST with no image returns 400. Confirm no image data appears in server logs.

---

## Task 2 — Create `app/components/FaceDescribe.tsx`

This is a self-contained component. It handles the full client-side flow and
calls back with a text description string.

```typescript
"use client";

import { useState, useRef, useCallback } from "react";

interface FaceDescribeProps {
  onDescription: (description: string) => void;  // callback with final text
  onClear: () => void;
  accentColor?: string;  // defaults to gold, can pass rose for Realm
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

      // Show local preview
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
      // Read as base64
      const response = await fetch(previewUrl);
      const blob = await response.blob();
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = reader.result as string;
          // Strip data URL prefix — send only the base64 data
          resolve(result.split(",")[1]);
        };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });

      // Call server route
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
          setErrorMsg("⚠️ This feature is only available for adults (18+).");
        } else if (data.error === "no_face") {
          setErrorMsg("No face detected. Please upload a clear photo of a face.");
        } else {
          setErrorMsg(data.message || "Analysis failed. Please try again.");
        }
        setPhase("error");
        // Discard image data immediately on error
        URL.revokeObjectURL(previewUrl);
        setPreviewUrl(null);
        return;
      }

      // ── SUCCESS — discard image, keep only text ──────────────────
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);  // image gone from memory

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
  const accentDim = `${accentColor}26`;  // 15% opacity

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
              🔍 Analyze Face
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
              ✕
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
            ✦ Generating facial description...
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
            ✓ Face described — photo discarded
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
              ✦ Apply to Portrait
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
```

**Verify:** Component renders, file picker opens on click, drag-and-drop works, preview shows, analyze calls API, description appears in textarea, apply triggers callback.

---

## Task 3 — Integrate into `app/playground/page.tsx`

### 3a — Import component
```typescript
import FaceDescribe from "@/app/components/FaceDescribe";
```

### 3b — Add state
```typescript
const [faceDescription, setFaceDescription] = useState<string>("");
const [faceDescriptionActive, setFaceDescriptionActive] = useState(false);
```

### 3c — Find the existing Face Graft section

Look for the section in the sidebar that handles face photo upload
(likely labelled "Face Graft" or "Face Photo" — search for `face_image`
or `facePhoto` in the file).

**Replace** the existing raw file upload input with the `FaceDescribe` component:

```tsx
{/* Face Resemblance — replaces direct face upload */}
{(subjectType === "portrait" || subjectType === "character") && (
  <div className="pg-card">
    <div className="pg-section-label">
      🎭 Face Resemblance
      {faceDescriptionActive && (
        <span style={{
          marginLeft: "8px", fontSize: "9px",
          color: "var(--gold)", fontFamily: "'IBM Plex Mono', monospace",
        }}>
          ACTIVE
        </span>
      )}
    </div>
    <div className="pg-section-sublabel">
      Upload a photo — we generate a text description, discard the photo,
      then use the description to shape the portrait. Photo never stored.
    </div>
    <FaceDescribe
      onDescription={(desc) => {
        setFaceDescription(desc);
        setFaceDescriptionActive(true);
      }}
      onClear={() => {
        setFaceDescription("");
        setFaceDescriptionActive(false);
      }}
      accentColor="#c9a84c"
    />
  </div>
)}
```

### 3d — Inject face description into `buildPrompt()`

Find the `buildPrompt(...)` call and add `faceDescription` to it.

In `buildPrompt()`, the face description should appear after heritage keywords
and before the custom input — it describes the face specifically:

```typescript
// In buildPrompt options, add:
faceDescription?: string;

// In prompt assembly, after heritageStr, before customInput:
faceDescription ? `face resemblance: ${faceDescription}` : "",
```

**Verify:** After applying a face description, the generated prompt includes
the facial feature text. "ACTIVE" badge shows when description is applied.

---

## Task 4 — Integrate into `app/realm/forge/page.tsx`

If `app/realm/forge/page.tsx` exists, apply the same integration with rose accent:

```tsx
<FaceDescribe
  onDescription={(desc) => {
    setFaceDescription(desc);
    setFaceDescriptionActive(true);
  }}
  onClear={() => {
    setFaceDescription("");
    setFaceDescriptionActive(false);
  }}
  accentColor="#e879a0"
/>
```

---

## Task 5 — Remove Old Direct Face Upload

Search `app/playground/page.tsx` for any remaining direct file upload input
that was previously used for face grafting (look for `accept="image/*"` or
`face_image_url` or `faceSwap` references in the UI layer).

If the old face upload input still exists as a separate UI element
(not inside FaceDescribe), remove it. The FaceDescribe component is now
the only face input method.

Check `app/api/playground/route.ts` — if it has a two-phase face-swap
flow (generate portrait → fal face-swap), leave the API route intact
for now. We may re-enable it later with ID verification. Just remove
the UI entry point.

**Verify:** No raw file upload for face images remains in the playground UI.
The only face input is the FaceDescribe component.

---

## Privacy & Security Notes (add as code comments in route.ts)

Add these comments to `app/api/face-describe/route.ts` near the top:

```typescript
/**
 * PRIVACY DESIGN — face-describe route
 *
 * This route receives a base64 image, generates a forensic text description
 * using Claude Vision, and returns ONLY the text. The image is:
 *   - Never written to disk
 *   - Never stored in any database
 *   - Never logged (request body logging is intentionally absent)
 *   - Held only in Node.js request memory for the duration of the API call
 *
 * The returned text description is a lossy abstraction — it cannot be used
 * to reconstruct the original image or identify the subject without
 * independent knowledge of who they are.
 *
 * Minor protection: Claude is instructed to return REFUSED_MINOR if the
 * subject appears under 18. This route returns 403 in that case.
 */
```

---

## Summary

| File | Change |
|------|--------|
| `app/api/face-describe/route.ts` | New route — vision → text description, no storage |
| `app/components/FaceDescribe.tsx` | New component — full client flow, 5 phases |
| `app/playground/page.tsx` | Replace face upload with FaceDescribe, inject description into prompt |
| `app/realm/forge/page.tsx` | Same integration with rose accent (if exists) |
| `lib/forge-data.ts` | Add `faceDescription` param to `buildPrompt()` |

After all tasks, verify end-to-end:
1. Upload a photo → preview appears
2. Click Analyze → description generates → photo is gone (no preview)
3. Edit description (change eye color etc.) → click Apply
4. Click Generate → prompt contains face description
5. Generated portrait has facial resemblance to uploaded photo
6. No image data in server logs or database
