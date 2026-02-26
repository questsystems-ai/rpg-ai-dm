"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { REALM_CSS_VARS } from "../realm-data";
import { SAMPLE_BOOKS, SOURCE_DIRECTORY, MORE_TITLES } from "@/lib/sample-books";

interface BookEntry {
  id: string;
  title: string;
  author: string;
  status: string;
  chapter_count: number;
  error_message: string | null;
  totalScenes?: number;
  illustrationsGenerated?: number;
}

const STEPS = [
  { key: "extracting", label: "Extracting chapters", idx: 0 },
  { key: "extracting_complete", label: "Extracting chapters", idx: 0 },
  { key: "building_world_bible", label: "Building world bible", idx: 1 },
  { key: "world_bible_complete", label: "Building world bible", idx: 1 },
  { key: "parsing_scenes", label: "Parsing scenes", idx: 2 },
  { key: "scenes_parsed", label: "Parsing scenes", idx: 2 },
  { key: "generating_illustrations", label: "Generating illustrations", idx: 3 },
  { key: "ready", label: "Complete", idx: 4 },
  { key: "error", label: "Error", idx: -1 },
];

const GENRE_ICONS: Record<string, string> = {
  "Gothic Vampire Romance": "\uD83E\uDDDB",
  "Fantasy Romance": "\u2728",
  "Gothic Romance": "\uD83C\uDFF0",
  "Fairy Tale Romance Collection": "\uD83D\uDC3B",
  "Fairy Tale Romance": "\uD83C\uDF0A",
  "High Fantasy Romance": "\uD83D\uDC51",
};

function getStepIndex(status: string): number {
  return STEPS.find(s => s.key === status)?.idx ?? -1;
}

function getToken(): string {
  let t = localStorage.getItem("illustrator-token");
  if (!t) { t = crypto.randomUUID(); localStorage.setItem("illustrator-token", t); }
  return t;
}

export default function IllustratorPage() {
  const [books, setBooks] = useState<BookEntry[]>([]);
  const [activeBook, setActiveBook] = useState<BookEntry | null>(null);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [confirmGenerate, setConfirmGenerate] = useState(false);
  const [loadingSample, setLoadingSample] = useState<string | null>(null);
  const [showSources, setShowSources] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const pollRef = useRef<NodeJS.Timeout | null>(null);

  const token = typeof window !== "undefined" ? getToken() : "";

  // Poll active book status
  const pollStatus = useCallback(async (bookId: string) => {
    try {
      const res = await fetch(`/api/illustrator/status?bookId=${bookId}`, {
        headers: { "x-credit-token": token },
      });
      const data = await res.json();
      setActiveBook(data);

      // Auto-advance pipeline
      if (data.status === "extracting_complete") {
        await fetch("/api/illustrator/extract-world", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ bookId }),
        });
      } else if (data.status === "world_bible_complete") {
        await fetch("/api/illustrator/parse-scenes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ bookId }),
        });
      } else if (data.status === "scenes_parsed" && !confirmGenerate) {
        setConfirmGenerate(true);
      } else if (data.status === "ready" || data.status === "error") {
        if (pollRef.current) clearInterval(pollRef.current);
        loadBooks();
      }
    } catch {}
  }, [token, confirmGenerate]);

  const startPolling = useCallback((bookId: string) => {
    if (pollRef.current) clearInterval(pollRef.current);
    pollRef.current = setInterval(() => pollStatus(bookId), 3000);
    pollStatus(bookId);
  }, [pollStatus]);

  // Load existing books
  const loadBooks = useCallback(async () => {
    const ids: string[] = JSON.parse(localStorage.getItem("illustrator-books") || "[]");
    const loaded: BookEntry[] = [];
    for (const id of ids) {
      try {
        const res = await fetch(`/api/illustrator/status?bookId=${id}`, {
          headers: { "x-credit-token": token },
        });
        if (res.ok) loaded.push(await res.json());
      } catch {}
    }
    setBooks(loaded);
  }, [token]);

  useEffect(() => { loadBooks(); }, [loadBooks]);

  // Upload handler
  async function handleUpload(file: File) {
    if (!file.name.match(/\.(epub|pdf)$/i)) return alert("Please upload an EPUB or PDF file.");
    setUploading(true);
    setConfirmGenerate(false);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/illustrator/upload", {
        method: "POST",
        headers: { "x-credit-token": token },
        body: form,
      });
      const data = await res.json();
      if (data.bookId) {
        const ids = JSON.parse(localStorage.getItem("illustrator-books") || "[]");
        ids.push(data.bookId);
        localStorage.setItem("illustrator-books", JSON.stringify(ids));
        setActiveBook({ id: data.bookId, title: file.name.replace(/\.[^.]+$/, ""), author: "", status: "extracting", chapter_count: 0, error_message: null });
        startPolling(data.bookId);
      }
    } catch (err: any) {
      alert("Upload failed: " + err.message);
    }
    setUploading(false);
  }

  // Load sample book
  async function handleLoadSample(sampleId: string) {
    const sample = SAMPLE_BOOKS.find(b => b.id === sampleId);
    if (!sample) return;
    setLoadingSample(sampleId);
    setConfirmGenerate(false);
    try {
      const res = await fetch("/api/illustrator/load-sample", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-credit-token": token },
        body: JSON.stringify({ sampleId }),
      });
      const data = await res.json();
      if (data.bookId) {
        const ids: string[] = JSON.parse(localStorage.getItem("illustrator-books") || "[]");
        if (!ids.includes(data.bookId)) {
          ids.push(data.bookId);
          localStorage.setItem("illustrator-books", JSON.stringify(ids));
        }
        if (data.alreadyLoaded && data.status === "ready") {
          loadBooks();
        } else {
          setActiveBook({ id: data.bookId, title: sample.title, author: sample.author, status: data.status || "extracting", chapter_count: 0, error_message: null });
          startPolling(data.bookId);
        }
      }
    } catch (err: any) {
      alert("Failed to load sample: " + err.message);
    }
    setLoadingSample(null);
  }

  async function handleStartGeneration() {
    if (!activeBook) return;
    setConfirmGenerate(false);
    await fetch("/api/illustrator/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-credit-token": token },
      body: JSON.stringify({ bookId: activeBook.id }),
    });
    startPolling(activeBook.id);
  }

  const stepIdx = activeBook ? getStepIndex(activeBook.status) : -1;

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <main className="il">
        {/* Nav */}
        <nav className="il-nav">
          <a href="/realm" className="il-nav-brand">Romance Realm</a>
          <div className="il-nav-links">
            <a href="/realm/forge">Character Forge</a>
            <a href="/realm/scenes">Story Scenes</a>
            <a href="/realm/illustrator" className="il-nav-active">Illustrator</a>
            <a href="/library">Library</a>
          </div>
        </nav>

        {/* Header */}
        <section className="il-hero">
          <h1>Auto-Illustrator</h1>
          <p className="il-sub">Upload your novel — or pick a classic below. AI reads it, builds a world, and illustrates every scene.</p>
        </section>

        {/* Upload zone */}
        {!activeBook && (
          <section
            className={`il-upload ${dragOver ? "il-upload-over" : ""}`}
            onDragOver={e => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={e => { e.preventDefault(); setDragOver(false); const f = e.dataTransfer.files[0]; if (f) handleUpload(f); }}
            onClick={() => fileRef.current?.click()}
          >
            <input ref={fileRef} type="file" accept=".epub,.pdf" style={{ display: "none" }} onChange={e => { const f = e.target.files?.[0]; if (f) handleUpload(f); }} />
            {uploading ? (
              <div className="il-upload-spin">Uploading...</div>
            ) : (
              <>
                <div className="il-upload-icon">📖</div>
                <div className="il-upload-text">Drop your EPUB or PDF here</div>
                <div className="il-upload-hint">or click to browse</div>
                <div className="il-upload-privacy">Your book stays private — processed for your account only</div>
              </>
            )}
          </section>
        )}

        {/* Processing status */}
        {activeBook && activeBook.status !== "ready" && (
          <section className="il-processing">
            <h2 className="il-proc-title">Processing: {activeBook.title}</h2>
            {activeBook.author && <div className="il-proc-author">by {activeBook.author}</div>}

            <div className="il-steps">
              {["Extracting chapters", "Building world bible", "Parsing scenes", "Generating illustrations"].map((label, i) => {
                const done = stepIdx > i;
                const active = stepIdx === i;
                const err = activeBook.status === "error";
                return (
                  <div key={i} className={`il-step ${done ? "il-step-done" : ""} ${active ? "il-step-active" : ""} ${err && active ? "il-step-err" : ""}`}>
                    <span className="il-step-num">{done ? "\u2713" : active ? "\u21BB" : "\u2014"}</span>
                    <span className="il-step-label">{label}</span>
                    {active && activeBook.totalScenes ? <span className="il-step-detail">{activeBook.illustrationsGenerated}/{activeBook.totalScenes} scenes</span> : null}
                  </div>
                );
              })}
            </div>

            {activeBook.status === "error" && (
              <div className="il-error">{activeBook.error_message}</div>
            )}

            {confirmGenerate && (
              <div className="il-confirm">
                <div className="il-confirm-title">Ready to illustrate</div>
                <div className="il-confirm-stats">
                  <div>Chapters: {activeBook.chapter_count}</div>
                  <div>Scenes detected: ~{activeBook.totalScenes ?? "?"}</div>
                  <div>Estimated cost: ~${((activeBook.totalScenes ?? 0) * 0.05).toFixed(2)}</div>
                </div>
                <div className="il-confirm-btns">
                  <button className="il-btn il-btn-primary" onClick={handleStartGeneration}>
                    Illustrate this book — ~${((activeBook.totalScenes ?? 0) * 0.05).toFixed(2)}
                  </button>
                  <button className="il-btn il-btn-ghost" onClick={() => { setActiveBook(null); if (pollRef.current) clearInterval(pollRef.current); }}>
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </section>
        )}

        {/* ─── Sample Library ─────────────────────────────────────────── */}
        {!activeBook && (
          <section className="il-samples">
            <div className="il-samples-header">
              <h2 className="il-samples-title">Sample Library</h2>
              <span className="il-samples-badge">Public Domain</span>
              <button className="il-sources-btn" onClick={() => setShowSources(true)}>
                Where to find more
              </button>
            </div>
            <p className="il-samples-sub">Classic romantasy, gothic romance, and fairy tales — free to illustrate. One click to load.</p>

            <div className="il-samples-grid">
              {SAMPLE_BOOKS.map(book => (
                <div key={book.id} className="il-sample-card">
                  <div className="il-sample-top">
                    <span className="il-sample-icon">{GENRE_ICONS[book.genre] ?? "\u2728"}</span>
                    <span className="il-sample-genre">{book.genre}</span>
                    <span className="il-sample-year">{book.year}</span>
                  </div>
                  <div className="il-sample-title">{book.title}</div>
                  <div className="il-sample-author">{book.author}</div>
                  <div className="il-sample-hook">{book.hook}</div>
                  <div className="il-sample-details">
                    <span>{book.wordCount} words</span>
                    <span className="il-sample-dot">&middot;</span>
                    <span>Gutenberg #{book.gutenbergId}</span>
                  </div>
                  <div className="il-sample-scenes">{book.illustrationHighlights}</div>
                  <button
                    className="il-btn il-btn-sample"
                    onClick={() => handleLoadSample(book.id)}
                    disabled={loadingSample !== null}
                  >
                    {loadingSample === book.id ? "Loading..." : "Load & Illustrate"}
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ─── Sources Popup ──────────────────────────────────────────── */}
        {showSources && (
          <div className="il-modal-overlay" onClick={() => setShowSources(false)}>
            <div className="il-modal" onClick={e => e.stopPropagation()}>
              <div className="il-modal-header">
                <h2 className="il-modal-title">Where to Find Source Material</h2>
                <button className="il-modal-close" onClick={() => setShowSources(false)}>&times;</button>
              </div>

              <div className="il-modal-body">
                <p className="il-modal-intro">
                  The Auto-Illustrator works with any EPUB or PDF you own. For free, legal public domain texts,
                  these are the best sources:
                </p>

                <div className="il-sources-list">
                  {SOURCE_DIRECTORY.map((src, i) => (
                    <div key={i} className="il-source-item">
                      <div className="il-source-name">
                        <a href={src.url} target="_blank" rel="noopener noreferrer">{src.name}</a>
                      </div>
                      <div className="il-source-desc">{src.description}</div>
                      <div className="il-source-best">Best for: {src.bestFor}</div>
                    </div>
                  ))}
                </div>

                <div className="il-modal-divider" />

                <h3 className="il-modal-subtitle">More Recommended Titles</h3>
                <p className="il-modal-note">
                  These are also public domain and great for illustrated reading. Download from Project Gutenberg and upload:
                </p>
                <div className="il-more-titles">
                  {MORE_TITLES.map((t, i) => (
                    <div key={i} className="il-more-title">
                      <span className="il-more-name">{t.title}</span>
                      <span className="il-more-author">{t.author}</span>
                      <span className="il-more-genre">{t.genre}</span>
                      <a
                        className="il-more-link"
                        href={`https://www.gutenberg.org/ebooks/${t.gutenbergId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        PG #{t.gutenbergId}
                      </a>
                    </div>
                  ))}
                </div>

                <div className="il-modal-divider" />

                <div className="il-modal-legal">
                  <strong>Legal note:</strong> All pre-loaded sample books are confirmed public domain. When you upload your own
                  books, your content stays private — processed only for your session token. We do not store, share,
                  or redistribute any uploaded material.
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ─── Your Books ─────────────────────────────────────────────── */}
        <section className="il-library">
          <h2 className="il-lib-title">Your Books</h2>
          {books.length === 0 && !activeBook && (
            <div className="il-lib-empty">No books yet. Upload one above or load a sample to get started.</div>
          )}
          <div className="il-lib-grid">
            {books.filter(b => b.status === "ready").map(book => (
              <a key={book.id} href={`/realm/illustrator/read/${book.id}`} className="il-book-card">
                <div className="il-book-icon">📖</div>
                <div className="il-book-title">{book.title}</div>
                {book.author && <div className="il-book-author">{book.author}</div>}
                <div className="il-book-meta">
                  {book.chapter_count} chapters &middot; {book.illustrationsGenerated ?? 0} illustrations
                </div>
                <span className="il-book-cta">Read</span>
              </a>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=Crimson+Text:ital,wght@0,400;0,600;1,400&family=IBM+Plex+Mono:wght@400;500&display=swap');
  :root { ${REALM_CSS_VARS} }

  .il { min-height: 100vh; background: var(--bg); color: var(--text); font-family: 'Crimson Text', serif; }

  /* Nav */
  .il-nav { display: flex; align-items: center; justify-content: space-between; padding: 14px 28px; border-bottom: 1px solid var(--b1); }
  .il-nav-brand { font-family: 'Cinzel', serif; font-size: 18px; font-weight: 700; color: var(--rose); text-decoration: none; }
  .il-nav-links { display: flex; gap: 18px; }
  .il-nav-links a { font-family: 'IBM Plex Mono', monospace; font-size: 12px; color: var(--muted); text-decoration: none; transition: color 0.15s; }
  .il-nav-links a:hover, .il-nav-active { color: var(--rose) !important; }

  /* Hero */
  .il-hero { text-align: center; padding: 60px 24px 32px; }
  .il-hero h1 { font-family: 'Cinzel', serif; font-size: 32px; font-weight: 700; color: var(--rose); margin: 0 0 8px; }
  .il-sub { font-size: 17px; color: var(--muted); font-style: italic; margin: 0; max-width: 560px; margin: 0 auto; }

  /* Upload zone */
  .il-upload { max-width: 560px; margin: 32px auto 40px; padding: 48px 32px; border: 2px dashed var(--b2); border-radius: 16px; text-align: center; cursor: pointer; transition: all 0.2s; }
  .il-upload:hover, .il-upload-over { border-color: var(--rose); background: rgba(232,121,160,0.05); }
  .il-upload-icon { font-size: 48px; margin-bottom: 12px; }
  .il-upload-text { font-family: 'Cinzel', serif; font-size: 18px; color: var(--text); margin-bottom: 6px; }
  .il-upload-hint { font-size: 13px; color: var(--muted); margin-bottom: 16px; }
  .il-upload-privacy { font-family: 'IBM Plex Mono', monospace; font-size: 10px; color: var(--muted); opacity: 0.7; }
  .il-upload-spin { font-size: 16px; color: var(--rose); animation: il-pulse 1s ease-in-out infinite; }
  @keyframes il-pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }

  /* Processing */
  .il-processing { max-width: 560px; margin: 0 auto 40px; padding: 32px; border: 1px solid var(--b2); border-radius: 16px; background: var(--surf); }
  .il-proc-title { font-family: 'Cinzel', serif; font-size: 20px; color: var(--gold); margin: 0 0 4px; }
  .il-proc-author { font-size: 14px; color: var(--muted); font-style: italic; margin-bottom: 24px; }

  .il-steps { display: flex; flex-direction: column; gap: 12px; margin-bottom: 20px; }
  .il-step { display: flex; align-items: center; gap: 12px; font-size: 14px; color: var(--muted); }
  .il-step-num { font-family: 'IBM Plex Mono', monospace; font-size: 14px; width: 20px; text-align: center; }
  .il-step-done { color: var(--green); }
  .il-step-done .il-step-num { color: var(--green); }
  .il-step-active { color: var(--rose); font-weight: 600; }
  .il-step-active .il-step-num { animation: il-spin 1.2s linear infinite; }
  @keyframes il-spin { from{transform:rotate(0)} to{transform:rotate(360deg)} }
  .il-step-err { color: var(--danger); }
  .il-step-detail { font-family: 'IBM Plex Mono', monospace; font-size: 11px; color: var(--muted); margin-left: auto; }

  .il-error { background: rgba(248,81,73,0.1); border: 1px solid rgba(248,81,73,0.3); border-radius: 8px; padding: 12px; font-size: 13px; color: var(--danger); margin-top: 12px; }

  /* Confirm */
  .il-confirm { border-top: 1px solid var(--b2); padding-top: 20px; margin-top: 20px; }
  .il-confirm-title { font-family: 'Cinzel', serif; font-size: 16px; color: var(--gold); margin-bottom: 12px; }
  .il-confirm-stats { display: flex; flex-direction: column; gap: 4px; font-family: 'IBM Plex Mono', monospace; font-size: 12px; color: var(--muted); margin-bottom: 16px; }
  .il-confirm-btns { display: flex; gap: 12px; }

  /* Buttons */
  .il-btn { font-family: 'Cinzel', serif; font-size: 14px; font-weight: 600; padding: 10px 24px; border-radius: 10px; border: none; cursor: pointer; transition: all 0.15s; }
  .il-btn-primary { background: linear-gradient(135deg, var(--rose), var(--gold)); color: #fff; }
  .il-btn-primary:hover { transform: translateY(-1px); box-shadow: 0 6px 20px rgba(232,121,160,0.3); }
  .il-btn-ghost { background: transparent; color: var(--muted); border: 1px solid var(--b2); }
  .il-btn-ghost:hover { border-color: var(--muted); color: var(--text); }

  /* ── Sample Library ───────────────────────────────────────────────────────── */
  .il-samples { max-width: 960px; margin: 0 auto 48px; padding: 0 24px; }
  .il-samples-header { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 6px; }
  .il-samples-title { font-family: 'Cinzel', serif; font-size: 22px; color: var(--gold); margin: 0; }
  .il-samples-badge { font-family: 'IBM Plex Mono', monospace; font-size: 10px; color: var(--green); background: rgba(86,211,100,0.12); border: 1px solid rgba(86,211,100,0.3); padding: 2px 8px; border-radius: 10px; }
  .il-sources-btn { margin-left: auto; font-family: 'IBM Plex Mono', monospace; font-size: 11px; color: var(--blue); background: none; border: 1px solid rgba(88,166,255,0.3); padding: 4px 12px; border-radius: 8px; cursor: pointer; transition: all 0.15s; }
  .il-sources-btn:hover { background: rgba(88,166,255,0.1); border-color: var(--blue); }
  .il-samples-sub { font-size: 14px; color: var(--muted); font-style: italic; margin: 0 0 20px; }

  .il-samples-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px; }

  .il-sample-card { display: flex; flex-direction: column; padding: 20px; border: 1px solid var(--b2); border-radius: 14px; background: var(--surf); transition: all 0.2s; }
  .il-sample-card:hover { border-color: var(--rose-border); }
  .il-sample-top { display: flex; align-items: center; gap: 8px; margin-bottom: 10px; }
  .il-sample-icon { font-size: 22px; }
  .il-sample-genre { font-family: 'IBM Plex Mono', monospace; font-size: 10px; color: var(--rose); }
  .il-sample-year { font-family: 'IBM Plex Mono', monospace; font-size: 10px; color: var(--muted); margin-left: auto; }
  .il-sample-title { font-family: 'Cinzel', serif; font-size: 16px; font-weight: 600; color: var(--text); margin-bottom: 2px; }
  .il-sample-author { font-size: 13px; color: var(--muted); font-style: italic; margin-bottom: 10px; }
  .il-sample-hook { font-size: 13px; color: var(--text); line-height: 1.5; margin-bottom: 12px; flex: 1; }
  .il-sample-details { font-family: 'IBM Plex Mono', monospace; font-size: 10px; color: var(--muted); margin-bottom: 6px; }
  .il-sample-dot { margin: 0 4px; }
  .il-sample-scenes { font-family: 'IBM Plex Mono', monospace; font-size: 10px; color: var(--purple); line-height: 1.4; margin-bottom: 14px; }

  .il-btn-sample { width: 100%; background: var(--surf2); color: var(--rose); border: 1px solid var(--rose-border); font-size: 13px; padding: 8px 16px; }
  .il-btn-sample:hover:not(:disabled) { background: var(--rose-dim); }
  .il-btn-sample:disabled { opacity: 0.5; cursor: default; }

  /* ── Sources Modal ────────────────────────────────────────────────────────── */
  .il-modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.7); z-index: 1000; display: flex; align-items: center; justify-content: center; padding: 24px; }
  .il-modal { background: var(--surf); border: 1px solid var(--b2); border-radius: 16px; max-width: 640px; width: 100%; max-height: 85vh; overflow-y: auto; }
  .il-modal-header { display: flex; align-items: center; justify-content: space-between; padding: 20px 24px 0; }
  .il-modal-title { font-family: 'Cinzel', serif; font-size: 20px; color: var(--gold); margin: 0; }
  .il-modal-close { background: none; border: none; color: var(--muted); font-size: 24px; cursor: pointer; padding: 4px; line-height: 1; }
  .il-modal-close:hover { color: var(--text); }
  .il-modal-body { padding: 16px 24px 24px; }
  .il-modal-intro { font-size: 14px; color: var(--text); line-height: 1.6; margin: 0 0 20px; }

  .il-sources-list { display: flex; flex-direction: column; gap: 14px; }
  .il-source-item { padding: 14px; border: 1px solid var(--b1); border-radius: 10px; background: var(--bg); }
  .il-source-name { margin-bottom: 4px; }
  .il-source-name a { font-family: 'Cinzel', serif; font-size: 15px; font-weight: 600; color: var(--blue); text-decoration: none; }
  .il-source-name a:hover { text-decoration: underline; }
  .il-source-desc { font-size: 13px; color: var(--text); line-height: 1.5; margin-bottom: 4px; }
  .il-source-best { font-family: 'IBM Plex Mono', monospace; font-size: 10px; color: var(--rose); }

  .il-modal-divider { border: none; border-top: 1px solid var(--b1); margin: 20px 0; }

  .il-modal-subtitle { font-family: 'Cinzel', serif; font-size: 16px; color: var(--gold); margin: 0 0 8px; }
  .il-modal-note { font-size: 13px; color: var(--muted); margin: 0 0 12px; }

  .il-more-titles { display: flex; flex-direction: column; gap: 6px; }
  .il-more-title { display: flex; align-items: center; gap: 8px; font-size: 12px; padding: 6px 10px; border-radius: 6px; background: var(--bg); flex-wrap: wrap; }
  .il-more-name { font-family: 'Cinzel', serif; font-weight: 600; color: var(--text); }
  .il-more-author { color: var(--muted); font-style: italic; }
  .il-more-genre { font-family: 'IBM Plex Mono', monospace; font-size: 10px; color: var(--rose); margin-left: auto; }
  .il-more-link { font-family: 'IBM Plex Mono', monospace; font-size: 10px; color: var(--blue); text-decoration: none; }
  .il-more-link:hover { text-decoration: underline; }

  .il-modal-legal { font-family: 'IBM Plex Mono', monospace; font-size: 10px; color: var(--muted); line-height: 1.5; padding: 12px; background: var(--bg); border-radius: 8px; }

  /* ── Library ──────────────────────────────────────────────────────────────── */
  .il-library { max-width: 900px; margin: 0 auto; padding: 0 24px 80px; }
  .il-lib-title { font-family: 'Cinzel', serif; font-size: 22px; color: var(--gold); margin: 0 0 20px; }
  .il-lib-empty { font-size: 14px; color: var(--muted); font-style: italic; }

  .il-lib-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 16px; }
  .il-book-card { display: flex; flex-direction: column; align-items: center; text-align: center; padding: 28px 20px 20px; border: 1px solid var(--b2); border-radius: 14px; background: var(--surf); text-decoration: none; color: inherit; transition: all 0.2s; }
  .il-book-card:hover { border-color: var(--rose-border); transform: translateY(-2px); }
  .il-book-icon { font-size: 36px; margin-bottom: 12px; }
  .il-book-title { font-family: 'Cinzel', serif; font-size: 15px; font-weight: 600; color: var(--text); margin-bottom: 4px; }
  .il-book-author { font-size: 13px; color: var(--muted); font-style: italic; margin-bottom: 8px; }
  .il-book-meta { font-family: 'IBM Plex Mono', monospace; font-size: 11px; color: var(--muted); margin-bottom: 14px; }
  .il-book-cta { font-family: 'IBM Plex Mono', monospace; font-size: 12px; color: var(--rose); border: 1px solid var(--rose-border); padding: 5px 14px; border-radius: 8px; transition: all 0.15s; }
  .il-book-card:hover .il-book-cta { background: var(--rose-dim); }

  @media (max-width: 640px) {
    .il-hero h1 { font-size: 24px; }
    .il-upload { margin: 24px 16px 32px; }
    .il-samples-grid { grid-template-columns: 1fr; }
    .il-lib-grid { grid-template-columns: 1fr; }
    .il-confirm-btns { flex-direction: column; }
    .il-modal { margin: 12px; max-height: 90vh; }
  }
`;
