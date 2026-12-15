# TASKS.md — Current State & Active Queue

Living status file. Check here first for where things stand and what's next; `DECISIONS.md` holds the reasoning.
Update this file whenever a task starts, finishes or changes. Last updated: 2026-12-15.

## Current State

**Bein haTalmudim v1 + Phase 2 Steps 1–2 are live on `main`** (deployed by Vercel on push).

- 222/222 tests passing; 1,185 static data files in `public/data/`.
- **Texts:** Bavli Berakhot (125 amudim / 2,749 lines) and Yerushalmi Berakhot (58 halakhot / 655 lines), William Davidson / Guggenheimer editions.
- **Sefaria-graph parallels:** Shared Mishnah, Direct Talmud, Tosefta, Midrash.
- **Mesoret HaShas, Option 1** (provenance `mesorat-hashas`, category `direct-talmud`): 17 within-Berakhot pivotable pairs plus 156 cross-tractate `bavli-other` snippets.
- **Yefeh Einayim batch `2a–5b`** (provenance `yefeh-einayim`): 13 approved entries (12 Midrash, 1 Yerushalmi), with dibbur hamatchil and notes.
- Reader: 4 filter pills, target-aware ב/י badge, quiet "via …" credit, bilingual interface (ע · E).

## Completed Milestones (details in `DECISIONS.md`)

- [x] **Architecture & scope:** D-001–D-012 (Berakhot scope, stacked bilingual text, categories, static JSON, margin rail, split layout, RefRange, URL state, pinned editions, Mishnah pairing, text cleaning).
- [x] **Milestones 0–2, snapshot, pipeline & golden set:** D-013–D-017.
- [x] **Milestone 3, reader UI, Diff, branding & top bar:** D-018–D-025 (UI choices, typography, Hebrew word diff, name & About, ע / E switch, SPA hosting & audit, tractate picker, calmer top bar).
- [x] **Phase 2 Steps 1–2, provenance architecture, Mesoret HaShas & Yefeh Einayim `2a–5b`:** D-026 (data, as provenance) and D-027 (live in the reader).

## Up Next (Active Queue)

- [ ] **Yefeh Einayim Batch 2 (`6a–9b`):**
  1. Make `scripts/audit-yefeh-einayim.ts` and `scripts/resolve-yefeh-einayim.ts` take the batch range (they are hard-coded to `2a-5b` today).
  2. Extract/transcribe from the page images into `raw/berakhot-6a-9b.yefeh-einayim.json`.
  3. Audit and resolve candidates against Sefaria into `raw/berakhot-6a-9b.review.md`, then review by hand.
  4. Write the approved file `raw/berakhot-6a-9b.approved.json` (same schema as `2a-5b`).
  5. Run `npx tsx scripts/fetch-phase2-texts.ts`, then `npm run build:data`.
  6. Verify with `npm test` (update counts in `tests/phase2.test.ts`), then commit.
- [ ] **Yefeh Einayim, later batches** across Berakhot (`10a–64a`), same workflow.
- [ ] **Deferred maintenance:** upgrade the dev-only Vitest 3 packages to clear the `tinypool` / `@vitest/mocker` advisories (D-023), when convenient. Production dependencies are clean.

## Workflow Rules for Batches

- **Deterministic pipeline:** approved JSON in `raw/` → `npx tsx scripts/fetch-phase2-texts.ts` (only network step; cached, re-runs make zero calls) → `npm run build:data` → `npm test`. Commit the new `raw/` files and caches (`raw/mh-cache/`, `raw/ye-cache/`) with `public/data/`.
- **Provenance, not categories:** new sources go under `provenance` within the existing 4 categories (D-026). Never add a category or filter pill.
- **Golden set:** never weaken `tests/goldenSet.test.ts`; fix the data or matching logic instead.
- **Decision log:** append a short `DECISIONS.md` entry only when an architectural choice or edge-case rule changes. Routine batches just update this file.
