# TASKS.md — Current State & Active Queue

Living status file. Check here first for where things stand and what's next; `DECISIONS.md` holds the reasoning.
Update this file whenever a task starts, finishes or changes. Last updated: 2026-12-15 (Yefeh Einayim 6a–10b live; 11a–41a in review).

## Current State

**Bein haTalmudim v1 + Phase 2 Steps 1–2 are live on `main`** (deployed by Vercel on push).

- 223/223 tests passing; 1,202 static data files in `public/data/`.
- **Texts:** Bavli Berakhot (125 amudim / 2,749 lines) and Yerushalmi Berakhot (58 halakhot / 655 lines), William Davidson / Guggenheimer editions.
- **Sefaria-graph parallels:** Shared Mishnah, Direct Talmud, Tosefta, Midrash.
- **Mesoret HaShas, Option 1** (provenance `mesorat-hashas`, category `direct-talmud`): 17 within-Berakhot pivotable pairs plus 156 cross-tractate `bavli-other` snippets.
- **Yefeh Einayim batches `2a–5b` and `6a–10b`** (provenance `yefeh-einayim`): 37 approved entries (34 Midrash, 3 Yerushalmi; one of these is already a Sefaria link and shows as a Sefaria entry), with dibbur hamatchil and notes.
- Reader: 4 filter pills, target-aware ב/י badge, quiet "via …" credit, bilingual interface (ע · E).

## Completed Milestones (details in `DECISIONS.md`)

- [x] **Architecture & scope:** D-001–D-012 (Berakhot scope, stacked bilingual text, categories, static JSON, margin rail, split layout, RefRange, URL state, pinned editions, Mishnah pairing, text cleaning).
- [x] **Milestones 0–2, snapshot, pipeline & golden set:** D-013–D-017.
- [x] **Milestone 3, reader UI, Diff, branding & top bar:** D-018–D-025 (UI choices, typography, Hebrew word diff, name & About, ע / E switch, SPA hosting & audit, tractate picker, calmer top bar).
- [x] **Phase 2 Steps 1–2, provenance architecture, Mesoret HaShas & Yefeh Einayim `2a–5b`:** D-026 (data, as provenance) and D-027 (live in the reader).

## Up Next (Active Queue)

- [ ] **Yefeh Einayim `6a–41a` (in review):** transcription saved in `raw/yefeh-einayim/transcription-6a-41a.txt` (7 scan pages), parsed into four batches: `6a-10b`, `11a-20b`, `21a-30b`, `31a-41a`. Seeds, `resolved-candidates.json` and `review.md` are written for each.
  - [x] Helper scripts take `--range` (2a–5b output unchanged); new `scripts/parse-yefeh-einayim-transcription.ts`.
  - [x] Page 1 (`5b end–10b`) re-transcribed cleanly and swapped into the transcription (the garbled first OCR is gone).
  - [x] Resolver run online on the Mac (all candidates resolved).
  - [x] **`6a-10b` approved:** 24 of 58 candidates in `raw/berakhot-6a-10b.approved.json` (21 high, 3 medium; 7a-mid-04 pinned to 7a:31-32, 8a-mid-10 to 8a:21). One, 10b:28 → JT 1:1:18, is already a Sefaria link and merges as a Sefaria entry. Tests updated for it (1,202 data files).
  - [x] **`6a-10b` built and live:** fetch (8 new Midrash sections) → `build:data` (1,202 files) → `npm test` (223 passing).
  - [ ] Review and approve `11a-20b`, `21a-30b`, `31a-41a` the same way (write the approved file, update counts in `tests/phase2.test.ts` and `tests/dataLayer.test.ts`).
  - Tosefta candidates are shown but the build only takes Midrash and Yerushalmi from approved files: approving Tosefta needs a small `YefehEinayimStrategy` addition first.
- [ ] **Yefeh Einayim, remaining batches** (`41b–64a`), same workflow.
- [ ] **Deferred maintenance:** upgrade the dev-only Vitest 3 packages to clear the `tinypool` / `@vitest/mocker` advisories (D-023), when convenient. Production dependencies are clean.

## Workflow Rules for Batches

- **Batch steps:** transcription → `npx tsx scripts/parse-yefeh-einayim-transcription.ts <file> --batches <a-b,…> [--low-quality-pages N]` → for each range `npx tsx scripts/resolve-yefeh-einayim.ts --range <a-b> --md raw/berakhot-<a-b>.review.md` (the audit runs inside it; add `--offline` to skip the network) → human review → approved JSON.
- **Deterministic pipeline:** approved JSON in `raw/` → `npx tsx scripts/fetch-phase2-texts.ts` (only network step; cached, re-runs make zero calls) → `npm run build:data` → `npm test`. Commit the new `raw/` files and caches (`raw/mh-cache/`, `raw/ye-cache/`) with `public/data/`.
- **Provenance, not categories:** new sources go under `provenance` within the existing 4 categories (D-026). Never add a category or filter pill.
- **Golden set:** never weaken `tests/goldenSet.test.ts`; fix the data or matching logic instead.
- **Decision log:** append a short `DECISIONS.md` entry only when an architectural choice or edge-case rule changes. Routine batches just update this file.
