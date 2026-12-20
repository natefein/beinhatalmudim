# DECISIONS.md - Project Decision Log

Use this file to record finalized product choices, architectural trade-offs, and data edge cases. Append new entries at the bottom.

#### D-001: Strict Berakhot Scope for Primary Talmuds (MVP)

- **Date:** 2026-12-11 (Updated 2026-12-12)

- **Decision:** Limit v1 primary browsable Talmuds strictly to Bavli Berakhot and Yerushalmi Berakhot, and require **both ends** of any Talmud-to-Talmud link to be in Berakhot. Cross-tractate Talmud parallels and other tractates wait for Phase 2.

- **Reason:** Keeps the core dataset small, fast to inspect, and easy to verify before scaling.

#### D-002: Stacked Bilingual Display Required in v1

- **Date:** 2026-12-11 (Updated 2026-12-12)

- **Decision:** Both Hebrew/Aramaic (RTL) and Sefaria English translation (LTR) are required in v1, stacked vertically (Hebrew above English) in both panes, with a global toggle for Hebrew-Only mode. Missing English segments render a quiet fallback label.

- **Reason:** Essential for learner accessibility from day one; stacking avoids four cramped columns on laptop screens.

#### D-003: Four Parallel Categories in MVP + Phase 2 Yefeh Einayim Slot

- **Date:** 2026-12-11 (Updated 2026-12-12)

- **Decision:** MVP surfaces four distinct parallel categories: Shared Mishnah, Direct Talmud (Bavli <-> Yerushalmi), Tosefta, and Midrash, while reserving a dedicated labeled slot for Yefeh Einayim in Phase 2 *(slot superseded by D-026: Yefeh Einayim and Mesoret HaShas are provenance within these four categories)*. Tosefta and Midrash open as companion passages (with 1 segment of context before/after + a "Continue on Sefaria" link) rather than full browsable books.

- **Reason:** Makes the study experience immediately rich across the Chazal library even where Sefaria's direct Bavli-Yerushalmi links are sparse, without over-scoping into building full readers for dozens of Midrash collections.

#### D-004: Chapter:Halakha Format for Yerushalmi Navigation

- **Date:** 2026-12-11

- **Decision:** Display and navigate Yerushalmi Berakhot strictly by Chapter:Halakha (e.g., 1:1), read dynamically from the data, omitting traditional Vilna/Venice page numbers in MVP.

- **Reason:** Matches Sefaria's native structure cleanly and avoids folio-mapping complexity in v1.

#### D-005: Per-Section Static JSON & Precomputed Parallel Indexes

- **Date:** 2026-12-11 (Updated 2026-12-12)

- **Decision:** Serve pre-built text and parallel files one section at a time from public/data/ behind an async TextRepository interface. Move parallel-finding strategies into the build pipeline, and keep parallel indexes precomputed even in Phase 2 (only primary text loading may move to the live Sefaria API later).

- **Reason:** Keeps initial page load tiny, makes margin-icon rendering instantaneous, avoids dozens of live API round trips per amud, and keeps the future live-API promise honest.

#### D-006: Modern Mesoret HaShas Margin Rail (Replaces Generic Count Badges)

- **Date:** 2026-12-12

- **Decision:** Replace generic numeric badges with a quiet margin rail displaying distinct source icons (Shared Mishnah, Direct Talmud, Tosefta, Midrash) anchored to the first line of a linked span, with a faint vertical bracket for multi-line ranges. The icon itself is the tap target (minimum 44px on mobile), and quiet top-bar pills let learners filter which icons are shown.

- **Reason:** Eliminates blind clicking, mirrors the familiar Mesoret HaShas mental model, avoids noise on multi-line ranges, and prevents accidental triggers when selecting body text.

#### D-007: Double-Window Split Layout (Primary Left, Companion Right)

- **Date:** 2026-12-12

- **Decision:** Start in a calm, centered single-column view. Clicking a margin icon opens a 50/50 double-window split on desktop (primary text on the left, companion parallel on the right, inspired by Sefaria's double-window view) with slim title bars, color-coded top accent lines, close (X) buttons, and matching soft highlights on both spans. On mobile, open a half-height bottom drawer. Keep the outer app frame LTR with explicit dir="rtl" lang="he" on Hebrew blocks.

- **Reason:** Delivers a clean, spacious side-by-side comparison experience without global RTL layout quirks.

#### D-008: Range-Aware Reference Schema (RefRange) & Phase 2 Anchor Support

- **Date:** 2026-12-12

- **Decision:** Use RefRange (supporting a single line, a multi-line span, or a whole section) for both sourceRef and targetRef, and include an optional sourceAnchor field for Phase 2 Yefeh Einayim dibbur hamatchil pointers.

- **Reason:** Sefaria links frequently span multiple lines (e.g., Berakhot 2a:1-5), and Yefeh Einayim typically points to whole Yerushalmi halakhot.

#### D-009: URL as Single Source of Truth for Navigation & Back Gestures

- **Date:** 2026-12-12

- **Decision:** Store active Talmud, section, highlighted span, and open parallel state in the URL rather than an in-memory history stack.

- **Reason:** Enables shareable links, preserves position on refresh, and makes browser and mobile swipe-back gestures close drawers and undo pivots naturally without fighting a custom stack.

#### D-010: Pinned Sefaria Editions & Licensing Attribution

- **Date:** 2026-12-12

- **Decision:** Pin the four primary editions and include a required attribution footer in the UI:

  - Bavli Hebrew: *William Davidson Edition - Vocalized Aramaic* (CC-BY-NC)

  - Bavli English: *William Davidson Edition - English* (CC-BY-NC)

  - Yerushalmi Hebrew: *The Jerusalem Talmud, edition by Heinrich W. Guggenheimer. Berlin, De Gruyter, 1999-2015* (CC-BY)

  - Yerushalmi English: *The Jerusalem Talmud, translation and commentary by Heinrich W. Guggenheimer. Berlin, De Gruyter, 1999-2015* (CC-BY)

- **Reason:** Matching Hebrew/English editions align segment-for-segment, and CC-BY-NC / CC-BY terms require clear attribution (and non-commercial usage for the Bavli text).

#### D-011: Mishnah Pairing via Sefaria Links (Multiple Link Types)

- **Date:** 2026-12-12

- **Decision:** Infer isMishnah and build SharedMishnahStrategy strictly from Sefaria's Mishnah-to-Talmud links without filtering to a single link type, because Sefaria tags Bavli Mishnah links as mishnah in talmud (often multi-line ranges like Berakhot 2a:1-5) and Yerushalmi Mishnah links as related passage (e.g., Jerusalem Talmud Berakhot 1:1:1). Never pair by chapter/halakha numbers.

- **Reason:** Sample inspection revealed that filtering only on mishnah in talmud silently drops all Yerushalmi Mishnah links, and Yerushalmi halakha numbering does not reliably match Mishnah numbering.

#### D-012: Dual-Layer Text Cleaning (Strip Footnotes With Inner Text)

- **Date:** 2026-12-12

- **Decision:** Clean both Hebrew and English texts in scripts/cleanText.ts at build time—explicitly deleting footnote elements together with their contents—while keeping dompurify in the UI with a strict whitelist (['b', 'i', 'em', 'strong', 'br']).

- **Reason:** DOMPurify unwraps disallowed tags by default, which would leak footnote text directly into the middle of translations, and Hebrew text also contains raw markup.

#### D-013: Milestone 0 Data Audit Pending Full Run

- **Date:** 2026-12-12

- **Decision:** Run scripts/check-berakhot.mjs locally on Mac to capture the raw/ snapshot and log exact direct-link counts, 57-Mishnah coverage, Guggenheimer English gaps (vs. Sefaria Community Translation CC0), and Hebrew/English line-count parity before starting Milestone 1.

- **Reason:** Ensures Milestone 1 is built against verified numbers rather than assumptions.

#### D-014: Milestone 0 Audit Results & Pipeline Cleanup Rules

- **Date:** 2026-12-13

- **Audit results:** From *scripts/check-berakhot.mjs* v0.2.0, run 2026-12-13 05:43 UTC (910 API requests). The raw snapshot is saved in *raw/*.

  - Direct Talmud: 393 unique Bavli Berakhot ↔ Yerushalmi Berakhot link pairs, many with a blank link type. Another 44 links from Bavli Berakhot to other Yerushalmi tractates are reserved for Phase 2.

  - Shared Mishnah: all 57 mishnayot are linked on both the Bavli and Yerushalmi sides. 37 mishnayot have more than one anchor, and 6 chapter-level Mishnah refs were found.

  - Tosefta: 421 links → 260 unique passages (from Bavli: 255 links / 188 passages; from Yerushalmi: 166 / 124; 52 passages linked from both). Yerushalmi-side Tosefta Berakhot links point almost entirely to the Lieberman edition (123 of 124), which has English on only 2 of 93 targeted lines.

  - Midrash: 675 links → 544 unique passages (from Bavli: 335 / 289; from Yerushalmi: 340 / 283; 28 linked from both). 153 targets point to a whole section rather than specific lines.

  - Texts: Bavli has 125 amudim and 2,749 lines. Yerushalmi has 58 halakhot and 655 lines, with 0 lines missing Guggenheimer English (so the Community Translation fallback is not needed) and 0 Hebrew/English line-count mismatches. All 9 Bavli lines without English, and all 3 Bavli line-count mismatches (34b, 53b, 64a), are the Hebrew-only chapter-ending Hadran lines. The rule for aligning them is still pending and will be logged separately.

  - Data issues: 5 target lines resolve to empty Hebrew (Tosefta Zavim 1:12, 1:13; Tosefta Menachot 6:24, 6:25; Sifrei Devarim 41:27). 2 Midrash ranges cross a section boundary (Sifrei Bamidbar 72:1-73:1; Bamidbar Rabbah 8:9-9:1).

- **Decision:** The Milestone 1 pipeline applies these cleanup rules:

  - Direct Talmud: keep all 393 direct Bavli–Yerushalmi Berakhot links, regardless of a blank or nonstandard link type.

  - Midrash filtering: replace the "X on Y" title filter with an explicit blocklist of non-Chazal collections: *Learning to Read Midrash*, *Ein Yaakov*, *Ein Yaakov (Glick Edition)*, *Midrash Lekach Tov*, *Midrash Sekhel Tov*. Valid Chazal Midrashim such as Yalkut Shimoni and Midrash Tannaim are kept.

  - Tosefta deduplication: when *Tosefta X* and *Tosefta X (Lieberman)* are both linked from the same source segment at the same chapter:halakha, prefer the standard edition. Keep Lieberman when it is the only Tosefta link on that segment. Ignore the *Google Translate* English version on Tosefta Sanhedrin.

  - Mishnah: drop chapter-level Mishnah refs. For *isMishnah* and SharedMishnahStrategy, prioritize the primary Mishnah anchors: *mishnah in talmud* on the Bavli side and *related passage* on the Yerushalmi side.

  - Targets: drop any target that resolves to empty Hebrew (the 5 flagged lines above). Cap the 2 cross-section Midrash ranges at the end of their first section.

  - Editions: copy every received edition name and license from *raw/snapshot-manifest.json* into *public/data/manifest.json*.

- **Reason:** Builds Milestone 1 on verified Milestone 0 numbers instead of assumptions. It keeps every valid Chazal parallel, removes non-Chazal anthologies and duplicate Tosefta editions, and prevents empty or malformed targets from reaching the UI.

#### D-015: Hadran Lines — Alignment and Strict Parity Check

- **Date:** 2026-12-13
- **Decision:** The 9 Hebrew-only chapter-ending Hadran lines (e.g. `Berakhot 34b:32`, `53b:33`, `64a:15`) keep their Sefaria segment ids and are tagged `kind: "hadran"` with `en: null`. The build adds an empty English slot where the Davidson English array stops one line early (34b, 53b, 64a). The UI renders them as a quiet end-of-chapter divider (never the "Translation unavailable" label) and never attaches margin icons to them. The build fails on any Hebrew/English line-count difference that is not explained by trailing Hadran lines.
- **Reason:** Milestone 0 showed that all 9 Bavli "missing English" lines and all 3 line-count mismatches are Hadran lines; outside them the editions align exactly. Keeping the ids preserves Sefaria numbering, and the strict check catches any real misalignment if the editions change.

#### D-016: Milestone 1 Pipeline Refinements

- **Date:** 2026-12-13
- **Decision:**
  - **Lieberman dedup (refines D-014):** Tosefta duplicates are matched on the same source line + same Tosefta tractate (names normalized, so *Ta'anit* = *Taanit*) + same chapter, because Lieberman numbers halakhot differently (e.g. Berakhot 8b:18 → standard 1:2 vs. Lieberman 1:1). The standard edition wins; Lieberman is kept when it is the only Tosefta link for that line and chapter. Result: 83 Lieberman duplicates dropped, 338 of 421 Tosefta links kept.
  - **Midrash blocklist (refines D-014):** `Otzar Midrashim` is added to the non-Chazal blocklist for MVP (145 links excluded in total). Collections titled "X on Y" are no longer filtered by pattern; the build flags any new one for review, and `Yalkut Shimoni on Torah/Nach` and `Midrash Tannaim on Deuteronomy` are accepted as Chazal.
  - **Yerushalmi Mishnah anchors (refines D-011/D-014):** a primary `related passage` anchor counts as the Mishnah only when it falls inside the halakha's "משנה:" block (the first line of each halakha in Guggenheimer's text). The other 19 `related passage` anchors are Gemara lines quoting the Mishnah (e.g. JT 1:2:9) and are excluded from `isMishnah` and Shared Mishnah pairing. Result: 57/57 mishnayot covered on both sides; exactly one Mishnah line per halakha.
  - **Cross-section ranges:** a link's *source* range that crosses an amud/halakha boundary is split into one margin entry per section. A link's *target* is capped at the end of its first section (the full ref stays in the Sefaria link).
  - **Whole-daf refs:** refs like `Berakhot 30` mean 30a + 30b (4 of the 393 direct pairs use them).
  - **Long whole-section snippets:** a Tosefta/Midrash target longer than 5 lines shows its first 3 lines, is marked `truncated: true`, and relies on "Continue on Sefaria" (24 Midrash snippets).
  - **Out-of-range Sefaria links:** links pointing past the end of a section are dropped and reported (1 Midrash link anchored at `Berakhot 32a:73`; 32a has 33 lines).
  - **Snapshot gap:** the v0.2 audit discarded "X on Y" links before saving `raw/`, so the 4 Yalkut Shimoni / Midrash Tannaim links are not yet in the snapshot. `scripts/check-berakhot.mjs` v0.3 keeps them; re-run the audit, then `npm run build:data`, to include them.
- **Reason:** These are the data edge cases resolved while implementing Milestone 1 against the real snapshot. Each is covered by `tests/pipeline.test.ts`.

#### D-017: Golden-Set Matching Rules and Milestone 2 Data Layer

- **Date:** 2026-12-13
- **Decision:**
  - **Golden-set matching:** an entry matches when its expected source lies inside a parallel's source range, its expected target overlaps that parallel's target (a whole section overlaps every line in it), and the expected category is among the parallel's `sources`. Shared Mishnah and Direct Talmud entries must also match in reverse, both independently (a parallel from the target lines back to the source lines) and through the pivot (`reverseId`).
  - **Expected gaps:** an `expected-gap` entry must be absent today. The test fails, with a message to update the status, if Sefaria adds the link. To keep that check meaningful, the gap's source and target lines must exist in the data, and the same matcher must find a known-present golden entry. A mutation check confirmed both directions fail as intended.
  - **Golden file guards:** exactly 15 entries, unique `gs-NN` ids, valid categories and statuses, a `gapReason` for every gap, and refs that point at real Talmud lines.
  - **Data layer:** `StaticJsonRepository` takes an injected loader (`fetch` in the browser, an in-memory build in tests), requests each file at most once, never caches failures, returns `null` or `[]` for unknown sections or snippets, and only requests section ids listed in the manifest. `ParallelService` provides margin spans, grouped companion lists, hydrated targets (Talmud lines plus one context line each side within the section, or a snippet) and the pivot's reverse entry.
  - **Hadran-anchored links (enforces D-015):** a parallel whose source or Talmud target is made only of Hadran lines is dropped. The single case is a Sefaria link anchored on `Berakhot 13a:15` (the chapter 1 Hadran) to JT 1:6:11, dropped in both directions.
- **Reason:** Makes the golden set a true regression guard for both what must exist and what is known to be missing, and gives the UI one tested path to every parallel.

#### D-018: Milestone 3 Reader UI Choices

- **Date:** 2026-12-13
- **Decision:**
  - **Margin rail side:** icons sit in the right-hand gutter of the primary column (where Hebrew lines start; between the panes in split view). Up to 3 bracket lanes; icons for spans starting on the same line stack and push down instead of overlapping. Only the icon is clickable (34px desktop, 44px mobile); text lines are never interactive.
  - **Icon glyphs:** each category has a Hebrew letter badge and its own shape and colour, with a tooltip/aria-label: Shared Mishnah מ (circle, teal), Direct Talmud ב or י by target Talmud (square, blue), Tosefta ת (diamond, amber), Midrash מד (hexagon, wine). A superscript count appears when a span has 2+ distinct targets.
  - **Whole-section parallels:** only spans covering exactly every line of a section (99 spans / 279 entries) become a quiet "Whole-section parallel" pill under the header instead of a full-page bracket. Sections with no parallels show "No mapped parallels on this amud/halakha" (6 Bavli amudim: 3a, 36b, 41b, 49a, 56a, 56b).
  - **Preferences:** Bilingual/Hebrew-only mode and hidden filter categories are per-viewer settings in `localStorage` (`ye:displayMode`, `ye:hiddenCategories`), not URL parameters, so shared links always open with the reader's own preferences. Storage failures fall back silently to defaults.
  - **History:** the first companion open pushes a history entry, so X, Escape and the phone back gesture close it with `history.back()`; switching parallels while open replaces the entry. "Open as Primary" pushes a new entry (desktop opens the reverse parallel beside it; mobile closes the drawer and highlights the arrival lines).
  - **Footer editions:** the build writes `manifest.usedCompanionEditions` — only the Tosefta/Midrash editions used by kept snippets (70 collections; blocklisted works never appear). Editions Sefaria reports with an `unknown` license show their title only, with no warning text.
  - **Rail measurement:** icon positions are measured after layout and re-measured on column resize and when web fonts finish loading, so icons stay aligned with their lines when the split opens or fonts swap.
- **Editions to verify before public release** (Sefaria license `unknown`, currently shown by title only):
  - Midrash Tehillim — "Sefaria Community Translation" (English)
  - Sifra — "Venice 1545" (Hebrew)
  - Tanna DeBei Eliyahu Zuta — "Rabbi Mike Feuer, Jerusalem Anthology" (English)
  - Tosefta Berakhot — "Tosefta Online" (Hebrew)
  - Tosefta Megillah (Lieberman) — "Sefaria Community Translation" (English)
- **Reason:** These were the five open UI questions confirmed by the product owner for Milestone 3, plus one layout bug fixed during browser checks. Covered by `tests/ui.test.tsx`, `tests/uiBoundary.test.ts`, and the pipeline test for D-018.

#### D-019: Typography

- **Date:** 2026-12-13
- **Decision:**
  - **Hebrew/Aramaic → SBL Hebrew.** A `@font-face` named `SBL Hebrew` tries an installed copy first (`local('SBL Hebrew')`, `local('SBLHebrew')`), then `/fonts/SBL_Hbrw.ttf` (the file goes in `public/fonts/`), then falls back to Frank Ruhl Libre and Noto Serif Hebrew. It is limited to Hebrew code points (U+0590–05FF, U+FB1D–FB4F, plus RTL/LTR marks and U+25CC), so digits and Latin punctuation inside Hebrew blocks come from the fallback. Checked against the real SBL Hebrew 1.56a file in Chromium, single and split view: nikud, dagesh and holam position correctly through the font's own mark positioning. Hebrew text blocks are set to **23px (1.4375rem) with line-height 1.9**, which balances 17px Source Serif 4 (22px read slightly small) and keeps dense Yerushalmi nikud clear between lines. SBL Hebrew has one regular weight, and the browser's synthetic bold looked too heavy and filled in dagesh, so bold Hebrew (e.g. the Mishnah's opening word, "הלכה:") is drawn as weight 400 with a thin outline (`-webkit-text-stroke: 0.026em`, about 0.6px). Companion preview-card Hebrew goes from 16px to 18px. Applies to every Hebrew block, including the brand, Mishnah labels and badge letters.
  - **English translation → Source Serif 4** (`@fontsource/source-serif-4`, 400/600 with italics) in the primary pane, the companion pane and the companion preview cards: 1.0625rem, line-height 1.65, ink `#27272a`; `<b>`/`<strong>` are semibold 600.
  - **UI chrome → Plus Jakarta Sans** (`@fontsource/plus-jakarta-sans`, 400–700) for the top bar, buttons, filter pills, citations, footer and labels. Inter is removed.
  - **Rail re-measure:** besides the column ResizeObserver and `document.fonts.ready`, the margin rail re-measures on every `document.fonts` `loadingdone` event. That covers fonts that swap in late without changing the column's size. Browser check: badges stay 6px from their line before and after the split opens.
- **SBL Hebrew licence (read from the font's embedded EULA):** free for non-commercial use, embedding in non-commercial web pages allowed (clause 5), redistribution allowed only unmodified and accompanied by the licence (clause 3). So the TTF is served byte-for-byte as supplied (no subsetting or WOFF2 conversion), and `public/fonts/SBL_Hebrew_LICENSE.txt` ships beside it. This fits the app's non-commercial status (the Davidson CC-BY-NC text already requires it); a commercial release would need a licence from SBL/Tiro.
- **Reason:** A warmer, book-like reading feel: a scholarly Hebrew face with reliable nikud, a serif for translations, and a friendlier sans for controls.

#### D-020: Highlight Differences (Hebrew Word Diff)

- **Date:** 2026-12-13
- **Decision:**
  - **Toggle:** a compact **Diff** button in the companion title bar, next to ×, shown only while one parallel is open (hidden in the grouped list). Off by default; React state only (not in the URL, not in localStorage). In the mobile drawer the Diff and × buttons are 44px tall.
  - **What is compared:** only the Hebrew/Aramaic of the open primary span (`?span=`) against the open parallel's target lines: Talmud target segments, or the snippet lines for Tosefta/Midrash. Muted context lines, Hadran lines and English are never compared or marked.
  - **Algorithm (`src/core/hebrewDiff.ts`, pure):** words are split on whitespace and maqaf. Each word is compared in a normalized form: nikud/cantillation `[֑-ׇ]` removed, punctuation, quotation and dash marks (including geresh/gershayim) removed, final letters folded, and standalone bracketed markers such as `[ח]` ignored. Matching is a word-level LCS across all lines of each side. Results map back to the original characters, so nikud and punctuation display unchanged. Shared words stay clean; words in neither side's LCS get a soft amber tint with a faint inset underline (`.diff-word`). Adjacent marked words join into one run.
  - **Low-overlap guard (measured on the data):** "verbal overlap" counts only matched words inside **shared phrases**, meaning runs of 2+ words adjacent on both sides, divided by the shorter passage's word count. Below **15%**, the pair shows "Low verbal overlap, mostly thematic parallel" and no highlights. Plain LCS overlap was rejected: shuffling one passage's word order (pure chance) still scores 16–28% at the median, because common words like את/אמר/רבי line up. On the phrase measure, shuffled pairs stay under ~15% (99th percentile 16% for similar-length pairs, 8–9% otherwise). Before spelling folding (see refinements below), 864 of the 1,781 Berakhot parallels fell below 15%, and the Shared Mishnah median was 81%. Reference cases: Berakhot 2a:1-5 ↔ JT 1:1:1 is 89%; 2a:13 ↔ Sifra, Emor 4:8 is 100% (Sifra is quoted in full).
  - **Rendering stays behind the SafeHtml boundary:** `SafeDiffHtml` (in `SafeHtml.tsx`) sanitizes with the same DOMPurify allowlist, parses the five allowed bare tags and rebuilds them as React elements, wrapping word fragments (including words split across `<b>`/`<i>`). There is no new `dangerouslySetInnerHTML`, and DOMPurify is still imported only in `SafeHtml.tsx`. `tests/uiBoundary.test.ts` now also checks that every parse of stored HTML goes through `sanitize()`.
  - **Layout safety:** highlights add no padding, margins or borders (an inset box-shadow draws the underline), so line boxes and margin-rail badges do not move. Verified in Chromium: badge positions and row heights are identical with the toggle off, on and off again.
- **Refinements (same day):**
  - **Low-overlap note pinned:** the note now sits in the companion title bar under the citation subtitle, not in the scrolling body, so clicking Diff gives immediate feedback even when the pane is scrolled down (checked on desktop and in the mobile drawer).
  - **Ktiv malei / chaser folded:** when comparing (never on screen), doubled internal וו/יי collapse to one letter, and on words of 4+ letters every internal ו/י (not the first or last letter) is dropped. So הָאַשְׁמֹרֶת = האשמורת and קוֹרִין = קרין, while short words (לו/לא), a prefix ו- (אמר/ואמר) and a suffix -ו/-י (דבריו/דברי) still differ. Known trade-off: rare pairs that differ only by an internal ו/י (e.g. בנים/בנם) now count as the same word.
  - **Effect on the numbers:** the chance baseline is unchanged (shuffled pairs: 99th percentile 9–16%), and 841 of 1,781 parallels are now below 15% (was 864); Shared Mishnah median 86%, 2a:1-5 ↔ JT 1:1:1 at 90%. **Berakhot 3b:11 ↔ JT 1:1:27 moves from 9% to 22%**: the Yerushalmi spells the shared verse ראש האשמורת התיכונה (Judges 7:19) plene, against the Bavli's defective הָאַשְׁמֹרֶת, and with spelling folded the verse plus טַעְמֵיהּ דְּרַבִּי count as real shared phrases, so the pair is no longer flagged as thematic. The reference thematic case in the tests is now Berakhot 3b:1-32 ↔ JT 3:1:25 (raw word overlap 22%, phrase overlap 3%). Berakhot 3b:11 ↔ Tosefta Berakhot 1:3 (39%) shares both the verse and אֵין תִּיכוֹנָה אֶלָּא שֶׁיֵּשׁ לְפָנֶיהָ וּלְאַחֲרֶיהָ.
- **Reason:** Lets a reader see exactly where two versions of a passage diverge, without flooding thematic parallels with meaningless word matches.

#### D-021: Product Name "Bein haTalmudim" and About Dialog

- **Date:** 2026-12-13
- **Decision:**
  - **Name:** the app is now **Bein haTalmudim** (*בין התלמודים*, "between the Talmuds"). The page title is "Bein haTalmudim · בין התלמודים". The top bar shows "Bein haTalmudim", with the subtitle "בין התלמודים · Berakhot Parallels" from 1280px up (hidden on phones, where space is tight). Hebrew carries explicit `dir="rtl" lang="he"`.
  - **Unchanged on purpose:** the `yefeh-einayim` category, its data slot, and strategy naming stay as they are for the Phase 2 *Yefeh Einayim* layer. The project folder and npm package name (`yefeh-einayim`) also stay, to avoid churn in paths and the Mac copy.
  - **About dialog:** opened from a quiet **About** button in the top bar (an "i" icon below 1180px) and an "About Bein haTalmudim" link in the attribution footer. It is a scrollable modal (`role="dialog"`, `aria-modal`, focus moved in and trapped, focus restored on close), dismissed with ×, a backdrop click or Escape. It is local state only, not in the URL. Escape is caught in the capture phase, so it closes About without also closing an open companion pane. Content has three sections: what we have built, why we built it this way, and what is left (Phase 2 *Yefeh Einayim* layer, optional two-hop triangle links, static hosting). Section and line counts are read live from the manifest (125 amudim / 2,749 lines; 58 halakhot / 655 lines).
  - **Contact (added later the same day):** a short Contact section closes the About dialog in both interface languages: "Questions, feedback, or corrections? Email natefein@gmail.com" / "שאלות, הערות או תיקונים? כתבו ל־natefein@gmail.com". The address is a `mailto:natefein@gmail.com` link marked `dir="ltr" lang="en"` and isolated (`unicode-bidi: isolate`), so it never reverses inside the Hebrew sentence. The strings live in `i18n.ts` (`contactTitle`, `contactLead`) and the address in one constant, `CONTACT_EMAIL`. The address appears only in this dialog, not in the footer or the page metadata.
  - **Top-bar layout:** to fit the longer name without crowding, the filter pills move to their own second row below 1180px (as they already do on phones) instead of below 768px. The bar stays one row from 1180px up.
- **Reason:** The project now covers more than Yefeh Einayim's parallels. "Bein haTalmudim" says what it is at a glance, and *Yefeh Einayim* keeps its name as the upcoming curated layer.

#### D-022: Bilingual Interface (ע / E Switch)

- **Date:** 2026-12-13
- **Decision:**
  - **Switch:** a compact two-part **ע | E** control in the top bar, beside About. The choice is saved in localStorage (`ye:uiLang`) and defaults to English. Switching keeps the visible line in place, like the display toggle. Accessible names are "ממשק בעברית" and "English interface", kept distinct from the "עברית / עברית בלבד" display button.
  - **Separate from the text display mode:** ע / E changes only the interface. Bilingual / Hebrew-only still decides whether the English translation appears (in the Hebrew interface its labels read דו-לשוני / עברית בלבד), so a Hebrew speaker can read in Hebrew chrome with the translation shown.
  - **Direction:** the outer frame stays `dir="ltr"` in both languages, so the primary pane stays left, the companion stays right, and the margin rail never flips. The reader root and `<html>` get `lang="he"` in Hebrew mode. Multi-word Hebrew blocks get `dir="rtl"`: the About dialog (the whole panel), the footer, section notes, the companion title, subtitle and note, the passage actions, and the reader's section title. Mixed-direction strings (Prev/Next labels) use `dir="auto"`. In Hebrew, "back to all parallels" points right (→).
  - **Dictionary (`src/app/i18n.ts`):** one typed `Messages` interface, implemented as `en` and `he`, so a missing Hebrew key is a type error, and a test checks the key sets match. Components read strings through `useI18n()`, a React context provided by the reader root that defaults to English (so components render on their own in tests). Category names and tooltip hints moved here from `categories.ts`, which now keeps only shapes, colours and glyphs. The long-form About prose is written as one natural Hebrew block and one English block in `AboutDialog.tsx`, because it carries inline emphasis; its headings, and every short string, are in the dictionary.
  - **Hebrew locations:** a shared `src/core/hebrewNumerals.ts` writes numerals in Sefaria's style (א׳, י״א, ט״ו, ט״ז, ק״ב). Picker labels: דף ב׳ ע״א and פרק א׳ · הלכה א׳. Page title: ברכות דף ב׳ ע״א. Spans: ברכות ב׳ ע״א:א׳–ה׳ and ירושלמי ברכות א׳:א׳:א׳. I format these from the section id instead of using the manifest's `hebrewTitle` (ברכות ב׳ א, Sefaria's amud shorthand), because the request asked for the familiar ע״א / ע״ב form.
  - **Hebrew citations for Tosefta and Midrash (small pipeline addition):** 115 different works appear as targets, too many to translate by hand reliably. Every one of the 409 raw Tosefta/Midrash texts already carries Sefaria's own `heRef`, so the build now adds an optional `targetRef.heRef`: the section's `heRef` plus Hebrew line numbers (e.g. תוספתא ברכות (ליברמן) ג׳:י״ז, בראשית רבה מ״ו:ג׳), or Sefaria's ref verbatim for whole sections. All 864 companion targets have one. The rebuild changed only the 153 parallel index files, and only by this new field (checked by diffing with `heRef` removed). Talmud citations are formatted by the UI. If a Hebrew citation were ever missing, the English one shows, marked `lang="en"`.
  - **What stays English on purpose, even in the Hebrew interface:** the Talmud translation itself; edition titles and license identifiers in the footer and passage notes (e.g. *William Davidson Edition - English (CC-BY-NC)*, *Guggenheimer (CC-BY)*), wrapped as `<bdi dir="ltr" lang="en">` so they stay exact; the "Sefaria" name beside ספריא; font and product names in the About prose; the "E" of the switch; and the "i" info icon on narrow screens. A browser scan of the Hebrew interface on desktop and iPhone found no other Latin text in visible chrome, tooltips or aria labels.
- **Reason:** Hebrew-speaking learners can use the whole app in Hebrew without losing the layout they know, or the English translation when they want it.

#### D-023: Static Hosting: SPA Fallback and Dependency Audit

- **Date:** 2026-12-13
- **Decision:**
  - **Deep links never 404:** every view is a real path (`/bavli/2a`, `/yerushalmi/1:1?span=…`), so a static host must serve `index.html` for any path that isn't a file. Two host configs are committed:
    - `vercel.json`: `{"source": "/(.*)", "destination": "/index.html"}`. Vercel checks real files first, so `/data/…`, `/fonts/…` and `/assets/…` are still served as files.
    - `public/_redirects` (copied into `dist/` by Vite): `/*  /index.html  200` for Netlify. This is a non-forced rule, so existing files are never shadowed. On Cloudflare Pages, a project without a `404.html` already gets SPA fallback by default. Cloudflare may report this exact rule as an "infinite loop" and ignore it, which is harmless.
  - **Missing data files stay "missing" behind a fallback:** with SPA fallback, a request for a file that doesn't exist can come back as `index.html` with status 200. `fetchLoader` now treats an HTML response like a 404 (returns `null`), so the app shows its normal "not found" state instead of a JSON parse error. In practice the repository only requests files listed in the manifest, so this is a safety net. Covered by a test in `tests/dataLayer.test.ts`.
  - **`npm audit` (2026-12-13):** production runtime dependencies (React, React DOM, DOMPurify, Fontsource fonts) have **0 vulnerabilities** (`npm audit --omit=dev`). Three advisories (2 critical, 1 moderate) affect only the dev test runner: `tinypool` (prototype-pollution gadget leading to RCE, GHSA-5gmw-xhrv-c9v3 and GHSA-85c8-ppgw-ccpr) and `@vitest/mocker` (path traversal and code injection, GHSA-82fw-gwwq-j7x9 and GHSA-qxg6-89mg-rqv8), both through `vitest` 3.x. None of this code is in the built `dist/` bundle or runs on the host. The fix is a major upgrade to vitest 5, deferred as its own small task so test-runner changes stay separate from the deploy.
- **Reason:** Shared and refreshed links must open the right amud or halakha on any static host, and the deploy should ship only code with no known runtime vulnerabilities.

#### D-024: Tractate Picker and Direct Daf / Halakha Chooser

- **Date:** 2026-12-13
- **Decision:**
  - **Tractate picker:** a compact select beside the Bavli / Yerushalmi switch (accessible name "Tractate" / "מסכת"). **Berakhot / ברכות is selected and is the only enabled option.** Shabbat, Eruvin, Pesachim, Yoma, Sukkah, Megillah and Ta'anit are listed as disabled options reading "(Coming soon)" / "(בקרוב)". The list lives in `src/app/tractates.ts` and the names in `i18n.ts`. Nothing about URLs or data changes: paths stay `/bavli/2a` and `/yerushalmi/1:1`, and every file remains Berakhot-only, as D-001 requires. Adding a tractate later means data plus a URL segment, recorded in its own decision.
  - **Daf / halakha chooser:** the existing one-step location select, now named by what it does: "Go to daf and amud" / "מעבר לדף ולעמוד" on the Bavli, and "Go to chapter and halakha" / "מעבר לפרק ולהלכה" on the Yerushalmi (also shown as a tooltip). It lists all 125 amudim (Daf 2a … Daf 64a / דף ב׳ ע״א … דף ס״ד ע״א) and all 58 halakhot (Ch. 1 · Hal. 1 … Ch. 9 · Hal. 5 / פרק א׳ · הלכה א׳ … פרק ט׳ · הלכה ה׳), between the Previous / Next arrows.
  - **Touch size:** on phones the two selects, the arrows and the back button are 44px tall (36px from 640px up).
  - **Layout:** the filter pills now sit on their own second row below **1400px** (was 1180px). At 1180–1280px the extra select made one control drop onto a row of its own; now the bar is one row from 1400px, two even rows from 1024 to 1399px, and wraps as before on tablets and phones. No horizontal scrolling at any width, in either language.
  - **Back arrow:** the top-bar back button is now a drawn chevron instead of the "‹" character, which a Hebrew fallback font drew mirrored in Hebrew mode.
- **Reason:** Readers can see where the project is heading and jump to any amud or halakha in one step, without the app pretending to cover tractates it doesn't have yet.

#### D-025: Calmer, Grouped Top Bar

- **Date:** 2026-12-13
- **Decision:** the top bar is regrouped into a clear visual hierarchy, so fewer controls compete with the text:
  - **One solid control:** only the Bavli / Yerushalmi switch keeps the filled black segment, because it is the primary navigation.
  - **Location cluster:** tractate (D-024), ← , the daf / halakha picker and → now sit in one bordered box with hairline dividers, instead of three loose controls with gaps. The dividers are physical left borders, because Tailwind's `divide-x` is logical and drew them on the wrong side of the right-to-left selects in Hebrew mode. A disabled arrow dims only its glyph, not its divider. On phones each part is 44px tall.
  - **Filter pills:** neutral outlines (rule-grey border, ink-soft label). The small category badge is the only colour, and it matches the margin-rail icons. A filter that is off shows a dashed outline, a muted label and a greyscale, faded badge. The four saturated coloured borders are gone.
  - **Two right-hand switches, two different looks:**
    - **Text display mode** (Bilingual / עברית): a soft grey track with a white chip for the active option. It affects the reading surface, so it stays visible but quiet.
    - **Interface language** (ע · E): two plain text letters; the active one is darker, semibold and underlined. It sits after a hairline divider, next to About, as a utility.
  - **Brand subtitle (follow-up):** now "Bavli · Yerushalmi Parallels" / "מקבילות בבלי · ירושלמי" (was "בין התלמודים · Berakhot Parallels" / "Bein haTalmudim · מקבילות במסכת ברכות"). The tractate selector already shows Berakhot, and the subtitle should stay true when more tractates arrive. Shown from 1280px, as before.
  - **Brand:** a little more breathing room (12px gaps, tighter title-to-subtitle leading, 20px left padding from 640px), and a hairline divider between the brand and the controls. The back chevron is optically aligned to the edge.
- **Unchanged:** every control keeps its role, accessible name and `aria-pressed` state, so all 206 tests pass without edits. Breakpoints are the same as D-024: one row from 1400px, two rows from 1024 to 1399px, wrapping on tablets and phones, and no horizontal scrolling in either language.
- **Reason:** The header should feel like one calm instrument panel above the Gemara, not a row of equally loud buttons.

#### D-026: Phase 2 Data — Mesoret HaShas (Option 1) and the Approved Yefeh Einayim Batch, as Provenance

- **Date:** 2026-12-14
- **Supersedes:** the reserved Yefeh Einayim category slot in D-003 (and the "Yefeh Einayim > Direct Talmud" merge priority in ARCHITECTURE §3C).
- **Decision:**
  - **Sources are provenance, not categories.** The four categories stay exactly as they are: `shared-mishnah`, `direct-talmud`, `tosefta` and `midrash`. So the top bar keeps four filter pills, and D-025's breakpoints never change.
    - `ParallelEntry` gains an optional `provenance?: 'sefaria' | 'mesorat-hashas' | 'yefeh-einayim'` field recording how a link was found. It is omitted on every Sefaria-graph entry (meaning `'sefaria'`), so all existing files are byte-identical to before.
    - The existing `note` field (`string | null`) carries curated notes.
    - A curated entry is filed under the category of what it points to.
    - The `yefeh-einayim` category, its badge, glyph and labels are removed.
  - **Mesoret HaShas → `direct-talmud`, provenance `mesorat-hashas`, Option 1 (strict):**
    - **Source:** Sefaria's Bavli-to-Bavli Talmud links from Berakhot in the `raw/links/bavli/` snapshot, grouped by `scripts/lib/mesoratClusters.ts`. That is the same clustering the read-only audit uses (`scripts/audit-mesorat-hashas.ts`, whose report is unchanged).
    - **Clustering rules:**
      - Links from nearby Berakhot lines (gap ≤ 2) to nearby lines of one target amud (gap ≤ 3) form a cluster (single linkage).
      - Within-Berakhot links are read once, from their earlier, non-broad end.
    - **Option 1 keeps a cluster only if all three hold:**
      - It spans ≥ 2 lines on either side.
      - Every source line links to fewer than 5 Bavli tractates (fan-out < 5).
      - It is not a broad cross-reference (a whole daf, or more than 2 amudim).
    - **Counts:**
      - 684 clusters, of which 185 pass Option 1.
      - 12 of the 185 are dropped: one Berakhot line pointing at a *whole* amud elsewhere (e.g. `16a:1 → Shabbat 63b`). They counted as "multi-line" only because a whole-amud ref is a range. They have no lines to show and are counted as `mesorat.droppedWholeAmudClusters`.
      - **173 ship (190 entries):**
        - **17 within Berakhot** become pivotable pairs (both directions, `reverseId`): 34 entries.
        - **156 cross-tractate clusters** become companion snippets, like Tosefta and Midrash (D-003). There are 154 distinct snippets because two clusters share a target.
    - **Cross-tractate snippets:**
      - Target corpus `bavli-other`; `collection` is the tractate name.
      - The target lines are shown whole (never truncated; the longest is 6 lines), with one line of context on each side inside the same amud, plus "Continue on Sefaria".
      - Text is the William Davidson Hebrew and English (CC-BY-NC, D-010), the same editions as Berakhot. They are therefore not listed again in `usedCompanionEditions`; the footer already credits them.
    - **Boundary:** this extends CLAUDE.md §5's "both ends in Berakhot" rule for Talmud links only for provenance `mesorat-hashas` and only through the companion pattern, as the product owner asked. The source end is always Bavli Berakhot, and another tractate is never a reader page or a pivot target. The original both-ends test still covers every Bavli ↔ Yerushalmi entry; `tests/phase2.test.ts` covers the Mesoret HaShas boundary.
  - **Yefeh Einayim → provenance `yefeh-einayim`:**
    - **Source:** human-approved batch files `raw/berakhot-*.approved.json` (status must be `approved`; schema in `scripts/strategies/yefehEinayimStrategy.ts`). The first batch is 2a–5b: 13 entries.
    - Every entry keeps its `sourceAnchor` (dibbur hamatchil) and `note`.
    - **12 Midrash targets → `midrash`:** companion snippets via the normal Midrash resolver (target + one line of context, "Continue on Sefaria", Hebrew and English). This gives 11 snippets, one of which (Midrash Tehillim 4:11) is shared with an existing Midrash parallel.
    - **The Yerushalmi target → `direct-talmud`** (`Berakhot 5b:14 → Jerusalem Talmud Berakhot 2:8:6-7`): a pivotable pair. The dibbur hamatchil sits only on the Bavli-anchored direction, because it quotes the Bavli line; the note is on both directions.
    - The two rejected auto-resolve candidates are not in the file and never ship.
  - **Merging:** identical source/target pairs still merge into one entry (ARCHITECTURE §3C). If a curated source finds a pair that Sefaria's graph already has, the merged entry stays `'sefaria'` (field omitted), so it is never hidden. Its anchor and note are kept, and the merge is counted (`entries.mergedAcrossProvenance`) and flagged. The 2a–5b batch has no such overlaps.
  - **Texts not in the Milestone 0 snapshot:** `scripts/fetch-phase2-texts.ts` is the only Phase 2 step that uses the network.
    - **What it fetches:**
      - William Davidson English for the 141 other-tractate amudim, into `raw/mh-cache/<Tractate>-<amud>.en.json`. The Hebrew was already cached by the scorer; any missing Hebrew is fetched too.
      - Hebrew and English (`version=primary&version=english`, like `check-berakhot.mjs`) for the 6 Midrash sections the snapshot lacks, into `raw/ye-cache/texts/`: Midrash Tanchuma, Beha'alotcha 10; Kohelet Rabbah 1:10 and 5:8; Midrash Tanchuma, Shemot 1; Midrash Tehillim 94; Shir HaShirim Rabbah 2:16.
    - **How it fetches:** requests are ≥ 300 ms apart, with back-off retries on 429/5xx. Failures are cached as `.error.json` (`--refetch-errors` retries them), and `--offline` only reports what's missing. With a warm cache, a re-run makes zero network calls.
    - **Footnotes:** text is saved exactly as Sefaria sends it. `cleanText` strips footnotes and markup at build time (D-012).
    - **Reproducibility:** the build still reads only `raw/`. `raw/mh-cache/` and `raw/ye-cache/texts/` are part of the snapshot and should be committed with it.
  - **Temporary gate:** `HIDDEN_PROVENANCE = ['mesorat-hashas', 'yefeh-einayim']` in `src/core/parallelService.ts` hides curated entries from every ParallelService method. That covers margin icons, companion groups, entry lookup and pivots, in Bavli and Yerushalmi alike. The reader therefore looks exactly as before until the UI step. Tests pass `{ hiddenProvenance: [] }` to see everything, and removing a name from the list switches that source on.
  - **Tests:**
    - `tests/phase2.test.ts` covers:
      - Option 1 counts.
      - Category and provenance of every new entry.
      - Reverse pairs.
      - Whole, untruncated other-tractate snippets with context, WD editions and full English.
      - All 13 approved entries, with anchors and notes.
      - The Yerushalmi pivot.
      - Rejected candidates being absent.
      - The gate, section by section.
    - The data-layer reverse test now also checks curated Berakhot pairs.
    - Built-file count 1021 → 1185 (+154 Mesoret HaShas, +10 new Yefeh Einayim snippets). Golden-set tests are unchanged.
- **Reason:** where a link came from is a different question from what kind of text it points to. Keeping the four reader categories means curated sources enrich the existing groups (and can later get a small "found by" mark) without adding pills or reflowing the top bar.

#### D-027: Phase 2 Sources Live in the Reader — Target-Aware Talmud Badge and Quiet Provenance Credit

- **Date:** 2026-12-14
- **Decision:** the 190 Mesoret HaShas and 14 Yefeh Einayim entries (D-026) are now visible: `HIDDEN_PROVENANCE` is empty. The list stays as a quick switch-off. The top bar still has four filter pills, and D-024/D-025's breakpoints are unchanged. Checked at 1440, 1400, 1399, 1280, 1024, 768 and 390px in both interface languages: one row from 1400px, two from 1024 to 1399px, wrapping below, and no horizontal scroll.
  - **Target-aware Talmud badge:** a `direct-talmud` parallel names the Talmud it points into. Other Bavli tractates (`bavli-other`) count as Bavli.
    - **Badge:** ב for Bavli targets, י for Yerushalmi.
    - **Tooltip:** "Direct parallel in the Bavli / Yerushalmi".
    - **Companion subtitle:** "Bavli parallel" / "מקבילה בבבלי", or "Yerushalmi parallel" / "מקבילה בירושלמי". This replaces the generic "Direct Talmud parallel" / "מקבילה תלמודית" in the subtitle; list-view group headings keep the generic name.
    - **Mixed icons:** 8 Bavli spans have direct-talmud targets in both Talmuds. Their one icon shows י (the cross-Talmud parallel), with the usual count, and the tooltip reads "Direct parallels in the Yerushalmi and the Bavli". Each card in the list keeps its own letter.
  - **Passages and pivots:**
    - Within-Berakhot Bavli ↔ Bavli pairs open as full Talmud passages with "Open as Primary", which pivots to the other amud with the reverse parallel beside it.
    - Other-tractate parallels open as snippets: target lines, one muted context line each side, "Continue on Sefaria" and the Diff toggle, with no pivot button.
  - **Provenance credit:** curated entries get a muted credit after the companion subtitle: "· via Mesoret HaShas" / "· עפ״י מסורת הש״ס" and "· via Yefeh Einayim" / "· עפ״י יפה עיניים". It follows the ע · E switch and is italic only in English. It wraps onto its own line only when the pane is too narrow (phone drawer), so the citation is never cut short. Sefaria-graph entries show nothing extra.
  - **Dibbur hamatchil and note:** for curated entries these sit at the top of the scrolling body, below the sticky title bar, so the bar and the Diff toggle keep their height. The dibbur hamatchil is shown as "s.v." / "ד״ה" plus the Hebrew phrase (an RTL island); the note follows as an English LTR island in both interface languages. They are set off by a thin start-side rule.
  - **Clean-up:**
    - The unused Yefeh Einayim purple (`--color-yefeh`, `--color-yefeh-tint`) is removed.
    - The About dialog (EN + HE) now lists the curated parallels as built, and "still left" now says to continue the Yefeh Einayim past 2a–5b batch by batch.
  - **Tests:**
    - The visibility test now expects everything shown, and checks that the switch-off still works.
    - The Hebrew companion-subtitle test expects "מקבילה בירושלמי".
    - Five new UI tests cover:
      - ב / י / mixed badge selection.
      - The within-Berakhot pivot.
      - An other-tractate snippet (context, Sefaria link, Diff, no pivot).
      - The Yefeh Einayim credit, dibbur hamatchil and note in both languages.
      - The Mesoret HaShas credit in Hebrew, with Sefaria entries left unadorned.
    - 222 tests pass.
- **Reason:** curated parallels should feel native to the existing four groups: the badge tells the reader which Talmud they're about to open, and the source is credited without adding a pill or crowding the title bar.

#### D-028: Hybrid Data Architecture — Static Curated Tractates + Live Sefaria v3 Client With IndexedDB Cache

- **Date:** 2026-12-16
- **Decision:**
  - **Hybrid repository (`src/core/repositories/hybridTextRepository.ts`):** compose `StaticJsonRepository` (curated tractates in `public/data/`, Berakhot first) with a browser-side `SefariaLiveClient` (`src/lib/sefariaLiveClient.ts`) behind `TextRepository` and `DataProvider`.
    - Curated tractates (`CURATED_TRACTATES = new Set(['berakhot'])`) continue to serve prebuilt texts and precomputed parallel indexes from `public/data/` with zero live API calls and zero byte changes to the 1,243 static Berakhot files.
    - Non-curated catalog tractates (`shabbat`, `eruvin`, `pesachim`, `yoma`, `sukkah`, `megillah`, `taanit` — all 8 enabled in the picker) fetch primary text on demand from Sefaria v3 (`/api/v3/texts/<ref>?version=primary&version=english`, using plain `fetch` with no custom headers to avoid CORS preflight) and return `[]` from `getParallelsForSection()` with zero network calls, strictly upholding D-005 (precomputed parallels only).
  - **Shared pure sanitizer (`src/lib/sanitizeSefariaText.ts`):** extract `cleanText`, `plainText`, `stripNikud`, `isBlank`, and `isHadran` from `scripts/cleanText.ts` / `scripts/build-berakhot-data.ts` into a zero-dependency pure TypeScript module shared by both the build pipeline and `SefariaLiveClient`. Re-running `npm run build:data` produces 0 byte diffs across `public/data/`. Add `inferLiveMishnahFlags()` for live sections only (Bavli `מתני׳`/`MISHNAH?:`..`גמ׳`/`GEMARA:`, Yerushalmi `משנה:`..`הלכה:`), leaving Berakhot's `SharedMishnahStrategy` untouched.
  - **Multi-tractate URL schema (`src/app/urlState.ts`):** canonical routes are `/bavli/<tractate>/<section>` and `/yerushalmi/<tractate>/<section>`, with `?compare=<sefariaRef>` reserved for upcoming arbitrary companion comparison. Legacy 2-segment Berakhot links (`/bavli/2a`, `/yerushalmi/1:1`) parse to `berakhot` and normalize seamlessly via `history.replaceState` without pushing an extra history entry.
  - **Verified section shapes (`src/app/tractates.ts`):** Bavli last-amud bounds and Yerushalmi chapter halakha counts for all 8 tractates (verified against Sefaria `/api/shape/Jerusalem_Talmud_<Book>`, noting apostrophe-less `Taanit`) populate the location picker synchronously with 0 ms delay and reject out-of-range section ids before any network call.
  - **Edition preference, tolerant alignment & dynamic attribution:** prefer William Davidson (Bavli) and Guggenheimer (Yerushalmi) editions, reject machine translations (`"Google Translate"`), fall back via `available_versions` when needed, allow `Section.editions.en: Edition | null`, align Hebrew/English tolerantly without failing on length mismatch, and tag Hadran lines (`kind: 'hadran'`, `en: null`). `AttributionFooter` dynamically credits the active section's live editions (including non-commercial notice when a license contains `NC`) and omits Berakhot's static companion list.
  - **Versioned IndexedDB cache:** `SefariaLiveClient` caches sections and book shapes in IndexedDB (`bein-hatalmudim-live`, `CACHE_SCHEMA_VERSION = 1`, 30-day TTL) with silent in-memory fallback when IndexedDB is unavailable or blocked (Node/Vitest, Safari Private Browsing), deduplicating in-flight requests and never caching 404/5xx/network failures.
  - **Honest live-tractate status:** `Section.isLive?: true` (omitted on static JSON) drives a calm status pill (`role="status"`) in `SectionNotes` reading "Live Sefaria text · Curated parallels are currently in Berakhot" / "טקסט חי מספריא · המקבילות המובחרות זמינות כעת במסכת ברכות" rather than claiming "No mapped parallels".
  - **Tests & tooling:** added `tests/sanitizeSefariaText.test.ts`, `tests/sefariaLiveClient.test.ts`, `tests/hybridRepository.test.ts`, live-tractate UI tests, legacy-URL redirect tests, UI boundary guards against importing `sefariaLiveClient`/`hybridTextRepository` in `src/components/`, and `scripts/pack-context.mjs` (`npm run pack:context`). 243/243 tests pass.
- **Reason:** Unlocks reading all 8 Moed/Berakhot tractates in both Talmuds immediately without bloating the static bundle or compromising the offline-curated quality and instant margin-rail guarantees of D-005.

#### D-029: Bidirectional Cross-Tractate Mesoret HaShas for Live Catalog Tractates

- **Date:** 2026-12-16
- **Refines:** D-026 and D-027's one-way `bavli-other` boundary, now that 7 additional Bavli tractates are readable live in the app (D-028).
- **Decision:**
  - **73 bidirectional Berakhot ↔ live catalog tractate pairs:** Of the 156 Option 1 cross-tractate Mesoret HaShas pairs emitted by `MesoratHashasStrategy`, the **73 pairs** targeting the 7 live non-Berakhot catalog tractates (`Pesachim` 20, `Eruvin` 11, `Megillah` 11, `Sukkah` 9, `Yoma` 8, `Shabbat` 7, `Taanit` 7) now emit precomputed reverse entries at build time:
    - Forward entries remain anchored in `public/data/parallels/bavli-<amud>.json` with `targetRef.corpus = 'bavli-other'` and `snippetId` (so Berakhot's companion snippet view keeps full target lines, ±1 context lines, Diff, and "Continue on Sefaria"), and now set `reverseId` to the reverse entry's id.
    - Reverse entries are anchored on the target tractate/amud (`sourceRef: { corpus: 'bavli', book, sectionId: '<amud>', ... }`, `targetRef` pointing back to Berakhot, `snippetId: null`, `reverseId: forwardEntry.id`, `provenance: 'mesorat-hashas'`) and written deterministically to `public/data/parallels/live-<tractate>-bavli-<amud>.json` via `liveParallelsFile()` in `src/core/paths.ts` (**73 entries across 63 files**; total static files `1,243 → 1,306`).
  - **83 remaining cross-tractate Bavli links stay one-way:** Pairs targeting tractates outside the 8-tractate picker (e.g. `Sanhedrin`, `Chullin`, `Sotah`, `Bava Metzia`, `Menachot`) keep `reverseId: null` and render only their companion snippet + "Continue on Sefaria" link, with no "Open as Primary" pivot button.
  - **Zero runtime link fetching (D-005 preserved):** `StaticJsonRepository.getParallelsForSection(talmud, sectionId, tractate)` loads `liveParallelsFile(...)` for non-Berakhot tractates (returning `[]` when absent), and `HybridTextRepository.getParallelsForSection()` delegates live catalog tractates to `StaticJsonRepository` — zero Sefaria API calls are made for parallels.
  - **Tractate-aware resolution & pivot:** `tractateIdForBookTitle()` in `src/app/tractates.ts` maps Sefaria book titles to `TractateId | null`. `ParallelService.resolve()` and `getReverse()` resolve both directions across tractates, `CompanionPassageView` renders **"Open as Primary"** (`⇄`) alongside "Continue on Sefaria" whenever `entry.targetRef.corpus === 'bavli-other' && entry.reverseId`, and `App.tsx`'s `pivot()` navigates directly to `/bavli/<targetTractate>/<amud>?span=...&parallel=<reverseId>&cat=direct-talmud&highlight=...` (showing the reverse margin icon on the live amud and opening Berakhot in the companion pane on desktop).
  - **Tests:** `tests/phase2.test.ts`, `tests/hybridRepository.test.ts`, `tests/dataLayer.test.ts`, and `tests/ui.test.tsx` cover all 73 bidirectional pairs, all 83 one-way pairs, zero Sefaria link fetches, and the end-to-end Berakhot → Shabbat 150a pivot flow. 245/245 tests pass.
- **Reason:** Readers studying Berakhot can now pivot directly into any of the 7 live catalog tractates already in the app—and readers studying e.g. Shabbat 150a immediately see the precomputed Mesoret HaShas margin link back to Berakhot—without fetching links at runtime or duplicating tractate text in `public/data/`.

#### D-030: Baseline Sefaria Parallels Across All 7 Live Catalog Tractates + Live Companion Snippet Hydration

- **Date:** 2026-12-16
- **Extends:** D-028 (Hybrid Data Architecture) and D-029 (Bidirectional Cross-Tractate Mesoret HaShas).
- **Decision:**
  - **Offline Sefaria link snapshots (`scripts/fetch-live-tractate-links.ts`, `raw/live-tractates/`):**
    - Added a resumable, rate-limited (≥ 320 ms spacing, 429/5xx backoff, `--tractate <id>`, `--offline`, `--refetch-errors`) offline snapshot fetcher wired as `npm run fetch:live-links`.
    - Stores lean, git-friendly offline artifacts under `raw/live-tractates/<tractate>/` (**8.9 MB** total across all 7 live tractates): `shape.json` (Bavli & Yerushalmi segment lengths, Mishnah chapter structure, and Yerushalmi `"משנה:"` block / Hadran line sets extracted from Guggenheimer Hebrew), `yerushalmi-ch/<ch>.json`, and compact filtered `/api/links/` snapshots (`Talmud`, `Mishnah`, `Tosefta`, `Midrash` only, keeping `_id`, `category`, `type`, `anchorRef`, `ref`, `index_title`, `sourceHeRef`). `TRACTATE_META` in `src/app/tractates.ts` adds `mishnahBook` (encoding Sefaria's `"Mishnah Ta'anit"` apostrophe quirk vs. `"Taanit"` / `"Jerusalem Talmud Taanit"`).
    - `npm run build:data` and `npm test` remain 100% offline-deterministic (zero network calls).
  - **Precomputed baseline parallels for all 7 live catalog tractates (`scripts/build-live-tractate-parallels.ts`):**
    - Emits **11,267** precomputed `ParallelEntry` records across **1,628** per-section files (`public/data/parallels/live-<tractate>-<talmud>-<section>.json`) covering both Bavli and Yerushalmi across `Shabbat` (3,119), `Pesachim` (2,090), `Eruvin` (1,783), `Yoma` (1,488), `Sukkah` (981), `Megillah` (922), and `Ta'anit` (884), bringing `public/data/` to **2,871** files (**29 MB**, largest single file 105 KB) with **0 byte changes** to Berakhot static text, Berakhot parallel, or Berakhot snippet files.
    - Breakdown by category (strictly preserving the 4 categories / 4 pills of D-026): `shared-mishnah` **1,281** (clamped to Yerushalmi `"משנה:"` blocks, D-016, Hadran excluded, bidirectional `reverseId`), `direct-talmud` **5,760** (within-tractate and cross-catalog Bavli ↔ Yerushalmi plus **1,817** Option 1 `mesorat-hashas` entries — within-tractate, live7 ↔ live7 bidirectional, the 73 D-029 Berakhot ↔ live7 pairs preserved intact, and one-way `bavli-other` for non-catalog Bavli tractates), `tosefta` **2,517** (with D-016 Lieberman dedup, index-only), and `midrash` **1,709** (using `MIDRASH_BLOCKLIST`, index-only).
    - Tosefta, Midrash, and live `bavli-other` entries carry Sefaria's Hebrew `targetRef.heRef` (from `sourceHeRef`) and set `snippetId` to the canonical Sefaria ref without generating static snippet files in `public/data/snippets/`.
    - Verified `Sukkah 2a` specifically: carries bidirectional `shared-mishnah` (`Sukkah 2a:1-2` ↔ `Jerusalem Talmud Sukkah 1:1:1` and `1:2:1`), `direct-talmud` (`Eruvin 2a:1-3`, `Eruvin 3b:2`, `Jerusalem Talmud Sukkah 1:1:3`), and `tosefta` (`Tosefta Eruvin 1:1`).
  - **On-demand live companion snippet hydration & `SefariaLiveClient` hardenings (`src/lib/sefariaLiveClient.ts`, `src/core/repositories/hybridTextRepository.ts`):**
    - `isEligibleEnglish()` now rejects versions whose `actualLanguage` is set and not `'en'` (preventing German/French translations tagged `language: "en"` from rendering as English) and rejects language-tagged titles (`[de]`, `[fr]`).
    - Skips writing a 30-day IndexedDB cache entry when `editions.en === null` while `available_versions` advertises an eligible English edition, so transient English follow-up misses recover on the next load.
    - Added `SefariaLiveClient.getSnippet(snippetId)` fetching the enclosing section via `/api/v3/texts/<sectionRef>?version=primary&version=english` with IndexedDB caching (`v1:snippet-sec:<sectionRef>`), shared `sanitizeSefariaText.ts` cleaning, `"Google Translate"` exclusion, ±1 context lines, `> 5 → 3` truncation for Tosefta/Midrash, and untruncated `bavli-other`.
    - `HybridTextRepository.getSnippet(id)` checks `StaticJsonRepository` first (0 live calls for Berakhot snippets) and falls back to `SefariaLiveClient.getSnippet(id)` for live-tractate companion targets.
  - **`SectionNotes` & status pill removal (`src/components/SectionNotes.tsx`, `src/app/i18n.ts`):**
    - Now that all 7 live catalog tractates have precomputed baseline parallels, removed the `isLive` status pill from `SectionNotes` (and unused `liveTextStatus` from `i18n.ts`) so live tractate headers stay visually identical to Berakhot (`wholeSpans`, `allFiltered`, and `noParallels` remain intact; `AttributionFooter` still credits live editions and `"Fetched live from the Sefaria API."`).
  - **Live snippet resilience & graceful fallback (`src/core/repositories/staticJsonRepository.ts`, `src/core/repositories/hybridTextRepository.ts`, `src/core/parallelService.ts`, `src/lib/sefariaLiveClient.ts`, `src/components/ParallelCard.tsx`, `src/components/CompanionPane.tsx`):**
    - `fetchLoader` safely parses response text and returns `null` (never throws `SyntaxError`) on any HTML/non-JSON SPA fallback, and `HybridTextRepository.getSnippet()` wraps the static lookup in `try/catch` so it always falls through cleanly to `SefariaLiveClient.getSnippet()`.
    - When Sefaria's link graph contains a stale segment index exceeding the current section length after re-segmentation (e.g., `Sifrei Devarim 41:25` where `Sifrei Devarim 41` now has 20 segments), `ParallelService.resolve()` passes the source span's Hebrew text (`SnippetOptions.anchorHe`) to `getSnippet()`. `SefariaLiveClient.getSnippet()` scores the enclosing section's segments using `hebrewDiff` (`lcsMatch`, `phraseWords`, unique shared tokens) and snaps directly to the matching segment with normal ±1 context and exact `sefariaUrl` (e.g. `Sifrei Devarim 41:18`, `"ולעבדו – זו תפלה"`), falling back to the truncated enclosing section only when no anchor matches.
    - When a companion passage truly fails to load (e.g. offline or upstream 5xx), `CompanionPane` / `ParallelCard` renders `"This passage could not be loaded."` together with an outbound **"View on Sefaria ↗"** link (`entry.sefariaUrl`) so readers never hit a dead end.
  - **No bold in Hebrew text (`src/lib/sanitizeSefariaText.ts`, `src/lib/sefariaLiveClient.ts`, `src/components/SafeHtml.tsx`, `src/components/SegmentRow.tsx`, `src/index.css`):**
    - Visual emphasis in Hebrew/Aramaic text is reserved strictly for Diff and arrival highlights (never bold verse lemmas from Sefaria). Added `cleanHebrewText()` in `src/lib/sanitizeSefariaText.ts` (unwrapping `<b>`/`<strong>` while keeping `<i>`/`<em>`/`<br>`), used it for live Hebrew in `SefariaLiveClient` with `CACHE_SCHEMA_VERSION = 2` (invalidating v1 cached Hebrew), passed `stripBold` on Hebrew `SafeHtml`/`SafeDiffHtml` renders in `SegmentRow.tsx` (without mutating frozen Berakhot `public/data/` files), and normalized `.he-text b, .he-text strong { font-weight: inherit; -webkit-text-stroke: 0; }` in `src/index.css`. English `<b>`/`<strong>` emphasis (Davidson literal translation) and Diff highlights remain intact.
  - **Tests:** Added `tests/liveBaselineParallels.test.ts` (all 7 tractates Bavli + Yerushalmi coverage, zero dangling `reverseId` pointers across all built parallel files, `Sukkah 2a ↔ Jerusalem Talmud Sukkah 1:1` resolution, D-029 preservation) and expanded `tests/sanitizeSefariaText.test.ts`, `tests/sefariaLiveClient.test.ts`, `tests/hybridRepository.test.ts`, and `tests/ui.test.tsx` (covering SPA fallback fallthrough, `Sifrei Devarim 41:25 → 41:18` anchor snapping, Hebrew no-bold with English bold & Diff preserved, no live status pill in `SectionNotes`, and outbound Sefaria link on load failure). **262/262 tests pass** across 12 test files.
- **Reason:** Brings immediate, instant-rendering baseline parallels (Shared Mishnah, Direct Talmud, Mesoret HaShas, Tosefta, Midrash) to every live catalog tractate while strictly upholding D-005 (zero runtime link API calls), keeping Berakhot static and untouched, and avoiding ~50 MB of static snippet bloat via cached on-demand hydration.

#### D-031: Dedicated Home Screen at `/`

- **Date:** 2026-12-16
- **Replaces:** Automatic `/` → `/bavli/berakhot/2a` redirect from D-009/D-028.
- **Decision:**
  - **Root route (`/`) renders `<HomeScreen />` (`src/components/HomeScreen.tsx`):**
    - No `<TopBar />` on `/`: exact same crisp white `bg-page` surface, hairline `border-rule` dividers, and control geometry as `TopBar.tsx` and `ReaderPane.tsx` (flat editorial `max-w-md` column, zero drop shadows or gradients). Includes a quiet top-right `ע · E` toggle, centered sans-serif **Bein haTalmudim** (`font-sans font-bold tracking-tight`) + Hebrew **בין התלמודים** (`font-hebrew`) hero, one concise sentence + inline **About** button opening `<AboutDialog />`, and one flat dynamic form.
    - **Zero network requests on `/`:** All 8 tractates and their Bavli amud / Yerushalmi halakha lists come synchronously from `src/app/tractates.ts`. `useManifest(enabled)` in `src/app/DataProvider.tsx` only fetches `manifest.json` when entering `<Reader />` or opening `<AboutDialog />`.
    - **Single dynamic form:** Contains a flush `rounded-md` **Bavli | Yerushalmi** segmented toggle matching `TopBar.tsx`, uppercase tracked micro-labels (`Daf` / `Chapter & Halakhah` in EN; clean unspaced Hebrew labels in HE), `appearance-none` `<select>` dropdowns with custom RTL/LTR-safe SVG chevrons (`pe-9 ps-3`, `end-3`), and a crisp `h-10 rounded-md bg-ink` **Open** (`פתח`) submit button jumping straight to `/<talmud>/<tractate>/<sectionId>`.
  - **Routing & shared top-level state (`src/app/urlState.ts`, `src/App.tsx`):**
    - `useReaderLocation()` distinguishes `/` (`isHome: true`, URL stays `/`), valid canonical & legacy Berakhot reader routes (legacy `/bavli/2a` and `/yerushalmi/1:1` still normalize via `replaceState`), and unrecognized non-root paths (normalized via `replaceState` to `/`), and exposes `navigateHome()`.
    - Lifted `useUiLang()` / `UiLangContext.Provider` and `AboutDialog` state to `App()` so Home and Reader share language preference and the About modal seamlessly.
  - **Reader brand link & refreshed About copy (`src/components/TopBar.tsx`, `src/components/AboutDialog.tsx`):**
    - Turned the `Bein haTalmudim` / `בין התלמודים` brand wordmark in `TopBar` into a clickable button navigating cleanly back to `/` (visible on mobile and desktop), while keeping the `←` chevron bound to `window.history.back()`.
    - Refreshed `AboutEn` and `AboutHe` to describe the full 8-tractate catalog (curated static Berakhot with all 7 Yefeh Einayim batches `2a–64a` + 7 live catalog tractates with precomputed baseline Sefaria parallels).
  - **Tests:** Expanded `tests/ui.test.tsx` (Home screen zero-network render, no TopBar, About dialog from `/`, malformed-path normalization to `/`, direct jump to `2a`, Bavli `25b`, and Yerushalmi `1:2`, TopBar brand return to `/`, Hebrew RTL mode on `/`) and `tests/i18n.test.ts` (zero Latin letters in `MESSAGES.he`). **267/267 tests pass** across 12 test files.
- **Reason:** Now that all 8 Moed/Berakhot tractates are readable in both Talmuds with precomputed parallels, arriving at `/` should welcome learners with a calm, direct choice of Talmud, tractate, and daf/halakhah rather than dropping them straight into Berakhot 2a.

#### D-032: Tosefta Kifshutah Parallels — Pesachim Pilot With Clickable Provenance Attribution

- **Date:** 2026-12-17
- **Extends:** D-026 (provenance, not categories), D-030 (precomputed live-tractate parallels + live companion snippet hydration).
- **Decision:**
  - **Provenance schema (`src/core/types.ts`):**
    - Added `'tosefta-kifshutah'` to `Provenance` (keeping the 4 categories and 4 top-bar filter pills untouched).
    - Added optional structured citation fields `provenanceRef?: string | null` (e.g. `"Tosefta Kifshutah on Pesachim 1:1:2"`) and `provenanceUrl?: string | null` (e.g. `"https://www.sefaria.org/Tosefta_Kifshutah_on_Pesachim.1.1.2"`) to `ParallelEntry` — omitted on existing static Berakhot & Sefaria-graph entries (0 byte diffs on curated Berakhot files).
    - **Zero quoted commentary text:** *Tosefta Kifshutah* prose is used strictly offline during candidate mining and never stored in `public/data/` or displayed in the UI (`note: null`, `sourceAnchor: null`).
  - **Offline fetch, prose recovery & parameterized build integration (`scripts/fetch-tosefta-kifshutah.ts`, `scripts/lib/tkProseRefs.ts`, `scripts/mine-tosefta-kifshutah.ts`, `scripts/build-live-tractate-parallels.ts`):**
    - Polite rate-limited offline fetcher (`340 ms` spacing, 429/5xx backoff, `--tractate <id>`, `--offline`, `--refetch-errors`) populates `raw/tk-cache/pesachim/` (**4.3 MB**, 242 cached responses: TK shape, 10 TK chapters, 10 TK link chapters, 10 `Tosefta Pesachim (Lieberman)` chapters [`CC-BY`, 0% English on Sefaria], 147 cited Bavli Pesachim amudim, 64 cited Yerushalmi Pesachim halakhot).
    - Combines Sefaria `/api/links/` (`386` Bavli + `79` Yerushalmi raw links across `633` DH comments) with a Hebrew prose Yerushalmi citation parser (`tkProseRefs.ts`, recovering `92` Yerushalmi citations missed by `/api/links/`).
    - **Locked thresholds (post-audit):**
      - **`±1` segment snapping:** when a concrete segment citation has an adjacent segment within the same section scoring `adjacentScore >= exactScore + 12`, snap the anchor to that adjacent segment before baseline deduplication (rescuing Sefaria off-by-one linker drift such as `Pesachim 80a:2 → 80a:1` and `Pesachim 2b:7 → 2b:6`).
      - **Talmud → `Tosefta Pesachim (Lieberman)`:** accept net-new candidates with `compositeScore >= 28` after baseline deduplication (same overlapping segment + same Tosefta chapter, matching D-016 Vilna/Lieberman dedup) and multi-DH dedup (keeping the highest-ranked DH citation). Emits `category: 'tosefta'`, `snippetId: targetRef.canonicalRef` (hydrated live via `SefariaLiveClient.getSnippet()`), pure-Hebrew `targetRef.heRef`.
      - **Two-hop Bavli ↔ Yerushalmi:** from DH comments co-citing both Bavli and Yerushalmi `Pesachim`, accept net-new pairs meeting the **High** threshold (`compositeScore >= 38` or `phraseWords >= 6 && phraseOverlap >= 20%`), deduplicated against baseline `shared-mishnah` and `direct-talmud`, emitted bidirectionally (`category: 'direct-talmud'`, symmetric `reverseId`, `snippetId: null`).
    - **Pesachim pilot results (`build:data`):** **138** net-new entries merged into `public/data/parallels/live-pesachim-*.json` — **100** Talmud → `Tosefta Pesachim (Lieberman)` (**75** Bavli + **25** Yerushalmi; **20** `±1`-snapped, **17** rescued from `< 28`) + **19** bidirectional two-hop Bavli ↔ Yerushalmi pairs (**38** entries). Total live catalog entries: `11,267 → 11,405` across `1,629` files (`2,872` static files in `public/data/`; 0 byte diffs on curated Berakhot files).
    - **Shabbat rollout (`2026-12-17`):** Ran the identical parameterized pipeline (`--tractate shabbat`) into `raw/tk-cache/shabbat/` (**6.3 MB**, 333 cached responses across 17 chapters / `1,349` DH comments, `582` Bavli + `99` Yerushalmi raw links, `127` prose-recovered Yerushalmi hits [`82` new beyond `/api/links/`]; `Tosefta Shabbat (Lieberman)` `CC-BY`, `1/349` [`0.3%`] English). Added a minimum-phrase guard (`phraseWords >= 2 && sharedContentTokens >= 2`) to `isAcceptedTosefta()` and `isHighMatch()` after spot-checking `audit.md` caught a 1-word segment false positive (`Shabbat 2a:2` `"כיצד?"`, 0 impact on Pesachim). Merged **185** net-new Shabbat entries into `public/data/parallels/live-shabbat-*.json` — **155** Talmud → `Tosefta Shabbat (Lieberman)` (**123** Bavli + **32** Yerushalmi; **25** `±1`-snapped, **20** rescued from `< 28`) + **15** bidirectional two-hop Bavli ↔ Yerushalmi pairs (**30** entries).
    - **Eruvin rollout (`2026-12-17`):** Ran the identical parameterized pipeline (`--tractate eruvin`) into `raw/tk-cache/eruvin/` (**3.9 MB**, 217 cached responses across 8 chapters / `662` DH comments, `336` Bavli + `95` Yerushalmi raw links, `165` prose-recovered Yerushalmi hits [`85` new beyond `/api/links/`]; `Tosefta Eruvin (Lieberman)` `CC-BY`, `0/159` [`0%`] English). Merged **161** net-new Eruvin entries into `public/data/parallels/live-eruvin-*.json` — **119** Talmud → `Tosefta Eruvin (Lieberman)` (**76** Bavli + **43** Yerushalmi; **26** `±1`-snapped, **20** rescued from `< 28`) + **21** bidirectional two-hop Bavli ↔ Yerushalmi pairs (**42** entries).
    - **Yoma rollout (`2026-12-17`):** Probed Sefaria `/api/shape/` and confirmed canonical titles are `Tosefta Kifshutah on Yoma` and `Tosefta Yoma (Lieberman)` (updating the provisional `Kippurim` stem in `TK_BOOK_TITLE.yoma` and adding `כיפורים`/`כפורים` as prose self-tractate aliases in `scripts/lib/tkProseRefs.ts`). Ran the identical parameterized pipeline (`--tractate yoma`) into `raw/tk-cache/yoma/` (**2.7 MB**, 141 cached responses across 4 chapters / `381` DH comments, `211` Bavli + `43` Yerushalmi raw links, `77` prose-recovered Yerushalmi hits [`49` new beyond `/api/links/`]; `Tosefta Yoma (Lieberman)` `CC-BY`, `1/76` [`1.3%`] English). Merged **97** net-new Yoma entries into `public/data/parallels/live-yoma-*.json` — **63** Talmud → `Tosefta Yoma (Lieberman)` (**37** Bavli + **26** Yerushalmi; **11** `±1`-snapped, **8** rescued from `< 28`) + **17** bidirectional two-hop Bavli ↔ Yerushalmi pairs (**34** entries).
    - **Sukkah rollout (`2026-12-17`):** Verified canonical Sefaria titles `Tosefta Kifshutah on Sukkah` and `Tosefta Sukkah (Lieberman)` and ran `--tractate sukkah` into `raw/tk-cache/sukkah/` (**1.6 MB**, 93 cached responses across 4 chapters / `267` DH comments, `137` Bavli + `28` Yerushalmi raw links, `35` prose-recovered Yerushalmi hits [`17` new beyond `/api/links/`]; `Tosefta Sukkah (Lieberman)` `CC-BY`, `14/68` [`20.6%`] English via *Sefaria Community Translation* `CC0`). Merged **22** net-new Sukkah entries into `public/data/parallels/live-sukkah-*.json` — **20** Talmud → `Tosefta Sukkah (Lieberman)` (**19** Bavli + **1** Yerushalmi; **5** `±1`-snapped, **4** rescued from `< 28`) + **1** bidirectional two-hop Bavli ↔ Yerushalmi pair (**2** entries, `Sukkah 26a:4 ↔ Jerusalem Talmud Sukkah 2:5:4`, score `99`).
    - **Megillah rollout (`2026-12-17`):** Verified canonical Sefaria titles `Tosefta Kifshutah on Megillah` and `Tosefta Megillah (Lieberman)` and ran `--tractate megillah` into `raw/tk-cache/megillah/` (**1.7 MB**, 71 cached responses across 3 chapters / `241` DH comments, `105` Bavli + `29` Yerushalmi raw links, `50` prose-recovered Yerushalmi hits [`28` new beyond `/api/links/`]; `Tosefta Megillah (Lieberman)` `CC-BY`, `1/80` [`1.3%`] English via *Sefaria Community Translation*). Merged **25** net-new Megillah entries into `public/data/parallels/live-megillah-*.json` — **23** Talmud → `Tosefta Megillah (Lieberman)` (**18** Bavli + **5** Yerushalmi; **4** `±1`-snapped, **3** rescued from `< 28`) + **1** bidirectional two-hop Bavli ↔ Yerushalmi pair (**2** entries, `Megillah 26a:4 ↔ Jerusalem Talmud Megillah 3:1:1`, `TK 2:12:1`, score `45`).
    - **Ta'anit rollout (`2026-12-17`):** Probed Sefaria `/api/shape/` and confirmed canonical titles `Tosefta Kifshutah on Taanit` and `Tosefta Taanit (Lieberman)` (3 chapters; added `תעניות` as a prose self-tractate alias in `scripts/lib/tkProseRefs.ts`). Ran `--tractate taanit` into `raw/tk-cache/taanit/` (**1.4 MB**, 71 cached responses across 3 chapters / `185` DH comments, `113` Bavli + `17` Yerushalmi raw links, `35` prose-recovered Yerushalmi hits [`22` new beyond `/api/links/`]; `Tosefta Taanit (Lieberman)` `CC-BY`, `1/44` [`2.3%`] English via *Sefaria Community Translation*). Merged **42** net-new Ta'anit entries into `public/data/parallels/live-taanit-*.json` — **36** Talmud → `Tosefta Taanit (Lieberman)` (**26** Bavli + **10** Yerushalmi; **12** `±1`-snapped, **8** rescued from `< 28`) + **3** bidirectional two-hop Bavli ↔ Yerushalmi pairs (**6** entries).
    - **Berakhot curated completion (`2026-12-17` — `✓ 8 / 8 Live` across the full catalog):** Verified canonical titles `Tosefta Kifshutah on Berakhot` and `Tosefta Berakhot (Lieberman)` (6 chapters / `610` DH comments; `134` Bavli + `32` Yerushalmi raw links, `34` prose-recovered Yerushalmi hits [`23` new beyond `/api/links/`]; `Tosefta Berakhot (Lieberman)` `CC-BY`, `2/140` [`1.4%`] English via *Sefaria Community Translation* `CC0`). Reused local `raw/texts/{bavli,yerushalmi}/` (only 19 Sefaria API calls; `raw/tk-cache/berakhot/` = **1.5 MB**; 0 extra Talmud text files). Merged **33** net-new Berakhot entries into curated `public/data/parallels/{bavli,yerushalmi}-*.json` — **31** Talmud → `Tosefta Berakhot (Lieberman)` (**19** Bavli + **12** Yerushalmi; **6** `±1`-snapped, **4** rescued from `< 28`) + **1** bidirectional two-hop Bavli ↔ Yerushalmi pair (**2** entries: `Berakhot 29a:13 ↔ Jerusalem Talmud Berakhot 4:4:1`, `TK 3:7:1`, score `47`, *Havineinu*). Of 28 distinct Lieberman Tosefta halakhot referenced, 20 already existed in `public/data/snippets/`; `buildStaticToseftaSnippet()` in `scripts/mine-tosefta-kifshutah.ts` deterministically pre-bakes the **8** missing static snippets (`3:2`, `3:13`, `4:2`, `4:4`, `4:14`, `4:20`, `5:21`, `6:7`) from `raw/tk-cache/berakhot/tosefta-chapters/` with zero diffs on existing snippets, `bavli/`, `yerushalmi/`, or `live-*` files, keeping Berakhot 100% static/offline. Combined D-032 total across all **8 / 8** catalog tractates (`Berakhot` + all 7 live Moed tractates): **703** entries (**547** Tosefta + **78** bidirectional two-hop pairs = **156** direct-talmud; **109** `±1`-snapped); `2,881` static files in `public/data/`; 0 `goldenSet.test.ts` conflicts and 0 D-016 Vilna/Lieberman edition duplicates.
    - Any tractate with a cached `raw/tk-cache/<tractate>/` directory is automatically picked up by `build:data` (now active across all **8 / 8** catalog tractates).
  - **Clickable provenance attribution in UI (`src/app/i18n.ts`, `src/components/CompanionPane.tsx`, `src/components/ParallelCard.tsx`, `src/components/AboutDialog.tsx`):**
    - Added `'tosefta-kifshutah'` to `viaSource` (`via Tosefta Kifshutah` / `עפ״י תוספתא כפשוטה`) and `provenanceCreditLabel()` formatting localized `ch:hal` citations (`via Tosefta Kifshutah 1:1` / `עפ״י תוספתא כפשוטה א׳:א׳`, zero Latin letters in Hebrew).
    - Rendered clickable `<a href={entry.provenanceUrl} target="_blank" rel="noopener noreferrer">` links (`· via Tosefta Kifshutah 1:1 ↗`) in **both** the companion header (`CompanionPane.tsx`) and multi-parallel list cards (`ParallelCard.tsx`, outside the card `<button>` for valid accessible HTML), alongside existing `via Yefeh Einayim` / `via Mesoret HaShas` credits.
    - Updated `AboutEn` and `AboutHe` to reflect active *Tosefta Kifshutah* mining in *Pesachim*.
  - **Tests:** Added `tests/toseftaKifshutah.test.ts` (counts, 100% `provenanceRef`/`provenanceUrl` + zero prose + pure-Hebrew `heRef`, 100% two-hop `reverseId` symmetry, `±1` rescued anchors, localized EN/HE credit formatting) and expanded `tests/ui.test.tsx` (clickable TK links in both list view and companion header across EN and pure HE). **273/273 tests pass** across 13 test files.
- **Reason:** Uncovers 138 high-precision Tosefta and Bavli↔Yerushalmi parallels missing from Sefaria's link graph on Pesachim, credits Rabbi Saul Lieberman's *Tosefta Kifshutah* transparently with one-click outbound Sefaria citations without ever quoting copyrighted commentary prose, and proves the parameterized pipeline for rolling out the remaining Moed tractates one at a time.

#### D-033: Public Progress Checklist & Updates Page (`/updates`)

- **Date:** 2026-12-17
- **Extends:** D-031 (Dedicated Home Screen at `/`) and the build-time data pipeline (`build:data`).
- **Decision:**
  - **Auto-generated `public/data/coverage.json` (`scripts/build-berakhot-data.ts`, `src/core/paths.ts`, `src/core/types.ts`):**
    - Added deterministic `buildCoverageReport(files)` at the end of `npm run build:data` (no volatile timestamps; **0 diffs** on all curated Berakhot and live parallel files; `2,873` static files total).
    - Scans the actual built `parallels/*.json` files for every tractate in `TRACTATES` to emit per-tractate `mode`, `totalParallels`, 4-category counts (`sharedMishnah`, `directTalmud`, `tosefta`, `midrash`), and 4-source counts (`baseline`, `mesoratHashas`, `toseftaKifshutah`, `yefehEinayim`), plus top-level `totals` (updated automatically to `8` tractates live, `14,091` total indexed parallels after completing all 8 catalog tractates: `11,231` baseline + `2,007` Mesoret HaShas + `703` Tosefta Kifshutah across `8 / 8` tractates [`✓ Live`] + `150` Yefeh Einayim across `1` tractate).
    - **Copy accuracy polish (`2026-12-17`):** Updated `/updates` EN/HE strings (`src/app/i18n.ts`) so `direct-talmud` reads **"Direct Talmud Parallels"** / **"מקבילות תלמוד ישירות"** covering both Bavli ↔ Yerushalmi and Bavli ↔ Bavli parallels, and clarified the provenance feature bullet to specify clickable *Tosefta Kifshutah* citations alongside *Yefeh Einayim* and *Mesoret HaShas*.
    - Exposed cleanly through `TextRepository.getCoverage()`, `StaticJsonRepository`, `HybridTextRepository`, and `useCoverage(enabled)` in `src/app/DataProvider.tsx` (preserving `tests/uiBoundary.test.ts` layer separation and zero network requests on `/`).
  - **Routing & prominent links (`src/app/urlState.ts`, `src/App.tsx`, `src/components/HomeScreen.tsx`, `src/components/AboutDialog.tsx`, `src/components/AttributionFooter.tsx`):**
    - `useReaderLocation()` now supports three top-level views: `home` (`/`), `updates` (`/updates`, normalizing `/updates/` via `replaceState`), and `reader` (`/<talmud>/<tractate>/<section>`), with `navigateUpdates()` and full browser Back/Forward `popstate` support.
    - Added an inviting link beneath the Home Screen form (`"See what we’ve built & what’s coming next →"` / `"ראו מה כבר בנינו ומה בתכנון ←"`), plus quiet links in `AboutDialog` and `AttributionFooter`.
  - **`<UpdatesPage />` & Full Shas Catalog (`src/components/UpdatesPage.tsx`, `src/app/shasCatalog.ts`, `src/app/i18n.ts`):**
    - Matches the exact flat white editorial design system of `HomeScreen`, `TopBar`, and `ReaderPane` (`bg-page`, `border-rule`, `font-sans` + `.font-hebrew`, zero drop shadows, no `<TopBar />`, minimal `← Bein haTalmudim` + `ע · E` top row).
    - Displays: (1) live 4-stat milestone celebration strip, (2) Parallel Corpora & Classical Sources checklist (`✓` / `◐` / `☐`, driven live from `coverage.json`), (3) Live Tractate Coverage matrix with clickable links straight to `/bavli/<tractate>/2a`, (4) Full Shas Checklist across all 6 Sedarim and **48** Talmud tractates (37 Bavli + 39 Yerushalmi; live tractates checked off and clickable, upcoming tractates unchecked with single-Talmud labels where applicable), and (5) Reader Features checklist (6 shipped + 3 upcoming).
    - Full English & pure-Hebrew parity (`tests/i18n.test.ts` enforces zero Latin characters in `MESSAGES.he` and `SHAS_CATALOG` Hebrew labels).
  - **Tests:** Added `CoverageReport` integrity tests in `tests/dataLayer.test.ts`, `SHAS_CATALOG` + i18n checks in `tests/i18n.test.ts`, and `/updates` navigation, zero-TopBar, lazy-fetch, live-tractate jump, and Hebrew RTL tests in `tests/ui.test.tsx`. **279/279 tests pass** across 13 test files.
- **Reason:** Gives learners and contributors a living, auto-updating celebration of everything already built alongside a transparent, full-Shas roadmap—without any manual count maintenance as new tractates and classical indices ship.

#### D-034: Cross-Catalog Data Quality & Segment-Alignment Remediation

- **Date:** 2026-12-17
- **Extends:** D-016 (Tosefta edition deduplication & multi-section caps), D-030 (live baseline parallels), and D-032 (*Tosefta Kifshutah* alignment scoring).
- **Decision:**
  - **Offline cross-catalog quality audit (`scripts/audit-catalog-quality.ts`, exposed as `npm run audit:quality`; ephemeral reports in gitignored `raw/audits/`):**
    - Audits all parallel entries across all 8 catalog tractates offline in ~5 seconds (100% structural/symmetry/bounds coverage; 55.7% full text-pair coverage from local `public/data/` + `raw/` caches with zero network calls) across 5 dimensions: structural/symmetry integrity, Tosefta edition & adjacent fragmentation collisions, ultra-short/low-overlap false positives, narrow-span vs. wide-span `±1`/`±2` segment misalignments, and provenance/text hygiene.
  - **Tier 1 build-time fixes (`scripts/lib/catalogRemediation.ts`, `scripts/build-berakhot-data.ts`, `scripts/build-live-tractate-parallels.ts`):**
    1. **Exact symmetric `reverseId` precedence on merge (`remediation.reverseIdExactSymmetryPreferred = 1`):** When `mergeEntries` combines two entries sharing the same `(sourceRef, targetRef)` (e.g. multi-amud `Eruvin 51a–51b` colliding with single-amud `Eruvin 51b ↔ JT Eruvin 4:8:3`), prefer the exact symmetric `reverseId = parallelId(targetRef, sourceRef)` over a multi-amud cap's first-amud pointer → **100% bidirectional symmetry (`0` broken reverse pointers across all 14,070 entries)**.
    2. **Adjacent `±1` Standard-vs-Lieberman Tosefta deduplication (`remediation.toseftaAdjacentEditionDeduped = 19`):** Extends D-016 across both curated Berakhot (`Berakhot 48b`) and live tractates so adjacent `N`/`N±1` segments pointing to the exact same `(tractate, chapter, halakhah)` in both Standard and Lieberman editions collapse to one entry — preferring `'tosefta-kifshutah'` Lieberman when one side is TK, else higher lexical alignment score (Lieberman on a tie). Clears all **19** adjacent edition collisions (`0` exact, `0` `±1`).
    3. **Filter chapterless/unanchored live companion refs (`liveBaseline.midrashDroppedUnanchored = 2`):** Drops whole-book/whole-treatise Midrash links lacking any numeric section/segment reference (the 2 bare `Sifra, Baraita DeRabbi Yishmael` refs in `Pesachim JT 7:9` and `Yoma JT 5:4`) while keeping all anchored `Sifra, Baraita DeRabbi Yishmael <N>` entries intact → **0 malformed/unanchored live refs**.
    4. **Mesoret HaShas 1-word intro-header anchor guard (`remediation.mesoratIntroSnapped = 5`):** When a single-segment Bavli *Mesoret HaShas* anchor lands on a `<= 1` content-word intro header (such as `Sukkah 45b:13` `"מֵיתִיבִי:"` at the amud boundary), snaps forward to `N+1` (or `nextAmud:1` when `N` is the last segment of an amud, rescuing `Sukkah 45b:13 ↔ Pesachim 7b:6` cleanly into **`Sukkah 46a:1 ↔ Pesachim 7b:6`** symmetrically on both sides) if substantive (`>= 3` CW), or drops the 1-word stub if unrescuable.
  - **Tier 2 strictly gated `±1` baseline snap-rescue (`applyGatedSnapRescue` in `scripts/lib/catalogRemediation.ts`):**
    - Offline, deterministic pass gated by **all** of: `provenance === 'baseline'` only (never touches `yefeh-einayim`, `tosefta-kifshutah`, or `mesorat-hashas`), narrow span `<= 3` segments (never touches wide-span/whole-amud links), `exactScore < 10`, `±1` jump `>= +40` to `adjustedScore >= 55` with `phraseWords >= 4 && sharedContentTokens >= 3`, no collision with existing entries, no Hadran landing, and Mishnah-boundary guard (never snaps `direct-talmud` JT `:2 → :1` if `shared-mishnah` already covers `:1`).
    - Updates bidirectional `direct-talmud` pairs atomically on both forward and reverse sides (**5** pairs rescued = 10 entries, including `Taanit 23a:6 ↔ JT Taanit 3:9:5→6` [5→84], `Sukkah 51b:6 ↔ JT Sukkah 5:1:3→4` [2→71], `Berakhot 60b:7→6 ↔ JT Berakhot 2:3:7` [3→66], `Berakhot 40b:2→3 ↔ JT Berakhot 6:2:3` [2→62]), plus **4** companion source snaps (e.g. `JT Yoma 5:6:2→1 → Tosefta Yoma (Lieberman) 3:2` [2→95]) and **9** companion target snaps (e.g. `JT Berakhot 8:8:7 → Bereshit Rabbah 66:5→6` [5→88], `JT Berakhot 8:5:6 & 8:5:8 → Bereshit Rabbah 82:14→15`, `JT Berakhot 8:3:1-2 → Tosefta Berakhot (Lieberman) 5:28→27` [5→76], `JT Eruvin 5:7:3 → Tosefta Eruvin (Lieberman) 5:1→2` [5→76], `JT Megillah 1:5:3 → Ruth Rabbah 4:4→5` [9→73]).
    - On curated Berakhot, companion target snaps synthesize replacement static snippets deterministically offline via `CompanionResolver` (`Bereshit_Rabbah_66.6.json`, `Bereshit_Rabbah_82.15.json`; replacing unused `66.5` / `82.14`) so Berakhot stays 100% static/offline (`2,881` static files unchanged in count; `public/data/coverage.json` updated to **14,070** indexed parallels: `2,153` Berakhot + `11,917` live across `1,629` files).
    - Uses `RawStore` reuse and an exact O(n+m) bigram fast-path in `scorePair` to keep `buildData()` fast; set `hookTimeout: 30_000` in `vite.config.ts` so parallel Vitest workers running `buildData()` never hit the 10s default hook timeout.
  - **Before / After Audit Delta (`npm run audit:quality`):** Structural issues `2 → 0`, symmetry issues `1 → 0`, Tosefta `±1` collisions `19 → 0`, ultra-short `7 → 5`, narrow-span strong `±1` misalignments `125 (88 non-colliding) → 102 (66 non-colliding)`, low-overlap `295 → 288`.
  - **Tests:** Added `tests/catalogQuality.test.ts` (5 tests asserting 100% bidirectional symmetry across all 8 tractates, 0 exact/`±1` Tosefta collisions, 0 unanchored live refs, `Sukkah 45b:13 → 46a:1` Mesoret HaShas stub rescue, and verified Tier 2 snap rescues). **284/284 tests pass** across 14 test files (`goldenSet.test.ts` 55/55 untouched).
- **Reason:** Eliminates structural/symmetry edge cases, adjacent Standard-vs-Lieberman badge noise, 1-word intro-header stubs, and the clearest off-by-one Sefaria link errors across all 8 catalog tractates while preserving legitimate conceptual parallels, golden-set integrity, and deterministic offline builds.

#### D-035: Seder Moed 12/12 Catalog Expansion, Single-Talmud Support (`Shekalim`) & 13/13 *Tosefta Kifshutah* Completion

- **Date:** 2026-12-18
- **Extends:** D-028 (hybrid catalog), D-029 (bidirectional cross-tractate *Mesoret HaShas*), D-030 (live baseline parallels), D-032 (*Tosefta Kifshutah*), D-033 (`/updates` coverage checklist), and D-034 (cross-catalog quality remediation).
- **Decision:**
  - **Expand live catalog from 8 → 13 tractates (`Berakhot` + complete `12 / 12` Seder Moed):** Added **Shekalim** (`shekalim`, Yerushalmi-only), **Beitzah** (`beitzah`, Bavli `2a–40b`, JT 5 ch), **Rosh Hashanah** (`rosh-hashanah`, Bavli `2a–35a`, JT 4 ch), **Moed Katan** (`moed-katan`, Bavli `2a–29a`, JT 3 ch), and **Chagigah** (`chagigah`, Bavli `2a–27a`, JT 3 ch) in canonical Seder order in `src/app/tractates.ts` and wired all 12/12 Seder Moed `catalogId`s in `src/app/shasCatalog.ts`.
  - **First-class single-Talmud corpus architecture (`src/app/tractates.ts`, `src/app/urlState.ts`, `HomeScreen.tsx`, `TopBar.tsx`, `UpdatesPage.tsx`):**
    - Generalized `TractateMeta` with nullable `bavliLastAmud: string | null` (`shekalim` has `bavliLastAmud: null`, `bavliSections: []`) plus `hasTalmud(id, talmud)`, `defaultTalmudForTractate(id)`, `defaultSectionForTractate(id)`, and `tractatesForTalmud(talmud)`.
    - Corpus-gated `BOOK_TITLE_TO_TRACTATE` (`tractateIdForBookTitle`) so Vilna-printed Bavli-edition `Shekalim` refs are never misrouted into Bavli `shekalim`.
    - Updated URL route slug matching to `[a-z-]+` for hyphenated multi-word tractates (`rosh-hashanah`, `moed-katan`) and normalized unavailable-corpus routes (`/bavli/shekalim/...` → `/yerushalmi/shekalim/1:1` via `replaceState`).
    - In `TopBar.tsx`, disabled the unavailable corpus toggle button with a localized tooltip (`No Bavli Gemara for Shekalim` / `אין גמרא בבלי למסכת שקלים`); in `HomeScreen.tsx`, auto-switches to Yerushalmi when Shekalim is chosen (and falls back cleanly to Berakhot when Bavli is clicked).
  - **Offline Sefaria baseline + *Mesoret HaShas* + *Tosefta Kifshutah* rollout across all 5 new tractates (`13 / 13` TK completion):**
    - Fetched Sefaria baseline link/shape snapshots (`raw/live-tractates/`, `449` calls, `0` errors, `11 MB` total across all 12 Moed tractates) and *Tosefta Kifshutah* snapshots (`raw/tk-cache/`, `305` calls, `0` errors, `30 MB` total across all 13 tractates; guarded `shekalim` against Bavli extraction/matching in `fetch-tosefta-kifshutah.ts` and `mine-tosefta-kifshutah.ts`, and added self-tractate Hebrew prose aliases for `beitzah`, `rosh-hashanah`, and `moed-katan` in `scripts/lib/tkProseRefs.ts`).
    - Rebuilt `public/data/` (**3,288** files, `33 MB`, zero individual files >10 MB) and `public/data/coverage.json` (**17,621** indexed parallels across 13 tractates: `1,754` Shared Mishnah, `8,850` Direct Talmud, `4,156` Tosefta, `2,861` Midrash; `14,179` baseline, `2,400` *Mesoret HaShas* across `12/12` Bavli tractates incl. `81` bidirectional Berakhot ↔ Moed pairs across `71` sections, **`892` *Tosefta Kifshutah* across `13/13` tractates**, `150` *Yefeh Einayim* in Berakhot).
    - Net-new *Tosefta Kifshutah* additions across the 5 new tractates (`+189` after D-034 adjacent Tosefta dedup): **Shekalim** (`3`: `3` JT Tosefta, `0` Bavli/two-hop), **Beitzah** (`87`: `59` Tosefta + `14` two-hop pairs = `28`), **Rosh Hashanah** (`50`: `34` Tosefta + `8` two-hop pairs = `16`), **Moed Katan** (`19`: `17` Tosefta + `1` two-hop pair = `2`), **Chagigah** (`30`: `18` Tosefta + `6` two-hop pairs = `12`). Live-verified `SefariaLiveClient.getSnippet()` on accepted Lieberman Tosefta refs across all 5 tractates (unbolded `CC-BY` Hebrew, `±1` context, `CC0` English where available and graceful Hebrew-only on `Moed Katan`).
  - **Quality & UI verification:** `npm run audit:quality` verified **0** structural issues, **0** symmetry bugs (`218` multi-section caps OK), **0** exact/`±1` Tosefta collisions, **0** category overlaps, and **0** provenance/text hygiene issues across all `17,621` entries (`2,219` parallel files). Updated `/updates` (*Mesoret HaShas* `✓ Live` for `12/12` Bavli tractates with `—` in Shekalim's cell; *Tosefta Kifshutah* `✓ 13/13 Live`; `12 / 12` Seder Moed) and `AboutDialog` (EN + pure HE with zero Latin letters). **287/287 tests pass** across 14 test files (`goldenSet.test.ts` 55/55 untouched).
- **Reason:** Completes all of Seder Moed (12/12) with full baseline, *Mesoret HaShas*, and *Tosefta Kifshutah* coverage, and establishes the reusable single-Talmud architecture needed for future Yerushalmi-only (Zeraim) and Bavli-only (Kodashim/Niddah) tractates.

#### D-036: Full Seder Zeraim 11/11 Yerushalmi Expansion & 23/23 *Tosefta Kifshutah* Rollout

- **Date:** 2026-12-18
- **Extends:** D-032 (*Tosefta Kifshutah*), D-033 (`/updates` coverage checklist), D-034 (cross-catalog quality remediation), and D-035 (single-Talmud catalog architecture).
- **Decision:**
  - **Expand live catalog from 13 → 23 of 48 Shas tractates (`11 / 11` Seder Zeraim + `12 / 12` Seder Moed):** Added all 10 remaining Yerushalmi-only tractates of Seder Zeraim in canonical Shas order right after `berakhot` (`peah`, `demai`, `kilayim`, `sheviit`, `terumot`, `maasrot`, `maaser-sheni`, `challah`, `orlah`, `bikkurim`) in `src/app/tractates.ts`, `src/app/shasCatalog.ts`, and `src/app/i18n.ts`. All 10 have `bavliLastAmud: null` and verified Sefaria `/api/shape/` `yerushalmiHalakhotPerChapter` arrays (364 Yerushalmi halakhot total; note `Jerusalem Talmud Bikkurim` has 3 chapters vs. 4 in Mishnah).
  - **Title normalization & prose shorthand upgrades:** Added `TOSEFTA_TRACTATE_ALIASES` in `scripts/strategies/toseftaStrategy.ts` (`maaserot → maasrot`, `hallah → challah`, `bikurim → bikkurim`, `kippurim → yoma`, `taaniyot → taanit`, `yomtov → beitzah`) and expanded `scripts/lib/tkProseRefs.ts` with Zeraim self-aliases (`כלאיים`, `מע"ש`/`מע״ש`, `בכורים`) plus `ירוש'` shorthand in `YER_RE` (rescuing genuine prose Yerushalmi citations in `Shevi'it`, `Terumot`, `Berakhot`, and `Eruvin`).
  - **Offline Sefaria baseline + *Tosefta Kifshutah* rollout (`23 / 23` TK completion):**
    - Fetched Sefaria baseline link/shape snapshots into `raw/live-tractates/` (`449` calls, `0` errors; `14 MB` total across all 22 live tractates) and *Tosefta Kifshutah* snapshots into `raw/tk-cache/` (`361` calls, `0` errors; `40 MB` total across all 23 tractates; warm `--offline` re-runs make `0` network calls).
    - Net-new *Tosefta Kifshutah* entries across the 10 Zeraim tractates (`+61` JT → Lieberman Tosefta entries, `21` `±1`-snapped, `16` rescued; plus `+1` Berakhot [`JT Berakhot 2:3:2 → Tosefta Berakhot (Lieberman) 2:13`, reusing existing static snippet] and `+1` Eruvin from `ירוש'` shorthand = `+63` total): **Peah** (`9`), **Demai** (`8`), **Kilayim** (`7`), **Shevi'it** (`8`), **Terumot** (`11`), **Ma'asrot** (`3`), **Ma'aser Sheni** (`10`), **Challah** (`4`), **Orlah** (`0` net-new beyond baseline across 1-chapter Tosefta / 40 DHs), **Bikkurim** (`1`).
    - Updated `buildCoverageReport(files, rawDir)` in `scripts/build-berakhot-data.ts` so `sources.toseftaKifshutah.active` reflects whether TK has been mined (`toseftaKifshutah > 0 || existsSync(tk-shape.json)`), accurately reporting **`23 / 23`** mined tractates on `/updates` while showing exact net-new count `✓ 0` for `Orlah`.
    - Live-verified `SefariaLiveClient.getSnippet()` on 6 Zeraim Lieberman Tosefta refs (`Peah`, `Shevi'it`, `Terumot`, `Ma'aser Sheni`, `Challah`, `Bikkurim`): unbolded `CC-BY` Hebrew, `±1` context, `CC0` English on `Ma'aser Sheni` / `Challah` / `Bikkurim`, graceful Hebrew-only on `Peah` / `Shevi'it` / `Terumot`.
  - **Final 23-tractate build, quality & test verification:**
    - `public/data/` holds **3,615** files (`35 MB`, 0 individual files > 10 MB) and **19,911** indexed parallels (**1,754** Shared Mishnah, **9,816** Direct Talmud incl. `+966` bidirectional Bavli Moed ↔ JT Zeraim entries, **5,170** Tosefta, **3,171** Midrash; **16,406** baseline, **2,400** *Mesoret HaShas* across `12/12` Bavli tractates, **955** *Tosefta Kifshutah* across **`23/23`** tractates, **150** *Yefeh Einayim*).
    - `npm run audit:quality` verified **0** structural issues, **0** symmetry bugs (`230` multi-section caps OK), **0** exact/`±1` Tosefta collisions, **0** category overlaps, and **0** provenance/text hygiene issues across all `19,911` entries (`2,546` parallel files).
    - Raised `testTimeout: 30_000` alongside `hookTimeout: 30_000` in `vite.config.ts` so full 23-tractate `buildData()` determinism tests never flake under parallel Vitest workers. Updated `AboutDialog` (EN + pure HE) and all test suites (**288/288 tests pass** across 14 test files; `goldenSet.test.ts` 55/55 untouched).
- **Reason:** Completes the entire first two Sedarim of Shas (Seder Zeraim `11/11` + Seder Moed `12/12` = 23 of 48 tractates) with baseline parallels, cross-Seder Bavli Moed ↔ JT Zeraim pivoting, and 100% *Tosefta Kifshutah* coverage.

#### D-037: Macro Book-Level Connections Explorer (`/connections`)

- **Date:** 2026-12-18
- **Extends:** D-031 (Dedicated Home Screen at `/`), D-033 (`/updates` coverage report pattern), and the offline `build:data` pipeline.
- **Decision:**
  - **Auto-generated `public/data/connections.json` (`scripts/lib/connectionsGraph.ts`, `scripts/build-berakhot-data.ts`, `src/core/paths.ts`, `src/core/types.ts`):**
    - Deterministic macro book-level graph emitted during `npm run build:data` (`3,616` static files total; compact JSON **634 KB** raw / **52 KB** gzipped; 0 diffs to all other `public/data/` files).
    - Models **130** books across all 4 corpora: all **12** live Bavli books, all **23** live Yerushalmi books, **61** normalized Tosefta tractates (Standard + Lieberman editions collapsed under one tractate node per book; zero duplicate `(Lieberman)` nodes), and **34** normalized Midrash works (e.g. `Sifrei Zuta; Midrashah shel Lod` → `Sifrei Zuta`, `Midrash Yelamdenu, Selections...` → `Midrash Yelamdenu`). Every node carries both `titleEn` and pure-Hebrew `titleHe` (`0` Latin letters).
    - **No double-counting & within-masechet coverage:** Deduplicates symmetric forward/reverse pairs (`reverseId` + multi-section continuation caps) into **1,487** unique undirected book-level edges totaling **13,447** unique parallel connections (**7,177** within-masechet [`sameTractate: true`, including **12** internal Bavli self-loops like `bavli:shabbat--bavli:shabbat`, same-tractate Bavli ↔ Yerushalmi, and same-tractate Talmud ↔ Tosefta] + **6,270** cross-book bridges; **1,128** one-way links to tractates outside the 23-tractate catalog are excluded and disclosed transparently). Each edge stores `byCategory`, `byProvenance`, optional sparse `byCell` (emitted only when multiple categories and provenances co-occur on the same edge) for exact combined filtering, and a deterministic `sampleReaderPath` opening a real example parallel straight in the reader.
    - Exposed via `TextRepository.getConnections()` (`StaticJsonRepository` + `HybridTextRepository`) and `useConnections(enabled)` in `src/app/DataProvider.tsx`, fetched **only** when visiting `/connections` (preserving zero network requests on `/`).
  - **Routing & navigation links (`src/app/urlState.ts`, `src/App.tsx`, `HomeScreen.tsx`, `UpdatesPage.tsx`, `AboutDialog.tsx`, `AttributionFooter.tsx`):**
    - Added `/connections` top-level route (normalizing `/connections/` via `replaceState`), `navigateConnections()`, and `navigateReaderPath()` with full Back/Forward `popstate` support.
    - Linked cleanly from `HomeScreen` (alongside `/updates`), `UpdatesPage` top nav, `AboutDialog`, and `AttributionFooter`.
  - **`<ConnectionsPage />` (`src/components/ConnectionsPage.tsx`, `src/app/i18n.ts`):**
    - Macro book-level only (no daf/chapter micro-zoom), rendered in pure React + SVG with **zero external charting dependencies** (`polarToCartesian`, quadratic Bézier cross-node chords, outward cubic Bézier perimeter petals for within-book self-loops, non-overlapping radial hub labels).
    - Matches the exact flat crisp editorial design system (`bg-page`, `border-rule`, subdued ink palette, no `<TopBar />`, quiet corner `ע · E` switch), featuring a live 4-stat strip (`Visible connections`, `Active books`, `Within masechet`, `Cross-book bridges`), Category × Provenance × Scope × Book filters + Reset, and an interactive Top Connected Pairs / Selected Book Inspector with `Sample →` and `Open in Reader →` deep links, in full EN and pure-HE RTL parity (`0` Latin letters in Hebrew mode).
  - **Tests:** Added `ConnectionsGraph` schema/normalization/deduplication/Hebrew-title checks in `tests/dataLayer.test.ts`, message function samples in `tests/i18n.test.ts`, and 3 `/connections` UI/routing/filtering/RTL tests in `tests/ui.test.tsx`. **293/293 tests pass** across 14 test files (`goldenSet.test.ts` 55/55 and `uiBoundary.test.ts` untouched).
- **Reason:** Gives readers and researchers an interactive, macro-level view of how all 4 rabbinic corpora interconnect across our 23-tractate catalog—surfacing within-masechet bridges, self-parallels, and cross-corpus hubs without third-party chart bloat or runtime link discovery.

#### D-038 (Batch 1): Seder Nashim Expansion — *Yevamot* & *Ketubot* (Baseline, *Mesoret HaShas*, `25 / 25` *Tosefta Kifshutah* & Connections Graph)

- **Date:** 2026-12-19
- **Extends:** D-030 (live baseline parallels), D-032 (*Tosefta Kifshutah*), D-033 (`/updates` coverage report), D-034 (cross-catalog quality remediation), D-035/D-036 (catalog expansion), and D-037 (`/connections` graph).
- **Decision:**
  - **Expand live catalog from 23 → 25 of 48 Shas tractates (`11 / 11` Seder Zeraim · `12 / 12` Seder Moed · `2 / 7` Seder Nashim):** Added dual-Talmud **Yevamot** (`yevamot`, Bavli `2a–122b` [242 amudim], JT 16 chapters [143 halakhot]) and **Ketubot** (`ketubot`, Bavli `2a–112b` [222 amudim], JT 13 chapters [121 halakhot]) in canonical Shas order in `src/app/tractates.ts`, `src/app/shasCatalog.ts`, and `src/app/i18n.ts`. Added defensive Tosefta title aliases (`yebamot → yevamot`, `ketubbot → ketubot`) in `toseftaStrategy.ts` and `connectionsGraph.ts`, explicit pure-Hebrew Midrash mappings (`Bereshit Rabbati → בראשית רבתי`, `Midrash Lekach Tov on Ruth → מדרש לקח טוב על רות`), and parameterized `connectionsCrossShasNote(bavliCount, yerushalmiCount, omitted)` in `i18n.ts` / `ConnectionsPage.tsx` so corpus counts never hardcode.
  - **Offline Sefaria baseline + *Mesoret HaShas* + *Tosefta Kifshutah* rollout (`✓ 25 / 25 Live`):**
    - Fetched baseline link/shape snapshots (`raw/live-tractates/{yevamot,ketubot}/`: `402` + `357` cached files, `0` errors; `18 MB` total across all 24 live tractates; `--offline` re-run = `0` calls) and *Tosefta Kifshutah* snapshots (`raw/tk-cache/{yevamot,ketubot}/`: `271` + `240` cached files across `14` + `12` TK chapters / `729` + `478` DH comments, `0` errors; `48 MB` total across all 25 tractates; `--offline` re-run = `0` calls).
    - **Yevamot (`2,650` indexed parallels):** `387` Shared Mishnah, `1,348` Direct Talmud, `617` Tosefta, `298` Midrash — `2,005` baseline + `500` *Mesoret HaShas* + **`145` *Tosefta Kifshutah*** (`79` Bavli Tosefta + `40` JT Tosefta [`18` `±1`-snapped, `15` rescued; `87` prose JT hits beyond `/api/links/`] + `13` bidirectional two-hop Bavli ↔ Yerushalmi pairs = `26` entries).
    - **Ketubot (`1,949` indexed parallels):** `293` Shared Mishnah, `1,048` Direct Talmud, `495` Tosefta, `113` Midrash — `1,491` baseline (with `5` adjacent `±1` Standard-vs-Lieberman collisions automatically collapsed to TK Lieberman by D-034) + `329` *Mesoret HaShas* + **`129` *Tosefta Kifshutah*** (`57` Bavli Tosefta + `36` JT Tosefta [`26` `±1`-snapped, `17` rescued; `51` prose JT hits beyond `/api/links/`] + `18` bidirectional two-hop Bavli ↔ Yerushalmi pairs = `36` entries).
    - **Cross-Seder back-links:** Existing Zeraim/Moed tractates automatically gained `+284` newly bidirectional cross-Seder entries, including `+5` newly bidirectional Berakhot *Mesoret HaShas* `reverseId`s (`81 → 86` across `75` sections: `19a`, `21b` [×2], `24b`, `60a`), with `0` diffs on Berakhot primary texts, Yerushalmi files, or snippets.
    - Live-verified `SefariaLiveClient.getSnippet()` on `Tosefta Yevamot (Lieberman)` (`13:7`, `14:5`) and `Tosefta Ketubot (Lieberman)` (`2:3`, `12:4`): unbolded `CC-BY` JTS Vienna Hebrew, `±1` context, graceful Hebrew-only (`0%` Lieberman English on Sefaria).
  - **Final 25-tractate build, `/connections`, quality & test verification:**
    - `public/data/` holds **4,338** files (`42 MB`, 0 individual files > 10 MB) and **`24,794`** indexed parallels (`2,434` Shared Mishnah, `12,496` Direct Talmud, `6,282` Tosefta, `3,582` Midrash; `20,177` baseline, `3,238` *Mesoret HaShas* across `14 / 14` Bavli tractates, **`1,229` *Tosefta Kifshutah* across `25 / 25` tractates**, `150` *Yefeh Einayim*).
    - `public/data/connections.json` expanded automatically to **136** books (`14` Bavli, `25` Yerushalmi, `61` Tosefta, `36` Midrash; `0` Latin letters in Hebrew titles), **1,750** undirected edges (`14` Bavli self-loops), and **`16,424`** deduplicated connections (`8,976` within-masechet + `7,448` cross-book; `1,474` omitted out-of-catalog one-way Talmud refs; **`1,091`** deduplicated TK connections across `52` edges; `Bavli Yevamot ↔ JT Yevamot` = `502`, `Bavli Ketubot ↔ JT Ketubot` = `416`).
    - `npm run audit:quality` verified **0** structural issues, **0** symmetry bugs (`336` multi-section caps OK), **0** exact/`±1` Tosefta collisions, **0** category overlaps, and **0** provenance/text hygiene issues across all `24,794` entries (`3,268` parallel files). Updated `AboutDialog` (EN + pure HE) and all test suites (**294/294 tests pass** across 14 test files; `goldenSet.test.ts` 55/55 and `uiBoundary.test.ts` untouched).
- **Reason:** Opens Seder Nashim with its two largest tractates (*Yevamot* and *Ketubot*), reaching the halfway mark of Shas (`25 / 48` tractates) while maintaining 100% *Tosefta Kifshutah* coverage, 100% bidirectional symmetry, and live `/updates` + `/connections` integration.

#### D-039: Phrase-Anchored Word-Diff Alignment, Leading-Waw (`ו-`) Equivalence & Split-Baraita Span Rescue

- **Date:** 2026-12-20
- **Refines / Extends:** D-020 (Hebrew word-level diff) and D-034 (cross-catalog build-time remediation).
- **Decision:**
  - **Reader-diff token normalization & leading-waw (`ו-`) equivalence (`src/core/hebrewDiff.ts`):**
    - Added `normalizeDiffWord()` (strips cantillation, niqqud, punctuation, and bracketed editorial markers and folds final letters `ךםןףץ → כמנפצ`, **without** calling `foldMatres`) and `diffTokensMatch()` (exact stem match OR leading conjunction `ו-` equivalence on identical stems of length `≥ 2`, including double-waw before a waw-initial stem such as `וורבי ↔ ורבי` / `וותיקין ↔ ותיקין`).
    - **Preserves genuine orthographic/spelling variants and non-`ו` prefixes in reader highlights:** `לעוזיהו` vs. `לעוזיה`, `ספירו` vs. `ספרו`, `חייא` vs. `חיא`, `הָאַשְׁמֹרֶת` vs. `האשמורת`, `דבריהם` vs. `דבריהן`, and `לא` vs. `שלא` / `דאמר` vs. `אמר` remain highlighted as textual differences.
    - Kept existing `normalizeHebrewWord`, `foldMatres`, and `lcsMatch` exports untouched so offline scoring pipelines (`hebrewScoring.ts`, `mine-tosefta-kifshutah.ts`, `catalogRemediation.ts`, `audit-catalog-quality.ts`, `sefariaLiveClient.ts`) experience zero score drift.
  - **Phrase-anchored alignment, orphan stop-word guard & local clause transposition (`alignDiffTokens` in `src/core/hebrewDiff.ts`):**
    - Replaced naive tie-breaking LCS in `diffHebrewLines()` with a deterministic two-state contiguity-weighted DP (`+1.0` base match, `+0.65` contiguous diagonal run bonus, `+0.02 * (1 - |posA - posB|)` positional proximity tie-breaker; zero external dependencies, rolling float rows over counting tokens so standalone punctuation/markers never interrupt runs).
    - **Orphan function/title guard (`isDiffStopToken`):** Unmatches isolated singleton stop-words (`רבי`, `רב`, `רבן`, `אמר`, `אומרים`, `אומר`, `בן`, `בר`, `ברבי`, `לו`, `לה`, `לא`, `על`, `של`, `את`, `כל`, plus leading-`ו` variants) separated by `≥ 6` unmatched counting tokens from nearest aligned neighbors when neither adjacent token aligns, preventing stray words inside an unmatched preamble from being stolen away from contiguous phrases like `אמר רבי חייא`.
    - **Local clause transposition check (`±4` counting tokens):** Pairs unique 1-to-1 unmatched content words (`length ≥ 3`, non-stop) sitting within `±4` counting tokens of a shared aligned anchor (e.g. `יוֹתָם לֹא הָיָה לוֹ` vs. `שלא היה לו יותם`), keeping monotonic `pairs` untouched for `phraseWords()` low-overlap gating.
  - **Conservative build-time split-baraita `±1` span expansion (`evaluateSpanExpansion` / `applyGatedSpanExpansion` in `scripts/lib/catalogRemediation.ts`, wired into `scripts/build-berakhot-data.ts`):**
    - Runs strictly offline with zero network calls on narrow (`≤ 2`-segment) `baseline` companion (`tosefta` / `midrash`) entries when both primary Talmud and companion texts are cached on disk (gracefully skipping live-hydrated external books not cached in `raw/`, such as `Tosefta Negaim 8:7` for `Moed Katan 7b:6–7`).
    - Expands `start - 1` or `end + 1` by 1 segment only when the adjacent segment is non-Mishnah, non-Hadran, substantive (`≥ 4` CW), adds `≥ 3` new content words from the unmatched portion of the target (`≥ 8%` coverage gain), achieves `≥ 30%` adjacent-segment lexical precision (blocking unrelated Gemara shakla v'tarya), forms a `≥ 2`-new-CW contiguous phrase anchor with the target, and causes zero key or D-016 Tosefta edition collisions.
    - Rescued **106** split-baraita spans across the 25-tractate catalog (e.g. `Berakhot 3b:10–11 ↔ Tosefta Berakhot 1:3`, `Berakhot 2b:4–5 ↔ Tosefta Berakhot 1:1`, `Berakhot 26b:5–7 ↔ Bamidbar Rabbah 2:1`, `JT Berakhot 8:3:1–3 ↔ Tosefta Berakhot (Lieberman) 5:27`), with zero diffs to Berakhot primary texts or static snippets and `npm run audit:quality` remaining completely clean (`0` structural, `0` symmetry, `0` exact/`±1` Tosefta collisions, `0` hygiene issues; ultra-short `8 → 7`).
  - **Verification & Vitest stability:** Added `poolOptions.forks.maxForks: 4` and `45_000` timeouts in `vite.config.ts` to eliminate parallel worker RPC contention during multi-tractate `buildData()` hooks. Added full `Moed Katan 7b:6–7 ↔ Tosefta Negaim 8:7`, leading-`ו`, orthographic preservation, orphan guard, and `evaluateSpanExpansion` regression tests in `tests/hebrewDiff.test.ts` and `tests/catalogQuality.test.ts` (**299/299 tests pass** across 14 test files; `goldenSet.test.ts` 55/55 and `uiBoundary.test.ts` untouched).
- **Reason:** Fixes classic Hebrew parallel-diff noise (stolen `רבי`/`אמר` tokens, false highlights on leading `ו-` and locally transposed clause words) while preserving real textual/orthographic variants for scholars, and captures split multi-segment baraitot automatically whenever offline texts allow.

#### D-038 (Batch 2): Seder Nashim Expansion — *Nedarim*, *Nazir* & *Sotah* (Baseline, *Mesoret HaShas*, `28 / 28` *Tosefta Kifshutah* & Connections Graph)

- **Date:** 2026-12-20
- **Extends:** D-030 (live baseline parallels), D-032 (*Tosefta Kifshutah*), D-033 (`/updates` coverage report), D-034 & D-039 (cross-catalog quality remediation & split-baraita span rescue), D-037 (`/connections` graph), and D-038 Batch 1 (*Yevamot* & *Ketubot*).
- **Decision:**
  - **Expand live catalog from 25 → 28 of 48 Shas tractates (`11 / 11` Seder Zeraim · `12 / 12` Seder Moed · `5 / 7` Seder Nashim):** Added dual-Talmud **Nedarim** (`nedarim`, Bavli `2a–91b` [180 amudim], JT 11 chapters [94 halakhot]), **Nazir** (`nazir`, Bavli `2a–66b` [130 amudim; empty `33b` handled cleanly], JT 9 chapters [55 halakhot]; canonical Lieberman/TK title `Nazir`, not `Nezirut`), and **Sotah** (`sotah`, Bavli `2a–49b` [96 amudim], JT 9 chapters [73 halakhot]) in canonical Shas order in `src/app/tractates.ts`, `src/app/shasCatalog.ts`, and `src/app/i18n.ts`. Added defensive Tosefta alias `nezirut → nazir` in `toseftaStrategy.ts`, prose alias `נזירות` for `nazir` in `scripts/lib/tkProseRefs.ts`, and explicit pure-Hebrew Midrash mapping (`Midrash Mishlei → מדרש משלי`) in `scripts/lib/connectionsGraph.ts`.
  - **Offline Sefaria baseline + *Mesoret HaShas* + *Tosefta Kifshutah* rollout (`✓ 28 / 28 Live`):**
    - Fetched baseline link/shape snapshots (`raw/live-tractates/{nedarim,nazir,sotah}/`: `286` + `195` + `179` cached files, `0` errors; `21 MB` total across all 27 live tractates; `--offline` re-run = `0` calls) and *Tosefta Kifshutah* snapshots (`raw/tk-cache/{nedarim,nazir,sotah}/`: `154` + `129` + `165` cached files across `7` + `6` + `15` TK chapters / `217` + `263` + `695` DH comments, `0` errors; `55 MB` total across all 28 tractates; `--offline` re-run = `0` calls).
    - **Nedarim (`1,260` indexed parallels):** `296` Shared Mishnah, `582` Direct Talmud, `287` Tosefta, `95` Midrash — `1,050` baseline + `136` *Mesoret HaShas* + **`74` *Tosefta Kifshutah*** (`48` Tosefta [`30` Bavli + `18` JT; `8` `±1`-snapped, `7` rescued; `30` prose JT hits beyond `/api/links/`] + `13` bidirectional two-hop Bavli ↔ Yerushalmi pairs = `26` entries).
    - **Nazir (`1,032` indexed parallels):** `156` Shared Mishnah, `415` Direct Talmud, `303` Tosefta, `158` Midrash — `806` baseline + `127` *Mesoret HaShas* + **`99` *Tosefta Kifshutah*** (`71` Tosefta [`43` Bavli + `28` JT; `18` `±1`-snapped, `11` rescued; `44` prose JT hits beyond `/api/links/`] + `14` bidirectional two-hop Bavli ↔ Yerushalmi pairs = `28` entries).
    - **Sotah (`1,622` indexed parallels):** `194` Shared Mishnah, `633` Direct Talmud, `361` Tosefta, `434` Midrash — `1,396` baseline + `148` *Mesoret HaShas* + **`78` *Tosefta Kifshutah*** (`46` Tosefta after adjacent edition dedup [`31` Bavli + `16` JT accepted; `16` `±1`-snapped, `10` rescued; `39` prose JT hits beyond `/api/links/`] + `16` bidirectional two-hop Bavli ↔ Yerushalmi pairs = `32` entries).
    - **Cross-Seder back-links & Berakhot integrity:** Existing catalog tractates automatically gained newly bidirectional cross-Seder entries, including `+11` newly bidirectional Berakhot *Mesoret HaShas* `reverseId`s (`86 → 97` across `86` sections), with `0` diffs on Berakhot primary texts, Yerushalmi files, or static snippets.
    - **D-039 split-baraita span expansion on 28 tractates:** `remediation.spanExpandedCompanion` rescued **`129`** split-baraita spans across the 28-tractate catalog (`+23` new rescues on `nedarim`, `nazir`, and `sotah`), alongside `42` D-034 adjacent Tosefta edition collapses (`+7`).
    - Live-verified `SefariaLiveClient.getSnippet()` on 6 accepted Lieberman Tosefta refs (`Tosefta Nedarim (Lieberman) 1:1`, `1:5`; `Tosefta Nazir (Lieberman) 2:6`, `2:10`; `Tosefta Sotah (Lieberman) 4:8`, `11:5`): unbolded `CC-BY` JTS Vienna Hebrew, `±1` context, graceful Hebrew-only (`0%` English on Nedarim/Nazir, `2.1%` partial `CC0` English on Sotah).
  - **Final 28-tractate build, `/connections`, quality & test verification:**
    - `public/data/` holds **4,952** files (`46 MB`, 0 individual files > 10 MB) and **`29,025`** indexed parallels (`3,080` Shared Mishnah, `14,443` Direct Talmud, `7,233` Tosefta, `4,269` Midrash; `23,740` baseline, `3,655` *Mesoret HaShas* across `17 / 17` Bavli tractates, **`1,480` *Tosefta Kifshutah* across `28 / 28` tractates**, `150` *Yefeh Einayim*).
    - `public/data/connections.json` expanded automatically to **143** books (`17` Bavli, `28` Yerushalmi, `61` Tosefta, `37` Midrash; `0` Latin letters in Hebrew titles), **2,112** undirected edges (`17` Bavli self-loops), and **`19,266`** deduplicated connections (`10,402` within-masechet + `8,864` cross-book; `1,555` omitted out-of-catalog one-way Talmud refs; **`1,299`** deduplicated TK connections across `61` edges).
    - `npm run audit:quality` verified **0** structural issues, **0** symmetry bugs (`440` multi-section caps OK), **0** exact/`±1` Tosefta collisions, **0** category overlaps, and **0** provenance/text hygiene issues across all `29,025` entries (`3,882` parallel files). Updated `AboutDialog` (EN + pure HE) and all test suites (**300/300 tests pass** across 14 test files; `goldenSet.test.ts` 55/55, `uiBoundary.test.ts`, and all D-039 tests intact).
- **Reason:** Brings Seder Nashim to `5 / 7` (`28 / 48` Shas tractates overall) with full baseline parallels, bidirectional cross-Seder *Mesoret HaShas*, `28 / 28` *Tosefta Kifshutah*, D-039 split-baraita span rescue, and live `/updates` + `/connections` integration—leaving only *Gittin* and *Kiddushin* to complete Seder Nashim.

#### D-038 (Batch 3): Full Seder Nashim `7 / 7` Completion — *Gittin* & *Kiddushin* (`30 / 48` Shas, `30 / 30` *Tosefta Kifshutah* & Connections Graph)

- **Date:** 2026-12-20
- **Extends:** D-030 (live baseline parallels), D-032 (*Tosefta Kifshutah*), D-033 (`/updates` coverage report), D-034 & D-039 (cross-catalog quality remediation & split-baraita span rescue), D-037 (`/connections` graph), and D-038 Batches 1–2 (*Yevamot*–*Sotah*).
- **Decision:**
  - **Expand live catalog from 28 → 30 of 48 Shas tractates — completing three full Sedarim (`11 / 11` Seder Zeraim · `12 / 12` Seder Moed · `7 / 7` Seder Nashim):** Added dual-Talmud **Gittin** (`gittin`, Bavli `2a–90b` [178 amudim], JT 9 chapters [75 halakhot]) and **Kiddushin** (`kiddushin`, Bavli `2a–82b` [162 amudim], JT 4 chapters [43 halakhot]) in canonical Shas order in `src/app/tractates.ts`, `src/app/shasCatalog.ts`, and `src/app/i18n.ts`. Added defensive Tosefta aliases (`gitin → gittin`, `kidushin → kiddushin`) in `scripts/strategies/toseftaStrategy.ts` and self-tractate Hebrew prose aliases (`גטין` for `gittin`, `קדושין` for `kiddushin`) in `scripts/lib/tkProseRefs.ts`, with JT chapter bounds (`1..9` for Gittin, `1..4` for Kiddushin) resolved independently of Tosefta/TK chapter bounds (`1..7` and `1..5`).
  - **Offline Sefaria baseline + *Mesoret HaShas* + *Tosefta Kifshutah* rollout (`✓ 30 / 30 Live`):**
    - Fetched baseline link/shape snapshots (`raw/live-tractates/{gittin,kiddushin}/`: `264` + `211` cached files, `0` errors; `23 MB` total across all 29 live tractates) and *Tosefta Kifshutah* snapshots (`raw/tk-cache/{gittin,kiddushin}/`: `153` + `110` cached API files across `7` + `5` TK chapters / `294` + `223` DH comments and `83` + `73` Lieberman halakhot, `0` errors; `60 MB` total across all 30 tractates; `--offline` re-runs = `0` network calls).
    - **Gittin (`1,694` indexed parallels):** `213` Shared Mishnah, `972` Direct Talmud, `441` Tosefta, `68` Midrash — `1,218` baseline + `347` *Mesoret HaShas* + **`129` *Tosefta Kifshutah*** (`93` Tosefta [`66` Bavli + `27` JT; `16` `±1`-snapped, `13` rescued; `44` prose JT hits beyond `/api/links/`] + `18` bidirectional two-hop Bavli ↔ Yerushalmi pairs = `36` entries).
    - **Kiddushin (`1,671` indexed parallels):** `117` Shared Mishnah, `926` Direct Talmud, `341` Tosefta, `287` Midrash — `1,292` baseline + `331` *Mesoret HaShas* + **`48` *Tosefta Kifshutah*** (`40` Tosefta [`24` Bavli + `16` JT; `10` `±1`-snapped, `9` rescued; `40` prose JT hits beyond `/api/links/`] + `4` bidirectional two-hop Bavli ↔ Yerushalmi pairs = `8` entries).
    - **Cross-Seder back-links & Berakhot integrity:** Existing catalog tractates automatically gained newly bidirectional cross-Seder entries, including `+7` newly bidirectional Berakhot *Mesoret HaShas* `reverseId`s (`97 → 104` across `93` sections; `52` remaining one-way outside the 30-tractate catalog), with `0` diffs on Berakhot primary texts, Yerushalmi files, or static snippets.
    - **D-039 split-baraita span expansion & D-034 dedup on 30 tractates:** `remediation.spanExpandedCompanion` rescued **`135`** split-baraita spans across the 30-tractate catalog (`+6` new rescues leveraging the newly cached `raw/tk-cache/{gittin,kiddushin}/` texts), alongside `47` D-034 adjacent Tosefta edition collapses (`+5`).
    - Live-verified `SefariaLiveClient.getSnippet()` on 4 accepted Lieberman Tosefta refs (`Tosefta Gittin (Lieberman) 4:4`, `5:6`; `Tosefta Kiddushin (Lieberman) 3:2`, `4:9`): unbolded `CC-BY` JTS Vienna Hebrew, `±1` context, graceful Hebrew-only (`0%` Lieberman English on Sefaria for both tractates).
  - **Final 30-tractate build, `/updates`, `/connections`, quality & test verification:**
    - `public/data/` holds **5,411** files (`50 MB`, 0 individual files > 10 MB) and **`32,809`** indexed parallels (`3,410` Shared Mishnah, `16,760` Direct Talmud, `8,015` Tosefta, `4,624` Midrash; `26,645` baseline, `4,357` *Mesoret HaShas* across `19 / 19` Bavli tractates, **`1,657` *Tosefta Kifshutah* across `30 / 30` tractates** [`1,251` Tosefta + `203` two-hop pairs = `406` entries], `150` *Yefeh Einayim*).
    - `public/data/connections.json` expanded automatically to **147** books (`19` Bavli, `30` Yerushalmi, `61` Tosefta, `37` Midrash; `0` Latin letters in Hebrew titles), **2,391** undirected edges (`19` Bavli self-loops), and **`21,690`** deduplicated connections (`11,409` within-masechet + `10,281` cross-book; `1,567` omitted out-of-catalog one-way Talmud refs; **`1,454`** deduplicated TK connections across `67` edges; `Bavli Gittin ↔ JT Gittin` = `293` [incl. `18` TK], `Bavli Kiddushin ↔ JT Kiddushin` = `227` [incl. `4` TK]).
    - `npm run audit:quality` verified **0** structural issues, **0** symmetry bugs (`501` multi-section caps OK), **0** exact/`±1` Tosefta collisions, **0** category overlaps, and **0** provenance/text hygiene issues across all `32,809` entries (`4,341` parallel files). Updated `AboutDialog` (EN + pure HE) and all test suites (**300/300 tests pass** across 14 test files; `goldenSet.test.ts` 55/55, `uiBoundary.test.ts`, and all D-039 tests intact).
- **Reason:** Completes all `7 / 7` tractates of Seder Nashim—bringing the live catalog to **`30 / 48` Shas tractates** across three complete Sedarim (**Seder Zeraim `11/11`**, **Seder Moed `12/12`**, **Seder Nashim `7/7`**)—with full baseline parallels, `19 / 19` Bavli *Mesoret HaShas*, **`✓ 30 / 30 Live`** *Tosefta Kifshutah*, D-039 split-baraita span rescue, and live `/updates` + `/connections` integration.

#### D-040: Seder Nezikin Batch 1 (*Bava Kamma*, *Bava Metzia*, *Bava Batra*) & Complete Saul Lieberman *Tosefta Kifshutah* Corpus (`33 / 33`)

- **Date:** 2026-12-20
- **Extends:** D-030 (live baseline parallels), D-032 (*Tosefta Kifshutah*), D-033 (`/updates` coverage report), D-034 & D-039 (cross-catalog quality remediation & split-baraita span rescue), D-037 (`/connections` graph), and D-038 (Seder Nashim completion).
- **Decision:**
  - **Expand live catalog from 30 → 33 of 48 Shas tractates (`11 / 11` Seder Zeraim · `12 / 12` Seder Moed · `7 / 7` Seder Nashim · `3 / 8` Seder Nezikin):** Added the three dual-Talmud *Bavot* — **Bava Kamma** (`bava-kamma`, Bavli `2a–119b` [236 amudim], JT 10 chapters [44 halakhot]), **Bava Metzia** (`bava-metzia`, Bavli `2a–119a` [235 amudim; ends cleanly on `119a`], JT 10 chapters [37 halakhot]), and **Bava Batra** (`bava-batra`, Bavli `2a–176b` [350 amudim, longest Bavli tractate in Shas], JT 10 chapters [47 halakhot]) — in canonical Shas order in `src/app/tractates.ts`, `src/app/shasCatalog.ts`, and `src/app/i18n.ts`. Added defensive Tosefta aliases (`baba kamma`/`bava kama` → `bava-kamma`, `baba metzia`/`bava metsia` → `bava-metzia`, `baba batra` → `bava-batra`) in `scripts/strategies/toseftaStrategy.ts`, self-tractate Hebrew prose abbreviations (`ב"ק`/`ב״ק`, `ב"מ`/`ב״מ`, `ב"ב`/`ב״ב`) in `scripts/lib/tkProseRefs.ts`, and Lieberman corpus boundary modeling (`hasToseftaKifshutah` on `TractateMeta` + `applicable: 33` in `coverage.json` and `UpdatesPage.tsx`) so future post-Lieberman tractates (`Sanhedrin`–`Niddah`) render `—` in the TK column and never mark Lieberman's completed `33 / 33` corpus as incomplete.
  - **Offline Sefaria API key helper & Sefaria attribution compliance:** Added `scripts/lib/sefariaHeaders.ts` (`sefariaFetchHeaders`, reading optional `SEFARIA_API_KEY` from `process.env` or untracked `.env.local` into `x-api-key`, wired into `fetch-tosefta-kifshutah.ts` and `fetch-live-tractate-links.ts`; `SefariaLiveClient` browser fetches intentionally omit custom headers to stay CORS-preflight-free and key-free). Paired with the local bundled `public/assets/sefaria-badge.png` badge (`462×240`, zero external requests, zero requests on `/`), non-affiliation notice, `CC-BY` links modification disclosure, Sefaria Name & Logo Usage Guidelines link, and per-edition licensing note in `AttributionFooter.tsx`, `AboutDialog.tsx`, and `i18n.ts`.
  - **Offline Sefaria baseline + *Mesoret HaShas* + complete `33 / 33` *Tosefta Kifshutah* rollout (`✓ 33 / 33 Complete`):**
    - Fetched baseline link/shape snapshots (`raw/live-tractates/{bava-kamma,bava-metzia,bava-batra}/`: `332` + `330` + `437` cached files, `0` errors; `28 MB` total across all 32 live tractates) and *Tosefta Kifshutah* snapshots (`raw/tk-cache/{bava-kamma,bava-metzia,bava-batra}/`: `246` + `225` + `214` cached API files across `11` + `11` + `11` TK chapters / `871` + `942` + `613` DH comments and `218` + `285` + `174` Lieberman halakhot, `0` errors; `71 MB` total across all 33 Lieberman tractates; `--offline` re-runs = `0` network calls).
    - **Bava Kamma (`1,802` indexed parallels):** `255` Shared Mishnah, `902` Direct Talmud, `505` Tosefta, `140` Midrash — `1,279` baseline + `384` *Mesoret HaShas* + **`139` *Tosefta Kifshutah*** (`111` Tosefta after adjacent edition dedup [`113` accepted: `90` Bavli + `23` JT; `32` `±1`-snapped, `23` rescued; `40` prose JT hits beyond `/api/links/`] + `14` bidirectional two-hop Bavli ↔ Yerushalmi pairs = `28` entries).
    - **Bava Metzia (`1,635` indexed parallels):** `253` Shared Mishnah, `818` Direct Talmud, `456` Tosefta, `108` Midrash — `1,202` baseline + `337` *Mesoret HaShas* + **`96` *Tosefta Kifshutah*** (`90` Tosefta [`77` Bavli + `13` JT; `19` `±1`-snapped, `14` rescued; `51` prose JT hits beyond `/api/links/`] + `3` bidirectional two-hop Bavli ↔ Yerushalmi pairs = `6` entries).
    - **Bava Batra (`1,725` indexed parallels):** `271` Shared Mishnah, `900` Direct Talmud, `420` Tosefta, `134` Midrash — `1,300` baseline + `348` *Mesoret HaShas* + **`77` *Tosefta Kifshutah*** (`69` Tosefta [`50` Bavli + `19` JT; `15` `±1`-snapped, `9` rescued; `23` prose JT hits beyond `/api/links/`] + `4` bidirectional two-hop Bavli ↔ Yerushalmi pairs = `8` entries).
    - **Cross-Seder back-links & Berakhot integrity:** Existing catalog tractates gained newly bidirectional cross-Seder entries, including `+10` newly bidirectional Berakhot *Mesoret HaShas* `reverseId`s (`104 → 114` across `102` sections; `42` remaining one-way outside the 33-tractate catalog), with `0` diffs on Berakhot primary texts, Yerushalmi files, or static snippets.
    - **D-039 split-baraita span expansion & D-034 dedup on 33 tractates:** `remediation.spanExpandedCompanion` rescued **`141`** split-baraita spans (`+6` on the *Bavot*), alongside `52` D-034 adjacent Tosefta edition collapses (`+5`).
    - Live-verified `SefariaLiveClient.getSnippet()` on 6 accepted Lieberman Tosefta refs (`Tosefta Bava Kamma (Lieberman) 3:3`, `10:3`; `Tosefta Bava Metzia (Lieberman) 3:7`, `11:3`; `Tosefta Bava Batra (Lieberman) 1:9`, `5:9`): unbolded `CC-BY` JTS Vienna Hebrew, exact edition metadata, graceful Hebrew-only fallback (`0.5%` / `0%` / `0%` Lieberman English on Sefaria).
  - **Final 33-tractate build, `/updates`, `/connections`, quality & test verification:**
    - `public/data/` holds **6,428** files (`57 MB`, 0 individual files > 10 MB) and **`38,592`** indexed parallels (`4,189` Shared Mishnah, `20,001` Direct Talmud, `9,396` Tosefta, `5,006` Midrash; `31,026` baseline, `5,447` *Mesoret HaShas* across `22 / 22` Bavli tractates, **`1,969` *Tosefta Kifshutah* across all `33 / 33` published Lieberman tractates** [`1,521` Tosefta + `224` two-hop pairs = `448` entries], `150` *Yefeh Einayim*).
    - `public/data/connections.json` expanded automatically to **153** books (`22` Bavli, `33` Yerushalmi, `61` Tosefta, `37` Midrash; `0` Latin letters in Hebrew titles), **2,757** undirected edges (`22` Bavli self-loops), and **`25,494`** deduplicated connections (`13,289` within-masechet + `12,205` cross-book; `1,395` omitted out-of-catalog one-way Talmud refs; **`1,745`** deduplicated TK connections across `76` edges; `Bavli Bava Kamma ↔ JT Bava Kamma` = `273` [incl. `14` TK], `Bavli Bava Metzia ↔ JT Bava Metzia` = `253` [incl. `3` TK], `Bavli Bava Batra ↔ JT Bava Batra` = `253` [incl. `4` TK]).
    - `npm run audit:quality` verified **0** structural issues, **0** symmetry bugs (`611` multi-section caps OK), **0** exact/`±1` Tosefta collisions, **0** category overlaps, and **0** provenance/text hygiene issues across all `38,592` entries (`5,358` parallel files). Updated `AboutDialog` (EN + pure HE), `i18n.ts`, and all test suites (**300/300 tests pass** across 14 test files; `goldenSet.test.ts` 55/55, `uiBoundary.test.ts`, and all D-039 tests intact).
- **Reason:** Brings the live catalog to **`33 / 48` Shas tractates** (`11/11` Zeraim · `12/12` Moed · `7/7` Nashim · `3/8` Nezikin) and completes **100% (`33 / 33`) of R’ Saul Lieberman’s published *Tosefta Kifshutah* corpus** with clean corpus-boundary scoping ahead of post-Lieberman Seder Nezikin tractates (*Sanhedrin*–*Horayot*).

#### D-041: Multi-Source Provenance Tagging (`alsoAttestedBy` Corroborating Attestations)

- **Date:** 2026-12-20
- **Extends:** D-026 (provenance within 4 categories), D-032 (*Tosefta Kifshutah* structured provenance), D-034 (quality remediation & adjacent edition dedup), D-037 (`/connections` macro graph), and D-040 (33-tractate catalog).
- **Decision:**
  - **Backward-compatible schema (`src/core/types.ts`):** Preserve one canonical `ParallelEntry` per parallel pair and keep primary `provenance?: Provenance` unchanged (`coverage.json` primary totals and `HIDDEN_PROVENANCE` stay intact). Add optional `alsoAttestedBy?: CorroboratingAttestation[]` (`{ source: Provenance; ref?: string; url?: string; note?: string }`, omitted when empty, never duplicating primary provenance, never storing TK commentary prose).
  - **Build-time corroboration capture (`scripts/lib/provenanceAttestations.ts`):**
    - `mergeEntries()` (`scripts/build-berakhot-data.ts`) retains every merging source's provenance + clickable TK `ref`/`url` in `alsoAttestedBy` via `mergeEntryProvenance()` instead of discarding curated provenance when merging onto Baseline.
    - `deduplicateAdjacentToseftaEditions()` (`scripts/lib/catalogRemediation.ts`) transfers dropped entries' provenance onto the surviving canonical entry via `absorbDroppedProvenance()`.
    - `buildToseftaKifshutahEntries()` (`scripts/mine-tosefta-kifshutah.ts`) attaches clickable `tosefta-kifshutah` corroborating attestations (`ref` + `url`) onto already-in-baseline Tosefta and two-hop Bavli ↔ Yerushalmi pairs that meet the locked D-032 precision gates (`score >= 28` + 1-word guard for Tosefta; High bidirectional threshold for two-hop).
    - `attachYefehEinayimCorroborations()` reads the 7 offline `raw/berakhot-*.yefeh-einayim.json` seed files with Hebrew dibbur hamatchil line matching to tag already-emitted Berakhot parallels (Tosefta, Yerushalmi Berakhot, Midrash) that *Yefeh Einayim* independently cites — including all 6 Berakhot Tosefta entries (`2b:8` [×2], `13a:1-3` [triple-corroborated Baseline + TK 1:11 + YE], `22b:6`, `39b:3`, and `40b:3` [TK 4:5 + YE]).
    - `symmetrizeCorroboratingAttestations()` iterates to a fixed point so multi-section continuation caps and bidirectional `reverseId` pairs share identical attesting source sets across both directions.
  - **Macro Connections Graph & UI (`scripts/lib/connectionsGraph.ts`, `src/components/ProvenanceBadges.tsx`, `CompanionPane.tsx`, `ParallelCard.tsx`, `ConnectionsPage.tsx`, `i18n.ts`):**
    - `connections.json` keeps exact deduplicated `total` (**25,494**) and `byCategory` sums while `byProvenance` and `byCell` count every unique connection attested by each source (overlapping source totals: `baseline` `21,639`, `mesoratHashas` `2,026`, `toseftaKifshutah` `3,290`, `yefehEinayim` `410` across `18` edges including `bavli:berakhot--tosefta:berakhot` = `6` YE / `36` TK).
    - Plain Sefaria-only entries stay unadorned; single curated entries render the classic `via …` credit; multi-source entries (`2,416` across all 33 tractates: `1,819` Baseline+TK, `551` Baseline+YE, `38` TK+Baseline, `7` Baseline+TK+YE, `1` TK+YE) render compact inline source badges (with clickable `↗` TK links) in both `CompanionPane` header and `ParallelCard`, in EN and pure HE (`0` Latin letters). `/connections` adds a quiet note explaining that a single connection may be attested by multiple independent sources.
  - **Quality & tests:** Extended `scripts/audit-catalog-quality.ts` (`0` structural, `0` symmetry, `0` Tosefta collisions, `0` provenance/meta hygiene issues across all `38,592` entries and `6,428` files) and all test suites (**304/304 tests pass** across 14 files).
- **Reason:** Eliminates silent loss of scholarly corroboration during deduplication so learners can see multi-source agreement (e.g. *Sefaria Baseline* + *Tosefta Kifshutah* + *Yefeh Einayim*) without creating duplicate reader cards, and ensures `/connections` source filtering reflects each source's true attested footprint.

#### D-042: Complete Seder Nezikin `8 / 8` — *Sanhedrin*, *Makkot*, *Shevuot*, *Avodah Zarah* & *Horayot* (`38 / 48` Shas, post-Lieberman)

- **Date:** 2026-12-20
- **Extends:** D-030 (live baseline parallels), D-033 (`/updates` coverage report), D-034 & D-039 (quality remediation), D-037 (`/connections` graph), D-040 (Lieberman `33 / 33` boundary), and D-041 (multi-source attestations).
- **Decision:**
  - **Expand the live catalog from 33 → 38 of 48 Shas tractates (`11 / 11` Zeraim · `12 / 12` Moed · `7 / 7` Nashim · `8 / 8` Nezikin; `22 → 27` Bavli tractates):** registered the five remaining dual-Talmud Nezikin tractates in canonical Shas order in `src/app/tractates.ts`, `src/app/shasCatalog.ts` (`catalogId` now set, so `/updates` checks them off and links them), and `src/app/i18n.ts` (EN + pure-HE names), using live Sefaria `/api/shape/` probes run on the Mac: **Sanhedrin** (`sanhedrin`, Bavli `2a–113b`, JT 11 chapters / `89` halakhot), **Makkot** (`makkot`, `2a–24b`, 3 / `28`), **Shevuot** (`shevuot`, `2a–49b`, 8 / `58`), **Avodah Zarah** (`avodah-zarah`, `2a–76b`, 5 / `60` — chapter 5 has `15` halakhot), and **Horayot** (`horayot`, `2a–14a`, 3 / `20`). No empty Bavli amudim.
  - **Lieberman boundary preserved:** all five carry `hasToseftaKifshutah: false` (R’ Saul Lieberman’s published *Tosefta Kifshutah* ends at *Bava Batra*). `TK_BOOK_TITLE` in `scripts/fetch-tosefta-kifshutah.ts` and `scripts/mine-tosefta-kifshutah.ts` became `Partial<Record<TractateId, …>>` covering only the 33 Lieberman tractates; the miner returns no entries and both CLIs exit with a clear message for post-Lieberman tractates. `coverage.json` derives `applicable` automatically: *Mesoret HaShas* `27 / 27`, *Tosefta Kifshutah* stays `33 / 33`.
  - **Aliases:** defensive Tosefta title aliases (`makot`, `shevuos`/`shvuot`, `avodazara`/`avodazarah`/`avodahzara`, `horayos`) in `toseftaStrategy.ts` and `connectionsGraph.ts`; new `MIDRASH_WORK_MAP` entry for *Midrash Lekach Tov on Song of Songs* (`מדרש לקח טוב על שיר השירים`), the one new Midrash work these tractates introduced.
  - **Offline snapshots:** `npm run fetch:live-links` on the Mac (the cloud VM cannot reach `www.sefaria.org`): `841` network calls, `831` cached files (`325` / `78` / `163` / `216` / `49`), `0` missing, `0` errors; `--offline` re-run across all 37 live tractates = `0` network calls. `raw/live-tractates/` is now `32 MB`.
  - **Build results (`public/data/`: `7,223` files, `67 MB`, `0` files > 10 MB; `45,538` indexed parallels — `4,949` Shared Mishnah, `24,149` Direct Talmud, `10,203` Tosefta, `6,237` Midrash; `36,981` baseline, `6,438` *Mesoret HaShas*, `1,969` *Tosefta Kifshutah*, `150` *Yefeh Einayim*):**
    - **Sanhedrin `2,762`** (`285` / `1,434` / `325` / `718`; `2,362` baseline + `400` *Mesoret HaShas*; 224 + 89 section files; Bavli ↔ JT edge `357`).
    - **Makkot `491`** (`101` / `244` / `53` / `93`; `388` + `103`; 45 + 28 files; edge `71`).
    - **Shevuot `1,016`** (`136` / `560` / `134` / `186`; `785` + `231`; 96 + 58 files; edge `147`).
    - **Avodah Zarah `1,366`** (`183` / `833` / `219` / `131`; `1,187` + `179`; 144 + 60 files; edge `289`).
    - **Horayot `441`** (`55` / `207` / `76` / `103`; `394` + `47`; 25 + 20 files; edge `69`).
    - **Cross-Seder back-links:** `+870` entries on the 32 existing live tractates (`+6` newly populated sections) as links into Nezikin became in-catalog; live baseline `36,438 → 43,384` entries across `5,175 → 5,970` sections.
    - **Berakhot:** `22` *Mesoret HaShas* entries into Sanhedrin–Horayot became bidirectional (`114 → 136` across `102 → 122` reverse sections; `20` one-way links remain, all into Seder Kodashim and *Niddah*). The only Berakhot diffs are those `reverseId` fields: `0` diffs on Berakhot primary texts, Yerushalmi files, or static snippets.
    - **Remediation:** D-039 split-baraita span expansions `141 → 144`; exact `reverseId` symmetry preferences `8 → 11`; `920` multi-section caps OK.
  - **`connections.json`:** **164** books (`27` Bavli, `38` Yerushalmi, `61` Tosefta, `38` Midrash; `0` Latin letters in any `titleHe`), **3,396** edges, **`29,971`** deduplicated connections (`14,717` within-masechet incl. `25` Bavli self-loops — *Makkot* and *Horayot* have no within-tractate *Mesoret HaShas* links — + `15,254` cross-book; `1,116` omitted out-of-catalog refs); overlapping source totals `25,481` Baseline, `2,661` *Mesoret HaShas*, `3,290` *Tosefta Kifshutah*, `410` *Yefeh Einayim*. D-041 `alsoAttestedBy` stays at `2,416` entries (no corroboration on the new tractates); attestation source sets match across all `27,982` `reverseId` pairs.
  - **Quality & tests:** `npm run audit:quality` — `0` structural, `0` symmetry, `0` exact/`±1` Tosefta collisions, `0` category overlaps, `0` provenance/meta/text hygiene issues across `45,538` entries (`6,153` parallel files). Updated `AboutDialog.tsx` (EN + pure HE) and extended `dataLayer`, `liveBaselineParallels`, `catalogQuality`, `toseftaKifshutah` (new post-Lieberman boundary test), `phase2`, `i18n`, and `ui` tests (the non-catalog snippet reader test now uses *Chullin* 15b, since *Sanhedrin* is in the catalog): **305/305 tests pass** across 14 files; `npm run build` and `npm run pack:context` clean.
- **Reason:** Completes the fourth full Seder (**`38 / 48`** Shas tractates) and turns 22 more of Berakhot’s *Mesoret HaShas* links into in-app pivots, while keeping *Tosefta Kifshutah* strictly scoped to the 33 tractates Lieberman published.
