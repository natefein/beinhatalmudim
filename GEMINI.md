# GEMINI.md — Antigravity / Gemini Agent Operating Manual

This manual mirrors `CLAUDE.md` for Google Antigravity / Gemini agents working as the **Local Builder** in Bein haTalmudim's two-agent workflow (Architect/PM designs specs; Local Builder executes, tests, updates docs, and commits cleanly to `main`).

## 1. Sources of Truth (Read Before Editing)

Always read these files before proposing plans or editing code:

- **`TASKS.md`** — Check first for current state, passing test count, active queue, and batch workflow rules.
- **`DECISIONS.md`** — Locked product, data, and architectural decisions (`D-001` onward).
- **`ARCHITECTURE.md`** — Tech stack, folder structure, hybrid repository layer, range-aware schemas, and runtime boundaries.
- **`SPEC.md`** — Product scope, double-window UX, bilingual layout, and acceptance criteria.
- **`CLAUDE.md`** — Parallel agent rules; keep `CLAUDE.md` and `GEMINI.md` in sync when architectural rules evolve.

Never silently change scope or violate a logged decision. If a spec or constraint conflicts with a logged decision, pause and explain the trade-off plainly before editing.

## 2. Five Hard Invariants (Never Violate)

1. **Provenance, not categories (D-026, D-032, D-041):** Keep exactly four parallel categories (`shared-mishnah`, `direct-talmud`, `tosefta`, `midrash`) and four top-bar filter pills (`D-024`/`D-025` breakpoints). Curated/mined sources (`mesorat-hashas`, `yefeh-einayim`, `tosefta-kifshutah`) live under `provenance` (with optional `provenanceRef` + `provenanceUrl` for clickable outbound Sefaria credits and `alsoAttestedBy?: CorroboratingAttestation[]` for corroborating independent sources without duplicating cards; never store or display *Tosefta Kifshutah* commentary prose). Never add a 5th category or filter pill.
2. **Precomputed parallels only & zero-network Home (D-005, D-028–D-043):** Never fetch parallel links from Sefaria at runtime (`/api/links/` or `/api/related/`), and keep the Home Screen at `/` (`HomeScreen.tsx`, no `<TopBar />`) strictly zero-network on load (bundled `src/app/homePreview.ts` reader preview of Berakhot 30a with verbatim excerpts, real parallel ids and a provenance-based source line per parallel, checked by `tests/homePreview.test.ts`, D-044, D-045; synchronous 48-tractate, single-Talmud [11 Yerushalmi-only, 9 Bavli-only Kodashim], `bavliFirstAmud` [*Tamid* `25b`] & Lieberman TK boundary metadata from `src/app/tractates.ts`). `/updates` (`UpdatesPage.tsx`, no `<TopBar />`) reads only the build-time auto-generated `public/data/coverage.json` via `TextRepository.getCoverage()` / `useCoverage()`, and `/connections` (`ConnectionsPage.tsx`, no `<TopBar />`, pure React + SVG macro book-level ring with zero external chart dependencies) reads only the build-time auto-generated `public/data/connections.json` via `TextRepository.getConnections()` / `useConnections()`. Curated `Berakhot` reads prebuilt texts, precomputed parallels (including *Tosefta Kifshutah*, D-032), and static snippets from `public/data/`; all 47 live catalog tractates (10 Yerushalmi-only Seder Zeraim + 12 Seder Moed + 7 Seder Nashim + 8 Seder Nezikin + 9 Bavli-only Seder Kodashim + Niddah) fetch primary texts (`getSection`) and on-demand companion snippets (`getSnippet`, with SPA-fallback tolerance and anchor-guided segment snapping / enclosing-section fallback for stale re-segmented links) via `src/lib/sefariaLiveClient.ts` (`CACHE_SCHEMA_VERSION = 2`) behind `HybridTextRepository`, and read precomputed parallels (`parallels/live-<tractate>-<talmud>-<section>.json`, 51,472 entries across 7,177 sections built offline from `raw/live-tractates/` and `raw/tk-cache/` across all 33 published Lieberman TK tractates with D-034 & D-039 quality, `±1` alignment & split-baraita span remediation — 100% bidirectional symmetry, 0 exact/`±1` Tosefta edition collisions, 0 unanchored companion refs, audited via `npm run audit:quality`, D-030, D-032, D-034, D-035, D-036, D-038, D-039, D-040, D-042, D-043) with zero Sefaria link requests. Live attribution (including the local `public/assets/sefaria-badge.png` badge, non-affiliation notice, and `CC-BY` links modification disclosure) stays in `AttributionFooter` (no live status pill in `SectionNotes`). With all 48 Shas tractates in the catalog (D-043), every cross-tractate Talmud link is bidirectional; the one-way `bavli-other` path (`reverseId: null`) stays only as a safeguard for out-of-catalog targets.
3. **Golden-set & boundary integrity (D-017, `tests/uiBoundary.test.ts`):**
   - Never weaken or delete `tests/goldenSet.test.ts` or `tests/goldenSet.json`; fix the pipeline or matching logic instead.
   - React components in `src/components/` may NEVER call `fetch`, reference `sefaria.org/api` or `/data/`, or import `staticJsonRepository`, `hybridTextRepository`, or `sefariaLiveClient`.
   - All raw HTML rendering and `DOMPurify` sanitization (`['b', 'i', 'em', 'strong', 'br']`, `ALLOWED_ATTR: []`) live exclusively in `src/components/SafeHtml.tsx`. Both build-time and live-client cleaning share `src/lib/sanitizeSefariaText.ts` (stripping footnotes *with* their inner text, D-012). Hebrew text never renders bold (`cleanHebrewText` + `SafeHtml` `stripBold` on Hebrew `SegmentRow` + `.he-text b, .he-text strong` normal weight), reserving Hebrew visual emphasis strictly for Diff and arrival highlights while keeping English bold intact. Reader word-diffing (`src/core/hebrewDiff.ts`, D-039) uses phrase-anchored contiguity-weighted alignment, orphan stop-word guarding, `±4` local transposition, and leading-`ו` equivalence while preserving genuine orthographic/spelling variants and non-`ו` prefixes as highlighted diffs (leaving `normalizeHebrewWord`/`foldMatres`/`lcsMatch` intact for offline scoring).
4. **Explicit directionality & scroll preservation:** Keep the outer frame LTR (`dir="ltr"`), apply `dir="rtl" lang="he"` explicitly to Hebrew blocks, keep primary left and companion right, and preserve scroll anchoring across Bilingual/Hebrew-only and interface-language switches. Keep Hebrew UI strings in `src/app/i18n.ts` free of Latin `[A-Za-z]` letters (`tests/i18n.test.ts`).
5. **Secret Hygiene (D-040):** Offline Node/TSX fetchers send Sefaria headers only through `scripts/lib/sefariaHeaders.ts` (`sefariaFetchHeaders`), which reads the optional `SEFARIA_API_KEY` from `process.env` or the untracked, gitignored `.env.local` into `x-api-key`. Never print, log, echo, or commit the key or the contents of `.env.local` (check only presence or byte size). The browser `SefariaLiveClient` stays header-free and key-free (no `import.meta.env` secrets, no CORS preflight); nothing under `src/` may read `SEFARIA_API_KEY`.

## 3. Atomic Documentation & Context Snapshots

- **Lockstep documentation:** Every architectural task must update `TASKS.md` and append a concise `DECISIONS.md` entry (plus `ARCHITECTURE.md`, `SPEC.md`, `CLAUDE.md`, `GEMINI.md` whenever contracts or boundaries change) **in the same commit as the code**. Routine Yefeh Einayim batches update `TASKS.md` only.
- **Context snapshots:** Run `npm run pack:context` (`scripts/pack-context.mjs`) whenever the Architect/PM needs a fresh single-file bundle of project config, Markdown docs, `src/`, `scripts/`, and `tests/` at `/tmp/bht-context.txt`.

## 4. Verification & Git Hygiene

Before committing or pushing to `main` (Vercel auto-deploys on push):

1. `npm run build:data` — verify `git status public/data` is clean unless a data-pipeline or curated-batch change was intentionally made.
2. `npm run typecheck` — 0 TypeScript errors.
3. `npm test` — 100% passing Vitest suite (never skip or weaken failing tests).
4. `npm run build` — clean production Vite bundle.
5. Stage explicit paths (`git add src scripts tests package.json *.md`, plus `public/data` when data files intentionally change) rather than `git add .` so stray local files (such as untracked scan PDFs) are never accidentally committed. Push `main` to both `origin` (`natefein/beinhatalmudim`) and `rabbinate` (`rabbinate/beinhatalmudim`, which Vercel deploys).
