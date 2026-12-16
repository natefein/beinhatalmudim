# SPEC.md - Bavli-Yerushalmi & Chazal Parallel Reader (MVP)

## 1. Overview

A distraction-free, bilingual web application (inspired by the Yefeh Einayim and the traditional Mesoret HaShas) that connects parallel passages across the Chazal library. Learners study in either Talmud Bavli or Talmud Yerushalmi and see at a glance—via a quiet margin rail of source icons—where parallels exist in the opposite Talmud, Shared Mishnah, Tosefta, or Midrash. Clicking an icon opens a calm, double-window comparison view without breaking study flow.

## 2. MVP Scope

### In Scope

- **Primary Browsable Texts (2):** Bavli Berakhot and Yerushalmi Berakhot, fully bidirectional (learners can read either as their primary text and pivot between them).

- **Four Parallel Categories in the Margin Rail:**

  - **Shared Mishnah:** Direct jump between corresponding Mishnayot in Bavli Berakhot and Yerushalmi Berakhot.

  - **Direct Talmud Parallel:** Direct Gemara-to-Gemara links strictly between Bavli Berakhot and Yerushalmi Berakhot.

  - **Tosefta:** Linked Tosefta passages shown as companion reading cards/panes (with 1 segment of context before and after + a "Continue on Sefaria" link, not full browsable books).

  - **Midrash:** Linked Midrash passages shown as companion reading cards/panes (with 1 segment of context before and after + a "Continue on Sefaria" link, not full browsable books).

- **Modern Mesoret HaShas Margin Rail:** Instead of blind clicking or generic number badges, each linked passage displays small, recognizable source icons in the margin gutter next to the first line of the passage, with a faint vertical bracket indicating multi-line spans.

- **Double-Window Layout:** Starts as a centered single-column reading view and smoothly splits into a 50/50 double-window view (inspired by Sefaria's double-window reader) when a margin icon is clicked, with soft highlighting on both the source span and the parallel passage.

- **Bilingual Display (Required in v1):** Stacked Hebrew/Aramaic (RTL) directly above Sefaria's English translation (LTR) in both the primary pane and the parallel pane, with a global Bilingual / Hebrew-Only toggle that applies to both panes.

- **URL-Driven Navigation & History:** Current Talmud, section, active segment, and open parallel panel state live in the URL so links are shareable, page refresh preserves place, and browser/mobile back gestures work naturally.

- **Attribution Footer:** Displays required CC-BY-NC / CC-BY attribution for Sefaria, the William Davidson Edition, and Guggenheimer's Jerusalem Talmud.

### Phase 2 Extensions Live (D-026–D-028)

The MVP above has grown cleanly into Phase 2 without changing its four-category mental model:

- **Curated Provenance Layers (D-026, D-027):** Berakhot now includes Mesoret HaShas (Option 1) and the full tractate Yefeh Einayim (`2a–64a`) as `provenance` tags inside the four existing categories, with target-aware `ב`/`י` badges, quiet `"via …"` credits, and dibbur hamatchil annotations.
- **Hybrid Live-Tractate Reading (D-028):** Seven additional tractates (`Shabbat`, `Eruvin`, `Pesachim`, `Yoma`, `Sukkah`, `Megillah`, `Ta'anit`) are live in both Talmuds via `HybridTextRepository` and a browser Sefaria v3 client (`SefariaLiveClient`) with IndexedDB caching, canonical `/<talmud>/<tractate>/<section>` URLs (backward-compatible with `/bavli/2a` and `/yerushalmi/1:1`), dynamic footer attribution, and an honest live-text status pill. Parallel indexes remain strictly precomputed (D-005).

### Out of Scope (Do Not Build Yet)

- Other Talmud tractates beyond Berakhot and cross-tractate Talmud links (Phase 2).

- Full browsable book navigation for Tosefta or Midrash collections.

- Commentaries (Rashi, Tosafot, Pnei Moshe, etc.) or halakhic codes (Rambam, Shulchan Aruch).

- User accounts, login, bookmarks, personal notes, or cloud sync.

- AI-generated summaries, custom AI translations, or semantic search (Phase 2).

- Manual Yefeh Einayim digitization (Phase 2). Curated sources such as the Yefeh Einayim and Mesoret HaShas are recorded as *provenance* (how a link was found) within the four existing categories, not as separate categories or filter pills, with range and dibbur-hamatchil anchor support (D-026).

## 3. Core User Flows

### Flow A: Navigating to a Passage

- User opens the app and selects a starting primary Talmud (Bavli or Yerushalmi).

- User picks a location from a picker populated dynamically from the loaded data (never hardcoded):

  - **Bavli:** Daf and Amud (e.g., 2a, 2b, up to the end of Berakhot).

  - **Yerushalmi:** Chapter and Halakha (e.g., 1:1 onward, read from the data).

- User can move seamlessly between adjacent sections using **Previous / Next** section buttons at the top and bottom of the reading pane (e.g., 2a -> 2b).

- The primary pane loads the selected section in centered, clean RTL Hebrew/Aramaic stacked above LTR English translation.

### Flow B: Discovering and Viewing Parallels (Mesoret HaShas Rail)

- In the margin gutter alongside the primary text, passages with parallels show small, distinct icons for each available source type (Shared Mishnah, Yerushalmi/Bavli, Tosefta, Midrash). If a parallel spans multiple lines, the icon anchors on the first line with a faint vertical bracket down the edge of the span.

- Users can filter which icon types appear in the margin using quiet filter pills in the top bar (e.g., hide Midrash for focused halakhic study).

- Clicking a margin icon (minimum 44px tap target on mobile; clicking/selecting text in the main body never triggers the panel accidentally) opens the companion window:

  - **Desktop:** Smoothly opens a 50/50 split view with the primary text on the **left** and the companion parallel pane on the **right**, each with a slim header bar, color-coded top accent line, and close (X) button. Both the source span and target passage receive a soft highlight.

  - **Mobile:** Opens a slide-up bottom drawer with a half-height snap point so the source passage remains visible above it. Scrolling inside the drawer does not scroll the background page, and system back gestures close the drawer rather than leaving the page.

- **Single vs. Multiple Parallels:**

- **If 1 parallel exists for that icon/span:** Display the full parallel passage immediately (Hebrew/Aramaic + English translation, following the global Bilingual/Hebrew-Only toggle) with 1 muted context line before and after (staying within section boundaries at section edges—no cross-section context fetch required in v1).

  - **If multiple parallels exist:** Display a clean, grouped list of parallel cards (grouped by Shared Mishnah, Direct Talmud Parallel, Tosefta, Midrash) showing citation and a short preview. Clicking a card expands that full passage with context.

  - **For Tosefta & Midrash parallels:** Include a quiet "Continue on Sefaria" external link below the passage.

### Flow C: Flowing Between Talmuds (Pivot)

- While viewing a Bavli or Yerushalmi parallel in the right-hand companion pane, the user clicks "Open as Primary" (swap action).

- The companion Talmud becomes the left-hand primary pane, scrolled directly to the target passage and highlighted. On mobile, the drawer closes on pivot.

- On desktop, the right-hand companion pane automatically surfaces the reverse parallel back to the passage the user just came from, keeping orientation obvious.

- Clicking the browser back button (or app back button) pops the URL history and returns the user to their exact previous Talmud, section, and passage.

## 4. Data & Content Rules

- **Canonical Editions (Pinned):**

  - Bavli Hebrew: William Davidson Edition - Vocalized Aramaic (CC-BY-NC)

  - Bavli English: William Davidson Edition - English (CC-BY-NC)

  - Yerushalmi Hebrew: The Jerusalem Talmud, edition by Heinrich W. Guggenheimer (CC-BY)

  - Yerushalmi English: The Jerusalem Talmud, translation and commentary by Heinrich W. Guggenheimer (CC-BY), with optional fallback check against Sefaria Community Translation (CC0) if logged in DECISIONS.md.

- **Range Support:** Parallels may link a single segment, a multi-segment range (e.g., Berakhot 2a:1-5), or a full section.

- **Mishnah Pairing Rule:** Shared Mishnah parallels are resolved strictly via Sefaria's Mishnah-to-Talmud links (handling both mishnah in talmud and related passage link types), never by guessing matching chapter/halakha numbers.

- **Text Cleaning:** Both Hebrew and English texts are cleaned in the data pipeline (removing footnote elements along with their inner text) and sanitized before rendering.

- **Missing Translations:** If any segment lacks English text, display a quiet fallback label ("Translation unavailable for this segment") without breaking layout.

## 5. UI & Layout Guidelines

- **Page Direction:** Keep the outer app frame LTR (English UI chrome) and apply explicit dir="rtl" lang="he" on every Hebrew block. Place panes explicitly rather than relying on global RTL flipping.

- **Typography:** High-readability Hebrew serif font (e.g., Frank Ruhl Libre or Noto Serif Hebrew) tested for clean nikud rendering on vocalized Bavli text, paired with a clean sans-serif font for English translation.

- **Stacked Bilingual Format:** Always stack Hebrew directly above English inside each segment row so both windows remain wide and comfortable on laptops.

- **Zero Clutter:** Minimal top bar only: Talmud switcher, location picker + Prev/Next arrows, margin-icon filter pills, Bilingual/Hebrew-only toggle, and back button. No search bar, floating buttons, or unrelated sidebars.

## 6. Acceptance Criteria (Definition of Done)

- A learner can open any section of Bavli Berakhot or Yerushalmi Berakhot, move via Prev/Next buttons, and read stacked Hebrew (RTL) + English (LTR) cleanly.

- Toggling Bilingual / Hebrew-Only updates both panes and preserves vertical scroll position anchored to the visible segment.

- Missing English segments render a clean fallback label without errors, and no raw footnote text leaks into either language.

- Passages with parallels display distinct Mesoret HaShas margin icons (Shared Mishnah, Direct Talmud, Tosefta, Midrash) with vertical span brackets for multi-line ranges; selecting body text never accidentally opens parallels.

- Clicking a margin icon opens the 50/50 double-window split on desktop (left primary, right companion) or half-height bottom drawer on mobile, with matching highlights on both sides.

- Only valid Berakhot-to-Berakhot Talmud links, Shared Mishnah pairs, Tosefta, and Midrash parallels appear (zero commentaries or halakhic codes leak through).

- Every surfaced parallel resolves to non-empty Hebrew/Aramaic text with an accurate citation, and Tosefta/Midrash cards include a "Continue on Sefaria" link.

- Pivoting between Bavli and Yerushalmi updates the URL cleanly, highlights the arrival passage, and supports native browser/mobile back navigation.

- The app passes the domain-expert golden set (15 verified Berakhot parallels in tests/goldenSet.json with expected lanes and explicit expected-gap markers for known parallels absent from Sefaria).

- Required Sefaria, Davidson, and Guggenheimer license attributions appear cleanly in the footer.
