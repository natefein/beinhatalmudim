# Tosefta Kifshutah Precision Audit — Maaser Sheni (D-032)

## 1. Corpus & Extraction Summary
- **TK Book:** Tosefta Kifshutah on Maaser Sheni (**507** non-empty DH comments)
- **Raw Sefaria `/api/links/` (same tractate):** **0** Bavli · **13** Yerushalmi
- **Prose-recovered Yerushalmi citations:** **16** total (**12** new beyond `/api/links/` on the same DH)
- **Cross-tractate catalog links (audit only):** **32** Bavli · **16** Yerushalmi
- **Non-catalog Talmud links (audit only):** **92**

## 2. D-032 Locked Acceptance Results (Post-`±1` Snapping)
- **Deduplicated Talmud → Tosefta (Lieberman) candidates:** **21** (already in baseline: **5** [Sefaria: **5**, Yefeh Einayim: **0**]; net-new: **16**)
- **Accepted Talmud → Tosefta (`score >= 28`):** **10** (**0** Bavli · **10** Yerushalmi)
  - `±1` snapped among accepted: **1** (**1** rescued from `< 28`)
- **Accepted Two-Hop Bavli ↔ Yerushalmi (High):** **0** pairs (**0** bidirectional entries; out of **0** net-new / **0** total co-cited pairs; already in baseline: **0** [Sefaria: **0**, Yefeh Einayim: **0**])

## 3. Accepted Two-Hop Bavli ↔ Yerushalmi Pairs
| # | Bavli Ref | Yerushalmi Ref | Via TK | Score (pw / ov / sh) | Bavli Hebrew | Yerushalmi Hebrew |
|---|---|---|---|---|---|---|

## 4. `Tosefta Maaser Sheni (Lieberman)` English Coverage & License
- Non-empty Hebrew halakhot: **100** · English: **100** (**100%**)
- Hebrew edition: The Tosefta according to to codex Vienna. Third Augmented Edition, JTS 2001 (CC-BY)

## 5. Sample — Top 10 Accepted Talmud → Tosefta Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Jerusalem Talmud Maaser Sheni 4:1:1 | Tos. Maaser Sheni (Lieberman) 3:1 | TK 3:1:6 | link | **78** (23w / 43% / 17t) | -1 (22→78) | משנה: הַמּוֹלִיךְ פֵּירוֹת מַעֲשֵׂר שֵׁינִי מִמְּקוֹם הַיּוֹקֶר… | המוליך פירות מעשר ממקום היוקר למקום הזול,… |
| 2 | Jerusalem Talmud Maaser Sheni 2:1:1 | Tos. Maaser Sheni (Lieberman) 1:18 | TK 1:18:6 | prose (בירושלמי פ"ב ה"א) | **70** (21w / 27% / 13t) | — | …שֶׁשְּׁבָחוֹ נִיכָּר הַשְּׁבָח לְפִי חֶשְבּוֹן. וְכָל שֶׁאֵין… | …שבחו ניכר השבח לפי חשבון, לא הותיר… |
| 3 | Jerusalem Talmud Maaser Sheni 3:6:1 | Tos. Maaser Sheni (Lieberman) 2:18 | TK 2:18:4 (+1) | prose (ירושלמי ספ"ג) | **65** (18w / 17% / 24t) | — | …אוֹמְרִים מְפַתֵּחַ וּמְעָרֶה לְגַת וּבֵית הִלֵּל אוֹמְרִים… | …אומ' מפתח ומערה לגת, ובית הלל אומ'… |
| 4 | Jerusalem Talmud Maaser Sheni 1:1:4 | Tos. Maaser Sheni (Lieberman) 4:14 | TK 4:14:7 | link | **39** (6w / 5% / 13t) | — | …מָשַׁךְ הִימֶּינּוּ מַעֲשֵׂר בְּסֶלַע. לֹא הִסְפִּיק לִפְדּוֹתוֹ… | …פדה הימנו מעשר בסלע, ולא הספיק למושכו… |
| 5 | Jerusalem Talmud Maaser Sheni 1:3:1 | Tos. Maaser Sheni (Lieberman) 3:13 | TK 3:13:1 | prose (ירושלמי ספ"א) | **36** (6w / 15% / 5t) | — | …מִדְּמֵי מַעֲשֵׂר שֵׁנִי וְאִם לָקַח יֹאכַל כְּנֶגְדָּן.… | …פודין מעשר שני בירושלם בזמן [הזה], ואין… |
| 6 | Jerusalem Talmud Maaser Sheni 5:3:1 | Tos. Maaser Sheni (Lieberman) 5:19 | TK 5:19:3 | link (sec) | **36** (4w / 19% / 8t) | — | …הַתַּבְשִׁיל בֵּית שַׁמַּי אוֹמֵר צָרִיךְ לְבָעֵר. וּבֵית… | בית שמיי אומ' אין פודין אותו ענבים… |
| 7 | Jerusalem Talmud Maaser Sheni 2:3:9 | Tos. Maaser Sheni (Lieberman) 2:1 | TK 2:1:5 | link (sec) | **32** (6w / 7% / 5t) | — | …מִמָּעוֹת מַעֲשֵׂר שֵׁינִי. מַאי כְדוֹן טַעֲמָא דְבֵית… | …של מעשר שני ויאכל צמחונות. ושל תרומה,… |
| 8 | Jerusalem Talmud Maaser Sheni 3:6:1 | Tos. Maaser Sheni (Lieberman) 2:16 | TK 2:16:12 | prose (בירושלמי פ"ג ה"ו) | **30** (4w / 2% / 16t) | — | …וְאַחַת. בֵּית שַׁמַּי אוֹמְרִים מְפַתֵּחַ וּמְעָרֶה לְגַת… | …נחלקו בית שמיי ובית הלל על שנטמא… |
| 9 | Jerusalem Talmud Maaser Sheni 5:1:1 | Tos. Maaser Sheni (Lieberman) 5:14 | TK 5:14:3 | prose (בירושלמי פ"ה ה"א) | **30** (4w / 13% / 6t) | — | …רִבִּי שִׁמְעוֹן בֶּן גַּמְלִיאֵל בַּמֶּה דְבָרִים אֲמוּרִים… | …רבן שמעון בן גמליאל או' אחד כרם… |
| 10 | Jerusalem Talmud Maaser Sheni 4:1:8 | Tos. Maaser Sheni (Lieberman) 3:4 | TK 3:4:3 | prose (ובירושלמי פ"ד ה"א) | **29** (4w / 15% / 5t) | — | …פּוֹדִין מַעֲשֵׂר שֵׁינִי אֶלָּא עַד שְׁלֹשִׁים וְשִׁשָּׁה… | …דינר. מעשר שיני אין לו דמים, דין… |

## 6. Sample — 10 Borderline Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Jerusalem Talmud Maaser Sheni 1:3:1 | Tos. Maaser Sheni (Lieberman) 3:13 | TK 3:13:1 | prose (ירושלמי ספ"א) | **36** (6w / 15% / 5t) | — | …מִדְּמֵי מַעֲשֵׂר שֵׁנִי וְאִם לָקַח יֹאכַל כְּנֶגְדָּן.… | …פודין מעשר שני בירושלם בזמן [הזה], ואין… |
| 2 | Jerusalem Talmud Maaser Sheni 5:3:1 | Tos. Maaser Sheni (Lieberman) 5:19 | TK 5:19:3 | link (sec) | **36** (4w / 19% / 8t) | — | …הַתַּבְשִׁיל בֵּית שַׁמַּי אוֹמֵר צָרִיךְ לְבָעֵר. וּבֵית… | בית שמיי אומ' אין פודין אותו ענבים… |
| 3 | Jerusalem Talmud Maaser Sheni 2:3:9 | Tos. Maaser Sheni (Lieberman) 2:1 | TK 2:1:5 | link (sec) | **32** (6w / 7% / 5t) | — | …מִמָּעוֹת מַעֲשֵׂר שֵׁינִי. מַאי כְדוֹן טַעֲמָא דְבֵית… | …של מעשר שני ויאכל צמחונות. ושל תרומה,… |
| 4 | Jerusalem Talmud Maaser Sheni 3:6:1 | Tos. Maaser Sheni (Lieberman) 2:16 | TK 2:16:12 | prose (בירושלמי פ"ג ה"ו) | **30** (4w / 2% / 16t) | — | …וְאַחַת. בֵּית שַׁמַּי אוֹמְרִים מְפַתֵּחַ וּמְעָרֶה לְגַת… | …נחלקו בית שמיי ובית הלל על שנטמא… |
| 5 | Jerusalem Talmud Maaser Sheni 5:1:1 | Tos. Maaser Sheni (Lieberman) 5:14 | TK 5:14:3 | prose (בירושלמי פ"ה ה"א) | **30** (4w / 13% / 6t) | — | …רִבִּי שִׁמְעוֹן בֶּן גַּמְלִיאֵל בַּמֶּה דְבָרִים אֲמוּרִים… | …רבן שמעון בן גמליאל או' אחד כרם… |
| 6 | Jerusalem Talmud Maaser Sheni 4:1:8 | Tos. Maaser Sheni (Lieberman) 3:4 | TK 3:4:3 | prose (ובירושלמי פ"ד ה"א) | **29** (4w / 15% / 5t) | — | …פּוֹדִין מַעֲשֵׂר שֵׁינִי אֶלָּא עַד שְׁלֹשִׁים וְשִׁשָּׁה… | …דינר. מעשר שיני אין לו דמים, דין… |
| 7 | Jerusalem Talmud Maaser Sheni 4:1:2 | Tos. Maaser Sheni (Lieberman) 3:1 | TK 3:1:6 | link | **22** (3w / 7% / 5t) | -1 (2→22) | הלכה: הַמּוֹלִיךְ פֵּירוֹת מַעֲשֵׂר שֵׁינִי כו׳. אָמַר… | המוליך פירות מעשר ממקום היוקר למקום הזול,… |
| 8 | Jerusalem Talmud Maaser Sheni 1:2:5 | Tos. Maaser Sheni (Lieberman) 1:6 | TK 1:6:1 (+2) | link (sec) | **21** (3w / 13% / 3t) | — | …לָעְזָר לֹא קָנָה מַעֲשֵׂר. | …חלל לא קנה מעשר. |

## 7. Sample — 5 Low-Scoring Rejected Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
