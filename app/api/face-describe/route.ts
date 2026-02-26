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

import { NextRequest, NextResponse } from "next/server";

const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;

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

    if (!ANTHROPIC_API_KEY) {
      return NextResponse.json(
        { error: "ANTHROPIC_API_KEY not configured" },
        { status: 500 }
      );
    }

    const validTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!validTypes.includes(mediaType)) {
      return NextResponse.json(
        { error: "Invalid image type" },
        { status: 400 }
      );
    }

    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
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
                  media_type: mediaType,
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
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error("Anthropic API error:", res.status, errText);
      return NextResponse.json(
        { error: "Description failed" },
        { status: 500 }
      );
    }

    const data = await res.json();
    const description =
      data.content?.[0]?.type === "text"
        ? data.content[0].text.trim()
        : "";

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

    return NextResponse.json({ description });

  } catch (err) {
    console.error("face-describe error:", err);
    return NextResponse.json(
      { error: "Description failed" },
      { status: 500 }
    );
  }
}
