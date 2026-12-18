# Tosefta Kifshutah Precision Audit — Peah (D-032)

## 1. Corpus & Extraction Summary
- **TK Book:** Tosefta Kifshutah on Peah (**311** non-empty DH comments)
- **Raw Sefaria `/api/links/` (same tractate):** **0** Bavli · **44** Yerushalmi
- **Prose-recovered Yerushalmi citations:** **22** total (**9** new beyond `/api/links/` on the same DH)
- **Cross-tractate catalog links (audit only):** **29** Bavli · **10** Yerushalmi
- **Non-catalog Talmud links (audit only):** **121**

## 2. D-032 Locked Acceptance Results (Post-`±1` Snapping)
- **Deduplicated Talmud → Tosefta (Lieberman) candidates:** **49** (already in baseline: **15** [Sefaria: **15**, Yefeh Einayim: **0**]; net-new: **34**)
- **Accepted Talmud → Tosefta (`score >= 28`):** **9** (**0** Bavli · **9** Yerushalmi)
  - `±1` snapped among accepted: **4** (**4** rescued from `< 28`)
- **Accepted Two-Hop Bavli ↔ Yerushalmi (High):** **0** pairs (**0** bidirectional entries; out of **0** net-new / **0** total co-cited pairs; already in baseline: **0** [Sefaria: **0**, Yefeh Einayim: **0**])

## 3. Accepted Two-Hop Bavli ↔ Yerushalmi Pairs
| # | Bavli Ref | Yerushalmi Ref | Via TK | Score (pw / ov / sh) | Bavli Hebrew | Yerushalmi Hebrew |
|---|---|---|---|---|---|---|

## 4. `Tosefta Peah (Lieberman)` English Coverage & License
- Non-empty Hebrew halakhot: **71** · English: **0** (**0%**)
- Hebrew edition: The Tosefta according to to codex Vienna. Third Augmented Edition, JTS 2001 (CC-BY)

## 5. Sample — Top 10 Accepted Talmud → Tosefta Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Jerusalem Talmud Peah 3:8:1 | Tos. Peah (Lieberman) 1:13 | TK 1:13:2 (+1) | link | **90** (20w / 67% / 16t) | -1 (3→90) | משנה: הַכּוֹתֵב נְכָסָיו לְעַבְדּוֹ יָצָא בֶּן חוֹרִין.… | הכותב נכסיו לעבדו יצא בן חורין, שייר… |
| 2 | Jerusalem Talmud Peah 1:3:1 | Tos. Peah (Lieberman) 1:5 | TK 1:5:2 | link | **90** (15w / 65% / 17t) | -1 (11→90) | …וּבִלְבַד שֶׁיִּתֵּן בַּסּוֹף כְּשֵׁיעוּר. רִבִּי יְהוּדָה אוֹמֵר… | …וצריך שיתן בסוף כשיעור. ר' יהודה או'… |
| 3 | Jerusalem Talmud Peah 4:2:1 | Tos. Peah (Lieberman) 2:1 | TK 2:1:2 | link | **69** (9w / 47% / 9t) | -1 (3→69) | משנה: נָטַל מִקְּצַת הַפֵּיאָה וְזָרַק עַל הַשְּׁאָר… | נטל מקצת פאה וזרק על השאר, אין… |
| 4 | Jerusalem Talmud Peah 7:2:1 | Tos. Peah (Lieberman) 3:10 | TK 3:10:2 | link (sec) | **57** (8w / 31% / 9t) | — | …סְאָתַיִם וּשְׁכָחוֹ אֵינוֹ שִׁכְחָה. בְּמַה דְּבָרִים אֲמוּרִים… | …מלבנין, ושכחו, אין שכחה. במה דברים אמורים… |
| 5 | Jerusalem Talmud Peah 3:8:3 | Tos. Peah (Lieberman) 1:13 | TK 1:13:7 | link | **47** (4w / 50% / 5t) | — | …אָמַר שְׂפָתַיִם יִשָּׁק מֵשִׁיב דְּבָרִים נְכוֹחִים. | …אמ' שפתים ישק [משיב] דברים נכוחים. |
| 6 | Jerusalem Talmud Peah 7:2:5 | Tos. Peah (Lieberman) 3:9 | TK 3:9:2 | link | **46** (6w / 20% / 10t) | — | …קַדְמִיָיתָא כָּל זַיִת שֶׁיֵּשׁ לוֹ שֵׁם בַּשָּׂדֶה… | כל הזית שיש לו [שם] בשדה, כזית… |
| 7 | Jerusalem Talmud Peah 8:1:3 | Tos. Peah (Lieberman) 2:18 | TK 2:18:4 | link | **45** (7w / 19% / 7t) | +1 (0→45) | …מַקְפִּידִין עֲלֵיהֶן הֲרֶי הֵן שֶׁל בַּעַל הַבַּיִת.… | …מקפיד עליהן, הרי אילו של בעל הבית. |
| 8 | Jerusalem Talmud Peah 1:5:7 | Tos. Peah (Lieberman) 2:13 | TK 2:13:2 | link (sec) | **36** (5w / 10% / 9t) | — | …דְּרִבִּי. לֶקֶט שִׁכְחָה וּפֵיאָה אֵינָן טוֹבְלִין בְּמַעְשֵׂר… | …בתבואה, לקט שכחה ופאה. שתים באילן, שכחה… |
| 9 | Jerusalem Talmud Peah 7:1:1 | Tos. Peah (Lieberman) 3:10 | TK 3:10:2 | prose (בירושלמי רפ"ז) | **32** (4w / 15% / 7t) | — | …בְשַׁעְתּוֹ וּשְכָחוֹ אֵינוֹ שִׁכְחָה. בְּמַה דְבָרִים אֲמוּרִים… | …מלבנין, ושכחו, אין שכחה. במה דברים אמורים… |

## 6. Sample — 10 Borderline Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Jerusalem Talmud Peah 1:5:7 | Tos. Peah (Lieberman) 2:13 | TK 2:13:2 | link (sec) | **36** (5w / 10% / 9t) | — | …דְּרִבִּי. לֶקֶט שִׁכְחָה וּפֵיאָה אֵינָן טוֹבְלִין בְּמַעְשֵׂר… | …בתבואה, לקט שכחה ופאה. שתים באילן, שכחה… |
| 2 | Jerusalem Talmud Peah 7:1:1 | Tos. Peah (Lieberman) 3:10 | TK 3:10:2 | prose (בירושלמי רפ"ז) | **32** (4w / 15% / 7t) | — | …בְשַׁעְתּוֹ וּשְכָחוֹ אֵינוֹ שִׁכְחָה. בְּמַה דְבָרִים אֲמוּרִים… | …מלבנין, ושכחו, אין שכחה. במה דברים אמורים… |
| 3 | Jerusalem Talmud Peah 1:5:7 | Tos. Peah (Lieberman) 1:7 | TK 1:7:3 | link (sec) | **20** (2w / 5% / 7t) | — | …שֶׁהֵן פְּטוּרוֹת מִן הַמַּעֲשֵׂר. עַל מַה נֶחְלְקוּ… | …תמרה פטורות מן הפאה, שאין ראשון ממתין… |
| 4 | Jerusalem Talmud Peah 1:4:5 | Tos. Peah (Lieberman) 1:11 | TK 1:11:1 | link (sec) | **18** (2w / 13% / 3t) | — | …יְהֵא פָּטוּר מִן הַפֵּיאָה. הוֹי צוֹרֶךְ הוּא… | …שדהו, פטור מן הלקט ומן השכחה ומן… |
| 5 | Jerusalem Talmud Peah 4:6:8 | Tos. Peah (Lieberman) 2:2 | TK 2:2:4 | prose ((בירושלמי פ"ד ה"ו) | **18** (2w / 10% / 4t) | — | …אֲבָל בַּעַל הַבַּיִת עָנִי מִתּוֹךְ שֶׁרָאוּי לִיטוֹל… | בעל הבית שנתן פאה לעניים, ובא עני… |
| 6 | Jerusalem Talmud Peah 5:5:1 | Tos. Peah (Lieberman) 3:1 | TK 3:1:3 | link | **18** (2w / 4% / 6t) | — | …שֶׁיְּלַקֵּט בְּנוֹ אַחֲרָיו. וּמִי שֶׁאֵינוּ מֵנִיחַ אֶת… | …ילקט בנו אחריו. ר' יוסי או' ילקט… |

## 7. Sample — 5 Low-Scoring Rejected Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Jerusalem Talmud Peah 5:7:2 | Tos. Peah (Lieberman) 3:1 | TK 3:1:9 | link | **3** (0w / 0% / 2t) | — | …שֶׁאֵין אַחֲרָיו קְצִיר. אַף עוֹמֶר שֶׁאֵין אַחֲרָיו… | …בנו אחריו. ר' יוסי או' ילקט בנו… |
| 2 | Jerusalem Talmud Peah 7:4:3 | Tos. Peah (Lieberman) 3:11 | TK 3:11:5 | link | **3** (0w / 0% / 2t) | — | …כָּךְ נוֹטְלָן וּמֵנִיחָן עַל הַגֶּדֶר וְהֶעָנִי בָּא… | …עשירין נוטלין את האשכולות ועניים נוטלין את… |
| 3 | Jerusalem Talmud Peah 8:1:1 | Tos. Peah (Lieberman) 3:5 | TK 3:5:8 | prose (בירושלמי פ"ח ה"א) | **3** (0w / 0% / 2t) | — | …מֵאֵימָתַי כָּל אָדָם מוּתָּרִים בְּלֶקֶט מִשֶּׁיֵּלְכוּ הַנְּמוּשׁוֹת.… | …או', כל שבאת רשות עני לאמצע, כגון… |
| 4 | Jerusalem Talmud Peah 8:7:4 | Tos. Peah (Lieberman) 4:9 | TK 4:9:1 (+1) | link (sec) | **3** (0w / 0% / 2t) | — | …שֶׁלָּקַח לְעָנִי בֶּן טוֹבִים סוּס אֶחָד לְהִתְעַמֵּל… | …קופה לעניי אותה העיר. אם שהא שם… |
| 5 | Jerusalem Talmud Peah 3:2:1 | Tos. Peah (Lieberman) 1:8 | TK 1:8:5 | link (sec) | **2** (0w / 0% / 1t) | — | …עַל הַכֹּל. | …בהמה, הכל מודים שאם חרש מפסיק ואם… |
