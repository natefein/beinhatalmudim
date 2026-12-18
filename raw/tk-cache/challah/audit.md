# Tosefta Kifshutah Precision Audit — Challah (D-032)

## 1. Corpus & Extraction Summary
- **TK Book:** Tosefta Kifshutah on Challah (**109** non-empty DH comments)
- **Raw Sefaria `/api/links/` (same tractate):** **0** Bavli · **8** Yerushalmi
- **Prose-recovered Yerushalmi citations:** **11** total (**5** new beyond `/api/links/` on the same DH)
- **Cross-tractate catalog links (audit only):** **15** Bavli · **4** Yerushalmi
- **Non-catalog Talmud links (audit only):** **16**

## 2. D-032 Locked Acceptance Results (Post-`±1` Snapping)
- **Deduplicated Talmud → Tosefta (Lieberman) candidates:** **12** (already in baseline: **1** [Sefaria: **1**, Yefeh Einayim: **0**]; net-new: **11**)
- **Accepted Talmud → Tosefta (`score >= 28`):** **4** (**0** Bavli · **4** Yerushalmi)
  - `±1` snapped among accepted: **1** (**0** rescued from `< 28`)
- **Accepted Two-Hop Bavli ↔ Yerushalmi (High):** **0** pairs (**0** bidirectional entries; out of **0** net-new / **0** total co-cited pairs; already in baseline: **0** [Sefaria: **0**, Yefeh Einayim: **0**])

## 3. Accepted Two-Hop Bavli ↔ Yerushalmi Pairs
| # | Bavli Ref | Yerushalmi Ref | Via TK | Score (pw / ov / sh) | Bavli Hebrew | Yerushalmi Hebrew |
|---|---|---|---|---|---|---|

## 4. `Tosefta Challah (Lieberman)` English Coverage & License
- Non-empty Hebrew halakhot: **24** · English: **24** (**100%**)
- Hebrew edition: The Tosefta according to to codex Vienna. Third Augmented Edition, JTS 2001 (CC-BY)

## 5. Sample — Top 10 Accepted Talmud → Tosefta Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Jerusalem Talmud Challah 3:5:1 | Tos. Challah (Lieberman) 2:2 | TK 2:2:2 | link | **76** (10w / 53% / 10t) | — | …בַפֶּסַח. הַנּוֹטֵל שְׂאוֹר מֵעִיסָּה שֶׁלֹּא הוּרְמָה חַלָּתָהּ… | הנוטל שאר מעיסה שלא הורמה חלתה, הרי… |
| 2 | Jerusalem Talmud Challah 3:2:1 | Tos. Challah (Lieberman) 1:11 | TK 1:11:9 (+1) | link | **66** (9w / 39% / 11t) | -1 (48→66) | …וּמִשֶּׁגִּלְגְּלָה חַיֶיבֶת. נוֹלַד לָהּ סָפֵק טוּמְאָה עַד… | …כזית, חייבת בחלה. נולד לעיסה ספק טומאה… |
| 3 | Jerusalem Talmud Challah 3:1:3 | Tos. Challah (Lieberman) 1:9 | TK 1:9:7 | link | **31** (4w / 17% / 6t) | — | …שֶׁאֵינוֹ יָכוֹל לַעֲשׂוֹת עִיסָּתוֹ בְטָהֳרָה מִפְּנֵי שֶׁאֵינוֹ… | …שאין יכול לעשות עיסתו בטהרה, יעשנה קבין… |
| 4 | Jerusalem Talmud Challah 3:1:6 | Tos. Challah (Lieberman) 2:5 | TK 2:5:4 | link | **29** (4w / 13% / 6t) | — | …תַּמָּן הַנּוֹטֵל חַלָּה מִן הַקַּב רִבִּי עֲקִיבָה… | …יעקב הנוטל חלה מן הקב, למה הוא… |

## 6. Sample — 10 Borderline Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Jerusalem Talmud Challah 3:1:3 | Tos. Challah (Lieberman) 1:9 | TK 1:9:7 | link | **31** (4w / 17% / 6t) | — | …שֶׁאֵינוֹ יָכוֹל לַעֲשׂוֹת עִיסָּתוֹ בְטָהֳרָה מִפְּנֵי שֶׁאֵינוֹ… | …שאין יכול לעשות עיסתו בטהרה, יעשנה קבין… |
| 2 | Jerusalem Talmud Challah 3:1:6 | Tos. Challah (Lieberman) 2:5 | TK 2:5:4 | link | **29** (4w / 13% / 6t) | — | …תַּמָּן הַנּוֹטֵל חַלָּה מִן הַקַּב רִבִּי עֲקִיבָה… | …יעקב הנוטל חלה מן הקב, למה הוא… |
| 3 | Jerusalem Talmud Challah 3:1:8 | Tos. Challah (Lieberman) 2:5 | TK 2:5:7 | link | **27** (3w / 3% / 11t) | — | …אַתְּ חוּץ מִן הַטָּמֵא שֶׁבָּהּ נִמְצָא טֵבֵל… | …חלה, חוץ מן הטמא שיש בו. חטים… |
| 4 | Jerusalem Talmud Challah 2:3:9 | Tos. Challah (Lieberman) 1:11 | TK 1:11:9 | link | **23** (2w / 3% / 10t) | +1 (2→23) | …נִיטְמָא עַד שֶׁלֹּא קִיפֶּה וְעַד שֶׁלֹּא שִׁילֶּה… | …טומאה עד שלא גלגלה, תעשה בטומאה, משגלגלה… |

## 7. Sample — 5 Low-Scoring Rejected Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Jerusalem Talmud Challah 3:5:1 | Tos. Challah (Lieberman) 1:12 | TK 1:12:2 | prose (בירושלמי פ"ג ה"ה) | **8** (0w / 0% / 5t) | — | …הָעוֹשֶׂה עִיסָּה מִן הַחִיטִּים וּמִן הָאוֹרֶז אִם… | …לו עיסה נעשית, עד שלא קרמו פניה… |
| 2 | Jerusalem Talmud Challah 4:5:3 | Tos. Challah (Lieberman) 2:5 | TK 2:5:2 | link (sec) | **8** (0w / 0% / 5t) | — | …שִׁמְעוֹן בֶּן כַּהֲנָא שׁוֹתֶה יַיִן שֶׁלְתְּרוּמָה בְּעַכּוֹ… | …אליעזר בן יעקב הנוטל חלה מן הקב,… |
| 3 | Jerusalem Talmud Challah 4:4:1 | Tos. Challah (Lieberman) 2:4 | TK 2:4:5 | prose (בירושלמי פ"ד ה"ד) | **3** (0w / 0% / 2t) | — | …שֶׁלְאוּר אֵין לָהּ שִׁיעוּר וְשֶׁלְכֹּהֵן יֵשׁ לָהּ… | …באמצע, אין מצטרפין. קב חטין וקב שעורין… |
