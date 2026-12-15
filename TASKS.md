# TASKS.md — Current State & Active Queue

Living status file. Check here first for where things stand and what's next; `DECISIONS.md` holds the reasoning.
Update this file whenever a task starts, finishes or changes. Last updated: 2026-12-15 (Yefeh Einayim live for the whole tractate, 2a–64a).

## Current State

**Bein haTalmudim v1 + Phase 2 Steps 1–2 are live on `main`** (deployed by Vercel on push).

- 223/223 tests passing; 1,243 static data files in `public/data/`.
- **Texts:** Bavli Berakhot (125 amudim / 2,749 lines) and Yerushalmi Berakhot (58 halakhot / 655 lines), William Davidson / Guggenheimer editions.
- **Sefaria-graph parallels:** Shared Mishnah, Direct Talmud, Tosefta, Midrash.
- **Mesoret HaShas, Option 1** (provenance `mesorat-hashas`, category `direct-talmud`): 17 within-Berakhot pivotable pairs plus 156 cross-tractate `bavli-other` snippets.
- **Yefeh Einayim `2a–64a`** (provenance `yefeh-einayim`, seven approved batches, the whole tractate): 125 approved entries (95 Midrash, 30 Yerushalmi); three are already Sefaria links and show as Sefaria entries, so 150 reader entries carry the Yefeh Einayim credit (Yerushalmi pairs count in both directions). Dibbur hamatchil kept on every entry.
- Reader: 4 filter pills, target-aware ב/י badge, quiet "via …" credit, bilingual interface (ע · E).

## Completed Milestones (details in `DECISIONS.md`)

- [x] **Architecture & scope:** D-001–D-012 (Berakhot scope, stacked bilingual text, categories, static JSON, margin rail, split layout, RefRange, URL state, pinned editions, Mishnah pairing, text cleaning).
- [x] **Milestones 0–2, snapshot, pipeline & golden set:** D-013–D-017.
- [x] **Milestone 3, reader UI, Diff, branding & top bar:** D-018–D-025 (UI choices, typography, Hebrew word diff, name & About, ע / E switch, SPA hosting & audit, tractate picker, calmer top bar).
- [x] **Phase 2 Steps 1–2, provenance architecture, Mesoret HaShas & Yefeh Einayim `2a–5b`:** D-026 (data, as provenance) and D-027 (live in the reader).

## Up Next (Active Queue)

- [x] **Yefeh Einayim `6a–41a` (live):** transcription saved in `raw/yefeh-einayim/transcription-6a-41a.txt` (7 scan pages), parsed into four batches: `6a-10b`, `11a-20b`, `21a-30b`, `31a-41a`. Seeds, `resolved-candidates.json` and `review.md` are written for each.
  - [x] Helper scripts take `--range` (2a–5b output unchanged); new `scripts/parse-yefeh-einayim-transcription.ts`.
  - [x] Page 1 (`5b end–10b`) re-transcribed cleanly and swapped into the transcription (the garbled first OCR is gone).
  - [x] Resolver run online on the Mac (all candidates resolved).
  - [x] **`6a-10b` approved:** 24 of 58 candidates in `raw/berakhot-6a-10b.approved.json` (21 high, 3 medium; 7a-mid-04 pinned to 7a:31-32, 8a-mid-10 to 8a:21). One, 10b:28 → JT 1:1:18, is already a Sefaria link and merges as a Sefaria entry. Tests updated for it (1,202 data files).
  - [x] **`6a-10b` built and live:** fetch (8 new Midrash sections) → `build:data` (1,202 files) → `npm test` (223 passing).
  - [x] **`11a-20b`, `21a-30b`, `31a-41a` approved:** 21 + 13 + 17 entries (`raw/berakhot-<range>.approved.json`); whole-amud anchors pinned by hand (15a-yt-01 → 15a:5, 21a-yt-03 → 21a:7, 26b-mid-04/05 → 26b:4-7); 36b-yt-06 and 37b-mid-01/02 sit on 37a/38a, where the scan's daf header is uncertain. 21a:13 → JT 1:1:4 and 38a:14 → Bereshit Rabbah 15:7 are already Sefaria links and merge as Sefaria entries. Tests updated (88 approved entries, 1,226 data files).
  - [x] **`11a-41a` built and live:** fetch (7 new Midrash sections) → `build:data` (1,226 files) → `npm test` (223 passing). Yerushalmi targets kept as cited by the Yefeh Einayim even where the chapter check found a stronger match in another halakha (15a-yt-01, 29b-yt-01, 35b-yt-04, 40b-yt-05).
  - Tosefta candidates are shown but the build only takes Midrash and Yerushalmi from approved files: approving Tosefta needs a small `YefehEinayimStrategy` addition first.
- [x] **Yefeh Einayim `41b–64a` (live):** transcription of scan pages 8–11 in `raw/yefeh-einayim/transcription-41b-64a.txt` (end of the tractate), parsed into `41b-53a` and `53b-64a`; seeds, `resolved-candidates.json` and `review.md` written.
  - [x] Resolver run online on the Mac (2 of 71 candidates in `53b-64a` still fetch-error; neither approved).
  - [x] **`41b-53a` and `53b-64a` approved:** 17 of 73 (15 high, 2 medium; 5 Midrash, 12 Yerushalmi) and 20 of 71 (19 high, 1 medium; all Midrash) in `raw/berakhot-<range>.approved.json`. Whole-amud anchors pinned by hand: 52b-yt-04/05 → 52b:25, 54a-mid-04 → 54a:6, 61a-mid-06 → 61a:9-10. 63a-mid-05 was dropped after the first build: 63b already carries the Kerem b'Yavneh baraita via 63a-mid-08/09/13.
  - [x] **Built and live:** fetch (6 new Midrash sections) → `build:data` (1,243 files) → `npm test` (223 passing).
  - Daf headers on the scan run one amud late for 45b–47b, 48a's entries belong to 48b, and 63a–64a commentary spills over; the resolver uses the amud where each dibbur hamatchil actually is (45a, 45b, 46a, 48b, 63b, 64a), and the approved files record that amud.
  - Yerushalmi targets kept as cited even where the chapter check preferred another halakha (44a-yt-03, 52b-yt-04/05).
- [ ] **Optional follow-up for approved batches:** the parser now reads `עב"ר` ("see Bereshit Rabbah"), which turned up 4 references missed in earlier batches: 8a "זו מיתה" → Bereshit Rabbah 32, 16b "אין קורין אבות" → Bereshit Rabbah 39, 18b "שאפי' במיתתן" → Bereshit Rabbah 24, 29b "מצוה להתפלל עם דמדומי" → Bereshit Rabbah 32.
- [ ] **Deferred maintenance:** upgrade the dev-only Vitest 3 packages to clear the `tinypool` / `@vitest/mocker` advisories (D-023), when convenient. Production dependencies are clean.

## Workflow Rules for Batches

- **Batch steps:** transcription → `npx tsx scripts/parse-yefeh-einayim-transcription.ts <file> --batches <a-b,…> [--low-quality-pages N]` → for each range `npx tsx scripts/resolve-yefeh-einayim.ts --range <a-b> --md raw/berakhot-<a-b>.review.md` (the audit runs inside it; add `--offline` to skip the network) → human review → approved JSON.
- **Deterministic pipeline:** approved JSON in `raw/` → `npx tsx scripts/fetch-phase2-texts.ts` (only network step; cached, re-runs make zero calls) → `npm run build:data` → `npm test`. Commit the new `raw/` files and caches (`raw/mh-cache/`, `raw/ye-cache/`) with `public/data/`.
- **Provenance, not categories:** new sources go under `provenance` within the existing 4 categories (D-026). Never add a category or filter pill.
- **Golden set:** never weaken `tests/goldenSet.test.ts`; fix the data or matching logic instead.
- **Decision log:** append a short `DECISIONS.md` entry only when an architectural choice or edge-case rule changes. Routine batches just update this file.
