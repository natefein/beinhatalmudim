# Tosefta Kifshutah Precision Audit — Terumot (D-032)

## 1. Corpus & Extraction Summary
- **TK Book:** Tosefta Kifshutah on Terumot (**939** non-empty DH comments)
- **Raw Sefaria `/api/links/` (same tractate):** **0** Bavli · **37** Yerushalmi
- **Prose-recovered Yerushalmi citations:** **45** total (**28** new beyond `/api/links/` on the same DH)
- **Cross-tractate catalog links (audit only):** **99** Bavli · **59** Yerushalmi
- **Non-catalog Talmud links (audit only):** **266**

## 2. D-032 Locked Acceptance Results (Post-`±1` Snapping)
- **Deduplicated Talmud → Tosefta (Lieberman) candidates:** **58** (already in baseline: **25** [Sefaria: **25**, Yefeh Einayim: **0**]; net-new: **33**)
- **Accepted Talmud → Tosefta (`score >= 28`):** **11** (**0** Bavli · **11** Yerushalmi)
  - `±1` snapped among accepted: **5** (**3** rescued from `< 28`)
- **Accepted Two-Hop Bavli ↔ Yerushalmi (High):** **0** pairs (**0** bidirectional entries; out of **0** net-new / **0** total co-cited pairs; already in baseline: **0** [Sefaria: **0**, Yefeh Einayim: **0**])

## 3. Accepted Two-Hop Bavli ↔ Yerushalmi Pairs
| # | Bavli Ref | Yerushalmi Ref | Via TK | Score (pw / ov / sh) | Bavli Hebrew | Yerushalmi Hebrew |
|---|---|---|---|---|---|---|

## 4. `Tosefta Terumot (Lieberman)` English Coverage & License
- Non-empty Hebrew halakhot: **172** · English: **0** (**0%**)
- Hebrew edition: The Tosefta according to to codex Vienna. Third Augmented Edition, JTS 2001 (CC-BY)

## 5. Sample — Top 10 Accepted Talmud → Tosefta Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Jerusalem Talmud Terumot 5:2:1 | Tos. Terumot (Lieberman) 6:4 | TK 6:4:6 (+1) | link | **67** (30w / 21% / 29t) | -1 (38→67) | משנה: סְאָה תְרוּמָה טְמֵאָה שֶׁנָּפְלָה לְמֵאָה סְאָה… | סאה תרומה טמיאה שנפלה למאה סאה תרומה… |
| 2 | Jerusalem Talmud Terumot 2:1:1 | Tos. Terumot (Lieberman) 3:7 | TK 3:7:3 | link | **63** (15w / 12% / 14t) | -1 (15→63) | …תּוֹרְמִין מִן הַטָּהוֹר עַל הַטָּמֵא. אֵין תּוֹרְמִין… | …תורם מן הטהור שבו על הטמא שבו.… |
| 3 | Jerusalem Talmud Terumot 4:1:3 | Tos. Terumot (Lieberman) 4:15 | TK 4:15:6 | prose (בירושלמי פ"ד ה"א) | **56** (12w / 16% / 4t) | — | …מִּמֶּנּוּ עַל מָקוֹם אַחֶר. בְּשָׁעָה שֶׁהוּא מוֹצִיא… | …תרומה על מקום אחר, עושה. נטלה תרומתה,… |
| 4 | Jerusalem Talmud Terumot 5:1:1 | Tos. Terumot (Lieberman) 6:1 | TK 6:1:6 | link | **52** (9w / 10% / 18t) | -1 (34→52) | משנה: סְאָה תְרוּמָה טְמֵאָה שֶׁנָּפְלָה לְפָחוֹת מִמֵּאָה… | סאה תרומה שנפלה לפחות ממאה חולין, הרי… |
| 5 | Jerusalem Talmud Terumot 6:1:5 | Tos. Terumot (Lieberman) 7:8 | TK 7:8:4 | prose (ירוש' פ"ו ה"א) | **45** (8w / 16% / 6t) | — | …תְּרוּמָה מְשַׁלֵּם אֶת הַקֶּרֶן וְאֵינוֹ מְשַׁלֵּם אֶת… | …אכלה, משלם את הקרן ואינו משלם את… |
| 6 | Jerusalem Talmud Terumot 2:2:2 | Tos. Terumot (Lieberman) 2:5 | TK 2:5:1 | link | **44** (7w / 24% / 5t) | — | …מְעַשְּׂרִין מִזֶּה עַל זֶה. דּוּ אָמַר מַה… | …ומעשרין מזה על זה. ר' יצחק אומ'… |
| 7 | Jerusalem Talmud Terumot 5:1:1 | Tos. Terumot (Lieberman) 6:3 | TK 6:3:1 | link | **43** (4w / 36% / 7t) | -1 (24→43) | משנה: סְאָה תְרוּמָה טְמֵאָה שֶׁנָּפְלָה לְפָחוֹת מִמֵּאָה… | סאה תרומה שנפלה למאה שביעית, הרי אילו… |
| 8 | Jerusalem Talmud Terumot 4:3:4 | Tos. Terumot (Lieberman) 5:6 | TK 5:6:9 | link | **31** (3w / 20% / 7t) | -1 (3→31) | …תָּרַם וְעָלָה בְיָדוֹ מֵחֲמִשִּׁים וְעַד שִשִּׁים תְּרוּמָה… | …מששים, ועלה בידו מחמשים, מארבעים, משלשים, מעשרים,… |
| 9 | Jerusalem Talmud Terumot 2:1:10 | Tos. Terumot (Lieberman) 3:10 | TK 3:10:4 | prose (ובירושלמי פ"ב ה"א) | **30** (5w / 15% / 3t) | — | …אֵין תּוֹרְמִין וּמְעַשְּׂרִין מִזֶּה עַל זֶה. | …אחת, תורמין ומעשרין מזה על זה. |
| 10 | Jerusalem Talmud Terumot 10:5:5 | Tos. Terumot (Lieberman) 8:9 | TK 8:9:1 | link (sec) | **30** (4w / 14% / 6t) | — | …כֵן בְּמַה דְבָרִים אֲמוּרִים בִּזְמַן שֶׁשּׁוֹלֶה רִאשׁוֹן… | …שמעון במה דברים אמורים בזמן ששקעה, אבל… |

## 6. Sample — 10 Borderline Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Jerusalem Talmud Terumot 4:3:4 | Tos. Terumot (Lieberman) 5:6 | TK 5:6:9 | link | **31** (3w / 20% / 7t) | -1 (3→31) | …תָּרַם וְעָלָה בְיָדוֹ מֵחֲמִשִּׁים וְעַד שִשִּׁים תְּרוּמָה… | …מששים, ועלה בידו מחמשים, מארבעים, משלשים, מעשרים,… |
| 2 | Jerusalem Talmud Terumot 2:1:10 | Tos. Terumot (Lieberman) 3:10 | TK 3:10:4 | prose (ובירושלמי פ"ב ה"א) | **30** (5w / 15% / 3t) | — | …אֵין תּוֹרְמִין וּמְעַשְּׂרִין מִזֶּה עַל זֶה. | …אחת, תורמין ומעשרין מזה על זה. |
| 3 | Jerusalem Talmud Terumot 10:5:5 | Tos. Terumot (Lieberman) 8:9 | TK 8:9:1 | link (sec) | **30** (4w / 14% / 6t) | — | …כֵן בְּמַה דְבָרִים אֲמוּרִים בִּזְמַן שֶׁשּׁוֹלֶה רִאשׁוֹן… | …שמעון במה דברים אמורים בזמן ששקעה, אבל… |
| 4 | Jerusalem Talmud Terumot 6:1:8 | Tos. Terumot (Lieberman) 5:8 | TK 5:8:8 | prose (בירושלמי פ"ו ה"א) | **29** (4w / 13% / 6t) | — | תַּנֵּי תַּשְׁלוּמֵי תְרוּמָה אֵין מְשַׁלְּמִין מֵהֶן קֶרֶן… | …או' תשלומי תרומה, חומשה, וחומש חומשה, הרי… |
| 5 | Jerusalem Talmud Terumot 6:1:1 | Tos. Terumot (Lieberman) 7:4 | TK 7:4:3 | link | **19** (2w / 5% / 6t) | — | …מְשַׁלֵּם תְּרוּמָה אֶלָּא חוּלִין מְתוּקָּנִין וְהֵן נַעֲשִׂין… | …נותנין תרומה אלא לכהן חבר, כך אין… |
| 6 | Jerusalem Talmud Terumot 6:3:1 | Tos. Terumot (Lieberman) 7:10 | TK 7:10:2 | prose (בירושלמי ספ"ו,) | **18** (2w / 4% / 6t) | — | …אוֹמֵר אֵין מְשַׁלְּמִין אֶלָּא מִמִּין עַל מִינוֹ.… | …או' אין משלמין מהן, שאין משלמין מדבר… |

## 7. Sample — 5 Low-Scoring Rejected Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Jerusalem Talmud Terumot 6:2:1 | Tos. Terumot (Lieberman) 6:4 | TK 6:4:11 | prose (בירושלמי ה"ב) | **6** (0w / 0% / 4t) | — | …אוֹרְחָיו תְּרוּמָה הוּא מְשַׁלֵּם אֶת הַקֶּרֶן וְהֵן… | סאה תרומה טמיאה שנפלה למאה סאה תרומה… |
| 2 | Jerusalem Talmud Terumot 1:1:15 | Tos. Terumot (Lieberman) 5:7 | TK 5:7:5 | prose (בירושלמי פ"א ה"א) | **5** (0w / 0% / 3t) | — | …תְּרוּמָתוֹ תְרוּמָה. וְאִין תַּעַבְדִּינֵיהּ כְּתוֹרֵם אֶת שֶׁל… | …גידולי תרומה, ועירובי תרומה, ותרומה שנטמאת בשגגה… |
| 3 | Jerusalem Talmud Terumot 3:1:4 | Tos. Terumot (Lieberman) 7:1 | TK 7:1:2 | link | **5** (0w / 0% / 3t) | — | …וְנִמְצֵאת מְגוּלָּה. אֲבַטִּיחַ וְנִמְצָא נָקוּר תְּרוּמָה וְיַחְזוֹר… | …יין מגולה, משלם קרן וחומש. נזיר ששתה… |
| 4 | Jerusalem Talmud Terumot 3:4:2 | Tos. Terumot (Lieberman) 3:12 | TK 3:12:2 | prose (בירושלמי פ"ג ה"ד) | **5** (0w / 0% / 3t) | — | הלכה: תַּמָּן תַּנִּינָן בֵּית שַׁמַּאי אוֹמְרִים הֶקְדֵּשׁ… | …יהודה הלכה כדברי בית שמיי, אלא שנהגו… |
| 5 | Jerusalem Talmud Terumot 6:1:7 | Tos. Terumot (Lieberman) 9:10 | TK 9:10:4 | prose (בירושלמי פ"ו ה"א) | **5** (0w / 0% / 3t) | — | …תַּשְׁלוּמֵי תְרוּמָה הֲרֵי הֵן כִּתְרוּמָה לְכָל דָּבָר… | תרומה ניתנה לאכילה ולשתייה ולסיכה, לאכל דבר… |
