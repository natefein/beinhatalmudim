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

#### D-043: Complete Shas `48 / 48` — Seder Kodashim (`9 / 9`, Bavli-only) & *Niddah* (Seder Tohorot `1 / 1`)

- **Date:** 2026-12-20
- **Extends:** D-030 (live baseline parallels), D-033 (`/updates`), D-035 (single-Talmud support, mirrored here for Bavli-only tractates), D-037 (`/connections`), D-040 (Lieberman `33 / 33` boundary), D-041 (attestations), and D-042 (Seder Nezikin).
- **Decision:**
  - **Expand the live catalog from 38 → 48 of 48 Shas tractates (`37 / 37` Bavli · `39 / 39` Yerushalmi):** registered the nine Bavli-only tractates of Seder Kodashim — **Zevachim** (`2a–120b`), **Menachot** (`2a–110a`), **Chullin** (`2a–142a`), **Bekhorot** (`2a–61a`), **Arakhin** (`2a–34a`), **Temurah** (`2a–34a`), **Keritot** (`2a–28b`), **Me'ilah** (`meilah`, `2a–22a`), **Tamid** (`25b–33b`) — and dual-Talmud **Niddah** (`2a–73a`; JT 4 chapters / `25` halakhot, `[6, 7, 5, 7]`, ending at `4:7`) from live Sefaria `/api/shape/` probes, all with `hasToseftaKifshutah: false`. EN and pure-HE names follow `shasCatalog.ts` (`Me'ilah` / `מעילה`, `נידה`); all 48 checklist rows now carry a `catalogId`.
  - **Bavli-only support (mirroring Yerushalmi-only Shekalim, D-035):** a Bavli-only tractate is one whose `yerushalmiHalakhotPerChapter` is `[]`, so `hasTalmud(id, 'yerushalmi')` is false. The reader already keyed every toggle, picker, Home suffix (“Bavli only” / ״בבלי בלבד״) and URL normalization off `hasTalmud`, so `/yerushalmi/zevachim/1:1` → `/bavli/zevachim/2a` with a disabled Yerushalmi toggle needed no component change. `scripts/fetch-live-tractate-links.ts` now skips the Yerushalmi shape fetch when there is no Yerushalmi (as it already skipped the Bavli shape for Shekalim). The parallel builder needed no change: it already builds Shared Mishnah only when both Talmuds exist, so Kodashim carries Direct Talmud, Tosefta and Midrash only.
  - **`bavliFirstAmud` (Tamid opens on `25b`):** new optional `TractateMeta.bavliFirstAmud` (default `'2a'`) drives `getTractateSectionIds()` (via new `amudOrdinal()` / `amudFromOrdinal()` helpers), `firstSectionId()`, `defaultSectionForTractate()`, the daf picker (17 amudim), connections `readerPath` and `/updates` links. Sefaria's Bavli shape array is indexed from `1a`, so the fetcher reads segment counts by absolute ordinal. `parseLocation()` normalizes any amud before a tractate's first amud to it (`/bavli/tamid/2a` → `/bavli/tamid/25b`).
  - **Aliases:** defensive Tosefta spellings (`zevahim`, `menahot`, `hullin`/`chulin`, `bechorot`, `arachin`/`erachin`, `kritot`/`kerisos`, `meila`, `nida`/`nidah`) in `toseftaStrategy.ts` and `connectionsGraph.ts`. No new Tosefta or Midrash books appeared, so no new Hebrew title entries were needed (`0` Latin letters in any `titleHe`).
  - **`/updates` headline:** `updatesStatOfShas(live, total)` now reads “of 48 · Shas complete” / ״מתוך 48 · הש״ס הושלם״ once every tractate is live. `AboutDialog.tsx` (EN + pure HE) describes all 48 tractates and Mesoret HaShas across all thirty-seven Bavli tractates.
  - **Offline snapshots:** `npm run fetch:live-links` on the Mac: `1,290` network calls, `1,279` cached files (`239` / `218` / `282` / `120` / `66` / `66` / `55` / `42` / `18` / `173`), `0` missing, `0` errors; `--offline` across all 47 live tractates = `0` network calls. `raw/live-tractates/` is now `38 MB`.
  - **Build results (`public/data/`: `8,430` files, `75 MB`, `0` files > 10 MB; `53,626` indexed parallels — `5,011` Shared Mishnah, `29,000` Direct Talmud, `11,764` Tosefta, `7,851` Midrash; `42,645` baseline, `8,862` *Mesoret HaShas* across `37 / 37` Bavli tractates, `1,969` *Tosefta Kifshutah* across `33 / 33`, `150` *Yefeh Einayim*):**
    - **Zevachim `1,485`** (`510` *Mesoret HaShas*), **Menachot `1,309`** (`440`), **Chullin `1,184`** (`392`), **Bekhorot `641`** (`200`), **Arakhin `383`** (`152`), **Temurah `390`** (`181`), **Keritot `411`** (`154`), **Me'ilah `179`** (`66`), **Tamid `71`** (`24`; 15 of 17 amudim carry parallels), **Niddah `897`** (`62` Shared Mishnah, `234` *Mesoret HaShas*; Bavli ↔ JT edge `119`) — `6,950` in all.
    - **Cross-Seder back-links:** `+1,138` entries on the 37 previously live tractates; live baseline `43,384 → 51,472` entries across `5,970 → 7,177` sections.
    - **Berakhot:** the last `20` one-way *Mesoret HaShas* links (all into Kodashim and Niddah) became bidirectional, so **all 156** cross-tractate entries now pivot in-app (`136 → 156`, reverse sections `122 → 141`, `0` one-way). The only Berakhot diffs are those `reverseId` fields: `0` diffs on primary texts, Yerushalmi files, or static snippets.
    - **Remediation:** D-039 span expansions `144 → 146`; exact `reverseId` symmetry preferences `11 → 16`; `1,027` multi-section caps OK.
  - **`connections.json`:** **175** books (`37` Bavli, `39` Yerushalmi, `61` Tosefta, `38` Midrash), **4,285** edges, **`36,107`** connections (`15,791` within-masechet incl. `34` Bavli self-loops — *Makkot*, *Horayot* and *Me'ilah* have none — + `20,316` cross-book), and **`0`** omitted out-of-catalog Talmud refs: every Talmud link in Sefaria's graph now lands inside the catalog. Overlapping source totals `29,847` Baseline, `4,431` *Mesoret HaShas*, `3,290` *Tosefta Kifshutah*, `410` *Yefeh Einayim*. D-041 `alsoAttestedBy` stays at `2,416`; attestation source sets match across all `34,011` `reverseId` pairs.
  - **Quality & tests:** `npm run audit:quality` — `0` structural, `0` symmetry, `0` exact/`±1` Tosefta collisions, `0` category overlaps, `0` hygiene issues across `53,626` entries (`7,360` parallel files). Extended `dataLayer`, `liveBaselineParallels` (Bavli-only and short-tractate expectations), `catalogQuality`, `toseftaKifshutah` (15 post-Lieberman tractates), `phase2`, `i18n` (48-tractate shapes, Tamid, Niddah), and `ui` (new D-043 block: Zevachim Yerushalmi → Bavli redirect with disabled toggle, Tamid `2a` → `25b` with a 17-amud picker, Yerushalmi Niddah `4:7`; the former non-catalog snippet test now asserts that Chullin pivots): **308/308 tests pass** across 14 files; `npm run build` and `npm run pack:context` clean.
- **Reason:** Completes the catalog — all **48 / 48** Shas tractates across the six Sedarim are readable with precomputed parallels, every Bavli tractate carries *Mesoret HaShas*, and every Talmud cross-reference (including all of Berakhot's) pivots in-app, while *Tosefta Kifshutah* stays scoped to Lieberman's 33 published tractates.

#### D-044: Home Screen Redesign with a Working Reader Preview

- **Date:** 2026-12-20
- **Extends:** D-031 (dedicated Home Screen, zero network on `/`), D-020 / D-039 (word diff), D-022 (interface language), D-027 (category badges).
- **Decision:**
  - **Layout (`src/components/HomeScreen.tsx`):** a dark ink band holds the wordmark (`<h1>` "Bein haTalmudim" / בין התלמודים, kept as the page’s only `<h1>`), a quiet nav (Connections Map · What’s new · About · `ע | E`) outside `<main>`, the headline and lead (EN + pure HE), and a one-row passage picker (Bavli / Yerushalmi toggle, Talmud-filtered tractate list, daf/halakhah, Open). The reader preview overlaps the band’s lower edge; three famous-passage cards (Berakhot 2a, Shabbat 21b, Bava Metzia 59b) and the unchanged Sefaria footer follow. Still no `<header>` / Reader TopBar on `/`. The picker still defaults to Berakhot 2a.
  - **Working preview (`src/components/HomePreviewCard.tsx`):** Kiddushin 29a line 10 (the baraita on a father’s obligations to his son) in the primary pane, beside either **Yerushalmi Kiddushin 1:7** (default; category `direct-talmud`) or **Tosefta Kiddushin (Lieberman) 1:11** (`tosefta`). The pill switcher, the rail’s Talmud / Tosefta rows and the Bavli margin icons all switch it; the accent bracket, active icon ring, companion tint and rail row follow the active category colour. Bilingual / Hebrew / Diff toggles work; English shows by default only in the English interface, so the Hebrew home stays Latin-free. An open-in-reader link goes to the amud with that parallel selected.
  - **Diff marks** reflect real differences between the editions the reader shows: the order of “marry him to a wife” and “teach him a trade”; where the swimming is (בַּמַּיִם / עַל פְּנֵי הַמַּיִם / בנהר); and “וְיֵשׁ אוֹמְרִים” only against the Yerushalmi, which names Rabbi Akiva instead (the Tosefta also says “some say”).
  - **Static data (`src/app/homePreview.ts`):** Hebrew copied from the cached editions (William Davidson Bavli 29a:10; Guggenheimer Yerushalmi 1:7:2; Lieberman codex Vienna Tosefta 1:11, unvocalized), English working translations, the amud’s precomputed counts (1 Shared Mishnah, 3 Talmud, 2 Tosefta, 2 Midrash) and badge letters (Talmud targets span both Talmuds, so י, per D-027), and reader paths using the real parallel ids. Bundled, so `/` makes zero network requests (built-bundle check: 0 external and 0 `/data/` requests).
  - **Design system:** SBL Hebrew / Plus Jakarta Sans / Source Serif 4 via the existing `.he-text` / `.en-text` classes, `CategoryBadge` shapes and letters, and the reader’s `.diff-word` style.
  - **Known gap:** the amud’s Tosefta link in Sefaria’s graph is the standard edition (Tosefta Kiddushin 1:8), so opening the Tosefta view in the reader shows 1:8 while the preview shows Lieberman 1:11 (same passage, different numbering and edition).
  - **i18n:** new keys `homeHeadline`, `homeLead`, `homeNavUpdates`, `homeNavLabel`, `homePreviewAria`, `homePreviewParallelGroup`, `homePreviewShowParallel`, `homePreviewOnAmud`, `homePreviewOpenIn`, `homeStartTitle` (EN + pure HE); removed the unused `homeDescription` and `homeUpdatesCta`.
  - **Tests:** existing Home tests updated for the new copy and nav; a new D-044 block covers the default Yerushalmi view, diff marks per view, switching from all three controls, Diff / Bilingual, the open-in-reader link, a famous-passage card, and the Latin-free Hebrew preview. **317/317** pass; typecheck and build clean.
- **Reason:** The old Home Screen was a brand and a form on an empty page; the preview shows a first-time reader, on real text, what Bein haTalmudim does: two Talmuds and the Tosefta side by side, with meaningful differences marked.

#### D-045: Streamlined `/updates` Page, Larger Sefaria Badge & Berakhot 30a Home Preview

> **Superseded in part by D-082:** the Home preview now shows four passages, of which Berakhot 30a is one.

- **Date:** 2026-12-21
- **Extends:** D-033 (public progress page), D-040 (bundled Sefaria badge), D-043 (48 / 48 Shas), D-044 (Home reader preview), D-026 / D-041 (provenance).
- **Decision:**
  - **Concise `/updates` (`src/components/UpdatesPage.tsx`):** with Shas complete, the page now answers two questions — what is live and what is next — in about 1.3 screens by default (1,160 px at 1440 × 900). Order: hero + 4 stat cards (`48 / 48` *Shas complete*, total parallels, Tosefta Kifshutah `33 / 33`, Yefeh Einayim `1 / 48`); a two-column **What’s live** (the 4 categories with `CategoryBadge` icons and live counts, plus Mesoret HaShas `37 / 37`, Tosefta Kifshutah `33 / 33`, Yefeh Einayim `1 / 48`) beside **Coming next** (Yefeh Einayim beyond Berakhot; deeper Midrash Halakhah and Aggadah mining; Masoret HaTosefta, Mareh HaPanim, Gilyon HaShas); and one **Coverage by Seder** section.
  - **Coverage by Seder** replaces both the 48-row matrix and the 48-item Shas checklist: six accordions, collapsed by default, each header showing the Seder, `live / total` tractates and its total parallels, with an *Expand all* / *Collapse all* toggle. An open Seder shows a compact table (Tractate · Baseline · Mesoret HaShas · Tosefta Kifshutah · Yefeh Einayim · Total); tractate names link to their default opening section and carry *Yerushalmi only* / *Bavli only* notes.
  - **Removed:** the 8-row sources stack, the Reader Features checklist (including the dropped full-text search item and the done audit / polish items), the Curated / Live mode chips and all checkbox marks.
  - **Larger badge:** the bundled `/assets/sefaria-badge.png` is now `h-9` (36 px, `width: auto`) on Home and in `AttributionFooter`; still local, still 0 external requests on `/`.
  - **i18n:** new keys `updatesSectionLive`, `updatesSectionNext`, `updatesLiveCategories`, `updatesLiveIndices`, `updatesCategoryName`, `updatesNextYe`, `updatesNextMidrash`, `updatesNextIndices`, `updatesSectionCoverage`, `updatesSectionCoverageNote`, `updatesExpandAll`, `updatesCollapseAll` (EN + pure HE; ratios render inside `dir="ltr"` spans so `1 / 48` reads correctly in RTL); removed the source, feature, status, mode and matrix keys. `updatesStatOfShas` now reads *Shas complete* / *הש״ס הושלם*.
  - **Home preview re-pointed to Berakhot 30a (`src/app/homePreview.ts`, `src/components/HomePreviewCard.tsx`):** the card now shows the baraita on facing the Land of Israel → Jerusalem → the Temple → the Holy of Holies in prayer (**30a:9**) beside three real parallels on the same line — **Yerushalmi Berakhot 4:5:4–5** (`p-b-30a.9--y-4.5.4_5`, default), **Tosefta Berakhot 3:16** (`p-b-30a.8_9--tosefta-berakhot-3.16`) and **Shir HaShirim Rabbah 4:4:8** (`p-b-30a.9--shir-hashirim-rabbah-4.4.8`) — and the amud's **Shared Mishnah** (30a:17 ↔ Yerushalmi 4:6:1, `p-b-30a.17--y-4.6.1`). One `view` state drives everything: the rail's four rows (`1 / 6 / 5 / 2`, the amud's 14 precomputed entries) are all buttons; the pills and margin icons list the parallels of the current Bavli line (three for 30a:9, one for 30a:17); choosing Shared Mishnah swaps the header line, the Bavli text, the margin icon and the deep link to 30a:17, and Talmud / Tosefta / Midrash bring back 30a:9. Accent bracket, icon ring, pane tint and active rail row follow the category colour (blue, amber, rose, teal).
  - **Diff marks** carry the real differences: the Bavli *directs the heart* (יְכַוֵּין אֶת לִבּוֹ) where the Yerushalmi and Midrash *turn the face* (הוֹפְכִין פְּנֵיהֶם); the Yerushalmi has the Temple Mount (הַר הַבַּיִת) where the Bavli has the Temple; only the Bavli adds the ark-cover step; the parallels end “pray toward one place” where the Bavli ends “focus their hearts”; the Tosefta switches to “pray” in the Jerusalem clause; the Midrash opens with the *talpiyot* derivation; the Mishnah texts differ in שָׁם / בּוֹ and יָחִיד / הַיָּחִיד. Each run lists the views it differs in, so the Bavli's marks change with the chosen parallel.
  - **Every parallel shows its source** in one line under its translation (EN + pure HE), taken from the entry itself: *Yefeh Einayim* for the Yerushalmi (`provenance: 'yefeh-einayim'`); *Sefaria links (Mesoret HaShas)* for the Tosefta and the Midrash (baseline entries whose Sefaria link type is `mesorat hashas`); *Sefaria links (Mishnah in Talmud) · Mishnah Berakhot 4:7* for the Shared Mishnah. No caption under the card and no prose in the rail. New i18n key `homePreviewSource` (Source / מקור); `homePreviewAria` now names Berakhot 30a.
  - **Static data:** Hebrew is excerpted verbatim (with “…” where verses or steps are left out) from the editions the reader shows — William Davidson (Bavli), Guggenheimer (Yerushalmi), Sefaria's Tosefta Berakhot and Midrash Rabbah TE; English follows the Davidson, Guggenheimer and Sefaria Midrash Rabbah translations, with a working translation for the Tosefta excerpt. Still bundled: `/` makes 0 external and 0 `/data/` requests (checked in the built bundle in all four views).
  - **Tests:** the `/updates` tests now cover the stat strip, What’s live / Coming next (exactly 3 items, no search), absence of the old regions, collapsed-by-default accordions with counts, expanding one Seder (Shekalim *Yerushalmi only*, `—` Mesoret HaShas), *Expand all* → 48 reader links (Tamid `25b`, Zevachim *Bavli only*), *Collapse all*, and the Latin-free Hebrew page. The Home preview block now checks the default view and its diff marks, switching all four views from the rail, the pills and the margin icons (exactly one of each pressed, no dead buttons), the Shared Mishnah swap and return, Diff / Bilingual in every view, a source line in every view, each deep link opening its exact parallel in the reader, and the Latin-free Hebrew card. New `tests/homePreview.test.ts` checks the bundled preview against the built data: real parallel ids, categories, spans and reader paths; the provenance behind each source line; the rail counts; and every Hebrew excerpt verbatim (NFC) in its edition. **325/325** pass across 15 files; typecheck, build and `pack:context` clean.
- **Reason:** Berakhot 30a:9 has a Talmud, Tosefta and Midrash parallel on the same line and a Shared Mishnah on the same amud, with differences a first-time reader can see (heart vs. face, Temple vs. Temple Mount), and every view now opens its exact parallel in the reader. The old updates page was a five-screen checklist whose items were nearly all done; the summary and one expandable table keep the full per-tractate detail without making visitors scroll through it.

#### D-046: Parallel Badges Only in the Right Margin Rail & a Source on Every Parallel

- **Date:** 2026-12-21
- **Supersedes:** D-016's "Whole-section parallel" pill under the section header. **Extends:** D-027 / D-032 / D-041 (provenance credits).
- **Trigger:** Bava Metzia 59b showed "Whole-section parallel · Direct Talmud parallel" above the text. That entry is `p-bava-metzia-59b.1_16--jerusalem-talmud-moed-katan-3.1.5` (category `direct-talmud`, `sources: ["direct-talmud"]`, `linkTypes: ["related passage"]`, no `provenance` and no `alsoAttestedBy`, i.e. a plain Sefaria-graph baseline link; reverse `p-jerusalem-talmud-moed-katan-3.1.5--bava-metzia-59b.1_16`). It comes from one Sefaria link record fetched on the Yerushalmi side, `raw/live-tractates/moed-katan/links/yerushalmi/3-1.json`: `_id 619e8fb3ad9c4d6ad74199d5`, `category "Talmud"`, `type "related passage"`, `anchorRef "Jerusalem Talmud Moed Katan 3:1:5"`, `ref "Bava Metzia 59b"`. Because Sefaria anchors the Bavli end to the whole amud (no line), the builder spans it over all 16 lines (59b:1-16). The Bavli-side link file (`raw/live-tractates/bava-metzia/links/bavli/59b.json`) has no record for it.
- **Decision:**
  - **Invariant — parallel buttons never go above the primary text.** `SectionNotes.tsx` now renders only quiet text ("No mapped parallels on this amud/halakha", "All parallels … are hidden by your filters"), never a button. Whole-section spans (covering every line of the section) join the margin rail (`MarginRail.tsx`, `wholeKeys`) at the top of the right-hand column beside line 1, in the same badge style as every other span, for every category and in both interface languages. They get no bracket (a bracket would run down the whole page), carry `data-whole="true"`, and are labelled "… for the whole amud / halakha" / "… לכל העמוד / לכל ההלכה".
  - **Whole-section in the companion:** when the open span covers every line, the citation reads "Bava Metzia 59b (whole amud)" / "בבא מציעא נ״ט ע״ב (כל העמוד)" (and "whole halakha" / "כל ההלכה" in the Yerushalmi) instead of "59b:1-16"; the text column header stays clean. New i18n key `wholeSectionRef`; `wholeSectionParallel` is removed.
  - **Invariant — every parallel names its source.** `entrySources()` (`src/app/i18n.ts`) never returns an empty list, and `ProvenanceCredits` renders it in the companion header and on every list card:
    - Sefaria-graph baseline links: "Source: Sefaria link index" / "מקור: מפתח הקישורים של ספריא", qualified by Sefaria's own link type(s) from the record when there is one — Mesorat HaShas link, related passage, related, Mishnah in Talmud, reference, quotation, via a commentary, midrash link, Ein Mishpat (`SEFARIA_LINK_TYPES`, each with a pure-Hebrew label). Untyped records and the D-032 `tosefta kifshutah` marker add no qualifier; nothing is invented.
    - Shared Mishnah pairs: "Source: Shared Mishnah mapping" / "מקור: התאמת משנה משותפת".
    - Mesoret HaShas, Yefeh Einayim and Tosefta Kifshutah keep their D-027 / D-032 credits ("via Mesoret HaShas", "via Yefeh Einayim", clickable "via Tosefta Kifshutah 3:10 ↗").
    - Corroborated entries (`alsoAttestedBy`, D-041) show the primary plus every corroborating source; a Sefaria-graph primary is now labelled "Sefaria link index (…)" instead of "Baseline".
- **Tests:** Berakhot 34b and Bava Metzia 59b (live, EN and HE) render the whole-section badge in the margin rail with no bracket and nothing clickable in the section header, and open "… (whole amud)"; `SectionNotes` renders no buttons; the companion header shows a source for a Sefaria-graph Talmud / Tosefta / Midrash parallel, a Shared Mishnah pair, Mesoret HaShas, Yefeh Einayim, Tosefta Kifshutah and a triple-attested entry, and every list card has a source in English and Latin-free Hebrew. `tests/i18n.test.ts` maps every built parallel (all of `buildData()`, over 50,000) to a non-empty source label in English and Latin-free Hebrew, and fails on any Sefaria link type in the data that has no label. **337/337** pass across 15 files; typecheck and build clean.
- **Reason:** A parallel shown as a pill above the text reads as a heading rather than as a margin source, and breaks the Mesoret HaShas layout the reader follows (D-006). An unsourced parallel cannot be checked: the reader should always be able to tell a curated scholarly attestation from a link in Sefaria's graph.

#### D-047: Reader Pages Without an Attribution Footer; Full Sources & Licenses in About

- **Date:** 2026-12-21
- **Supersedes:** the per-page `AttributionFooter` of D-010 / D-018 / D-028 / D-040 on reader pages. **Keeps:** every disclosure it carried.
- **Decision:**
  - **Reader pages end at the Prev / Next row.** `src/components/AttributionFooter.tsx` is deleted; `ReaderPane` no longer takes a `footer`, and the reader shell no longer receives Updates / Connections callbacks (they only fed the footer). The reader's top-bar **About** button is unchanged, and About still links to `/updates` and `/connections`.
  - **About carries the full attribution** (`AboutDialog.tsx`, EN and pure HE): non-affiliation notice, the bundled `/assets/sefaria-badge.png`, the `CC-BY` links modification notice with the Sefaria Name & Logo Usage Guidelines link, the edition-license note, and a new **Sources and licenses** section (`data-about-licenses`) listing, from the data manifest, Talmud Bavli — William Davidson Edition, Vocalized Aramaic and English (`CC-BY-NC`) — with "Non-commercial use only", Talmud Yerushalmi — Guggenheimer (`CC-BY`), the used Tosefta / Midrash editions (collapsible), a note that live tractates request these same Talmud editions while each parallel lists its own editions and licenses in the parallel panel, and the snapshot date. Edition titles and license identifiers stay exact, isolated as LTR English inside the Hebrew panel. The "listed at the bottom of every page" sentence now reads "listed below" / "מופיע להלן".
  - **Unchanged:** the homepage footer ("Texts and links courtesy of Sefaria" + the 36 px badge, D-045); `/updates` and `/connections` keep their one-line courtesy footers (they never used `AttributionFooter`); per-parallel source lines (D-046) and per-passage edition lists in the companion.
  - **i18n:** removed the now-unused `liveFetchedFromSefaria`; added `licenseTalmud` and `aboutLiveEditionsNote` (0 Latin in `MESSAGES.he`).
- **Tests:** the footer unit test became an About sources-and-licenses test (badge, non-affiliation, CC-BY links notice + guidelines link, edition-license note, the exact William Davidson `CC-BY-NC` line with "Non-commercial use only", Guggenheimer `CC-BY`, every used companion collection, snapshot date); reader tests assert no `contentinfo` footer on curated and live pages and that the page ends at the Prev / Next row; the Hebrew test checks the same disclosures in pure Hebrew with LTR-isolated identifiers. **336/336** pass (one fewer `uiBoundary` per-component check, since the component is gone); typecheck and build clean.
- **Reason:** Sefaria is already credited on the homepage, in About and on every parallel's source line; a five-paragraph footer under every daf repeated it at the point of reading. Moving the itemised licenses into About keeps every required disclosure one click away from every page.

#### D-048: Yefeh Einayim Beyond Berakhot — Shabbat Batch 1 (2a–11b)

- **Date:** 2026-12-21
- **Extends:** D-026 (Yefeh Einayim batches), D-041 (multi-source attestation and symmetry), D-046 (a source on every parallel), D-004 (Vilna vs Guggenheimer Yerushalmi numbering).
- **Decision:**
  - **Generalized pipeline.** Live tractates use the same three raw files as Berakhot — transcribed seed `raw/<tractate>-<pages>.yefeh-einayim.json`, review `raw/<tractate>-<pages>.review.md`, approved batch `raw/<tractate>-<pages>.approved.json` — read by `scripts/lib/liveYefehEinayim.ts` from `buildData()` after the live baseline. Berakhot batches keep `YefehEinayimStrategy`.
  - **Net-new parallels** carry provenance `yefeh-einayim` and keep the dibbur hamatchil on the Bavli side. Talmud targets — the same tractate's Yerushalmi, another Yerushalmi tractate, Yerushalmi Berakhot, or another Bavli tractate — are emitted as pairs with matching `reverseId`; a reverse whose source is curated Yerushalmi Berakhot points at the live Bavli as `bavli-other` with a static snippet, like the Mesoret HaShas entries of D-029. Midrash targets are index-only live entries with Sefaria's Hebrew reference.
  - **Corroborations** name the exact existing entry id (never a heuristic match); the build attaches `yefeh-einayim` through `alsoAttestedBy`, and `symmetrizeCorroboratingAttestations()` mirrors it onto the reverse. A corroborated id that disappears fails the build.
  - **Verification rule.** Every Bavli line is located in local William Davidson text and every target segment in local text (Guggenheimer Yerushalmi, Midrash Rabbah, other Bavli tractates). A printed Vilna halakha that is a different Guggenheimer halakha is accepted only when the quoted words are found there (e.g. Kilayim 6:4 → 6:2:4, "דבילה שמינה"), and recorded as a `numberingNote`. Nothing local text cannot confirm is guessed: it goes to the review's Needs-verification table. Yalkut Shimoni and Mishnah citations are recorded, not resolved; Rashi/Tosafot anchors and lexical lists are out of scope, as for Berakhot.
  - **Progress.** `raw/yefeh-einayim/progress.json` marks Berakhot complete (2a–64a) and Shabbat in progress (2a–11b). `coverage.json` carries `sources.yefehEinayim.progress` per tractate and `totals.bySource.yefehEinayim.inProgress`; `tractates` now counts completed tractates only, so `/updates` stays at `1/48` while the Seder Moed table shows Shabbat's count marked "in progress · 2a–11b" / "בתהליך · ב׳ ע״א–י״א ע״ב".
  - **Shabbat 2a–11b result.** 91 seed rows → 10 net-new parallels (19 entries including reverses: Yerushalmi Shabbat 1:1:2, 1:1:17, 1:1:23 ×2, 1:2:10, 1:3:8, 11:1:3; Yerushalmi Eruvin 2:5:4; Nedarim 7a:7; Bereshit Rabbah 44:12) and 17 corroborations of existing Sefaria / Mesoret HaShas parallels. Three verified pairs to Yerushalmi Berakhot (1:2:8, 1:2:9, 4:1:16) are deferred: their curated reverse snippet needs the English text of Shabbat 9b / 11a, which is not cached and which every other-tractate snippet must carry. 46 rows need verification (no local Bavli text for 3a, 3b, 4b, 5b, 9a, 10b, or no local text for the cited work); 16 are recorded only. Yefeh Einayim parallels total 169 (Berakhot 150, Shabbat 17, Eruvin 1, Nedarim 1); 53,645 parallels; 8,431 data files.
- **Tests:** `tests/liveYefehEinayim.test.ts` (approved rows trace to seed rows with evidence; provenance, dibbur hamatchil and symmetric reverse for every new pair; Yefeh Einayim on both directions of every corroboration with no duplicate entry; Latin-free Hebrew source labels; 1/48 complete with Shabbat in progress); reader tests for one new and one corroborated Shabbat parallel (EN and HE); `/updates` Seder Moed in-progress note (EN and HE); data-file count 8,431. `npm run audit:quality`: 0 structural, 0 symmetry, 0 Tosefta collisions, 0 category overlaps, 0 hygiene; none of the new pairs flagged for low overlap or misalignment. **343/343** pass; typecheck and build clean.
  - **Batch 1b fetch (`scripts/fetch-shabbat-ye-texts.ts`, run on the Mac):** caches William Davidson Hebrew + English for every Bavli Shabbat amud (2a–157b) and the cited texts behind the held-back rows (whole Yerushalmi chapters for Guggenheimer numbering, other Bavli amudim, Midrash and Sifra sections plus Sefaria's Sifra index) into `raw/ye-sources/`, which the build never reads — so caching all of Shabbat cannot change the text-gated remediation of other parallels — and the English of Shabbat 9b / 11a into `raw/mh-cache/` for the deferred pairs. Rate-limited (≥ 400 ms), skip-if-cached, errors cached, headers via `scripts/lib/sefariaHeaders.ts`.
  - **Metadata:** the `index.html` description no longer says "Berakhot"; it describes all 48 tractates without hardcoded counts (every count on `/`, `/updates` and About is read from data).
- **Reason:** Shabbat is the first tractate after Berakhot, so the pipeline had to generalize rather than hard-code Berakhot, and the attribution rules had to be strict enough that every credited Yefeh Einayim parallel can be checked against the text the reader shows.

#### D-049: Yefeh Einayim on Shabbat — Batch 1b (2a–11b, held-back rows resolved)

- **Date:** 2026-12-21
- **Extends:** D-048 (live-tractate Yefeh Einayim), D-026 (Berakhot editorial threshold), D-029 (curated `bavli-other` snippets).
- **Decision:**
  - **Texts.** The Batch 1b fetch (`scripts/fetch-shabbat-ye-texts.ts`, run on the Mac) downloaded 672 files into `raw/ye-sources/`. That folder is gitignored: it is verification material only and the build never reads it. Only the files the build needs are committed: William Davidson Hebrew + English of Shabbat 3a, 9b and 11a in `raw/mh-cache/`, for the curated reverse snippets of the Shabbat ↔ Yerushalmi Berakhot pairs.
  - **Deferred pairs resolved.** Shabbat 9b:1 ↔ JT Berakhot 1:2:8, 9b:3 ↔ 4:1:16 and 11a:8 ↔ 1:2:9 are approved; each Yerushalmi Berakhot reverse points at the live Bavli as `bavli-other` with a static snippet carrying Hebrew and English.
  - **Held-back rows.** With the Bavli amudim and cited texts local, 9 more net-new parallels: 3a:2 ↔ JT Berakhot 2:6:3 (מפיס מורסא); 4b:1-2 ↔ JT Shabbat 11:1:4 (below / above ten handbreadths); 5a:1 ↔ JT Gittin 8:3:9; 7a:1 ↔ Eruvin 67b:6 (Ulla, word for word); 11a:7 ↔ JT Nedarim 8:1:6 (לוה אדם תעניתו); 10b:2 → Vayikra Rabbah 9:9 and Sifrei Bamidbar 42:2; 10b:7 → Bereshit Rabbah 84:8; 11a:1 → Bereshit Rabbah 42:6. And 5 corroborations by exact entry id: 2a → JT Shevuot 1:1:2, 3b:5 → JT Shabbat 1:1:16, 5b:8 → 1:1:7, 9a:5 → 1:1:27, 11b:4 → JT Ma'asrot 4:2:1 (`numberingNote`: printed Vilna 4:3 = Guggenheimer 4:2:1, same mishnah).
  - **Formula and principle lists are not parallels.** Following the Berakhot threshold (the "באמת אמרו" list), two cross-Shas lists are recorded, not ingested: R. Chiyya bar Gamda's "נזרקה מפי חבורה" (3a, 3 rows) and "קנסו שוגג אטו מזיד" (3b, 8 rows). The printed "Eruvin 108b" in that list does not exist (Eruvin ends at 105a); it is noted, not guessed.
  - **Still held (21 rows)**, each with its reason in `raw/shabbat-2a-11b.review.md`: unreadable works or dapim, citations whose printed chapter does not hold the passage (e.g. JT Shabbat 14:3, JT Eruvin 9), and two Sifra rows waiting on canonical titles from Sefaria's Sifra index (`Sifra, Tazria Parashat Negaim, Section 1` / `Section 2` / `Chapter 2`; `Sifra, Vayikra Dibbura DeChovah, Section 7` / `Chapter 10`), to be fetched with the Batch 2 (11b–26a) target texts.
  - **Result.** Shabbat 2a–11b: 22 net-new parallels + 22 corroborations, 0 deferred, 21 held, 24 recorded only (91 seed rows). Yefeh Einayim parallels total **189** (30 on Shabbat); **53,665** parallels; **8,435** data files. `/updates` stays at `1/48` complete with Shabbat "30 · in progress · 2a–11b". About now says Yefeh Einayim is complete in Berakhot and in progress on Shabbat (EN and HE).
- **Tests:** `tests/liveYefehEinayim.test.ts` (22 entries, 22 corroborations, nothing deferred, no seed row or existing id used twice; the four Yerushalmi Berakhot ↔ Shabbat pairs have `bavli-other` reverses whose snippets carry Hebrew and English; Shabbat count 30). `tests/pipeline.test.ts`: the Berakhot-boundary test for Bavli ↔ Yerushalmi entries now excludes curated entries pointing at another tractate's Bavli (`bavli-other`), as it already excluded Mesoret HaShas; those are tested in `liveYefehEinayim.test.ts`. `tests/phase2.test.ts`: curated Yefeh Einayim 150 → 154 (+4 Yerushalmi Berakhot → Shabbat). Data-file count 8,435; `/updates` cell 30. `npm run audit:quality`: 0 structural, 0 symmetry, 0 collisions, 0 hygiene. **343/343** pass; typecheck and build clean; 0 requests from `/`.
- **Reason:** The fetched texts let the held-back rows be checked against the text the reader shows; anything they still cannot confirm stays listed rather than guessed.

#### D-050: Yefeh Einayim on Shabbat — Batch 2 (11b–26a)

- **Date:** 2026-12-21
- **Extends:** D-048 (live-tractate Yefeh Einayim), D-049 (formula/principle lists recorded, not ingested; `raw/ye-sources/` gitignored).
- **Decision:**
  - **Batch files.** `raw/shabbat-11b-26a.yefeh-einayim.json` (157 citation rows + 6 Tosafot anchors), `raw/shabbat-11b-26a.review.md`, `raw/shabbat-11b-26a.approved.json`; `raw/yefeh-einayim/progress.json` marks Shabbat in progress over `2a–26a` (batches `2a-11b`, `11b-26a`). Every Bavli anchor is placed on William Davidson lines from the locally cached Shabbat text in `raw/ye-sources/`.
  - **Net-new (14):** 12b:6 → JT Shabbat 1:3:4; 15a:2 → 1:4:4; 15b:1 → 1:4:16; 17a:6 → 1:4:3; 18b:5 → 1:5:4; 19a:12 → 1:5:3; 19b:6 → 2:1:11; 20b:2-3 → 1:11:4; 20b:7 → 2:1:3; 17b:1 → JT Bikkurim 2:2:9; 23a:8 → JT Demai 1:4:2; 19a:9 → Bereshit Rabbah 47:10 and Bamidbar Rabbah 14:1; 25b:5 → Eikhah Rabbah 3:6. 12b:6 → JT Shabbat 1:3:4 is kept despite the audit's low-overlap flag (Aramaic "כוסות וקערות" vs Hebrew "שבכוס … שבקערה").
  - **Corroborations (33, from 40 seed rows)** by exact entry id, on both directions. Printed Vilna halakhot that are other Guggenheimer halakhot carry a `numberingNote` only where the quoted words are found (e.g. JT Shabbat 1:6 → 1:9:4, 2:2 → 2:1:22; Terumot 2:3 → 2:1:21). Ten corroborations have no local target text: each rests on an existing Sefaria or Mesoret HaShas link joining the anchor line to exactly the section Yefeh Einayim cites (JT Ta'anit 3:8, Ketubot 8:11, Sanhedrin 1:1, Shevi'it 6:3; Pesachim 118b, Avodah Zarah 8b; Sifrei Devarim 203; Sifrei Bamidbar 144; Tosefta Ma'aser Sheni 1:1; and Tosefta Shabbat 1:10, also checked against Lieberman 1:22).
  - **Dropped after the audit:** 24a:4 → JT Berakhot 4:1:23 (no shared wording; held) and 18a:6 → JT Shabbat 1:5:2 (folded into the corroboration of the existing 18a:5 link).
  - **Recorded, not ingested (29):** Yalkut Shimoni (16), Mishnah Tahorot 7:6 (1), and phrase or formula lists (12): "הוא תני לה", "הנך נפישן", "הלכה ואין מורין כן" (4), "מפני הרמאין" (4), "ברם זכור אותו האיש לטוב" (Bava Batra 21a) and "אף על פי שאין ראיה לדבר" (Shabbat 82a). 74 rows still need verification, almost all for lack of local target text.
  - **Fetch (Batch 2b):** `scripts/fetch-shabbat-ye-texts.ts` adds 68 requests: 9 Yerushalmi chapters, 16 Bavli amudim (Hebrew + English), 19 Midrash / Mekhilta / Tosefta sections and 8 Sifra sections, including the five Batch 1b Sifra titles from Sefaria's Sifra index (the stale Negaim error files were removed so they are requested again).
  - **Result:** Shabbat 2a–26a: 36 net-new + 55 corroborations; Shabbat Yefeh Einayim count **53**; Yefeh Einayim **214**; **53,690** parallels; **8,435** data files. `/updates` stays at `1/48` with Shabbat "53 · in progress · 2a–26a" / "בתהליך · ב׳ ע״א–כ״ו ע״א"; 0 requests from `/`.
- **Tests:** `tests/liveYefehEinayim.test.ts` adds a Batch 2 block (14 entries, 33 corroborations, every row traced to one seed row with evidence, no Yalkut / Mishnah / phrase-list row approved, no seed row or existing id used twice within or across batches, provenance and symmetric reverses, Yefeh Einayim on both sides of every corroboration, Latin-free Hebrew labels) and updates the Shabbat count (53) and range (2a–26a); `tests/ui.test.tsx` `/updates` Shabbat cell (EN and HE). `npm run audit:quality`: 0 structural, 0 symmetry, 0 collisions, 0 category overlaps, 0 hygiene. **345/345** pass; typecheck and build clean.
- **Reason:** With the whole of Bavli Shabbat cached, every Batch 2 anchor could be placed and every locally available target checked at once; the rest is listed and queued for one Mac fetch instead of guessed.

#### D-051: Yefeh Einayim on Shabbat — Batch 3 (26a–38b)

- **Date:** 2026-12-21
- **Extends:** D-048 (live-tractate Yefeh Einayim), D-049 (phrase/formula lists recorded only), D-050 (existing-link corroborations without local text).
- **Decision:**
  - **Batch files.** `raw/shabbat-26a-38b.yefeh-einayim.json` (177 citation rows + 3 Tosafot anchors), `raw/shabbat-26a-38b.review.md`, `raw/shabbat-26a-38b.approved.json`; `raw/yefeh-einayim/progress.json` marks Shabbat in progress over `2a–38b` (batches `2a-11b`, `11b-26a`, `26a-38b`). Anchors were placed on locally cached Bavli Shabbat; targets checked against every cached text, including the Batch 2b fetch that had landed in `raw/ye-sources/`.
  - **Net-new (31, from 34 seed rows):** Talmud pairs — JT Berakhot 4:3:9 (30a:7), 9:5:16 (32b:8; printed 9:7), 1:1:11 (34b:3), 1:1:6 (35b:2), 1:1:7 (35b:3); JT Shabbat 2:4:2 (29b:4), 2:7:7 (34a:7), 3:1:11 (37b:8), 3:3:6 (38b:10); JT Megillah 1:9:12 (28b:2), 1:9:11 (28b:3-4); JT Ketubot 12:3:16 (35a:6); JT Terumot 2:1:20 (37b:8); Kiddushin 49b:8 (33a:13). Midrash — Bereshit Rabbah 35:3, 17:8, 91:9, 79:6; Bamidbar Rabbah 13:16, 13:18; Vayikra Rabbah 35:12; Kohelet Rabbah 7:17:1, 10:8:1, 5:8:5; Esther Rabbah 3:7; Midrash Tehillim 19:11; Pesikta Rabbati 10:1; Pesikta DeRav Kahana 11:16 (34a:1); Sifrei Bamidbar 115:1; Midrash Tanchuma, Beha'alotcha 1:1 and 9:1. The two 34a rows citing the same cave passages as 33b fold into the 33b entries.
  - **Corroborations (29, from 32 seed rows)** by exact entry id, on both directions; 10 rest on an existing link from the anchor line to the exact cited section (D-050), e.g. Bamidbar Rabbah 17 and 6, JT Shabbat 2:3 and 2:6, JT Kiddushin 1:9, Tosefta Bava Metzia ch. 3, Pesikta Rabbati 25. Hillel's "דעלך סני לחברך לא תעביד" (31a:6) credits the existing Bereshit Rabbah 24:7 link anchored on 31a:1 rather than adding a near-duplicate.
  - **Pipeline:** a Midrash target with a complex Sefaria title ("Midrash Tanchuma, Beha'alotcha") files under its book ("Midrash Tanchuma"), as the baseline Midrash entries do; the section id keeps the full node name (`scripts/lib/liveYefehEinayim.ts`).
  - **Recorded, not ingested (40):** Yalkut Shimoni (34), Mishnah Kelim 28:8 and Avot 5:8, the lexical lists "כרוך ותני" and "ופליג עליה בחדא", and the stock phrase "מגלגלין זכות על ידי זכאי" (Bava Batra 119b, Sanhedrin 8a). 71 rows still need verification.
  - **Curated snippets:** Shabbat 30a, 32b, 34b and 35b (Hebrew + English) in `raw/mh-cache/` for the five Yerushalmi Berakhot reverses.
  - **Fetch:** `scripts/fetch-shabbat-ye-texts.ts` adds 36 requests (JT Shabbat 2 and 17, Ta'anit 2, Kilayim 9; Pesachim 36b, Eruvin 24a; 26 Midrash / Sifra / Tosefta sections) and Sefaria's Midrash Tanchuma and Mekhilta DeRabbi Yishmael indexes, since five Batch 2 titles returned HTTP 400.
  - **Result:** Shabbat 2a–38b: 67 net-new + 84 corroborations; Shabbat Yefeh Einayim count **88**; Yefeh Einayim **259**; **53,735** parallels; **8,440** data files. `/updates` stays at `1/48` with Shabbat "88 · in progress · 2a–38b" / "בתהליך · ב׳ ע״א–ל״ח ע״ב"; 0 requests from `/`.
- **Tests:** `tests/liveYefehEinayim.test.ts` runs one block per later batch (Batch 2: 14 + 33; Batch 3: 31 + 29), checking seed tracing, no Yalkut / Mishnah / phrase-list approvals, no seed row or existing id used twice, and no pair or credited parallel repeated across batches; Shabbat count 88 and range 2a–38b. `tests/phase2.test.ts`: curated Yefeh Einayim 154 → 159 (+5 Yerushalmi Berakhot → Shabbat); data files 8,440; `/updates` cell (EN and HE). `npm run audit:quality`: 0 structural, 0 symmetry, 0 collisions, 0 category overlaps, 0 hygiene; no Batch 3 entry flagged. **347/347** pass; typecheck and build clean.
- **Reason:** Same verification standard as Batches 1–2, applied to the next stretch of Shabbat; what local text cannot confirm is listed and queued for one Mac fetch.

#### D-052: Yefeh Einayim on Shabbat — Batches 2b and 3b, and the Batch 1b Sifra rows

- **Date:** 2026-12-21
- **Extends:** D-048 – D-051.
- **Decision:**
  - **Scope.** The rows held in Batch 1b (the two Sifra rows), Batch 2 (74) and Batch 3 (71) were checked again, this time against the texts that the Batch 2 and Batch 3 fetches had cached in `raw/ye-sources/` (still gitignored).
  - **Net-new (32 citations, 38 built entries).**
    - **Batch 1b:** Shabbat 2b:2 → Sifra, Tazria Parashat Negaim, Section 2:4; 3a:5 → Sifra, Vayikra Dibbura DeChovah, Section 7:8.
    - **Batch 2b (13):** Midrash Tanchuma, Metzora 5:1 (13a:4), Vayeshev 2:3 (22a:1) and Beha'alotcha 1:1 (24b:5); Bamidbar Rabbah 16:1 (19a:8); Sifrei Devarim 204:6 (19a:9); Sifra, Emor, Section 13:7 (20a:6, 21a:9); Pesikta Rabbati 2:1 (21b:3); Sifrei Bamidbar 59:1 (22b:2); JT Berakhot 4:1:26 (24a:5-6; printed 4:3; a curated reverse, so Shabbat 24a Hebrew + English were added to `raw/mh-cache/`); Yevamot 74a:18 (25a:2-3); JT Bikkurim 2:1:14 (25a:3); Chullin 137a:6 (25b:2).
    - **Batch 3b (17):**
      - Sifra Negaim, Chapters 13:2, 13:7 and 14:1 (26b:3, 27b:6, 28a:5).
      - Midrash Tehillim 24:8, 24:2 and 8:3 (30a:7, 30b:5, 33b:4).
      - JT Ta'anit 2:2:10 (30a:7) and JT Rosh Hashanah 1:3:7 (32b:8).
      - Bereshit Rabbah 15:7 (30b:11) and Shemot Rabbah 30:14 (31a:11).
      - Midrash Tanchuma, Emor 11:1, Noach 1:2, Vayigash 1:3, Metzora 9:1, Vayishlach 8:2 and Matot 2:1 (31b:3, 31b:9-10, 31b:9, 31b:9-10, 32b:2, 35b:7).
      - Avot DeRabbi Natan 38:3 (33a:2).
  - **Corroborations (7 new, by exact id, on both directions).**
    - **Batch 2b:** Sifrei Devarim 203:7 (19a:8); JT Sukkah 3:4:3 and 3:4:4 (23a; printed 3:4).
    - **Batch 3b:** JT Shabbat 2:3:3 (28a:1-8); JT Shabbat 2:6:2 (32a:9); JT Shabbat 2:3:2 (26a:9, R. Shimon ben Elazar; printed 2:2); JT Shabbat 2:3:4 (29a:9, the "פחות משלשה על שלשה" mishnah; printed under 28b).
    - One more Batch 3 row now rests on verified text inside the existing 28b:7 → JT Shabbat 2:3:3 corroboration.
  - **Recorded, not ingested.** Four Batch 2 rows are principle or phrase lists: "ברוך המקום שהרגו" (Ketubot 111a), "שהידים עסקניות הן" (Sukkah 26b, Niddah 53a) and "חזינן" (Ketubot 80a). Tosefta Sukkah 4:7 matches 35b:8 ("מקום צנוע"), but new Tosefta targets are not supported by the live pipeline (they can only corroborate) and no existing link joins 35b:8 to it, so it is recorded as-is.
  - **Still held, each with its reason in the review files:** 19 rows in Batch 1/1b, 53 in Batch 2 and 48 in Batch 3. The reasons are unreadable citations, cited passages that are absent from the text, two texts not cached (JT Terumot 8:5 and Kallah Rabbati 1), and five rows waiting on the fetch below.
  - **Fetch titles.** The five titles that returned HTTP 400 now use Sefaria's exact node names, taken from the saved indexes:
    - `Midrash Tanchuma, Achrei Mot` and `Midrash Tanchuma, Sh'lach`. Both are leaf nodes (Siman, Integer), so no siman is appended.
    - `Mekhilta DeRabbi Yishmael, Tractate Shabbata 2` (Exodus 35:3), `Tractate Vayehi Beshalach 1` (Exodus 13:22) and `Tractate Pischa 6` (Exodus 12:10).
    - `Eruvin 108b` was dropped (no such daf), and the stale error files were removed. An offline run shows 142 cached, 0 errors and 5 to fetch.
    - These five rows go into Batch 4.
  - **Result.**
    - Shabbat 2a–38b: 99 net-new + 91 corroborations, so the Shabbat Yefeh Einayim count is **120** over `2a–38b`.
    - Site: Yefeh Einayim **297**; **53,773** parallels; **8,441** data files (+ snippet `Shabbat_24a.5-6`).
    - `/updates` stays at `1/48`, with Shabbat at "120 · in progress · 2a–38b" / "בתהליך · ב׳ ע״א–ל״ח ע״ב".
    - 0 requests from `/`; no Latin characters in `MESSAGES.he`.
- **Tests.**
  - `tests/liveYefehEinayim.test.ts`: Batch 1/1b 24 + 22; Batch 2 27 + 36; Batch 3 48 + 33; Shabbat count 32 + 36 + 52.
  - `tests/phase2.test.ts`: curated Yefeh Einayim 159 → 160; direct-talmud 65 → 66.
  - Data files 8,441, and the `/updates` cell is 120.
  - `npm run audit:quality`: 0 structural, 0 symmetry, 0 collisions, 0 category overlaps and 0 hygiene issues. The single Yefeh Einayim misalignment (24a:5) was fixed by widening the anchor to 24a:5-6.
  - **347/347** pass; typecheck and build are clean.
- **Reason:** The texts the earlier batches were waiting on are now local, so the same verification standard settles most of the held rows. What still cannot be confirmed stays listed, never guessed.

#### D-053: Yefeh Einayim on Shabbat — the five fixed Tanchuma / Mekhilta titles

- **Date:** 2026-12-21
- **Extends:** D-052.
- **Decision:**
  - **Fetch.** The Mac fetch of the five titles fixed in D-052 finished with 142 already cached, 5 downloaded and 0 errors. The five held Batch 2 rows were then checked against those texts in `raw/ye-sources/` (still gitignored).
  - **Net-new (4 Midrash entries, attributed to Yefeh Einayim / יפה עיניים):**
    - Midrash Tanchuma, Sh'lach 1:1 (19a:8, "אין מפליגין בספינה"; the print says סי' ח').
    - Mekhilta DeRabbi Yishmael, Tractate Shabbata 2:10 (20a:5, "בכל מושבותיכם … במושבות אין את מבער, אבל מבער את בבית המקדש").
    - Tractate Vayehi Beshalach 1:28 (23b:5, "לא ימיש עמוד הענן", for Friday nights).
    - Tractate Pischa 6:21-23 (24b:6, "עד בקר", a second morning for burning leftover offerings, which does not override Yom Tov; this is the reason for the mishnah at 24b:5).
    - Each one gets Sefaria's `heRef`. None duplicates an existing link: the 20a:5 Mekhilta DeRabbi Shimon ben Yochai 35:3 link is a different work. There are no new corroborations.
  - **Still held:** 12b "ששכינה למעלה מראשותיו". The Warsaw Tanchuma's Achrei Mot has no such passage; Yefeh Einayim probably cites Tanchuma Buber, which is not in the cache. Batch 2 now has 31 net-new entries, 36 corroborations, 49 held rows and 33 recorded only.
  - **Result.**
    - Shabbat Yefeh Einayim **124** over `2a–38b`.
    - Yefeh Einayim **301**; **53,777** parallels; **8,441** data files (no new snippets).
    - `/updates` shows Shabbat as "124 · in progress · 2a–38b"; 0 requests from `/`.
- **Tests.**
  - `tests/liveYefehEinayim.test.ts`: Batch 2 now has 31 entries + 36 corroborations, and the Shabbat count is 32 + 40 + 52.
  - `tests/ui.test.tsx`: the `/updates` cell shows 124.
  - `npm run audit:quality`: 0 structural, 0 symmetry, 0 collisions, 0 category overlaps and 0 hygiene issues, and no flags on the new entries.
  - **347/347** pass; typecheck and build are clean.
- **Reason:** It finishes the rows the D-052 title fix was waiting on, to the same verification standard. The one passage the text cannot confirm stays held rather than guessed.

#### D-054: Yefeh Einayim on Shabbat — Batch 4 (39a–49b)

- **Date:** 2026-12-21
- **Extends:** D-048 – D-053.
- **Decision:**
  - **Batch files:**
    - `raw/shabbat-39a-49b.yefeh-einayim.json` (84 citation rows + 10 Tosafot anchors). The 39a "כל ששורין / בחמה כ"ע" note is Rishonim discussion pointing back to 38b and is not a row.
    - `raw/shabbat-39a-49b.review.md` and `raw/shabbat-39a-49b.approved.json`.
    - `raw/yefeh-einayim/progress.json` marks Shabbat in progress over `2a–49b` (batches `2a-11b`, `11b-26a`, `26a-38b`, `39a-49b`).
  - **Net-new (15 entries, from 17 seed rows), attributed to Yefeh Einayim / יפה עיניים:**
    - JT Shabbat 3:3:14-15 (41a:7-8, מוליאר / אנטיכי). Yefeh Einayim's two 41a rows are one entry, widened after the audit flagged the single segment.
    - JT Shabbat 18:2:2 (43a:9), 3:6:2 (45a:3; the "עיטורי סוכה" row rides with it), 3:8:2 (47b:4), 16:6:3 (47b:5) and 4:1:4 (49a:4).
    - JT Beitzah 4:2:2 (45a:5).
    - Yoma 34b:4 (41b:1), Beitzah 40a:14-16 (45b:2) and Shabbat 157a:5 (46b:4).
    - Devarim Rabbah 3:1 (47a:7), Pesikta Rabbati 22:1 (49a:6) and Midrash Tehillim 103:6 (49a:6-7).
    - Two curated Yerushalmi Berakhot pairs: 2:3:3 (49a:6, R. Yannai on tefillin) and 3:4:8 (40b:9, "חזקיה אמר מותר"). Yefeh Einayim prints ברכות פ"ב ה"ג; the quoted words place it at 3:4:8, and a numbering note says so.
    - Printed halakha numbers that differ from Sefaria/Guggenheimer are noted on each entry.
  - **Corroborations (28, by exact id, on both directions):** most are JT Shabbat chapters 3, 4, 7 and 19, plus JT Beitzah 5:1:4 and 4:1:5, JT Pesachim 3:2:4, and Tosefta Shabbat (Lieberman) 3:13. Two rest on D-050 existing links without local text: JT Beitzah 2:5:4 on 40a:2, and Beitzah 30b on 45a:5. 49a "ר' ישמעאל ברבי יוסי" credits the existing 49b:1 → JT 4:2:8 link, and 49b:7 credits the 49b:8 → JT 7:2:2 link.
  - **Recorded, not ingested (15):**
    - Yalkut Shimoni (4); Mishnah Parah 12:9.
    - Six cross-Shas phrase or principle lists (D-049).
    - The Mishnah quotes "ומשרבו עוברי עבירה" (Shevi'it) and "מוכרי כסות" (Kilayim).
    - The principle "מיגו דאיתקצאי" (Sukkah 46b).
    - Yefeh Einayim's own cross-reference "עמ"ש ברכות כ"ד:" on 40b. The same saying is at Berakhot 24b:16.
  - **Held (24):**
    - 10 don't match the local text, each with its reason in the review file.
    - 14 wait on the Batch 4b fetch.
    - 46a "חוליות": the scan reads "עי' דב"ר פפ"ג … ממשמרכיב קני מנורה בשבת חייב", i.e. Devarim Rabbah 3:1, the 47a passage. It is held for this commit and resolved in Batch 4b.
  - **Curated snippets:** Shabbat 40b and 49a (Hebrew + English) in `raw/mh-cache/` for the two Yerushalmi Berakhot reverses.
  - **Fetch:** `scripts/fetch-shabbat-ye-texts.ts` adds 19 requests:
    - JT Avodah Zarah 3, Yoma 3, Shabbat 18, Beitzah 5 and Nedarim 10.
    - Chullin 104b, Bekhorot 54a, Eruvin 8a, Chullin 75a, Kiddushin 18b and Eruvin 48b (Hebrew + English).
    - Bereshit Rabbah 80 and Pesikta Rabbati 3.
  - **Result:**
    - Shabbat 2a–49b: 114 net-new + 119 corroborations; Shabbat Yefeh Einayim count **146**.
    - Yefeh Einayim **328**; **53,804** parallels; **8,443** data files (+ snippets `Shabbat_40b.9`, `Shabbat_49a.6`).
    - `/updates` stays at `1/48`, with Shabbat at "146 · in progress · 2a–49b" / "בתהליך · ב׳ ע״א–מ״ט ע״ב". 0 requests from `/`; no Latin characters in `MESSAGES.he`.
- **Tests:**
  - `tests/liveYefehEinayim.test.ts` adds a Batch 4 block (15 entries + 28 corroborations). The Shabbat count is 32 + 40 + 52 + 22, and the forward count includes the reverse of the 46b ↔ 157a pair, which also starts on Shabbat.
  - `tests/phase2.test.ts`: curated Yefeh Einayim 160 → 162; direct-talmud 66 → 68.
  - Data files 8,443; the `/updates` cell (EN and HE) shows 146 over 2a–49b.
  - `npm run audit:quality`: 0 structural, 0 symmetry, 0 collisions, 0 category overlaps and 0 hygiene issues, with no flags left on Batch 4.
  - **349/349** pass; typecheck and build are clean.
- **Reason:** The next stretch of Shabbat, at the same verification standard. What the local text cannot confirm is listed and queued for one Mac fetch.

#### D-055: Yefeh Einayim on Shabbat — Batch 4b (39a–49b)

- **Date:** 2026-12-21
- **Extends:** D-054.
- **Decision:**
  - **Fetch:** the 19-request Batch 4b fetch landed (147 cached, 19 downloaded, 0 errors). Its 14 held rows, and 46a "חוליות", were checked against the new texts in `raw/ye-sources/` (still gitignored).
  - **46a:** the scan reads "עי' דב"ר פפ"ג דבעי לה ופשיט ממשמרכיב קני מנורה בשבת חייב", so the seed row now cites Devarim Rabbah 3 (not Bereshit Rabbah 83).
  - **Net-new (4 entries, from 5 rows), attributed to Yefeh Einayim / יפה עיניים:**
    - Devarim Rabbah 3:1 (46a:2, a menorah "שעשויה פרקים פרקים").
    - Bereshit Rabbah 80:9 (40b:3, "מחמם אדם אלונתית").
    - JT Avodah Zarah 3:4:2 (40b:9-10, "שואלין הילכות המרחץ בבית המרחץ" and R. Shimon ben Elazar with R. Meir in the bathhouse; both 40b rows).
    - JT Nedarim 10:8:4 (46b:4, "מפירין נדרים בשבת").
  - **Corroboration (1, from 2 rows):** the existing 45b ↔ JT Beitzah 5:8:2 link (the "אלו הן מדבריות" baraita, cited as "סוף ביצה"). The earlier-held "אין משקין" row folds in; its mishnah is 5:8:1.
  - **Recorded, not ingested (2):** "כלי שני אינו מבשל" (Chullin 104b:5) and "לדברי האוסר מתיר, לדברי המתיר אוסר" (Chullin 75a:15), both stock principles or formulas (D-049).
  - **Still held (7):**
    - No matching passage: Bekhorot 54a, Eruvin 8a, Kiddushin 18b and Eruvin 48b.
    - Related only: JT Yoma 3:5:4 and JT Shabbat 18:1:7.
    - Pesikta Rabbati 3:1, which stays held together with Tanchuma Nasso 29. The scan cites both ("ועי' … לענין נ"ח") for the הוקצה למצוה analogy on Chanukah oil, not as a sukkah parallel.
  - **Batch 4 totals:** 84 rows = 19 net-new entries (22 rows) + 29 corroborations (30 rows) + 17 recorded + 15 held.
  - **Result:**
    - Shabbat Yefeh Einayim **150** over `2a–49b`.
    - Yefeh Einayim **334**; **53,810** parallels; **8,443** data files.
    - `/updates` shows Shabbat as "150 · in progress · 2a–49b" / "בתהליך · ב׳ ע״א–מ״ט ע״ב". 0 requests from `/`; no Latin characters in `MESSAGES.he`.
- **Tests:**
  - `tests/liveYefehEinayim.test.ts`: Batch 4 has 19 entries + 29 corroborations, and the Shabbat count is 32 + 40 + 52 + 26.
  - `tests/ui.test.tsx`: the `/updates` cell shows 150.
  - `npm run audit:quality`: 0 structural, 0 symmetry, 0 collisions, 0 category overlaps and 0 hygiene issues, with no flags on Batch 4.
  - **349/349** pass; typecheck and build are clean.
- **Reason:** It closes the rows the Batch 4 fetch was waiting on, at the same verification standard. A conceptual analogy the scan marks with "ועי'" is not treated as a parallel.

#### D-056: Yefeh Einayim on Shabbat — Batch 5 (50a–54a, through Sefaria 54b)

- **Date:** 2026-12-21
- **Extends:** D-048 – D-055.
- **Decision:**
  - **Batch files:**
    - `raw/shabbat-50a-54a.yefeh-einayim.json` (51 citation rows + 4 Rashi/Tosafot anchors). Pure Rishonim notes on 51a, 51b and 53a are not rows.
    - `raw/shabbat-50a-54a.review.md` and `raw/shabbat-50a-54a.approved.json`.
    - The last rows of the printed 54a page anchor on Sefaria 54b:4-20, so `raw/yefeh-einayim/progress.json` marks Shabbat in progress over `2a–54b` (batch `50a-54a`).
  - **Net-new (8), attributed to Yefeh Einayim / יפה עיניים:**
    - Shabbat 125b:7 (50a:10, "צאו וחשבו כדי שנשב עליהן למחר"; the baraita of 50a:5 is 125b:11).
    - JT Shabbat 3:3:4-5 and JT Kilayim 1:9:3 (51a:1, "ניטלין בשבת … דרבי שמעון היא").
    - JT Shabbat 4:3:5 (51a:3).
    - JT Shabbat 1:4:7 (51a:8). Yefeh Einayim prints פ"א ה"א; the wording "כל אוכל שהוא נאכל חי כמות שהוא" places it at 1:4:7, with a note naming both.
    - JT Nedarim 6:1:4 (51a:8).
    - JT Shabbat 5:4:4 (54b:13, "יחנונה").
    - Vayikra Rabbah 25:1 (54b:20, "ספק בידו למחות ולא מחה").
  - **Corroborations (15, from 21 rows), by exact id on both directions:**
    - JT Shabbat 4:2:2 and 4:2:8, and JT Beitzah 4:3:11 (50a).
    - JT Beitzah 2:8:2 (51b:17; 52a:2-3).
    - JT Shabbat 5:4:7 (52a:1-3, with the 51b "הלכה כחנניה" row folded in).
    - JT Shabbat 5:1:7 (52b:4).
    - JT Shabbat 5:4:2 and 5:2:2 (53a).
    - JT Shabbat 5:2:4 (53b:24-54a:1), 5:2:5 (54a:8), and 5:3:2, 5:3:3 and 5:3:4 (54a).
    - JT Shabbat 5:4:8 (54b:4, 54b:19).
  - **Recorded, not ingested (9):**
    - Yalkut Shimoni (5); Mishnah Parah 2:3.
    - Yefeh Einayim's own Berakhot cross-reference (עמ"ש) at 50b.
    - The "ועי' מ"ק י"ב." pointer at 53a (D-055).
    - A row cited through a Rishon (רא"ם quoting R. Yonah) at 53b.
  - **Held (13):**
    - 8 wait on the Batch 5b fetch.
    - 52b:3 ↔ JT 5:1:6: the audit flagged low overlap (a different reason for the same rule).
    - 50b: the Tosefta quoted through the Yerushalmi; Sefaria's link goes to Tosefta Demai 5:16, which is not the cited place.
    - 51b: JT 5:1:5.
    - 52b: JT Gittin 3:8:4 (both quote the Kelim mishnah).
    - 53a: Bereshit Rabbah 19:1 (a related saying).
  - **Fetch:** `scripts/fetch-shabbat-ye-texts.ts` adds 10 requests:
    - JT Maasrot 1, Shabbat 6 and Ketubot 13.
    - Shevuot 11a and Avodah Zarah 18a (Hebrew + English).
    - Bereshit Rabbah 90, Midrash Tehillim 12 and Midrash Tanchuma, Mishpatim.
  - **Result:**
    - Shabbat Yefeh Einayim **163** over `2a–54b`.
    - Yefeh Einayim **349**; **53,825** parallels; **8,443** data files.
    - `/updates` stays at `1/48`, with Shabbat at "163 · in progress · 2a–54b" / "בתהליך · ב׳ ע״א–נ״ד ע״ב". 0 requests from `/`; no Latin characters in `MESSAGES.he`.
- **Tests:**
  - `tests/liveYefehEinayim.test.ts` adds a Batch 5 block (8 entries + 15 corroborations). The Shabbat count is 32 + 40 + 52 + 26 + 13, and the forward count includes the reverse of 50a:10 ↔ 125b:7, which also starts on Shabbat.
  - `tests/ui.test.tsx`: the `/updates` cell (EN and HE) shows 163 over 2a–54b.
  - `npm run audit:quality`: 0 structural, 0 symmetry, 0 collisions, 0 category overlaps and 0 hygiene issues, with no flags on Batch 5.
  - **351/351** pass; typecheck and build are clean.
- **Reason:** The next stretch of Shabbat, at the same verification standard. The progress label follows where the entries actually land on Sefaria.

#### D-057: Yefeh Einayim on Shabbat — Batch 5b (50a–54a, through Sefaria 54b)

- **Date:** 2026-12-21
- **Extends:** D-056.
- **Decision:**
  - **Fetch:** the 10-request Batch 5b fetch landed (166 cached, 10 downloaded, 0 errors). Its 8 held rows were checked against the new texts in `raw/ye-sources/` (still gitignored).
  - **Net-new (4), all on 54b:20 "כל מי שאפשר למחות", attributed to Yefeh Einayim / יפה עיניים:**
    - Midrash Tanchuma, Mishpatim 7:3 (54b:20-21; verbatim, with R. Chanina's verse).
    - Avodah Zarah 18a:3 ("כל מי שיש בידו למחות ואינו מוחה נענש עליו").
    - JT Ketubot 13:1:2 ("ספיקה בידו למחות ואינו ממחה").
    - Midrash Tehillim 12:2 (Avner "שהיה סיפק בידו למחות ולא מיחה").
  - **Still held (4):**
    - JT Maasrot 1 (50b): Sefaria's five halakhot have no "הטומן לפת" passage.
    - Shevuot 11a (52a): no "פרה דדמיה יקרין" passage.
    - JT Shabbat 6:3:3 (52b): a Shabbat/tum'ah comparison for a ring, whose Bavli parallel is 59b, as Yefeh Einayim notes.
    - Bereshit Rabbah 90 (53b): no nursing-father story. The scan does print "פ' צ'", but the story is known from Bereshit Rabbah 30, so `Bereshit Rabbah 30` is added to the fetch script and the row stays held until it is fetched and verified.
  - **Batch 5 totals:** 51 rows = 12 net-new + 15 corroborations (21 rows) + 9 recorded + 9 held.
  - **Result:**
    - Shabbat Yefeh Einayim **167** over `2a–54b`.
    - Yefeh Einayim **355**; **53,831** parallels; **8,443** data files.
    - `/updates` shows Shabbat as "167 · in progress · 2a–54b" / "בתהליך · ב׳ ע״א–נ״ד ע״ב". 0 requests from `/`; no Latin characters in `MESSAGES.he`.
- **Tests:**
  - `tests/liveYefehEinayim.test.ts`: Batch 5 has 12 entries + 15 corroborations, and the Shabbat count is 32 + 40 + 52 + 26 + 17.
  - `tests/ui.test.tsx`: the `/updates` cell shows 167.
  - `npm run audit:quality`: 0 structural, 0 symmetry, 0 collisions, 0 category overlaps and 0 hygiene issues, with no flags on the new entries.
  - **351/351** pass; typecheck and build are clean.
- **Reason:** It closes the rows the Batch 5 fetch was waiting on, at the same verification standard. A printed citation that points to a passage the text does not contain stays held until the likely source is fetched.

#### D-058: Yefeh Einayim on Shabbat — Batch 6 (55a–68a)

- **Date:** 2026-12-21
- **Extends:** D-048 – D-057.
- **Decision:**
  - **Batch files:** `raw/shabbat-55a-68a.yefeh-einayim.json` (124 citation rows), `raw/shabbat-55a-68a.review.md` and `raw/shabbat-55a-68a.approved.json`. `raw/yefeh-einayim/progress.json` marks Shabbat in progress over `2a–68a`. Pure Rishonim notes and internal cross-references are listed in the seed's scope notes, not as rows.
  - **Net-new (5), attributed to Yefeh Einayim / יפה עיניים:**
    - Midrash Tanchuma, Mishpatim 7:4 (55a:5-7, the ת"ו on the foreheads; verbatim).
    - Midrash Tanchuma, Vayishlach 5:1 (59b:2; printed סי' ו').
    - Bamidbar Rabbah 14:4 (60b:4, the sandal nails; printed פי"ג/פי"ד; listed under the 60a mishnah).
    - Vayikra Rabbah 16:1 (62b:19, "ומשקרות עינים"; printed פ"ט).
    - JT Eruvin 8:9:4 (64b:16, Rav's "מראית העין … בחדרי חדרים").
    - Each numbering slip carries a note naming both numbers (D-054).
  - **Corroborations (26, from 32 rows), by exact id on both directions:**
    - JT Shabbat 6:1:2, 6:1:4, 6:1:5, 6:1:9, 6:1:10 (×2), 6:1:11, 6:2:1, 6:2:2, 6:2:3, 6:2:10, 6:4:3 (×2), 6:5:4, 6:6:1, 6:6:3, 6:7:2, 6:8:1, 6:9:3, 6:9:4, and 7:1:2.
    - JT Kilayim 9:1:9 and JT Shevi'it 4:4:4.
    - Tosefta Shabbat (Lieberman) 4:12, 7:6 and 7:20, each verified in the local text.
    - Yefeh Einayim's ch. 6 halakha numbers differ from Sefaria/Guggenheimer; the notes give both.
  - **Recorded, not ingested (40):**
    - Yalkut Shimoni (25) and Mishnah Kelim 11:8.
    - Three "ועי'" pointers (D-055).
    - Eight new Tosefta targets without an existing link (D-052).
    - Sifrei Bamidbar 159 and 139 (recorded only, per the candidate list).
    - The stock phrase "מפני מראית העין" (JT Shevi'it 3:3:1).
  - **Held (47):**
    - 21 wait on the Batch 6b fetch; 6 have unreadable citations; 20 do not match the local text.
    - 60a "בסולם אחר שליבותיו": JT Eruvin 6 lacks the passage; R. Nechemiah's line is JT Shabbat 6:3:3, but the printed עירובין is not followed.
    - 68a "כל שהוא אוכל ונשמר": Sifra Kedoshim Chapter 4 lacks it; Sefaria links 68a:5 to Chapter 1:7, so Chapter 1 is in the fetch.
  - **Fetch:** `scripts/fetch-shabbat-ye-texts.ts` adds 19 requests:
    - JT Sanhedrin 1, 4 and 10, Sotah 5 and 8, Avodah Zarah 5, and Megillah 1.
    - Avodah Zarah 19a (Hebrew + English).
    - Vayikra Rabbah 27, Midrash Tehillim 13, Sifrei Devarim 310, Sifrei Bamidbar 136 and 157, and Midrash Mishlei 28.
    - Sifra, Shemini, Chapter 7 and Section 9; Sifra, Kedoshim, Chapter 1; and Midrash Tanchuma, Pekudei.
    - With the pending Bereshit Rabbah 30 (D-057), the next Mac run is 20 requests.
  - **Result:**
    - Shabbat Yefeh Einayim **172** over `2a–68a`.
    - Yefeh Einayim **361**; **53,837** parallels; **8,443** data files.
    - `/updates` stays at `1/48`, with Shabbat at "172 · in progress · 2a–68a" / "בתהליך · ב׳ ע״א–ס״ח ע״א". 0 requests from `/`; no Latin characters in `MESSAGES.he`.
- **Tests:**
  - `tests/liveYefehEinayim.test.ts` adds a Batch 6 block (5 entries + 26 corroborations); the Shabbat count is 32 + 40 + 52 + 26 + 17 + 5.
  - `tests/ui.test.tsx`: the `/updates` cell (EN and HE) shows 172 over 2a–68a.
  - `npm run audit:quality`: 0 structural, 0 symmetry, 0 collisions, 0 category overlaps and 0 hygiene issues, with no flags on Batch 6.
  - **353/353** pass; typecheck and build are clean.
- **Reason:** The next stretch of Shabbat at the same verification standard. Most of JT Shabbat 6 was already linked by Sefaria, so the batch mostly credits existing links.

#### D-059: Yefeh Einayim on Shabbat — Batch 6b (55a–68a)

- **Date:** 2026-12-21
- **Extends:** D-058.
- **Decision:**
  - **Fetch:** the 20-request fetch (the 19 Batch 6b titles plus Bereshit Rabbah 30) landed with 0 errors. The 21 rows waiting on it, the 68a "אוכל ונשמר" row and the 53b row (D-057) were checked against the new texts in `raw/ye-sources/` (still gitignored).
  - **Net-new (2), attributed to Yefeh Einayim / יפה עיניים:**
    - Sifrei Bamidbar 157:8 (64a:3-5, "אין לי אלא שק … מעשה עזים … מת / שרץ").
    - Sifra, Shemini, Section 9:3 (65b:4, "המעין מטהר בזוחלין והמקוה באשבורן"; printed ת"כ פרשה ט').
  - **Corroboration (1):** the existing 68a:5 → Sifra, Kedoshim, Chapter 1:7 link ("אוכל ונשמר וגידולו מן הארץ ולקיטתו כאחד ומכניסו לקיום"). Yefeh Einayim prints פ"ד, and a note names both chapters (D-054).
  - **Still held (19):**
    - Fetched texts lacking the passage: Vayikra Rabbah 27 (4), Midrash Tehillim 13 (2), JT Sanhedrin 10 and 4:1, JT Sotah 5 and 8, JT Avodah Zarah 5, JT Megillah 1:8, Sifrei Devarim 310, Sifrei Bamidbar 136, Midrash Mishlei 28, Avodah Zarah 19a, and Midrash Tanchuma, Pekudei.
    - JT Sanhedrin 1 has no halakha 1:8 in Sefaria.
    - 59a "יכול כפה סאה": Sifra Shemini 7 lacks it. The verse (Lev. 15:6) and the printed "פרש' זבים" point to Sifra, Metzora Parashat Zavim, Chapter 7, now in the fetch script.
  - **53b "כמה גרוע":** neither Bereshit Rabbah 90 nor 30 has the story of the father who nursed his son, so it stays held. Its review note in `raw/shabbat-50a-54a.review.md` is updated.
  - **Batch 6 totals:** 124 rows = 7 net-new + 27 corroborations (33 rows) + 40 recorded + 44 held.
  - **Result:**
    - Shabbat Yefeh Einayim **174** over `2a–68a`.
    - Yefeh Einayim **363**; **53,839** parallels; **8,443** data files.
    - `/updates` shows Shabbat as "174 · in progress · 2a–68a" / "בתהליך · ב׳ ע״א–ס״ח ע״א". 0 requests from `/`; no Latin characters in `MESSAGES.he`.
- **Tests:**
  - `tests/liveYefehEinayim.test.ts`: Batch 6 has 7 entries + 27 corroborations, and the Shabbat count is 32 + 40 + 52 + 26 + 17 + 7.
  - `tests/ui.test.tsx`: the `/updates` cell shows 174.
  - `npm run audit:quality`: 0 structural, 0 symmetry, 0 collisions, 0 category overlaps and 0 hygiene issues, with no flags on the new entries.
  - **353/353** pass; typecheck and build are clean.
- **Reason:** It closes the rows the Batch 6 fetch was waiting on, at the same verification standard. A seed source read wrongly from the print (Sifra Shemini for Zavim) is corrected by fetching the source the verse points to, not by guessing.

#### D-060: Held / Unresolved Citations Ledger (Yefeh Einayim on Shabbat)

- **Date:** 2026-12-22
- **Extends:** D-048 – D-059.
- **Decision:**
  - **Ledger.** `TASKS.md` gains a "Held / Unresolved Citations Ledger" section, and each `raw/shabbat-*.review.md` gains a matching "Ledger buckets" section. Held rows are open follow-ups, not errors: they never reach the built catalog or the audit counts.
  - **Backfill from repo artifacts only.** Counts come from the "Needs verification" and "Recorded, not ingested" sections of the six Shabbat review files; provenance comes from this file. Every Shabbat batch since D-048 records its held rows, so the ledger starts at Batch 1. Berakhot used confidence-tier review files with no held category and is not backfilled.
  - **Baseline (Batches 1–6b):** **184 held** = 19 unreadable / corrupted print + 153 source / edition / chapter mismatch + 12 likely slip / re-check. **163 recorded only**, kept as a separate non-error counter (Yalkut and Mishnah-only refs, עמ"ש cross-references, "ועי'" pointers, cross-Shas lists, uncorroborated Tosefta, rows cited through a Rishon).
  - **Bucket rules:**
    - An unreadable work, chapter or siman in the citation → unreadable.
    - A new Tosefta target → mismatch, since it cannot become a live entry (D-052).
    - A row whose reason names a likely slip, a passage found at another place, or a text still to fetch → re-check, marked **ready** (text now cached), **queued** (needs a Mac fetch) or **manual** (needs the scan or an uncached edition).
    - Everything else → mismatch: the cited text is local and checked, but the passage is not there or is not clean.
  - **Placements set by these rules:**
    - 53b "כמה גרוע" (Batch 5, not 6) → mismatch: the scan prints פ' צ', and neither Bereshit Rabbah 90 nor 30 has the story.
    - 59a "יכול כפה סאה" → re-check, ready: Sifra, Metzora Parashat Zavim, Chapter 7 is now cached, for Batch 7.
    - 12b "ששכינה למעלה מראשותיו" → mismatch (edition): probably Tanchuma Buber, which is not available to fetch.
  - **Upkeep:** the ledger and the review sections are rebuilt together from the review files whenever a review file changes.
- **Tests:** no data change. `npm run audit:quality` is unchanged (0 issues); **353/353** pass; typecheck clean.
- **Reason:** It tracks manual follow-ups in one place without counting them as catalog errors.

#### D-061: Yefeh Einayim on Shabbat — Batch 7 (68b–80a) and the 59a re-check

- **Date:** 2026-12-22
- **Extends:** D-048 – D-060.
- **Decision:**
  - **Source.** 96 citation rows transcribed from the scans of pages יד and טו (`raw/shabbat-68b-80a.yefeh-einayim.json`), verified against local text only (`raw/shabbat-68b-80a.review.md`, `raw/shabbat-68b-80a.approved.json`).
  - **Result:** **24 net-new** parallels and **27 corroborations** of existing parallels (`alsoAttestedBy` on both sides), **25 held**, **12 recorded only** (6 Yalkut, 5 cross-Shas phrase lists, JT Shekalim 5:1:4's count list).
    - Net-new include JT Berakhot 9:2:5 ↔ Bavli 77b:6, whose reverse lives in curated Yerushalmi Berakhot (`raw/mh-cache/Shabbat-77b.json`), and the 77b "כל מה שברא" Midrash cluster (Bereshit Rabbah 10:7, Vayikra Rabbah 22:2, Shemot Rabbah 10:1, Bamidbar Rabbah 18:22, Tanchuma Chukat 1:1, Midrash Tehillim 18:10).
    - Three corroborations rest on D-050 (existing link to the exact cited section, text not local): 69a:1 → Sifrei Bamidbar 112, 73b:3 → JT Sanhedrin 7:5, 75b:6 → JT Shabbat 12:1.
  - **Audit baseline kept.** Two pairs the quality audit flagged as low overlap are held, not ingested: 75b:2 ↔ JT 7:2:53 and 77b:6 ↔ Kohelet Rabbah 5:8:2 (as 52b:3, D-056). The audit stays at its 10 low-overlap / 4 misalignment baseline.
  - **59a re-check.** With Sifra, Metzora Parashat Zavim, Section 1 and Chapters 1–3 fetched, Bavli 59a:3 "יכול כפה סאה" = Parashat Zavim, Chapter 2:5; promoted as a Batch 6 entry (Chapter 7 is on the niddah).
  - **Print corrections.** The 68a Kedoshim corroboration note follows the scan ("בת"כ. קדושים פ"א", not פ"ד); 74b reads "התולש את הכנף" (the candidate list had "הכרוב"). Two 68a-tail rows printed atop page יד (Peah 1:4:1 on 68a:5, Maasrot 1:1:1 on 68a:7) are placed by the mishnah each quotes and flagged for spot-check; the Batch 6 "ולבר קפרא" row stays held.
  - **Fetch.** `scripts/fetch-shabbat-ye-texts.ts` adds 12 requests for Batch 7b: JT Sanhedrin 7, Horayot 3, Terumot 7, Ketubot 3; Bava Metzia 105b; Sifra, Bechukotai, Chapter 12; Sifra, Vayikra Dibbura DeChovah, Chapter 1; Mekhilta DeRabbi Yishmael, Tractate Bachodesh 7 and Tractate Shabbata 1; Midrash Lekach Tov, Exodus 31; Sifrei Devarim 170; Tractate Soferim 1.
  - **Ledger (D-060).** 208 held = 21 unreadable + 161 mismatch + 26 re-check; 175 recorded only. Batch 7: 2 unreadable, 8 mismatch, 15 re-check (14 queued on the fetch).
  - **Progress.** `raw/yefeh-einayim/progress.json`: Shabbat `2a-80a`, batch `68b-80a`; still 1/48 complete.
- **Totals:**
    - Shabbat Yefeh Einayim **208** over `2a–80a`.
    - Yefeh Einayim **404**; **53,880** parallels; **8,444** data files.
    - `/updates` shows Shabbat as "208 · in progress · 2a–80a" / "בתהליך · ב׳ ע״א–פ׳ ע״א". 0 requests from `/`; no Latin characters in `MESSAGES.he`.
- **Tests:**
  - `tests/liveYefehEinayim.test.ts`: Batch 6 has 8 entries; Batch 7 has 24 entries + 27 corroborations; the Shabbat count is 32 + 40 + 52 + 26 + 17 + 8 + 33.
  - `tests/phase2.test.ts`: curated Yefeh Einayim direct-talmud 56 + 4 + 9; curated total 190 + 163 + 34. `tests/dataLayer.test.ts`: 8,444 files. `tests/ui.test.tsx`: the `/updates` cell shows 208.
  - **355/355** pass; typecheck, audit and build are clean.
- **Reason:** It extends Shabbat coverage at the same verification standard, closes the 59a row once its source was local, and holds pairs the audit cannot confirm rather than lowering the baseline.

#### D-062: Yefeh Einayim on Shabbat — Batch 7b (68b–80a)

- **Date:** 2026-12-22
- **Extends:** D-048 – D-061.
- **Decision:**
  - **Fetch.** The 12-request Batch 7b fetch (D-061) landed with 0 errors. Of the 15 rows waiting on it:
    - **6 net-new:** 69a:2 ↔ JT Terumot 7:1:3 and ↔ JT Ketubot 3:1:7 (error about the offering); 70a:6 ↔ Sifra, Vayikra Dibbura DeChovah, Chapter 1:6 (R. Yose, "פעמים שחייבים אחת על כולן"); 71a:2 ↔ JT Horayot 3:2:11 (three olives of fat); 72b:4 ↔ JT Sanhedrin 7:9:3 ("זיבח וקיטר וניסך בהעלם אחד"); 79b:3-4 ↔ Tractate Soferim 1:4 (קלף במקום בשר … שינה).
    - **3 corroborations** (`alsoAttestedBy` on both sides): 69a:1 → Sifra, Dibbura DeChovah 1:1; 71b:2 → JT Horayot 3:2:5 (positions reversed, as Yefeh Einayim notes); 75a:3 → Sifrei Devarim 170:3.
    - **1 recorded only:** 79a ↔ Bava Metzia 105b:9 shares only Abaye's measure "רבעא דרבעא דפומבדיתא" (D-049).
    - **5 still held:** 68a (Sifra Bechukotai 12 has no "אוכל ונשמר" rule); 70a ×3 (Mekhilta Bachodesh 7, Mekhilta Shabbata 1 and Lekach Tov read מחלליה for night labor, not separate liability); 70a (no R. Yonatan derivation in JT Sanhedrin 7).
  - **73b:3 correction.** D-061 credited 73b:3 through the existing link to JT Sanhedrin 7:5:8 under D-050 (text not local). With the text local, 7:5:8 is about חפר חרץ נעץ; the זומר passage is 7:5:9. The credit is removed from 7:5:8 and 73b:3 ↔ JT Sanhedrin 7:5:9 is added as a new pair.
  - **Ledger (D-060).** 198 held = 21 unreadable + 166 mismatch + 11 re-check; 176 recorded only. Batch 7 / 7b: 31 net-new, 29 corroborations, 15 held (2 unreadable, 13 mismatch), 13 recorded only.
- **Totals:**
    - Shabbat Yefeh Einayim **215** over `2a–80a`.
    - Yefeh Einayim **416**; **53,892** parallels; **8,444** data files.
    - `/updates` shows Shabbat as "215 · in progress · 2a–80a" / "בתהליך · ב׳ ע״א–פ׳ ע״א". 0 requests from `/`; no Latin characters in `MESSAGES.he`.
- **Tests:**
  - `tests/liveYefehEinayim.test.ts`: Batch 7 has 31 entries + 29 corroborations; the Shabbat count is 32 + 40 + 52 + 26 + 17 + 8 + 40.
  - `tests/ui.test.tsx`: the `/updates` cell shows 215.
  - `npm run audit:quality`: 0 structural, symmetry, collision, category-overlap and hygiene issues; Yefeh Einayim low-overlap / misalignment lists unchanged at 10 / 4.
  - **355/355** pass; typecheck and build are clean.
- **Reason:** It closes the rows the Batch 7 fetch was waiting on, and replaces a D-050 credit with the exact segment once its text could be checked.

#### D-063: Yefeh Einayim on Shabbat — Batch 8 (80b–98b)

- **Date:** 2026-12-22
- **Extends:** D-048 – D-062.
- **Decision:**
  - **Source.** 216 citation rows transcribed from pages טז, יז and יח (`raw/shabbat-80b-98b.yefeh-einayim.json`), including the 80a row that continues the Batch 7 list at the top of page טז; verified against local text only (`raw/shabbat-80b-98b.review.md`, `raw/shabbat-80b-98b.approved.json`).
  - **Result:** **42 net-new** parallels and **29 corroborations** (`alsoAttestedBy` on both sides), **71 held**, **62 recorded only** (40 Yalkut, 7 phrase lists, 1 Mishnah, 13 "עי'" pointers (D-055), 1 lexical note).
    - Net-new include the 88a Sinai cluster (Tanchuma Noach 3:4, Midrash Tehillim 1:18, 103:13, 104:1 and 106:6, Shir HaShirim Rabbah 8:5:1, Eikhah Rabbah 2:17, Shemot Rabbah 45:2, Pesikta Rabbati 10:1 and 33:1, Tanchuma Bereshit 1:8), JT Avodah Zarah 3:6 on 82b–83b, JT 8:4:4 on 80b (positions reversed), JT Taanit 4:5:2 on 89a, and Sifrei Bamidbar 105:1 on 96b–97a.
    - Five corroborations rest on D-050 (86a:4 → Sifra Zavim 6:5; 88a:6 → Pesikta Rabbati 21:1; 89b:5 → JT Sanhedrin 11:5:2; 90b:1 → JT Shabbat 9:7:1; 91b:10 → JT Kiddushin 1:5:12); their texts are in the Batch 8b fetch so each can be re-checked (D-062).
  - **Print checks.** The product owner's readings of pages טז–יח are folded into the seed's raw notes before commit: 81b "בירושלמי פ"ו" (JT Shabbat 6 has no such passage; held); 87a "תנחומא תשא ל'", "עי' ת"כ מצורע ספ"א" (Sifra, Metzora, Chapter 1) and "שמ"ר פי"ט"; 88a "תנחומא תשא סי' י"ג" (not תצוה); 88b "שוח"ט סי' נ"ב" (Midrash Tehillim 52 is local and has no such passage; held), "שוח"ט סי' ס"ח", "ספרי האזינו" with no siman and "מכילת' יתרו פ"ט"; 91b "ירושלמי קדושין פ"א ה"ה"; 97b "במד"ר פי"ח ע"ש ר' כהנא"; Yalkut 82a ש"ג, 84b שס"ו, 86a תתקמ"ט and 88b תתמ"ח. Rows whose page heading differs (92a; the 86a Yalkut row) stay on the Bavli line their text fixes (92a:4, 7, 8; the 86a mishnah).
  - **Audit baseline kept (D-061).** No new pair is flagged as low overlap or misaligned; the Yefeh Einayim lists stay at 10 / 4.
  - **Fetch.** `scripts/fetch-shabbat-ye-texts.ts` adds 40 requests for Batch 8b: JT Shabbat 9, Sanhedrin 5 and 11, Sheviit 10, Kiddushin 1; Yevamot 33a and 33b; and 29 Midrash sections (Midrash Tehillim 68, 137, 146; Sifrei Bamidbar 103, 113, 133, 145; Sifrei Devarim 356; Sifra, Metzora Parashat Zavim, Chapter 6; Sifra, Metzora, Chapter 1; Sifra, Shemini, Mekhilta DeMiluim II 1; Mekhilta Bachodesh 1, 3 and 9; Mekhilta Vayassa 1; Shemot Rabbah 2, 46, 51; Bamidbar Rabbah 6; Tanchuma Tzav, Shemini, Ki Tisa, Bamidbar; Avot DeRabbi Natan 2, 4, 9; Pirkei DeRabbi Eliezer 45, 47; Pesikta Rabbati 21; Seder Olam Rabbah 5; Derekh Eretz Rabbah 2).
  - **Ledger (D-060).** 269 held = 22 unreadable + 194 mismatch + 53 re-check; 238 recorded only. Batch 8: 1 unreadable, 28 mismatch, 42 re-check.
  - **Progress.** `raw/yefeh-einayim/progress.json`: Shabbat `2a-98b`, batch `80b-98b`; still 1/48 complete.
- **Totals:**
    - Shabbat Yefeh Einayim **265** over `2a–98b`.
    - Yefeh Einayim **475**; **53,951** parallels; **8,444** data files.
    - `/updates` shows Shabbat as "265 · in progress · 2a–98b" / "בתהליך · ב׳ ע״א–צ״ח ע״ב". 0 requests from `/`; no Latin characters in `MESSAGES.he`.
- **Tests:**
  - `tests/liveYefehEinayim.test.ts`: Batch 8 has 42 entries + 29 corroborations; the Shabbat count is 32 + 40 + 52 + 26 + 17 + 8 + 40 + 50.
  - `tests/ui.test.tsx`: the `/updates` cell shows 265 over 2a–98b.
  - `npm run audit:quality`: 0 structural, symmetry, collision, category-overlap and hygiene issues.
  - **357/357** pass; typecheck and build are clean.
- **Reason:** It extends Shabbat coverage to 98b at the same verification standard, and records the product owner's print checks in the seed so every held row and fetch title follows the print.

#### D-064: Yefeh Einayim on Shabbat — Batch 8b (resolution pass)

- **Date:** 2026-12-22
- **Extends:** D-048 – D-063.
- **Decision:**
  - **Result.** Against the Batch 8 fetch, verified against local text only (`raw/shabbat-80b-98b.review.md`, "Batch 8b"): **16 net-new** parallels (from 17 rows) and **5 corroborations**; Batch 8 now totals **58 net-new + 33 corroborations**, **50 held**, **62 recorded only**.
    - Net-new: Mekhilta Bachodesh 3:19 (86a:4), 1:10 (86b:5) and 9:9 (88b:6); Shemot Rabbah 46:3 (87a:2); Avot DeRabbi Natan 2:3 (87a:2–4, two rows folded); Sifrei Bamidbar 103:1 and Tanchuma Tzav 13:1 (87a:4); Tanchuma Ki Tisa 30:2 (87a:5); Seder Olam Rabbah 5:1 (87b:1, "כאשר צוך — במרה"); Sifrei Devarim 356:12 (88a:7); Tanchuma Bamidbar 7:1 (89a:7); JT Shabbat 9:7:5 (90b:1); Avot DeRabbi Natan 4:3 (95a:1); JT Sanhedrin 5:1:9 (96b:15); Sifrei Bamidbar 113:1 (96b:19); Bamidbar Rabbah 6:4 (98b:1).
    - Corroborations: 80b:5 → Sifrei Bamidbar 145:1 (fixes the unreadable "ספרי פנחס" siman); 83b:7 → JT 9:2:2; 87b:6 → Sifra, Mekhilta DeMiluim II 1; 90a:1 → JT 9:5:2; 95a:4 → JT Shevi'it 10:3:8. The 90a:1 credit also reaches 89b:1–9 → JT 9:5:2, because the two entries share one reverse on the Yerushalmi side and the build symmetrizes credits across it (D-041).
  - **D-050 credits re-checked (D-062).** Confirmed against local text: 86a:4 → Sifra Zavim 6:5; 89b:5 → JT Sanhedrin 11:5:2; 90b:1 → JT Shabbat 9:7:1; 91b:10 → JT Kiddushin 1:5:12. **Withdrawn:** 88a:6 → Pesikta Rabbati 21:1. The local text has the nations refusing the Torah and Israel's "נעשה ונשמע", but not the condition made at creation ("שהתנה"). The row is held again.
  - **Held with text-based reasons.** Some citations follow another edition's numbering and are not forced (D-053): Tanchuma Ki Tisa 13 is on Bezalel, and Mekhilta Vayassa 1 has none of the 87b dates. Others have no such passage: Pirkei DeRabbi Eliezer 45 and 47, Shemot Rabbah 2 and 51, Midrash Tehillim 68 and 137, Sifrei Bamidbar 133, Yevamot 33a–b. Two are a different teaching: ARN 9:2 has Moses leaving his wife, not 92a:7's spreading of the tent, and Midrash Tehillim 146:3 draws the opposite inference. The placement of Mekhilta Bachodesh 3 (87b vs 87a:9) needs a manual look.
  - **Print checks.** Both 88b Yalkut sub-entries ("אמר רבי חננאל בר פפא" and "שמיצר ומימר לי דודי") print ילקוט משלי תתקמ"ח; the second row's raw note is corrected from ילקוט תהלים תתמ"ח, and both stay recorded only. The 86a and 92a placements are confirmed against the scan headings and the Bavli text.
  - **Fetch titles.** Sefaria rejected two titles: `Midrash Tanchuma, Shemini` (HTTP 400) is now `Midrash Tanchuma, Shmini`, and `Derekh Eretz Rabbah 2` (HTTP 404) is now `Tractate Derekh Eretz Rabbah 2`. The product owner confirmed both as exact Sefaria titles. `Sifra, Metzora, Section 2` (Parashah 2, where Sefaria places "וישב מחוץ לאהלו … אין אהלו אלא אשתו") is added for 87a "לאהליכם". These three rows are the only queued rows in Batch 8.
  - **Audit baseline kept (D-061).** No new pair is flagged; the Yefeh Einayim lists stay at 10 low overlap / 4 misaligned.
  - **Ledger (D-060).** 248 held = 21 unreadable + 213 mismatch + 14 re-check; 238 recorded only. Batch 8 + 8b: 0 unreadable, 47 mismatch, 3 re-check.
- **Totals:**
    - Shabbat Yefeh Einayim **282** over `2a–98b`.
    - Yefeh Einayim **493**; **53,969** parallels; **8,445** data files (adds `live-shabbat-bavli-98b.json`).
    - `/updates` shows Shabbat as "282 · in progress · 2a–98b" / "בתהליך · ב׳ ע״א–צ״ח ע״ב". 0 external or data requests from `/` (EN and HE); no Latin characters in `MESSAGES.he`.
- **Tests:**
  - `tests/liveYefehEinayim.test.ts`: Batch 8 has 58 entries + 33 corroborations; the Shabbat count is 32 + 40 + 52 + 26 + 17 + 8 + 40 + 67.
  - `tests/ui.test.tsx`: the `/updates` cell shows 282 over 2a–98b. `tests/dataLayer.test.ts`: 8,445 files.
  - **357/357** pass; typecheck and build are clean.
- **Reason:** It resolves every Batch 8 row that the fetch made checkable, holds D-050 credits to the local text as D-062 requires, and leaves exact titles in the fetch for the three rows still waiting.

#### D-065: Yefeh Einayim on Shabbat — Batch 9 (99a–121b) and the Batch 8 carryovers

- **Date:** 2026-12-22
- **Extends:** D-048 – D-064.
- **Decision:**
  - **Batch 8 carryovers.**
    - 87b "ששי ששי בחדש" → Mekhilta, Bachodesh 3:7 ("זה יום ששי שבו נתנה תורה"), placed on Bavli 87a:9, where the "ששי" baraita stands: a new parallel. Batch 8 now has 59 net-new and 33 corroborations.
    - 87a "לאהליכם", 88a "מאי דכתיב משמים" and 88b "הנעלבים" stay queued. Their corrected titles (Sifra, Metzora, Section 2; Midrash Tanchuma, Shmini; Tractate Derekh Eretz Rabbah 2) are not cached yet (D-057).
  - **Source.** 265 citation rows from pages יט, כ and כא (`raw/shabbat-99a-121b.yefeh-einayim.json`), verified against local text only (`raw/shabbat-99a-121b.review.md`, `.approved.json`). Notes on Rashi and Tosafot, including 115a "ר"ג פליג" on Rashi, are commentary anchors.
  - **Result:** **58 net-new** parallels and **57 corroborations** (`alsoAttestedBy` on both sides), **76 held**, **63 recorded only** (37 Yalkut, 3 Mishnah, 4 lists, and "עי'" pointers or background notes).
    - Net-new include:
      - JT Megillah 1:12:3 and Shemot Rabbah 35:6 on 99a:1; JT 11:4:2 on 100b:2; Bavli Eruvin 87b:17 on 100b:9; JT 11:5:4 on 101a:1; JT Bava Kamma 3:4:5 on 102a:11.
      - Sifra, Dibbura DeChovah 1:6 on 103b:3-4; JT Pesachim 6:1:12 on 103b:7.
      - JT Megillah 1:9:4 and Bamidbar Rabbah 18:21 on 104a; JT 12:4:4 and JT Gittin 2:3:2 on 104b:2.
      - The 105a נוטריקון cluster: Bereshit Rabbah 46:7, Pesikta Rabbati 21:1, Midrash Tehillim 3:3.
      - JT 14:1:2 on 106b:8; the 107a שמנה שרצים cluster; JT 14:1:5 on 108a:2; Bereshit Rabbah 46:5 and Vayikra Rabbah 25:6 on 108a:7; Tractate Soferim 1:1 on 108a:11.
      - JT Berakhot 6:8:3 on 110a:6 and JT Berakhot 4:1:20 on 113b:4. Their curated reverses use `raw/mh-cache/Shabbat-110a.*` and `Shabbat-113b.en.json`.
      - The 113b Shinar cluster; JT Moed Katan 3:7:5 and the burial-clothes cluster on 114a (Bereshit Rabbah 96:5, Tanchuma Vayechi 3:7, JT Ketubot 12:3:4); JT Pesachim 1:5:4 on 114b:2.
      - JT Taanit 4:5:8 on 116a:3; JT Sotah 1:4:3 on 116a:9; Vayikra Rabbah 15:4 on 116b:5; JT Chagigah 2:1:10 on 116b:6.
      - Shemot Rabbah 25:12, Bereshit Rabbah 62:1 and 85:5, JT Avodah Zarah 3:1:5 and JT Sanhedrin 10:5:3 on 118b.
      - Bereshit Rabbah 11:4 and Pesikta Rabbati 23:1 over 119a:5-8.
    - Two corroborations rest on D-050 and are in the Batch 9b fetch so they can be re-checked (D-062): 106b:2 → JT Shabbat 13:5:2 and 121a:4 → JT Nedarim 4:9:2.
  - **Print checks (product owner, pages יט–כא).**
    - 106a: רות רבה פ"ג (the passage is Sefaria 2:8, D-054) and ב"ר פ' ק' וס"ג (Bereshit Rabbah 63 added to the fetch).
    - 114a: ב"ר פל"ו, a slip for פצ"ו (credited at 96:5). בשהש"ר פ"ו: neither Shir HaShirim Rabbah 6 nor 1:6 has the passage, so the row is held.
    - 116a: ספרי בהעלותך ע"ה (75 and 85 both fetched) and ספרי נשא (Sifrei Bamidbar 16 added).
    - 121a: ביומא דף פ"ח (Yoma 88a, cached; credited through the existing 121a:2 link).
    - 115a: מכילתא יתרו פט"ו (Sefaria chapter unknown; held).
    - 109b: רפ"ו (for chapter 7).
    - 105b: ב"ק פ"ג ה"ו וביומא פכ"ד.
    - Yalkut: 107b רל"ב; 113b שמואל לח.
    - 113b "שלא יהא דבורך": "כדמר בויק"ר וכ"ה בתנחומא בראשית סי' ב'". The row read as תנחומא בהר is dropped.
    - 100a: ובערובין פ"י ה"ו … ושם ה"ט.
  - **Audit baseline kept (D-061).** No new pair is flagged; the Yefeh Einayim lists stay at 10 / 4.
  - **Fetch (Batch 9b, with the Batch 8 carryovers).** `scripts/fetch-shabbat-ye-texts.ts` adds:
    - JT Shabbat 12, 13, 15 and 16; Avodah Zarah 2; Nedarim 4; Bava Batra 8.
    - Menachot 37a and 37b; Zevachim 113a and 113b.
    - 26 Midrash sections: Bereshit Rabbah 1, 63, 64; Tanchuma Korach, Lech Lecha, Bereshit, Vayera; Sifra, Bechukotai, Chapter 13; Dibbura DeNedavah, Chapter 14; Emor, Chapter 7; Tractate Semachot 9; Tractate Soferim 5 and 15; Avot DeRabbi Natan 3 and 34; Pirkei DeRabbi Eliezer 29; Eikhah Rabbah, Petichta 23; Ruth Rabbah 5; Sifrei Bamidbar 16, 75, 84, 85; Vayikra Rabbah 3 and 11; Mekhilta, Vayassa 5; Midrash Tehillim 33.
  - **Ledger (D-060).** 323 held = 27 unreadable + 231 mismatch + 65 re-check; 301 recorded only. Batch 9: 6 unreadable, 19 mismatch, 51 re-check.
  - **Progress.** `raw/yefeh-einayim/progress.json`: Shabbat `2a-121b`, batch `99a-121b`; still 1/48 complete.
- **Totals:**
    - Shabbat Yefeh Einayim **347** over `2a–121b`.
    - Yefeh Einayim **581**; **54,057** parallels; **8,447** data files.
    - `/updates` shows Shabbat as "347 · in progress · 2a–121b" / "בתהליך · ב׳ ע״א–קכ״א ע״ב". 0 external or data requests from `/` (EN and HE); no Latin characters in `MESSAGES.he`.
- **Tests:**
  - `tests/liveYefehEinayim.test.ts`: Batch 8 has 59 entries + 33 corroborations; Batch 9 has 58 + 57. The Shabbat count is 32 + 40 + 52 + 26 + 17 + 8 + 40 + 68 + 64.
  - `tests/phase2.test.ts`: two more curated Yerushalmi Berakhot reverses.
  - `tests/ui.test.tsx`: 347 over 2a–121b.
  - `tests/dataLayer.test.ts`: 8,447 files.
  - **359/359** pass; typecheck and build are clean; `npm run audit:quality` reports 0 structural, symmetry, collision or category-overlap issues.
- **Reason:** It extends Shabbat coverage to 121b at the same verification standard, folds the product owner's print checks into the seed and the fetch, and keeps the Batch 8 rows queued until their texts are cached.

#### D-066: Yefeh Einayim on Shabbat — Batch 8c and Batch 9b resolution pass

- **Date:** 2026-12-22
- **Extends:** D-048 – D-065.
- **Decision:**
  - **Fetch.** The Batch 9b Mac fetch finished with 252 cached, 44 downloaded and 0 errors. Every queued Batch 8 and Batch 9 row was checked again against the local text.
  - **Batch 8c.** The three rows held for corrected titles (D-057) are **3 net-new** parallels:
    - 87a:4 "לאהליכם" → Sifra, Metzora, Section 2:11 (marked "עי'", but the same derashah, D-055).
    - 88a:6 "מאי דכתיב משמים" → Midrash Tanchuma, Shmini 6:1.
    - 88b:2 "הנעלבים" → Tractate Derekh Eretz Rabbah 2:13.
    - Batch 8 now has 62 net-new and 33 corroborations, and no row waiting on a fetch.
  - **Batch 9b.** **41 net-new** parallels and **6 new corroborations**. Batch 9 now has 99 net-new and 63 corroborations.
    - Net-new Talmud targets: Menachot 37a:5 (103a:9); JT Shabbat 12:3:5 (103b:3), 12:5:2 (104b:7), and six chapter 16 rows (115b:2, 116a:8, 116b:3, 117a:6, 117b:4, 120a:2); JT Avodah Zarah 2:2:4 (107a:3).
    - Net-new Midrash targets include Bereshit Rabbah 1:11 and Tanchuma Korach 12:1 (104a:1), Tractate Semachot 9:1-2 (105b:4), Sifra Emor 7:11 (110b:6), the Tanchuma Bereshit 2 Sabbath rows (113a–114a), Ruth Rabbah 5 (113b), Tractate Soferim 5 and 15 (115a) and Sifrei Bamidbar 84:1 (115b–116a).
    - Corroborations: 102b:4 → JT 12:1:3; 108b:11 → JT Avodah Zarah 2:2:4; 113b:4 → Zevachim 113b:13-15; 115a:5 → JT 16:1:3; 116a:9 → Sifrei Bamidbar 16:1; 117b:2 → JT 16:3:2.
    - The 114b "מנין ליוה"כ" row joins the existing JT Pesachim 4:4:4 credit: "שם בירושלמי" is Pesachim 4:4, not JT Shabbat 15:3.
  - **Corrected misses.** Four of the 41 were local before this fetch and had been held or marked unreadable by mistake: 103b:13-14 → Sifrei Devarim 36:1, 114a:1 → Shir HaShirim Rabbah 5:16:4, 118b:3 → Midrash Tehillim 92:1, 119a:9 → Vayikra Rabbah 34:16. From now on a cached work is searched by the quoted wording, not only at the printed chapter, before a row is held as "not there".
  - **D-050 credits (D-062).** 106b:2 → JT Shabbat 13:5:2 and 121a:4 → JT Nedarim 4:9:2 are confirmed against local text.
  - **Seed corrections from a second look at the scan.** 113a תנחומא בראשית סי' ב' (twice; first read as ג'). 118b שוח"ט סי' צ"ב (first read as ל"ג). 113b "רות דאלו נעמי" prints "רות שם תנחומא בהר", so the Behar row dropped in D-065 is restored (266 seed rows).
  - **Held on purpose.**
    - 116b:1 → JT Bava Batra 8:1:2: the audit flags the pair as low overlap in both directions (D-061). The product owner confirmed the hold.
    - 112a → JT 16:1:4 (Rabbi's wound) and 113b → JT 15:3:4 (R. Shimon b. Yochai's mother): related stories, not the passage (D-055).
    - 113b → Ruth Rabbah 5:13: Ruth weighs the instruction, but the point of 113b:6 is not stated.
    - 116a "אקפח" → Sifrei Bamidbar 75:1 moves to recorded only: R. Tarfon's oath in another matter (D-049).
  - **Print readings left open.** The second look at the scan differs from some D-065 print checks (105b, 106a, 107b, 113b, 114a, 115a, 121a; listed in `raw/shabbat-99a-121b.review.md`). The D-065 readings stand for now, and Yoma 8a is not fetched.
  - **Fetch (Batch 9c).** `scripts/fetch-shabbat-ye-texts.ts` adds Sifra, Vayikra Dibbura DeNedavah, Section 13 and Chapter 15 (105a "כי ירט", "כרמל"); Midrash Tanchuma, Behar (113b); Sifrei Bamidbar 150 (103b).
  - **Ledger (D-060).** 271 held = 24 unreadable + 233 mismatch + 14 re-check; 302 recorded only. Batch 8: 46 held. Batch 9: 27 held (3 unreadable, 21 mismatch, 3 re-check).
- **Totals:**
    - Shabbat Yefeh Einayim **399** over `2a–121b`.
    - Yefeh Einayim **635**; **54,111** parallels; **8,447** data files.
    - `/updates` shows Shabbat as "399 · in progress · 2a–121b" / "בתהליך · ב׳ ע״א–קכ״א ע״ב". 0 external or data requests from `/` (EN and HE); no Latin characters in `MESSAGES.he`.
- **Tests:**
  - `tests/liveYefehEinayim.test.ts`: Batch 8 has 62 entries + 33 corroborations; Batch 9 has 99 + 63. The Shabbat count is 32 + 40 + 52 + 26 + 17 + 8 + 40 + 71 + 113.
  - `tests/ui.test.tsx`: 399 over 2a–121b.
  - **359/359** pass; typecheck and build are clean; `npm run audit:quality` reports 0 structural, symmetry, collision or category-overlap issues, and the Yefeh Einayim lists stay at 10 / 4.
- **Reason:** It clears the queue that D-065 left for the fetch, confirms the two credits that rested on links alone, and corrects rows that were held because the text was searched only at the printed chapter.

#### D-067: Yefeh Einayim on Shabbat — Batch 9c resolution pass and the open print readings

- **Date:** 2026-12-22
- **Extends:** D-048 – D-066.
- **Decision:**
  - **Fetch.** The Batch 9c Mac fetch finished with 296 cached, 4 downloaded and 0 errors. Each queued row was searched by its wording (D-066).
  - **Result:** **4 net-new** parallels and **1 corroboration**. Batch 9 now has 103 net-new and 64 corroborations.
    - 105a:4 "כי ירט" and "כרמל" → Sifra, Vayikra Dibbura DeNedavah, Section 13:8-9 (printed פי"ד; numbering note, D-054).
    - 113b:6 "רות דאלו נעמי" → Midrash Tanchuma, Behar 3:1, which confirms the Behar row restored in D-066.
    - 106a:1 → Bereshit Rabbah 100:7 ("חבורה ומשפחה כך הן דומים לכפת אבנים"): the same teaching in other words. Approved by the product owner.
    - 118b:4 → Shir HaShirim Rabbah 5:2:2: R. Levi on repentance for one day, the variant Yefeh Einayim itself describes ("כשישראל עושין תשובה יום א'"). The D-066 hold is reversed. Approved by the product owner.
    - 103b:15 → Sifrei Bamidbar 150:1: credited on the existing pair (printed ספרי פנחס with no siman).
  - **Print readings settled on the scan** (these replace the D-065 readings):
    - 105b: "ב"ק פ"ג ה"ו וכיוצא בכ"ד" (no Yoma reference).
    - 106a: רות רבה פ"ב (Sefaria 2:8, so the slip note goes) and "ב"ר פ' ק' וש"נ" (one reference, so the Bereshit Rabbah 63 row is removed; 265 seed rows).
    - 107b: ילקוט ירמי' רצ"ב. 113b: ילקוט שמואל צ"ח.
    - 114a: ב"ר פצ"ו (the slip note goes), "ואת שבתותי קדשו" and ילקוט צו תפ"ד.
    - 115a: מכילתא יתרו פט"ז (Sefaria chapter still unknown; held).
    - In this typeface צ is a short letter that is easily read as ל.
  - **121a left as it is.** The scan prints "ביומא דף ח' מייתי מקרא אחרינא"; the credit stays on Yoma 88a until Yoma 8a is fetched and checked.
  - **A partly cached chapter is not "local".** Three rows were held as "not there" although only part of the cited chapter was cached: 69a (JT Bava Kamma 7), 105a "אב נתתיך" (JT Bikkurim 1) and 105b (JT Bava Kamma 3). They move from mismatch to queued. From now on the cited chapter must be fully cached before a row is held as "not there".
  - **Still held.** 116b:1 → JT Bava Batra 8:1:2 (low overlap, D-061).
  - **Fetch (Batch 9d).** `scripts/fetch-shabbat-ye-texts.ts` adds JT Bava Kamma 3 and 7, JT Bikkurim 1, Yoma 8a, and Sifra, Vayikra Dibbura DeNedavah, Chapter 9 (108a "בכנפי' להכשיר").
  - **Ledger (D-060).** 264 held = 23 unreadable + 227 mismatch + 14 re-check; 302 recorded only. Batch 7: 15 held (2 / 12 / 1). Batch 9: 20 held (2 / 16 / 2).
- **Totals:**
    - Shabbat Yefeh Einayim **403** over `2a–121b`.
    - Yefeh Einayim **639**; **54,115** parallels; **8,447** data files.
    - `/updates` shows Shabbat as "403 · in progress · 2a–121b" / "בתהליך · ב׳ ע״א–קכ״א ע״ב". 0 external or data requests from `/` (EN and HE); no Latin characters in `MESSAGES.he`.
- **Tests:**
  - `tests/liveYefehEinayim.test.ts`: Batch 9 has 103 entries + 64 corroborations. The Shabbat count is 32 + 40 + 52 + 26 + 17 + 8 + 40 + 71 + 117.
  - `tests/ui.test.tsx`: 403 over 2a–121b.
  - **359/359** pass; typecheck and build are clean; `npm run audit:quality` reports 0 structural, symmetry, collision or category-overlap issues, and the Yefeh Einayim lists stay at 10 / 4.
- **Reason:** It resolves the four fetched texts, settles the print readings that D-066 left open, and stops rows from being closed against chapters that are only partly cached.

#### D-068: Yefeh Einayim on Shabbat — Batch 9d resolution pass and three older carryovers

- **Date:** 2026-12-22
- **Extends:** D-048 – D-067.
- **Decision:**
  - **Fetch.** The Batch 9d Mac fetch completed JT Bava Kamma 3 and 7 and JT Bikkurim 1, and added Yoma 8a and Sifra, Vayikra Dibbura DeNedavah, Chapter 9. No Batch 9 row is waiting on a fetch.
  - **Batch 9d rows.** **6 net-new** parallels:
    - 106a:2 → JT Bava Kamma 3:10:2 (the 105b "וכל המקלקלין" row, placed where the Bavli brings the baraita; printed פ"ג ה"ו).
    - 105a:2 → JT Bikkurim 1:4:5 ("כי אב המון גוים נתתיך … אתה אב לכל הגוים").
    - 108a:3 → Sifra, Vayikra Dibbura DeNedavah, Chapter 9:5 (no chapter printed; the wording fixes it).
    - 69a:2 → JT Bava Kamma 7:2:2 and 7:4:2, the "ב' פעמים" of the print (a second seed row is added in Batch 7: 97 rows).
    - 121a:1 → Yoma 8a:11. The print reads "ביומא דף ח' מייתי מקרא אחרינא"; D-065 had read פ"ח. Yoma 8a:9-11 has the dispute in the words of 121a:1. The Yefeh Einayim credit on the 121a:2 ↔ Yoma 88a:1-2 pair is withdrawn (D-062); the Sefaria link itself stays. Neither Yoma page brings a verse for it in the Gemara, so "מקרא אחרינא" seems to refer to the verse in Rashi. Approved by the product owner.
  - **Older carryovers.**
    - 13a "העוף עולה" → **1 corroboration** on the existing 13a:4 ↔ JT Terumot 1:5:4 pair. The seed reads תרומות פ"ח ה"ה, but JT Terumot 8 (Sefaria has 8:1-4, all local) has no such passage (numbering note, D-054).
    - 16b "משום גדר מי חטאת" stays held: JT Terumot 1:5:2 has the term as the reason for another law. The print of both rows (פ"ח or פ"א) is still to be checked against the scan.
    - 32b "דברי ר"א בר"ש" → Tractate Kallah 4:6 on 32b:3-5: **1 net-new**. "כלה פ"א" is Tractate Kallah, not Kallah Rabbati; the fetch title is corrected to "Tractate Kallah".
  - **Held by the audit gate (D-061).** 116b:1 → JT Bava Batra 8:1:2 (unchanged) and 69a:2 → JT Shabbat 11:6:3. The second was held before because the print was read as ספ"א דשבת; the scan shows ספי"א, the end of chapter 11. The saying is there, but the pair is low overlap in both directions.
  - **Rule.** A citation that fails at the printed chapter is searched by its wording in every local work before it is held, not only in the cited work.
  - **Ledger (D-060).** 258 held = 22 unreadable + 228 mismatch + 8 re-check; 302 recorded only. Batch 2: 48 held; Batch 3: 47; Batch 7: 14; Batch 9: 17.
- **Totals:**
    - Shabbat Yefeh Einayim **410** over `2a–121b`.
    - Yefeh Einayim **651**; **54,127** parallels; **8,447** data files.
    - `/updates` shows Shabbat as "410 · in progress · 2a–121b" / "בתהליך · ב׳ ע״א–קכ״א ע״ב". 0 external or data requests from `/` (EN and HE); no Latin characters in `MESSAGES.he`.
- **Tests:**
  - `tests/liveYefehEinayim.test.ts`: Batch 2 has 31 entries + 37 corroborations, Batch 3 49 + 33, Batch 7 33 + 29, Batch 9 107 + 63. The Shabbat count is 32 + 40 + 53 + 26 + 17 + 8 + 42 + 71 + 121.
  - `tests/ui.test.tsx`: 410 over 2a–121b.
  - **359/359** pass; typecheck and build are clean; `npm run audit:quality` reports 0 structural, symmetry, collision or category-overlap issues, and the Yefeh Einayim lists stay at 10 / 4.
- **Reason:** It closes the Batch 9 queue, checks the 121a credit against the page the print names, and shows that rows from early batches can be recovered by a wording search across all local texts.

#### D-069: Yefeh Einayim on Shabbat — Batch 10 (121b–129b)

- **Date:** 2026-12-22
- **Extends:** D-048 – D-068.
- **Decision:**
  - **Source.** 47 citation rows from four digital page images, 121b (continued from Batch 9) to 129b (`raw/shabbat-121b-129b.yefeh-einayim.json`), verified against local text only (`raw/shabbat-121b-129b.review.md`, `.approved.json`). The 121b Yerushalmi ids start at `yt-03`, after the two Batch 9 rows. Yefeh Einayim's own cross-references, notes on Rishonim and the She'iltot reference on 127b are in the seed's scope notes, not rows.
  - **Result:** **13 net-new** parallels and **25 corroborations** (`alsoAttestedBy` on both sides), **4 held**, **5 recorded only** (3 phrase lists, 1 Yalkut, and JT Terumot 8:3:26 on 129b, the same verse in another story, D-049).
    - Net-new:
      - JT Shabbat 14:1:3 on 121b:8; 17:2:4 on 123b:11; 17:4:2 on 123b:10-11; 17:2:2 on 124a:6; 17:5:2 on 124b:11; 17:6:2 on 125b:4; 18:1:2 on 126b:11; 18:1:9 on 128a:6.
      - Vayikra Rabbah 15:4 on 124b:22; Midrash Tanchuma, Yitro 14:1 on 127a:15.
      - JT Bikkurim 2:3:2 on 127b:17; JT Shevi'it 7:1:10 on 128a:14; Bavli Yevamot 72a:3 on 129b:5.
    - 124b:11 → JT 17:5:2 and 128a:6 → JT 18:1:9 are the loosest pairs: the Yerushalmi treats the same mishnah or question in other words. Both pass the audit gate, Yefeh Einayim cites both, and the product owner approved them.
    - Two corroborations rest on D-050 and are in the Batch 10b fetch so they can be re-checked (D-062): 123b:14 → JT Pesachim 5:9:2 and 127b:17 → JT Challah 1:3:4.
  - **Numbering notes (D-054).** 127a prints תנחומא תשא י"ד; the wording is in Yitro 14:1, found by a search of every local work (D-068). 129b prints יבמות דע"ג; the words are at 72a:3, and "שם דמ"ב" on the next line is Yevamot 12b. 124a prints פסחים פ"ו ה"ג and corrects it to פ"ג ה"ג.
  - **Held.** 125a → Sifra, Shemini, Chapter 10 and 127a → Avot DeRabbi Natan 40 (not cached); 128a "ספרי ראה" (no siman printed); 126b "ר' יוחנן ס"ל כותי'" → JT 4:2 (an inference, not a passage). The D-061 holds on 116b:1 and 69a:2 are unchanged. 13a and 16b are untouched: the page with them is not in this batch.
  - **Fetch (Batch 10b).** `scripts/fetch-shabbat-ye-texts.ts` adds JT Pesachim 5 and JT Challah 1 (both only partly cached); Sifra, Shemini, Chapter 10; Avot DeRabbi Natan 40; Sifrei Devarim 107 (128a, to check the wording).
  - **Ledger (D-060).** 262 held = 23 unreadable + 229 mismatch + 10 re-check; 307 recorded only. Batch 10: 1 unreadable, 1 mismatch, 2 re-check.
  - **Progress.** `raw/yefeh-einayim/progress.json`: Shabbat `2a-129b`, batch `121b-129b`; still 1/48 complete.
- **Totals:**
    - Shabbat Yefeh Einayim **431** over `2a–129b`.
    - Yefeh Einayim **675**; **54,151** parallels; **8,447** data files.
    - `/updates` shows Shabbat as "431 · in progress · 2a–129b" / "בתהליך · ב׳ ע״א–קכ״ט ע״ב". 0 external or data requests from `/` (EN and HE); no Latin characters in `MESSAGES.he`.
- **Tests:**
  - `tests/liveYefehEinayim.test.ts`: a Batch 10 block (13 entries + 25 corroborations; two more tests). The Shabbat count is 32 + 40 + 53 + 26 + 17 + 8 + 42 + 71 + 121 + 21.
  - `tests/ui.test.tsx`: 431 over 2a–129b.
  - **361/361** pass; typecheck and build are clean; `npm run audit:quality` reports 0 structural, symmetry, collision or category-overlap issues, and the Yefeh Einayim lists stay at 10 / 4.
- **Reason:** It extends Shabbat coverage to 129b at the same verification standard.

#### D-070: Yefeh Einayim on Shabbat — Batch 10b resolution pass

- **Date:** 2026-12-22
- **Extends:** D-048 – D-069.
- **Decision:**
  - **Fetch.** The Batch 10b Mac fetch finished with 305 cached, 6 downloaded and 0 errors: JT Pesachim 5 and JT Challah 1 (both now complete), Sifra, Shemini, Chapter 10, Avot DeRabbi Natan 40, Sifrei Devarim 107, and Tractate Kallah under the title corrected in D-068.
  - **D-050 credits confirmed (D-062).** 123b:14 → JT Pesachim 5:9:2 ("קנים ומקלות קודם להתרת הכלים נשנו") and 127b:17 → JT Challah 1:3:4 ("מעשר ראשון שהקדימו בשיבלין פטור מתרומה גדולה").
  - **Held rows resolved: 3 net-new** parallels. Batch 10 now has 16 net-new and 25 corroborations.
    - 125a:8 → Sifra, Shemini, Chapter 10:7 ("את שיש לו נתיצה יש לו טומאה"; the same words open 10:9).
    - 127a:15 → Avot DeRabbi Natan 40:1 (the mishnah of "אלו דברים").
    - 128a:3 → Sifrei Devarim 107:4 (R. Akiva's "דבר שיש עליו צורה"). The print gives ספרי ראה with no siman; the wording fixes it (numbering note).
  - **Still held.** 126b "ר' יוחנן ס"ל כותי'" → JT 4:2 (an inference); 116b:1 and 69a:2 (D-061). 13a and 16b are untouched.
  - **Ledger (D-060).** 259 held = 22 unreadable + 229 mismatch + 8 re-check; 307 recorded only. Batch 10: 1 held (mismatch). No Batch 9 or Batch 10 row is waiting on a fetch.
- **Totals:**
    - Shabbat Yefeh Einayim **434** over `2a–129b`.
    - Yefeh Einayim **678**; **54,154** parallels; **8,447** data files.
    - `/updates` shows Shabbat as "434 · in progress · 2a–129b" / "בתהליך · ב׳ ע״א–קכ״ט ע״ב". 0 external or data requests from `/` (EN and HE); no Latin characters in `MESSAGES.he`.
- **Tests:**
  - `tests/liveYefehEinayim.test.ts`: Batch 10 has 16 entries + 25 corroborations. The Shabbat count is 32 + 40 + 53 + 26 + 17 + 8 + 42 + 71 + 121 + 24.
  - `tests/ui.test.tsx`: 434 over 2a–129b.
  - **361/361** pass; typecheck and build are clean; `npm run audit:quality` reports 0 structural, symmetry, collision or category-overlap issues, and the Yefeh Einayim lists stay at 10 / 4.
- **Reason:** It closes the Batch 10 queue and replaces the last link-only credits of the batch with verified text.

#### D-071: Yefeh Einayim on Shabbat — wording pass over the held rows of Batches 1–8

- **Date:** 2026-12-22
- **Extends:** D-048 – D-070.
- **Decision:**
  - **Method.** The 241 held rows of Batches 1–8 were searched by their wording in every local work (D-068), and the closest segments of each cited chapter were read beside the Bavli line. Several earlier hold reasons were wrong: the passage was in the printed chapter in other words, or further on in a long section.
  - **Rule.** Before a row is held as "not there", read a long section to its end and judge the cited chapter by sense as well as by exact phrase. When the print says פרק for the Sifra, check the פרשה of that number too. A row whose found passage shares only a phrase or a term is recorded only (D-049).
  - **38 net-new** parallels (30 Midrash, 8 Talmud) and **11 corroborations** (51 seed rows).
    - 13b:7 → Tanchuma, Vayikra 8:1; 14a:1 → JT Chagigah 3:2:7; 22a:5 → Pesikta Rabbati 8:1; 22b:2 → Sifra, Emor, Section 13:9; 23b:5 → Berakhot 8b:4; 24a:3 → JT Berakhot 7:4:3.
    - 30b:3 → JT Berakhot 2:8:8; 30b:10 → Sifra, Bechukotai, Chapter 1:4; 30b:11 → Midrash Tehillim 104:8; 31b:3 → Shemot Rabbah 12:1; 31b:9 → Kohelet Rabbah 3:2:2; 32b:2 → Vayikra Rabbah 37:1; 32b:7 → Avot DeRabbi Natan 38:1; 35a:3 → Bamidbar Rabbah 11:7; 35a:6 → Bamidbar Rabbah 19:26.
    - 46b:2 → JT Beitzah 3:4:1-2; 50b:18 → JT Maasrot 5:1:7; 60a:1 → JT Shabbat 6:3:3; 81b:3 → JT Shabbat 7:2:23.
    - 88a:6 → Bereshit Rabbah 66:2, Shir HaShirim Rabbah 1:9:6 and 7:1:1; 88a:7 → Tanchuma, Sh'lach 13:1, Shir HaShirim Rabbah 8:5:1 and 1:4:2, Bamidbar Rabbah 16:24, Pirkei DeRabbi Eliezer 47:1, Pesikta Rabbati 21:1 and Shemot Rabbah 51:8.
    - 88b:3 → Midrash Tehillim 92:2; 88b:4 → Shir HaShirim Rabbah 1:14:1; 89a:7 → Shemot Rabbah 2:4 and 51:8; 92a:7 → Avot DeRabbi Natan 9:2; 95a:1 → Midrash Tehillim 25:10; 96b:19 → Sifrei Bamidbar 133:3; 97a:7 → Shemot Rabbah 9:7; 97b:2 → Bamidbar Rabbah 18:21.
    - Corroborations: 3a:2 → JT Shabbat 11:2:5; 12a:4 → JT Shabbat 6:2:11; 18b:2 → JT Shabbat 3:1:12; 32b:2 → Bamidbar Rabbah 10:2; 32b:6 → Pesikta Rabbati 36:1; 35a:6 → JT Kilayim 9:3:16; 55a:17 → Vayikra Rabbah 37:1; 55b:12 and 56a:3 → JT Sotah 1:4:5; 80a:7 → JT Shabbat 8:3:5; 88a:6 → Pesikta Rabbati 21:1.
  - **D-064 corrected.** The 88a:6 → Pesikta Rabbati 21:1 credit withdrawn there is restored: the section does ask "אם יראה למה שקטה".
  - **Kept by the product owner, each with its note.** 30b:3 → JT Berakhot 2:8:8 (numbering: the print has פ"ט ה"ה, not an obvious slip); 60a:1 → JT Shabbat 6:3:3 (tractate: the print names Eruvin); 30b:10 → Sifra, Bechukotai, Chapter 1:4 (contrast: fruit on the day of planting, against fruit every day).
  - **Recorded only.** Six phrase or shared-term rows: 5a "אכפל תנא", 14a "הא שכיחא", 17a "אקפח", 29b "הדר ביה רבי עקיבא", 44a "לדברי המתיר אסור", 80b "בת צדעא".
  - **Untouched.** 13a, 16b, and the 116b:1 and 69a:2 holds (D-061). No new D-061 hold.
  - **Fetch.** 13 texts are added to `scripts/fetch-shabbat-ye-texts.ts` for the 16 queued rows: JT Pesachim 4 and 7, Maaser Sheni 5, Eruvin 3, Avodah Zarah 1, Gittin 9 and Sukkah 1; Niddah 34a; Sifra, Shemini, Section 6 and Dibbura DeNedavah, Section 10; Vayikra Rabbah 23; Mekhilta, Vayassa 2; Sifrei Devarim 313.
  - **Ledger (D-060).** 202 held = 22 unreadable + 161 mismatch + 19 re-check (16 queued, 3 manual); 313 recorded only.
- **Totals:**
    - Shabbat Yefeh Einayim **474** over `2a–129b`.
    - Yefeh Einayim **724**; **54,200** parallels; **8,449** data files (two more curated snippets, Shabbat 23b:5 and 24a:3).
    - `/updates` shows Shabbat as "474 · in progress · 2a–129b" / "בתהליך · ב׳ ע״א–קכ״ט ע״ב". 0 external or data requests from `/` (EN and HE); no Latin characters in `MESSAGES.he`.
- **Tests:**
  - `tests/liveYefehEinayim.test.ts`: new entry and corroboration counts for Batches 1–6 and 8; the Shabbat count adds 40.
  - `tests/phase2.test.ts`: 3 more curated reverses (JT Berakhot 2:8:8 and 7:4:3, Berakhot 8b:4); `raw/mh-cache/Shabbat-23b.en.json` supplies the English of the last.
  - `tests/dataLayer.test.ts`: 8,449 files. `tests/ui.test.tsx`: 474 over 2a–129b.
  - **361/361** pass; typecheck and build are clean; `npm run audit:quality` reports 0 structural, symmetry, collision or category-overlap issues, and the Yefeh Einayim lists stay at 10 / 4.
- **Reason:** It recovers citations that earlier passes held by mistake and leaves each remaining row with a reason that was checked against the text.

#### D-072: Yefeh Einayim on Shabbat — wording pass over Batches 9–10 and the D-071 fetch

- **Date:** 2026-12-22
- **Extends:** D-048 – D-071.
- **Decision:**
  - **Scope.** The 18 held rows of Batches 9–10 were searched by wording in every local work and read beside the cited chapters (D-071). The D-071 fetch (13 texts) had landed, so the 16 queued rows were resolved in the same pass (D-065).
  - **13 net-new** parallels.
    - Batch 9: 100a:7 → JT Eruvin 10:6:6; 112a:8 → Vayikra Rabbah 15:4, Eikhah Rabbah 4:23 and JT Shabbat 16:1:4; 114a:9 → Bereshit Rabbah 100:2; 119a:2 → Bereshit Rabbah 11:2.
    - Queued rows: 24b:6 → JT Pesachim 7:10:3; 35a:3 → Sifra, Shemini, Section 6:5; 87a:9 and 87b:3 → Mekhilta, Vayassa 2:4; 87b:5 → Mekhilta, Vayassa 2:3; 88b:6 → Sifrei Devarim 313:9; 97a:18 → JT Sukkah 1:10:1-2.
  - **4 corroborations.** 16a:4 → Niddah 34a:10-11; 56b:14 → JT Avodah Zarah 1:2:8; 99b:7 → JT Eruvin 7:2:2; 121b:1 → JT Shabbat 16:8:3.
  - **Kept by the product owner, each with a contrast note.** 112a:8 (three rows; this reverses the D-066 hold): the rule that reed counts as prepared is the same, but there it holds a sponge on a wound and here it mends a sandal strap. 100a:7: R. Meir's hollowed wall is applied to a slope in the Yerushalmi and to a hole in the Bavli. 119a:2: the Midrash finds the Sabbath's blessing in the special cloak; the Bavli has R. Chanina wrap himself to greet it.
  - **Recorded only.** 38b "כופח" and 79a "מצה וחיפה" (the Sifra shares the terms only) and 113b "ובירושלמי" (part of an "עי'" note, D-055).
  - **Still held.** 7b:9 cites the passage credited on 100a:7 and stays held for now. 64b "איידי דתנא זקנה" waits for a scan: JT Gittin 9:11:3 fits 64b:15, not the recorded dibbur. 13a, 16b, 116b:1 and 69a:2 are untouched. No row is waiting on a fetch.
  - **Ledger (D-060).** 182 held = 22 unreadable + 156 mismatch + 4 re-check; 316 recorded only.
- **Totals:**
    - Shabbat Yefeh Einayim **488** over `2a–129b`.
    - Yefeh Einayim **741**; **54,217** parallels; **8,449** data files.
    - `/updates` shows Shabbat as "488 · in progress · 2a–129b" / "בתהליך · ב׳ ע״א–קכ״ט ע״ב". 0 external or data requests from `/` (EN and HE); no Latin characters in `MESSAGES.he`.
- **Tests:**
  - `tests/liveYefehEinayim.test.ts`: new counts for Batches 2, 3, 6, 8 and 9; the Shabbat count adds 14. `tests/ui.test.tsx`: 488 over 2a–129b.
  - **361/361** pass; typecheck and build are clean; `npm run audit:quality` reports 0 structural, symmetry, collision or category-overlap issues, and the Yefeh Einayim lists stay at 10 / 4.
- **Reason:** It finishes the wording pass over every held Shabbat row and empties the fetch queue.

#### D-073: Yefeh Einayim on Shabbat — Batch 11 (129b–142b)

- **Date:** 2026-12-23
- **Extends:** D-048 – D-072.
- **Decision:**
  - **Source.** 136 citation rows from eight digital page images, 129b (continued from Batch 10) to 142b (`raw/shabbat-129b-142b.yefeh-einayim.json`), verified against local text only (`raw/shabbat-129b-142b.review.md`, `.approved.json`). Yefeh Einayim's own cross-references and notes on Rishonim are in the seed's scope notes, not rows. The dibburim of 141b are printed under 141a and are filed under 141b, where Sefaria has the lines. The last image stops inside 142b "מאן תנא דכל היכי", which waits for the next page.
  - **Result:** **44 net-new** parallels and **45 corroborations** (`alsoAttestedBy` on both sides), **31 held**, **12 recorded only**.
    - Midrash (24): Bamidbar Rabbah 15:24 on 130a:13, 4:3 on 135a:4-5 and 135b:13, 16:26 on 141b:19; Pesikta Rabbati 22:1 on 130a:15; Mekhilta, Pischa 6:21 on 133a:10; Bereshit Rabbah 80:9 on 134b:1 and 134b:18, 20:6 on 135a:4; Pirkei DeRabbi Eliezer 29:3 on 134b:1; Vayikra Rabbah 15:4 and Eikhah Rabbah 4:23 on 134b:22; Devarim Rabbah 6:1 on 135a:3; Sifrei Devarim 48:9 on 138b:17; Shemot Rabbah 3:17 and Shir HaShirim Rabbah 1:10:1 on 139a:14; Midrash Tanchuma, Masei 1:1 on 132a:22, Bamidbar 18:1 on 135b:13 and 136a:3, Vayera 6:1 on 137a:5, Lech Lecha 20:4 on 137b:8, Vayishlach 5:1 on 138a:6, Shemot 27:3 and Shmini 3:1 on 139a:14.
    - Talmud (20): JT Shabbat 19:6:3 on 133b:2 and 133b:11-13, 19:3:4-5 on 134b:2, 19:3:2 on 134b:18, 17:6:2 on 141b:19; JT Berakhot 2:3:3 on 130a:15, 1:1:33 on 134a:3-4, 9:3:5 on 137b:6-7; JT Eruvin 6:8:7 on 130b:7-8, 1:1:19 on 130b:9; JT Beitzah 1:3:5 on 132b:15, 1:1:5 on 136a:11; JT Taanit 4:5:8 on 130a:13; JT Terumot 5:2:2 on 130b:5; JT Challah 2:1:5 on 132b:15; JT Pesachim 6:1:11 on 133b:3; JT Yoma 1:1:13 on 133b:9-10; JT Yevamot 11:7:5 on 135b:13; JT Demai 6:2:7 on 139a:3; JT Kilayim 4:6:5 on 139a:18.
    - 13 corroborations rest on D-050 and are in the Batch 11b fetch so they can be re-checked (D-062): 131b:4 Moed Katan 8a; 132a:1 and 132b:4 JT Nedarim 3:9; 132a:22 and 132b:4 Sifra, Tazria, Chapter 1; 133a:11 Sifrei Bamidbar 144; 133b:5 Mekhilta, Shirah 3; 136a:5 Sifra, Shemini, Section 10; 136b:5 Sifra, Bechukotai, Chapter 3; 139a:3 Bamidbar Rabbah 7; 142a:6 JT Demai 7:2; 142a:12 and 142b:1 JT Orlah 2:1.
  - **Kept by the product owner with a note.** 137b:8 → Midrash Tanchuma, Lech Lecha 20:4 reads the same verse of circumcision, without the clause that heaven and earth stand on it. 135a:4 → Bereshit Rabbah 20:6 has the same teaching as the existing link to 14:2.
  - **Numbering notes (D-054, D-070).** 135b prints תנחומא נח (Bamidbar 18:1); 137a prints תנחומא וירא with no siman (6:1) and יבמות פ"ק ה"א (8:1:16); 138a prints תנחומא וישלח סי' ב' (5:1) and ביצה פ"ה ה"י (1:10:5); 139a prints תנחומא שמות כ"ד (27:3); 130a prints תענית and 135b prints יבמות with no chapter (4:5:8, 11:7:5). 137a "קטן נימול לשמנה" prints תנחומא ריש תצוה (Tetzaveh), not תזריע.
  - **Held under the audit gate (D-061).** 135a:4 → JT Yevamot 4:2:5, 137b:1 → Bereshit Rabbah 46:12 and 137b:1 → Devarim Rabbah 6:1 were reported as low overlap; they join 116b:1 and 69a:2.
  - **Held otherwise.** 131b "למצה שנוהגת בנשים": JT Berakhot 3:3 does not mention matzah; the wording is in JT Kiddushin 1:7:17 and JT Pesachim 8:1:6. 141b → Tosefta Eduyot 2:1 is a new Tosefta target (D-052) with the two opinions reversed. 26 rows wait for a fetch. 13a and 16b are untouched.
  - **Fetch (Batch 11b).** `scripts/fetch-shabbat-ye-texts.ts` adds 29 texts: JT Shabbat 19, 20 and 21, Rosh Hashanah 2, Megillah 2, Nedarim 3, Beitzah 1, Kilayim 6, Demai 7 and Orlah 2; Menachot 72b, Eruvin 74a and Moed Katan 8a; and 16 Midrash sections. Sifrei Devarim 76 is a guess for "ספרי ראה", printed with no siman, to be checked against the wording.
  - **Ledger (D-060).** 213 held = 22 unreadable + 161 mismatch + 30 re-check; 328 recorded only. Batch 11: 5 mismatch, 26 re-check.
  - **Progress.** `raw/yefeh-einayim/progress.json`: Shabbat `2a-142b`, batch `129b-142b`; still 1/48 complete.
- **Totals:**
    - Shabbat Yefeh Einayim **537** over `2a–142b`.
    - Yefeh Einayim **805**; **54,281** parallels; **8,452** data files (three more curated snippets, Shabbat 130a:15, 134a:3-4 and 137b:6-7).
    - `/updates` shows Shabbat as "537 · in progress · 2a–142b" / "בתהליך · ב׳ ע״א–קמ״ב ע״ב". 0 external or data requests from `/` (EN and HE); no Latin characters in `MESSAGES.he`.
- **Tests:**
  - `tests/liveYefehEinayim.test.ts`: a Batch 11 block (44 entries + 45 corroborations; two more tests); the Shabbat count adds 49. `tests/phase2.test.ts`: three more curated Yerushalmi Berakhot reverses. `tests/dataLayer.test.ts`: 8,452 files. `tests/ui.test.tsx`: 537 over 2a–142b.
  - **363/363** pass; typecheck and build are clean; `npm run audit:quality` reports 0 structural, symmetry, collision or category-overlap issues, and the Yefeh Einayim lists stay at 10 / 4.
- **Reason:** It extends Shabbat coverage to 142b at the same verification standard.

#### D-074: Yefeh Einayim on Shabbat — Batch 11b (resolving the fetched rows)

- **Date:** 2026-12-23
- **Extends:** D-048 – D-073.
- **Decision:**
  - **Fetch.** All 29 Batch 11b texts landed with no errors. The 26 queued rows were read against them, and the 13 D-050 credits of D-073 were re-checked (D-062).
  - **18 net-new** parallels (from 19 rows).
    - Midrash (9): Sifrei Devarim 76:3 on 130a:13-14; Sifrei Bamidbar 90:1 and Midrash Lekach Tov, Numbers 11:10:1 on 130a:13; Tractate Soferim 3:13 on 133b:5-6; Midrash Tanchuma, Tetzaveh 1:1 on 137a:20; Devarim Rabbah 4:6 on 137b:15; Mekhilta, Pischa 12:31 and Midrash Lekach Tov, Exodus 12:26:1 on 138b:9; Bereshit Rabbah 98:20 on 139a:12-13.
    - Talmud (9): JT Rosh Hashanah 2:3:3 on 130a:2; JT Megillah 2:7:3 on 130a:3; JT Shabbat 19:1:3 on 130b:4 and 130b:7-8, 20:2:3 on 140a:4-5, 20:4:2 on 140b:24-25; Bavli Eruvin 74a:1 on 130b:9; JT Beitzah 1:12:3 on 134a:10; JT Kilayim 6:1:5 on 139a:18.
  - **5 corroborations.** 130b:5 and 131a:4 → JT Shabbat 19:1:2; 137b:14 → JT Shabbat 20:1:2; 139b:14 → JT Shabbat 20:2:2; 140b:20 → JT Shabbat 20:4:2.
  - **"ספרי ראה" with no siman (D-070).** 130a is Sifrei Devarim 76:3: both sayings of 130a:13-14 stand there side by side. The Sifrei gives the first to R. Shimon and the second to Rabban Shimon ben Gamliel; the Bavli gives them to Rabban Shimon ben Gamliel and R. Shimon ben Elazar.
  - **Other numbering notes (D-054, D-070).** 130b prints ערובין ע"א (74a:1); 134a prints ביצה פ"א with no halakha (1:12:3).
  - **D-050 credits.** 12 are confirmed on the exact segment. 136b:5 → Sifra, Bechukotai, Chapter 3:4 is **withdrawn**: the segment is on Leviticus 26, with nothing on "הזכר". The printed פ"ג fits Section 3 (פרשה ג) on Leviticus 27, which Sefaria links to 136b:5 at 3:9; the row is held until that text is read. A D-050 credit therefore stays provisional until its text is local and read.
  - **Kept by the product owner, each with a note.** 133a:11 → Sifrei Bamidbar 144:2 expounds the same words but excludes another Sabbath's offering, not a weekday one. 137b:15 → Devarim Rabbah 4:6 quotes the rule for covering the blood on a festival. 138b:9 → Mekhilta, Pischa 12:31 and Lekach Tov, Exodus 12:26:1 have the same teaching from another verse. 139a:12-13 → Bereshit Rabbah 98:20 has it from R. Levi and gives R. Yitzchak of Magdala another reading.
  - **Recorded only.** 133a "ונותנין עלי' אספלנית" → Midrash Tanchuma, Beshalach 24:1 forbids a bandage on a wound, where the mishnah allows one for a circumcision (D-055).
  - **Still held.** 130a "כלל אר"ע" → Menachot: 72b does not quote the rule, and the printed ע"ב can name folio 72, so 72a is queued. The D-061 holds (116b:1, 69a:2, 135a:4 → JT Yevamot 4:2:5, 137b:1 → Bereshit Rabbah 46:12 and Devarim Rabbah 6:1), 131b "למצה שנוהגת בנשים" and 141b → Tosefta Eduyot 2:1 are unchanged. 13a and 16b are untouched.
  - **Fetch (Batch 11c).** `scripts/fetch-shabbat-ye-texts.ts` adds Menachot 72a and Sifra, Bechukotai, Section 3. In the same batch, 10 older D-050 credits from Batches 2, 3 and 7 whose texts are now cached will be read (listed in `TASKS.md`).
  - **Ledger (D-060).** 189 held = 22 unreadable + 161 mismatch + 6 re-check; 329 recorded only. Batch 11: 5 mismatch, 2 re-check.
- **Totals:**
    - Shabbat Yefeh Einayim **559** over `2a–142b`.
    - Yefeh Einayim **832**; **54,308** parallels; **8,452** data files.
    - `/updates` shows Shabbat as "559 · in progress · 2a–142b" / "בתהליך · ב׳ ע״א–קמ״ב ע״ב". 0 external or data requests from `/` (EN and HE); no Latin characters in `MESSAGES.he`.
- **Tests:**
  - `tests/liveYefehEinayim.test.ts`: Batch 11 has 62 entries + 49 corroborations; the Shabbat count adds 22. `tests/ui.test.tsx`: 559 over 2a–142b.
  - **363/363** pass; typecheck and build are clean; `npm run audit:quality` reports 0 structural, symmetry, collision or category-overlap issues, and the Yefeh Einayim lists stay at 10 / 4.
- **Reason:** It resolves the Batch 11 fetch queue and removes a credit that rested on a wrong link.

#### D-075: Yefeh Einayim on Shabbat — Batch 11c and the older D-050 credits

- **Date:** 2026-12-23
- **Extends:** D-048 – D-074.
- **Decision:**
  - **Fetch.** Menachot 72a and Sifra, Bechukotai, Section 3 landed with no errors; both queued Batch 11 rows are resolved.
  - **1 net-new.** 130a:3 → Menachot 72a:11 quotes R. Akiva's rule and applies it to reaping the omer. Yefeh Einayim prints מנחות ע"ב, which is folio 72; the rule is on its first side.
  - **1 corroboration.** 136b:5 → Sifra, Bechukotai, Section 3:9. The printed פ"ג is פרשה ג (D-071). It replaces the credit to Chapter 3:4 withdrawn in D-074.
  - **Older D-050 credits (D-062).** The 10 whose texts are now cached were read and are all confirmed: 15a:9 → JT Sanhedrin 1:1:9; 19a:9 → Sifrei Devarim 203:4; 24b:7 → Sifrei Bamidbar 144:2; 28b:6 → Bamidbar Rabbah 6:3; 30a:4 → JT Kilayim 9:3:2; 31b:10 → JT Shabbat 2:6:10; 32a:7 → JT Kiddushin 1:9:3; 32b:2 → JT Shabbat 2:6:2; 35b:8 → JT Beitzah 1:12:4; 75b:6 → JT Shabbat 12:1:8. Each now quotes its text.
    - Notes: 24b:7, the Sifrei expounds the same words but excludes another Sabbath's offering, not a weekday one. 31b:10, both tie the three commandments to blood, dough and lamp, but the Yerushalmi speaks of Adam and Eve and the Bavli of what each person was given. 35b:8, the closest line on moving the shofar is 35b:9.
  - **Batch 8 evidence.** 86a:4, 89b:5, 90b:1 and 91b:10, confirmed in D-064, now quote their text instead of saying it is not local. The "Print confirmed" note on 91b:10 stays.
  - **Still provisional.** 9 older credits have no local text: 13b:6, 14b:5, 17b:1, 27b:2, 31a:12, 34a:3, 40a:2, 45a:5 and 69a:1. Their texts join the Batch 12b fetch, so that every D-050 credit is read before Shabbat is marked complete.
  - **Still held.** The D-061 holds (116b:1, 69a:2, 135a:4 → JT Yevamot 4:2:5, 137b:1 → Bereshit Rabbah 46:12 and Devarim Rabbah 6:1), 131b "למצה שנוהגת בנשים" and 141b → Tosefta Eduyot 2:1 are unchanged. 13a and 16b are untouched.
  - **Ledger (D-060).** 187 held = 22 unreadable + 161 mismatch + 4 re-check; 329 recorded only. Batch 11: 5 mismatch.
- **Totals:**
    - Shabbat Yefeh Einayim **560** over `2a–142b`.
    - Yefeh Einayim **834**; **54,310** parallels; **8,452** data files.
    - `/updates` shows Shabbat as "560 · in progress · 2a–142b" / "בתהליך · ב׳ ע״א–קמ״ב ע״ב". 0 external or data requests from `/` (EN and HE); no Latin characters in `MESSAGES.he`.
- **Tests:**
  - `tests/liveYefehEinayim.test.ts`: Batch 11 has 63 entries + 50 corroborations; the Shabbat count adds 1. `tests/ui.test.tsx`: 560 over 2a–142b.
  - **363/363** pass; typecheck and build are clean; `npm run audit:quality` reports 0 structural, symmetry, collision or category-overlap issues, and the Yefeh Einayim lists stay at 10 / 4.
- **Reason:** It empties the Batch 11 fetch queue and puts quoted evidence behind every D-050 credit whose text is local.

#### D-076: Yefeh Einayim on Shabbat — Batch 12 (142b–157b), the last pages

- **Date:** 2026-12-23
- **Extends:** D-048 – D-075.
- **Decision:**
  - **Source.** Two page scans (142b cont. – 157b), ending "סליקא בעז"ה מסכת שבת". The whole tractate is transcribed. 119 seed rows: 47 net-new, 29 corroborations (33 rows), 31 held, 7 recorded only.
  - **47 net-new** parallels.
    - Midrash (29): Sifra, Shemini, Section 9:4 on 144b:9; Pesikta Rabbati 1:1 on 145b:12; Mekhilta, Pischa 3:14 on 148b:15; Vayikra Rabbah 15:9 on 149b:15, 34:16 on 150b:4 and 27:1 on 152a:13; Tanchuma, Bereshit 2:8 on 150a:11, Miketz 4:2 on 151b:5 and 152a:15, Miketz 10:1 on 152a:9 and Chayei Sara 6:3 on 156a:13-14; Ruth Rabbah 3:2 on 151a:11 and 156b:7; Bereshit Rabbah 100:7 on 151b:5, 63:12 on 155b:3 and 44:12 on 156a:13-14; Kohelet Rabbah 3:2:2 on 151b:10, 4:9:1 on 151b:13 and 3:21:1 on 152b:6; Eikhah Rabbah, Petichta 23 on 151b:15 and 152a:8, and 2:15 on 151b:17; Devarim Rabbah 10:4 on 152b:6-7; Sifrei Bamidbar 139:1, Midrash Tehillim 30:3 and Pesikta Rabbati 2:1 on 152b:6; Bamidbar Rabbah 14:10 and 21:20 and Pesikta Rabbati 16:1 on 155b:3.
    - Talmud (18): JT Berakhot 2:6:3 on 146a:3, 3:1:5 on 150b:8 and 5:2:13 on 150b:11; JT Shabbat 3:3:8 on 147a:11, 14:3:5 on 147b:8, 4:1:5 on 151a:11, 3:3:11 on 151b:2 and 2:6:9 on 151b:10; JT Eruvin 8:9:4 on 146b:14; JT Sanhedrin 1:2:29 on 148b:8; JT Avodah Zarah 3:1:4 on 149a:13; JT Kilayim 9:3:2 and JT Ketubot 12:3:2 on 151b:8; JT Gittin 3:7:4 on 151b:13; JT Megillah 1:6:4 on 154a:7; JT Beitzah 3:4:2 on 156b:7 and 3:5:2 on 156b:8-10; JT Nedarim 10:8:4 on 157a:9-10.
  - **29 corroborations**, 24 confirmed on the exact segment. Five rest on D-050 and are provisional: 145b:12 → Seder Olam Rabbah 27:1, 148a:5 → JT Ma'aser Sheni 3:1:2, 151b:11 → Kohelet Rabbah 12:1:1, 152a:7 → Vayikra Rabbah 18:1 and 152a:8 → Kohelet Rabbah 12:4:1.
  - **142b "מאן תנא דכל היכי" is recorded only.** It cites בש"ק פי"ז ה"ו, a comment of Sheyarei Korban on the Yerushalmi, not a parallel. This corrects the scope note of D-073.
  - **144a.** Tosefta Mikvaot 8 and Kelim 8 are printed under "תוס' ד"ה לא לרצון" and are listed with the Tosafot anchors.
  - **Numbering (D-054, D-070).** 146a prints JT Berakhot פ"ב ה"ה and corrects it to ה"ו; 150b prints ברכות פ"ה ה"א (3:1:5); 153b prints פ"א ה"ג (1:4:2); 155b prints פס"ר פט"ו (16:1); 156a prints תנחומא חיי סי' ז' (6:3). 148b, 150a, 151b and 157a have citations with no halakha or siman, fixed by the wording.
  - **Contrast notes.** Direct counterparts that disagree, or that use the same words for something else, are kept with a note in the approved and review files. The loosest four are 148b:8 → JT Sanhedrin 1:2:29 (the same mishnah, quoted for another question), 147b:8 → JT Shabbat 14:3:5 (the same condition, about oil used with a charm), and 151b:15 and 152a:8 → Eikhah Rabbah, Petichta 23 (the same verses, read of the destruction and not of old age). The reader does not show these notes yet.
  - **Held by the audit gate (D-061).** 149b:2 → JT Bava Metzia 5:5:8 is the real counterpart: Rav permits lending to one's children at interest so that they taste it, and the Yerushalmi objects that it trains them in it. The audit reports it as a low-overlap pair. It is a prime candidate if a curated audit allowlist is ever added together with contrast notes in the reader.
  - **Still held.** The earlier D-061 holds (116b:1, 69a:2, 135a:4 → JT Yevamot 4:2:5, 137b:1 → Bereshit Rabbah 46:12 and Devarim Rabbah 6:1), 131b "למצה שנוהגת בנשים" and 141b → Tosefta Eduyot 2:1 are unchanged. 13a and 16b are untouched. 145a → Tosefta Tahorot 10 is a new Tosefta target (D-052).
  - **Completion.** `/updates` shows Shabbat as 2a–157b, still in progress, and the total stays at 1/48 until Batch 12b resolves the 29 waiting rows and all 14 provisional D-050 credits (5 here, 9 older).
  - **Fetch.** Batch 12b adds 32 texts to `scripts/fetch-shabbat-ye-texts.ts`: 8 Yerushalmi chapters, 2 Bavli pages and 22 Midrash and Tosefta sections.
  - **Ledger (D-060).** 218 held = 22 unreadable + 163 mismatch + 33 re-check; 336 recorded only. Batch 12: 2 mismatch, 29 re-check.
- **Totals:**
    - Shabbat Yefeh Einayim **612** over `2a–157b`.
    - Yefeh Einayim **899**; **54,375** parallels; **8,456** data files (a new section file for Shabbat 154a and three curated snippets for the JT Berakhot reverses).
    - `/updates` shows Shabbat as "612 · in progress · 2a–157b" / "בתהליך · ב׳ ע״א–קנ״ז ע״ב". 0 external or data requests from `/` (EN and HE); no Latin characters in `MESSAGES.he`.
- **Tests:**
  - `tests/liveYefehEinayim.test.ts`: Batch 12 with 47 entries + 29 corroborations; the Shabbat count adds 52. `tests/ui.test.tsx`: 612 over 2a–157b. `tests/phase2.test.ts`: 3 more JT Berakhot reverses. `tests/dataLayer.test.ts`: 8,456 files.
  - **365/365** pass; typecheck and build are clean; `npm run audit:quality` reports 0 structural, symmetry, collision or category-overlap issues, and the Yefeh Einayim lists stay at 10 / 4.
- **Reason:** It finishes the transcription of Yefeh Einayim on Shabbat and leaves one fetch and one reading pass before the tractate can be marked complete.

#### D-077: Yefeh Einayim on Shabbat — Batches 12b and 12c; Shabbat is complete (2/48)

- **Date:** 2026-12-23
- **Extends:** D-048 – D-076.
- **Decision:**
  - **Source.** Two Mac fetches, 32 texts (12b) and 5 texts (12c), with no errors. The 29 waiting rows of Batch 12 were read against them: 27 rows give 26 net-new parallels, 2 are recorded only.
  - **26 net-new** parallels in Batch 12.
    - Midrash (22): Sifrei Devarim 230:6 on 144b:5, 112:1 on 148b:11-12 and 96:4 on 151b:14; Eikhah Rabbah, Petichta 34 on 145b:12; Bereshit Rabbah 36:4 on 147b:10; Semachot 1:4 on 151b:7 and 3:6 on 153a:4; Shemot Rabbah 31:14 on 151b:13; Vayikra Rabbah 18:1 on 151b:15, 152a:8, 152a:11 and 152a:13; Kohelet Rabbah 12:2:1 on 151b:15 and 12:5:1 on 152a:7, 152a:11 and 152a:13; Avot DeRabbi Natan 12:5 on 152b:6-7; Midrash Tehillim 116:9 on 152b:6; Sifrei Bamidbar 112:1 on 153b:13; Tanchuma, Pinchas 13:1 and Midrash Mishlei 13:5 on 155b:3; Pesikta Rabbati 43:1 on 156a:13-14.
    - Talmud (4): Sanhedrin 101a:7 on 147b:8; JT Makkot 1:2:2 and JT Nedarim 6:8:9 on 148b:8; JT Yevamot 16:3:5 on 151b:5.
  - **147b:10 → Bereshit Rabbah 36:4.** Yefeh Einayim prints פל"ג; chapter 33 does not have the passage and 36:4 does (D-054). Contrast note: the Bavli blames the wine of Perugita and the waters of Diomset, the midrash wine alone.
  - **Recorded only (2).** 148b → Sifra, Tzav, Section 9. 156a → Pirkei DeRabbi Eliezer: the printed chapter 27 has nothing on the stars; the passage meant is 28:2, the same scene of Abraham and the stars without the teaching that Israel has no star (D-055, D-071).
  - **104b:2 re-pointed.** The credit on the Mesoret HaShas pair with Gittin 19a:4-7 is withdrawn: those lines are the mishnah on inks and do not have the words its evidence quoted. Yefeh Einayim cites 19a:8 ("המעביר דיו על גבי סיקרא"), now a parallel of its own with a contrast note. The Mesoret HaShas pair stays, without the credit.
  - **No unread credit is left (D-050, D-062).** Read for the first time and confirmed: the 5 credits of Batch 12, the 9 older D-050 credits listed in D-075, and two on Mesoret HaShas links, 15a:8 → Pesachim 118b:10-11 (the same request; the sayings that follow differ) and 15a:9 → Avodah Zarah 8b:10-11.
  - **Quote sweep.** A script checked the quotation behind every Shabbat parallel and credit against its target, and the mismatches were read one by one. 65b:10: in JT 6:8:1 the names are reversed (R. Yose permits, R. Meir forbids), and the evidence now says so. 88a:7, 102a:11 and 116a:9 now quote word for word.
  - **Completion.** `raw/yefeh-einayim/progress.json` marks Shabbat complete, 2a–157b. `/updates` shows 2/48 and no in-progress pill on Shabbat. The About dialog and the roadmap line name Berakhot and Shabbat in English and Hebrew.
  - **Unchanged holds.** All D-061 holds, with 149b:2 → JT Bava Metzia 5:5:8 kept as the prime candidate for a curated audit allowlist; 131b "למצה שנוהגת בנשים" and 141b → Tosefta Eduyot 2:1; 13a and 16b.
  - **Ledger (D-060).** 189 held = 22 unreadable + 163 mismatch + 4 re-check (6a, 9b, 45a and 64b, print checks); 338 recorded only.
  - **Next.** Contrast notes in the reader, then the Berakhot commentary pilot: local Guggenheimer notes, *Mareh HaPanim* links, *Sha'arei Torat Eretz Yisrael* (see `TASKS.md`).
- **Totals:**
    - Shabbat Yefeh Einayim **639** over `2a–157b`.
    - Yefeh Einayim **931**; **54,407** parallels; **8,456** data files.
    - 0 external or data requests from `/` (EN and HE); no Latin characters in `MESSAGES.he`.
- **Tests:**
  - `tests/liveYefehEinayim.test.ts`: Batch 12 with 73 entries + 29 corroborations, Batch 9 with 114 + 64, Shabbat complete, 2 tractates complete and none in progress. `tests/ui.test.tsx`: 639, `2 / 48`, no progress pill. `tests/dataLayer.test.ts`: 2 complete tractates.
  - **365/365** pass; typecheck and build are clean; `npm run audit:quality` reports 0 structural, symmetry, collision or category-overlap issues, and the Yefeh Einayim lists stay at 10 / 4.
- **Reason:** It closes Yefeh Einayim on Shabbat with every published parallel and credit read against its text.

#### D-078: Contrast notes in the reader; the audit gate is enforced

> **Superseded in part by D-081:** the contrast notes, their schema, the "≠" chip and the Hebrew topic notes are removed. The audit gate, the 149b:2 pair and the rule to read the whole entry stay.

- **Date:** 2026-12-23
- **Extends:** D-027, D-046, D-055, D-061, D-071, D-077.
- **Decision:**
  - **Schema.** `ParallelEntry` gains an optional `contrast: { kind, en, he }`. The kinds are `ruling` (Different ruling / דין שונה), `names` (Different names / שמות שונים), `reason` (Different reason / טעם שונה, also another verse) and `details` (Different details / פרטים שונים, also another setting). `note` is unchanged; it holds the 5,017 Mishnah references.
  - **One neutral text per pair.** Each note is written once in `raw/yefeh-einayim/contrast-notes.json` under the exact entry id. `scripts/lib/contrastNotes.ts` puts it unchanged on both directions and on every piece of a pair that crosses sections. It names both sources and never says "here" or "there". The build fails on a missing language, Latin letters in the Hebrew, more than 40 words, or an id that is not a built parallel.
  - **Reader.** A "≠" chip with the kind stands beside the source credit on the card. The note opens at the top of the parallel, under the dibbur hamatchil and above the passage, on desktop and in the phone drawer.
  - **Scope.** 51 notes on Shabbat (9 ruling, 15 names, 2 reason, 25 details): the 28 pairs already marked as contrasts, 22 more where the ruling or the names differ, and 149b:2. Each was checked against the local text of both passages. The 30 remaining notes and 13 rereads are queued as D-079.
  - **149b:2 → JT Bava Metzia 5:5:8.** Released from the D-061 holds and published. The print was read again in full: Yefeh Einayim answers Mareh HaPanim that the cases differ. In the Bavli a man lends to his household, who pay the interest and learn its cost; in the Yerushalmi he borrows from them, and they collect it and taste the profit. The seed had shortened the entry and hid this; it now has the whole text. Bava Metzia 75a:10, fetched for this note, brings Rav's saying and rejects it: "ולאו מילתא היא, משום דאתי למיסרך". Yefeh Einayim does not mention 75a.
  - **Corrections found while writing.** 145a → JT Ma'asrot 1:5:3: the baraita is about cutting olives in order to dip them in salt. 154a:7 and 104b:2 are `details`, not `ruling`. The note on 104b:2 stays with Gittin 19a:8, where R. Yochanan and Resh Lakish agree on ink over red and only red over ink is disputed.
  - **Audit gate (D-061).** The 10 low / 4 misaligned count was checked by hand; `audit:quality` never failed on it. `raw/yefeh-einayim/audit-gate.json` now pins the 14 flagged entries by id, and `audit:quality` and the tests fail on any new flagged Yefeh Einayim entry, and on a pin or exception that is no longer needed.
  - **Verified counterparts.** A flagged pair is let in only if all four hold: both passages address the same question and are read locally and quoted; the only flag is low overlap, never misalignment; it carries a published contrast note; it is approved by name in a decision. 149b:2 is the only one.
  - **Still held (D-061).** 116b:1 → JT Bava Batra 8:1:2 (the same claim, but a story against a legal discussion), 69a:2 → JT Shabbat 11:6:3, 135a:4 → JT Yevamot 4:2:5, and 137b:1 → Bereshit Rabbah 46:12 and Devarim Rabbah 6:1.
  - **Berakhot notes.** The 13 built entries with a Yefeh Einayim note showed it in English in the Hebrew interface. Each now has a Hebrew text (`noteHe`), and the internal working note on 5a:2 is removed.
  - **Ledger (D-060).** 188 held = 22 unreadable + 162 mismatch + 4 re-check; 338 recorded only.
  - **Next.** D-079, the remaining Shabbat contrast notes, then the Berakhot commentary pilot.
- **Totals:**
    - Shabbat Yefeh Einayim **640** over `2a–157b`.
    - Yefeh Einayim **933**; **54,409** parallels (149b:2 adds one entry in each direction); **8,456** data files.
    - `/updates` stays at 2/48. 0 external or data requests from `/`; the browser check of the Hebrew homepage had been loading the English page and is corrected.
- **Tests:**
  - `tests/contrastNotes.test.ts` (new): the notes, the Berakhot notes and the gate. `tests/ui.test.tsx`: the chip, and the same note from both sides in both languages. `tests/liveYefehEinayim.test.ts`: Batch 12 with 74 entries.
  - **375/375** pass; typecheck and build are clean; `npm run audit:quality` reports 0 structural, symmetry, collision or category-overlap issues and 0 gate violations.
- **Reason:** A reader who opens a parallel should see at once that the two sources differ, and how.

#### D-079: The remaining Shabbat contrast notes, read against the print

> **Superseded in part by D-081:** the contrast notes are removed. The new pairs, the corrected credit on 45b:2 and `VERIFIED_SINGLE_LINE_LINKS` stay.

- **Date:** 2026-12-23
- **Extends:** D-026, D-049, D-055, D-061, D-062, D-077, D-078.
- **Decision:**
  - **Notes.** 42 new contrast notes, 93 in all: 10 ruling, 18 names, 9 reason, 56 details. They cover the 30 queued pairs, 11 of the 13 rereads, and 13a:10. The product owner photographed the pages, and every reread was read in full before its note was written.
  - **No note.** 128a:14 → JT Shevi'it 7:1:10 differs only in the spelling of herb names. 136a:13 → JT Yevamot 11:7:5 has the same ruling, and the Yerushalmi only adds R. Ba's limit.
  - **What the full entries changed.** 31b:10 is `details`: Yefeh Einayim says that the Bavli explains why neglect of the three commandments is punished so gravely, and the Yerushalmi why they were given to women. 24b:7, 133a:11 and 131b:4 moved from `reason` to `details`. 137a:18 gives each Talmud its own wording ("אמרי דבי רבי ינאי" in the Bavli, "מילתיה דרבי ינאי" in the Yerushalmi).
  - **Where Yefeh Einayim and the displayed text differ.** 78a:6 → JT 8:1:17 follows the displayed Yerushalmi, whose attributions are reversed, and names his reading that there is no dispute. 87a:9 → Mekhilta, Vayassa 2:4 states only what both passages say; his remark on the seventh of Sivan is left out.
  - **New pairs.** 31b:3 → Vayikra Rabbah 27:7 (the print reads פכ"ז, not פכ"ו). 64b:10-11 ↔ JT Shabbat 6:5:2, a citation missing from the first transcription. 13a:10 → Sifra, Acharei Mot, Chapter 13:15, which passes the audit gate and carries a `reason` note. One corroboration: 64b:15 → JT Gittin 9:11:3, which the print cites at "והדוה בנדתה", not at "איידי דתנא זקנה".
  - **A credit withdrawn.** The print has no Bavli citation at 45b "אין משקין", so 45b:2 ↔ Beitzah 40a:14-16 was wrongly credited to Yefeh Einayim. The parallel is real, and Sefaria's Mesoret HaShas has it as 45b:2 ↔ 40a:14, a single-line link that Option 1 (D-026) leaves out.
  - **Verified single-line links.** `VERIFIED_SINGLE_LINE_LINKS` (`scripts/build-live-tractate-parallels.ts`) names single-line Mesoret HaShas links that ship, by Sefaria link id, each after both texts were read. It has one entry. Option 1 itself is unchanged.
  - **Rows closed from the print.** 6a → JT Shabbat 11:5 is cited for a point about Rashi. 9b "אסור לטעום" and 45a "ר"ש פצעילי" were each recorded twice. 9b "סמוך למנחה גדולה" → Berakhot is not in the print. 16b "גדר מי חטאת" → JT Terumot 1:5:2 is the same reason for another law (D-049). 45b cites the Ramban on Eruvin 41b, a Rishon.
  - **95b:2.** The print has this entry under the heading דף צ"ה ע"א, with no separate heading for צ"ה ע"ב; the sugya is on 95b.
  - **Queued fetch.** Bereshit Rabbah 99 and Aggadat Bereshit 15 (31b:3; first transcribed as chapter 89 and as Bamidbar Rabbah 14), and Sifra, Metzora Parashat Zavim, Chapter 9 (64b:15; missing from the first transcription).
  - **Ledger (D-060).** 180 held = 21 unreadable + 156 mismatch + 3 re-check; 343 recorded only.
  - **Next.** D-080, the Berakhot commentary pilot.
- **Totals:**
    - Shabbat Yefeh Einayim **643** over `2a–157b`.
    - Yefeh Einayim **935**; **54,413** parallels; **8,456** data files.
    - `/updates` stays at 2/48. 0 external or data requests from `/`, in English and in Hebrew.
- **Tests:**
  - `tests/contrastNotes.test.ts`: 93 notes. `tests/liveYefehEinayim.test.ts`: the counts of the four batches that changed. `tests/liveBaselineParallels.test.ts` (new case): 45b:2 ↔ Beitzah 40a:14 on both sides, with no Yefeh Einayim credit.
  - **376/376** pass; typecheck and build are clean; `npm run audit:quality` reports 0 structural, symmetry, collision or category-overlap issues and 0 gate violations, with 10 low / 4 misaligned pinned as before.
- **Reason:** A shortened citation hides what the author says. Reading the print settled the notes and corrected several earlier misreadings.

#### D-080: The last Shabbat re-check rows, and a first sample of commentaries on Berakhot

- **Date:** 2026-12-24
- **Extends:** D-012, D-046, D-049, D-052, D-061, D-078, D-079.
- **Decision:**
  - **Shabbat.** The three texts of the D-079 fetch settle the last re-check rows, each word for word. 31b:3 → Bereshit Rabbah 99:7 ("ומהו הן, לשון יוני הן אחד") and Aggadat Bereshit 15:1 ("מה הוא הן, לשון יונית הן אחד"). 64b:15 → Sifra, Metzora Parashat Zavim, Chapter 9:12 (the baraita of "זקנים הראשונים").
  - **Ledger (D-060).** 177 held = 21 unreadable + 156 mismatch + 0 re-check; 343 recorded only.
  - **Stage 1 sample.** 100 random rows on Berakhot, judged by hand against both passages where the text was local. The rows are in `raw/pilot/`, which is gitignored. Nothing from the sample is in the build.

    | Sample | Rows | Contrast on an existing pair | New pair | New pair, text missing | Corroboration only | Rejected |
    |---|---|---|---|---|---|---|
    | Guggenheimer, inside Berakhot | 30 | 19 | – | – | – | 11 |
    | Guggenheimer, other tractates | 20 | – | 8 | 6 | – | 6 |
    | *Tosefta Kifshutah* | 50 | 10 | 2 | 1 | 10 | 27 |

  - **Guggenheimer is not a second witness inside Berakhot.** Every amud that he cites there is already paired, and 214 of the 271 whole-amud links between JT and Bavli Berakhot match one of his page references. Those links probably come from his notes. He can prompt a contrast note, but he earns no credit on such a pair.
  - **Whole-amud pairs.** 271 of the 421 pairs between JT and Bavli Berakhot cover a whole amud. 18 of the 29 usable contrast rows fall on one. A new note needs its pair narrowed to the lines it speaks of.
  - **False pairs.** JT 9:1:3 → Berakhot 5b is a misread reference: he means Horayot 5b. JT 3:2:3 → Berakhot 19a is doubtful: he says that the two baraitot have nothing in common.
  - **Attribution.** Both works are CC-BY on Sefaria: "The Jerusalem Talmud, translation and commentary by Heinrich W. Guggenheimer. Berlin, De Gruyter, 1999-2015" and "Tosefta Kifshuta. Third Augmented Edition, JTS 2001". Notes are written in our own words from both passages.
  - **Next.** One fetch for all missing pages, then D-081 (gate, attribution, Guggenheimer inside Berakhot), D-082 (his references to other tractates) and D-083 (*Tosefta Kifshutah* on Berakhot). *Mareh HaPanim* follows, from its text and not from links alone.
- **Totals:**
    - Shabbat Yefeh Einayim **646** over `2a–157b`.
    - Yefeh Einayim **938**; **54,416** parallels; 93 contrast notes; **8,456** data files.
    - `/updates` stays at 2/48.
- **Tests:** the counts of the two batches that changed (`tests/liveYefehEinayim.test.ts`) and of Shabbat (`tests/ui.test.tsx`). **376/376** pass; typecheck and build are clean; `npm run audit:quality` reports 0 gate violations, with 10 low / 4 misaligned pinned as before.
- **Reason:** A small sample read by hand shows what each work yields before any code is written for it.

#### D-081: References only; exact lines on Berakhot

- **Date:** 2026-12-24
- **Supersedes:** the prose contrast notes of D-078 and D-079, and the topic notes of the first Berakhot batch (D-026).
- **Extends:** D-026, D-041, D-046, D-047, D-061, D-078, D-080.
- **Decision:**
  - **Reference site only.** The site gives verified parallel links, exact line anchors, scholarly provenance, and visual word and phrase diff highlighting. It does not explain, sort or interpret how two passages agree or disagree. That is left to the reader.
  - **Removed.** The `contrast` and `noteHe` fields, the "≠" chip, the note above the passage, both note files and their script, 93 published notes, 192 drafts that followed Guggenheimer, and 12 topic notes on Berakhot. `note` stays only as a bare Mishnah reference. The build refuses a reviewed batch with a note.
  - **Interface text.** About calls the site a reference index and says that it writes no commentary. When two passages share few words, the Diff line now says only that ("Few words in common, so differences are not highlighted"); it used to call the pair "mostly thematic". The homepage says that the words that differ are highlighted.
  - **Exact lines.** Guggenheimer's notes on JT Berakhot hold 300 references to Bavli Berakhot. Both passages were read for each. `raw/guggenheimer/berakhot-pairs.json` moves **236** links to exact lines. Whole-amud links from Bavli Berakhot to JT Berakhot fall from 279 to 45.
  - **Dropped links.** **26**, each with a code and a reason: 8 wrong pages (JT 9:1:3 → 5b means Horayot 5b), 12 that are not parallels (JT 3:2:3 → 19a, where he says that the two "have nothing in common"), and 6 duplicates.
  - **New pairs.** **8** that no other source has, credited "via Guggenheimer" with a link to his passage. He is not listed as a second source on a pair that Sefaria already links (D-080).
  - **Seven links that were still on a whole amud.** 8:7:2 → 53b:13-16 and 6:1:10 → 33a:35 now have exact lines. 2:4:6 → 14b, 3:5:18 → 25a, 6:1:19 → 37a and 9:2:1 → 58b are dropped. 9:1:3 → 54a is dropped in favour of the exact pair 9:1:2 ↔ 54a:11-13.
  - **Yefeh Einayim behind a narrowed link.** A whole-amud link had carried the mark of any comment of his on that amud. Narrowing would have lost 41 comments. Each was read again: 12 are kept by widening the link to the neighbouring lines of the same passage (52b:18-19 ↔ JT 8:4:2), and 24 have their own lines. With 8 more comments that the last seven links had carried, `raw/berakhot-d081.approved.json` holds **32** pairs: 18 net-new, and 14 marks on a pair that Sefaria links. Where the printed halakhah number does not fit the words he quotes, the target is the halakhah that has them. The other 5 of the 41 are listed there with reasons.
  - **Low overlap.** Of the 18 pairs that the gate flagged, 14 are true counterparts, 2 are no longer flagged once their lines were widened, and 2 only share a topic and are dropped (1:2:8 → 21a:7 and 7:5:4 → 50a:14).
  - **Audit gate.** It now covers Yefeh Einayim, Guggenheimer, *Tosefta Kifshutah* and every pair in the reviewed list. A verified counterpart needs a commentary that links the two passages, the question both address, a quote from each, and approval by name. There are 20. A verified alignment excuses a neighbour that matches better only when that line is named. There is one: 52b:18 quotes the mishnah, JT 8:4:1, before giving its reason.
  - **Attribution.** About lists the exact editions of both CC-BY works: Guggenheimer (De Gruyter, 1999-2015) and *Tosefta Kifshuta* (Third Augmented Edition, JTS 2001). The site uses their references and none of their commentary.
  - **Next.** D-082, his 217 unpaired references to other tractates; D-083, the 245 *Tosefta Kifshutah* comments that name both Talmuds; then *Mareh HaPanim*. Tosafot are not mined. The Homepage Preview gets four passages with Diff highlighting and no captions about what differs.
- **Totals:**
    - Yefeh Einayim **968** (Shabbat **646** over `2a–157b`); Guggenheimer 16 entries (8 pairs).
    - **54,395** parallels, 2,157 of them on Berakhot; **8,456** data files. `/updates` stays at 2/48.
    - 0 external or data requests from `/`, in English and in Hebrew.
- **Tests:** `tests/auditGate.test.ts` replaces `tests/contrastNotes.test.ts`: no prose in any built file, the reviewed pairs, the comments behind narrowed links, and the gate. **381/381** pass; typecheck and build are clean; `npm run audit:quality` reports 0 structural and symmetry issues and 0 gate violations, with 10 low / 4 misaligned pinned as before.
- **Reason:** What a similarity or a difference means is for the reader to decide. A reference is useful when it is accurate, points to the exact lines and names its source.

#### D-082: Home preview of four passages

- **Date:** 2026-12-24
- **Extends:** D-020, D-031, D-044, D-045, D-081. It replaces the single Berakhot 30a preview of D-045.
- **Decision:**
  - **Four passages.** A tab list at the top of the card switches the whole card: primary passage, parallel, sources, counts and link.
    1. Shabbat 39a:5 beside JT Shabbat 3:3:6 (default): "Heat from the sun" / "תולדות החמה".
    2. Berakhot 33b:21-22 beside JT Berakhot 9:1:6: "Praises in prayer" / "שבחים בתפילה".
    3. Shabbat 149b:2 beside JT Bava Metzia 5:5:8: "Interest within a household" / "ריבית בבני הבית".
    4. Berakhot 30a, with the four parallels it had: "Direction of prayer" / "כיוון התפילה".
  - **Labels.** A citation and a neutral topic. No caption says what differs (D-081).
  - **From the data, not by hand.** `src/app/homePreview.ts` holds each built `ParallelEntry` whole. The citation, the source line, the link and the badge come from it through the reader's own functions. The hand-set Diff marks on 30a are gone; `diffHebrewLines()` marks all four passages.
  - **Verbatim.** Hebrew and English are word for word from the editions that the reader shows, with "…" where words are left out. The English of 30a, part of which was a working translation, now follows the editions. Editions and licenses are listed at the top of the file. `raw/home-preview/english.json` keeps the English of the four live-tractate passages for the test.
  - **Highlighting agrees with the reader.** A card shows marks only if the reader shows them for the full pair behind the link. Otherwise it shows the reader's line, "Few words in common, so differences are not highlighted". Berakhot 33b:21-22 and JT 9:1:6 share one running phrase of four words, האל הגדול הגבור והנורא. That is 4 of the 78 words of the shorter side (5%, against a threshold of 15%), although it was 4 of 25 (16%) in the excerpt. So 33b and 149b are not highlighted. `LOW_OVERLAP_THRESHOLD` is unchanged, because it applies to every pair on the site.
  - **Rail.** Each row switches the card, or opens a real parallel of that category in the reader when the card does not hold one.
- **Totals:** no parallel changed. **54,395** parallels, **968** Yefeh Einayim, **8,456** data files. 0 external and 0 data requests from `/` on all four tabs, in English and in Hebrew, on desktop and phone.
- **Tests:** `tests/homePreview.test.ts` checks every entry, count, link, source line and excerpt against `public/data/` and the editions, and the highlighting of each card against the full pair. `tests/ui.test.tsx` opens all seven links in the reader, turns Diff on, and checks that it shows what the card showed. **397/397** pass; typecheck and build are clean.
- **Next.** The queue moves by one: D-083 is Guggenheimer's 217 unpaired references to other tractates (called D-082 in D-081), and D-084 is the 245 *Tosefta Kifshutah* comments. D-083 needs no fetch.
- **Reason:** The preview is a promise about the reader. A visitor who follows the link must find the same passages, the same source and the same marks.

#### D-083: Guggenheimer on other tractates

- **Date:** 2026-12-24
- **Extends:** D-026, D-029, D-055, D-061, D-080, D-081.
- **Decision:**
  - **What was read.** Guggenheimer's notes on JT Berakhot hold 217 references to other Bavli tractates that had no pair. Both passages were read for each. `raw/guggenheimer/jt-berakhot-other-tractates.json` gives every one a place: **154** are true parallels, **54** are not, and **9** wait for a page or a translation. Two more came from outside the list: JT 9:1:3 ↔ Horayot 5b:14-16, which D-081 had dropped as a wrong page of Berakhot, and JT 7:5:10 ↔ Shabbat 24a:2, which he spells "Šabbath".
  - **150 new pairs.** Each has exact lines on both sides, the provenance "via Guggenheimer" with a link to his passage, a static snippet in Hebrew and English with its edition and license (the amudim are in `raw/mh-cache/`), and a reverse entry on the live Bavli amud. A passage that crosses the page also points back from its second amud. No other source had linked any of them.
  - **Second witness.** **9** Yefeh Einayim pairs with Shabbat now also name Guggenheimer. He is still not a second witness on a pair that Sefaria links (D-080).
  - **Printed pages.** In 6 pairs the passage is not on the page that his note prints (Sukkah 45b for "35b"). The pair has the true page, and `citedAs` keeps the printed one.
  - **Rejected.** 46 are background (a definition, a biography, a general rule, a contrast, or a Mishnah that both only quote), 4 repeat a pair of a neighbouring line, 3 give a wrong page, and 1 is cited for Rashi. A bare "Cf." is not a parallel, like "ועי'" (D-055).
  - **A different ruling is still a parallel.** When both passages address the same question, they are linked even if practice differs. So JT 9:3:3 ↔ Menachot 42b:2-3 (the blessing on making an object for a commandment) and JT 4:1:29 ↔ Megillah 29b:22 (the reading on a New Moon that falls on the Sabbath) are in. JT 8:1:4 ↔ Pesachim 106b is out, because the Yerushalmi there does not mention Kiddush over bread.
  - **Audit gate.** **9** new verified counterparts, 29 in all. Eight are new pairs that share few words: JT 1:5:2 ↔ Menachot 99b:17, 1:5:23 ↔ Pesachim 104a:1, 2:5:5 ↔ Yoma 19b:7, 2:7:4 ↔ Yoma 77b:4, 3:1:7 ↔ Nedarim 56a:7, 4:5:3 ↔ Bava Batra 25a:10, 5:4:3 ↔ Yoma 37a:10 and 9:1:9 ↔ Niddah 31a:9. The ninth is an older Yefeh Einayim pair, Shabbat 35a:6 → Bamidbar Rabbah 19:26, which the gate can read now that Shabbat 35a is cached. None is misaligned.
  - **Side effect.** With more text cached, the D-034 alignment rule moved two Sefaria links to better lines: Chullin 107b:22 → 107b:21 (Tosefta Pesachim 2:12) and Tamid 31b:14 → 31b:13-14 (Sifrei Bamidbar 142:3).
  - **Next.** One small fetch, `scripts/fetch-shabbat-ye-texts.ts --only berakhot`, for the 9 waiting references: Nazir 52a, Menachot 29a, Ketubot 6a and 7a, Niddah 64b and 65b, Moed Katan 23a, Sanhedrin 20b, and the English of Yoma 62b and Beitzah 39a. It also brings Menachot 42a, where the discussion of 42b:2-3 begins. D-084 opens with these and goes on to the 245 *Tosefta Kifshutah* comments.
- **Totals:**
    - Guggenheimer **326** entries (8 pairs inside Berakhot, 150 to other tractates); Yefeh Einayim **968**.
    - **54,705** parallels, 2,307 of them on Berakhot; **8,602** data files (144 new snippets and 2 new section files). `/updates` stays at 2/48.
    - 0 external and 0 data requests from `/`, in English and in Hebrew.
- **Tests:** `tests/guggenheimerCross.test.ts` checks the four lists, the snippets and their editions, the reverse entries, the second amud of a passage that crosses the page, the second witnesses, and that no rejected or waiting reference is built. **404/404** pass; typecheck and build are clean; `npm run audit:quality` reports 0 structural and symmetry issues and 0 gate violations, with 10 low / 4 misaligned pinned as before.
- **Reason:** His notes lead from the Yerushalmi to the rest of the Bavli, where JT Berakhot had almost no links. Each reference had to be read, because about a quarter of them are not parallels.

#### D-084: The last Guggenheimer references, and *Tosefta Kifshutah* on Berakhot

- **Date:** 2026-12-24
- **Extends:** D-032, D-042, D-052, D-080, D-081, D-083.
- **Decision:**
  - **Guggenheimer is finished.** The nine references that waited for a page are settled. Eight are pairs: JT 1:1:34 ↔ Nazir 52a:6, 2:6:3 ↔ Ketubot 6b:13-7a:1, 2:6:4 ↔ Ketubot 6b:8-9, 2:6:5 ↔ Niddah 65b:9, 2:7:8 ↔ Moed Katan 23a:10-23b:1, 3:1:8 ↔ Sanhedrin 20a:16-20b:2, 4:1:15 ↔ Yoma 62b:12-14 and 8:6:4 ↔ Beitzah 39a:5. JT 2:3:16 is rejected, because his own note says that the Yerushalmi has no equivalent of Menachot 29a:17. JT 9:3:3 ↔ Menachot 42b:2-3 widens to **42a:22-42b:3**, where the baraita on making a sukkah starts. The list now holds 158 pairs, 9 second witnesses and 55 rejections, and nothing waits.
  - ***Tosefta Kifshutah* read in full.** All **245** comments on Berakhot that name both Talmuds were read against both texts, without the word filter of the D-032 miner. `raw/tosefta-kifshutah/berakhot-pairs.json` gives every comment a place: **189** lead to a link or a mark, **51** give none, and **6** wait for a page (one of these, 5:7:2, also marks a pair).
  - **13 new pairs**, credited to him with a link to the comment. Six are inside Berakhot (30a:4, 37b:1, 41b:6, 42a:3, 49a:4, 52b:15) and seven lead from the Yerushalmi to another tractate (Megillah 17a:14, Pesachim 7b:4, 114a:5-6 and 117b:13, Sukkah 56a:6, Chullin 105a:15, Avodah Zarah 20a:10-11).
  - **5 links moved to exact lines:** 53a:28 (JT 6:6:6), 52a:4 (8:5:2) and 37b:1-3 (6:1:17) in place of a whole amud; 12b:26-28 (1:6:11) and 62b:23-24 (9:5:13) one or two lines wider. Their Yefeh Einayim marks stay.
  - **Marks on existing links.** He is second source on **109** Bavli–Yerushalmi pairs, 24 of them with a Bavli page of another tractate, and on **106** existing Tosefta links. Lieberman's halakhah numbers differ from the older editions, so each Tosefta link was matched to his halakhah by its text. No new Tosefta target was added (D-052).
  - **Rejected.** 19 passages are in one Talmud only, 11 comments discuss a reading or a word, 9 concern a Yerushalmi passage outside Berakhot, 7 are not parallels, and 5 pairs named him already. Comment 5:5:1 is a true parallel of Berakhot 46b with JT Taanit 4:2, but the site has no links from another Yerushalmi tractate to Bavli Berakhot.
  - **Beyond his own volumes.** He wrote on 33 tractates of the site, and that count stays `33 / 33`. His comments on Berakhot now also credit ten entries on Avodah Zarah, Chullin, Menachot and Niddah. The tests that required zero there (D-042, D-043) now hold the exact list.
  - **Home preview.** Berakhot 30a now has 7 Talmud parallels, and its Tosefta 3:16 names *Tosefta Kifshutah*, as in the reader.
  - **Audit gate.** Two new verified counterparts, 31 in all: Moed Katan 23a:10 ↔ JT 2:7:8 and Niddah 65b:9 ↔ JT 2:6:5. Neither is misaligned.
  - **Next.** One fetch, `scripts/fetch-shabbat-ye-texts.ts --only berakhot,mareh-hapanim`: 8 requests for the 6 waiting comments (Pesachim 100a and 105a, Zevachim 20b, and the English of Pesachim 101b and Gittin 59b) and 9 for *Mareh HaPanim* on JT Berakhot. D-085 opens with the 6 comments and goes on to *Mareh HaPanim*. Sefaria divides it by chapter, halakhah, segment and comment, and its segments are those of the Yerushalmi here (389 comments; Piotrków, 1898-1900, public domain).
- **Totals:**
    - *Tosefta Kifshutah* **1,995** entries (53 on Berakhot); Guggenheimer **346**; Yefeh Einayim **968**.
    - **54,751** parallels, 2,334 of them on Berakhot; **8,617** data files. `/updates` stays at 33/33 and 2/48.
    - 0 external and 0 data requests from `/`, across all four tabs, in English and in Hebrew.
- **Tests:** `tests/toseftaKifshutahReviewed.test.ts` checks that every one of the 245 comments has a place, that each pair and mark is built on both sides, that the moved links keep their marks, and that the number of Tosefta links is unchanged. **410/410** pass; typecheck and build are clean; `npm run audit:quality` reports 0 structural and symmetry issues and 0 gate violations, with 10 low / 4 misaligned pinned as before.
- **Reason:** The word filter of D-032 finds quotations, but Lieberman often sets two passages side by side that share few words. Reading every comment also gives a second source to links that rested on Sefaria alone.

#### D-085: *Mareh HaPanim* on Berakhot, and the last *Tosefta Kifshutah* comments

- **Date:** 2026-12-24
- **Extends:** D-041, D-052, D-061, D-081, D-083, D-084.
- **Decision:**
  - ***Tosefta Kifshutah* is finished on Berakhot.** The six comments that waited for a page give three pairs (JT 7:5:9 ↔ Pesachim 105a:11-105b:1, 6:8:2 ↔ Pesachim 101b:1, 6:1:13 ↔ Gittin 59b:12) and second-source marks on two more existing pairs (JT Yoma 3:2:6 ↔ Zevachim 20b:1-17, JT Pesachim 10:1:2 ↔ Pesachim 100a:8). Comment 5:1:3 joins the pair with Pesachim 99b:1-6, since the rule that he quotes is in 99b:5. All 245 comments that name both Talmuds have a place and none waits: 16 pairs, 5 links on exact lines, 111 pairs and 106 Tosefta links with a second source, 51 without a link.
  - **New source: `mareh-hapanim`.** *Mareh HaPanim* by R' Moshe Margolies, author of *Pnei Moshe* (Piotrków, 1898-1900, public domain). Its badge links to the exact comment. `coverage.json` and `connections.json` carry an optional `marehHapanim` key, as for Guggenheimer, and `/connections` has a filter for it. `/updates` counts its entries in the totals and gives it no column.
  - **Read in full.** All **389** comments on JT Berakhot were read against both texts, with those that name no daf. `raw/mareh-hapanim/berakhot-pairs.json` gives every comment a place: **240** lead to a link or a mark, **136** give none, and **16** wait for a page (3 of these are also among the 240).
  - **26 new pairs.** 15 are inside Berakhot: 6a:7, 10b:36, 15a:25, 19a:19, 20b:11, 23b:2, 25a:20-22, 26a:1, 32b:10, 41b:6-7, 42b:3, 43a:17-18, 52b:31-33, 62b:20-21 and 63a:8-9. 11 lead from the Yerushalmi to another tractate: Shabbat 67b:15, Yoma 87b:12-13, Sukkah 25a:5 and 45b:10, Taanit 6b:8 and 25b:6, Megillah 17a:12-15, Chagigah 5a:5, Yevamot 96b:14-18, Ketubot 6b:1-2 and Kiddushin 34a:8.
  - **15 whole-page Sefaria links on exact lines:** 9b:11 (JT 1:2:2), 14b:16-23 (2:3:2), 15a:24-26 (2:4:4), 17b:7-10 (2:9:2), 18a:13-14 (2:3:15), 21a:13 (1:2:9), 21b:2 (3:2:4), 25a:12 (2:3:11), 27b:15-22 (4:1:33), 29a:1-3 (5:3:5), 29b:2-6 (5:3:6), 30a:10 (4:5:5), 37b:5-10 (6:1:16), 50b:5-7 (7:5:5) and 59a:8-13 (9:2:8). Their other marks stay.
  - **An independent witness.** Guggenheimer is never a second source on a Sefaria link, because those links rest on his edition (D-080). *Mareh HaPanim* does not, so he is added to any pair that he sets side by side: **224** Bavli–Yerushalmi pairs, 64 of them with another tractate, and **37** existing Tosefta links. No new Tosefta target was added (D-052).
  - **No link (136).** 59 comments explain the Yerushalmi alone, 55 cite the Bavli or its commentators for a ruling, a reading or background, 6 are not parallels, 6 only refer to his appendix (*Kuntres Acharon*, not on Sefaria), 9 are the closing lines of chapters, and 1 quotes only a Tosefta that the site does not link there.
  - **Audit gate.** It now covers `mareh-hapanim`. Four new verified counterparts, 35 in all: Chagigah 5a:5 ↔ JT 2:8:5, Taanit 25b:6 ↔ 9:2:20, Berakhot 20b:11 ↔ 3:3:7 and Kiddushin 34a:8 ↔ 3:3:6. None is misaligned.
  - **Shared code.** `scripts/lib/commentaryPairs.ts` applies the lists of both commentaries. `toseftaKifshutahReviewed.ts` and `marehHapanimReviewed.ts` only read and check their files.
  - **Home preview.** Berakhot 33b and 30a name *Mareh HaPanim* in their source line, as in the reader.
  - **Next (D-086).** The 16 waiting comments need 31 requests (`npx tsx scripts/fetch-shabbat-ye-texts.ts --only berakhot`). Then three checks: whether Sefaria's link from JT 1:2:6 to Tosefta Berakhot (Lieberman) 1:3, whose text is that of 1:2, may be corrected as a `±1` baseline fix (D-034) and not as a new Tosefta target (D-052); whether *Sha'arei Torat Eretz Yisrael* is on Sefaria; and whether a sample of it adds enough after Guggenheimer, *Tosefta Kifshutah* and *Mareh HaPanim*.
- **Totals:**
    - *Mareh HaPanim* **52** entries (41 on Berakhot), and a second source on **493** entries; *Tosefta Kifshutah* **2,002** (56 on Berakhot); Guggenheimer **346**; Yefeh Einayim **968**.
    - **54,810** parallels, 2,378 of them on Berakhot; **8,630** data files. `/updates` stays at 33/33 and 2/48.
    - 0 external and 0 data requests from `/`, across all four tabs, in English and in Hebrew.
- **Tests:** `tests/marehHapanimReviewed.test.ts` checks that every one of the 389 comments has a place, that each pair and mark is built on both sides, that the narrowed links keep their marks, and that the number of Tosefta links is unchanged. **417/417** pass; typecheck and build are clean; `npm run audit:quality` reports 0 structural and symmetry issues and 0 gate violations, with 10 low / 4 misaligned pinned as before.
- **Reason:** *Mareh HaPanim* compares the two Talmuds passage by passage, often without a daf, so Sefaria's links miss much of it. A classical witness on each pair also shows the reader which links do not rest on Sefaria alone.

#### D-086: The last *Mareh HaPanim* comments, one Tosefta link, and the close of the Berakhot commentary pilot

- **Date:** 2026-12-24
- **Extends:** D-034, D-052, D-080, D-081, D-083, D-084, D-085.
- **Decision:**
  - ***Mareh HaPanim* is finished on Berakhot.** The 16 waiting comments (18 passages) were read against the fetched pages. **16** passages are new pairs, all with another tractate:

    | JT Berakhot | Bavli | | JT Berakhot | Bavli |
    |---|---|---|---|---|
    | 1:2:9 | Moed Katan 9b:2-3 | | 5:1:15 | Eruvin 54a:1 |
    | 2:3:7-8 | Menachot 36b:4-6 | | 5:2:3 | Taanit 3a:14 |
    | 2:3:15 | Megillah 29a:15 | | 7:3:4 | Rosh Hashanah 29a:1 |
    | 2:4:6 | Megillah 24b:10 | | 8:1:4 | Pesachim 107a:3-6 |
    | 3:2:5 | Sanhedrin 19a:10-12 | | 8:2:5 | Pesachim 46a:10-12 |
    | 3:3:3 | Chagigah 4a:10 | | 8:2:5 | Chullin 122b:20-123a:2 |
    | 3:3:9 | Rosh Hashanah 29a:17 | | 8:5:6 | Chullin 79a:11-13 |
    | 4:1:12-13 | Bava Kamma 82b:16-18 | | 8:6:10 | Eruvin 53a:2-3 |

  - **Two passages are left out.** Moed Katan 16a:23-16b:1 on JT 5:1:15: the Bavli bans teaching in the market, and the Yerushalmi says that private study is not soon forgotten. The product owner judged that too thin. Chullin 94a on JT 8:2:8: *Mareh HaPanim* himself calls it another story. Both comments keep their other links.
  - **All 389 comments are settled:** 42 pairs (15 inside Berakhot, 27 with another tractate), 15 links on exact lines, 224 pairs and 38 Tosefta links with a second source, 135 comments without a link. None waits.
  - **A range opens on its first page.** A card for a range that crosses the page shows the first amud. So a pair names the line that holds the substance: Eruvin 54a:1 and Rosh Hashanah 29a:1, not the lead-in lines on 53b:25 and 28b:25.
  - **Audit gate.** Two new verified counterparts, 37 in all: Eruvin 54a:1 ↔ JT 5:1:15 and Rosh Hashanah 29a:1 ↔ JT 7:3:4. Neither is misaligned.
  - **JT 1:2:6 → Tosefta Berakhot (Lieberman) 1:2, not 1:3.** Sefaria's link was one halakhah off. The automatic correction of D-034 needs an old score below 10, and this one is 18, because 1:3 also has the words העסוקין במצות; 1:2 scores 73. The gate stays as it was. The link is corrected by name in `REVIEWED_TOSEFTA_SNAPS` (`scripts/lib/catalogRemediation.ts`), and the build fails if the link is gone or if 1:2 no longer fits clearly better. It is still a Sefaria link, with *Mareh HaPanim* 1:2:6:1 as second source, and not a new Tosefta target (D-052). Sefaria's link from 1:2:5-6 to the same halakhah stays beside it.
  - ***Sha'arei Torat Eretz Yisrael* is not mined.** The work by R' Zeev Wolf Rabinowitz (Jerusalem, 1940, public domain) is on Sefaria, by chapter, halakhah, segment and comment. All 190 comments on JT Berakhot were read. Most correct the text of the Yerushalmi or identify a rabbi, and about 50 cite the Bavli. They give 3 clear new pairs (JT 2:5:7 and Bava Metzia 42a:2-3, 5:1:20 and Eruvin 54b:4, 7:3:8 and Megillah 21b:15-16), one line that extends a linked passage (Berakhot 51a:1, JT 6:1:15), and 7 more to check (Niddah 43a and 52b, Sotah 40a, Pesachim 85b, Shabbat 140a, Berakhot 45a, Beitzah 17a). None of them is built.
  - **The Berakhot commentary pilot (D-080 – D-086) is closed.** Its yield:

    | | Guggenheimer | *Tosefta Kifshutah* | *Mareh HaPanim* | *Sha'arei Torat Eretz Yisrael* |
    |---|---|---|---|---|
    | Material | 681 notes that name the Bavli | 245 comments that name both Talmuds | all 389 comments | all 190 comments, read only |
    | New pairs inside Berakhot | 8 | 6 | 15 | 0 |
    | New pairs with other tractates | 158 | 10 | 27 | 3 clear, up to 7 more |
    | Links moved to exact lines | 236 | 5 | 15 | — |
    | Pairs confirmed | 9 | 111 | 224 | — |
    | Tosefta links confirmed | — | 106 | 38 | — |

    They were read in this order, so a later work could add only what the earlier ones had missed.
  - **Next (D-087): Shabbat**, in the order Guggenheimer, *Mareh HaPanim*, *Tosefta Kifshutah*. Yerushalmi Shabbat has 24 chapters on Sefaria and 16 of them are cached with Guggenheimer's notes. One fetch of 32 requests (`npx tsx scripts/fetch-shabbat-ye-texts.ts --only shabbat-commentary`) brings the other 8 (4, 5, 7, 8, 10, 22, 23, 24) and *Mareh HaPanim* on all 24 chapters (328 comments). The whole of Bavli Shabbat and the 530 *Tosefta Kifshutah* comments that name both Talmuds are cached.
- **Totals:**
    - *Mareh HaPanim* **85** entries (57 on Berakhot), and a second source on **494** entries; *Tosefta Kifshutah* **2,002**; Guggenheimer **346**; Yefeh Einayim **968**.
    - **54,843** parallels, 2,394 of them on Berakhot; **8,646** data files. `/updates` stays at 33/33 and 2/48.
    - 0 external and 0 data requests from `/`, across all four tabs, in English and in Hebrew.
- **Tests:** `tests/marehHapanimReviewed.test.ts` checks that no comment waits, that each amud of a range that crosses the page points back, and that JT 1:2:6 has one Tosefta link, to 1:2, with its two sources. **418/418** pass; typecheck and build are clean; `npm run audit:quality` reports 0 structural and symmetry issues and 0 gate violations, with 10 low / 4 misaligned pinned as before.
- **Reason:** The pilot asked which commentaries are worth reading on more tractates. Guggenheimer finds the most new parallels and fixes the lines. *Mareh HaPanim* adds the most confirmations, and he may confirm Sefaria's own links. A work on the text of the Yerushalmi adds little after them.

#### D-087: Guggenheimer inside *Shabbat*

- **Date:** 2026-12-25
- **Extends:** D-048, D-061, D-080, D-081, D-083, D-086.
- **Decision:**
  - **The cache is complete.** All 24 chapters of JT Shabbat are cached with his notes. Sefaria has only the mishnah of chapters 21-24, and four notes there name the Bavli.
  - **His references are split in two.** **430** distinct references (a Yerushalmi segment and a Bavli amud) stay inside *Shabbat* and are settled here. **237** lead to another tractate and wait for D-088. 12 references name no tractate and look like *Shabbat*, but the text shows that they do not mean it: 11 mean another tractate (25a in 1:4:4 is Chagigah 25a, 46a in 9:1:3 is Avodah Zarah 46a, 102a in 17:7:2 is Eruvin 102a) and one is a leaf of the Yerushalmi.
  - **Whole-page links on exact lines.** 364 links between JT Shabbat and Bavli Shabbat covered a whole amud. **301** now name the lines that hold the passage, and a further link widens from 82b:1 to 82b:1-4. Two whole-page links remain, 2a:1-7 (JT 1:1:2) and 82b:1-4 (JT 9:1:2), where the passage fills the page.
  - **60 links are dropped**, each with a reason: 29 name a wrong page, 20 are not parallels, and 11 repeat another link. Shabbat 144a and 157b had no other link and have no parallels now.
  - **17 new pairs, credited to him:**

    | JT Shabbat | Bavli Shabbat | | JT Shabbat | Bavli Shabbat |
    |---|---|---|---|---|
    | 1:1:2 | 3a:1-2 |  | 6:1:7 | 36a:1 |
    | 1:1:11 | 5b:9-10 |  | 6:6:2 | 65a:13 |
    | 1:9:4 | 19a:13 |  | 7:2:18 | 73b:5 |
    | 2:1:11 | 133a:10 |  | 7:2:44 | 75a:7 |
    | 2:3:2 | 27b:9 |  | 9:1:2 | 83b:4-5 |
    | 2:3:5 | 28b:10-11 |  | 11:1:4 | 97a:12-13 |
    | 2:3:6 | 28b:10 |  | 11:6:3 | 69a:3 |
    | 3:3:3 | 123a:8-9 |  | 12:3:5 | 103b:12 |
    | 4:1:9 | 49a:9 |  |  |  |

  - **Second witness on 22 pairs that Sefaria does not have:** 17 from *Yefeh Einayim* and 5 from *Tosefta Kifshutah*. As in D-081, he is never a second source on a pair that Sefaria links.
  - **25 references make no pair**, each with a code and a reason in `raw/guggenheimer/shabbat-pairs.json`.
  - **No *Yefeh Einayim* citation is lost.** His count on Shabbat stays 646. His 407 marks on existing pairs name an entry id, so 129 of them follow their link to its new id, and the lines of each narrowed link hold the line that he cites. One extra mark is gone: his comment on 90a:1 was also shown on 89b, because Sefaria's link to JT 9:5:2 ran over both pages, and it now names 90a:1 alone.
  - **Audit gate.** Nine new verified counterparts, 46 in all: 9b:6 ↔ JT 1:2:3 and 1:2:6, 107b:8 ↔ 2:5:4, 51b:10 ↔ 5:1:3, 54a:20-21 ↔ 5:3:4, 147a:1 ↔ 7:2:31, 106a:5 ↔ 7:2:39, 101b:2-6 ↔ 11:5:2 and 105a:10 ↔ 13:1:2. None of them is misaligned. One new verified alignment, 2 in all: 19a:8 ↔ JT 1:8:5, on setting out by boat before the Sabbath. The next segment, 1:8:6, on laying siege, opens with the same words and is linked to 19a:9. The exception holds for that neighbour only.
  - **Code for any live tractate.** `scripts/lib/liveReviewedPairs.ts` reads one `raw/guggenheimer/<tractate>-pairs.json` for each tractate and applies it through the lists of D-081. It runs in `buildData()` after span expansion, not inside `build-live-tractate-parallels.ts`, because `from` must be the ref that the reader showed. The audit gate covers every pair that it sets.
  - **Home preview.** Shabbat 39a:5 ↔ JT 3:3:6 replaces 39a:1-8 in the preview and in its deep link. The texts and the source line are unchanged. 149b:2 ↔ JT Bava Metzia 5:5:8 is not affected.
  - **Next (D-088).** The 237 references to other tractates, among them 7 to Berakhot (17a, 22a, 31b, 32a, 55a, 61a, 63b), 26 to Eruvin, 20 to Avodah Zarah, 19 to Pesachim, 17 to Yevamot and 16 to Beitzah. Then *Mareh HaPanim* on Shabbat (328 comments) and *Tosefta Kifshutah* on Shabbat (530 comments that name both Talmuds).
- **Totals:**
    - Guggenheimer **380** entries, and a second source on 62; *Yefeh Einayim* **968** (646 on Shabbat); *Tosefta Kifshutah* **2,002**; *Mareh HaPanim* **85**.
    - **54,741** parallels, 2,394 of them on Berakhot and 4,325 on Shabbat; **8,644** data files. `/updates` stays at 33/33 and 2/48.
    - 0 external and 0 data requests from `/`, across all four tabs, in English and in Hebrew.
- **Tests:** `tests/liveReviewedPairs.test.ts` checks that the five lists are built exactly, that he is credited only where Sefaria has no link, and that each narrowed link holds the line that *Yefeh Einayim* cites. **424/424** pass; typecheck and build are clean; `npm run audit:quality` reports 0 structural and symmetry issues and 0 gate violations, with 10 low / 4 misaligned pinned as before.
- **Reason:** More than half of the links inside Shabbat opened a whole page, so a reader could not see what was parallel. His notes say which passage is meant, and reading both texts gives the exact lines.

#### D-088: *JT Shabbat* and the other Bavli tractates

- **Date:** 2026-12-26
- **Extends:** D-029, D-080, D-081, D-083, D-087.
- **Decision:**
  - **What was read.** Guggenheimer's 237 references from JT Shabbat to other tractates, and all of Sefaria's **207** whole-page links from JT Shabbat to other Bavli tractates, 72 of which no note of his cites. 13 of the 237 are leaves of the Yerushalmi, so **224** references are to a Bavli page.
  - **Whole-page links.** **160** now name exact lines in both directions. **47** are dropped, each with a reason: 27 are not parallels, 18 name a wrong page and 2 repeat another link. No whole-page link is left from JT Shabbat to another tractate. The 71 links that already named lines are unchanged.
  - **28 new pairs, credited to him:**

    | JT Shabbat | Bavli | | JT Shabbat | Bavli |
    |---|---|---|---|---|
    | 1:1:7 | Eruvin 20b:8 |  | 2:5:6 | Sanhedrin 62a:9-13 |
    | 1:1:11 | Eruvin 98a:11 |  | 2:5:6 | Yevamot 6b:5-6 |
    | 1:1:11 | Ketubot 31b:2 |  | 4:2:3 | Beitzah 36a:14 |
    | 1:2:7 | Pesachim 106b:1 |  | 6:1:10 | Sotah 49b:6 |
    | 1:2:11 | Bava Metzia 33a:18 |  | 7:2:8 | Bava Kamma 85a:1-2 |
    | 1:3:8 | Bava Metzia 60a:6 |  | 7:2:8 | Niddah 33a:12 |
    | 1:3:9 | Moed Katan 7b:5 |  | 7:2:19 | Moed Katan 2b:3 |
    | 1:11:2 | Eruvin 103a:19-21 |  | 7:2:22 | Moed Katan 2b:6 |
    | 2:1:11 | Temurah 4b:13 |  | 8:1:9 | Menachot 104a:2-3 |
    | 2:1:12 | Yevamot 72b:4 |  | 9:1:5 | Avodah Zarah 47b:10 |
    | 2:1:13 | Yoma 88a:1 |  | 9:3:6 | Rosh Hashanah 31b:13-14 |
    | 2:3:6 | Beitzah 32a:5 |  | 11:6:3 | Horayot 8a:14 |
    | 2:3:6 | Beitzah 33a:6 |  | 13:3:4 | Sanhedrin 6b:4 |
    | 2:5:6 | Sanhedrin 35b:7 |  | 14:4:4 | Yoma 81a:1 |

    Two of them replace a Sefaria link with a wrong page: Pesachim 106b:1 (was 10a) and Yoma 88a:1 (was 87a). As in D-081, he gets no credit on a pair that Sefaria links.
  - **6 links to Bavli Berakhot.** Sefaria's links from JT Shabbat to Bavli Berakhot were not built. The six that he also cites are built now, as Sefaria's links: 1:2:11 ↔ 17a:11, 1:4:15 ↔ 22a:6, 2:6:12 ↔ 31b:15, 8:1:6 ↔ 55a:6, 10:6:2 ↔ 61a:17 and 19:1:4 ↔ 63b:4.
  - **New target type `yerushalmi-other`.** Berakhot is static, so a page of Bavli Berakhot shows the line of JT Shabbat from a snippet in `public/data/snippets/`, with one line of context on each side, and its card opens the live halakha. It mirrors `bavli-other` (D-026, D-029) and counts as Yerushalmi in badges, labels and filters. The texts are in `raw/jt-cache/`: six halakhot, Hebrew and English, without the footnotes.
  - **Left out: Berakhot 32a:6 ↔ JT Shabbat 7:2:4.** Both texts read one letter as another, but 32a exchanges alef and ayin, and the Yerushalmi exchanges he and chet. They are different traditions. The row is in `rejected`.
  - **28 references make no pair**, each with a code and a reason in `raw/guggenheimer/jt-shabbat-other-tractates.json`.
  - **Audit gate.** Ten new verified counterparts, 56 in all: Bava Batra 19a:13 ↔ 4:1:5 and 59a:6 ↔ 3:7:13-14, Bava Kamma 92b:4 ↔ 14:3:8, Eruvin 55b:17 ↔ 7:2:57 and 103a:14 ↔ 10:5:4, Yoma 66b:4 ↔ 10:5:4, Keritot 20b:5 ↔ 2:5:4, Yevamot 6b:14 ↔ 7:2:39, Sotah 49b:6 ↔ 6:1:10 and Berakhot 63b:4 ↔ 19:1:4. None is misaligned.
  - **What the audit can see.** It skips a pair when one text is not in its cache. The Hebrew of 81 Bavli pages is added for it in `raw/jt-cache/bavli-pages.json`; the build does not read that file. It also lacks 71 halakhot of JT Shabbat, on which 42 of these pairs sit. A trial with their text passes for all of them, and flags 7 older pairs inside Shabbat (17a:6, 47b:4, 65b:5, 99a:7, 100b:2, 124b:11, 140a:17-18). Those need a reading and a decision of their own, so the text is not added yet (TASKS.md).
  - **Deferred.** 6 more Sefaria links from JT Shabbat to Bavli Berakhot, which he does not cite (1:2:10 → 13a, 1:2:11 → 10b, 1:2:11 → 21a:13, 1:3:7 → 29a:6, 6:9:6 → 62b, 6:9:6-8 → 62b:6), and 188 from 31 other Yerushalmi tractates. They wait for a later decision. Then *Mareh HaPanim* on Shabbat (328 comments) and *Tosefta Kifshutah* on Shabbat (530 comments).
- **Totals:**
    - Guggenheimer **436** entries, and a second source on 62; *Yefeh Einayim* **968** (646 on Shabbat); *Tosefta Kifshutah* **2,002**; *Mareh HaPanim* **85**.
    - **54,705** parallels, 2,400 of them on Berakhot and 4,312 on Shabbat; **8,644** data files. `/updates` stays at 33/33 and 2/48.
    - 0 external and 0 data requests from `/`, across all four tabs, in English and in Hebrew.
- **Tests:** `tests/jtCrossPairs.test.ts` checks that the five lists are built exactly, that he is credited only on his own pairs, and that each link to Berakhot has its snippet, its labels and its reverse entry. **429/429** pass; typecheck and build are clean; `npm run audit:quality` reports 0 structural and symmetry issues and 0 gate violations, with 10 low / 4 misaligned pinned as before.
- **Reason:** Three of every four links from JT Shabbat to another tractate opened a whole page. Exact lines show what is parallel, and the links to Berakhot were missing on both sides.

#### D-089: The text that the audit could not see

- **Date:** 2026-12-26
- **Extends:** D-061, D-078, D-081, D-087, D-088.
- **Decision:**
  - **The gap.** `audit:quality` skips a pair when the text of one side is not in its cache. 71 halakhot of JT Shabbat and 81 amudim of Bavli Shabbat were missing, so 526 of the 3,444 pairs that the gate covers were never scored. Among them are at least 85 of the pairs set by hand in D-087 and 42 of D-088, although both decisions report an audit without violations.
  - **The text.** `raw/jt-cache/yerushalmi-shabbat-halakhot.json` and `raw/jt-cache/bavli-shabbat-amudim.json` hold the missing Hebrew lines. Only the audit reads them. They do not go into `raw/mh-cache/` or `raw/tk-cache/`, because the build reads those for its ±1 corrections and the data would change.
  - **Twenty older pairs are flagged, and none from D-088.** Each was read against both texts. All are true to their source and stay.
  - **Two anchors change.** 140a:17-18 ↔ JT 20:3:3 is now **140a:17**: the Yerushalmi speaks of drinking asafoetida water, and line 18 turns to soaking it. 140a:15-16 ↔ JT 20:3:2 is now **140a:15-18**, which takes in Rav Huna's ruling on soaking.
  - **The gate rule.** Until now a verified counterpart could be flagged for low overlap only (D-078). A pair may now hold both a counterpart and an alignment exception, but **only when the neighbour that matches better is itself linked to the same Bavli line**. The gate checks this against the built links. Two pairs need it: 17a:6 ↔ 1:4:3 (1:4:2 has its own link to 17a:6) and 124b:11 ↔ 17:5:2 (17:5:1 is the shared mishnah of 124b:9-11).
  - **14 new verified counterparts, 70 in all:** 17a:6 ↔ 1:4:3, 65b:5 ↔ 6:7:2, 124b:11 ↔ 17:5:2, 140a:17 ↔ 20:3:3, 105b:7 ↔ 2:5:4, 15b:1 ↔ 1:4:16, 20a:7 ↔ 1:11:7, 20a:9 ↔ 1:11:5, 38b:4 ↔ 4:3:3, 54b:13 ↔ 5:4:4, 65a:13 ↔ 6:6:2, 87b:1 ↔ JT Beitzah 2:1:2, 96a:5 ↔ 11:1:4 and 98a:4 ↔ 12:3:2. For 140a:17 no commentary that we hold names the page; it rests on Sefaria's link and on the reading of both texts.
  - **8 pairs with a verified alignment, in 15 rows (17 in all):** 17a:6, 47b:4 ↔ 3:8:2, 99a:7 ↔ 11:2:3, 100b:2 ↔ 11:4:2, 124b:11, 31b:10 ↔ 2:6:10, 38b:6 ↔ 3:2:2 and, in one direction, 156b:8-10 ↔ JT Beitzah 3:5:2. The neighbour is the mishnah, quotes it, or has its own link to the line.
  - **What is still not scored:** 259 pairs, 209 of them links to Midrash and 50 links to other tractates, nearly all from *Yefeh Einayim* on Shabbat.
  - **Next.** *Mareh HaPanim* on Shabbat (328 comments), then *Tosefta Kifshutah* on Shabbat (530 comments). *Pesachim* was checked for later: *Mareh HaPanim* has 145 comments there, on chapters 1-7 only, and *Tosefta Kifshutah* has 296 comments that name both Talmuds.
- **Totals:** unchanged at **54,705** parallels and **8,644** data files; Guggenheimer 436, *Yefeh Einayim* 968, *Tosefta Kifshutah* 2,002, *Mareh HaPanim* 85. 0 external and 0 data requests from `/`, across all four tabs, in English and in Hebrew.
- **Tests:** `tests/auditGate.test.ts` checks the new rule, the list of alignments, and that only two pairs hold both exceptions. **430/430** pass; typecheck and build are clean; `npm run audit:quality` reports 0 structural and symmetry issues and 0 gate violations, with 10 low / 4 misaligned pinned as before.
- **Reason:** A clean audit says nothing about pairs that it does not read.

#### D-090: *Mareh HaPanim* on Shabbat

- **Date:** 2026-12-27
- **Extends:** D-052, D-061, D-081, D-082, D-085, D-087, D-088, D-089.
- **Decision:**
  - **Every comment is read.** R' Moshe Margolies wrote 328 comments on JT Shabbat. Each has a place in `raw/mareh-hapanim/shabbat-pairs.json`, in the lists of D-085. No word filter was used, and none waits for a page.
  - **61 new pairs, credited to him:** 47 inside Shabbat and 14 to Avodah Zarah, Beitzah, Keritot, Menachot, Niddah, Pesachim, Sukkah and Yevamot. Each has exact lines and a reverse entry. No comment leads to Bavli Berakhot, so no snippet was needed.
  - **141 existing pairs and 10 existing Tosefta links get his mark.** He is an independent witness, so he counts on Sefaria's links too (D-085). He quotes each of the ten halakhot, and the quotation was found in the cached text. No Tosefta target is new (D-052).
  - **153 comments give no link:** 73 cite the Bavli for a ruling or a reading, 54 explain only the Yerushalmi, 24 are the closing line of a chapter, one compares a different question, and one names only a Tosefta that is not linked here.
  - **One anchor changes.** Sefaria's 47a:2 ↔ JT 3:7:13 is now **47a:2-3**. The Yerushalmi has the question on the pan of coals and its answer, the grains of incense, in one segment. A second pair on 47a:3 would be flagged as misaligned as well. The new lines are in `raw/guggenheimer/shabbat-pairs.json`, where D-087 set the old ones, so each link has one row.
  - **One pair is left out:** Eruvin 87b:20-21 ↔ JT 3:3:7. The line above it, 87b:19, is linked and has his mark, and the Yerushalmi has only two words on the straw.
  - **Four new verified counterparts, 74 in all:** 39a:3 ↔ 3:3:6, 121b:10 ↔ 7:2:32, Beitzah 29b:5 ↔ 7:2:37 and 78a:4 ↔ 8:1:14.
  - **Five looser pairs stay, and are listed in `TASKS.md`:** Yevamot 33b:6-8 ↔ 2:5:9, Beitzah 26b:16-17 ↔ 3:6:2, 51b:15 ↔ 5:4:7, 66a:9 ↔ 6:8:2 and 134a:10 ↔ 17:2:5. He sets the two rulings side by side, but the cases are not the same.
  - **Nothing else changes.** *Yefeh Einayim* stays at 646 on Shabbat with all its marks. JT Shabbat had no whole-page link left to narrow after D-088.
  - **Audit texts.** Keritot 16a and 16b and Avodah Zarah 28a are added to `raw/jt-cache/bavli-pages.json`, so every new pair is scored (D-089).
  - **Home preview.** He confirms 39a:5 ↔ 3:3:6, so its source line ends with "Mareh HaPanim 3:3", as in the reader (D-082). The rail counts three Talmud parallels on 39a.
  - **For D-091.** Four older Tosefta links seem to be one halakhah off: JT 1:1:2, 1:1:7 and 1:1:9 → 9:11 (9:10), and JT 7:2:44 → 9:18 (9:17). They are unchanged until both halakhot are read with *Tosefta Kifshutah*.
- **Totals:** **54,827** parallels (54,705 + 122) in **8,644** data files; *Mareh HaPanim* 207 entries (122 from JT Shabbat), Guggenheimer 436, *Yefeh Einayim* 968, *Tosefta Kifshutah* 2,002. `alsoAttestedBy` on **3,717** entries. Connections: 182 books, 4,326 edges, 36,877 connections (15,900 within a masechet). 0 external and 0 data requests from `/`, across all four tabs, in English and in Hebrew.
- **Tests:** new `tests/liveMarehHapanim.test.ts` settles all 328 comments, checks both directions of every pair and mark, and holds the *Yefeh Einayim* and Tosefta counts. **437/437** pass; typecheck and build are clean; `npm run audit:quality` reports 0 structural and symmetry issues and 0 gate violations, with 10 low / 4 misaligned pinned as before.
- **Reason:** *Mareh HaPanim* sets the Yerushalmi beside the Bavli on purpose, so his comments give pairs that no index has, and an independent witness for many that one has.

#### D-091: *Tosefta Kifshutah* on Shabbat

- **Date:** 2026-12-27
- **Extends:** D-032, D-034, D-052, D-061, D-081, D-084, D-086, D-087, D-089, D-090.
- **Decision:**
  - **Every comment that names both Talmuds is read.** Lieberman has 530 such comments on Tosefta Shabbat. Each has a place in `raw/tosefta-kifshutah/shabbat-pairs.json`, in the lists of D-084, and none waits for a page.
  - **37 new pairs, credited to him:** 35 inside Shabbat, Beitzah 19a:2-3 ↔ 2:7:4 and Gittin 54a:1-2 ↔ 3:1:12. Each has exact lines and a reverse entry.
  - **192 existing pairs get his mark** (170 inside Shabbat, 22 to other tractates). One is with Bavli Berakhot, 31b:15 ↔ 2:6:12, whose static snippet was there from D-088; both sides are marked.
  - **117 existing Tosefta links get his mark.** Each goes to the halakhah that he explains, from a passage that he sets beside it in that comment. No Tosefta target is new (D-052).
  - **249 comments give no new link or mark:** 85 cite a Yerushalmi passage in another tractate, 82 discuss a reading or an explanation, 55 are on pairs that name him already, 26 say that a clause is in one Talmud only, and one is not a parallel.
  - **Four Sefaria links to the Tosefta are corrected by name** (`REVIEWED_TOSEFTA_SNAPS`, D-086). JT Shabbat 1:1:2, 1:1:7 and 1:1:9 go to 9:10 (half a dried fig), not 9:11 (cutting hair). JT 7:2:44 goes to 9:17 (laundering and wringing), not 9:18 (sorting and grinding). They stay Sefaria's links. The ±1 gate of D-034 is unchanged, and Bavli 94b:9 keeps its link to 9:11, which is right there.
  - **A pinned row may name the words it rests on.** The four segments miss the score that D-086 asks for, mostly because they are long. For such a row the build checks the quoted words: they must be in the segment and in the new halakhah, must not be in the old one, and the score must still rise. Rows without a quotation keep the limits of D-086. JT 1:1:2 is the weakest: it only mentions the case, and the baraita itself is in 1:1:3, which was already linked to 9:10.
  - **Four new verified counterparts, 78 in all:** 52b:3 ↔ 5:1:6, 54a:11 ↔ 5:3:2, 57b:12 ↔ 6:1:5 and 59b:3 ↔ 6:1:6.
  - **One new alignment exception, 19 rows in all:** 123b:8 ↔ 17:1:4, in both directions. 17:1:4 lists the three vessels that were first permitted. 17:1:3 tells how the rest were, matches better, and is linked to the same line.
  - **6a:9 ↔ 1:1:23 stays as it is.** It covers only the heading of the baraita on the four domains. The lines that he compares, 6a:10-12, are a pair of their own, so the approved *Yefeh Einayim* entry on 6a:9 is untouched.
  - **Six looser pairs stay, and are listed in `TASKS.md`:** 69a:7 ↔ 11:6:3, 114b:3 ↔ 15:3:6, 142a:13 ↔ 18:1:5, 53b:2-3 ↔ 5:4:2, 103a:3 ↔ 12:1:8 and Beitzah 19a:2-3 ↔ 2:7:4.
  - **Nothing else changes.** *Yefeh Einayim* stays at 646 on Shabbat with all its marks. The Home preview is the same.
  - **Audit texts.** Beitzah 19a and Gittin 54a are added to `raw/jt-cache/bavli-pages.json`, so every new pair is scored (D-089).
  - **For Pesachim.** `scripts/fetch-shabbat-ye-texts.ts` has a `pesachim` group of 63 requests: 6 chapters of JT with Guggenheimer's notes, 7 chapters of *Mareh HaPanim* and 50 Bavli amudim.
- **Totals:** **54,901** parallels (54,827 + 74) in **8,644** data files; *Tosefta Kifshutah* 2,076 entries, *Mareh HaPanim* 207, Guggenheimer 436, *Yefeh Einayim* 968; Tosefta links 11,764. `alsoAttestedBy` on **4,018** entries. Connections: 182 books, 4,326 edges, 36,914 connections (15,935 within a masechet). 0 external and 0 data requests from `/`, across all four tabs, in English and in Hebrew.
- **Tests:** new `tests/liveToseftaKifshutah.test.ts` settles all 530 comments, checks both directions of every pair and mark and the four corrected links, and holds the *Yefeh Einayim* and Tosefta counts. **445/445** pass; typecheck and build are clean; `npm run audit:quality` reports 0 structural and symmetry issues and 0 gate violations, with 10 low / 4 misaligned pinned as before.
- **Reason:** Lieberman sets the two Talmuds side by side for each halakhah of the Tosefta, so his comments confirm many pairs and add those that no index has.

#### D-092: *Mareh HaPanim* and *Tosefta Kifshutah* on Pesachim

- **Date:** 2026-12-27
- **Extends:** D-052, D-061, D-081, D-084, D-085, D-088, D-089, D-090, D-091.
- **Decision:**
  - **Every comment is read.** *Mareh HaPanim* has 145 comments on JT Pesachim (chapters 1-7; Sefaria has none on 8-10), and Lieberman has 296 comments on Tosefta Pesachim that name both Talmuds. Each has a place in `raw/mareh-hapanim/pesachim-pairs.json` or `raw/tosefta-kifshutah/pesachim-pairs.json`.
  - **80 new pairs with exact lines:** 32 credited to *Mareh HaPanim* and 48 to *Tosefta Kifshutah*. 72 are inside Pesachim. The other 8 lead to Berakhot (2), Sanhedrin (2), Shabbat, Moed Katan, Menachot and Yoma.
  - **80 whole-page links get exact lines,** 32 by *Mareh HaPanim* and 48 by *Tosefta Kifshutah*. They stay Sefaria's links. 112 whole-page links inside Pesachim remain (192 before) and wait for the Guggenheimer pass.
  - **Marks.** 24 other pairs get the mark of *Mareh HaPanim*, 52 that of *Tosefta Kifshutah*, and 31 existing Tosefta links that of *Tosefta Kifshutah*. No Tosefta target is new (D-052).
  - **190 comments give no new link or mark:** 63 of *Mareh HaPanim* and 127 of *Tosefta Kifshutah* (34 of these are on pairs that name him already).
  - **A commentary on a live Yerushalmi tractate may reach Bavli Berakhot.** 47b:5 ↔ JT 1:1:15 and 9a:23-24 ↔ JT 5:1:7 are built like the Sefaria links of D-088: the Berakhot side opens a static snippet from `raw/jt-cache/`. `buildBerakhotRows()` in `scripts/lib/jtCrossPairs.ts` serves both.
  - **Nine new verified counterparts, 87 in all:** Pesachim 6b:12 ↔ 2:2:5, 29a:2 ↔ 2:2:12, 33a:9-11 ↔ 1:4:7, 45b:12 ↔ 3:2:2, 48b:10 ↔ 3:4:2, 63b:13-15 ↔ 5:4:5, 64a:4 ↔ 5:4:4, 64b:12 ↔ 5:5:4 and 70a:1 ↔ 6:4:2.
  - **Five pairs with an alignment exception, 28 rows in all:** 8a:1 ↔ 1:1:3 (the neighbour 1:1:4 is linked to the same line), and 73b:2-3 ↔ 7:9:2, 82b:12-13 ↔ 7:9:2, 96a:4-5 ↔ 9:5:2 and 98a:4-6 ↔ 9:7:2, whose neighbour is the mishnah that both passages discuss. 82b:12-13 needs the row in one direction only.
  - **Left out:** 45b:17 ↔ 2:6:3. The Bavli asks when spoiled bread must still be removed, and the Yerushalmi speaks of a poultice that has gone bad.
  - **Two comments wait, and nothing is guessed.** *Mareh HaPanim* 4:3:2:1 names only a chapter of Avodah Zarah, and *Tosefta Kifshutah* 2:21:1 needs Menachot 23b, which is not cached.
  - **One older row follows its link.** The *Tosefta Kifshutah* list on Berakhot names Pesachim 99b ↔ JT 10:1:2. That link now covers 99b:2-5, so the row does too.
  - **Six looser pairs stay, and are listed in `TASKS.md`** with two Sefaria links that look off by some lines and one link that is given twice.
  - **Audit texts.** `raw/jt-cache/` has 64 more amudim and 22 halakhot of Pesachim, and `bavli-pages.json` has 15 more pages (101), so every new and narrowed pair is scored (D-089).
  - **Fetch.** `scripts/fetch-shabbat-ye-texts.ts` has a `pesachim-cross` group: the pages of other tractates that the three commentaries cite on Pesachim or that Sefaria links to it.
- **Totals:** **55,061** parallels (54,901 + 160) in **8,646** data files (two new snippets); *Tosefta Kifshutah* 2,172 entries, *Mareh HaPanim* 271, Guggenheimer 436, *Yefeh Einayim* 968; Tosefta links 11,764. `alsoAttestedBy` on **4,298** entries. Connections: 182 books, 4,327 edges, 36,994 connections (16,007 within a masechet). 0 external and 0 data requests from `/`, across all four tabs, in English and in Hebrew.
- **Tests:** new `tests/livePesachimCommentaries.test.ts` settles both lists, checks both directions of every pair, narrowed link and mark, the two Berakhot snippets and what is left out, and holds the *Yefeh Einayim* and Tosefta counts. **457/457** pass; typecheck and build are clean; `npm run audit:quality` reports 0 structural and symmetry issues and 0 gate violations, with 10 low / 4 misaligned pinned as before.
- **Reason:** Both commentaries set the two Talmuds side by side, so they give exact lines where the index has only a page, and add pairs that it does not have.

#### D-093: Guggenheimer inside Pesachim

- **Date:** 2026-12-27
- **Extends:** D-052, D-081, D-087, D-089, D-092.
- **Decision:**
  - **Every reference is read.** His notes on JT Pesachim name 246 pairs of a Yerushalmi segment and an amud of Bavli Pesachim. These, and all 112 whole-page Sefaria links that were left inside Pesachim, have a place in `raw/guggenheimer/pesachim-pairs.json`.
  - **85 whole-page links get exact lines, and 27 are dropped.** They stay Sefaria's links. No link inside Pesachim opens a whole page any more (192 before D-092).
  - **28 links dropped, each with a code and a reason:** 13 `wrong-page`, 8 `duplicate`, 7 `not-a-parallel`. The 28th is 59a:1 ↔ 5:1:6, which repeats 59a:1 ↔ 5:1:6-7. The marks of *Tosefta Kifshutah* and *Mareh HaPanim* are on the link that stays.
  - **12 Sefaria links move to the lines that match:** 9a:11 ↔ 1:3:4, 29a:12 ↔ 1:4:7, 20b:16-18 ↔ 1:8:7, 27b:10-12 ↔ 2:1:15, 42b:4-6 ↔ 3:1:5, 61a:8-10 ↔ 5:3:2, 62b:8-11 ↔ 5:3:5, 118a:2-3 ↔ 5:7:2, 74a:6-7 ↔ 7:1:7, 84b:4 ↔ 7:2:7, 81b:22 ↔ 7:8:2 and 93b:14 ↔ 9:2:2. The last was a *Tosefta Kifshutah* pair in D-092, and is now Sefaria's link with his mark.
  - **10 new pairs credited to him:** 15a:2 ↔ 1:6:2, 38b:2-4 ↔ 2:4:9, 58a:3-5 ↔ 5:1:2, 74a:2 ↔ 7:2:2, 75a:4-9 ↔ 7:2:3, 16b:7-9 ↔ 7:5:4, 16b:7-9 ↔ 7:7:9, 84b:5-7 ↔ 7:10:2, 86b:1-2 ↔ 7:13:3 and 88b:7 ↔ 8:2:2. Where his printed page is wrong, `citedAs` keeps it.
  - **13 second-witness marks,** only on pairs that Sefaria does not have. He may now be second witness on a *Mareh HaPanim* pair too, as on those of *Yefeh Einayim* and *Tosefta Kifshutah*. On a pair that Sefaria links he gets no mark, also where its link runs over two amudim.
  - **24 references make no pair:** 14 `duplicate`, 5 `background`, 4 `wrong-page`, 1 `not-a-parallel`.
  - **The two comments that waited in D-092 are settled.** *Tosefta Kifshutah* 2:21:1 gives the pair Menachot 23b:20-22 ↔ JT 2:4:10. *Mareh HaPanim* 4:3:2:1 is a mark on Sefaria's Avodah Zarah 14b:11 ↔ JT 4:3:2-4.
  - **Six new verified counterparts, 93 in all:** Pesachim 35b:1 ↔ 2:7:6, 48b:10 ↔ 3:4:3, 43a:8 ↔ 3:5:2, 74a:2-4 ↔ 7:1:2, 66b:10 ↔ 7:4:3 and 115a:1-2 ↔ 10:3:2.
  - **One pair with an alignment exception, 30 rows in all:** 55a:6-7 ↔ 4:6:2, in both directions. The neighbour 4:6:1 is the mishnah that both passages discuss.
  - **Found, not built:** 65b:1 ↔ 5:8:3 is a clear match that no source gives. It is listed in `TASKS.md`.
  - **Fetch.** The `pesachim-cross` group also takes Menachot 23a, 23b and 24a. `raw/jt-cache/bavli-pages.json` has two more pages (103).
- **Totals:** **55,019** parallels (55,061 − 42) in **8,646** data files. The dropped links take away more entries than the new pairs add, and six links that ran over to a second amud lose the margin entry there. Guggenheimer 456 entries, *Tosefta Kifshutah* 2,172, *Mareh HaPanim* 271, *Yefeh Einayim* 968; Tosefta links 11,764. `alsoAttestedBy` on **4,324** entries. Connections: 182 books, 4,327 edges, 36,976 connections (15,988 within a masechet). 0 external and 0 data requests from `/`, across all four tabs, in English and in Hebrew.
- **Tests:** `tests/liveReviewedPairs.test.ts` now holds Shabbat and Pesachim to the same rules, checks that no link inside Pesachim is on a whole page, and pins the corrected Sefaria lines. `tests/livePesachimCommentaries.test.ts` checks that no comment waits. **465/465** pass; typecheck and build are clean; `npm run audit:quality` reports 0 structural and symmetry issues and 0 gate violations, with 10 low / 4 misaligned pinned as before.
- **Reason:** A link to a whole page does not show where the parallel is. His notes, read against both texts, give the lines and show which links are wrong.

#### D-094: Guggenheimer from Yerushalmi Pesachim to the other Bavli tractates

- **Date:** 2026-12-27
- **Extends:** D-052, D-081, D-087, D-088, D-092, D-093.
- **Decision:**
  - **Every reference is read.** His notes on JT Pesachim name 148 pairs of a Yerushalmi segment and an amud of another tractate. These, and all 132 whole-page Sefaria links from JT Pesachim to another tractate, have a place in `raw/guggenheimer/jt-pesachim-other-tractates.json`.
  - **107 whole-page links get exact lines, and 25 are dropped:** 13 `wrong-page`, 11 `not-a-parallel`, 1 `duplicate`. The links stay Sefaria's. No whole-page link is left from JT Pesachim to another tractate.
  - **13 exact Sefaria links move to the lines that match:** Zevachim 117b:2-4 ↔ 2:4:9, Bekhorot 2a:12 ↔ 4:3:5, Avodah Zarah 16a:4 ↔ 4:3:6, Nedarim 43a:8 ↔ 4:9:5, Zevachim 8a:13-14 ↔ 5:2:4, Zevachim 37a:3-8 ↔ 5:6:2, Eruvin 17b:10-13 ↔ 6:1:19, Shabbat 133b:2-3 ↔ 6:5:6, Nedarim 35b:4-6, Sotah 27b:1 and Yevamot 12b:7 ↔ 8:1:2, Yevamot 71a:16 ↔ 8:6:3 and Yevamot 71b:10-11 ↔ 8:8:9.
  - **21 new pairs credited to him.** In 7 of them the passage is not on the page that he prints, and `citedAs` keeps the printed page.
  - **He is second witness on no pair.** Every pair that he cites and that stood already is one that Sefaria has. A link of Sefaria that runs over two amudim counts as Sefaria's on both: 4:3:2 now names Avodah Zarah 15a:1, and 6:4:2 names Chagigah 8a:1-2.
  - **13 references make no pair:** 9 `background`, 3 `duplicate`, 1 `wrong-page`.
  - **Bavli Berakhot.** Sefaria's links from 2:5:4 (38b:9-13), 3:1:11 (38b:7), 3:8:4 (45a:5) and 7:1:8 (19a:12) are built both ways with a static snippet, as in D-088. 9a:23-24 ↔ 5:1:7 was credited to *Mareh HaPanim* in D-092, but Sefaria has a link to 9a:24; it is now Sefaria's, with *Mareh HaPanim* and *Tosefta Kifshutah* as witnesses. 10b:6-8 ↔ 9:1:6 is his own pair, since Sefaria's link leads from 9:1:5. Not built: 27b from 5:1:5, which only names the first and last words of a story in JT Berakhot 4:1, and 52a from 10:2:3, where the matter is on 51b.
  - **One reader for all live tractates.** `scripts/lib/jtCrossPairs.ts` takes each `raw/guggenheimer/jt-<tractate>-other-tractates.json`. The Shabbat result is unchanged.
  - **Eight new verified counterparts, 101 in all:** Chullin 6a:6 ↔ 1:1:15, Chullin 129a:7 ↔ 2:2:7, Moed Katan 9a:23-24 ↔ 3:7:6, Nedarim 43a:8 ↔ 4:9:5, Meilah 7a:1-2 ↔ 5:3:3, Zevachim 60a:9 ↔ 5:8:3, Yevamot 33b:12 ↔ 8:1:2 and Zevachim 100b:1-2 ↔ 8:8:2. The alignment rows stay at 30.
  - **Marks.** The marks of the other commentaries follow their links, and six *Yefeh Einayim* rows follow the new ids. One *Mareh HaPanim* mark less stands in the margin, since 6:4:2 no longer has an entry on two amudim.
  - **Found, not built:** 65b:1 ↔ 5:8:3 still has no source, and a test holds that it is not built. Sefaria's 94b:11 ↔ 6:1:19 may be off by a few lines. Both are in `TASKS.md`.
  - **Texts.** `raw/jt-cache/` has five more halakhot of JT Pesachim in Hebrew and English (2:5, 3:1, 3:8, 7:1, 9:1), and `bavli-pages.json` has 68 more pages (171).
- **Totals:** **55,014** parallels (55,019 − 5) in **8,651** data files (five new snippets). Guggenheimer 498 entries, *Tosefta Kifshutah* 2,172, *Mareh HaPanim* 269, *Yefeh Einayim* 968; Tosefta links 11,764. `alsoAttestedBy` on **4,323** entries. Connections: 182 books, 4,326 edges, 36,976 connections (15,988 within a masechet). 0 external and 0 data requests from `/`, across all four tabs, in English and in Hebrew.
- **Tests:** `tests/jtCrossPairs.test.ts` holds JT Shabbat and JT Pesachim to the same rules, and checks the links over two amudim, the Berakhot links and what is left out. **473/473** pass; typecheck and build are clean; `npm run audit:quality` reports 0 structural and symmetry issues and 0 gate violations, with 10 low / 4 misaligned pinned as before.
- **Reason:** A link to a whole page does not show where the parallel is. With this pass the three commentaries on Pesachim are done, and no direct link from JT Pesachim to the Bavli opens a whole page.

#### D-095: Guggenheimer inside Eruvin

- **Date:** 2026-12-27
- **Extends:** D-052, D-081, D-087, D-089, D-093.
- **Decision:**
  - **Every reference is read.** His notes on JT Eruvin name 234 pairs of a Yerushalmi segment and an amud of Eruvin. These, and all 216 whole-page Sefaria links inside Eruvin, have a place in `raw/guggenheimer/eruvin-pairs.json`. Nine more references name pages that Eruvin does not have, so they belong to other books.
  - **194 whole-page links get exact lines.** They stay Sefaria's. No link inside Eruvin opens a whole page any more. 6:10:3 moves from 75a to the next amud, 75b:11, where the saying of R. Elazar stands.
  - **24 links are dropped:** 11 `not-a-parallel`, 9 `duplicate`, 4 `wrong-page` (53b from 3:4:5, 37b from 3:5:4, 28b from 7:10:2, 97b from 8:8:3). Three of the 24 had exact lines: 3:9:2 ↔ 11b:19-20, 7:1:6 ↔ 76b:12-14 and 10:14:6 ↔ 14b:10.
  - **19 exact Sefaria links move to the lines that match:** 2:1:3 and 10:13:4 (104b:5), 3:1:4 (27b:15-16), 3:4:5 (17b:10-13), 3:7:2 (38a:7-8), 4:7:2 (51a:4), 5:1:10 (55a:10-12), 5:1:18 (55b:8-10), 5:8:2 (51a:18), 6:2:5 and 6:4:2-4 (69a:1-2), 6:5:2 (71b:3-8), 6:7:2 (72b:14), 6:8:4 (71b:10-11), 6:8:6 (66b:7), 7:1:6 (77b:3-9), 7:10:3 (80a:23-25), 8:8:5 (86b:9-14) and 8:9:4 (88b:11-14).
  - **Ten margin entries go with their links.** Sefaria's range ran over to a second amud or a second segment, and the exact lines replace the whole range, as in D-087. One of them, 12a from 1:2:2, had a mark of *Tosefta Kifshutah*; the mark stays on 11b:27-28.
  - **16 new pairs credited to him.** In 4 of them the passage is not on the page that he prints, and `citedAs` keeps the printed page: 14b:5-9 ↔ 1:5:4 (14a), 51b:6-7 ↔ 4:8:2 (52a), 87b:17 ↔ 8:8:3 (97b) and 103a:3 ↔ 10:12:2 (102b).
  - **He is second witness on no pair.** Every pair that he cites and that stood already is one that Sefaria has.
  - **39 references make no pair:** 21 `background`, 10 `duplicate`, 7 `wrong-page` (leaves of the Yerushalmi), 1 `not-a-parallel`.
  - **Nine new verified counterparts, 110 in all:** 10b:20 ↔ 1:1:8, 40b:6 ↔ 3:10:2, 68b:5 ↔ 6:3:2, 49a:10-11 ↔ 6:8:8, 77a:14-15 ↔ 7:1:5, 88a:9 ↔ 8:3:2 (the loosest: the two texts rule differently), 86b:2 ↔ 8:8:2, 88a:3-6 ↔ 8:8:3 and 98a:13-14 ↔ 10:3:3.
  - **Five pairs with an alignment exception, 40 rows in all:** 3a:4 ↔ 1:1:2, 16b:27 ↔ 1:10:3, 71b:11 ↔ 6:8:3, 89a:14-16 ↔ 9:1:2 and 102b:15 ↔ 10:12:2.
  - **Bavli Berakhot:** no link in this pass lands on it, so no snippet is added.
  - **Found, not built:** five parallels that neither Sefaria nor Guggenheimer names (14a:7-8 ↔ 1:3:3, 55b:15 ↔ 3:4:5, 39b:5-6 ↔ 3:9:2, 51a:17-18 ↔ 4:8:2, 89a:14-16 ↔ 9:1:3). They are in `TASKS.md`, and a test holds that they are not built. Pesachim 65b:1 ↔ JT Pesachim 5:8:3 and Shabbat 94b:11 ↔ JT Pesachim 6:1:19 stay as they were.
  - **Texts for the audit.** `raw/jt-cache/bavli-eruvin-amudim.json` (55 amudim) and `yerushalmi-eruvin-halakhot.json` (33 halakhot) hold the Hebrew lines that no other cache has. Only `audit:quality` reads them, so every pair inside Eruvin is scored.
  - **Fetch.** `scripts/fetch-shabbat-ye-texts.ts` has an `eruvin-yoma-sukkah` group of 521 requests. It takes the chapters and the pages that Sefaria links first, then the 226 pages that the commentaries cite, which `scripts/lib/commentaryCitations.ts` finds in their text. The run on the Mac is complete.
- **Totals:** **54,988** parallels (55,014 − 26) in **8,650** data files (Eruvin 5b has no link any more). Guggenheimer 530 entries, *Tosefta Kifshutah* 2,172, *Mareh HaPanim* 269, *Yefeh Einayim* 968; Tosefta links 11,764. `alsoAttestedBy` on **4,322** entries. Connections: 182 books, 4,326 edges, 36,968 connections (15,980 within a masechet). 0 external and 0 data requests from `/`, across all four tabs, in English and in Hebrew.
- **Tests:** `tests/liveReviewedPairs.test.ts` holds Eruvin to the rules of Shabbat and Pesachim, and checks the corrected lines, the pages printed otherwise, the marks of *Tosefta Kifshutah* and what is not built. `tests/commentaryCitations.test.ts` covers the citation finder. **489/489** pass; typecheck and build are clean; `npm run audit:quality` reports 0 structural and symmetry issues and 0 gate violations, with 10 low / 4 misaligned pinned as before.
- **Reason:** A link to a whole page does not show where the parallel is. The method of D-087 and D-093 needs only one new file for a new tractate.

#### D-096: Guggenheimer from Yerushalmi Eruvin to the other Bavli tractates

- **Date:** 2026-12-27
- **Extends:** D-052, D-081, D-087, D-088, D-094, D-095.
- **Decision:**
  - **Every reference is read.** His notes on JT Eruvin have 49 references to a page of another tractate. These, and all 46 whole-page Sefaria links from JT Eruvin to another tractate, have a place in `raw/guggenheimer/jt-eruvin-other-tractates.json`.
  - **42 whole-page links get exact lines, and 4 are dropped:** 3 `not-a-parallel` (Avodah Zarah 39b from 3:1:6, Yoma 26b from 5:1:15, Bava Metzia 74b from 7:10:2) and 1 `wrong-page` (Shabbat 24b from 2:1:7). The links stay Sefaria's. No whole-page link is left from JT Eruvin to another tractate.
  - **Beitzah 37b.** D-095 dropped Eruvin 37b from 3:5:4 as a wrong page. The passage is on Beitzah 37b:5-10, and Sefaria's whole-page link there now names those lines.
  - **4 exact Sefaria links move to the lines that match:** Beitzah 17a:5 → 17b:10 (4:1:4), Bava Kamma 106b:7 → 106b:17 (7:6:3), Kiddushin 26a:11 → 26a:12 (7:10:2) and Gittin 79a:21 → 79a:1-3 (10:6:4-6). One is dropped as a `duplicate`: Shabbat 130b:3 from 6:8:7, since the matching lines, 130b:7-8, are linked.
  - **8 new pairs credited to him:** Shabbat 6a:16 and 117a:6 ↔ 1:1:23, Pesachim 109b:3 ↔ 1:5:4, Sukkah 24b:13 ↔ 2:1:7 (he prints Shabbat 24b, kept in `citedAs`), Bava Kamma 54b:20-21 ↔ 3:1:4, Shabbat 8b:14 ↔ 7:2:2, Shabbat 100a:3 ↔ 7:3:2 and Avodah Zarah 12a:10 ↔ 8:9:4.
  - **He is second witness on no pair.**
  - **12 references make no pair:** 10 `background` (leaves of the Yerushalmi, Tosafot and other books), 1 `wrong-page`, 1 `duplicate`.
  - **Bavli Berakhot.** Sefaria's links from 3:1:8 (35b:16 and 44a:3), 3:4:5 (54b:4) and 5:1:4 (64a:7-8, widened from 64a:7) are built both ways with a static snippet, as in D-088.
  - **Five new verified counterparts, 115 in all:** Chullin 29a:4-5 ↔ 1:1:4, Chullin 141a:20 ↔ 1:6:4 (the sentence ends on 141b:1), Berakhot 54b:4 ↔ 3:4:5, Beitzah 4b:12 ↔ 3:9:3 and Shabbat 117b:10 ↔ 6:7:4. The alignment rows stay at 40.
  - **Marks.** The two *Yefeh Einayim* marks on narrowed links follow the new ids (Shabbat 99b:6-7 and 117b:10).
  - **As they were:** Pesachim 65b:1 ↔ JT Pesachim 5:8:3 and the five Eruvin parallels without a source are not built. Shabbat 94b:11 ↔ JT Pesachim 6:1:19 and Eruvin 88a:9 ↔ 8:3:2 stand. A test holds each.
  - **Texts.** `raw/jt-cache/` has three halakhot of JT Eruvin in Hebrew and English (3:1, 3:4, 5:1), and `bavli-pages.json` has 25 more pages (196).
- **Totals:** **55,001** parallels (54,988 + 13) in **8,653** data files (three new snippets). Guggenheimer 546 entries, *Tosefta Kifshutah* 2,172, *Mareh HaPanim* 269, *Yefeh Einayim* 968; Tosefta links 11,764. `alsoAttestedBy` on **4,322** entries. Connections: 182 books, 4,327 edges, 36,975 connections (15,980 within a masechet). 0 external and 0 data requests from `/`, across all four tabs, in English and in Hebrew.
- **Tests:** `tests/jtCrossPairs.test.ts` holds JT Eruvin to the rules of JT Shabbat and JT Pesachim, and checks the corrected lines, Beitzah 37b, Sukkah 24b, the *Yefeh Einayim* marks and the pairs that must stay as they were. **500/500** pass; typecheck and build are clean; `npm run audit:quality` reports 0 structural and symmetry issues and 0 gate violations, with 10 low / 4 misaligned pinned as before.
- **Reason:** A link to a whole page does not show where the parallel is. With this pass, Guggenheimer on JT Eruvin is read in full.

#### D-097: *Mareh HaPanim* and *Tosefta Kifshutah* on Eruvin

- **Date:** 2026-12-27
- **Extends:** D-052, D-081, D-090, D-091, D-092, D-095.
- **Decision:**
  - **Every comment is read.** All 212 comments of *Mareh HaPanim* on JT Eruvin, and the 286 comments of *Tosefta Kifshutah* on Eruvin that name both Talmuds, have a place in `raw/mareh-hapanim/eruvin-pairs.json` and `raw/tosefta-kifshutah/eruvin-pairs.json`.
  - **51 new pairs:** 37 credited to *Mareh HaPanim* and 14 to *Tosefta Kifshutah*. Three lead out of the tractate: Gittin 60b:7-8 ↔ 6:7:5, Gittin 65a:6 ↔ 7:6:3 and Niddah 51b:3-5 ↔ 9:4:5. None leads to Bavli Berakhot, so no snippet was added.
  - **Second source:** 185 marks on other pairs (96 and 89) and 32 on existing Tosefta links. *Tosefta Kifshutah* also confirms 6 of the new pairs of *Mareh HaPanim*. No link was narrowed, since D-095 and D-096 left no whole-page link, and Guggenheimer gets no mark.
  - **JT 1:3:3 ↔ 14a:7-8 is built.** D-095 left it out because no source named it. *Mareh HaPanim* 1:3:3:1 cites the baraita of 14a on 1:3:3. The other four parallels (3:4:5, 3:9:2, 4:8:2, 9:1:3) still have no source and stay guarded.
  - **Ten new verified counterparts, 125 in all:** 5b:1 ↔ 1:6:3, 8a:13 ↔ 1:1:20, 22b:1 ↔ 8:8:4, 55b:12-13 ↔ 5:1:5, 76b:5 ↔ 7:1:4, 78a:15-16 ↔ 7:1:6, 80b:9-12 ↔ 7:7:2, 95a:6-7 ↔ 9:4:4, 99a:14 ↔ 10:5:3 and 102b:6 ↔ 10:11:2.
  - **Four pairs with alignment exceptions, 48 rows in all:** 38b:3 ↔ 3:8:3, 77b:6-7 ↔ 7:2:3, 85b:11 ↔ 8:4:2 and 87a:13 ↔ 8:7:2. Each is flagged from both sides, and each row names the neighbour that scores better.
  - **Left out:** 18a:8 ↔ 2:4:4 (*Tosefta Kifshutah* 1:12:1). The line before it is already linked to the same segment and fits better.
  - **Waiting:** *Mareh HaPanim* 7:1:1:1, from 7:1:2 to Bava Batra 20a, which is not in the local cache.
  - **As they were:** Pesachim 65b:1 ↔ JT Pesachim 5:8:3 is not built. Shabbat 94b:11 ↔ JT Pesachim 6:1:19 and Eruvin 88a:9 ↔ 8:3:2 stand. A test holds each.
  - **Texts.** `bavli-pages.json` has one more page, Gittin 60b (197).
- **Totals:** **55,103** parallels (55,001 + 102) in **8,655** data files. Guggenheimer 546 entries, *Tosefta Kifshutah* 2,200, *Mareh HaPanim* 343, *Yefeh Einayim* 968; Tosefta links 11,764. `alsoAttestedBy` on **4,664** entries. Connections: 182 books, 4,328 edges, 37,026 connections (16,028 within a masechet). 0 external and 0 data requests from `/`, across all four tabs, in English and in Hebrew.
- **Tests:** `tests/liveEruvinCommentaries.test.ts` checks both lists as built, the second witnesses, JT 1:3:3 and the guarded pairs. Five older test files follow the new marks and counts. **510/510** pass; typecheck and build are clean; `npm run audit:quality` reports 0 structural and symmetry issues and 0 gate violations, with 10 low / 4 misaligned pinned as before.
- **Reason:** With this pass, Eruvin is read in full against Guggenheimer, *Mareh HaPanim* and *Tosefta Kifshutah*, as Shabbat and Pesachim are.

#### D-098: All of *Yoma* in one pass

- **Date:** 2026-12-27
- **Extends:** D-052, D-081, D-087, D-088, D-090, D-091, D-092, D-097.
- **Decision:**
  - **One pass for a tractate.** Guggenheimer inside the tractate, Guggenheimer to the other tractates, *Mareh HaPanim* and *Tosefta Kifshutah* are read and built together. Clear gate rows go straight into the build when `audit:quality` reports no violation. Only real close calls wait for approval.
  - **Whole pages.** All 265 whole-page Sefaria links on JT Yoma are settled: 147 inside the tractate (136 on exact lines, 11 dropped) and 118 to other tractates (104 and 14). None is left. The lists are `raw/guggenheimer/yoma-pairs.json` and `raw/guggenheimer/jt-yoma-other-tractates.json`.
  - **Exact links.** 23b:4 ↔ 2:1:3 is now 23b:4-6. Three are dropped: 57a:10 ↔ 4:1:6 (not a parallel), 46b:11 ↔ 4:6:6 (the line that closes the chapter) and 39a:15 ↔ 6:3:2-7 (6:3:5 is linked to 39a:15-17).
  - **Fifteen links moved to the page that has the matter,** such as 3:6:2 from 71a to 32a:9, 5:4:7 from 37a to 57a:7-10 and 8:7:4 from 86b to 86a:6-8. A test lists them all.
  - **20 new pairs credited to Guggenheimer:** 11 inside Yoma and 9 to other tractates. Three differ from the printed page: 7:2:4 ↔ 71a:1 (70b), 7:3:8 ↔ 73b:1-2 (73a) and 2:4:2 ↔ Chagigah 17a:8 (Megillah 17a). Berakhot 32a:8 ↔ 8:7:9 has a static snippet. He gets no second-witness mark.
  - **55 new pairs from the commentaries:** 34 credited to *Mareh HaPanim* (all 150 comments read) and 21 to *Tosefta Kifshutah* (the 201 comments that name both Talmuds). Seven lead out of the tractate, to Shevuot, Keritot and Zevachim. The lists are `raw/mareh-hapanim/yoma-pairs.json` and `raw/tosefta-kifshutah/yoma-pairs.json`.
  - **Second source:** 112 marks on pairs (58 and 54) and 36 on existing Tosefta links. No comment waits for a page.
  - **Nineteen new verified counterparts, 144 in all:** Yoma 12b:1 ↔ 3:6:6, 12b:9 ↔ 3:6:4, 18a:11 ↔ 1:3:4, 19b:12 ↔ 1:7:2, 25b:15 ↔ 2:2:9, 54b:7 ↔ 5:4:2, 61b:9 ↔ 5:7:5 and 78b:9 ↔ 8:1:12; Menachot 20a:10-12 ↔ 4:5:3, 76a:5 ↔ 1:1:5 and 95b:13-15 ↔ 8:5:2; Sanhedrin 37a:15 ↔ 3:8:5, 38a:16 ↔ 3:9:7 and 48a:22 ↔ 3:6:7; Shevuot 15a:2 ↔ 3:6:6; Zevachim 22a:1 ↔ 4:5:8, 29b:7 ↔ 5:7:5, 66b:18 ↔ 6:4:3 and 69a:15 ↔ 7:1:4.
  - **Three pairs with alignment exceptions, 54 rows in all:** 28b:1 ↔ 3:1:2, 54b:7 ↔ 5:4:2 and 78b:9 ↔ 8:1:12. Each is flagged from both sides, and each row names the neighbour that scores better.
  - **Not built:** six parallels that no source names (1:1:26 ↔ 5a:9-10, 1:5:8 ↔ 53a:18, 4:1:7 ↔ 40b:10, 5:1:7 ↔ 48a:4, 7:1:5 ↔ 69b:19-21 and 8:3:2 ↔ 76a:12-14). A test holds that.
  - **Kept on weaker ground:** 5:4:14 ↔ Zevachim 75a:3, 7:2:2 ↔ Zevachim 91a:4, 5:7:5 ↔ 61b:9 and 5:7:5 ↔ Zevachim 29b:7. They are in `TASKS.md` as optional checks.
  - **`/updates`.** A new table, "Commentaries read in full", lists Berakhot, Shabbat, Eruvin, Pesachim and Yoma with the parallels credited to Guggenheimer, *Mareh HaPanim* and *Tosefta Kifshutah* on each, from `coverage.json`. The list is `COMMENTARY_TRACTATES` in `src/app/shasCatalog.ts`, and a test holds it to the tractates whose four lists are in `raw/`. The roadmap names *Sukkah* first, and no longer names *Mareh HaPanim* as a source to come.
  - **Texts.** `raw/jt-cache/` has JT Yoma 8:7 in Hebrew and English, `bavli-yoma-amudim.json` (69 amudim) and `yerushalmi-yoma-halakhot.json` (10 halakhot) for the audit, and `bavli-pages.json` has 52 more pages (249).
- **Totals:** **55,169** parallels (55,103 + 66) in **8,654** data files (three new sections and one snippet, and five sections that held only dropped or moved links are gone). Guggenheimer 586 entries, *Tosefta Kifshutah* 2,242, *Mareh HaPanim* 411, *Yefeh Einayim* 968; Tosefta links 11,764. `alsoAttestedBy` on **4,890** entries. Connections: 182 books, 4,329 edges, 37,072 connections (16,072 within a masechet). 0 external and 0 data requests from `/`, across all four tabs, in English and in Hebrew.
- **Tests:** `tests/liveYomaCommentaries.test.ts` checks both commentary lists as built. `tests/liveReviewedPairs.test.ts` and `tests/jtCrossPairs.test.ts` hold *Yoma* to the rules of the earlier tractates, and check the moved links and the six guarded pairs. `tests/ui.test.tsx` and `tests/dataLayer.test.ts` check the new `/updates` table. Four older test files follow the new counts. **536/536** pass; typecheck and build are clean; `npm run audit:quality` reports 0 structural and symmetry issues and 0 gate violations, with 10 low / 4 misaligned pinned as before.
- **Reason:** The four readings of a tractate share the same texts and the same lines, so one pass gives the same result with one build and one review.

#### D-099: All of *Sukkah* in one pass, and parallels that no source names

- **Date:** 2026-12-28
- **Extends:** D-026, D-052, D-081, D-087, D-088, D-090, D-091, D-092, D-098.
- **Decision:**
  - **One pass, as in D-098.** All 137 whole-page Sefaria links on JT Sukkah are settled: 116 on exact lines and 20 dropped with reasons. The last one, Taanit 9b ↔ 1:6:1-2, was the tail of a range that starts at 1:5:4, and it is gone with the old anchor. The lists are `raw/guggenheimer/sukkah-pairs.json` and `raw/guggenheimer/jt-sukkah-other-tractates.json`.
  - **Exact links.** Fifteen are corrected, such as 12a:2 ↔ 1:9:3 to 12a:9-13, 35a:13 ↔ 3:5:2 to 35a:1-5 and Pesachim 117a:18 ↔ 3:10:2 to 117a:4-6. Two are dropped: 29b:3 ↔ 2:10:3 (the closing formula of the chapter) and 49a:4 ↔ 4:6:4 (it belongs to 4:6:5).
  - **Six links moved to the page that has the matter:** 1:9:3 from 17a to 16a:6-8, 3:1:4 from 30a to 30b:3-4, 3:3:2 from 34b to 34a:1, 5:7:2-3 from 47b to 48a:1, 1:1:7 from Menachot 98a to 97a:12 and 5:6:6 from Arakhin 10b to 11a:1.
  - **3:11:2 ↔ Shabbat 11a is dropped.** The page has nothing on one ordinance after another. The nearest passage, 11b:2, speaks of a decree upon a decree in another matter.
  - **The guarded link 51b:6 ↔ 5:1:4 stays.** The whole-page link on 51b is now 51b:7, the second half of the same baraita.
  - **22 new pairs credited to Guggenheimer:** 12 inside Sukkah and 10 to other tractates. Three differ from the printed page: 1:1:8 ↔ 3a:8-9 (3b), 2:5:3 ↔ 25b:7 (26a) and 1:1:12 ↔ Eruvin 11b:3-7 (Sukkah 11b). Five go to Bavli Berakhot, with static snippets: 20b:12 ↔ 3:9:2, 28b:1-2 ↔ 2:5:6, 30a:12 ↔ 3:8:3, 47a:10 ↔ 3:10:4 and 62b:8-9 ↔ 5:4:4. He gets no second-witness mark.
  - **33 new pairs from the commentaries:** 23 credited to *Mareh HaPanim* (all 90 comments read) and 10 to *Tosefta Kifshutah* (the 122 comments that name both Talmuds). Two lead out of the tractate: Pesachim 120a:11-14 ↔ 2:7:2 and Sanhedrin 4a:11-13 ↔ 1:1:9. Second source: 76 marks on pairs (41 and 35) and 12 on existing Tosefta links.
  - **Parallels that no source names.** Three are built, each approved by name: 51b:8 ↔ 5:1:5, 48a:6 ↔ 4:5:4 and 13b:3 ↔ 1:12:3. I searched the cached notes of Guggenheimer, *Mareh HaPanim* and *Tosefta Kifshutah*, and none of them gives these pairs. Crediting one of them, or Sefaria, would be false. So they have a provenance of their own, `text-comparison`, shown as "via text comparison" (`השוואת הטקסטים`), with no link to a comment. The list is `raw/text-comparison/sukkah-pairs.json`: references and the decision that approved the pair, no prose. The build fails if a source already gives the pair. The audit gate holds them to its strict limits. `/connections` has a filter for them.
  - ***Mareh HaPanim* 5:1:4:1 is released.** Its line, 51b:8, scores better with 5:1:5, and the gate lets such a pair pass only when that neighbour is linked to the same line. It now is.
  - **Fourteen new verified counterparts, 158 in all:** Sukkah 15b:1 ↔ 1:9:2, 15b:3 ↔ 1:12:3, 16a:6-8 ↔ 1:9:3, 21b:6-7 ↔ 2:1:2, 23a:2 ↔ 2:4:2, 26a:1 ↔ 2:5:5, 27b:1 ↔ 2:7:3, 30b:3-4 ↔ 3:1:4, 33b:2 ↔ 3:2:3, 36a:2 ↔ 3:6:3, 50a:3-4 ↔ 4:7:3 and 51b:8 ↔ 5:1:4; Eruvin 33b:8 ↔ 2:4:4; Kiddushin 40b:8 ↔ 2:1:2.
  - **Nine pairs with alignment exceptions, 71 rows in all:** 12a:11 ↔ 1:6:2, 18b:3 ↔ 1:1:3, 32a:7 ↔ 3:1:6, 48a:6 ↔ 4:5:4, 51b:7 ↔ 5:1:4 (from the Bavli side only), 51b:8 ↔ 5:1:4, 52b:14 ↔ 5:2:4, Sanhedrin 4a:11-13 ↔ 1:1:9 and Zevachim 110b:4 ↔ 4:6:2. Each row names the neighbour that scores better.
  - **Not built:** 3:12:2 ↔ Chullin 24b. No source names it, and the page is not in the cache. It waits for the next fetch.
  - **Kept on weaker ground:** 2:1:2 ↔ Kiddushin 40b:8, 4:3:1 ↔ 45b:7, 1:2:3 ↔ Menachot 42b:2-3 and 1:12:3 ↔ 15b:3. They are in `TASKS.md` as optional checks.
  - **`/updates` and `/`.** *Sukkah* is in "Commentaries read in full", and the roadmap names Beitzah, Rosh Hashanah and Taanit. The new link on Berakhot 30a raises the Talmud count of that tab on the Home preview from 7 to 8.
  - **Texts.** `raw/jt-cache/` has JT Sukkah 2:5, 3:8, 3:9, 3:10 and 5:4 in Hebrew and English, `bavli-sukkah-amudim.json` (37 amudim) and `yerushalmi-sukkah-halakhot.json` (27 halakhot) for the audit, and `bavli-pages.json` has 14 more pages (263).
  - **Next fetch.** `scripts/fetch-shabbat-ye-texts.ts` has the group `beitzah-rosh-hashanah-taanit`: 182 known requests, with six pages that earlier passes wait for. No network call was made.
- **Totals:** **55,235** parallels (55,169 + 66) in **8,659** data files (one new section and five snippets, and one section that held only a wrong page is gone). Guggenheimer 630 entries, *Tosefta Kifshutah* 2,262, *Mareh HaPanim* 457, *Yefeh Einayim* 968, text comparison 6; Tosefta links 11,764. `alsoAttestedBy` on **5,028** entries. Connections: 182 books, 4,329 edges, 37,108 connections (16,106 within a masechet). 0 external and 0 data requests from `/`, across all four tabs, in English and in Hebrew.
- **Tests:** `tests/liveSukkahCommentaries.test.ts` checks both commentary lists as built. `tests/liveReviewedPairs.test.ts` and `tests/jtCrossPairs.test.ts` hold *Sukkah* to the rules of the earlier tractates, and check the moved links and the three `text-comparison` pairs. Five older test files follow the new counts. **565/565** pass; typecheck and build are clean; `npm run audit:quality` reports 0 structural and symmetry issues and 0 gate violations, with 10 low / 4 misaligned pinned as before.
- **Reason:** A reader must be able to trust the source line. A true parallel without a source is worth showing, but only under a name that says how it was found.

#### D-100: All of *Beitzah* in one pass, and the pages that waited for a fetch

- **Date:** 2026-12-28
- **Extends:** D-026, D-052, D-081, D-087, D-088, D-090, D-091, D-092, D-097, D-098, D-099.
- **Decision:**
  - **One pass, as in D-098 and D-099.** All 166 whole-page Sefaria links on JT Beitzah are settled: 145 on exact lines and 19 dropped with reasons. The last two, Beitzah 6b and Pesachim 56b ↔ 3:4:1-2, were the tails of ranges that start at 3:3:2, and they are gone with the old anchors. The lists are `raw/guggenheimer/beitzah-pairs.json` and `raw/guggenheimer/jt-beitzah-other-tractates.json`.
  - **The Yerushalmi side can move too.** Some of Sefaria's ranges start in an earlier halakha than the matter. A `reanchored` row may now have `toYerushalmi`, which moves that side in both directions. Six links use it, and they stay Sefaria's: 6b:1-2, 27b:5, Chullin 14a:3 and Pesachim 56b:4 from 3:3:2 to 3:4:2, 28a:6 from 3:6:4 to 3:6:3, and Shabbat 142b:7 from 1:10:3 to 1:10:4.
  - **Exact links.** Ten have corrected Bavli lines, such as 1:1:2 ↔ 7a:13 to 7a:7, 1:6:3 ↔ 11a:9 to 11a:16 and 2:1:2 ↔ Sanhedrin 56b:4-5 to 56b:15-16, and two more move on the Yerushalmi side only. Five are dropped: 2:8:3 ↔ Shabbat 55b:6 and 56b:16, 5:3:2 ↔ 37b:5, and two of *Tosefta Kifshutah* that put 6b:9 beside 1:3:2 and 5:1:1-8. The matter of 6b:9 is in 1:1:2, which is linked.
  - **Two links moved to the page that has the matter:** 2:2:2 from 18b to 18a:5, and 4:6:2 from 33a to 33b:10.
  - **19 new pairs credited to Guggenheimer:** 6 inside Beitzah and 13 to other tractates. Two differ from the printed page: 2:10:2 ↔ Shabbat 46b:7 (46a) and 3:4:3 ↔ Shabbat 117b:5 (Pesachim 117b). Two go to Bavli Berakhot, with static snippets: 60a:27 ↔ 1:7:2 and 19a:12 ↔ 2:7:3. He gets no second-witness mark.
  - **24 new pairs from the commentaries:** 9 credited to *Mareh HaPanim* (all 92 comments read) and 15 to *Tosefta Kifshutah* (the 161 comments that name both Talmuds). Second source: 133 marks on pairs (52 and 81) and 30 on existing Tosefta links. *Tosefta Kifshutah* widens one link, 5:3:2 ↔ 37b:1, to 37b:1-2.
  - **The pages that waited for a fetch are settled.** *Mareh HaPanim* 7:1:1:1 gives JT Eruvin 7:1:2 ↔ Bava Batra 20a:2-4 (D-097). JT Yoma 7:2:2 moves from Zevachim 91a:4 to 90b:14, where the question is asked (D-098). *Mareh HaPanim* 5:8:6:1 gives JT Sukkah 5:8:6 ↔ Arakhin 28b:4. JT Sukkah 3:12:2 matches Chullin 24b:5-6 (D-099).
  - **Five parallels that no source names,** each approved by name, with the provenance `text-comparison` of D-099: JT Sukkah 3:12:2 ↔ Chullin 24b:5-6, and JT Beitzah 3:1:2 ↔ 24a:12, 5:1:5 ↔ 36a:16, 5:2:5 ↔ 36b:13 and 5:2:15 ↔ 28b:5. The first one leads to another tractate, so the builder now finds the Bavli side by its book. The list is named for the Yerushalmi.
  - **Eighteen new verified counterparts, 176 in all:** Beitzah 2a:3 ↔ 1:1:4, 3a:6 ↔ 1:1:11, 7b:13 ↔ 1:2:2, 18a:14-15 ↔ 2:2:4, 23a:14 ↔ 2:8:5, 24b:5 ↔ 3:2:3, 28a:3 ↔ 3:6:5 and 33b:10 ↔ 4:6:2; Bekhorot 21a:3-4 ↔ 1:1:5; Chagigah 16b:19 ↔ 5:2:6; Chullin 141b:21 ↔ 1:4:4; Niddah 13b:11 ↔ 5:2:10; Shabbat 29a:3 ↔ 4:3:5, 50a:15 ↔ 4:3:11, 134a:10 ↔ 1:12:3, 140a:9 ↔ 1:9:3 and 155a:3 ↔ 5:2:6; and Arakhin 28b:4 ↔ JT Sukkah 5:8:6.
  - **Two pairs with alignment exceptions, 75 rows in all:** 12b:18 ↔ 1:8:3 and 33b:10 ↔ 4:6:2. Each row names the neighbour that scores better.
  - **Kept on weaker ground:** JT Sukkah 5:8:6 ↔ Arakhin 28b:4, 1:4:4 ↔ Chullin 141b:21, 5:2:6 ↔ Chagigah 16b:19, 5:2:7 ↔ 36b:15, 5:2:10 ↔ Niddah 13b:11 and 1:3:2 ↔ Shabbat 145a:10. They are in `TASKS.md` as optional checks.
  - **`/updates`.** *Beitzah* is in "Commentaries read in full", and the roadmap names Rosh Hashanah and Taanit.
  - **Texts.** `raw/jt-cache/` has JT Beitzah 1:7 and 2:7 in Hebrew and English, `bavli-beitzah-amudim.json` (13 amudim) and `yerushalmi-beitzah-halakhot.json` (14 halakhot) for the audit, and `bavli-pages.json` has 22 more pages (285).
- **Totals:** **55,282** parallels (55,235 + 47) in **8,661** data files (two new snippets). Guggenheimer 668 entries, *Tosefta Kifshutah* 2,288, *Mareh HaPanim* 479, *Yefeh Einayim* 968, text comparison 16; Tosefta links 11,764. `alsoAttestedBy` on **5,260** entries. Connections: 182 books, 4,332 edges, 37,134 connections (16,123 within a masechet). 0 external and 0 data requests from `/`, across all four tabs, in English and in Hebrew.
- **Tests:** `tests/liveBeitzahCommentaries.test.ts` checks both commentary lists as built, and the pages that waited. `tests/liveReviewedPairs.test.ts` and `tests/jtCrossPairs.test.ts` hold *Beitzah* to the rules of the earlier tractates and check the links that moved on the Yerushalmi side, and the first checks all eight `text-comparison` pairs. Seven older test files follow the new counts. **591/591** pass; typecheck and build are clean; `npm run audit:quality` reports 0 structural and symmetry issues and 0 gate violations, with 10 low / 4 misaligned pinned as before.
- **Reason:** Exact lines on both sides are what makes a link usable. A range that begins a halakha too early sends the reader to the wrong text, whichever Talmud it is in.

#### D-101: All of *Rosh Hashanah* in one pass

- **Date:** 2026-12-28
- **Extends:** D-026, D-052, D-081, D-087, D-088, D-090, D-091, D-092, D-098, D-099, D-100.
- **Decision:**
  - **One pass, as in D-098 – D-100.** All 113 whole-page Sefaria links on JT Rosh Hashanah are settled: 98 on exact lines and 15 dropped with reasons. The lists are `raw/guggenheimer/rosh-hashanah-pairs.json` and `raw/guggenheimer/jt-rosh-hashanah-other-tractates.json`.
  - **Exact links.** Nine have corrected lines: 1:1:10 ↔ 6b:3 to 6b:6-10, 1:1:12 ↔ 5b:5 to 5b:4, 1:1:15 ↔ Bekhorot 58a:17 to 58a:14-17, 1:3:5 ↔ 8b:1 to 8b:1-2, 2:4:4 ↔ 24a:4-5 to 24a:5-6, 2:4:5 ↔ 24a:4-5 to 24a:2-3, 3:1:3 ↔ 20a:8 to 20a:14-20, 3:1:5 ↔ 32a:13 to 32a:13-15 and 4:5:2 ↔ 31b:3-4 to 31b:3-5.
  - **One link moved to the page that has the matter:** 1:3:2 from 16b to 16a:11-12.
  - **4:2:2 ↔ Beitzah 3a is dropped,** as 3:11:2 ↔ Shabbat 11b:2 was in D-099. The Yerushalmi speaks of one ordinance after another, and the Bavli of a decree upon a decree in another matter.
  - **15 new pairs credited to Guggenheimer:** 5 inside Rosh Hashanah and 10 to other tractates. Two differ from the printed page: 1:1:10 ↔ 6b:17-18 (7a) and 1:2:6 ↔ 14b:1-2 (14a). Five go to Bavli Berakhot, with static snippets: 12b:2-5 ↔ 4:6:5, 17a:17 and 17b:1 ↔ 2:8:3, 20b:12 ↔ 3:10:2 and 29a:11 ↔ 1:2:2. He gets no second-witness mark.
  - **A list of places for a general rule makes no new pair.** His note on 1:1:2 names twelve Bavli pages for the rule that two exclusions include. The six pages that Sefaria links and that have the rule stay, on their lines. Megillah 23b and Yoma 43a use it on another matter and are rejected as `background`, and the other four pages do not have it.
  - **14 new pairs from the commentaries:** 9 credited to *Mareh HaPanim* (all 54 comments read) and 5 to *Tosefta Kifshutah* (the 69 comments that name both Talmuds). Second source: 55 marks on pairs (20 and 35) and 18 on existing Tosefta links.
  - **Six parallels that no source names,** each approved by name, with the provenance `text-comparison` of D-099: 1:1:15 ↔ 8a:4-5, 1:2:4 ↔ 10a:1-2, 1:4:3 ↔ 21a:5-7, 2:8:4 ↔ 25a:8, 4:7:3 ↔ 32b:16-17 and 4:10:3 ↔ 27a:4.
  - **The first `text-comparison` pair with a row in the audit gate.** 1:4:3 ↔ 21a:5-7 (two days of fasting for the Day of Atonement) shares only one word with its counterpart, since the two Talmuds tell the matter in other words. Its row has the citation "Text comparison, approved by name". The header of `scripts/lib/yefehEinayimGate.ts` now says which sources a citation may name. The limits of the gate did not change.
  - **Nine new verified counterparts, 185 in all:** 2a:5-6 ↔ 1:1:4, 19b:4 ↔ 1:4:3, 19b:5 ↔ 3:1:4, 21a:5-7 ↔ 1:4:3, 26b:12 ↔ 3:3:2 and 3:5:6, 32b:21 ↔ 4:8:2, 34a:20-22 ↔ 4:10:2 and Ketubot 21a:13 ↔ 3:1:10.
  - **Two pairs with alignment exceptions, 79 rows in all:** 29a:2 ↔ 3:7:2 and 30b:9-10 ↔ 4:4:2. In both, the neighbour that scores better is the mishnah that both passages explain.
  - **Waiting for a page:** Bava Batra 14a, for the rule in 1:1:2. The link to 15a is dropped.
  - **Kept on weaker ground:** the six links on the general rule in 1:1:2, 1:1:3 ↔ Avodah Zarah 8a:9, 1:2:2 ↔ Berakhot 29a:11, 3:1:10 ↔ Ketubot 21a:13, 3:4:3 ↔ Taanit 12b:4 and 4:2:3 ↔ 30a:12-13. They are in `TASKS.md` as optional checks.
  - **`/updates`.** *Rosh Hashanah* is in "Commentaries read in full", and the roadmap names Taanit.
  - **Texts.** `raw/jt-cache/` has JT Rosh Hashanah 1:2, 2:8, 3:10 and 4:6 in Hebrew and English, `bavli-rosh-hashanah-amudim.json` (27 amudim) and `yerushalmi-rosh-hashanah-halakhot.json` (20 halakhot) for the audit, and `bavli-pages.json` has 23 more pages (308). No network call was made.
- **Totals:** **55,318** parallels (55,282 + 36) in **8,665** data files (four new snippets). Guggenheimer 698 entries, *Tosefta Kifshutah* 2,298, *Mareh HaPanim* 497, *Yefeh Einayim* 968, text comparison 28; Tosefta links 11,764. `alsoAttestedBy` on **5,370** entries. Connections: 182 books, 4,332 edges, 37,154 connections (16,137 within a masechet). 0 external and 0 data requests from `/`, across all four tabs, in English and in Hebrew.
- **Tests:** `tests/liveRoshHashanahCommentaries.test.ts` checks both commentary lists as built. `tests/liveReviewedPairs.test.ts` and `tests/jtCrossPairs.test.ts` hold *Rosh Hashanah* to the rules of the earlier tractates, and the first checks all fourteen `text-comparison` pairs. Five older test files follow the new counts. **615/615** pass; typecheck and build are clean; `npm run audit:quality` reports 0 structural and symmetry issues and 0 gate violations, with 10 low / 4 misaligned pinned as before.
- **Reason:** A link is worth opening when both passages speak of the same matter. A shared rule or a shared phrase does not show that by itself.

#### D-102: All of *Taanit* in one pass

- **Date:** 2026-12-29
- **Extends:** D-026, D-052, D-081, D-087, D-088, D-090, D-091, D-092, D-098, D-099, D-100, D-101.
- **Corrects:** the credit of ten links in D-098, D-099, D-100 and D-101.
- **Decision:**
  - **One pass, as in D-098 – D-101.** No whole-page Sefaria link is left on JT Taanit (183 before). 176 links are on exact lines and 35 are dropped with reasons. The lists are `raw/guggenheimer/taanit-pairs.json` and `raw/guggenheimer/jt-taanit-other-tractates.json`.
  - **Four links moved to the page that has the matter:** 1:3:3 from 6a to 6b:8, 1:6:2 from 13b to 12b:13 and from 14a to 13a:8, and 2:9:3 from 16b to 17a:4.
  - **Exact links.** 26 have corrected lines, and two (5a:3 ↔ 1:3:2 and 1:5:2) are dropped, because the mishnah on the last prayer for rain is 1:2:1. The link 2:1:8-13 ↔ Rosh Hashanah 16b:6 is now on 2:1:9.
  - **Five drops confirmed by the user:** 1:1:4 ↔ Sanhedrin 97a, 1:1:13 ↔ Sanhedrin 90b, 1:1:17 ↔ Rosh Hashanah 31a, 2:1:3-5 ↔ Temurah 12b and 2:1:7 ↔ Yoma 54a. They share a verse or a topic, but not the matter.
  - **14 new pairs credited to Guggenheimer:** 4 inside Taanit and 10 to other tractates. Two of them are with Bavli Berakhot, where his note prints "Taanit": 2:2:10 ↔ Berakhot 29a:12 and 4:5:14 ↔ Berakhot 48b:2. He gets no second-witness mark.
  - **Sefaria’s own links to Bavli Berakhot stay under its name.** The live build leaves them out, so a reviewed list has to bring them in. JT Taanit has 26, in the list `berakhot`. A row there may name one segment with `toYerushalmi` where the range of the link is wider.
  - **Ten older links relabelled.** The same kind of link was credited to Guggenheimer in *Yoma* (8:7:9 ↔ 32a:8), *Sukkah* (2:5:6 ↔ 28b:1-2, 3:8:3 ↔ 30a:12, 3:9:2 ↔ 20b:12, 3:10:4 ↔ 47a:10, 5:4:4 ↔ 62b:8-9), *Beitzah* (1:7:2 ↔ 60a:27) and *Rosh Hashanah* (1:2:2 ↔ 29a:11, 3:10:2 ↔ 20b:12, 4:6:5 ↔ 12b:2-5). They are now in the `berakhot` lists of those tractates, as Sefaria’s. The lines did not change. His numbers on `/updates` are now Yoma 45, Sukkah 44, Beitzah 29 and Rosh Hashanah 25.
  - **20 new pairs from the commentaries:** 6 credited to *Mareh HaPanim* (all 55 comments read) and 14 to *Tosefta Kifshutah* (the 98 comments that name both Talmuds). Second source: 83 marks on pairs (29 and 54) and 24 on existing Tosefta links.
  - **Fourteen parallels that no source names,** each approved by name, with the provenance `text-comparison` of D-099: 1:1:12 ↔ 2b:10-11, 1:1:17 ↔ Sanhedrin 94a:8, 1:6:7 ↔ Yevamot 74a:15, 2:1:17 ↔ 16b:2, 2:14:3 ↔ 18b:12, 3:11:2 ↔ 25b:10-11, 3:11:4 ↔ Megillah 28a:21, 4:1:13 ↔ Megillah 29b:25-27, 4:1:16 ↔ Berakhot 28a:9-12, 4:5:9 ↔ Menachot 53b:9, 4:5:20 ↔ Gittin 57a:13, 4:5:22 ↔ Chullin 63b:8, 4:6:6 ↔ 30b:5-7 and 4:7:2 ↔ Bava Batra 111a:1. Two weaker ones were left out: 4:1:12 ↔ Megillah 30b:2-3 and 4:5:7 ↔ 28b:15-16.
  - **A `text-comparison` pair may be with Bavli Berakhot.** `buildTextComparisonBerakhotPairs()` builds it both ways with a static snippet, and fails if a source already gives the pair.
  - **Seven new verified counterparts, 192 in all:** 10a:17 ↔ 1:4:2, 11b:3 ↔ 2:1:6, 14b:9 ↔ 4:6:2, 19b:7 ↔ 3:5:2, 25b:6 ↔ 1:3:3, Bava Metzia 85a:21 ↔ 2:12:5 and Pesachim 88a:1 ↔ 4:5:22.
  - **Five pairs with alignment exceptions, 86 rows in all:** 16a:16-17 ↔ 2:2:2, 17a:4 ↔ 2:9:2, 18b:11 ↔ 2:14:2, Shabbat 24a:5 ↔ 4:1:10 and Yoma 87b:9 ↔ 4:1:7.
  - **Homepage.** The passage of Berakhot 33b counts 8 Yerushalmi parallels, not 7, since 33b:13 ↔ JT Taanit 3:9:7 is now on the page.
  - **`/updates`.** *Taanit* is in "Commentaries read in full", and the roadmap names Megillah, Moed Katan, Chagigah and Shekalim.
  - **Texts.** `raw/jt-cache/` has twelve halakhot of JT Taanit in Hebrew and English, `bavli-taanit-amudim.json` (9 amudim) and `yerushalmi-taanit-halakhot.json` (19 halakhot) for the audit, and `bavli-pages.json` has 37 more pages (345). No network call was made.
- **Totals:** **55,374** parallels (55,318 + 56) in **8,692** data files (27 new snippets). Guggenheimer 706 entries, *Tosefta Kifshutah* 2,326, *Mareh HaPanim* 509, *Yefeh Einayim* 968, text comparison 56; Tosefta links 11,764. `alsoAttestedBy` on **5,539** entries. Connections: 182 books, 4,332 edges, 37,193 connections (16,142 within a masechet). 0 external and 0 data requests from `/`, across all four tabs, in English and in Hebrew.
- **Tests:** `tests/liveTaanitCommentaries.test.ts` checks both commentary lists as built. `tests/liveReviewedPairs.test.ts` and `tests/jtCrossPairs.test.ts` hold *Taanit* to the rules of the earlier tractates, and the first checks all 28 `text-comparison` pairs. Older test files follow the new counts and credits. **640/640** pass; typecheck and build are clean; `npm run audit:quality` reports 0 structural and symmetry issues and 0 gate violations, with 10 low / 4 misaligned pinned as before.
- **Reason:** The reader should see who gave a link. A commentary is named only for what the link index does not already have.

#### D-103: *Mesorat HaShas* on Seder Kodashim, line by line, and a second try for texts from Sefaria

- **Date:** 2026-12-29
- **Extends:** D-005, D-026, D-030, D-046, D-079, D-081.
- **Corrects:** the credit of 100 older entries of D-026, D-029 and D-030.
- **Context:** The user reported that Temurah 8a shows almost none of the links of the Vilna *Mesorat HaShas*, and that Tosefta Bekhorot 3:6 on 8a:13 did not load. The first came from Option 1 of D-026, which keeps a link only when it covers two lines or more, and drops every link that names a page without a line. On Kodashim it kept 1,697 of the 4,946 Bavli links of Sefaria (34%). The second was a failed request that the reader never repeated. The data was right.
- **Decision:**
  - **A reviewed list for Kodashim.** `raw/mesorat-hashas/kodashim-pairs.json` gives every link of Sefaria that Option 1 left out a place: **2,103** in `pairs` and **1,146** in `leftOut` with a code. `scripts/lib/mesoratLinePairs.ts` builds the pairs in both directions. References and numbers only (D-081). The site now shows 78% of the links.
  - **How the lines were settled.** 1,521 single lines pass the word test of the D-026 audit (`phrase` 0.15 and 6 shared words). In 387, Sefaria names only a page, and the line there was found by its words. 195 were accepted after both texts were read: 85 short lines under the test, and 110 of the next point.
  - **The rule of five tractates.** D-026 leaves out a line that links to five tractates or more, as a stock phrase. All 572 such links on Kodashim were read. The user approved the 113 on lines that carry one baraita, mishnah or saying (such as Temurah 8a:14, "commits a trespass", R. Yose HaGelili). Read one by one, three of them did not hold: Megillah 26a:4 ↔ Bekhorot 30a:10 and Zevachim 18b:19 ↔ Bava Batra 3a:20 share only a formula, and Chullin 14a:6-7 ↔ Bava Kamma 69a:17 names the line before the quotation, which 69b:1 has. **110** are built. The other 459 are formulas of debate and general rules, and stay out.
  - **Different rulings with one wording.** Five of the 110 join different mishnayot on separating terumah wrongly ("one does not separate from … and if he did"): Menachot 25b:3 ↔ Bekhorot 53b:17, Kiddushin 62a:11 and Temurah 5a:8, and Yevamot 89a:6 ↔ Bekhorot 53b:17 and Temurah 5a:8. They are Sefaria’s, on one matter, and built.
  - **A shared formula is not a parallel.** 103 links pass the numbers but share only a formula or a rule, and are out. Pairs that pass narrowly, and all single lines under 55% in common phrases, were read; of the stronger ones, a sample of 80 and every pair whose words turn up in many places.
  - **The source label follows Sefaria.** Every Bavli-to-Bavli link read "via Mesoret HaShas", but Sefaria marks only some with that type. An entry without the type now has no `provenance`, and reads "Source: Sefaria link index", with Sefaria’s own type if there is one (`scripts/lib/mesoratCredit.ts`, last step of the build). That is **892** entries: 792 new and 100 older, four of them in Berakhot. Their counts on `/updates` and `/connections` moved from *Mesoret HaShas* to Baseline.
  - **Nine pairs stay on the lines of Sefaria,** though a neighbouring line has more of the same words. Confirmed by the user.
  - **A second try.** `SefariaLiveClient` repeats a failed request twice, after 0.5 and 1.5 seconds: a broken connection, 408, 429 (it honours `Retry-After` up to 5 seconds) and server errors. A request with no answer in 15 seconds counts as failed. A passage or a daf that still does not load shows a "Try again" button (`TryAgainButton.tsx`, "נסו שוב").
  - **Not built:** 62 links with Bavli Berakhot, which need a static English snippet, and 8 links whose page is not in the local texts.
- **Totals:** **59,580** parallels (55,374 + 4,206) in **8,737** data files (45 new). *Mesoret HaShas* 12,178 entries, *Tosefta Kifshutah* 2,326, Guggenheimer 706, *Mareh HaPanim* 509, *Yefeh Einayim* 968, text comparison 56; Tosefta links 11,764. No older entry is gone, and only the 100 credits changed. `alsoAttestedBy` on **5,539** entries. Connections: 182 books, 4,357 edges, 39,296 connections (16,645 within a masechet). 0 external and 0 data requests from `/`, across all four tabs, in English and in Hebrew.
- **Tests:** `tests/mesoratLinePairs.test.ts` holds the list to Sefaria’s links and lines, to the word test and to both directions, and checks the credit. `tests/sefariaLiveClient.test.ts` and `tests/ui.test.tsx` cover the second try and the button. Counts by credit in `tests/phase2.test.ts` follow the four Berakhot entries. **655/655** pass; typecheck and build are clean; `npm run audit:quality` reports 0 structural and symmetry issues and 0 gate violations, with 10 low / 4 misaligned pinned as before. The gate scores a pair only when both texts are in the repository, which most of the new ones are not.
- **Reason:** The length of a link says little about whether it is a parallel. The words of the two passages say more, and reading them decides.

#### D-104: The printed *Mesorat HaShas* waits, and the fetch for the rest of Seder Moed

- **Date:** 2026-12-29
- **Extends:** D-026, D-046, D-099, D-103.
- **Corrects:** the context of D-103, which called Sefaria’s links the links of the Vilna *Mesorat HaShas*.
- **Decision (user):** The printed *Mesorat HaShas* and the wider Bavli-to-Bavli rollout are on hold. Structured *Mesorat HaShas* data may come from Steinsaltz, so the page scans are not read by hand. Work returns to Seder Moed: *Megillah*, *Moed Katan*, *Chagigah* and *Shekalim*. No data and no label changed.
- **What was found:**
  - **Sefaria’s type `mesorat hashas` is almost certainly not the printed margin.** The script `research/mesorat_hashas/mesorat_hashas.py` in the public repository Sefaria-Data takes the matches of a text-comparison program of Dicta and saves them as "Automatic Mesorat HaShas". Its file names give a minimum of 9 words. It drops a match within 20 segments of itself, and keeps only the first of several near one place. The API does not show how a link was made, so this is an inference, but the gaps fit it.
  - **Links that name a page without a line** come from citations in the Davidson English, such as "(Yevamot 99a)" on Temurah 8a:4.
  - **Sefaria has *Mesorat HaShas* as a text only for six minor tractates.** Hebrew Wikisource and AlHaTorah do not have it for Temurah 8a.
  - **Temurah 8a in the Vilna printing of 1885** has 19 references. The site shows 8. The other 11 are not in Sefaria’s index under any type, and all 11 have a matching line: 8a:1 ↔ Temurah 5b:1, Bava Kamma 13a:7, Bekhorot 32a:7 and 31b:7; 8a:4 ↔ Gittin 42b:15; 8a:9 ↔ Sanhedrin 112b:1; 8a:13 ↔ Bekhorot 33b:2, Beitzah 28a:8, Temurah 21a:3 and 24a:26, and Chullin 133b:5. Also 8a:12 ↔ Sanhedrin 112b:8, which the user reported from another printing.
  - **A sample of 16 random pages** has 102 references to other Bavli pages: 26 are on the site (25%), 14 are in Sefaria’s index but left out by Option 1 (14%), and 62 are not in it (61%). The sample is small: the share on the site may be from 14% to 39%. All of Shas may have about 23,000 to 47,000 such references, many of them one pair seen from both ends. For each page, printed / on the site / left out by us: Gittin 40a 8/1/1, Nazir 54b 3/1/1, Chullin 124b 2/1/0, Shabbat 32b 11/1/2, Chullin 136a 5/1/0, Zevachim 112b 6/5/0, Yevamot 29a 6/1/0, Bava Metzia 101a 5/0/1, Bava Batra 19b 0/0/0, Sotah 36a 2/2/0, Shabbat 106b 19/5/0, Chullin 89a 10/3/1, Yevamot 64b 11/0/1, Bava Batra 115a 5/0/3, Bava Kamma 31a 1/0/1, Zevachim 12b 8/5/3.
  - **Not every printed reference is a parallel.** Some mark a formula, such as "הלכה מכלל דפליגי" on Shabbat 106b.
  - **Scans, if they are needed after all:** the Internet Archive item `Talmud_Bavli_Vilna_images` (public domain mark, all of Shas, about 3,400 × 5,400 pixels a page). Its OCR text is not usable for the margins.
- **To decide later, with the Steinsaltz data:** the credit "via Mesoret HaShas" on 12,178 entries. The recommendation is to keep it for references from the print, and to credit Sefaria’s automatic matches to its link index.
- **Fetch.** `scripts/fetch-shabbat-ye-texts.ts` has the group `megillah-moed-katan-chagigah-shekalim`: 106 known requests, and then the pages that the new notes cite. It brings 15 chapters of the Yerushalmi with Guggenheimer’s notes, *Mareh HaPanim* on all 18 chapters (301 comments), the Bavli amudim that no cache holds, the pages that Sefaria links, and Bava Batra 14a (D-101). *Shekalim* has no Bavli, so a page without a tractate in its notes names nothing (`guggenheimerPages(segment, null)`).
- **Reason:** A source that can arrive as data should not be typed from pictures. What was learned is kept here, so that the later work starts from it.

#### D-105: All of *Megillah* in one pass

- **Date:** 2026-12-29
- **Extends:** D-026, D-052, D-081, D-087, D-088, D-090, D-091, D-092, D-098, D-099, D-100, D-101, D-102, D-104.
- **Decision:**
  - **One pass, as in D-098 – D-102.** No whole-page Sefaria link is left on JT Megillah (214 before: 82 inside the tractate and 132 to others). 211 links are on exact lines and 51 are dropped with reasons. The lists are `raw/guggenheimer/megillah-pairs.json` and `raw/guggenheimer/jt-megillah-other-tractates.json`.
  - **Exact links were read too.** 35 of the 211 had exact lines already, and now have the right ones, or the one segment that has the matter. 13 of the 51 had exact lines, on another matter.
  - **Eight drops confirmed by the user:** 3:7:6 ↔ Gittin 56b, 1:11:4 ↔ Bava Batra 74b, 1:5:4 ↔ Niddah 61b, 1:6:4 ↔ Ketubot 35a, 1:6:4-5 ↔ Ketubot 35b, 1:9:15 ↔ Sanhedrin 38b:14, 1:9:11 ↔ Bava Batra 14a:5 and 1:9:11 ↔ Menachot 32a:1. They share a subject or a name, but not the matter.
  - **15 new pairs credited to Guggenheimer:** 6 inside Megillah and 9 to other tractates. Two notes print another page: 1:5:7 ↔ Sanhedrin 11b:4 (printed "Megillah 11b") and 2:5:6 ↔ Yoma 88a:1 (printed 87a). He gets no second-witness mark.
  - **A page that he cites only for Rashi (D-099, D-100): the test is the Gemara line.** 1:4:8 ↔ Megillah 5a:12 was checked again at the user’s request. The line itself says why Hakhel is delayed, "חגיגה והקהל — משום דאכתי לא מטא זמן חיובייהו", so the pair stays. *Tosefta Kifshutah* also names it.
  - **Sefaria’s own links to Bavli Berakhot stay under its name:** 10, in the list `berakhot`. Its link of 4:12:6 to "Berakhot 28" names no side of the page, and is not used.
  - **32 new pairs from the commentaries:** 15 credited to *Mareh HaPanim* (all 106 comments read) and 17 to *Tosefta Kifshutah* (the 120 comments that name both Talmuds). Second source: 111 marks on pairs (55 and 56) and 1 on an existing Tosefta link.
  - **Twelve parallels that no source names,** each approved by name, with the provenance `text-comparison` of D-099: 1:6:3 ↔ Beitzah 37a:9-10, 1:10:9 ↔ Yoma 5a:9-10, 1:11:3 ↔ Avodah Zarah 24b:6-8, 2:2:2 ↔ 18a:30, 2:5:4 ↔ 20a:8, 2:5:6 ↔ 20a:10, 2:6:3 ↔ 20b:15-16, 2:7:5 ↔ Menachot 72b:7, 4:1:13 ↔ 32a:17, 4:5:6 ↔ 24a:5-8, 4:6:2 ↔ 24a:14-15 and 4:12:5 ↔ Menachot 34a:3.
  - **Seven weaker links kept by the user:** 3:1:3 ↔ Berakhot 25a:13, 1:4:8 ↔ 5a:12, 4:3:3 ↔ 23a:11, 3:3:2 ↔ 28b:2-3, 1:5:7 ↔ Arakhin 31b:8, 2:2:3 ↔ Bava Batra 120a:4 and 1:8:2 ↔ 8a:10.
  - **Bava Batra 14a (left open in D-101) is closed.** Line 10 has only the general rule that one exclusion after another includes, so JT Rosh Hashanah 1:1:2 gets no pair there.
  - **Eight new verified counterparts, 200 in all:** Berakhot 25a:13 ↔ 3:1:3, 7a:1 ↔ 1:5:2, 8a:10 ↔ 1:8:2, Shabbat 108a:2 ↔ 1:9:9, Moed Katan 21b:3 ↔ 4:4:5, 24a:4 ↔ 4:5:4, 25a:11-12 ↔ 4:10:5 and 24a:14-15 ↔ 4:6:2.
  - **Two alignment exceptions, 88 rows in all:** Berakhot 15a:25 ↔ 2:5:2 and Beitzah 28b:5 ↔ 1:6:2.
  - **Homepage.** The passage of Berakhot 33b counts 9 Yerushalmi parallels, not 8, since 33b:18 ↔ JT Megillah 4:10:3 is now on the page.
  - **`/updates`.** *Megillah* is in "Commentaries read in full", and the roadmap names Moed Katan, Chagigah and Shekalim.
  - **Texts.** `raw/jt-cache/` has seven halakhot of JT Megillah in Hebrew and English, `bavli-megillah-amudim.json` (11 amudim) and `yerushalmi-megillah-halakhot.json` (15 halakhot) for the audit, and `bavli-pages.json` has 43 more pages (388). They come from the fetch of D-104.
- **Totals:** **59,609** parallels (59,580 + 29) in **8,745** data files (8 new snippets). Guggenheimer 736 entries, *Tosefta Kifshutah* 2,360, *Mareh HaPanim* 539, *Yefeh Einayim* 968, *Mesoret HaShas* 12,178, text comparison 80; Tosefta links 11,764. `alsoAttestedBy` on **5,736** entries. Connections: 182 books, 4,358 edges, 39,314 connections (16,663 within a masechet). 0 external and 0 data requests from `/`, across all four tabs, in English and in Hebrew.
- **Tests:** `tests/liveMegillahCommentaries.test.ts` checks both commentary lists as built. `tests/liveReviewedPairs.test.ts` and `tests/jtCrossPairs.test.ts` hold *Megillah* to the rules of the earlier tractates, and the first checks all 40 `text-comparison` pairs. Older test files follow the new counts. **678/678** pass; typecheck and build are clean; `npm run audit:quality` reports 0 structural and symmetry issues and 0 gate violations, with 10 low / 4 misaligned pinned as before.
- **Docs:** Old totals that earlier decisions had missed are corrected: in `GEMINI.md` the files and tests, in `CLAUDE.md` the entries and sections of the live tractates, and in `ARCHITECTURE.md` one of the two counts of `alsoAttestedBy`.
- **Reason:** A link should open on the lines that have the matter, and name the one who gave it.

#### D-106: All of *Moed Katan* in one pass, and the six Yoma parallels

- **Date:** 2026-12-30
- **Extends:** D-026, D-052, D-061, D-081, D-087, D-088, D-089, D-090, D-091, D-092, D-098, D-099, D-100, D-101, D-102, D-104, D-105.
- **Decision:**
  - **One pass, as in D-098 – D-102 and D-105.** No whole-page Sefaria link is left on JT Moed Katan (145 before: 101 inside the tractate and 44 to others). 139 links are on exact lines and 22 are dropped with reasons. The lists are `raw/guggenheimer/moed-katan-pairs.json` and `raw/guggenheimer/jt-moed-katan-other-tractates.json`. 16 of these 161 links had exact lines already, but the wrong ones or too few.
  - **Six links moved to the page that has the matter:** 1:7:2 from Chagigah 2a to 2b:1-2 and from Pesachim 88a to 88b:1, 3:5:23 from Nedarim 56a to 56b:3-4 and from Sanhedrin 20a to 20b:1-2, 3:7:15 from Shabbat 105b to 106a:1 and 3:7:19 from Makkot 10b to 10a:23.
  - **Four drops confirmed by the user:** 1:5:4 ↔ Pesachim 68a-68b, 3:1:16 ↔ 19b:3-4, 3:5:20 ↔ Taanit 31a and 3:9:2 ↔ 28b.
  - **7 new pairs credited to Guggenheimer:** 4 inside Moed Katan and 3 to other tractates. Four notes print another page, and `citedAs` keeps it: 3:5:20 ↔ 28a:23, 3:8:5 ↔ 22b:12-13, 3:8:6 ↔ 23a:8 and 3:7:5 ↔ Sanhedrin 60a:15. He gets no second-witness mark. 3:8:9 ↔ 22b:1 is not his: Sefaria links the whole leaf 22.
  - **Sefaria’s own links to Bavli Berakhot stay under its name:** 7, in the list `berakhot`. Its links of 3:1:12 to 9a and 3:1:13 to 19a are not used.
  - **14 new pairs from the commentaries:** 8 credited to *Mareh HaPanim* (all 49 comments read) and 6 to *Tosefta Kifshutah* (67 comments). Second source: 36 marks on pairs (13 and 23) and 2 on existing Tosefta links. The test of D-105 (the Gemara line itself has the matter) let in 1:2:2 ↔ 4b:5-9 and 3:7:8 ↔ 26a:11-13, which *Mareh HaPanim* cites for Tosafot.
  - **Sixteen parallels of Moed Katan that no source names,** each approved by name, as `text-comparison`: 1:1:4 ↔ 4a:16, 1:2:7 ↔ 6a:10-12, 1:5:4 ↔ 25a:17-18, 1:6:4 ↔ 8b:6, 3:1:2 ↔ Taanit 17a:10, 3:5:3 ↔ 19b:6-7, 3:5:7 ↔ 11b:9, 3:5:8 ↔ 11b:12, 3:5:16 ↔ 15a:3 and 15b:7, 3:5:22 ↔ 27a:15, 3:8:2 ↔ 22a:13, 3:8:3 ↔ 24a:10, 3:8:8 ↔ 22b:11, 3:8:10 ↔ 22b:7 and 3:9:2 ↔ 27b:5-6. 3:1:8 ↔ Rosh Hashanah 21b:9 is left out.
  - **The six parallels of Yoma that D-098 left open are built,** in `raw/text-comparison/yoma-pairs.json`: 1:1:26 ↔ 5a:9-10, 1:5:8 ↔ 53a:17-19, 4:1:7 ↔ 40b:10, 5:1:7 ↔ 48a:4, 7:1:5 ↔ 69b:17-21 and 8:3:2 ↔ 76a:12-14.
  - **The weaker links in section B of the review stay,** as the user decided. They are listed in `TASKS.md`.
  - **A gap in the audit is closed.** `AUDIT_ONLY_TEXTS` in `scripts/audit-catalog-quality.ts` did not name the text files of Megillah (D-105) and Moed Katan, so the audit skipped pairs on those pages in silence, and the "0 violations" of D-105 did not cover them. The four files are in the list now, and a test in `tests/auditGate.test.ts` fails when a file is missing. The audit then flagged 14 pairs (9 of D-105 and 5 of D-106), and all of them were read again in both texts. None was wrong. 12 have a row in the gate, and the other two are next.
  - **Two pairs of D-105 are wider by one segment.** 28b:2-3 ↔ JT Megillah 3:3:2 is now 3:3:1-2, and 24b:9 ↔ 4:8:2 is now 4:8:1-2 (both credited to *Tosefta Kifshutah*). The segment explains the mishnah before it, and the mishnah has the shared words. The rule of D-089 on pairs with both flags is unchanged.
  - **Ten new verified counterparts, 210 in all:** Avodah Zarah 13a:10-12 ↔ 3:1:3, Beitzah 11b:5-6 ↔ 1:4:5, 10b:12 ↔ 2:4:7, Nedarim 23a:1-3 ↔ 3:1:14, Shabbat 106a:1 ↔ 3:7:15, 12b:7 ↔ 1:8:4 and 27b:5-6 ↔ 3:9:2; and on JT Megillah, Bava Batra 15a:6 ↔ 3:7:2, 5a:12 ↔ 1:4:8 and Temurah 14b:16 ↔ 1:12:8.
  - **Eleven alignment rows, 99 in all:** 16a:17-19 and 17a:1-2 ↔ 3:1:12 and 10a:1-2 ↔ 1:8:2; and on JT Megillah, 18a:30 ↔ 2:2:2, 20a:8 ↔ 2:5:4, 7a:21 ↔ 1:4:14 and Berakhot 15a:25 ↔ 2:5:2 on the way back.
  - **`/updates`.** *Moed Katan* is in "Commentaries read in full", and the roadmap names Chagigah and Shekalim.
  - **Texts.** `raw/jt-cache/` has two halakhot of JT Moed Katan in Hebrew and English, `bavli-moed-katan-amudim.json` (15 amudim) and `yerushalmi-moed-katan-halakhot.json` (9 halakhot) for the audit, and `bavli-pages.json` has 18 more pages (406). They come from the fetch of D-104.
- **Totals:** **59,663** parallels (59,609 + 54) in **8,752** data files (6 new snippets and the list of Ketubot 4a). Guggenheimer 750 entries, *Tosefta Kifshutah* 2,372, *Mareh HaPanim* 555, *Yefeh Einayim* 968, *Mesoret HaShas* 12,178, text comparison 124; Tosefta links 11,764. `alsoAttestedBy` on **5,802** entries. Connections: 182 books, 4,359 edges, 39,342 connections (16,684 within a masechet). 0 external and 0 data requests from `/`, across all four tabs, in English and in Hebrew.
- **Tests:** `tests/liveMoedKatanCommentaries.test.ts` checks both commentary lists as built. `tests/liveReviewedPairs.test.ts` and `tests/jtCrossPairs.test.ts` hold *Moed Katan* to the rules of the earlier tractates, and the first checks all 62 `text-comparison` pairs. The example of a whole-amud link in `tests/ui.test.tsx` is now Kiddushin 63b ↔ JT Yevamot 2:11:2, since Bava Metzia 59b ↔ JT Moed Katan 3:1:5 is dropped. **702/702** pass, file by file in small groups; typecheck and build are clean; `npm run audit:quality` reports 0 structural and symmetry issues and 0 gate violations, with 10 low / 4 misaligned pinned as before.
- **Open:** 36 older pairs (34 of *Yefeh Einayim* and 2 of Guggenheimer) are still outside the audit, because one side is not in the cache.
- **Reason:** A link should open on the lines that have the matter, and name the one who gave it. An audit should say when it could not look.

#### D-107: All of *Chagigah* in one pass, and the open parallels of Eruvin and Pesachim

- **Date:** 2026-12-30
- **Extends:** D-026, D-052, D-081, D-087, D-088, D-089, D-090, D-091, D-093, D-094, D-095, D-097, D-099, D-105, D-106.
- **Decision:**
  - **One pass, as in D-098 – D-102, D-105 and D-106.** No whole-page Sefaria link is left on JT Chagigah (107 before: 53 inside the tractate and 54 to others). 114 links are on exact lines and 13 are dropped with reasons. The lists are `raw/guggenheimer/chagigah-pairs.json` and `raw/guggenheimer/jt-chagigah-other-tractates.json`. 20 of these 127 links had exact lines already, but the wrong ones, too few, or a duplicate.
  - **Two links of 3:2:8 ran over several pages.** Sefaria links Zevachim 47a:12 to 57b:12, a whole chapter; the matter is on 50b:9-11, and the link is there now. It links Pesachim 18b-19a; the link is on 18b:14-17. The last sentence of that passage runs into 19a:1, but a moved link opens on one page only, so 19a no longer shows it. The user accepted that.
  - **Three drops confirmed by the user:** 1:1:16 ↔ 4a, 3:2:8 ↔ Bava Kamma 25a and 3:3:4 ↔ 25a.
  - **3 new pairs credited to Guggenheimer:** 3:4:2 ↔ 25a:2-3, 1:7:4 ↔ Sotah 47a:3 and 3:2:5 ↔ Menachot 24a:1-6. He gets no second-witness mark. Sefaria has no link from JT Chagigah to Bavli Berakhot.
  - **21 new pairs from the commentaries:** 13 credited to *Mareh HaPanim* (all 62 comments read) and 8 to *Tosefta Kifshutah* (116 comments). Second source: 66 marks on pairs (28 and 38) and 10 on existing Tosefta links. The test of D-105 (the Gemara line itself has the matter) let in 1:6:2 ↔ 9a:7, 2:4:3 ↔ 18a:2-3 and 3:1:3 ↔ 21b:2 and 22a:2, which *Mareh HaPanim* cites for Tosafot.
  - **One pair is wider than the comment.** *Tosefta Kifshutah* names 1:4:3, which has seven words. The pair is 1:4:2-3 ↔ 8a:9-10, by the rule of D-089 on pairs with both flags.
  - **Fifteen parallels of Chagigah that no source names,** each approved by name, as `text-comparison`: 1:1:13 and 1:1:15 ↔ 4a:13, 1:4:2 ↔ 8b:1 and Sukkah 48a:3, 1:6:2 ↔ Pesachim 70b:10-11, 1:7:5 ↔ Ketubot 17a:11, 1:8:3 ↔ 10a:9, 1:8:11 ↔ Gittin 60b:6, 2:1:4 ↔ 5a:10, 2:1:6 ↔ 13a:5, 2:1:9 ↔ 15a:5, 2:2:5 ↔ Sotah 47a:12-13 and Sanhedrin 107b:12-13, 3:3:4 ↔ 24b:11 and 3:4:12 ↔ 25b:14. 3:1:3 ↔ Pesachim 118a:12 and Makkot 23a:4 are left out.
  - **The parallels that D-095 and D-093 left open are built,** in `raw/text-comparison/eruvin-pairs.json` and `raw/text-comparison/pesachim-pairs.json`: JT Eruvin 3:4:5 ↔ 55b:15, 3:9:2 ↔ 39b:5-6, 4:8:2 ↔ 51a:17-18 and 51b:1-2, 9:1:3 ↔ 89a:14-16; JT Pesachim 5:8:3 ↔ 65b:1 and Zevachim 35a:2-6. 51b:1-2 and Zevachim 35a:2-6 were found while the five were read again. Sefaria’s link of 9:1:2 to 89a:14-16 stays.
  - **The weaker links in section B of the review stay,** as the user decided. They are listed in `TASKS.md`.
  - **Nine new verified counterparts, 219 in all:** 4a:13 ↔ 1:1:13, 21b:2 ↔ 3:1:3, 23b:4 ↔ 2:5:5, 26a:3 ↔ 3:5:2, 26a:12-14 ↔ 3:7:3, Moed Katan 9a:24 and 9b:1 ↔ 1:7:6, Chullin 35b:1 ↔ 2:7:2, and Eruvin 55b:15 ↔ JT Eruvin 3:4:5. **Four alignment rows, 103 in all:** Beitzah 11b:12-13 ↔ 3:7:2 and 19a:10-11 ↔ 2:6:2, both ways.
  - **`/updates`.** *Chagigah* is in "Commentaries read in full", and the roadmap names Shekalim.
  - **Texts.** `raw/jt-cache/` has `bavli-chagigah-amudim.json` (9 amudim) and `yerushalmi-chagigah-halakhot.json` (9 halakhot) for the audit, both in `AUDIT_ONLY_TEXTS`, and `bavli-pages.json` has 18 more pages (424). They come from the fetch of D-104.
  - **Vercel Web Analytics, in the commit before this one.** `src/app/SiteAnalytics.tsx` sends page views from the app’s own routes on the deployed site only: one for each daf or halakha, and never the query. The rule for `/` is now "zero external and zero data requests". The script and the page view go to the site’s own domain.
- **Totals:** **59,707** parallels (59,663 + 44) in **8,752** data files. Guggenheimer 756 entries, *Tosefta Kifshutah* 2,388, *Mareh HaPanim* 581, *Yefeh Einayim* 968, *Mesoret HaShas* 12,178, text comparison 168; Tosefta links 11,764. `alsoAttestedBy` on **5,924** entries. Connections: 182 books, 4,360 edges, 39,375 connections (16,710 within a masechet). 0 external and 0 data requests from `/`, across all four tabs, in English and in Hebrew.
- **Tests:** `tests/liveChagigahCommentaries.test.ts` checks both commentary lists as built. `tests/liveReviewedPairs.test.ts` and `tests/jtCrossPairs.test.ts` hold *Chagigah* to the rules of the earlier tractates, and the first checks all 84 `text-comparison` pairs. The tests that held the five open parallels unbuilt now hold them to their approved lines, with no commentary credited. **730/730** pass, file by file in small groups; typecheck and build are clean; `npm run audit:quality` reports 0 structural and symmetry issues and 0 gate violations, with 10 low / 4 misaligned pinned as before.
- **Reason:** A link should open on the lines that have the matter, and name the one who gave it.

#### D-108: All of *Shekalim* in One Pass, the Last Tractate of Seder Moed

- **Date:** 2026-12-30
- **Extends:** D-026, D-052, D-081, D-088, D-089, D-091, D-092, D-094, D-098, D-099, D-100, D-102, D-105, D-106, D-107.
- **Decision:**
  - **One pass, as in D-098 – D-102 and D-105 – D-107.** *Shekalim* has no Bavli, so every link goes to another tractate, and there is only one Guggenheimer list, `raw/guggenheimer/jt-shekalim-other-tractates.json`. No whole-page Sefaria link is left on JT Shekalim (150 before). 135 links are on exact lines and 20 are dropped with reasons. 5 of these 155 links had exact lines already, but too few or the wrong ones.
  - **Eleven links moved to another page,** because Sefaria names the wrong side of the leaf, or another leaf: for example 2:1:1 from Bekhorot 21a to 51a:5, and 1:3:4 from Yoma 62b to 62a:10. Three more moved to the segment that has the matter: 1:2:2 to 1:2:3 (Gittin 36b:3), 6:3:4 to 6:3:3 (Yoma 33b:1) and 6:4:4 to 6:4:3 (Menachot 106b:17).
  - **Fourteen drops confirmed by the user:** 1:1:15 ↔ Yevamot 61a, 2:3:4 ↔ Bekhorot 20a, 3:1:2 ↔ Megillah 4a, 4:1:3 ↔ Pesachim 76b:11, 4:2:4 ↔ Zevachim 62a, 5:1:5 ↔ Megillah 3a, 5:3:1 ↔ Arakhin 16a, 6:1:6 ↔ Yoma 21b, 6:1:14 ↔ Nazir 8b, 6:4:2 ↔ Menachot 27a, 7:2:5 ↔ Chullin 9b, 7:2:8 ↔ Chullin 7a, 7:3:4 ↔ Menachot 73a and 8:1:2 ↔ Shabbat 17b. The other six are duplicates, or a wrong page beside the right one.
  - **13 new pairs credited to Guggenheimer.** He gets no second-witness mark. Sefaria’s own link of 6:3:2 to Berakhot 60a:12 is built under its name, and 8:4:3 ↔ Berakhot 51b:22 is his.
  - **Four links that cross to the next page.** Sefaria links 4:4:6 to Temurah 19b-20a, 6:2:3 to Yoma 77b-78a, 6:3:4 to Menachot 98b-99a and 7:3:9 to Menachot 51b-52a. A moved link opens on one page only, so Sefaria’s link is on the first page. The second page has the matter too, and Guggenheimer’s note names it, so it is a pair of his: Temurah 20a:1-4, Yoma 78a:1, Menachot 99a:6-7 and 52a:1-3. The user approved that. Where no note names the second page, it stays without a link, as with Pesachim 19a in D-107.
  - **43 new pairs from the commentaries:** 23 credited to *Mareh HaPanim* (all 84 comments read) and 20 to *Tosefta Kifshutah* (76 comments). Second source: 60 marks on pairs (31 and 29) and 11 on existing Tosefta links. No new Tosefta link (D-052).
  - **56 parallels that no source names,** as `text-comparison`, in `raw/text-comparison/shekalim-pairs.json`. The user approved them as rows 1–41 of section A of the review; a row may name two or more passages. Nineteen rows are passages that stand in another Yerushalmi tractate too, where the site already links them. 3:2:9 and 8:1:3 tell the same story, so each is linked to Menachot 103b:19-22 and 104a:1-3. One pair is with Bavli Berakhot: 3:2:6 ↔ 55a:6. Rows 42 and 43 are left out: 3:2:7 ↔ Nedarim 49b:9 and 6:1:5 ↔ Menachot 99a:12.
  - **The weaker links in section B of the review stay,** as the user decided. They are listed in `TASKS.md`.
  - **Eight new verified counterparts, 227 in all:** 8:4:3 ↔ Berakhot 51b:22 and Pesachim 114a:6, 4:2:6 ↔ Bava Metzia 70a:5, 5:4:5 ↔ Beitzah 16a:1, 7:2:5 ↔ Chullin 95b:15, 7:3:4 ↔ Menachot 90a:9-10, 8:2:4 ↔ Tamid 29a:11 and 1:4:4 ↔ Eruvin 69b:5. **Four alignment rows, 107 in all:** 7:2:7 ↔ Chullin 95a:6 and 3:2:6 ↔ Nedarim 49b:10, both ways.
  - **`/updates` and `/about`.** *Shekalim* is in "Commentaries read in full", after Pesachim, in the order of the Shas. `/about` says 13 tractates from the same list, with no text to edit. "Coming next" names "the tractates after Seder Moed".
  - **`COMMENTARY_TRACTATES`.** The test that ties it to `raw/` asks for a list inside the Bavli only where the tractate has one.
  - **Texts.** `raw/jt-cache/` has `yerushalmi-shekalim-halakhot.json` (9 halakhot) for the audit, in `AUDIT_ONLY_TEXTS`, three halakhot for the snippets (3:2, 6:3, 8:4), and `bavli-pages.json` has 56 more pages (480). They come from the fetch of D-104.
- **Totals:** **59,884** parallels (59,707 + 177) in **8,755** data files. Guggenheimer 782 entries, *Tosefta Kifshutah* 2,428, *Mareh HaPanim* 627, *Yefeh Einayim* 968, *Mesoret HaShas* 12,178, text comparison 280; Tosefta links 11,764. `alsoAttestedBy` on **6,043** entries. Connections: 182 books, 4,365 edges, 39,468 connections (16,710 within a masechet).
- **Tests:** `tests/liveShekalimCommentaries.test.ts` checks both commentary lists as built. `tests/jtCrossPairs.test.ts` holds the Guggenheimer list to the rules of the earlier tractates, and `tests/liveReviewedPairs.test.ts` checks all 140 `text-comparison` pairs. **756/756** pass, in small groups; typecheck and build are clean; `npm run audit:quality` reports 0 structural and symmetry issues and 0 gate violations, with 10 low / 4 misaligned pinned as before.
- **Reason:** A link should open on the lines that have the matter, and name the one who gave it.

#### D-109: One Header and Footer Around the Reader, and About as a Page

- **Date:** 2026-12-30
- **Supersedes:** the About modal of D-021 (and its place in D-031, D-033, D-037 and D-047), the separate top rows of `/updates` and `/connections`, and their one-line footers. **Keeps:** every disclosure of D-047, the zero external and zero data requests on `/`, and the reader’s own `TopBar`.
- **Decision:**
  - **One header (`SiteHeader.tsx`) and one footer (`SiteFooter.tsx`)** on Home, `/connections`, `/updates` and `/about`. The links are always Connections, Updates, About, in this order ("קשרים", "עדכונים", "אודות"), then the `ע · E` switch. The wordmark links to `/`, and on Home the headline is the `h1`. The current page has `aria-current="page"`, a white underline and white text. Its weight and size do not change, since that would move the other links.
  - **One frame (`SitePageFrame.tsx`)** for the three pages: a 1200px column, with title and subtitle on the wordmark’s edge. `scrollbar-gutter: stable` applies only where the shared header is, so the reader is unchanged.
  - **About is a page, `/about` (`AboutPage.tsx`).** `AboutDialog.tsx` is deleted, and the reader’s About button is a link. The browser’s Back returns to the same daf with its parallel open; the scroll position in the daf is not kept, as it was behind the modal.
  - **Counts come from the data.** `src/app/indexProgress.ts` gives both `/updates` and `/about` the number of tractates of each index, and both pages use one list for "Commentaries read in full" (`COMMENTARY_TRACTATES`). The text of `/about` has no number of its own.
  - **Editions come from the data manifest.** `src/app/editions.ts` joins the Hebrew and the English title of one work only where they agree. All 71 Tosefta and Midrash editions, their licenses and the snapshot date are listed as before.
  - **Requests.** `/about` loads `manifest.json` and `coverage.json`. `/` still loads nothing.
  - **Navigation.** `navigatePage()` opens a page at its top, and a link to the open page adds no history entry. `SiteAnalytics` counts `/about` as a page of its own. `vercel.json` already sends every path to the app.
  - **Text.** All strings of the page are in `MESSAGES` (`src/app/i18n.ts`), in English and in Hebrew without Latin letters. The user set the wording "הוא לא נבנה על ידי ספריא".
  - **The ring on `/connections`** no longer cuts off the label "YERUSHALMI (39)".
  - **The category badges (added the same day, user).** Each letter has its own baseline in `CategoryBadge.tsx`, measured on SBL Hebrew, so that the middle of its ink is the middle of the shape. `dominant-baseline: central` centred the line box of the font, and only י stood in the middle: מ, ב and ת were about 2 units of 32 too low, and מד nearly as much. This holds wherever the badge is used.
  - **Both letters of Talmud on `/about` and `/updates`.** The legend shows ב and י side by side (`LEGEND_GLYPHS` in `categories.ts`). Every cell or row keeps the width of two badges and centres its own in it, so the texts line up in both languages and at every width.
- **Tests:** `tests/sitePages.test.tsx` holds the header and footer equal on the four pages in both languages, the direct load of `/about`, its counts against the rows of `/updates`, every edition and license, and the Hebrew. The x and y of each nav link were measured in a browser and are the same on the four pages, at 1440, 768, 390 and 360 px, in English and Hebrew.
- **Reason:** The links moved from page to page, and About had grown too long for a modal. A page can be linked to, reloaded and counted.

#### D-110: Seder Nashim, Starting with *Yevamot*

- **Date:** 2026-12-30 (first part: the fetch and the audit gate; second part: all of *Yevamot*)
- **Extends:** D-061, D-078, D-081, D-089, D-099, D-104, D-106, D-108.
- **Corrects:** D-106, which said that 36 older pairs need a fetch before the audit can measure them.
- **Decision:**
  - **Seder Nashim is next, *Yevamot* first** (user). `/updates` names it under "Coming next".
  - **One fetch for the seven tractates.** `scripts/fetch-shabbat-ye-texts.ts --only seder-nashim`, built like the batch of D-104: 56 chapters of the Yerushalmi with Guggenheimer’s notes, *Mareh HaPanim* on all 71 chapters, and 419 Bavli pages (240 of Seder Nashim, 179 of other tractates) that no cache holds. These 546 requests are known. After them the run reads the new notes and fetches the pages that they cite. 15 of the 71 chapters are cached from the *Yefeh Einayim* work. Sefaria has *Mareh HaPanim* on every chapter of the seven tractates.
  - **The gate measures every reviewed pair.** The audit skipped 245 of them, because the text of one side was not in its cache: the 36 pairs of D-106 between two passages of Talmud, and 209 of *Yefeh Einayim* to a Midrash, which D-106 did not mention. All of these texts were on the Mac already, from the fetches for *Yefeh Einayim*, so nothing had to be fetched. They are now in `raw/jt-cache/`: 4 pages in `bavli-pages.json` (484), 27 halakhot in `yerushalmi-other-halakhot.json`, and 145 sections in `midrash-sections.json`, which holds only the lines near a parallel. Sixteen more sections were in `raw/ye-cache/` and `raw/texts/midrash/` inside a whole chapter, and the audit now finds a section there.
  - **A reviewed pair without a text fails the gate** (`auditGateViolations`, `unmeasured`), so this cannot happen in silence again.
  - **Result:** 231 of the 245 pairs pass. The other 14 were read again in both texts, and each is named by its commentary and answers the same question. **Twelve new verified counterparts, 239 in all:** Ketubot 7a:1 ↔ JT Berakhot 2:6:3, and Shabbat 54b:20 ↔ JT Ketubot 13:1:2, 108a:7 ↔ Tanchuma, Lech Lecha 18:3, 114a:1 ↔ Tanchuma, Bereshit 2:2 and Shir HaShirim Rabbah 5:16:4, 115a:5 ↔ Soferim 5:14, 116a:1 ↔ Sifrei Bamidbar 84:1, 138b:9 ↔ Lekach Tov, Exodus 12:26:1, 13a:10 ↔ Sifra, Acharei Mot 13:15, 65b:4 ↔ Sifra, Shemini 9:3, 87a:9 ↔ Mekhilta, Bachodesh 3:7 and 98b:1 ↔ Bamidbar Rabbah 6:4. **Two alignment rows:** 31b:9-10 ↔ Tanchuma, Noach 1:2 and 87b:1 ↔ Seder Olam Rabbah 5:1.
  - **JT Shekalim 3:2:6 ↔ Nedarim 49b:9-10** (user), in place of 49b:10, so that the matron, the wine and the closing verse are on the lines. The two alignment rows of 49b:10 are gone, so there are 107 rows, as before.
- **Totals after the first part:** unchanged: **59,884** parallels in **8,755** data files; Tosefta links 11,764.
- **Tests:** `tests/auditGate.test.ts` holds the new rows, and that a pair without a text fails. **756/756** pass, in small groups; typecheck and build are clean; `npm run audit:quality` reports 0 structural and symmetry issues and 0 gate violations, with 10 low / 4 misaligned pinned as before.
- **Reason:** A gate that skips a pair says nothing about it, and looks the same as a gate that passed it.
- **Second part, all of *Yevamot*:**
  - **One pass, as in D-098 – D-102 and D-105 – D-108,** with two Guggenheimer lists, one inside the tractate and one to the others. Inside *Yevamot*: 263 Sefaria links on exact lines, 33 dropped, 38 new pairs, 23 references rejected. To other tractates: 147, 24, 48 and 8. No whole-page link is left from JT Yevamot to another Bavli tractate (461 before). He gets no second-witness mark.
  - **Nine links moved to another page,** because Sefaria names the wrong side of the leaf or another leaf: 1:1:20 to Yevamot 10b:9-12, 4:4:3 to Sanhedrin 28b:11, 4:11:8 to Gittin 4a:5, 6:4:3 to Yevamot 59a:10-12, 7:3:5 to Beitzah 3b:7, 8:1:5 to Zevachim 82b:11-13, 8:3:11 to Kiddushin 71a:7, 10:1:7 to Yevamot 90b:13 and 12:6:2 to Yevamot 101b:7.
  - **Where a note prints a wrong page,** the pair is on the page that has the matter: 10:5:4 ↔ Kiddushin 67b:8 (prints 88b), 12:4:2 ↔ Nedarim 73a:3 (93a), 15:3:9 ↔ Bava Metzia 39a:1 (29a) and 16:3:4 ↔ Yevamot 120a:16 (120b).
  - **All 57 drops confirmed by the user,** each with its reason in the lists. The closest were 4:11:2 ↔ Ketubot 60a, 8:1:12 ↔ Shevuot 27b, 12:3:2 ↔ Bava Batra 2b, 13:1:12 ↔ Gittin 33a and 4:2:3 ↔ Chullin 20a. The last was the only link of Chullin 20a, so that page has no list now.
  - **72 new pairs from the commentaries:** 25 credited to *Mareh HaPanim* (all 231 comments read) and 47 to *Tosefta Kifshutah* (the 284 comments that name both Talmuds). Second source: 145 marks on pairs (67 and 78) and 37 on existing Tosefta links. No new Tosefta link (D-052).
  - **Six new links with Bavli *Berakhot*:** 10b:22 and 10b:24 ↔ 2:4:3, 33a:4 ↔ 16:3:6, 47b:16-17 ↔ 11:6:2, and 63b:24 and 64a:1 ↔ 4:12:3.
  - **16 parallels that no source names,** as `text-comparison`, in `raw/text-comparison/yevamot-pairs.json`, all approved by the user: 1:2:7 ↔ Niddah 52b:5, 2:6:5 ↔ 23a:11 and Kiddushin 68b:3, 7:1:4 ↔ 66b:5, 7:6:2 ↔ 68b:13, 8:2:12 ↔ 60b:14-15, 8:3:2 ↔ 76b:16 and 77a:4, 8:3:5 ↔ 78b:2-3, 9:5:3 ↔ 87a:12, 10:2:2 and 10:6:7 ↔ 95b:7-9, 10:6:4 ↔ 94b:9, 10:7:6 ↔ Kiddushin 16b:2, 15:3:3 ↔ 117a:2-3 and 16:3:2 ↔ 120a:10-11.
  - **The weaker links in section B of the review stay,** as the user decided. They are listed in `TASKS.md`.
  - **Two older Shabbat links (user).** 31b:9-10 is now linked to Tanchuma, Noach 1:1-2, so that the mishnah at its head is in the link; the pair passes the audit by itself, and its alignment row is gone. 98b:1 ↔ Bamidbar Rabbah 6:4 stays.
  - **Seven *Yefeh Einayim* rows on Shabbat** point at the narrowed links to JT Yevamot (`existingId` in the approved batches). No citation changed.
  - **The gate:** 44 new verified counterparts, 283 in all, and 122 alignment rows (107 before).
  - **`/updates` and `/about`.** *Yevamot* is in "Commentaries read in full", and "Coming next" names "the rest of Seder Nashim". `/about` says 14 tractates from the same list.
- **Totals:** **60,063** parallels (59,884 + 179; 990 entries are gone and 1,169 are new, most of them links that moved from a whole page to exact lines) in **8,758** data files. Guggenheimer 954 entries, *Tosefta Kifshutah* 2,522, *Mareh HaPanim* 677, *Yefeh Einayim* 968, *Mesoret HaShas* 12,178, text comparison 312; Tosefta links 11,764. `alsoAttestedBy` on **6,320** entries. Connections: 182 books, 4,368 edges, 39,585 connections (16,782 within a masechet).
- **Tests:** `tests/liveYevamotCommentaries.test.ts` checks both commentary lists as built, `tests/jtCrossPairs.test.ts` and `tests/liveReviewedPairs.test.ts` hold the Guggenheimer lists to the rules of the earlier tractates, and the second also checks all 156 `text-comparison` pairs. **779/779** pass, in small groups; typecheck and build are clean; `npm run audit:quality` reports 0 structural and symmetry issues and 0 gate violations, with 10 low / 4 misaligned pinned as before.
- **Reason, second part:** A link should open on the lines that have the matter, and name the one who gave it.

#### D-111: All of *Ketubot* in One Pass, the Second Tractate of Seder Nashim

- **Date:** 2026-12-30
- **Extends:** D-026, D-052, D-061, D-081, D-087, D-088, D-089, D-090, D-091, D-098 – D-102, D-105 – D-110.
- **Decision:**
  - **One pass, as in D-098 – D-102, D-105 – D-108 and D-110,** with two Guggenheimer lists, one inside the tractate (`raw/guggenheimer/ketubot-pairs.json`) and one to the others (`raw/guggenheimer/jt-ketubot-other-tractates.json`). Inside *Ketubot*: 198 Sefaria links on exact lines, 36 dropped, 47 new pairs, 37 references rejected. To other tractates: 81, 30, 45 and 27. No whole-page link is left from JT Ketubot to another Bavli tractate (336 before). He gets no second-witness mark.
  - **Four links moved to another page,** because Sefaria names the wrong side of the leaf or another leaf: 1:1:4 from Beitzah 3a to 3b:6, 13:2:6 from Nedarim 35b to 35a:4-7, 13:5:3 from Ketubot 108b to 109a:2-3 and 13:7:2 from Bava Kamma 80b to 81b:12. Nine older exact or whole-page links also moved to the lines or segments that have the matter (`3:5:4`, `4:4:7 → 4:4:8`, `5:11:3`, `7:8:2`, `8:1:4`, `8:10:2 → 8:10:1-2`, `9:1:1 → 9:1:7`, `9:2:2`, `12:3:3`).
  - **Where a note prints another page,** the pair is on the page that has the matter: 13:2:6 ↔ Nedarim 35a:4-7 (prints 35b), 2:10:7 ↔ Ketubot 28b:13 (38b), 11:2:4 ↔ Gittin 35a:13 (25a) and 4:12:2 ↔ Bava Batra 126a:7 (136a).
  - **All 66 drops confirmed by the user,** each with its reason in the lists. The closest were 3:1:4 ↔ Ketubot 29b, 7:7:6 ↔ Ketubot 77a, 11:4:2 ↔ Ketubot 98a, 9:8:4 ↔ Ketubot 88a and 9:7:2 ↔ Bava Kamma 107a.
  - **57 new pairs from the commentaries:** 36 credited to *Mareh HaPanim* (all 279 comments read, `raw/mareh-hapanim/ketubot-pairs.json`) and 21 to *Tosefta Kifshutah* (the 279 comments that name both Talmuds, `raw/tosefta-kifshutah/ketubot-pairs.json`). Second source: 179 marks on pairs (94 and 85) and 43 on existing Tosefta links. No new Tosefta link (D-052).
  - **Two new links with Bavli *Berakhot*:** 63a:23 ↔ 2:6:3 and 47b:16-17 ↔ 3:10:2, each with a static `yerushalmi-other` snippet from `raw/jt-cache/`.
  - **9 parallels that no source names,** as `text-comparison`, in `raw/text-comparison/ketubot-pairs.json`, all approved by the user: 1:2:2 ↔ Kiddushin 11b:6-7, 3:1:16 ↔ Ketubot 30a:5 and Megillah 7b:17-18, 5:1:4 ↔ Ketubot 102a:2, 5:1:5 ↔ Ketubot 102b:3-4, 9:5:3 ↔ Gittin 29a:17, 12:3:3 ↔ Ketubot 103b:2, 12:3:6 ↔ Ketubot 103b:4 and 12:5:2 ↔ Ketubot 104a:17.
  - **The 10 rows of weaker links in section B of the review stay,** as the user decided. They are listed in `TASKS.md`.
  - **One *Yefeh Einayim* row on Shabbat** (`raw/shabbat-11b-26a.approved.json`) points at the narrowed link to JT Ketubot (`existingId` updated only; no citation changed).
  - **The gate:** 42 new verified counterparts, 325 in all, and 129 alignment rows (122 before), with 0 violations (all 9 `text-comparison` pairs pass with no new gate rows).
  - **`/updates` and `/about`.** *Ketubot* is in "Commentaries read in full" (`COMMENTARY_TRACTATES` in `src/app/shasCatalog.ts`), and "Coming next" still names "the rest of Seder Nashim". `/about` counts 15 tractates from the same list.
  - **Texts.** `raw/jt-cache/` has two halakhot of JT Ketubot in Hebrew and English (`Jerusalem_Talmud_Ketubot-2.6.json`, `Jerusalem_Talmud_Ketubot-3.10.json`), `bavli-ketubot-amudim.json` (73 amudim) and `yerushalmi-ketubot-halakhot.json` (47 halakhot) for the audit (both in `AUDIT_ONLY_TEXTS`), and `bavli-pages.json` has 47 more pages including Kiddushin 11b (616 in all).
- **Totals:** **60,233** parallels (60,063 + 170; 704 entries are gone and 874 are new, most of them links that moved from a whole page to exact lines) in **8,761** data files (2 new snippets and `live-ketubot-bavli-30b.json`). Guggenheimer 1,138 entries, *Tosefta Kifshutah* 2,564, *Mareh HaPanim* 749, *Yefeh Einayim* 968, *Mesoret HaShas* 12,178, text comparison 330; Tosefta links 11,764. `alsoAttestedBy` on **6,662** entries. Connections: 182 books, 4,370 edges, 39,677 connections (16,832 within a masechet).
- **Tests:** `tests/liveKetubotCommentaries.test.ts` checks both commentary lists as built, `tests/jtCrossPairs.test.ts` and `tests/liveReviewedPairs.test.ts` hold the Guggenheimer lists to the rules of the earlier tractates, and the second also checks all 165 `text-comparison` pairs. **806/806** pass across 41 test files (in small groups); typecheck and build are clean; `npm run audit:quality` reports 0 structural and symmetry issues and 0 gate violations, with 10 low / 4 misaligned pinned as before.
- **Reason:** A link should open on the lines that have the matter, and name the one who gave it.

#### D-112: All of *Nedarim* in One Pass, the Third Tractate of Seder Nashim

- **Date:** 2026-12-30
- **Extends:** D-026, D-052, D-061, D-081, D-087, D-088, D-089, D-090, D-091, D-098 – D-102, D-105 – D-111.
- **Decision:**
  - **One pass, as in D-098 – D-102, D-105 – D-108, D-110 and D-111,** with two Guggenheimer lists, one inside the tractate (`raw/guggenheimer/nedarim-pairs.json`) and one to the others (`raw/guggenheimer/jt-nedarim-other-tractates.json`). Inside *Nedarim*: 101 Sefaria links on exact lines, 34 dropped, 23 new pairs, 21 references rejected. To other tractates: 56 on exact lines, 7 Sefaria links to Bavli *Berakhot* kept under Sefaria’s name (plus 1 bogus link dropped: `1:3:8 → Berakhot 22a:13`), 18 live links dropped, 9 new pairs, 29 references rejected. No whole-page link is left from JT Nedarim to Bavli (204 before). He gets no second-witness mark.
  - **Four links moved to another page,** because Sefaria names the wrong side of the leaf: `3:1:3` from Nedarim 21a to `21b:3-4`, `3:5:3` from Nedarim 28b to `29a:3`, `6:8:5` from Sanhedrin 11b to `12a:2-4`, and `8:4:2` from Nedarim 61a to `61b:7`. Two exact/segment corrections: `6:2:1 → 6:2:2` on `Berakhot 37a:4` and `10:6:2` widened from `Nedarim 74b:7` to `74b:5-8`.
  - **Where a note prints another page or Sefaria misparsed the tractate,** the pair is on the page that has the matter: `8:4:4 ↔ Nedarim 62b:7` (Guggenheimer prints `Nedarim 63a`), `10:8:4 ↔ Nedarim 77a:1-4` (*Mareh HaPanim* `10:8:4:1` prints `74`), `5:4:4 ↔ Yoma 86b:14` (Sefaria misparsed `"Yoma Babli 86b"` as `Nedarim 86b`), and `11:8:2 ↔ Kiddushin 23b:6-8` (Sefaria misparsed `"Kiddushin Babli 23b"` as `Nedarim 23b`).
  - **All 52 live drops (plus `1:3:8 → Berakhot 22a:13`) confirmed by the user,** each with its reason in the lists. The closest were `1:1:2 ↔ Avodah Zarah 27a`, `3:9:4 ↔ Eruvin 69b`, `6:1:4 ↔ Avodah Zarah 37b`, `9:2:2 ↔ Nedarim 65a` and `9:4:2 ↔ Sanhedrin 27b`. Three amud files whose only links were dropped (`eruvin-bavli-62b`, `nedarim-bavli-2a`, `nedarim-bavli-67b`) are removed.
  - **27 new pairs from the commentaries:** 7 credited to *Mareh HaPanim* (all 86 comments read, `raw/mareh-hapanim/nedarim-pairs.json`) and 20 to *Tosefta Kifshutah* (all 135 comments that name both Talmuds, `raw/tosefta-kifshutah/nedarim-pairs.json`). Second source: 84 marks on pairs (33 and 51) and 42 on existing Tosefta links (2 and 40). No new Tosefta link (D-052).
  - **Seven Sefaria links with Bavli *Berakhot*:** `10b:6-8 ↔ 6:8:8`, `14a:7-10 ↔ 8:1:6` (with *Mareh HaPanim* mark), `35b:16 ↔ 6:1:3`, `37a:4 ↔ 6:2:2`, `44a:3 ↔ 6:1:3`, `63a:23-27 ↔ 6:8:13`, and `63b:1-3 ↔ 6:8:13`, each with a static `yerushalmi-other` snippet from `raw/jt-cache/`.
  - **9 parallels that no source names,** as `text-comparison`, in `raw/text-comparison/nedarim-pairs.json`, all approved by the user: `3:1:5 ↔ Nedarim 23b:1-3`, `3:7:2 ↔ Nedarim 30b:11-12`, `4:2:4 ↔ Nedarim 41b:4`, `4:10:3 ↔ Nedarim 43b:6`, `7:5:3 ↔ Nedarim 56b:3-4`, `7:11:2 ↔ Nedarim 15b:3-5`, `10:2:2 ↔ Nedarim 72b:3`, `10:2:3 ↔ Nedarim 72a:4`, and `11:1:6 ↔ Nedarim 80b:7-8`.
  - **The 6 weaker/close links in section B of the review stay,** as the user decided. They are listed in `TASKS.md`.
  - **Four *Yefeh Einayim* rows on Shabbat** (`raw/shabbat-99a-121b.approved.json` and `raw/shabbat-129b-142b.approved.json`) point at the narrowed links to JT Nedarim (`existingId` updated only; no citation changed).
  - **The gate:** 7 new verified counterparts, 332 in all, and 6 alignment rows, 135 in all (129 before), with 0 violations (all 9 `text-comparison` pairs pass with no new gate rows).
  - **`/updates` and `/about`.** *Nedarim* is in "Commentaries read in full" (`COMMENTARY_TRACTATES` in `src/app/shasCatalog.ts`), and `/about` counts 16 tractates from the same list.
  - **Texts.** `raw/jt-cache/` has four halakhot of JT Nedarim in Hebrew and English (`Jerusalem_Talmud_Nedarim-{6.1,6.2,6.8,8.1}.json`), `bavli-nedarim-amudim.json` (84 amudim) and `yerushalmi-nedarim-halakhot.json` (53 halakhot) for the audit (both in `AUDIT_ONLY_TEXTS`), and `bavli-pages.json` has 23 more pages (639 in all).
  - **Manual desk-reference workflow note:** Added `judaicai.com` (Otzar HaHokhma AI search, 20 free prompts/day) to `CLAUDE.md`, `GEMINI.md`, and `TASKS.md` strictly as a manual spot-check tool for ambiguous citations and missing-text close calls in `D-XXX review.md` (never for bulk indexing; every confirmed parallel is still verified against local Bavli/Yerushalmi lines and credited only to the underlying classic index or `text-comparison`).
- **Totals:** **60,240** parallels (60,233 + 7; 457 entries are gone and 464 are new, most of them links that moved from a whole page to exact lines) in **8,763** data files (+5 Berakhot snippets, -3 empty amud files). Guggenheimer 1,202 entries, *Tosefta Kifshutah* 2,604, *Mareh HaPanim* 763, *Yefeh Einayim* 968, *Mesoret HaShas* 12,178, text comparison 348; Tosefta links 11,764. `alsoAttestedBy` on **6,848** entries. Connections: 182 books, 4,373 edges, 39,700 connections (16,846 within a masechet).
- **Tests:** `tests/liveNedarimCommentaries.test.ts` checks both commentary lists as built, `tests/jtCrossPairs.test.ts` and `tests/liveReviewedPairs.test.ts` hold the Guggenheimer lists to the rules of the earlier tractates, and the second also checks all 174 `text-comparison` pairs. **828/828** pass across 42 test files (in small groups); typecheck and build are clean; `npm run audit:quality` reports 0 structural and symmetry issues and 0 gate violations, with 10 low / 4 misaligned pinned as before.
- **Reason:** A link should open on the lines that have the matter, and name the one who gave it.

#### D-113: All of *Nazir* in One Pass, the Fourth Tractate of Seder Nashim

- **Date:** 2026-12-31
- **Extends:** D-026, D-052, D-061, D-081, D-087, D-088, D-089, D-090, D-091, D-098 – D-102, D-105 – D-112.
- **Decision:**
  - **One pass, as in D-098 – D-102, D-105 – D-108 and D-110 – D-112,** with two Guggenheimer lists, one inside the tractate (`raw/guggenheimer/nazir-pairs.json`) and one to the others (`raw/guggenheimer/jt-nazir-other-tractates.json`). Inside *Nazir*: 76 Sefaria links on exact lines, 22 dropped, 15 new pairs, 3 attested (on non-Sefaria pairs), 20 references rejected. To other tractates: 46 on exact lines, 2 Sefaria links to Bavli *Berakhot* kept under Sefaria’s name, 29 live links dropped, 18 new pairs, 29 references rejected. No whole-page link is left from JT Nazir to Bavli (172 before).
  - **Four links moved to another page (plus Sefaria tractate misparses):** `5:1:12` from Nazir 32a to `Nazir 31b:3`, `6:1:13` from Keritot 13a to `Keritot 13b:6-7`, `9:1:2` from Menachot 72b to `Menachot 73b:6`, `9:1:3` from Sanhedrin 105b to `Sanhedrin 105a:8`, and `1:2:5` to `Shevuot 22b:9` & `23b:14` (Sefaria misread Guggenheimer’s *"Šebuot 22b, 23b"* as Nazir 22b, 23b). Four small exact/segment corrections: `1:2:3` (`Nazir 8b:10-11 → 8b:9-10`), `7:1:21` (`Bava Kamma 81b:21 → 81b:16-17`), `6:1:11 → 6:1:10` on `Chullin 97b:8`, and *Mareh HaPanim* `5:1:4:1 → JT 5:1:3` on `Shevuot 26b:9-16`.
  - **All 51 live drops confirmed by the user,** each with its reason in the lists. The closest were `5:4:2 ↔ Nazir 32b` (held by the D-089 overlap/alignment gate because Mishnah `5:4:1` overlaps `32b:10` more strongly than the 12-word emendation line), `4:6:6 ↔ Chullin 86a`, `6:1:3 ↔ Bava Kamma 85a`, `6:3:6 ↔ Bava Batra 22b`, `7:1:21 ↔ Bava Batra 27b / Bava Kamma 30a, 114a / Bava Metzia 118b`, and `9:4:2 ↔ Nazir 65b`.
  - **46 new pairs from the commentaries:** 23 credited to *Mareh HaPanim* (all 157 comments read, `raw/mareh-hapanim/nazir-pairs.json`) and 23 to *Tosefta Kifshutah* (all 120 comments that name both Talmuds, `raw/tosefta-kifshutah/nazir-pairs.json`). Second source: 98 marks on pairs (61 and 37) and 0 on existing Tosefta links. No new Tosefta link (D-052).
  - **Four links with Bavli *Berakhot*:** `19b:3-4 ↔ 7:1:15` (*Mareh HaPanim*), `19b:9-11 ↔ 7:1:15` (*Mareh HaPanim*), `36b:8 ↔ 6:2:3` (Sefaria), and `48a:5-7 ↔ 5:3:4` (Sefaria, corroborated by *Mareh HaPanim*), each with a static `yerushalmi-other` snippet from `raw/jt-cache/`.
  - **10 parallels that no source names,** as `text-comparison`, in `raw/text-comparison/nazir-pairs.json`, all approved by the user: `1:5:4 ↔ Nazir 19a:5`, `2:3:2 ↔ Nazir 11a:3`, `4:3:4 ↔ Nazir 22a:5-6`, `4:4:8 ↔ Nazir 28a:1`, `4:5:2 ↔ Nazir 46a:2`, `6:2:2 ↔ Nazir 38b:2`, `6:3:7 ↔ Nazir 40a:5`, `8:1:7 ↔ Nazir 14b:9-10`, `8:2:7 ↔ Nazir 59b:5`, and `8:2:8 ↔ Nazir 59b:4`.
  - **The 6 weaker/close links in section B of the review stay,** as the user decided. They are listed in `TASKS.md`.
  - **`Nazir 33b` Sefaria 404:** zero impact (standard Vilna Shas has no Gemara on `33b`; 0 Sefaria links, 0 Guggenheimer footnotes, 0 *Mareh HaPanim* comments, and 0 *Tosefta Kifshutah* comments cite it).
  - **The gate:** 2 new verified counterparts (`59b:6-7 ↔ 8:1:8`, `65a:7 ↔ 9:3:4`), 334 in all, and 11 alignment rows, 146 in all (135 before), with 0 violations (all 10 `text-comparison` pairs pass with no new gate rows).
  - **`/updates` and `/about`.** *Nazir* is in "Commentaries read in full" (`COMMENTARY_TRACTATES` in `src/app/shasCatalog.ts`), and `/about` counts 17 tractates from the same list.
  - **Texts.** `raw/jt-cache/` has three halakhot of JT Nazir in Hebrew and English (`Jerusalem_Talmud_Nazir-{5.3,6.2,7.1}.json`), `bavli-nazir-amudim.json` (129 amudim) and `yerushalmi-nazir-halakhot.json` (55 halakhot) for the audit (both in `AUDIT_ONLY_TEXTS`), and `bavli-pages.json` has 87 more pages (726 in all).
- **Totals:** **60,306** parallels (60,240 + 66) in **8,767** data files (+4 Berakhot snippets). Guggenheimer 1,268 entries, *Tosefta Kifshutah* 2,650, *Mareh HaPanim* 809, *Yefeh Einayim* 968, *Mesoret HaShas* 12,178, text comparison 368; Tosefta links 11,764. `alsoAttestedBy` on **7,020** entries. Connections: 182 books, 4,375 edges, 39,740 connections (16,869 within a masechet).
- **Tests:** `tests/liveNazirCommentaries.test.ts` checks both commentary lists as built, `tests/jtCrossPairs.test.ts` and `tests/liveReviewedPairs.test.ts` hold the Guggenheimer lists to the rules of the earlier tractates, and the second also checks all 184 `text-comparison` pairs. **836/836** pass across 43 test files (in small groups); typecheck and build are clean; `npm run audit:quality` reports 0 structural and symmetry issues and 0 gate violations, with 10 low / 4 misaligned pinned as before.
- **Reason:** A link should open on the lines that have the matter, and name the one who gave it.

#### D-114: All of *Sotah* in One Pass, the Fifth Tractate of Seder Nashim

- **Date:** 2026-12-31
- **Extends:** D-026, D-052, D-061, D-081, D-087, D-088, D-089, D-090, D-091, D-098 – D-102, D-105 – D-113.
- **Decision:**
  - **One pass, as in D-098 – D-102, D-105 – D-108 and D-110 – D-113,** with two Guggenheimer lists, one inside the tractate (`raw/guggenheimer/sotah-pairs.json`) and one to the others (`raw/guggenheimer/jt-sotah-other-tractates.json`). Inside *Sotah*: 133 Sefaria links on exact lines, 14 dropped, 22 new pairs, 1 attested (on a non-Sefaria pair), 19 references rejected. To other tractates: 106 on exact lines, 4 Sefaria links to Bavli *Berakhot* kept under Sefaria’s name, 62 live links dropped, 40 new pairs, 42 references rejected. No whole-page link is left from JT Sotah to Bavli (325 before).
  - **Three links moved to another page:** `2:1:8` from Arakhin 16a to `Arakhin 15b:9`, `8:5:3` from Bava Batra 96a to `Bava Batra 95b:12`, and `9:13:5` from Gittin 68b to `Gittin 68a:7`. Three line refinements: `2:5:2 ↔ Shevuot 36a:9-11` (widened from `36a:10` for the full 3-part *Amen* baraita), `8:7:3 ↔ Sotah 44a:8` (*Tosefta Kifshutah* `7:17:5` anchored on `8:7:3` rather than `8:7:2`), and `9:6:7 ↔ Sotah 47b:2` (tightened from `47b:1-2`).
  - **All 76 live drops confirmed by the user,** each with its reason in the lists. The closest were `3:4:4 ↔ Sotah 11a`, `2:5:5 ↔ Gittin 80b / Yevamot 81a, 95a`, `9:13:4 & 9:16:4 ↔ Sukkah 28a:5`, `9:13:4 & 9:16:4 ↔ Berakhot 6b, 57a`, `7:1:1 ↔ Shevuot 39a:12`, and Guggenheimer typo pages `7:4:4 ↔ Sotah 27b` and `7:7:2–3 ↔ Sotah 42b` (whose true pages `37b` and `41b` are in Section A).
  - **41 new pairs from the commentaries:** 33 credited to *Mareh HaPanim* (all 187 comments read, `raw/mareh-hapanim/sotah-pairs.json`) and 8 to *Tosefta Kifshutah* (all 249 comments that name both Talmuds, `raw/tosefta-kifshutah/sotah-pairs.json`). Second source: 77 marks on pairs (50 and 27) and 34 on existing Tosefta links (6 and 28). No new Tosefta link (D-052).
  - **Four Sefaria links with Bavli *Berakhot*:** `8b:7 ↔ 8:3:3`, `28b:11 ↔ 9:16:3`, `31b:12 ↔ 3:4:5`, and `50a:12 ↔ 5:4:2` (corroborated by *Tosefta Kifshutah* `6:4:3`), each with a static `yerushalmi-other` snippet from `raw/jt-cache/`.
  - **10 parallels that no source names,** as `text-comparison`, in `raw/text-comparison/sotah-pairs.json`, all approved by the user: `1:1:5 ↔ Sotah 3b:22`, `1:7:5 ↔ Sotah 9b:4`, `1:8:11 ↔ Sotah 9b:7`, `6:4:2 ↔ Sotah 31b:19`, `6:4:2 ↔ Sotah 47b:10`, `7:4:4 ↔ Sotah 37b:5-6`, `7:7:2 ↔ Sotah 41b:3`, `7:7:3 ↔ Sotah 41b:6`, `8:5:2 ↔ Sotah 43a:5`, and `9:7:2 ↔ Sotah 32a:2`.
  - **The 7 weaker/close links in section B of the review stay,** as the user decided. They are listed in `TASKS.md`.
  - **Two *Yefeh Einayim* rows on Shabbat** (`raw/shabbat-55a-68a.approved.json`) point at the narrowed links to JT Sotah `1:4:5` (`existingId` updated only to `Shabbat 55b:12-13` and `Shabbat 56a:1-3`; no citation changed).
  - **The gate:** 10 new verified counterparts, 344 in all, and 6 alignment rows, 152 in all (146 before), with 0 violations (all 10 `text-comparison` pairs pass with no new gate rows).
  - **`/updates` and `/about`.** *Sotah* is in "Commentaries read in full" (`COMMENTARY_TRACTATES` in `src/app/shasCatalog.ts`), and `/about` counts 18 tractates from the same list.
  - **Texts.** `raw/jt-cache/` has four halakhot of JT Sotah in Hebrew and English (`Jerusalem_Talmud_Sotah-{3.4,5.4,8.3,9.16}.json`), `bavli-sotah-amudim.json` (96 amudim) and `yerushalmi-sotah-halakhot.json` (73 halakhot) for the audit (both in `AUDIT_ONLY_TEXTS`), and `bavli-pages.json` has 163 more pages (889 in all).
- **Totals:** **60,354** parallels (60,306 + 48) in **8,772** data files (+4 Berakhot snippets, +1 live amud file). Guggenheimer 1,392 entries, *Tosefta Kifshutah* 2,666, *Mareh HaPanim* 875, *Yefeh Einayim* 968, *Mesoret HaShas* 12,178, text comparison 388; Tosefta links 11,764. `alsoAttestedBy` on **7,198** entries. Connections: 182 books, 4,377 edges, 39,781 connections (16,908 within a masechet).
- **Tests:** `tests/liveSotahCommentaries.test.ts` checks both commentary lists as built, `tests/jtCrossPairs.test.ts` and `tests/liveReviewedPairs.test.ts` hold the Guggenheimer lists to the rules of the earlier tractates, and the second also checks all 194 `text-comparison` pairs. **853/853** pass across 44 test files (in small groups); typecheck and build are clean; `npm run audit:quality` reports 0 structural and symmetry issues and 0 gate violations, with 10 low / 4 misaligned pinned as before.
- **Reason:** A link should open on the lines that have the matter, and name the one who gave it.

#### D-115: All of *Gittin* in One Pass, the Sixth Tractate of Seder Nashim

- **Date:** 2026-12-31
- **Extends:** D-026, D-052, D-061, D-081, D-087, D-088, D-089, D-090, D-091, D-098 – D-102, D-105 – D-114.
- **Decision:**
  - **One pass, as in D-098 – D-102, D-105 – D-108 and D-110 – D-114,** with two Guggenheimer lists, one inside the tractate (`raw/guggenheimer/gittin-pairs.json`) and one to the others (`raw/guggenheimer/jt-gittin-other-tractates.json`). Inside *Gittin*: 138 Sefaria links on exact lines, 32 dropped, 34 new pairs, 1 attested (on a non-Sefaria pair), 28 references rejected. To other tractates: 55 on exact lines, 0 links to Bavli *Berakhot*, 16 live links dropped, 20 new pairs, 45 references rejected. No whole-page link is left from JT Gittin to Bavli (234 before).
  - **Ten links moved to another page,** including `1:1:2` from `Gittin 2a:1-6` to `2b:1`, `2:3:8` from `21a:1-14` to `21b:3`, `2:5:2` from `22b:1-7` to `23a:1`, `4:4:5` from `42a:1-17` to `42b:11`, `4:9:5` from `48b:5` to `48a:1`, `5:1:6` from `48a:1-16` to `48b:14`, `5:3:3` from `51b:1-9` to `51a:15`, `5:9:7` from `60a:1-17` to `60b:17`, `8:1:2` from `77b:1-20` to `77a:11-12`, and `8:2:3` from `79a:1-21` to `78b:6`. Line refinements: `7:6:2 ↔ Gittin 75b:12` (tightened from `75b:11-12`), dropped the 6-word tail `5:9:7 ↔ Gittin 61a:1`, moved *Tosefta Kifshutah* `1:1:1` to corroborate `1:1:10 ↔ Gittin 7b:5`, and moved *Tosefta Kifshutah* `4:8:1` to `6:6:2 ↔ Yevamot 122a:8-10`.
  - **All 48 live drops confirmed by the user** (32 inside *Gittin* + 16 cross-tractate), each with its reason in the lists. The closest were `1:1:6 ↔ Gittin 2a:1-6`, `4:4:2 & 7:5:3 ↔ Ketubot 77a, BB 174a, BK 69a, Bekh 24a, Sanh 31b`, `6:5:5 ↔ Gittin 7a:1-21`, `6:7:2 ↔ Gittin 71b:1-17`, `7:1:4 ↔ Chullin 5a, Eruvin 69b`, and `7:3:2 ↔ Ketubot 2b:1-14`.
  - **18 new pairs from the commentaries:** 9 credited to *Mareh HaPanim* (all 236 comments read, `raw/mareh-hapanim/gittin-pairs.json`) and 9 to *Tosefta Kifshutah* (all 150 comments that name both Talmuds, `raw/tosefta-kifshutah/gittin-pairs.json`). Second source: 106 marks on pairs (73 and 33) and 9 on existing Tosefta links (6 and 3). No new Tosefta link (D-052).
  - **Zero raw or commentary links to Bavli *Berakhot*.**
  - **7 parallels that no source names,** as `text-comparison`, in `raw/text-comparison/gittin-pairs.json`, all approved by the user: `4:7:3 ↔ Gittin 46a:4`, `4:8:2 ↔ Gittin 46a:4`, `1:3:3 ↔ Gittin 29b:2`, `4:4:7 ↔ Gittin 41a:4`, `1:1:2 ↔ Gittin 4a:13`, `4:4:4 ↔ Gittin 38a:12`, and `1:1:7 ↔ Gittin 17a:5`.
  - **The 12 weaker/close links in section B of the review stay,** as the user decided.
  - **Shabbat *Yefeh Einayim* preserved:** updated the `existingId` pointer in `raw/shabbat-80b-98b.approved.json` on `JT Gittin 8:3:9` from `Shabbat 97a:1-21` to `Shabbat 97a:19-20` (holding `97a:20`); zero *Yefeh Einayim* citations lost.
  - **The gate:** 7 new verified counterparts, 351 in all, and 7 alignment rows, 159 in all (152 before), with 0 violations (all 7 `text-comparison` pairs pass with no new gate rows).
  - **`/updates` and `/about`.** *Gittin* is in "Commentaries read in full" (`COMMENTARY_TRACTATES` in `src/app/shasCatalog.ts`), and `/about` counts 19 tractates from the same list.
  - **Texts.** `raw/jt-cache/` has `bavli-gittin-amudim.json` (178 amudim, `2a–90b`, 0 missing) and `yerushalmi-gittin-halakhot.json` (75 halakhot) for the audit (both in `AUDIT_ONLY_TEXTS`), and `bavli-pages.json` has 72 more pages (961 in all).
- **Totals:** **60,388** parallels (60,354 + 34) in **8,772** data files (7,401 parallel files). Guggenheimer 1,500 entries, *Tosefta Kifshutah* 2,682, *Mareh HaPanim* 893, *Yefeh Einayim* 968, *Mesoret HaShas* 12,178, text comparison 402; Tosefta links 11,764 (441 on *Gittin*). `alsoAttestedBy` on **7,363** entries. Connections: 182 books, 4,378 edges, 39,811 connections (16,918 within a masechet).
- **Tests:** `tests/liveGittinCommentaries.test.ts` checks both commentary lists as built, `tests/jtCrossPairs.test.ts` and `tests/liveReviewedPairs.test.ts` hold the Guggenheimer lists to the rules of the earlier tractates, and the second also checks all 201 `text-comparison` pairs. **861/861** pass across 45 test files (in small groups); typecheck and build are clean; `npm run audit:quality` reports 0 structural and symmetry issues and 0 gate violations, with 10 low / 4 misaligned pinned as before.
- **Reason:** A link should open on the lines that have the matter, and name the one who gave it.

#### D-116: All of *Kiddushin* in One Pass — Completing Seder Nashim (7/7)

- **Date:** 2026-12-31
- **Extends:** D-026, D-052, D-061, D-081, D-087, D-088, D-089, D-090, D-091, D-098 – D-102, D-105 – D-115.
- **Decision:**
  - **One pass, as in D-098 – D-102, D-105 – D-108 and D-110 – D-115,** completing **Seder Nashim (`7/7`)**, with two Guggenheimer lists, one inside the tractate (`raw/guggenheimer/kiddushin-pairs.json`) and one to the others (`raw/guggenheimer/jt-kiddushin-other-tractates.json`). Inside *Kiddushin*: 111 Sefaria links on exact lines, 10 dropped, 8 new pairs, 0 attested, 10 references rejected. To other tractates: 121 on exact lines, 3 Sefaria links to Bavli *Berakhot* kept under Sefaria’s name (`1:1:22 ↔ Berakhot 11a:23`, `1:7:4 ↔ Berakhot 21b:15`, `4:11:3 ↔ Berakhot 24a:12`, with static `yerushalmi-other` snippets from `raw/jt-cache/`; `1:1:22 → Berakhot 4b` rejected), 29 live links dropped, 10 new pairs, 40 references rejected. No whole-page link is left from JT Kiddushin to Bavli (271 before).
  - **Two line refinements:** moved Sefaria’s `Kiddushin 31b:14` link from `JT 1:7:13` to `JT 1:7:12` (*eizehu mora / eizehu kibbud*), and widened `JT 2:1:2 ↔ Nedarim 36a:11` to `Nedarim 36a:10-11` so the opening *“שה לבית אבת”* lemma stays attached.
  - **All 39 live drops confirmed by the user** (10 inside *Kiddushin* + 29 cross-tractate), each with its reason in the lists.
  - **2 new pairs from the commentaries:** 2 credited to *Mareh HaPanim* (all 128 comments settled, `raw/mareh-hapanim/kiddushin-pairs.json`) and 0 to *Tosefta Kifshutah* (all 108 comments settled, `raw/tosefta-kifshutah/kiddushin-pairs.json`). Second source: 67 marks on pairs (61 and 6) and 24 on existing Tosefta links (7 and 17). No new Tosefta link (D-052).
  - **7 net-new `text-comparison` pairs** in `raw/text-comparison/kiddushin-pairs.json` (user approved all 8 Section A rows; `45a:1 ↔ JT 1:2:25` was already built under *Mareh HaPanim*): `2:1:10 ↔ Kiddushin 47a:14`, `2:1:5 ↔ Kiddushin 44b:5`, `1:2:27 ↔ Kiddushin 14b:2`, `1:7:11 ↔ Kiddushin 30b:20`, `1:7:14 ↔ Kiddushin 39b:7`, `1:1:26 ↔ Kiddushin 12a:9`, and `2:1:1 ↔ Kiddushin 47a:2`.
  - **The 12 weaker/close links in section B of the review stay,** as the user decided.
  - **Shabbat *Yefeh Einayim* preserved:** both corroborations (`Shabbat 32a:7 ↔ JT 1:9:3` and `Shabbat 91b:10 ↔ JT 1:5:12`) remain exact and intact; zero *Yefeh Einayim* citations lost (`1` own + `2` marked = `3` on *Kiddushin*).
  - **The gate:** 0 new verified counterparts (351 in all) and 3 new alignment rows (162 in all; 159 before): `Bava Metzia 94a:5 ↔ JT 1:2:25` and `Kiddushin 72b:15 ↔ JT 3:12:2` (both directions), with 0 violations.
  - **`/updates` and `/about`.** *Kiddushin* is in "Commentaries read in full" (`COMMENTARY_TRACTATES` in `src/app/shasCatalog.ts`), bringing it to **20** tractates (**Seder Nashim `7/7` complete**). "Coming next" on `/updates` (EN & pure HE) now points to **Seder Nezikin** / **סדר נזיקין** (`0` Latin chars in HE).
  - **Texts.** `raw/jt-cache/` has three halakhot of JT Kiddushin in Hebrew and English (`Jerusalem_Talmud_Kiddushin-{1.1,1.7,4.11}.json`), `bavli-kiddushin-amudim.json` (162 amudim, `2a–82b`, 0 missing) and `yerushalmi-kiddushin-halakhot.json` (43 halakhot) for the audit (both in `AUDIT_ONLY_TEXTS`), and `bavli-pages.json` has 124 more pages (1,085 in all).
- **Totals:** **60,369** parallels (`60,388 - 19`) in **8,774** data files (7,400 parallel files). Guggenheimer 1,536 entries, *Tosefta Kifshutah* 2,682, *Mareh HaPanim* 897, *Yefeh Einayim* 968, *Mesoret HaShas* 12,178, text comparison 416; Tosefta links 11,764 (341 on *Kiddushin*). `alsoAttestedBy` on **7,510** entries. Connections: 182 books, 4,378 edges, 39,802 connections (16,923 within a masechet).
- **Tests:** `tests/liveKiddushinCommentaries.test.ts` checks both commentary lists as built; `tests/jtCrossPairs.test.ts` and `tests/liveReviewedPairs.test.ts` hold the Guggenheimer lists to the rules of the earlier tractates, and the second checks all 208 `text-comparison` pairs. **868/868** across 46 test files (affected suites verified in this pass: `liveKiddushinCommentaries` 7, `liveReviewedPairs` 141, `jtCrossPairs` 126, `auditGate` 16, `ui` 110); typecheck and build are clean; `npm run audit:quality` reports 0 structural and symmetry issues and 0 gate violations, with 10 low / 4 misaligned pinned as before.
- **Reason:** A link should open on the lines that have the matter, and name the one who gave it. **Seder Nashim is complete (`7/7`); Seder Nezikin (*Bava Kamma*, D-117) is queued next.**

#### D-117: All of *Bava Kamma* in One Pass — Starting Seder Nezikin (1/8)

- **Date:** 2027-01-01
- **Status:** Accepted (built and verified; pushed to `main`)
- **Decision:**
  - **One pass, as in D-098 – D-102, D-105 – D-108 and D-110 – D-116,** kicking off **Seder Nezikin (`1/8`)**, with two Guggenheimer lists (`raw/guggenheimer/bava-kamma-pairs.json` and `raw/guggenheimer/jt-bava-kamma-other-tractates.json`), *Mareh HaPanim* (`raw/mareh-hapanim/bava-kamma-pairs.json`), and *Tosefta Kifshutah* (`raw/tosefta-kifshutah/bava-kamma-pairs.json`). Inside *Bava Kamma*: 121 Sefaria links on exact lines, 15 dropped, 21 new pairs, 0 attested, 23 references rejected. To other tractates: 37 on exact lines, 0 links to Bavli *Berakhot* (`2:2:2 → Berakhot 53b` rejected as unrelated), 6 live links dropped, 7 new pairs, 19 references rejected.
  - **Line refinements & drops:** 4 `±1` Gemara refinements (`JT 2:6:2 → Bava Kamma 23b:17`, `JT 3:2:2 → Bava Kamma 29a:3`, `JT 3:3:2 → Bava Kamma 30a:4`, `JT 3:4:2 → Bava Kamma 30b:16-17` widened to keep Mishnah lemma + Gemara); 5 weak/wrong links dropped (`1:1:10 → 11a:2`, `1:5:2 → 16a:11`, `3:3:4 → 30a:3`, `4:4:3 → 44b:22`, `9:6:2 → 108a:3`). All 21 live drops (15 intra + 6 cross) confirmed by the user.
  - **4 new pairs from the commentaries:** 4 credited to *Mareh HaPanim* (all 239 comments settled, `raw/mareh-hapanim/bava-kamma-pairs.json`) and 0 to *Tosefta Kifshutah* (all 274 comments settled, `raw/tosefta-kifshutah/bava-kamma-pairs.json`). Second source: 118 marks on pairs (95 and 23) and 34 on existing Tosefta links (10 and 24). No new Tosefta link (D-052).
  - **7 net-new `text-comparison` pairs** in `raw/text-comparison/bava-kamma-pairs.json` (user approved all 12 Section A rows; 5 were already linked as `shared-mishnah` on `:1`): `7:1:1 ↔ Bava Kamma 62b:7`, `3:9:1 ↔ Bava Kamma 34a:14`, `2:3:1 ↔ Bava Kamma 19b:12`, `6:2:1 ↔ Bava Kamma 55b:5`, `9:3:1 ↔ Bava Kamma 96b:12`, `5:7:1 ↔ Bava Kamma 52a:6`, and `3:6:1 ↔ Bava Kamma 32a:2`.
  - **The 8 weaker/close links in section B of the review stay,** as the user decided.
  - **Shabbat *Yefeh Einayim* preserved:** all 5 entries touching JT *Bava Kamma* remain exact and intact (`3:10:2 ↔ Shabbat 106a:2`, `3:4:4 ↔ Shabbat 91b:10`, `3:4:5 ↔ Shabbat 102a:11`, `7:2:2 ↔ Shabbat 69a:2`, `7:4:2 ↔ Shabbat 69a:2`).
  - **The gate:** 0 new verified counterparts (351 in all) and 2 new alignment rows (`162 → 164`): `p-bava-kamma-30b.16_17--jerusalem-talmud-bava-kamma-3.4.2` (both directions, neighbour `Jerusalem Talmud Bava Kamma 3:4:1`), with 0 violations.
  - **Texts & catalog.** Added `bava-kamma` fetch group to `scripts/fetch-shabbat-ye-texts.ts` (`248/248` cached, `0` errors). Added `raw/jt-cache/bavli-bava-kamma-amudim.json` (236 amudim) and `yerushalmi-bava-kamma-halakhot.json` (85 halakhot) to `AUDIT_ONLY_TEXTS`; added 12 cross-tractate pages to `raw/jt-cache/bavli-pages.json` (`1,085 → 1,097`). Added `'bava-kamma'` to `COMMENTARY_TRACTATES` (**21** tractates; **Seder Nezikin `1/8` complete**; ***Bava Metzia* (D-118) queued next**).
- **Totals:** **60,396** parallels (`60,369 + 27`) in **8,774** data files (7,400 parallel files). Guggenheimer 1,592, *Tosefta Kifshutah* 2,682, *Mareh HaPanim* 905, *Yefeh Einayim* 968, *Mesoret HaShas* 12,178, text comparison 430; Tosefta links 11,764 (505 on *Bava Kamma*). `alsoAttestedBy` on **7,731** entries. Connections: 182 books, 4,377 edges, 39,820 connections (16,936 within a masechet).
- **Tests:** `tests/liveReviewedPairs.test.ts` (146/146), `tests/jtCrossPairs.test.ts` (126/126), and `tests/auditGate.test.ts` (16/16) passing; `typecheck` and `build` clean; `npm run audit:quality` reports 0 structural, symmetry, collision, hygiene, and gate violations.
- **Reason:** A link should open on the lines that have the matter, and name the one who gave it. **Seder Nezikin `1/8` (*Bava Kamma*) is complete; *Bava Metzia* (D-118) is queued next.**

#### D-118: All of *Bava Metzia* in One Pass — Seder Nezikin (2/8)

- **Date:** 2027-01-01
- **Status:** Accepted (built and verified; pushed to `main`)
- **Decision:**
  - **One pass, as in D-098 – D-102, D-105 – D-108 and D-110 – D-117,** continuing **Seder Nezikin (`2/8`)**, with two Guggenheimer lists (`raw/guggenheimer/bava-metzia-pairs.json` and `raw/guggenheimer/jt-bava-metzia-other-tractates.json`), *Mareh HaPanim* (`raw/mareh-hapanim/bava-metzia-pairs.json`), and *Tosefta Kifshutah* (`raw/tosefta-kifshutah/bava-metzia-pairs.json`). Inside *Bava Metzia*: 106 Sefaria links on exact lines, 19 dropped, 12 new pairs, 0 attested, 23 references rejected. To other tractates: 26 on exact lines, 0 links to Bavli *Berakhot*, 8 live links dropped, 4 new pairs, 14 references rejected.
  - **Line refinements & drops:** widened `JT 9:5:2 → Bava Metzia 105b:14-15` (keeps Mishnah lemma + *makkat medinah* Gemara); kept `Bava Metzia 63a:9 ↔ JT 5:2:2` and dropped redundant `63a:10 → 5:2:2`; dropped `Arakhin 31a:12 → 5:2:2` duplicate. 6 alignment drops (`3:1:2 → 37a:11`, `5:5:4 → Kiddushin 20b:7`, `8:4:2 → 100a:1`, `10:2:2 → 116b:13`, `3:9:2 → 43b:13`, `9:12:2 → 113b:4`). All 27 live drops (19 intra + 8 cross) confirmed by the user.
  - **2 new pairs from the commentaries:** 2 credited to *Mareh HaPanim* (`corroborated: 62`, `corroboratedTosefta: 16`, `rejected: 129`, `deferred: 0`) and 0 to *Tosefta Kifshutah* (`corroborated: 8`, `corroboratedTosefta: 31`, `rejected: 209`, `deferred: 0`). No new Tosefta link (D-052).
  - **2 net-new `text-comparison` pairs** in `raw/text-comparison/bava-metzia-pairs.json` (both Section A rows approved by name as `via text comparison`): `7:7:2 ↔ Bava Metzia 94a:5` and `2:10:4 ↔ Bava Metzia 33a:5`.
  - **All 5 weaker/close links in section B of the review stay,** as the user decided. **Section E** optional `judaicai.com` spot-check candidates (`5:2:1 / 5:2:2 ↔ Arakhin 31a:12 / Bava Metzia 63a:9-10`, `9:12:2 ↔ Bava Metzia 113b:4`) left for later.
  - **Shabbat *Yefeh Einayim* preserved:** `Jerusalem Talmud Bava Metzia 5:5:8 ↔ Shabbat 149b:2` remains intact (1/1).
  - **The gate:** 0 new verified counterparts (351 in all) and 6 new alignment rows (`164 → 170`): `Bava Metzia 25a:9 ↔ JT 2:3:2`, `Bava Metzia 105b:14-15 ↔ JT 9:5:2`, and `Arakhin 31a:12 ↔ JT 5:2:1` (both directions each), with 0 violations.
  - **Texts & catalog.** Added `bava-metzia` fetch group to `scripts/fetch-shabbat-ye-texts.ts`. Added `raw/jt-cache/bavli-bava-metzia-amudim.json` (235 amudim) and `yerushalmi-bava-metzia-halakhot.json` (84 halakhot) to `AUDIT_ONLY_TEXTS`; added 20 cross-tractate pages to `raw/jt-cache/bavli-pages.json` (`1,097 → 1,117`). Added `'bava-metzia'` to `COMMENTARY_TRACTATES` (**22** tractates; **Seder Nezikin `2/8` complete**; ***Bava Batra* (D-119) queued next**).
- **Totals:** **60,369** parallels (`60,396 - 27`) in **8,773** data files (`7,399` parallel files). Guggenheimer 1,624, *Tosefta Kifshutah* 2,682, *Mareh HaPanim* 909, *Yefeh Einayim* 968, *Mesoret HaShas* 12,178, text comparison 434; Tosefta links 11,764 (`456` on *Bava Metzia*). `alsoAttestedBy` on **7,900** entries. Connections: 182 books, 4,379 edges, 39,813 connections (16,931 within a masechet).
- **Tests:** `tests/liveReviewedPairs.test.ts` (151/151), `tests/jtCrossPairs.test.ts` (126/126), and `tests/auditGate.test.ts` (16/16) passing; `typecheck` and `build` clean; `npm run audit:quality` reports 0 structural, symmetry, collision, hygiene, and gate violations.
- **Reason:** A link should open on the lines that have the matter, and name the one who gave it. **Seder Nezikin `2/8` (*Bava Metzia*) is complete; *Bava Batra* (D-119) is queued next.**
