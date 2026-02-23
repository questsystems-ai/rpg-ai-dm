import type { PageText } from "./pdfText";

export type Chunk = {
  content: string;
  pageStart: number;
  pageEnd: number;
  sectionTitle: string | null;
  meta: Record<string, unknown>;
};

type ChunkOpts = {
  targetChars: number;
  overlapChars: number;
  maxPagesPerChunk: number;
  /** Minimum content length to emit a chunk (avoids tiny overlap remnants) */
  minChunkChars: number;
};

const DEFAULTS: ChunkOpts = {
  targetChars: 2600,
  overlapChars: 250,
  maxPagesPerChunk: 3,
  minChunkChars: 400,
};

/**
 * Page-level chunker for AD&D 2e content.
 *
 * Strategy:
 * 1. Process one page at a time.
 * 2. Before adding a page, check for heading/monster boundaries → flush.
 * 3. After adding a page, if buffer exceeds target → split at sentences and flush.
 * 4. Never let a chunk span more than maxPagesPerChunk.
 * 5. Don't emit tiny chunks (< minChunkChars) — merge them forward.
 */
export function chunkDocumentPages(
  pages: PageText[],
  opts: Partial<ChunkOpts> = {}
): Chunk[] {
  const cfg = { ...DEFAULTS, ...opts };
  const chunks: Chunk[] = [];

  let buf = "";
  let pageStart = pages[0]?.pageNumber ?? 1;
  let pageEnd = pageStart;
  let sectionTitle: string | null = null;

  function emit(content: string, pStart: number, pEnd: number, title: string | null) {
    content = content.trim();
    if (content.length < cfg.minChunkChars) return; // skip tiny remnants
    chunks.push({
      content,
      pageStart: pStart,
      pageEnd: pEnd,
      sectionTitle: title,
      meta: { approxChars: content.length },
    });
  }

  function flushBuffer() {
    if (!buf.trim()) return;
    emit(buf, pageStart, pageEnd, sectionTitle);
    buf = "";
  }

  for (const p of pages) {
    const text = (p.text || "").trim();
    if (!text) continue;

    // ── Detect boundaries BEFORE adding this page ──
    const newTitle = detectSectionTitle(text);
    const isMonster = !newTitle && looksLikeMonsterEntry(text);

    if (newTitle || isMonster) {
      flushBuffer();
      if (newTitle) {
        sectionTitle = newTitle;
      } else if (isMonster) {
        const name = extractMonsterName(text);
        if (name) sectionTitle = name;
      }
    }

    // ── Hard page-span cap ──
    if (buf.trim() && p.pageNumber - pageStart + 1 > cfg.maxPagesPerChunk) {
      flushBuffer();
    }

    // ── Size cap: flush before adding if it would exceed target ──
    if (buf.trim() && buf.length + text.length > cfg.targetChars) {
      flushBuffer();
    }

    // ── Add page text to buffer ──
    if (!buf.trim()) {
      pageStart = p.pageNumber;
    }
    buf += (buf ? " " : "") + text;
    pageEnd = p.pageNumber;

    // ── Post-add: if buffer is now too large (single big page), split it ──
    while (buf.length > cfg.targetChars) {
      const splitIdx = findSentenceBreak(buf, cfg.targetChars);
      const piece = buf.slice(0, splitIdx).trim();
      emit(piece, pageStart, pageEnd, sectionTitle);
      buf = buf.slice(splitIdx).trim();
      pageStart = pageEnd; // remaining text is on the same page
    }
  }

  // Final flush
  flushBuffer();

  return chunks;
}

/**
 * Find a good sentence-boundary split point near targetLen.
 * Looks for ". " or "! " or "? " working backwards from targetLen.
 */
function findSentenceBreak(text: string, targetLen: number): number {
  // Search backwards from target for a sentence end
  const searchFrom = Math.min(targetLen, text.length);
  for (let i = searchFrom; i > targetLen * 0.5; i--) {
    if (
      (text[i - 1] === "." || text[i - 1] === "!" || text[i - 1] === "?") &&
      i < text.length &&
      text[i] === " "
    ) {
      return i + 1;
    }
  }
  // Fallback: split at a space near target
  const spaceIdx = text.lastIndexOf(" ", targetLen);
  if (spaceIdx > targetLen * 0.5) return spaceIdx + 1;
  // Hard fallback
  return targetLen;
}

// ─── Heading detection ──────────────────────────────────────────────

function detectSectionTitle(text: string): string | null {
  const head = text.slice(0, 300);

  // Chapter headers — handle pdf-parse's possible extra spacing
  // Match "Chapter 1:", "Chapter 1 -", "C h a p t e r 1:", etc.
  const chapterMatch = head.match(
    /\b(C\s*h\s*a\s*p\s*t\s*e\s*r\s+\d+\s*[:\-—]\s*[A-Za-z][A-Za-z\s,'-]{1,60})/i
  );
  if (chapterMatch) return normalizeSpaces(chapterMatch[1]);

  // Appendix headers
  const appendixMatch = head.match(
    /(Appendix\s+[A-Z\d]\s*[:\-—]\s*[A-Za-z][A-Za-z\s,'-]{1,60})/i
  );
  if (appendixMatch) return normalizeSpaces(appendixMatch[1]);

  // Known structural sections (only match near the START of the page)
  const first80 = head.slice(0, 80).toLowerCase();
  const knownSections: [string, RegExp][] = [
    ["Table of Contents", /table of contents/i],
    ["Glossary", /^glossary\b/i],
    ["Index", /^index\b/i],
    ["The Real Basics", /the real basics/i],
    ["Welcome to the AD&D Game", /welcome to the ad&d/i],
    ["How to Use This Book", /how to use this book/i],
    ["Introduction", /^introduction\b/i],
    ["Foreword", /^foreword\b/i],
  ];

  for (const [label, re] of knownSections) {
    if (re.test(first80)) return label;
  }

  return null;
}

function normalizeSpaces(s: string): string {
  return s.replace(/\s+/g, " ").trim();
}

// ─── Monster entry detection ────────────────────────────────────────

const MONSTER_STAT_LABELS = [
  "CLIMATE/TERRAIN", "FREQUENCY", "ORGANIZATION", "ACTIVITY CYCLE",
  "DIET", "INTELLIGENCE", "TREASURE", "NO. APPEARING",
  "ARMOR CLASS", "MOVEMENT", "HIT DICE", "THAC0",
  "NO. OF ATTACKS", "DAMAGE/ATTACK", "SPECIAL ATTACKS",
  "SPECIAL DEFENSES", "MAGIC RESISTANCE", "SIZE", "MORALE", "XP VALUE",
];

function looksLikeMonsterEntry(text: string): boolean {
  const upper = text.toUpperCase();
  let count = 0;
  for (const label of MONSTER_STAT_LABELS) {
    if (upper.includes(label)) count++;
  }
  return count >= 5;
}

/**
 * Extract monster name from page text.
 * Look for text before the FIRST stat label that looks like a name.
 */
function extractMonsterName(text: string): string | null {
  // Find first occurrence of any stat label
  const upper = text.toUpperCase();
  let firstStatIdx = text.length;
  for (const label of MONSTER_STAT_LABELS) {
    const idx = upper.indexOf(label);
    if (idx >= 0 && idx < firstStatIdx) {
      firstStatIdx = idx;
    }
  }

  if (firstStatIdx === 0 || firstStatIdx === text.length) return null;

  // Get text before the stat block, clean it up
  const before = text.slice(0, firstStatIdx).trim();

  // Split on double spaces, newlines, or common separators
  // and take the LAST meaningful segment (closest to stat block = most likely the name)
  const parts = before
    .split(/\s{3,}|\n|\t/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 2 && s.length <= 40);

  if (parts.length === 0) return null;

  const candidate = parts[parts.length - 1];

  // Reject if it's just numbers, page references, or obvious junk
  if (/^\d+$/.test(candidate)) return null;
  if (/^(page|table|figure|see|note)\b/i.test(candidate)) return null;
  // Reject if mostly digits
  const digits = candidate.replace(/[^0-9]/g, "").length;
  if (digits > candidate.length * 0.3) return null;

  return candidate;
}
