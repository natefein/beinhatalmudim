# ARCHITECTURE.md - Bein haTalmudim: Bavli-Yerushalmi & Chazal Parallel Reader (MVP)

Product name: **Bein haTalmudim** (*בין התלמודים*, D-021). The repository/package keep the original `yefeh-einayim` name. Phase 2's Yefeh Einayim layer is a provenance within the four categories, not a category of its own (D-026).

System architecture, build-time strategy pipeline, range-aware data schemas, hybrid static+live repository layer, and runtime boundaries for the Berakhot MVP and Phase 2 extensions (Mesoret HaShas, Yefeh Einayim, Hybrid Sefaria v3 live client, bidirectional cross-tractate Mesoret HaShas, baseline parallels across all 47 live Seder Zeraim, Moed, Nashim, Nezikin, Kodashim & Tohorot tractates + live companion snippet hydration, dedicated Home Screen at `/`, complete 33/33 Saul Lieberman *Tosefta Kifshutah* corpus, public progress checklist & updates page at `/updates`, cross-catalog data quality & segment-alignment remediation, single-Talmud corpus support for all 11 Yerushalmi-only and 9 Bavli-only tractates (with *Tamid* opening on `25b`), macro book-level Connections Explorer at `/connections`, phrase-anchored Hebrew word-diff alignment + split-baraita span rescue, and multi-source provenance corroboration `alsoAttestedBy`; D-026–D-041). Current status and the active queue live in `TASKS.md`.

## 1. Tech Stack

- **Frontend Framework:** React 19 + TypeScript (bundled with Vite)

- **Routing / State:** URL-driven navigation via a small History API wrapper (`src/app/urlState.ts`) as the single source of truth for active Talmud, tractate, section, segment, open parallel panel, and reserved `?compare=` state; per-viewer display preferences (display mode, filters, interface language) in localStorage (D-018, D-022, D-028)

- **Styling:** Tailwind CSS 4 via `@tailwindcss/vite`, design tokens in `src/index.css`; SBL Hebrew (public/fonts, with Frank Ruhl Libre / Noto Serif Hebrew fallbacks) for Hebrew, Source Serif 4 for English translation and Plus Jakarta Sans for UI chrome, all self-hosted (D-019) (explicit LTR outer frame, explicit dir="rtl" lang="he" on Hebrew blocks)

- **Testing:** Vitest 3 (unit, pipeline, golden-set, data-layer, live-client, and hybrid-repo tests in Node; UI tests in jsdom with @testing-library/react; `tests/setup.ts` stubs browser APIs jsdom lacks)

- **Data Pipeline:** Node.js + TypeScript (tsx) build scripts that ingest saved Sefaria API snapshots in raw/ and output clean, per-section JSON files in public/data/

- **HTML Sanitization:** Shared pure sanitizer (`src/lib/sanitizeSefariaText.ts`, re-exported by `scripts/cleanText.ts` and used by `src/lib/sefariaLiveClient.ts`, stripping footnote tags *and* their inner text in both Hebrew and English) plus dompurify in the UI (`SafeHtml.tsx`) as a final safety net (D-012, D-028)

- **Runtime Backend:** None. Curated tractates (Berakhot) serve static per-section JSON from `public/data/` via `StaticJsonRepository`; non-curated catalog tractates fetch texts directly from Sefaria's public v3 API via `SefariaLiveClient` with versioned IndexedDB caching, composed behind `HybridTextRepository` (D-028). Parallel indexes stay strictly precomputed (D-005).

## 2. Folder Structure

```text
yefeh-einayim/
├── SPEC.md                              # Product requirements and acceptance criteria
├── ARCHITECTURE.md                      # System design, patterns, and schemas (this file)
├── CLAUDE.md                            # AI coding agent operating rules (Claude)
├── GEMINI.md                            # AI coding agent operating rules (Antigravity / Gemini, D-028)
├── DECISIONS.md                         # Running log of product, data, and technical choices
├── TASKS.md                             # Living status: current state, active queue, batch workflow
├── raw/                                 # Saved Sefaria snapshot + Phase 2 inputs (everything the build reads)
│   ├── snapshot-manifest.json, links/, texts/   # Milestone 0 snapshot from check-berakhot.mjs
│   ├── berakhot-<range>.approved.json   # Human-approved Yefeh Einayim batches (read by the build, D-026)
│   ├── berakhot-d081.approved.json      # Yefeh Einayim comments given their own lines when a whole-amud link was narrowed (D-081)
│   ├── home-preview/english.json         # Edition English of the four live-tractate passages on the Home preview, with licenses; read only by tests/homePreview.test.ts (D-082)
│   ├── guggenheimer/berakhot-pairs.json # Reviewed Berakhot pairs: reanchored, dropped (code + reason), added (D-081)
│   ├── guggenheimer/shabbat-pairs.json  # Every Guggenheimer reference inside Shabbat: reanchored, dropped (code + reason), added, attested, rejected (code + reason); one <tractate>-pairs.json for each live tractate (D-087); pesachim-pairs.json for Pesachim (D-093), eruvin-pairs.json for Eruvin (D-095), yoma-pairs.json for Yoma (D-098), sukkah-pairs.json for Sukkah (D-099), beitzah-pairs.json for Beitzah (D-100), rosh-hashanah-pairs.json for Rosh Hashanah (D-101), taanit-pairs.json for Taanit (D-102), megillah-pairs.json for Megillah (D-105), moed-katan-pairs.json for Moed Katan (D-106), chagigah-pairs.json for Chagigah (D-107), yevamot-pairs.json for Yevamot (D-110), ketubot-pairs.json for Ketubot (D-111), nedarim-pairs.json for Nedarim (D-112), nazir-pairs.json for Nazir (D-113), sotah-pairs.json for Sotah (D-114), gittin-pairs.json for Gittin (D-115), kiddushin-pairs.json for Kiddushin (D-116), bava-kamma-pairs.json for Bava Kamma (D-117), bava-metzia-pairs.json for Bava Metzia (D-118)
│   ├── guggenheimer/jt-berakhot-other-tractates.json # Every Guggenheimer reference from JT Berakhot to another Bavli tractate: pairs, attested, rejected (code + reason), deferred (D-083)
│   ├── guggenheimer/jt-shabbat-other-tractates.json # JT Shabbat and the other Bavli tractates: reanchored, dropped (code + reason), added, berakhot (Sefaria links to Bavli Berakhot), rejected (code + reason) (D-088); jt-pesachim-other-tractates.json for JT Pesachim (D-094), jt-eruvin-other-tractates.json for JT Eruvin (D-096), jt-yoma-other-tractates.json for JT Yoma (D-098), jt-sukkah-other-tractates.json for JT Sukkah (D-099), jt-beitzah-other-tractates.json for JT Beitzah (D-100), jt-rosh-hashanah-other-tractates.json for JT Rosh Hashanah (D-101), jt-taanit-other-tractates.json for JT Taanit (D-102), jt-megillah-other-tractates.json for JT Megillah (D-105), jt-moed-katan-other-tractates.json for JT Moed Katan (D-106), jt-chagigah-other-tractates.json for JT Chagigah (D-107), jt-shekalim-other-tractates.json for JT Shekalim (D-108), jt-yevamot-other-tractates.json for JT Yevamot (D-110), jt-ketubot-other-tractates.json for JT Ketubot (D-111), jt-nedarim-other-tractates.json for JT Nedarim (D-112), jt-nazir-other-tractates.json for JT Nazir (D-113), jt-sotah-other-tractates.json for JT Sotah (D-114), jt-gittin-other-tractates.json for JT Gittin (D-115), jt-kiddushin-other-tractates.json for JT Kiddushin (D-116), jt-bava-kamma-other-tractates.json for JT Bava Kamma (D-117), jt-bava-metzia-other-tractates.json for JT Bava Metzia (D-118)
│   ├── text-comparison/sukkah-pairs.json # Parallels that no source names, each approved by name: references and the decision only (D-099); beitzah-pairs.json for JT Beitzah (D-100), rosh-hashanah-pairs.json for JT Rosh Hashanah (D-101), taanit-pairs.json for JT Taanit (D-102), megillah-pairs.json for JT Megillah (D-105), moed-katan-pairs.json for JT Moed Katan and yoma-pairs.json for JT Yoma (D-106), chagigah-pairs.json for JT Chagigah, eruvin-pairs.json for JT Eruvin and pesachim-pairs.json for JT Pesachim (D-107), shekalim-pairs.json for JT Shekalim (D-108), yevamot-pairs.json for JT Yevamot (D-110), ketubot-pairs.json for JT Ketubot (D-111), nedarim-pairs.json for JT Nedarim (D-112), nazir-pairs.json for JT Nazir (D-113), sotah-pairs.json for JT Sotah (D-114), gittin-pairs.json for JT Gittin (D-115), kiddushin-pairs.json for JT Kiddushin (D-116), bava-kamma-pairs.json for JT Bava Kamma (D-117), bava-metzia-pairs.json for JT Bava Metzia (D-118)
│   ├── jt-cache/                        # JT Shabbat, JT Pesachim, JT Eruvin, JT Yoma, JT Sukkah, JT Beitzah, JT Rosh Hashanah, JT Taanit, JT Megillah, JT Moed Katan, JT Chagigah, JT Shekalim, JT Yevamot, JT Ketubot, JT Nedarim, JT Nazir and JT Sotah halakhot for the `yerushalmi-other` snippets (Hebrew + English, without the footnotes); bavli-pages.json (1,117 pages of other tractates, D-088, D-090 – D-094, D-096 – D-102, D-105 – D-108, D-110 – D-118), bavli-shabbat-amudim.json (81 amudim) and yerushalmi-shabbat-halakhot.json (71 halakhot, D-089), bavli-pesachim-amudim.json (64 amudim) and yerushalmi-pesachim-halakhot.json (22 halakhot, D-092), bavli-eruvin-amudim.json (55 amudim) and yerushalmi-eruvin-halakhot.json (33 halakhot, D-095), bavli-yoma-amudim.json (69 amudim) and yerushalmi-yoma-halakhot.json (10 halakhot, D-098), bavli-sukkah-amudim.json (37 amudim) and yerushalmi-sukkah-halakhot.json (27 halakhot, D-099), bavli-beitzah-amudim.json (13 amudim) and yerushalmi-beitzah-halakhot.json (14 halakhot, D-100), bavli-rosh-hashanah-amudim.json (27 amudim) and yerushalmi-rosh-hashanah-halakhot.json (20 halakhot, D-101), bavli-taanit-amudim.json (9 amudim) and yerushalmi-taanit-halakhot.json (19 halakhot, D-102), bavli-megillah-amudim.json (11 amudim) and yerushalmi-megillah-halakhot.json (15 halakhot, D-105), bavli-moed-katan-amudim.json (15 amudim) and yerushalmi-moed-katan-halakhot.json (9 halakhot, D-106), bavli-chagigah-amudim.json (9 amudim) and yerushalmi-chagigah-halakhot.json (9 halakhot, D-107), yerushalmi-shekalim-halakhot.json (9 halakhot, D-108), bavli-yevamot-amudim.json (68 amudim) and yerushalmi-yevamot-halakhot.json (75 halakhot, D-110), bavli-ketubot-amudim.json (73 amudim) and yerushalmi-ketubot-halakhot.json (47 halakhot, D-111), bavli-nedarim-amudim.json (84 amudim) and yerushalmi-nedarim-halakhot.json (53 halakhot, D-112), bavli-nazir-amudim.json (129 amudim) and yerushalmi-nazir-halakhot.json (55 halakhot, D-113), bavli-sotah-amudim.json (96 amudim) and yerushalmi-sotah-halakhot.json (73 halakhot, D-114), bavli-gittin-amudim.json (178 amudim) and yerushalmi-gittin-halakhot.json (75 halakhot, D-115), bavli-kiddushin-amudim.json (162 amudim) and yerushalmi-kiddushin-halakhot.json (43 halakhot, D-116), bavli-bava-kamma-amudim.json (236 amudim) and yerushalmi-bava-kamma-halakhot.json (85 halakhot, D-117), bavli-bava-metzia-amudim.json (235 amudim) and yerushalmi-bava-metzia-halakhot.json (84 halakhot, D-118), yerushalmi-other-halakhot.json (27 halakhot of 12 other tractates, for older *Yefeh Einayim* pairs) and midrash-sections.json (145 sections, only the lines near a parallel, the rest empty; D-110) = Hebrew lines, read only by audit:quality
│   ├── tosefta-kifshutah/berakhot-pairs.json # Every Tosefta Kifshutah comment on Berakhot that names both Talmuds: pairs, reanchored, corroborated, corroboratedTosefta, rejected (code + reason), deferred (D-084)
│   ├── tosefta-kifshutah/shabbat-pairs.json # The same for his comments on Shabbat, with its pairs to the other live tractates (D-091); pesachim-pairs.json for Pesachim (D-092), eruvin-pairs.json for Eruvin (D-097), yoma-pairs.json for Yoma (D-098), sukkah-pairs.json for Sukkah (D-099), beitzah-pairs.json for Beitzah (D-100), rosh-hashanah-pairs.json for Rosh Hashanah (D-101), taanit-pairs.json for Taanit (D-102), megillah-pairs.json for Megillah (D-105), moed-katan-pairs.json for Moed Katan (D-106), chagigah-pairs.json for Chagigah (D-107), shekalim-pairs.json for Shekalim (D-108), yevamot-pairs.json for Yevamot (D-110), ketubot-pairs.json for Ketubot (D-111), nedarim-pairs.json for Nedarim (D-112), nazir-pairs.json for Nazir (D-113), sotah-pairs.json for Sotah (D-114), gittin-pairs.json for Gittin (D-115), kiddushin-pairs.json for Kiddushin (D-116), bava-kamma-pairs.json for Bava Kamma (D-117), bava-metzia-pairs.json for Bava Metzia (D-118)
│   ├── mareh-hapanim/berakhot-pairs.json # Every comment of Mareh HaPanim on JT Berakhot, in the same lists (D-085, D-086)
│   ├── mareh-hapanim/shabbat-pairs.json  # The same for JT Shabbat, with its pairs to the other live tractates (D-090); pesachim-pairs.json for JT Pesachim (D-092), eruvin-pairs.json for JT Eruvin (D-097), yoma-pairs.json for JT Yoma (D-098), sukkah-pairs.json for JT Sukkah (D-099), beitzah-pairs.json for JT Beitzah (D-100), rosh-hashanah-pairs.json for JT Rosh Hashanah (D-101), taanit-pairs.json for JT Taanit (D-102), megillah-pairs.json for JT Megillah (D-105), moed-katan-pairs.json for JT Moed Katan (D-106), chagigah-pairs.json for JT Chagigah (D-107), shekalim-pairs.json for JT Shekalim (D-108), yevamot-pairs.json for JT Yevamot (D-110), ketubot-pairs.json for JT Ketubot (D-111), nedarim-pairs.json for JT Nedarim (D-112), nazir-pairs.json for JT Nazir (D-113), sotah-pairs.json for JT Sotah (D-114), gittin-pairs.json for JT Gittin (D-115), kiddushin-pairs.json for JT Kiddushin (D-116), bava-kamma-pairs.json for JT Bava Kamma (D-117), bava-metzia-pairs.json for JT Bava Metzia (D-118)
│   ├── berakhot-<range>.yefeh-einayim.json / .resolved-candidates.json / .review.md   # Batch working files
│   ├── mesorat-hashas.audit.json / .md  # Read-only Mesoret HaShas audit report
│   ├── mesorat-hashas/kodashim-pairs.json # Sefaria's Bavli links on Seder Kodashim that Option 1 leaves out: pairs (exact lines, how they were settled) and leftOut (code); references and numbers only (D-103)
│   ├── mh-cache/                        # Other-tractate amudim, William Davidson Hebrew (.json) + English (.en.json)
│   ├── ye-cache/                        # Yefeh Einayim resolver cache; texts/ = Midrash sections the snapshot lacks
│   ├── live-tractates/<tractate>/       # Offline Sefaria link & shape snapshots for all 47 live tractates across all six Sedarim (D-030, D-035, D-036, D-038, D-040, D-042, D-043)
│   └── tk-cache/<tractate>/             # Offline Tosefta Kifshutah snapshots & audit reports (all 33 published Lieberman tractates; D-032, D-035, D-036, D-038, D-040)
├── scripts/
│   ├── check-berakhot.mjs               # Milestone 0 data audit script (counts, coverage, raw snapshot)
│   ├── build-berakhot-data.ts           # Orchestrates build-time strategies + live baseline parallels -> outputs public/data/
│   ├── fetch-live-tractate-links.ts     # Resumable, rate-limited offline link/shape snapshot fetcher for live tractates (D-030, D-035, D-036)
│   ├── build-live-tractate-parallels.ts # Offline baseline + Tosefta Kifshutah parallel builder for all 47 live tractates (D-030, D-032, D-035, D-036, D-038, D-040, D-042, D-043)
│   ├── fetch-tosefta-kifshutah.ts       # Resumable, rate-limited offline TK snapshot fetcher parameterized by --tractate (D-032)
│   ├── mine-tosefta-kifshutah.ts        # Offline TK candidate miner, ±1 snapper, auditor & ParallelEntry generator (D-032)
│   ├── cleanText.ts                     # Re-exports shared pure sanitizer from src/lib/sanitizeSefariaText.ts (D-028)
│   ├── pack-context.mjs                 # Bundles config, docs, src/, scripts/, tests/ to /tmp/bht-context.txt (D-028)
│   ├── rawStore.ts                      # Read-only, offline access to raw/ incl. mh-cache/ and ye-cache/texts/
│   ├── refs.ts                          # Talmud ref parsing, per-section range splitting, ids, Sefaria URLs
│   ├── fetch-shabbat-ye-texts.ts        # Mac-only, rate-limited: Bavli Shabbat 2a–157b + Batch 1b–3 targets and Sefaria indexes (Sifra, Midrash Tanchuma, Mekhilta) -> raw/ye-sources/ (gitignored, never read by the build), the texts for the commentary readings by group (`berakhot`, `mareh-hapanim`, `shabbat-commentary`, `shabbat-cross`, D-081–D-088; `pesachim`, `pesachim-cross`, D-091 – D-093; `eruvin-yoma-sukkah`, D-095, whose second stage finds the pages that the fetched commentaries cite), Shabbat 9b/11a English -> raw/mh-cache/; target titles are Sefaria's exact node names from the saved indexes (D-048–D-058); `seder-nashim`, D-110
│   ├── fetch-phase2-texts.ts            # Only Phase 2 network step: fills mh-cache/ + ye-cache/texts/ (D-026)
│   ├── audit-mesorat-hashas.ts          # Read-only: clusters Bavli-to-Bavli links, writes the audit report
│   ├── score-mesorat-hashas.ts          # Read-only: verbal-overlap buckets for clusters (caches Hebrew in mh-cache/)
│   ├── audit-yefeh-einayim.ts           # Read-only: matches a Yefeh Einayim extraction against the data
│   ├── resolve-yefeh-einayim.ts         # Read-only: proposes exact Sefaria refs for review (currently 2a-5b)
│   ├── audit-catalog-quality.ts         # Offline cross-catalog quality & ±1 alignment diagnostic (npm run audit:quality, D-034); exits 1 on a commentary gate violation (D-078, D-081)
│   ├── lib/
│   │   ├── mesoratClusters.ts           # Pure clustering + Option 1 rule, shared by audit and build
│   │   ├── mesoratLinePairs.ts          # raw/mesorat-hashas/<group>-pairs.json -> single-line links and links whose line was found, both directions (D-103)
│   │   ├── mesoratCredit.ts             # Last step: an entry that Sefaria does not mark as Mesorat HaShas loses that credit and reads "Sefaria link index" (D-103)
│   │   ├── hebrewScoring.ts             # Content-word / phrase-overlap helpers for resolvers & TK miner
│   │   ├── tkProseRefs.ts               # Hebrew prose Yerushalmi citation parser & parallel-marker detector for TK (D-032)
│   │   ├── sefariaHeaders.ts            # Polite Sefaria HTTP headers w/ optional SEFARIA_API_KEY from .env.local (D-040)
│   │   ├── catalogRemediation.ts        # Offline D-034 Tier 1 (adjacent Tosefta dedup, MH intro guard), Tier 2 (±1 snap-rescue) D-039 (±1 split-baraita span expansion) & D-086 / D-091 (REVIEWED_TOSEFTA_SNAPS: off-by-one Tosefta links corrected by name)
│   │   ├── provenanceAttestations.ts    # Multi-source corroboration capture, YE seed matching & fixed-point reverseId symmetrization (D-041)
│   │   ├── liveYefehEinayim.ts          # Yefeh Einayim on live tractates: raw/<tractate>-<pages>.approved.json -> yefeh-einayim pairs + id-exact corroborations (D-048)
│   │   ├── reviewedPairs.ts             # raw/guggenheimer/berakhot-pairs.json -> exact lines, dropped links, and pairs credited to Guggenheimer (D-081); a `reanchored` row may also move the Yerushalmi side with `toYerushalmi` (D-100)
│   │   ├── liveReviewedPairs.ts         # raw/guggenheimer/<tractate>-pairs.json -> the same lists for a live tractate, and Guggenheimer as second witness on pairs that Sefaria does not have (D-087)
│   │   ├── commentaryCitations.ts       # The Bavli pages that Guggenheimer's notes, Mareh HaPanim and Tosefta Kifshutah cite, read from their text; used only by the fetch script (D-095)
│   │   ├── jtCrossPairs.ts              # raw/guggenheimer/jt-<tractate>-other-tractates.json -> the lists of D-087 across tractates, and the links from that Yerushalmi to Bavli Berakhot with a static snippet on the way back (Shabbat, D-088; Pesachim, D-094; Eruvin, D-096; Yoma, D-098; Sukkah, D-099; Beitzah, D-100; Rosh Hashanah, D-101; Taanit, D-102; Megillah, D-105; Moed Katan, D-106; Chagigah, D-107; Shekalim, D-108; Yevamot, D-110; Ketubot, D-111; Nedarim, D-112; Nazir, D-113; Sotah, D-114; Gittin, D-115; Kiddushin, D-116); buildBerakhotRows() does the same for the commentaries (D-092)
│   │   ├── textComparisonPairs.ts       # raw/text-comparison/<tractate>-pairs.json -> parallels that no source names, provenance `text-comparison` (D-099)
│   │   ├── guggenheimerCross.ts         # raw/guggenheimer/jt-berakhot-other-tractates.json -> pairs from Yerushalmi Berakhot to other tractates, and second witnesses on Yefeh Einayim pairs (D-083); buildCrossEntries() is shared with Tosefta Kifshutah
│   │   ├── commentaryPairs.ts           # Applies the hand-read lists of one commentary: pairs, exact lines, cross-tractate pairs, second-source marks (D-084, D-085)
│   │   ├── marehHapanimReviewed.ts      # raw/mareh-hapanim/berakhot-pairs.json -> pairs, exact lines and second-source marks from Mareh HaPanim on JT Berakhot (D-085); raw/mareh-hapanim/<tractate>-pairs.json -> the same for a live tractate (D-090)
│   │   ├── toseftaKifshutahReviewed.ts  # raw/tosefta-kifshutah/berakhot-pairs.json -> pairs, exact lines and second-source marks from Tosefta Kifshutah on Berakhot (D-084); raw/tosefta-kifshutah/<tractate>-pairs.json -> the same for a live tractate (D-091)
│   │   ├── yefehEinayimGate.ts          # raw/yefeh-einayim/audit-gate.json: pinned flagged entries, verified counterparts and verified alignments, for every pair that rests on a commentary; both exceptions on one pair only when the better neighbour is linked to the same Bavli line; a gated pair that the audit cannot measure fails too, D-110 (D-061, D-078, D-081, D-089)
│   │   └── connectionsGraph.ts          # Offline macro book-level 4-corpus ConnectionsGraph generator for connections.json (D-037, D-041)
│   └── strategies/                      # Build-time Strategy Pattern modules
│       ├── strategy.interface.ts
│       ├── talmudPairs.ts               # Shared: one Talmud pair -> entries both ways + reverse ids (+ provenance)
│       ├── companionCommon.ts           # Shared: companion target resolution + snippet building (Tosefta, Midrash, bavli-other, yerushalmi-other)
│       ├── sharedMishnahStrategy.ts     # Pairs Bavli <-> Yerushalmi via primary Mishnah anchors (D-016)
│       ├── directTalmudStrategy.ts      # Direct Bavli Berakhot <-> Yerushalmi Berakhot links
│       ├── toseftaStrategy.ts           # Extracts linked Tosefta passages + 1-line context
│       ├── midrashStrategy.ts           # Extracts linked Midrash passages + 1-line context
│       ├── mesoratHashasStrategy.ts     # Option 1 Mesoret HaShas -> direct-talmud, provenance mesorat-hashas (D-026)
│       └── yefehEinayimStrategy.ts      # Approved Yefeh Einayim batches -> midrash / direct-talmud, provenance yefeh-einayim
├── public/
│   ├── assets/sefaria-badge.png         # Local bundled "Powered by Sefaria" badge (462x240, zero external requests; D-040)
│   ├── fonts/SBL_Hbrw.ttf               # SBL Hebrew, unmodified (D-019) + SBL_Hebrew_LICENSE.txt
│   ├── _redirects                       # Netlify / Cloudflare Pages SPA fallback: /* /index.html 200 (D-023)
│   └── data/
│       ├── manifest.json                # Section lists, edition metadata, licenses, export date
│       ├── coverage.json                # Auto-generated build-time coverage totals across all catalog tractates for /updates (D-033)
│       ├── connections.json             # Auto-generated macro book-level 4-corpus connections graph for /connections (D-037)
│       ├── bavli/                       # One JSON file per amud (2a.json, 2b.json, ...)
│       ├── yerushalmi/                  # One JSON file per halakha (1-1.json, 1-2.json, ...)
│       ├── parallels/                   # Precomputed parallel indexes: bavli-2a.json, yerushalmi-1-1.json, and live-<tractate>-<talmud>-<section>.json (D-029, D-030)
│       └── snippets/                    # Pre-extracted Berakhot Tosefta, Midrash & other-tractate Bavli snippets + 1-line context (live tractates hydrate via SefariaLiveClient.getSnippet, D-030)
├── src/
│   ├── lib/
│   │   ├── sanitizeSefariaText.ts       # Shared pure Sefaria HTML sanitizer, isHadran, inferLiveMishnahFlags (D-012, D-028)
│   │   └── sefariaLiveClient.ts         # Browser Sefaria v3 client + versioned IndexedDB cache & memory fallback (D-028)
│   ├── core/
│   │   ├── types.ts                     # Shared TypeScript interfaces (RefRange, ParallelEntry, Section w/ isLive, etc.)
│   │   ├── paths.ts                     # public/data/ file-naming rules shared by pipeline and repository
│   │   ├── refRange.ts                  # parseRef() + rangesOverlap() for URLs and golden-set matching
│   │   ├── hebrewDiff.ts                # Pure phrase-anchored Hebrew word diff (leading ו- equiv., orthographic preservation, orphan guard, ±4 transposition; D-020, D-039) + pipeline LCS helpers
│   │   ├── hebrewNumerals.ts            # Gematria in Sefaria style (א׳, י״א, ט״ו), shared by pipeline and UI (D-022)
│   │   ├── repositories/
│   │   │   ├── repository.interface.ts  # Async data-access contract (tractate-aware)
│   │   │   ├── staticJsonRepository.ts  # Curated static JSON loader from public/data/
│   │   │   └── hybridTextRepository.ts  # Composes StaticJsonRepository (curated) + SefariaLiveClient (live, D-028)
│   │   └── parallelService.ts           # Reads precomputed parallel indexes & hydrates target passages; HIDDEN_PROVENANCE switch
│   ├── app/                             # UI wiring (no rendering of text)
│   │   ├── DataProvider.tsx             # Wires HybridTextRepository + ParallelService; useSection/useMarginSpans/useTractateSections/useCoverage/useConnections
│   │   ├── urlState.ts                  # Routes: `/`, `/updates`, `/connections`, `/about` (navigatePage), `/<talmud>/<tractate>/<section>`, legacy Berakhot normalization, reserved ?compare= (D-028, D-031, D-033, D-037, D-109)
│   │   ├── preferences.ts               # localStorage display mode, hidden categories, interface language (D-018, D-022)
│   │   ├── i18n.ts                      # English/Hebrew UI dictionary, useI18n(), tractate-aware location + citation labels (D-022, D-028)
│   │   ├── tractates.ts                 # 48-tractate Shas catalog (11/11 Zeraim + 12/12 Moed + 7/7 Nashim + 8/8 Nezikin + 9/9 Kodashim + 1/1 Tohorot), curated set, single-Talmud (Yerushalmi-only & Bavli-only), bavliFirstAmud (Tamid 25b) & Lieberman TK boundary helpers, verified section shapes (D-024–D-043)
│   │   ├── SiteAnalytics.tsx            # Vercel Web Analytics on the deployed site only: page views follow the parsed route, one for each daf or halakha, without the query
│   │   ├── homePreview.ts               # Bundled Home preview data for four passages (Shabbat 39a, Berakhot 33b, Shabbat 149b, Berakhot 30a): verbatim Hebrew and English excerpts with their editions, whole built entries, lowOverlap as in the reader, amud counts & reader paths (zero external and zero data requests on `/`, D-044, D-045, D-082)
│   │   ├── shasCatalog.ts               # Complete 6-Seder / 48-tractate Bavli & Yerushalmi catalog for /updates roadmap checklist (D-033); COMMENTARY_TRACTATES = the tractates read in full against Guggenheimer, Mareh HaPanim and Tosefta Kifshutah (D-098)
│   │   ├── indexProgress.ts             # How much of the Shas each index covers, from coverage.json and COMMENTARY_TRACTATES: the one source of the counts on /updates and /about (D-109)
│   │   ├── editions.ts                  # Edition titles and licenses as /about lists them, joined from the data manifest (D-109)
│   │   ├── categories.ts                # Badge shapes, colours, Hebrew glyphs incl. target-aware ב/י, and the letters of the legends on /about and /updates (names live in i18n.ts)
│   │   ├── scrollAnchor.ts              # Keeps the visible line in place on Bilingual/Hebrew toggle
│   │   ├── parallelDiff.ts              # Primary span vs open parallel -> per-line diff marks (D-020)
│   │   └── useMediaQuery.ts             # Desktop split vs mobile drawer (768px)
│   ├── components/
│   │   ├── SafeHtml.tsx                 # The only HTML renderer (dompurify: b, i, em, strong, br); SafeDiffHtml for diff marks
│   │   ├── CategoryBadge.tsx            # Shape + Hebrew letter badge; one baseline per letter, so that its ink is centred in the shape (D-109)
│   │   ├── ProvenanceBadges.tsx         # Source line on every parallel: Sefaria link index (+ link type) / Shared Mishnah mapping, "via …" curated credits, multi-source badges with clickable TK links (D-027, D-032, D-041, D-046)
│   │   ├── SectionNotes.tsx             # Quiet text notes only ("No mapped parallels", "hidden by your filters"); never parallel buttons (D-046)
│   │   ├── HomeScreen.tsx               # Home Screen at `/`: shared header, dark ink band (headline, one-row Talmud-filtered picker), reader preview, famous passages, shared footer (D-031, D-033, D-037, D-044, D-109)
│   │   ├── HomePreviewCard.tsx          # Working static preview of the reader on `/`: a tab list of four passages, each beside its parallel (Berakhot 30a keeps its four parallels); every rail row live, source line per parallel, Bilingual / Hebrew / Diff with the reader's diff (D-044, D-045, D-082)
│   │   ├── UpdatesPage.tsx              # Updates & Roadmap at `/updates`: stat strip, What’s live / Coming next, Commentaries read in full (D-098), collapsible Coverage by Seder; reads coverage.json & shasCatalog.ts (D-033, D-045)
│   │   ├── ConnectionsPage.tsx          # Macro Book-Level Connections Explorer at `/connections` (pure SVG 4-corpus ring + inspector; D-037)
│   │   ├── TopBar.tsx                   # Clickable brand home link, Talmud switcher, dynamic location picker, Prev/Next, icon filters, display toggle, ע / E switch, tractate picker (D-024, D-031)
│   │   ├── ReaderPane.tsx               # Primary reading column with Mesoret HaShas margin rail; ends at the Prev/Next row, no attribution footer (D-047)
│   │   ├── MarginRail.tsx               # Source icons + vertical span brackets (44px mobile tap targets); whole-section badges at the top beside line 1, no bracket (D-046)
│   │   ├── SegmentRow.tsx               # Stacked RTL Hebrew above LTR English with highlight state
│   │   ├── CompanionPane.tsx            # Right-hand 50/50 split window (desktop) / half-height bottom drawer (mobile); provenance credit, and the dibbur hamatchil above the passage; no notes (D-081)
│   │   ├── ParallelCard.tsx             # Preview card or expanded passage with muted 1-line context + Sefaria link
│   │   ├── SiteHeader.tsx               # The one header of Home, /connections, /updates and /about: wordmark, Connections · Updates · About, ע · E; SiteLink and inApp for in-app links (D-109)
│   │   ├── SiteFooter.tsx               # The one footer of the same pages: "Texts and links courtesy of Sefaria" and the badge (D-109)
│   │   ├── SitePageFrame.tsx            # Header, title, subtitle and footer of /connections, /updates and /about, on one 1200px column (D-109)
│   │   └── AboutPage.tsx                # About at `/about` (D-109, in place of the modal of D-021): what the site does, how parallels are found with the "Read so far" table, and the full Sefaria sources & licenses: non-affiliation, badge, CC-BY links notice + usage guidelines, William Davidson (CC-BY-NC, non-commercial), Guggenheimer and *Tosefta Kifshutah* (CC-BY, D-081), *Mareh HaPanim*, all used companion editions, snapshot date (D-047)
│   ├── App.tsx                          # URL-driven layout and double-window state
│   ├── index.css                        # Tailwind import, fonts, colour tokens
│   └── main.tsx
├── index.html
├── vite.config.ts                       # React + Tailwind plugins; Vitest config
├── vercel.json                          # SPA fallback: rewrite every path to /index.html (D-023)
└── tests/
    ├── goldenSet.json                   # 15 domain-expert verified parallels + expected lanes / expected-gap status
    ├── goldenSet.test.ts                # Validates the 15 golden entries through repository + service
    ├── dataLayer.test.ts                # StaticJsonRepository + ParallelService contract tests
    ├── guggenheimerCross.test.ts        # Guggenheimer on other tractates: the four lists, exact lines, snippets with editions, reverse entries, second witnesses (D-083)
    ├── hebrewDiff.test.ts               # Diff normalization, leading-waw/orthographic rules, Moed Katan 7b:6-7 vs Tosefta Negaim 8:7, Berakhot pairs, low-overlap guard (D-020, D-039)
    ├── homePreview.test.ts              # Home preview vs built data and editions: whole entries, links, sources, counts, verbatim Hebrew and English excerpts, and highlighting that matches the full pair in the reader (D-045, D-082)
    ├── liveReviewedPairs.test.ts        # Guggenheimer inside Shabbat (D-087), Pesachim (D-093) and Eruvin (D-095): the five lists as built, who is credited, every Yefeh Einayim citation inside its narrowed link, no whole-page link inside Pesachim or Eruvin, the corrected Sefaria lines, and the parallels that no source names, only on their approved lines
    ├── commentaryCitations.test.ts      # Page references found in the notes and in the two Hebrew commentaries (D-095)
    ├── jtCrossPairs.test.ts             # JT Shabbat (D-088), JT Pesachim (D-094) and JT Eruvin (D-096) and other tractates: the five lists as built, who is credited, no whole-page link left from JT Pesachim or JT Eruvin, the pairs that must stay as they were, the `yerushalmi-other` snippets, their labels and their reverse entries
    ├── toseftaKifshutahReviewed.test.ts # Tosefta Kifshutah on Berakhot: all 245 comments settled, pairs and marks on both sides, no new Tosefta target (D-084)
    ├── marehHapanimReviewed.test.ts    # Mareh HaPanim on JT Berakhot: all 389 comments settled, pairs and marks on both sides, JT 1:2:6 on Tosefta 1:2, no new Tosefta target (D-085, D-086)
    ├── liveMarehHapanim.test.ts        # Mareh HaPanim on JT Shabbat: all 328 comments settled, pairs and marks on both sides, Yefeh Einayim and Tosefta counts unchanged (D-090)
    ├── liveToseftaKifshutah.test.ts    # Tosefta Kifshutah on Shabbat: all 530 comments settled, pairs and marks on both sides, the four corrected Tosefta links, Yefeh Einayim and Tosefta counts unchanged (D-091)
    ├── livePesachimCommentaries.test.ts # Mareh HaPanim (145 comments) and Tosefta Kifshutah (296) on Pesachim: all settled, pairs, narrowed links and marks on both sides, the two Berakhot snippets, Yefeh Einayim and Tosefta counts unchanged (D-092)
    ├── liveEruvinCommentaries.test.ts  # Mareh HaPanim (212 comments) and Tosefta Kifshutah (286) on Eruvin: all settled, pairs and marks on both sides, 1:3:3 on Mareh HaPanim, the four parallels that are not built, Berakhot, Yefeh Einayim and Tosefta links unchanged (D-097)
    ├── liveYomaCommentaries.test.ts    # Mareh HaPanim (150 comments) and Tosefta Kifshutah (201) on Yoma: all settled, pairs and marks on both sides, Yefeh Einayim and Tosefta counts unchanged (D-098)
    ├── liveSukkahCommentaries.test.ts  # The same for Mareh HaPanim (90 comments) and Tosefta Kifshutah (122) on Sukkah, and the five links with Bavli Berakhot (D-099)
    ├── liveBeitzahCommentaries.test.ts # The same for Mareh HaPanim (92 comments) and Tosefta Kifshutah (161) on Beitzah, and the pages that waited for a fetch (D-100)
    ├── liveRoshHashanahCommentaries.test.ts # The same for Mareh HaPanim (54 comments) and Tosefta Kifshutah (69) on Rosh Hashanah, and the five links with Bavli Berakhot (D-101)
    ├── liveTaanitCommentaries.test.ts # The same for Mareh HaPanim (55 comments) and Tosefta Kifshutah (98) on Taanit, and the thirty links with Bavli Berakhot (D-102)
    ├── liveMegillahCommentaries.test.ts # The same for Mareh HaPanim (106 comments) and Tosefta Kifshutah (120) on Megillah, and the eleven links with Bavli Berakhot (D-105)
    ├── liveMoedKatanCommentaries.test.ts # The same for Mareh HaPanim (49 comments) and Tosefta Kifshutah (67) on Moed Katan, and the seven links with Bavli Berakhot (D-106)
    ├── liveChagigahCommentaries.test.ts # The same for Mareh HaPanim (62 comments) and Tosefta Kifshutah (116) on Chagigah, which has no link with Bavli Berakhot (D-107)
    ├── liveShekalimCommentaries.test.ts # The same for Mareh HaPanim (84 comments) and Tosefta Kifshutah (76) on Shekalim, and the three links with Bavli Berakhot (D-108)
    ├── liveYevamotCommentaries.test.ts  # The same for Mareh HaPanim (231 comments) and Tosefta Kifshutah (284) on Yevamot, and its links with Bavli Berakhot (D-110)
    ├── liveKetubotCommentaries.test.ts  # The same for Mareh HaPanim (279 comments) and Tosefta Kifshutah (279) on Ketubot, and its links with Bavli Berakhot (D-111)
    ├── siteAnalytics.test.tsx           # Vercel Web Analytics: one page view for each daf or halakha, no query sent, one script from the site itself, nothing outside the deployed site
    ├── sitePages.test.tsx               # The pages around the reader: one header and footer on all four, /about on a direct load, its counts from the data of /updates, all editions and licenses, Hebrew without Latin letters (D-109)
    ├── mesoratLinePairs.test.ts         # Mesorat HaShas on Kodashim: Sefaria's links and lines, the word test, both directions, the credit (D-103)
    ├── i18n.test.ts                     # Dictionary completeness, no English in Hebrew strings, numerals, Hebrew citations
    ├── ui.test.tsx                      # Reader behaviour in jsdom (RTL, rail, pills, pivot, drawer, prefs)
    ├── uiBoundary.test.ts               # Components never fetch / reach Sefaria / bypass SafeHtml
    ├── setup.ts
    ├── helpers/inMemoryData.ts          # Builds public/data in memory for data-layer tests
    ├── phase2.test.ts                   # Mesoret HaShas Option 1, Yefeh Einayim batches, provenance, visibility (D-026, D-027)
    ├── sanitizeSefariaText.test.ts      # Pure Sefaria HTML sanitizer, Hadran & live Mishnah marker inference (D-028)
    ├── sefariaLiveClient.test.ts        # Live v3 parsing, Google Translate filter, IndexedDB cache/fallback (D-028), repeated requests (D-103)
    ├── hybridRepository.test.ts         # Static Berakhot vs live tractate routing, snippet fallback & D-005 zero-link-fetch guarantee (D-028–D-030)
    ├── liveBaselineParallels.test.ts    # Offline verification of all 47 live tractates' baseline parallels & zero dangling reverseIds (D-030, D-035, D-036, D-038, D-040, D-042, D-043)
    ├── liveYefehEinayim.test.ts         # Shabbat 2a–157b Yefeh Einayim (batches 2a-11b, 11b-26a, 26a-38b, 39a-49b, 50a-54a, 55a-68a, 68b-80a, 80b-98b, 99a-121b, 121b-129b, 129b-142b, 142b-157b; one block per later batch): rows trace to one seed row, provenance + reverse symmetry, id-exact corroborations on both sides (no pair or credit repeated across batches), bavli-other reverses with HE+EN snippets, 2/48 complete, Berakhot and Shabbat (D-048–D-059, D-061 – D-081); held rows are tracked in the TASKS.md ledger and each review file's "Ledger buckets" (D-060)
    ├── auditGate.test.ts                # Zero editorial prose in public/data, src and the batches; reviewed Berakhot pairs; the commentary audit gate (D-061, D-081, D-089)
    ├── toseftaKifshutah.test.ts         # Offline verification of TK parallels, clickable provenance & zero prose across all 33 Lieberman tractates (D-032, D-035, D-036, D-038, D-040)
    ├── catalogQuality.test.ts           # Cross-catalog symmetry, 0 exact/±1 Tosefta collisions, MH stub, Tier 2 snap-rescue & D-039 split-baraita span expansion invariants (D-034, D-039)
    └── pipeline.test.ts                 # Range normalization, deduplication, footnote stripping, and boundary checks
```

## 3. Core Design Patterns

### A. Build-Time Strategy Pattern (scripts/strategies/)

Rather than running heavy link-discovery logic in the browser, all parallel sources run as modular strategies during the build pipeline and merge into a single precomputed index per section:

- **MVP Active Strategies:**

  - SharedMishnahStrategy: Connects Bavli Berakhot and Yerushalmi Berakhot Mishnah spans strictly via Sefaria's Mishnah-to-Talmud links (accepting both mishnah in talmud and related passage), never by matching chapter/halakha numbers. Also computes each segment's isMishnah flag.

  - DirectTalmudStrategy: Extracts direct Gemara-to-Gemara links where **both ends** belong to Berakhot (Bavli Berakhot <-> Yerushalmi Berakhot).

  - ToseftaStrategy: Extracts Berakhot-linked Tosefta passages and writes each target passage plus 1 line of context before and after into public/data/snippets/.

  - MidrashStrategy: Extracts Berakhot-linked Midrash passages and writes each target passage plus 1 line of context before and after into public/data/snippets/.

- **Phase 2 Strategies (D-026; live in the reader since D-027):**

  - Phase 2 strategies emit into the four existing categories and tag each entry with `provenance` (how the link was found); Sefaria-graph entries omit it.

  - MesoratHashasStrategy (`direct-talmud`, provenance `mesorat-hashas`): Bavli-to-Bavli parallel sugyot (Option 1 clusters from scripts/lib/mesoratClusters.ts). Within-Berakhot clusters become pivotable pairs; other tractates become `bavli-other` companion snippets (target lines whole + 1 line of context, William Davidson Hebrew/English from raw/mh-cache/). For all 156 pairs, which target the 36 live Bavli catalog tractates (`Shabbat`–`Chagigah`, `Yevamot`–`Kiddushin`, `Bava Kamma`–`Horayot`, `Zevachim`–`Tamid`, `Niddah`), the build also emits precomputed reverse entries (`parallels/live-<tractate>-bavli-<amud>.json`, 141 sections) and sets `reverseId` on both directions so readers can pivot in-app (D-029, D-035, D-038, D-040, D-042, D-043); since D-043 no cross-tractate link is left one-way, and the one-way path (`reverseId: null`) remains only as a safeguard.

  - Live-tractate Yefeh Einayim (D-048, `scripts/lib/liveYefehEinayim.ts`, called from `buildData()` after the live baseline): reads raw/<tractate>-<pages>.approved.json (every tractate but Berakhot). Net-new Talmud targets (any Yerushalmi tractate, Yerushalmi Berakhot, or another Bavli tractate) become pairs with matching reverseId via `pairEntries()`; Midrash targets become index-only live entries with Sefaria's `heRef`. `corroborations` name an existing entry id; `attachLiveYefehEinayimCorroborations()` adds `yefeh-einayim` to `alsoAttestedBy` after validation, and `symmetrizeCorroboratingAttestations()` mirrors it onto the reverse. `raw/yefeh-einayim/progress.json` marks each tractate complete or in progress for coverage.json (`sources.yefehEinayim.progress`, `totals.bySource.yefehEinayim.inProgress`). A reverse whose source is curated Yerushalmi Berakhot needs the Shabbat amud's Hebrew + English in `raw/mh-cache/` (D-049: 3a, 9b, 11a; D-051: 30a, 32b, 34b, 35b; D-052: 24a; D-054: 40b, 49a); verification texts in `raw/ye-sources/` are gitignored and never read. Several batch files per tractate are read together (Shabbat: `shabbat-2a-11b`, `shabbat-11b-26a`, `shabbat-26a-38b`, `shabbat-39a-49b`, `shabbat-50a-54a`, `shabbat-55a-68a`, D-050, D-051, D-054, D-056, D-058); a batch is named by its printed pages, while `progress.json` `pages` follows the Sefaria amud of its last entry (D-056); a Midrash target with a complex Sefaria title ("Midrash Tanchuma, Beha'alotcha") files under its book (D-051); a corroboration without local target text is allowed only on an existing link from the anchor line to the exact cited section. Tosefta targets can only corroborate an existing entry; they never become new live entries (D-052). A Midrash target under a complex title ("Mekhilta DeRabbi Yishmael, Tractate Pischa") files under its book the same way (D-053). A Bavli pair may target another amud of the same tractate (Shabbat 46b:4 ↔ 157a:5); its reverse is also a Yefeh Einayim entry on that tractate (D-054). Totals at D-112: 60,240 parallels, 968 Yefeh Einayim (646 on Shabbat, 2a–157b; Berakhot and Shabbat complete, 2/48), 177 held (21 unreadable / 156 mismatch / 0 re-check), 343 recorded only, 8,763 data files, 828 tests.
  - Parallels that no source names (D-099, `scripts/lib/textComparisonPairs.ts`, called from `buildData()` after the lists of the commentaries): each row of `raw/text-comparison/<tractate>-pairs.json` gives the lines of both sides and the decision that approved it. The file is named for the Yerushalmi, and the Bavli side may be another tractate (D-100, through `applyPairListsByBook()`). The pair has provenance `text-comparison`, no `provenanceRef` and no `provenanceUrl`. The build fails if any source already gives it. A pair with Bavli Berakhot goes through `buildTextComparisonBerakhotPairs()`, with a static snippet on the way back (D-102). The audit gate holds these pairs to its strict limits; a low-overlap one needs its own row, whose citation says that it rests on the comparison of the texts (D-101). `sources.textComparison` (coverage.json) and `byProvenance.textComparison` (connections.json) are optional keys. The reader shows "via text comparison" and `/connections` has a filter for it.
  - Guggenheimer on other tractates (D-083, `scripts/lib/guggenheimerCross.ts`, called from `buildData()`): `pairs` become `bavli-other` entries on Yerushalmi Berakhot with a static snippet (Hebrew + English from `raw/mh-cache/`, whole range, never truncated) and a reverse entry on the live Bavli amud; a range that crosses the page opens its first amud, and each of its amudim points back. `attested` adds `guggenheimer` to `alsoAttestedBy` on an existing Yefeh Einayim pair, on both sides. `rejected` and `deferred` build nothing. The build fails on a rejection without a code and a reason, a line outside the catalog, or an `attested` pair that Yefeh Einayim does not give in both directions.
  - Guggenheimer inside a live tractate (D-087, `scripts/lib/liveReviewedPairs.ts`, called from `buildData()` after span expansion and before the final merge): `applyLiveReviewedPairs()` reads every `raw/guggenheimer/<tractate>-pairs.json` (all but Berakhot) and applies `reanchored`, `dropped` and `added` through `applyPairLists()` with the corpora of that tractate. `attachLiveGuggenheimerAttestations()` then adds `guggenheimer` to `alsoAttestedBy` on the `attested` pairs, on both sides; the build fails if such a pair does not come from Yefeh Einayim, Tosefta Kifshutah or Mareh HaPanim (D-093). `rejected` builds nothing. Yefeh Einayim corroborations name an entry id, so narrowing a link means giving its new id in `raw/<tractate>-<pages>.approved.json`; a stale id fails the build. A new tractate needs only its own file.
  - A live Yerushalmi and other Bavli tractates (Shabbat, D-088; Pesachim, D-094; Eruvin, D-096; Yoma, D-098; Sukkah, D-099; Beitzah, D-100; Rosh Hashanah, D-101; Taanit, D-102; Megillah, D-105; Moed Katan, D-106; Chagigah, D-107; Shekalim, D-108; Yevamot, D-110; Ketubot, D-111; Nedarim, D-112; `scripts/lib/jtCrossPairs.ts`, called from `buildData()` after span expansion and before the final merge): `applyJtCrossPairs()` groups the rows of each `raw/guggenheimer/jt-<tractate>-other-tractates.json` (all but Berakhot) by Bavli tractate and applies each group through `applyPairLists()` with the corpora of its two tractates. `buildJtBerakhotPairs()` builds each row of `berakhot` as Sefaria's own link: the build fails if the link is not in `raw/live-tractates/<tractate>/links/`. `toYerushalmi` names the segment where the range of the link is wider (D-102). A row of `added` on Bavli Berakhot is built in the same way and credited to him (D-094). The live halakha points at the Bavli Berakhot line, and the Berakhot line points back as `yerushalmi-other` with a static snippet from `raw/jt-cache/` (whole range, never truncated). In the reader such a target counts as Yerushalmi in the badge, the label and the filter, and its card opens the live halakha. `rejected` builds nothing.
  - Tosefta Kifshutah read by hand (D-084, `scripts/lib/toseftaKifshutahReviewed.ts`, called from `buildData()`): `pairs` inside Berakhot and `reanchored` go through `applyPairLists()` (shared with Guggenheimer's `reviewedPairs.ts`), and `pairs` with another tractate go through `buildCrossEntries()`. `corroborated` and `corroboratedTosefta` add `tosefta-kifshutah` to `alsoAttestedBy` on every entry of an existing pair. The build fails on a row that matches no built pair, a pair that is already linked, or a pair that names him already. The automatic pass over the 33 tractates (D-032) is unchanged. Lieberman wrote no volume on Avodah Zarah, Chullin, Menachot or Niddah, so `totals.bySource.toseftaKifshutah.tractates` counts only his own 33.
  - Tosefta Kifshutah on a live tractate (D-091): `readLiveTkReviewed()` takes each `raw/tosefta-kifshutah/<tractate>-pairs.json`. `applyLiveTkPairs()` runs after `applyLiveMhpPairs()` and works in the same way. `attachLiveTkAttestations()` runs last, over the curated and the live entries together, because a pair with Bavli Berakhot has its two sides in different files.
  - Mareh HaPanim read by hand (D-085, `scripts/lib/marehHapanimReviewed.ts`, called from `buildData()` after Tosefta Kifshutah): the same lists and the same build steps, both in `scripts/lib/commentaryPairs.ts`. Provenance `mareh-hapanim`, with `provenanceRef` "Mareh HaPanim on Jerusalem Talmud Berakhot <chapter>:<halakhah>:<segment>:<comment>". He is an independent witness, so `corroborated` may name any pair, one that Sefaria links included. `sources.marehHapanim` (coverage.json) and `byProvenance.marehHapanim` (connections.json) are optional keys, like `guggenheimer`. A range that crosses the page opens at its first amud, so a pair names the line that holds the substance (D-086).
  - Mareh HaPanim on a live tractate (D-090): `readLiveMhpReviewed()` takes each `raw/mareh-hapanim/<tractate>-pairs.json`. `applyLiveMhpPairs()` runs after `applyJtCrossPairs()` and before the final merge, and applies the rows one Bavli tractate at a time through `applyPairListsByBook()` in `jtCrossPairs.ts`, so one file holds the pairs inside the tractate and those to the other live tractates. `attachLiveMhpAttestations()` adds his marks after the merge, on the curated Berakhot side too (D-094). A build fails on a row that matches no built pair. A pair with Bavli Berakhot, which is curated, is left out of these steps and built apart (D-092).
  - Pairs of a commentary with Bavli Berakhot (D-092): `buildLiveMhpBerakhotPairs()` and `buildLiveTkBerakhotPairs()` pass the `pairs` rows whose Bavli side is Berakhot to `buildBerakhotRows()` in `jtCrossPairs.ts`, which D-088 uses too. The live halakha points at the Berakhot line, and the Berakhot line points back as `yerushalmi-other` with a static snippet. The halakha must be in `raw/jt-cache/` in Hebrew and English, or the build fails.
  - Tosefta links corrected by name (D-086, `applyReviewedToseftaSnaps()` in `scripts/lib/catalogRemediation.ts`, after span expansion): a Sefaria link that is one halakhah off, but that the D-034 gate leaves alone because the wrong halakhah shares a few words, moves to the halakhah read by hand. It stays a baseline link. The build fails if the row matches no link or if the new halakhah does not fit clearly better.
    - A row may name the words of the case in both texts (`quote`, D-091), for a segment that is too long for that score. The words must be in the segment and in the new halakhah, must not be in the old one, and the score must still rise. Rows without `quote` keep the limits of D-086. A live link takes its text from `raw/tk-cache/` and gets no static snippet.
  - YefehEinayimStrategy (provenance `yefeh-einayim`): Reads human-approved raw/berakhot-*.approved.json batches, keeps sourceAnchor (dibbur hamatchil), refuses any prose note (D-081), files Midrash targets under `midrash` as companion snippets and Yerushalmi targets under `direct-talmud` as pivotable pairs (reverse Yerushalmi -> Bavli links computed at build time).

  - scripts/fetch-phase2-texts.ts fills raw/mh-cache/ and raw/ye-cache/texts/ once (rate-limited, cached); the build itself stays offline.

  - **Reader visibility:** `HIDDEN_PROVENANCE` in `src/core/parallelService.ts` lists sources kept out of the reader. It is empty since D-027; adding a provenance hides all its entries again, and `new ParallelService(repo, { hiddenProvenance })` overrides it.

**Phase 2 Live-API Honesty Rule:** Precomputed parallel indexes stay precomputed even in Phase 2. Only primary text loading may optionally swap to the live Sefaria API via a SefariaApiRepository, keeping badge/icon rendering instant and avoiding dozens of live network round trips per amud.

### B. Async Per-Section Repository Pattern (src/core/repositories/)

Loading one JSON file per section from public/data/ keeps the initial bundle tiny and matches the exact async shape a future live Sefaria API client will use.

```ts
export interface TextRepository {
  getManifest(): Promise<DataManifest>;
  getSection(talmud: 'bavli' | 'yerushalmi', sectionId: string, tractate?: TractateId): Promise<Section | null>;
  getParallelsForSection(talmud: 'bavli' | 'yerushalmi', sectionId: string, tractate?: TractateId): Promise<ParallelEntry[]>;
  getSnippet(snippetId: string, opts?: SnippetOptions): Promise<ExternalSnippet | null>;
  getSectionsForTractate?(talmud: 'bavli' | 'yerushalmi', tractate: TractateId): Promise<SectionSummary[]>;
  getCoverage?(): Promise<CoverageReport | null>;
  getConnections?(): Promise<ConnectionsGraph | null>;
}
```

### C. Deduplication, Grouping & Counting Rules

- **Canonical Target Identity:** Two matches are considered duplicates only if they share the exact same targetRef (same book, section, and segment range).

- **Grouping Precedence:** Parallels are grouped into four display categories: Shared Mishnah, Direct Talmud, Tosefta, Midrash. Curated sources (Mesoret HaShas, Yefeh Einayim) are provenance within these, not extra groups (D-026). If two strategies point to the exact same targetRef, merge them into a single card placed in the highest-priority group (Direct Talmud > Shared Mishnah) while displaying all source badges on that card; a pair Sefaria's graph already has keeps provenance 'sefaria'.

- **Margin Icon Display:** The margin rail displays one icon per active category present on a span (with a subtle superscript count only if that category has 2+ distinct target passages on that span), anchored to the first segment of sourceRef with a faint vertical bracket down to sourceRef.endSegment.

## 4. Data Schemas (Range-Aware Bilingual JSON)

### A. Canonical Reference Range (RefRange)

Supports a single line, a multi-line span, or a whole section (future-proofing for Sefaria spans and Yefeh Einayim halakha pointers):

```ts
// The four reader categories (one filter pill each). Curated sources are provenance, not categories (D-026).
export type ParallelCategory =
  | 'shared-mishnah'
  | 'direct-talmud'
  | 'tosefta'
  | 'midrash';

// How a parallel was found. Omitted on an entry = 'sefaria' (Sefaria's link graph).
export type Provenance = 'sefaria' | 'mesorat-hashas' | 'yefeh-einayim';

// 'bavli-other': a passage in another Bavli tractate, shown as a companion snippet (Mesoret HaShas, D-026).
// 'yerushalmi-other': the same for another Yerushalmi tractate, from a page of Bavli Berakhot (D-088).
export type CompanionCorpus = 'tosefta' | 'midrash' | 'bavli-other' | 'yerushalmi-other';

export interface RefRange {
  corpus: 'bavli' | 'yerushalmi' | CompanionCorpus;
  book: string;            // e.g. "Berakhot", "Jerusalem Talmud Berakhot", "Tosefta Berakhot", "Megillah"
  sectionId: string;       // e.g. "2a", "1:1"
  startSegment?: number;   // Omit if pointing to an entire section/halakha
  endSegment?: number;     // Equals startSegment for a single line
  canonicalRef: string;    // e.g. "Berakhot 2a:1-5" or "Jerusalem Talmud Berakhot 1:1:1"
  heRef?: string;          // Companion targets only: Sefaria's Hebrew citation, e.g. "בראשית רבה מ״ו:ג׳" (D-022)
}
```

Within the precomputed parallel index, Berakhot is the curated `bavli`/`yerushalmi` tractate; other Bavli tractates referenced by Berakhot Mesoret HaShas appear as `bavli-other` companion snippets. For primary reading, `Section.tractate` is a `string`, `Section.editions.en` may be `Edition | null` when no non-machine English translation exists, and live-fetched sections carry `isLive: true` (omitted on static JSON files in `public/data/`, D-028).

### B. Per-Section Text File (public/data/bavli/2a.json, public/data/yerushalmi/1-1.json)

```json
{
  "talmud": "bavli",
  "tractate": "Berakhot",
  "sectionId": "2a",
  "displayTitle": "Berakhot 2a",
  "hebrewTitle": "ברכות ב׳ א",
  "prevSectionId": null,
  "nextSectionId": "2b",
  "editions": {
    "he": { "versionTitle": "William Davidson Edition - Vocalized Aramaic", "license": "CC-BY-NC" },
    "en": { "versionTitle": "William Davidson Edition - English", "license": "CC-BY-NC" }
  },
  "segments": [
    {
      "id": "Berakhot 2a:1",
      "index": 1,
      "isMishnah": true,
      "kind": "text",
      "he": "מֵאֵימָתַי קוֹרִין אֶת שְׁמַע בְּעַרְבִין...",
      "en": "<b>From when does one recite <i>Shema</i> in the evening?</b>..."
    }
  ]
}
```

### C. Precomputed Parallel Index (public/data/parallels/bavli-2a.json)

```json
[
  {
    "id": "p-b-2a.1_5--y-1.1.1",
    "sourceRef": {
      "corpus": "bavli",
      "book": "Berakhot",
      "sectionId": "2a",
      "startSegment": 1,
      "endSegment": 5,
      "canonicalRef": "Berakhot 2a:1-5"
    },
    "targetRef": {
      "corpus": "yerushalmi",
      "book": "Jerusalem Talmud Berakhot",
      "sectionId": "1:1",
      "startSegment": 1,
      "endSegment": 1,
      "canonicalRef": "Jerusalem Talmud Berakhot 1:1:1"
    },
    "category": "shared-mishnah",
    "sources": ["shared-mishnah"],
    "linkTypes": ["mishnah in talmud", "related passage"],
    "note": "Mishnah Berakhot 1:1",
    "sourceAnchor": null,
    "sefariaUrl": "https://www.sefaria.org/Jerusalem_Talmud_Berakhot.1.1.1",
    "reverseId": "p-y-1.1.1--b-2a.1_5",
    "snippetId": null
  }
]
```

`reverseId` (Berakhot Talmud targets only) is the entry pointing back from the target, used by the pivot flow. `snippetId` (companion targets only: Tosefta, Midrash, `bavli-other`, `yerushalmi-other`) is the key for `getSnippet()`. Segments with `kind: "hadran"` are chapter-end dividers (D-015).

Curated/mined entries add provenance metadata (D-026, D-032): an optional `"provenance"` (`"mesorat-hashas"`, `"yefeh-einayim"`, `"tosefta-kifshutah"`, `"mareh-hapanim"`, or `"guggenheimer"`, omitted for Sefaria-graph entries); for Yefeh Einayim, `"sourceAnchor"` (the dibbur hamatchil, on the Bavli-anchored direction only); and for Tosefta Kifshutah, Mareh HaPanim and Guggenheimer, structured `"provenanceRef"` (e.g. `"Tosefta Kifshutah on Pesachim 1:1:2"`) and `"provenanceUrl"` (direct Sefaria link rendered as a clickable credit in both `CompanionPane` and `ParallelCard`, with zero commentary text stored). For example, a Yefeh Einayim Midrash entry has `"category": "midrash"`, `"provenance": "yefeh-einayim"`, `"sourceAnchor": "דא\"ר אחא"` and a `snippetId`; an other-tractate Mesoret HaShas entry has `"category": "direct-talmud"`, `"provenance": "mesorat-hashas"`, a `targetRef` with `"corpus": "bavli-other"`, `"reverseId": null` (a target outside the catalog; none remain since all 48 Shas tractates are in it, D-043) and a `snippetId`.

No editorial prose (D-081): an entry holds references, sources and ids only. `"note"` is a bare Mishnah reference or `null`. The `contrast` and `noteHe` fields of D-078 are gone, and the build refuses a reviewed batch that has a note.

Reviewed Berakhot pairs (D-081): `applyReviewedPairs()` runs after span expansion. `reanchored` moves a link to the exact Bavli lines, `dropped` removes a link and gives its code (`wrong-page`, `not-a-parallel`, `duplicate`) and reason, and `added` makes a pair credited to Guggenheimer. He is never listed in `alsoAttestedBy` on a pair that Sefaria already links. The build fails on a row that matches no link.

Multi-source corroboration (D-041): one canonical `ParallelEntry` is kept per parallel pair, and the primary `"provenance"` above stays unchanged (it alone drives `coverage.json` primary totals and `HIDDEN_PROVENANCE`). When independent sources attest the same pair, the entry adds an optional `"alsoAttestedBy"` array of `CorroboratingAttestation` objects (`src/core/types.ts`):

```ts
interface CorroboratingAttestation {
  source: Provenance;   // "sefaria", "mesorat-hashas", "yefeh-einayim", "tosefta-kifshutah", "mareh-hapanim", "guggenheimer" or "text-comparison"
  ref?: string;         // exact source comment ref, e.g. "Tosefta Kifshutah on Berakhot 1:1:2"
  url?: string;         // direct Sefaria URL to the corroborating comment
  note?: string;        // Yefeh Einayim's dibbur hamatchil only; never prose (D-081)
}
```

`alsoAttestedBy` is omitted when empty and never repeats the primary provenance. It is captured at build time by `scripts/lib/provenanceAttestations.ts` (from `mergeEntries()`, adjacent Tosefta edition dedup, Tosefta Kifshutah baseline matches, and the 7 Berakhot Yefeh Einayim seed files) and symmetrized to a fixed point so both `reverseId` directions carry identical source sets. At D-112, **6,848** entries carry it (`3,427` Baseline+TK, `952` Baseline+Mareh HaPanim, `659` Baseline+YE, `499` Baseline+TK+Mareh HaPanim, `237` Baseline+YE+Mareh HaPanim, `200` Baseline+TK+YE, `187` Guggenheimer+Mareh HaPanim, `122` TK+Mareh HaPanim, `118` Baseline+TK+YE+Mareh HaPanim, `112` Guggenheimer+TK, and `335` in smaller groups, including all `6` Berakhot Tosefta citations of Yefeh Einayim). The reader renders these as compact inline badges (`ProvenanceBadges.tsx`), and `connections.json` counts every attesting source in `byProvenance` / `byCell` while `total` stays deduplicated.

### D. External Snippet Store (public/data/snippets/*.json)

Stores pre-extracted Tosefta, Midrash and other-tractate Bavli (`bavli-other`) passages with 1 segment of muted context before and after (staying within section boundaries). Other-tractate snippets use the William Davidson editions, are never truncated, and are not listed again in `manifest.usedCompanionEditions` (D-026). `yerushalmi-other` snippets use the Guggenheimer editions in the same way (D-088):

```json
{
  "snippetId": "Tosefta Berakhot 1:1",
  "displayTitle": "Tosefta Berakhot 1:1",
  "corpus": "tosefta",
  "collection": "Tosefta Berakhot",
  "sefariaUrl": "https://www.sefaria.org/Tosefta_Berakhot.1.1",
  "prevContext": null,
  "segments": [
    { "index": 1, "ref": "Tosefta Berakhot 1:1", "he": "...", "en": "..." }
  ],
  "nextContext": { "index": 2, "ref": "Tosefta Berakhot 1:2", "he": "...", "en": "..." },
  "truncated": false,
  "totalSegments": 1,
  "editions": {
    "he": { "versionTitle": "Tosefta B'rachot", "license": "Public Domain" },
    "en": { "versionTitle": "Sefaria Community Translation", "license": "CC0" }
  }
}
```

Snippet files are named by `snippetFile()` in `src/core/paths.ts` (e.g. `snippets/Tosefta_Berakhot_1.1.json`, `snippets/Megillah_20b.4-5.json`).

### E. Runtime Data Layer (src/core/)

- **`StaticJsonRepository(loader)`** implements `TextRepository` for curated Berakhot JSON files in `public/data/`. `fetchLoader('/data')` in the browser; tests inject an in-memory build. Each file is requested at most once; failures are never cached; unknown section ids (not in the manifest) return `null` / `[]` without any request. Any HTML or non-JSON SPA fallback response (D-023, D-030) also counts as missing (`null`) without throwing.
- **`SefariaLiveClient`** (`src/lib/sefariaLiveClient.ts`) fetches primary texts (`getSection`) and on-demand companion snippets (`getSnippet`, matching build-time ±1 context and `> 5 → 3` Tosefta/Midrash truncation rules, using `hebrewDiff` overlap scoring against `SnippetOptions.anchorHe` to snap stale re-segmented Sefaria links such as `Sifrei Devarim 41:25` to the matching segment `41:18`, or falling back cleanly to the enclosing section, D-030) from Sefaria's public `/api/v3/texts/` endpoint (preferring Davidson/Guggenheimer, filtering `"Google Translate"` and non-English `actualLanguage` editions, skipping 30-day caching on transient English misses, tolerantly aligning `en: null`, cleaning Hebrew via `cleanHebrewText` with no bold and English via `cleanText` in `src/lib/sanitizeSefariaText.ts`, and caching in IndexedDB `bein-hatalmudim-live` at `CACHE_SCHEMA_VERSION = 2` with 30-day TTL and silent in-memory fallback, D-028, D-030). Also provides `getBookShape()`. A request that fails (network, 408, 429, 5xx, or no answer in 15 seconds) is repeated twice, after 0.5 and 1.5 seconds; `useAsync` in `DataProvider.tsx` gives a `retry()`, and `TryAgainButton.tsx` shows it (D-103).
- **`HybridTextRepository(staticRepo, liveClient)`** routes curated tractates (`berakhot`) strictly to `StaticJsonRepository` and live tractates (`shabbat`, `eruvin`, `pesachim`, `yoma`, `sukkah`, `megillah`, `taanit`) to `SefariaLiveClient` for primary texts while delegating `getParallelsForSection` to `StaticJsonRepository` (`liveParallelsFile`, serving precomputed baseline parallels and Berakhot back-links with zero Sefaria link API calls; D-005, D-028–D-030). `getSnippet()` checks `StaticJsonRepository` first (0 live calls for Berakhot; catching any static lookup error) and falls back cleanly to `SefariaLiveClient.getSnippet()` for live-tractate companion targets (D-030).
- **`ParallelService(repo, { hiddenProvenance? })`** (every method accepts optional `tractate = 'berakhot'`, maps `targetRef.book` via `tractateIdForBookTitle()` in `resolve()` and `getReverse()` including pivotable `bavli-other` and `yerushalmi-other` entries, and skips entries whose provenance is hidden; none are by default since D-027):
  - `getMarginSpans(talmud, sectionId)` → `MarginSpan[]` (one per source range, reading order; `icons: { category, count }[]` in display order, `count` = distinct targets).
  - `getParallelsCovering(talmud, sectionId, start?, end?)` and `getGroupedParallels(...)` → `ParallelGroup[]` for the companion pane.
  - `resolve(entry)` → `ResolvedParallel` with a `TalmudPassage` (Berakhot target lines + `prevContext`/`nextContext`, `null` at section edges) or a `CompanionPassage` (snippet, including `bavli-other` and `yerushalmi-other`).
  - `getEntry(talmud, sectionId, id)` (URL `?parallel=`) and `getReverse(entry)` (pivot flow).
- **`refRange.ts`**: `parseRef()` turns a Sefaria-style ref into `{ corpus, sectionId, startSegment?, endSegment? }`; `rangesOverlap()` implements the golden-set matching rule (D-017).

## 5. URL-Driven State & Pivot Flow

The URL is the single source of truth for navigation and browser/mobile back gestures (D-009, D-028):

- **Home Screen (`/`):** Renders `<HomeScreen />` directly (no `<TopBar />`, crisp flat editorial parity with the reader, zero external and zero data requests; `useManifest` stays lazy until entering `<Reader />` or `/about`, D-031). A single flat dynamic form selects Bavli/Yerushalmi, Tractate, and Daf/Halakhah and submits straight to `/<talmud>/<tractate>/<sectionId>`. Malformed non-root paths normalize via `history.replaceState` to `/`. Clicking the `Bein haTalmudim` brand in `TopBar` navigates back to `/`.

- **Pages around the reader (`/connections`, `/updates`, `/about`, D-109):** Each renders in `<SitePageFrame />` with the same `<SiteHeader />` and `<SiteFooter />` as Home. `navigatePage()` opens a page at its top, and a link to the open page adds no history entry. `/about` loads `manifest.json` (editions, snapshot date) and `coverage.json` (counts). `vercel.json` sends every path to `index.html`, so all of them open on a direct load.

- **Canonical primary view:** `/bavli/<tractate>/<sectionId>` or `/yerushalmi/<tractate>/<sectionId>` (e.g. `/bavli/berakhot/2a`, `/yerushalmi/shabbat/1:1`). Legacy 2-segment Berakhot links (`/bavli/2a`, `/yerushalmi/1:1`) parse to `berakhot` and normalize via `history.replaceState` without pushing an extra history entry.

- **With open parallel:** `/bavli/berakhot/2a?span=1-5&parallel=p-b-2a.1_5--y-1.1.1&cat=shared-mishnah` (`parallel` omitted when the span has several targets: the companion shows the grouped list; closing the companion pane or pressing the mobile back gesture clears the query params cleanly). `?compare=<sefariaRef>` is reserved for arbitrary companion comparison.

- **Pivot ("Open as Primary"):** Navigates to `/yerushalmi/berakhot/1:1?span=1&parallel=<reverse-id>&cat=shared-mishnah&highlight=1` (on desktop, opening the reverse parallel automatically; on mobile, closing the drawer and highlighting segment 1). Pushing a new URL entry makes browser/phone back buttons return cleanly to the exact previous location.

## 6. Architectural Guardrails (For AI Agents)

- **Reference Site Only / Zero Editorial Prose (D-081):** The site gives verified parallel links, exact line anchors, scholarly provenance, and visual word and phrase diff highlighting, and never a prose interpretation or summary of what a parallel or a difference means. This holds for `public/data/`, the interface, and the reviewed batches (`tests/auditGate.test.ts`).

- **Strict Layer Separation:** React components in `src/components/` may NEVER fetch raw Sefaria URLs, import `sefariaLiveClient` / `hybridTextRepository` / `staticJsonRepository`, or bypass `TextRepository` / `ParallelService` (enforced by `tests/uiBoundary.test.ts`). Only `DataProvider.tsx` wires `HybridTextRepository` (and `SefariaLiveClient` lives in `src/lib/`).

- **Precomputed Parallels Only (D-005, D-028–D-043):** Never fetch parallel links from Sefaria at runtime (`/api/links/` or `/api/related/`). All parallel indexes are precomputed at build time across the complete **48-tractate Shas catalog** (`11/11` Zeraim · `12/12` Moed · `7/7` Nashim · `8/8` Nezikin · `9/9` Kodashim · `1/1` Tohorot): curated Berakhot (`parallels/bavli-*.json`, `parallels/yerushalmi-*.json`, `2,490` entries) and the 47 live catalog tractates (`parallels/live-<tractate>-<talmud>-<section>.json`, **57,750** entries across **7,216** sections built offline from `raw/live-tractates/` and `raw/tk-cache/`, D-030, D-032, D-034–D-043), for **60,240** total catalog parallels in **8,763** files under `public/data/`. Zero commentaries or halakhic codes, and zero quoted *Tosefta Kifshutah* prose (only `provenanceRef`/`provenanceUrl`). **6,848** canonical entries record multi-source corroboration in `alsoAttestedBy` (D-041). Primary texts and live-tractate companion snippets (`tosefta`, `midrash`, non-catalog `bavli-other`) hydrate on demand via `SefariaLiveClient` behind `HybridTextRepository`; the Home Screen at `/` makes zero external and zero data requests.
  - **Single-line Mesoret HaShas links (D-079):** Option 1 leaves them out. `VERIFIED_SINGLE_LINE_LINKS` in `scripts/build-live-tractate-parallels.ts` names, by Sefaria link id, the few that ship after both texts were read (so far Shabbat 45b:2 ↔ Beitzah 40a:14). On Seder Kodashim, `raw/mesorat-hashas/kodashim-pairs.json` brings in 2,103 more (D-103).
  - **Credit of a Bavli-to-Bavli link (D-103):** `provenance: 'mesorat-hashas'` only when `linkTypes` has `mesorat hashas`. Every other link of this kind has no `provenance`, and reads "Source: Sefaria link index".
  - **Cross-tractate Mesoret HaShas (D-026, D-029, D-030, D-035, D-038, D-040, D-042, D-043):** Option 1 `mesorat-hashas` links (all `37 / 37` Bavli tractates) and direct Talmud pairs whose both ends are in the 48-tractate catalog are bidirectional and pivotable in-app, including all **156** Berakhot ↔ catalog *Mesoret HaShas* pairs (reverse entries across **141** sections), cross-Seder Talmud links, and the `224` Tosefta Kifshutah two-hop Bavli ↔ Yerushalmi pairs. Since D-043 every Talmud target is inside the catalog, so no link is one-way (Berakhot's last `20` became pivotable); the one-way `bavli-other` path (`reverseId: null`, Sefaria link only) remains as a safeguard for any out-of-catalog Bavli target.

- **Provenance, Not Categories:** new curated sources are tagged with `provenance` inside the four existing categories (D-026). Never add a category or filter pill; the top-bar breakpoints (D-024, D-025) assume four.

- **Dual-Layer Text Cleaning:** Clean Hebrew via `cleanHebrewText()` (unwrapping `<b>`/`<strong>` so Hebrew never renders bold — emphasis is reserved strictly for Diff/arrival highlights) and English via `cleanText()` in `src/lib/sanitizeSefariaText.ts` (re-exported by `scripts/cleanText.ts` and called by `src/lib/sefariaLiveClient.ts`, deleting footnote elements along with their inner text, not just unwrapping tags). Keep dompurify in the UI (`SafeHtml.tsx`) allowing only `['b', 'i', 'em', 'strong', 'br']` (and `stripBold` on Hebrew renders in `SegmentRow.tsx`, plus `.he-text b, .he-text strong` weight normalization in `src/index.css`).

- **Explicit Directionality:** Keep the outer frame LTR; set dir="rtl" lang="he" explicitly on every Hebrew block. Place primary pane on the left and companion pane on the right explicitly.

- **Preserve Scroll Position:** Toggling displayMode between bilingual and hebrew applies to both panes and anchors vertical scroll to the currently visible segment ID.

- **Edition & Alignment Verification:** Record exact versionTitle, license, and export date in public/data/manifest.json, and log any Hebrew/English line-count mismatches during the build.
