# rpg-auto-dm-v2 — Drop-in update

## 1. Install new dependency
```bash
npm install better-sqlite3
npm install -D @types/better-sqlite3
```

## 2. Add to .gitignore
```
.local-db/
forge-output/*
!forge-output/.gitkeep
```

## 3. Copy files
Paste the contents of this folder over your project root.
Everything maps directly — no renames needed.

## What's new

### app/playground/page.tsx  ← REPLACE
- 9 image models: FLUX.1 Dev, Schnell, SDXL, FLUX1.1 Pro, FLUX1.1 Pro Ultra,
  SD 3.5 Large, Recraft V3 (with style picker), Sana, Imagen 4
- Recraft style selector (appears when Recraft V3 selected)
- Save to Library button after each generation
- Animate panel: source picker (generated image OR upload your own file)
- 📚 Library link in header

### app/api/playground/route.ts  ← REPLACE
- All 9 models with correct fal.ai endpoints and payload shapes
- toAspectRatio() for Pro/Imagen4 models

### app/api/playground/animate/route.ts  ← REPLACE
- Fixed 405: correct queue URL pattern + duration as string
- Kling 2.1 Pro, Kling 2.6 Pro, WAN 2.1

### lib/localDb.ts  ← NEW
- SQLite via better-sqlite3
- DB lives at .local-db/forge.db (gitignored)
- Full schema: prompt, model, artists, vibes, seed, cfg, steps, file path, etc.

### app/api/library/save/route.ts  ← NEW
- Downloads fal CDN URL → forge-output/ with dated filename
- Inserts DB record with all generation metadata

### app/api/library/upload/route.ts  ← NEW
- Accepts multipart file upload → saves to forge-output/uploads/
- Returns local URL for use as animate source

### app/api/library/file/[...path]/route.ts  ← NEW
- Serves files from forge-output/ (for uploaded images used as animate source)

### app/api/library/records/route.ts  ← NEW
- GET: list/search/filter generations
- Filters: search, model, artist, type, starred, tag

### app/api/library/records/[id]/route.ts  ← NEW
- PATCH: update starred, tags, notes
- DELETE: remove record + file from disk

### app/library/page.tsx  ← NEW
- Full library browser at /library
- Grid with image/video previews (video plays on hover)
- Filters: model, artist style, image/video toggle, starred
- Artist pills on cards are clickable → instant filter
- Detail panel: full metadata, copy prompt, tags, notes, download, delete
