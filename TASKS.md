# TASKS.md — Current State & Active Queue

Living status file. Check here first for where things stand and what's next; `DECISIONS.md` holds the reasoning.
Update this file whenever a task starts, finishes or changes. Last updated: 2026-12-16 (D-031 Dedicated Home Screen at `/`).

## Current State

**Bein haTalmudim v1 + Phase 2 (through D-031) are live on `main`** (deployed by Vercel on push).

- **267/267 tests passing** across 12 test files; **2,871** static data files in `public/data/` (1,243 Berakhot/snippet files untouched + 1,628 precomputed live-tractate parallel files; `raw/live-tractates/` is 8.9 MB, `public/data/` is 29 MB).
- **Dedicated Home Screen at `/` (D-031):** Crisp white flat editorial front door (`src/components/HomeScreen.tsx`) sharing the exact typography, `border-rule` hairlines, and control geometry of `TopBar` and `ReaderPane` (no `<TopBar />`, zero network requests on `/`, quiet corner `ע · E` switch, **Bein haTalmudim** / **בין התלמודים** hero, one-sentence description + About link, and one flat dynamic form with Bavli/Yerushalmi toggle, Tractate & dynamic Daf/Halakhah `<select>`s with custom RTL/LTR chevrons, and Open submit). Clicking the `Bein haTalmudim` brand in `TopBar` returns cleanly to `/`; malformed non-root paths normalize via `replaceState` to `/`.
- **Hybrid Data Architecture (D-028, D-029, D-030):**
  - **Curated static tractate (`Berakhot`):** Bavli Berakhot (125 amudim / 2,749 lines) and Yerushalmi Berakhot (58 halakhot / 655 lines), William Davidson / Guggenheimer editions, served statically from `public/data/` with full precomputed Sefaria + Mesoret HaShas + Yefeh Einayim parallel indexes and static companion snippets.
  - **Live Sefaria v3 tractates (`Shabbat`, `Eruvin`, `Pesachim`, `Yoma`, `Sukkah`, `Megillah`, `Ta'anit`):** all 8 picker tractates enabled in both Talmuds via `HybridTextRepository` + `SefariaLiveClient` (versioned IndexedDB caching `CACHE_SCHEMA_VERSION = 2`, `actualLanguage` guard, no 30-day caching of transient English misses, silent in-memory fallback, shared pure sanitizer `src/lib/sanitizeSefariaText.ts`, dynamic footer attribution).
  - **Precomputed baseline parallels on all 7 live tractates (D-030):** **11,267** entries across **1,628** files (`parallels/live-<tractate>-<talmud>-<section>.json`) with zero runtime link fetches (D-005): `shared-mishnah` (1,281), `direct-talmud` (5,760, including 1,817 `mesorat-hashas` entries & all 73 D-029 Berakhot ↔ live7 back-links), `tosefta` (2,517), and `midrash` (1,709). Companion snippets (`tosefta`, `midrash`, non-catalog `bavli-other`) hydrate on demand via `SefariaLiveClient.getSnippet()` (IndexedDB-cached) when not present in `public/data/snippets/`.
  - **Canonical multi-tractate URLs:** `/bavli/<tractate>/<section>` and `/yerushalmi/<tractate>/<section>` with seamless `replaceState` normalization of legacy `/bavli/2a` and `/yerushalmi/1:1` links and `?compare=<sefariaRef>` reserved.
- **Berakhot Sefaria-graph parallels:** Shared Mishnah, Direct Talmud, Tosefta, Midrash.
- **Berakhot Mesoret HaShas, Option 1** (provenance `mesorat-hashas`, category `direct-talmud`): 17 within-Berakhot pivotable pairs plus 156 cross-tractate `bavli-other` snippets — **73 bidirectional & pivotable** into the 7 live catalog tractates (with precomputed reverse entries back to Berakhot, D-029) and **83 one-way** Sefaria-linked snippets for tractates outside the 8-tractate picker.
- **Berakhot Yefeh Einayim `2a–64a`** (provenance `yefeh-einayim`, seven approved batches, the whole tractate): 125 approved entries (95 Midrash, 30 Yerushalmi); three are already Sefaria links and show as Sefaria entries, so 150 reader entries carry the Yefeh Einayim credit (Yerushalmi pairs count in both directions). Dibbur hamatchil kept on every entry.
- Reader: 4 filter pills, target-aware ב/י badge, quiet "via …" credit, bilingual interface (ע · E), live tractate switcher, clean Berakhot-identical section headers (live status pill removed; live attribution stays in `AttributionFooter`), no bold in Hebrew text (emphasis reserved for Diff/arrival highlights; English Davidson bold preserved), and outbound Sefaria fallback link on snippet load failure.

## Completed Milestones (details in `DECISIONS.md`)

- [x] **Architecture & scope:** D-001–D-012 (Berakhot scope, stacked bilingual text, categories, static JSON, margin rail, split layout, RefRange, URL state, pinned editions, Mishnah pairing, text cleaning).
- [x] **Milestones 0–2, snapshot, pipeline & golden set:** D-013–D-017.
- [x] **Milestone 3, reader UI, Diff, branding & top bar:** D-018–D-025 (UI choices, typography, Hebrew word diff, name & About, ע / E switch, SPA hosting & audit, tractate picker, calmer top bar).
- [x] **Phase 2 Steps 1–2, provenance architecture, Mesoret HaShas & Yefeh Einayim `2a–64a`:** D-026 (data, as provenance), D-027 (live in the reader), and all seven Berakhot Yefeh Einayim batches (`2a–5b`, `6a–10b`, `11a–20b`, `21a–30b`, `31a–41a`, `41b–53a`, `53b–64a`).
- [x] **D-028 — Hybrid Data Architecture:** shared pure sanitizer (`src/lib/sanitizeSefariaText.ts`), `SefariaLiveClient` with versioned IndexedDB cache, `HybridTextRepository`, multi-tractate canonical routes with legacy Berakhot normalization, dynamic live attribution, live status pill, all 8 picker tractates enabled, `npm run pack:context`, and `GEMINI.md`.
- [x] **D-029 — Bidirectional Cross-Tractate Mesoret HaShas (Live Catalog Tractates):** precomputed reverse entries (`parallels/live-<tractate>-bavli-<amud>.json`, 73 entries across 63 sections) and in-app "Open as Primary" pivot between Berakhot and the 7 live catalog tractates, while keeping the remaining 83 cross-tractate Bavli links one-way with Sefaria links.
- [x] **D-030 — Baseline Sefaria Parallels Across All 7 Live Catalog Tractates + Live Companion Snippet Hydration:** offline link/shape snapshots in `raw/live-tractates/` (`scripts/fetch-live-tractate-links.ts`), 11,267 precomputed baseline parallel entries across 1,628 Bavli & Yerushalmi sections (`scripts/build-live-tractate-parallels.ts`), `SefariaLiveClient.getSnippet()` on-demand companion hydration (with `actualLanguage`, transient-cache, SPA-fallback, and anchor-guided re-segmented segment snapping e.g. `Sifrei Devarim 41:25 → 41:18`), no-bold Hebrew rendering (`cleanHebrewText` + `CACHE_SCHEMA_VERSION = 2` + `SafeHtml` `stripBold` + CSS normalization), clean header `SectionNotes`, outbound Sefaria fallback link on load failure, and `tests/liveBaselineParallels.test.ts`.
- [x] **D-031 — Dedicated Home Screen at `/`:** crisp white, zero-network-request `<HomeScreen />` (`src/components/HomeScreen.tsx`) unified with the reader's exact typography, hairline borders, and control geometry (corner `ע · E` switch, brand hero + one-sentence description + About trigger, flat dynamic form with Bavli/Yerushalmi toggle, Tractate + dynamic Daf/Halakhah selects with custom RTL/LTR chevrons, and Open submit), clickable reader `TopBar` brand returning to `/`, and refreshed 8-tractate `AboutDialog` prose.

## Up Next (Active Queue)

- [ ] **Arbitrary Dual-Pane Comparison (`?compare=<sefariaRef>`):** "Load any text" picker in the companion pane header using `SefariaLiveClient` + `getBookShape`, with Hebrew word-diff support.
- [ ] **Mobile Side-by-Side Ergonomics:** evaluate stacked split-view vs. drawer toggle on mobile viewports.
- [ ] **Berakhot Gold-Standard Follow-ups:**
  - Wire Tosefta entries from Yefeh Einayim into `YefehEinayimStrategy`.
  - Optionally ingest the 4 `עב"ר` Bereshit Rabbah references turned up after earlier batches (`8a` "זו מיתה" → Bereshit Rabbah 32, `16b` "אין קורין אבות" → Bereshit Rabbah 39, `18b` "שאפי' במיתתן" → Bereshit Rabbah 24, `29b` "מצוה להתפלל עם דמדומי" → Bereshit Rabbah 32).
- [ ] **Deferred maintenance:** upgrade the dev-only Vitest 3 packages to clear the `tinypool` / `@vitest/mocker` advisories (D-023), when convenient. Production dependencies are clean.

## Workflow Rules for Batches

- **Batch steps:** transcription → `npx tsx scripts/parse-yefeh-einayim-transcription.ts <file> --batches <a-b,…> [--low-quality-pages N]` → for each range `npx tsx scripts/resolve-yefeh-einayim.ts --range <a-b> --md raw/berakhot-<a-b>.review.md` (the audit runs inside it; add `--offline` to skip the network) → human review → approved JSON.
- **Deterministic pipeline:** approved JSON in `raw/` → `npx tsx scripts/fetch-phase2-texts.ts` (only network step; cached, re-runs make zero calls) → `npm run build:data` → `npm test`. Commit the new `raw/` files and caches (`raw/mh-cache/`, `raw/ye-cache/`) with `public/data/`.
- **Provenance, not categories:** new sources go under `provenance` within the existing 4 categories (D-026). Never add a category or filter pill.
- **Golden set:** never weaken `tests/goldenSet.test.ts`; fix the data or matching logic instead.
- **Decision log:** append a short `DECISIONS.md` entry only when an architectural choice or edge-case rule changes. Routine batches just update this file.
