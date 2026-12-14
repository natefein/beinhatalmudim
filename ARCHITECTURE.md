# ARCHITECTURE.md - Bein haTalmudim: Bavli-Yerushalmi & Chazal Parallel Reader (MVP)

Product name: **Bein haTalmudim** (*בין התלמודים*, D-021). The repository/package keep the original `yefeh-einayim` name. Phase 2's Yefeh Einayim layer is a provenance within the four categories, not a category of its own (D-026).

System architecture, build-time strategy pipeline, range-aware data schemas, and runtime boundaries for the Berakhot MVP.

## 1. Tech Stack

- **Frontend Framework:** React 19 + TypeScript (bundled with Vite)

- **Routing / State:** URL-driven navigation via a small History API wrapper (`src/app/urlState.ts`) as the single source of truth for active Talmud, section, segment, and open parallel panel state; per-viewer display preferences (display mode, filters, interface language) in localStorage (D-018, D-022)

- **Styling:** Tailwind CSS 4 via `@tailwindcss/vite`, design tokens in `src/index.css`; SBL Hebrew (public/fonts, with Frank Ruhl Libre / Noto Serif Hebrew fallbacks) for Hebrew, Source Serif 4 for English translation and Plus Jakarta Sans for UI chrome, all self-hosted (D-019) (explicit LTR outer frame, explicit dir="rtl" lang="he" on Hebrew blocks)

- **Testing:** Vitest 3 (unit, pipeline, golden-set, data-layer tests in Node; UI tests in jsdom with @testing-library/react; `tests/setup.ts` stubs browser APIs jsdom lacks)

- **Data Pipeline:** Node.js + TypeScript (tsx) build scripts that ingest saved Sefaria API snapshots in raw/ and output clean, per-section JSON files in public/data/

- **HTML Sanitization:** Pipeline-level DOM/HTML cleaning (stripping footnote tags *and* their inner text in both Hebrew and English) plus dompurify in the UI as a final safety net

- **Runtime Backend:** None for MVP. Per-section JSON files are served statically from public/data/ behind an async repository interface.

## 2. Folder Structure

```text
yefeh-einayim/
├── SPEC.md                              # Product requirements and acceptance criteria
├── ARCHITECTURE.md                      # System design, patterns, and schemas (this file)
├── CLAUDE.md                            # AI coding agent operating rules
├── DECISIONS.md                         # Running log of product, data, and technical choices
├── raw/                                 # Saved Sefaria snapshot from check-berakhot.mjs (reproducible builds)
├── scripts/
│   ├── check-berakhot.mjs               # Milestone 0 data audit script (counts, coverage, raw snapshot)
│   ├── build-berakhot-data.ts           # Orchestrates build-time strategies -> outputs public/data/
│   ├── cleanText.ts                     # Shared Hebrew + English sanitizer (strips footnotes + inner text)
│   ├── rawStore.ts                      # Read-only, offline access to raw/ (fails clearly on missing files)
│   ├── refs.ts                          # Talmud ref parsing, per-section range splitting, ids, Sefaria URLs
│   └── strategies/                      # Build-time Strategy Pattern modules
│       ├── strategy.interface.ts
│       ├── talmudPairs.ts               # Shared: one Bavli<->Yerushalmi pair -> entries both ways + reverse ids
│       ├── companionCommon.ts           # Shared: Tosefta/Midrash target resolution + snippet building
│       ├── sharedMishnahStrategy.ts     # Pairs Bavli <-> Yerushalmi via primary Mishnah anchors (D-016)
│       ├── directTalmudStrategy.ts      # Direct Bavli Berakhot <-> Yerushalmi Berakhot links
│       ├── toseftaStrategy.ts           # Extracts linked Tosefta passages + 1-line context
│       └── midrashStrategy.ts           # Extracts linked Midrash passages + 1-line context
├── public/
│   ├── fonts/SBL_Hbrw.ttf               # SBL Hebrew, unmodified (D-019) + SBL_Hebrew_LICENSE.txt
│   ├── _redirects                       # Netlify / Cloudflare Pages SPA fallback: /* /index.html 200 (D-023)
│   └── data/
│       ├── manifest.json                # Section lists, edition metadata, licenses, export date
│       ├── bavli/                       # One JSON file per amud (2a.json, 2b.json, ...)
│       ├── yerushalmi/                  # One JSON file per halakha (1-1.json, 1-2.json, ...)
│       ├── parallels/                   # One precomputed parallel index per section (bavli-2a.json, ...)
│       └── snippets/                    # Pre-extracted Tosefta & Midrash passages + 1-line context
├── src/
│   ├── core/
│   │   ├── types.ts                     # Shared TypeScript interfaces (RefRange, ParallelEntry, etc.)
│   │   ├── paths.ts                     # public/data/ file-naming rules shared by pipeline and repository
│   │   ├── refRange.ts                  # parseRef() + rangesOverlap() for URLs and golden-set matching
│   │   ├── hebrewDiff.ts                # Pure Hebrew-aware word LCS diff + phrase-overlap guard (D-020)
│   │   ├── hebrewNumerals.ts            # Gematria in Sefaria style (א׳, י״א, ט״ו), shared by pipeline and UI (D-022)
│   │   ├── repositories/
│   │   │   ├── repository.interface.ts  # Async data-access contract
│   │   │   └── staticJsonRepository.ts  # MVP implementation fetching per-section JSON from public/data/
│   │   └── parallelService.ts           # Reads precomputed parallel indexes & hydrates target passages
│   ├── app/                             # UI wiring (no rendering of text)
│   │   ├── DataProvider.tsx             # Creates the repository + ParallelService; useSection/useMarginSpans hooks
│   │   ├── urlState.ts                  # parse/format URL <-> ReaderLocation, history push/replace
│   │   ├── preferences.ts               # localStorage display mode, hidden categories, interface language (D-018, D-022)
│   │   ├── i18n.ts                      # English/Hebrew UI dictionary, useI18n(), Hebrew location + citation labels (D-022)
│   │   ├── tractates.ts                 # Tractate picker list; Berakhot is the only available tractate (D-024)
│   │   ├── categories.ts                # Badge shapes, colours, Hebrew glyphs (names live in i18n.ts)
│   │   ├── scrollAnchor.ts              # Keeps the visible line in place on Bilingual/Hebrew toggle
│   │   ├── parallelDiff.ts              # Primary span vs open parallel -> per-line diff marks (D-020)
│   │   └── useMediaQuery.ts             # Desktop split vs mobile drawer (768px)
│   ├── components/
│   │   ├── SafeHtml.tsx                 # The only HTML renderer (dompurify: b, i, em, strong, br); SafeDiffHtml for diff marks
│   │   ├── CategoryBadge.tsx            # Shape + Hebrew letter badge
│   │   ├── SectionNotes.tsx             # Whole-section pills / "No mapped parallels" note
│   │   ├── TopBar.tsx                   # Talmud switcher, dynamic location picker, Prev/Next, icon filters, display toggle, ע / E language switch, tractate picker (D-024)
│   │   ├── ReaderPane.tsx               # Primary reading column with Mesoret HaShas margin rail
│   │   ├── MarginRail.tsx               # Source icons + vertical span brackets (44px mobile tap targets)
│   │   ├── SegmentRow.tsx               # Stacked RTL Hebrew above LTR English with highlight state
│   │   ├── CompanionPane.tsx            # Right-hand 50/50 split window (desktop) / half-height bottom drawer (mobile)
│   │   ├── ParallelCard.tsx             # Preview card or expanded passage with muted 1-line context + Sefaria link
│   │   ├── AboutDialog.tsx              # About Bein haTalmudim modal (D-021)
│   │   └── AttributionFooter.tsx        # Sefaria, William Davidson (CC-BY-NC), Guggenheimer (CC-BY) + used companion editions; About link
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
    ├── hebrewDiff.test.ts               # Diff normalization, Berakhot reference pairs, low-overlap guard
    ├── i18n.test.ts                     # Dictionary completeness, no English in Hebrew strings, numerals, Hebrew citations
    ├── ui.test.tsx                      # Reader behaviour in jsdom (RTL, rail, pills, pivot, drawer, prefs, footer)
    ├── uiBoundary.test.ts               # Components never fetch / reach Sefaria / bypass SafeHtml
    ├── setup.ts
    ├── helpers/inMemoryData.ts          # Builds public/data in memory for data-layer tests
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

- **Phase 2 Strategies (D-026; data built, hidden in the reader until their UI ships):**

  - Phase 2 strategies emit into the four existing categories and tag each entry with `provenance` (how the link was found); Sefaria-graph entries omit it.

  - MesoratHashasStrategy (`direct-talmud`, provenance `mesorat-hashas`): Bavli-to-Bavli parallel sugyot (Option 1 clusters from scripts/lib/mesoratClusters.ts). Within-Berakhot clusters become pivotable pairs; other tractates become `bavli-other` companion snippets (target lines whole + 1 line of context, William Davidson Hebrew/English from raw/mh-cache/).

  - YefehEinayimStrategy (provenance `yefeh-einayim`): Reads human-approved raw/berakhot-*.approved.json batches, keeps sourceAnchor (dibbur hamatchil) and note, files Midrash targets under `midrash` as companion snippets and Yerushalmi targets under `direct-talmud` as pivotable pairs (reverse Yerushalmi -> Bavli links computed at build time).

  - scripts/fetch-phase2-texts.ts fills raw/mh-cache/ and raw/ye-cache/texts/ once (rate-limited, cached); the build itself stays offline.

**Phase 2 Live-API Honesty Rule:** Precomputed parallel indexes stay precomputed even in Phase 2. Only primary text loading may optionally swap to the live Sefaria API via a SefariaApiRepository, keeping badge/icon rendering instant and avoiding dozens of live network round trips per amud.

### B. Async Per-Section Repository Pattern (src/core/repositories/)

Loading one JSON file per section from public/data/ keeps the initial bundle tiny and matches the exact async shape a future live Sefaria API client will use.

```ts
export interface TextRepository {
  getManifest(): Promise<DataManifest>;
  getSection(talmud: 'bavli' | 'yerushalmi', sectionId: string): Promise<Section | null>;
  getParallelsForSection(talmud: 'bavli' | 'yerushalmi', sectionId: string): Promise<ParallelEntry[]>;
  getSnippet(snippetId: string): Promise<ExternalSnippet | null>;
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
export type ParallelCategory =
  | 'shared-mishnah'
  | 'direct-talmud'
  | 'tosefta'
  | 'midrash'
  | 'yefeh-einayim';

export interface RefRange {
  corpus: 'bavli' | 'yerushalmi' | 'tosefta' | 'midrash';
  book: string;            // e.g. "Berakhot", "Jerusalem Talmud Berakhot", "Tosefta Berakhot"
  sectionId: string;       // e.g. "2a", "1:1"
  startSegment?: number;   // Omit if pointing to an entire section/halakha
  endSegment?: number;     // Equals startSegment for a single line
  canonicalRef: string;    // e.g. "Berakhot 2a:1-5" or "Jerusalem Talmud Berakhot 1:1:1"
  heRef?: string;          // Tosefta/Midrash targets only: Sefaria's Hebrew citation, e.g. "בראשית רבה מ״ו:ג׳" (D-022)
}
```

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

`reverseId` (Talmud targets only) is the entry pointing back from the target, used by the pivot flow. `snippetId` (Tosefta/Midrash only) is the key for `getSnippet()`. Segments with `kind: "hadran"` are chapter-end dividers (D-015).

### D. External Snippet Store (public/data/snippets/*.json)

Stores pre-extracted Tosefta and Midrash passages with 1 segment of muted context before and after (staying within section boundaries):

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

Snippet files are named by `snippetFile()` in `src/core/paths.ts` (e.g. `snippets/Tosefta_Berakhot_1.1.json`).

### E. Runtime Data Layer (src/core/)

- **`StaticJsonRepository(loader)`** implements `TextRepository`. `fetchLoader('/data')` in the browser; tests inject an in-memory build. Each file is requested at most once; failures are never cached; unknown section ids (not in the manifest) return `null` / `[]` without any request. An HTML response (a static host's SPA fallback page) also counts as missing (D-023).
- **`ParallelService(repo)`**:
  - `getMarginSpans(talmud, sectionId)` → `MarginSpan[]` (one per source range, reading order; `icons: { category, count }[]` in display order, `count` = distinct targets).
  - `getParallelsCovering(talmud, sectionId, start?, end?)` and `getGroupedParallels(...)` → `ParallelGroup[]` for the companion pane.
  - `resolve(entry)` → `ResolvedParallel` with a `TalmudPassage` (target lines + `prevContext`/`nextContext`, `null` at section edges) or a `CompanionPassage` (snippet).
  - `getEntry(talmud, sectionId, id)` (URL `?parallel=`) and `getReverse(entry)` (pivot flow).
- **`refRange.ts`**: `parseRef()` turns a Sefaria-style ref into `{ corpus, sectionId, startSegment?, endSegment? }`; `rangesOverlap()` implements the golden-set matching rule (D-017).

## 5. URL-Driven State & Pivot Flow

The URL is the single source of truth for navigation and browser/mobile back gestures:

- **Primary view:** /bavli/2a or /yerushalmi/1:1

- **With open parallel:** /bavli/2a?span=1-5&parallel=p-b-2a.1_5--y-1.1.1&cat=shared-mishnah (`parallel` omitted when the span has several targets: the companion shows the grouped list; closing the companion pane or pressing the mobile back gesture clears the query params cleanly)

- **Pivot ("Open as Primary"):** Navigates to /yerushalmi/1:1?span=1&parallel=<reverse-id>&cat=shared-mishnah&highlight=1 (on desktop, opening the reverse parallel automatically; on mobile, closing the drawer and highlighting segment 1). Pushing a new URL entry makes browser/phone back buttons return cleanly to the exact previous location.

## 6. Architectural Guardrails (For AI Agents)

- **Strict Layer Separation:** React components in src/components/ may NEVER fetch raw Sefaria URLs or bypass TextRepository / ParallelService.

- **Strict Corpus Boundaries:** scripts/build-berakhot-data.ts must reject any Talmud-to-Talmud link unless **both ends** are in Berakhot (Berakhot and Jerusalem Talmud Berakhot), and must only include Tosefta and Midrash links whose source end is in Bavli Berakhot or Yerushalmi Berakhot. Zero commentaries or halakhic codes may leak through.

- **Dual-Layer Text Cleaning:** Clean both Hebrew and English in scripts/cleanText.ts (deleting footnote elements along with their inner text, not just unwrapping tags). Keep dompurify in the UI allowing only ['b', 'i', 'em', 'strong', 'br'].

- **Explicit Directionality:** Keep the outer frame LTR; set dir="rtl" lang="he" explicitly on every Hebrew block. Place primary pane on the left and companion pane on the right explicitly.

- **Preserve Scroll Position:** Toggling displayMode between bilingual and hebrew applies to both panes and anchors vertical scroll to the currently visible segment ID.

- **Edition & Alignment Verification:** Record exact versionTitle, license, and export date in public/data/manifest.json, and log any Hebrew/English line-count mismatches during the build.
