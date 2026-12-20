# Tosefta Kifshutah Precision Audit — Nedarim (D-032)

## 1. Corpus & Extraction Summary
- **TK Book:** Tosefta Kifshutah on Nedarim (**217** non-empty DH comments)
- **Raw Sefaria `/api/links/` (same tractate):** **180** Bavli · **46** Yerushalmi
- **Prose-recovered Yerushalmi citations:** **60** total (**30** new beyond `/api/links/` on the same DH)
- **Cross-tractate catalog links (audit only):** **46** Bavli · **15** Yerushalmi
- **Non-catalog Talmud links (audit only):** **61**

## 2. D-032 Locked Acceptance Results (Post-`±1` Snapping)
- **Deduplicated Talmud → Tosefta (Lieberman) candidates:** **221** (already in baseline: **91** [Sefaria: **91**, Yefeh Einayim: **0**]; net-new: **130**)
- **Accepted Talmud → Tosefta (`score >= 28`):** **48** (**30** Bavli · **18** Yerushalmi)
  - `±1` snapped among accepted: **8** (**7** rescued from `< 28`)
- **Accepted Two-Hop Bavli ↔ Yerushalmi (High):** **13** pairs (**26** bidirectional entries; out of **60** net-new / **81** total co-cited pairs; already in baseline: **21** [Sefaria: **21**, Yefeh Einayim: **0**])

## 3. Accepted Two-Hop Bavli ↔ Yerushalmi Pairs
| # | Bavli Ref | Yerushalmi Ref | Via TK | Score (pw / ov / sh) | Bavli Hebrew | Yerushalmi Hebrew |
|---|---|---|---|---|---|---|
| 1 | Nedarim 41b:7 | Jerusalem Talmud Nedarim 4:4:1 | TK 2:7:10 | **77** (21w / 40% / 17t) | …מֵיסֵב עִמּוֹ עַל הַמִּטָּה וְאוֹכֵל עִמּוֹ עַל… | …וּמֵסֵיב עַמּוֹ עַל הַמִּיטָּה וְאוֹכֵל עִמּוֹ עַל… |
| 2 | Nedarim 53a:3 | Jerusalem Talmud Nedarim 7:3:2 | TK 3:3:4 | **75** (11w / 42% / 11t) | …אָסוּר בַּיּוֹצֵא מִמֶּנּוּ, נוֹדֵר מִיּוֹצֵא מִמֶּנּוּ —… | …מוּתָּר בְּיוֹצֵא מִמֶּנּוּ. נָדַר בְּיוֹצֵא מִמֶּנּוּ אָסוּר… |
| 3 | Nedarim 54b:2 | Jerusalem Talmud Nedarim 7:1:3 | TK 3:5:1 | **63** (9w / 32% / 17t) | …דְּתַנְיָא: הַנּוֹדֵר מִן הַבָּשָׂר — אָסוּר בְּכׇל… | …דְּתַנֵּי. הַנּוֹדֵר מִן הַבָּשָׂר אָסוּר בְּכָל מִין… |
| 4 | Nedarim 16b:2 | Jerusalem Talmud Nedarim 2:1:1 | TK 1:5:4 | **62** (8w / 50% / 6t) | …קָתָנֵי. ״שְׁבוּעָה שֶׁאֵינִי יָשֵׁן״, ״שֶׁאֵינִי מְדַבֵּר״, ״שֶׁאֵינִי… | …דְּבָרוֹ. שְׁבוּעָה שֶׁאֵינִי יָשֵׁן שֶׁאֵינִי מְדַבֵּר שֶׁאֵינִי… |
| 5 | Nedarim 69a:1 | Jerusalem Talmud Nedarim 10:1:4 | TK 6:3:3 | **58** (8w / 30% / 12t) | …וְלֹא הִסְפִּיק הַבַּעַל לִשְׁמוֹעַ עַד שֶׁמֵּת —… | …לֹא הִסְפִּיק הַבַּעַל לְהָפֵר עַד שֶׁמֵּת. הָאָב… |
| 6 | Nedarim 43a:8 | Jerusalem Talmud Nedarim 4:10:4 | TK 2:9:5 | **53** (6w / 43% / 7t) | …אַבָּא: וְהַלָּה נוֹטֵל וְאוֹכֵל, וְרַבִּי יוֹסֵי אוֹסֵר.… | …תַנִּינָן וְהַלָּהּ נוֹטֵל וְאוֹכֵל וְרִבִּי יוֹסֵי אוֹסֵר.… |
| 7 | Nedarim 61b:4 | Jerusalem Talmud Nedarim 8:3:1 | TK 4:7:3 | **53** (6w / 46% / 6t) | …וְהָתַנְיָא, זֶה הַכְּלָל: כֹּל שֶׁזְּמַנּוֹ קָבוּעַ וְאָמַר… | …שֶׁיַּגִּיעַ. זֶה הַכְּלָל כָּל שֶּׁזְּמַנּוֹ קָבוּעַ אָמַר… |
| 8 | Nedarim 10b:11 | Jerusalem Talmud Nedarim 1:2:1 | TK 1:2:3 | **52** (6w / 40% / 7t) | …בְּמוֹהִי הֲרֵי אֵלּוּ כִינּוּיִין״. תַּנְיָא, רַבָּן שִׁמְעוֹן… | …קוֹנָס הֲרֵי אֵילּוּ כִּנּוּיִין לְקָרְבָּן. חֵרֶק חֵרֶךְ… |
| 9 | Nedarim 55b:2 | Jerusalem Talmud Nedarim 7:1:6 | TK 4:1:1 | **45** (6w / 17% / 12t) | …וּבְגוֹזָלוֹת. וְאִם אָמַר ״גִּידּוּלֵי שָׁנָה עָלַי״ —… | …וּבְחָלָב. וְאִם אָמַר. בְּגִידּוּלֵי שָׁנָה אָסוּר בַּכֹּל.… |
| 10 | Nedarim 87b:1 | Jerusalem Talmud Nedarim 11:6:1 | TK 7:4:5 | **44** (6w / 18% / 9t) | …— אֵינוֹ מוּפָר עַד שֶׁיָּפֵר אַף לַעֲנָבִים,… | …הַתְּאֵינִים אֵינוֹ מוּפָר עַד שֶׁיָּפֵר אַף לָעֲנָבִים.… |
| 11 | Nedarim 71a:4 | Jerusalem Talmud Nedarim 10:2:3 | TK 6:2:2 | **42** (6w / 13% / 10t) | …— אָבִיהָ וּבַעְלָהּ הָאַחֲרוֹן מְפִירִין נְדָרֶיהָ. שָׁמַע… | …לְמֵאָה. אָבִיהָ וּבַעֲלָהּ הָאַחֲרוֹן מֵיפֵירִין אֶת נְדָרֶיהָ.… |
| 12 | Nedarim 42b:6 | Jerusalem Talmud Nedarim 4:6:1 | TK 2:8:1 | **41** (5w / 29% / 6t) | וּבַשְּׁבִיעִית אֵין יוֹרֵד לְתוֹךְ שָׂדֵהוּ כּוּ׳. מַאי… | …הַנּוֹטוֹת. וּבַשְּׁבִיעִית לֹא יוֹרֵד לְתוֹךְ שָׂדֵהוּ אֲבָל… |
| 13 | Nedarim 68b:2 | Jerusalem Talmud Nedarim 10:2:3 | TK 6:2:2 | **39** (6w / 15% / 7t) | …מֵת הַבַּעַל, נִתְרוֹקְנָה רְשׁוּת לָאָב. | …וָמֵת הַבַּעַל. נִתְרוֹקְנָה רְשׁוּת לָאָב. |

## 4. `Tosefta Nedarim (Lieberman)` English Coverage & License
- Non-empty Hebrew halakhot: **53** · English: **0** (**0%**)
- Hebrew edition: The Tosefta according to to codex Vienna. Third Augmented Edition, JTS 2001 (CC-BY)

## 5. Sample — Top 10 Accepted Talmud → Tosefta Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Nedarim 75b:4 | Tos. Nedarim (Lieberman) 6:5 | TK 6:5:11 | link | **94** (23w / 74% / 17t) | — | …מִשֶּׁנָּדַר, מֵיפֵר נִדְרֵי עַצְמוֹ עַד שֶׁלֹּא יָדוּר.… | …הוא מיפר נדרי עצמו עד שלא ידור,… |
| 2 | Jerusalem Talmud Nedarim 4:6:1 | Tos. Nedarim (Lieberman) 2:8 | TK 2:8:1 | link | **88** (13w / 62% / 10t) | -1 (5→88) | משנה: הַמּוּדָּר הֲנָיָיה מֵחֲבֵירוֹ לִפְנֵי שְׁבִיעִית לֹא… | המודר הנאה מחבירו בפני שביעית, לא יורד… |
| 3 | Nedarim 24a:4 | Tos. Nedarim (Lieberman) 4:8 | TK 4:8:2 | link | **81** (19w / 49% / 21t) | — | …שֶׁיִּתֵּן. וַחֲכָמִים אוֹמְרִים: אַף זֶה יָכוֹל לְהַתִּיר… | …מאיר. וחכמים אומ' אף זה יכול להפר… |
| 4 | Nedarim 24b:3 | Tos. Nedarim (Lieberman) 2:1 | TK 2:1:1 (+1) | link | **75** (10w / 56% / 8t) | +1 (15→75) | …לֹא רָאִיתִי נָחָשׁ כְּקוֹרַת בֵּית הַבַּד״. | …לא ראיתי נחש שעוביו כקורת בית הבד.… |
| 5 | Nedarim 55b:9 | Tos. Nedarim (Lieberman) 4:4 | TK 4:4:1 | link | **71** (11w / 34% / 16t) | — | …רַבִּי יְהוּדָה הַכֹּל לְפִי הַנּוֹדֵר? הָיָה לָבוּשׁ… | …ר' יהודה אמ' הכל לפי הנדר, היה… |
| 6 | Nedarim 75a:1 | Tos. Nedarim (Lieberman) 6:5 | TK 6:5:6 | link | **69** (8w / 62% / 7t) | -1 (18→69) | …בֵּין שֶׁעָשָׂה בָּהּ מַאֲמָר וּבֵין שֶׁלֹּא עָשָׂה… | …בין שעשה בה מאמר ובין שלא עשה… |
| 7 | Jerusalem Talmud Nedarim 2:2:1 | Tos. Nedarim (Lieberman) 1:5 | TK 1:5:1 | prose (ירושלמי פ"ב ה"ב) | **68** (12w / 22% / 15t) | — | …מִבַּשְּׁבוּעוֹת. כֵּיצַד אָמַר קוֹנָם סוּכָּה שֶׁאֵינִי עוֹשֶׂה… | …בנדרים כיצד, אמ' קונם סוכה שאיני עושה,… |
| 8 | Jerusalem Talmud Nedarim 10:2:3 | Tos. Nedarim (Lieberman) 6:2 | TK 6:2:2 | prose (בירושלמי פ"י ה"ב) | **64** (11w / 22% / 11t) | — | מֵת הַבַּעַל נִתְרוֹקְנָה רְשׁוּת לָאָב. הֲווֹן בָּעֵיי… | …אמרו מת הבעל נתרוקנה רשות לאב, בזמן… |
| 9 | Nedarim 72a:7 | Tos. Nedarim (Lieberman) 6:4 | TK 6:4:5 | link | **64** (8w / 47% / 8t) | — | …נָדְרָה בּוֹ בַּיּוֹם, גֵּירְשָׁהּ וְהֶחְזִירָהּ בּוֹ בַּיּוֹם… | …שגירשה בו ביום והחזירה בו ביום, או… |
| 10 | Jerusalem Talmud Nedarim 8:3:1 | Tos. Nedarim (Lieberman) 4:7 | TK 4:7:3 | prose (ירושלמי פ"ח ה"ג) | **62** (11w / 26% / 7t) | — | …שֶׁיַּגִּיעַ. זֶה הַכְּלָל כָּל שֶּׁזְּמַנּוֹ קָבוּעַ אָמַר… | …כולו. זה הכלל, כל שזמנו קבוע אסור… |

## 6. Sample — 10 Borderline Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Jerusalem Talmud Nedarim 3:3:2 | Tos. Nedarim (Lieberman) 4:8 | TK 4:8:2 | link | **28** (4w / 7% / 7t) | — | …אָמַר. אָסוּר עַד שֶׁיִּתֵּן. אָמַר רִבִּי יוֹסֵה.… | …ולעולם אסור עד שיפר את נדרו על… |
| 2 | Nedarim 46a:7 | Tos. Nedarim (Lieberman) 2:9 | TK 2:9:8 | link | **27** (3w / 21% / 4t) | +1 (0→27) | …שְׁמַע: הָיָה אֶחָד מֵהֶן מוּדָּר הֲנָאָה מֵחֲבֵירוֹ,… | …דקה. היה אחד מהן ראוי להדיר אחרים… |
| 3 | Nedarim 82b:1 | Tos. Nedarim (Lieberman) 7:4 | TK 7:4:1 | link | **27** (3w / 15% / 6t) | — | …וּמַאי ״אֵין יָכוֹל לְהָפֵר״, מִשּׁוּם עִינּוּי נֶפֶשׁ,… | …לבריות, אין יכול להפר. יכולה להנות בלקט,… |
| 4 | Nedarim 87b:3 | Tos. Nedarim (Lieberman) 7:4 | TK 7:4:8 | link | **27** (3w / 21% / 4t) | — | אָמְרָה ״קֻוֽנָּם תְּאֵנָה״, אָמַר רָבָא: מַתְנִיתִין רַבִּי… | …ותאנים. אמרה קונם תאינה שני טועמת ועוד… |
| 5 | Jerusalem Talmud Nedarim 4:10:4 | Tos. Nedarim (Lieberman) 2:9 | TK 2:9:5 | prose (בירושלמי ספ"ד,) | **27** (3w / 3% / 10t) | — | …תַנִּינָן וְהַלָּהּ נוֹטֵל וְאוֹכֵל וְרִבִּי יוֹסֵי אוֹסֵר.… | …מעלו. והלה נוטל ואוכל. ר' יוסה אומ',… |
| 6 | Jerusalem Talmud Nedarim 8:7:1 | Tos. Nedarim (Lieberman) 4:7 | TK 4:7:7 | prose (בירושלמי פ"ח ה"ז) | **25** (4w / 4% / 6t) | — | …אֵינוֹ אָסוּר אֶלָּא עַד לֵיל הַפֶּסַח שֶׁלֹּא… | …הפסח, אסור עד שחיטת הפסח, משחרב בית… |
| 7 | Nedarim 42b:6 | Tos. Nedarim (Lieberman) 2:8 | TK 2:8:1 | link | **25** (3w / 18% / 4t) | — | …אֵין יוֹרֵד לְתוֹךְ שָׂדֵהוּ כּוּ׳. מַאי שְׁנָא… | …לא יורד לתוך שדהו, ואינו אוכל מן… |
| 8 | Jerusalem Talmud Nedarim 1:1:5 | Tos. Nedarim (Lieberman) 2:7 | TK 2:7:8 | prose (בירושלמי פ"א ה"א) | **25** (3w / 6% / 8t) | — | …אִם מִפְּנֵי דַרְכֵי שָׁלוֹם אֲפִילוּ בִשְׁבוּעוֹת יְהֵא… | …אשמו, מפני דרכי שלום. ורוחץ עמו במרחץ,… |
| 9 | Jerusalem Talmud Nedarim 7:1:1 | Tos. Nedarim (Lieberman) 3:6 | TK 3:6:3 (+1) | prose ((ירושלמי פ"ז ה"א) | **23** (3w / 7% / 6t) | — | משנה: הַנּוֹדֵר מִן הַיָּרָק מוּתָּר בַּדִּילּוּעִים. וְרִבִּי… | הנודר מן הירק בשביעית, אסור בירקות שדה.… |
| 10 | Nedarim 26b:4 | Tos. Nedarim (Lieberman) 5:1 | TK 5:1:9 | link | **23** (2w / 22% / 3t) | +1 (5→23) | …הוּתַּר הָאֶמְצָעִי — הֵימֶנּוּ וּלְמַטָּה מוּתָּרִין, וּלְמַעְלָה… | …והותר האמצעי, הימנו למטה מותר, הימנו למעלה… |

## 7. Sample — 5 Low-Scoring Rejected Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Nedarim 65a:6 | Tos. Nedarim (Lieberman) 5:1 | TK 5:1:1 | link | **3** (0w / 0% / 2t) | — | …לְבַיִת זֶה שֶׁהַכֶּלֶב וְכוּ׳״ — מֵת נוֹלָד… | …הרי זה מותר. מעשה באחד שהדיר את… |
| 2 | Nedarim 76a:1 | Tos. Nedarim (Lieberman) 6:5 | TK 6:5:10 | link | **3** (0w / 0% / 2t) | — | …אָמְרוּ לוֹ לְרַבִּי אֱלִיעֶזֶר: אִם מַטְבִּילִין כְּלִי… | …אמ' לו ר' עקיבא, לא אם אמרת… |
| 3 | Nedarim 80a:3 | Tos. Nedarim (Lieberman) 7:3 | TK 7:3:1 | link | **3** (0w / 0% / 2t) | — | …רְחִיצָה עָלַי לְעוֹלָם אִם אֶרְחַץ הַיּוֹם״. וְרַבִּי… | …ישראל עלי, אם יש לו בהן חלק… |
| 4 | Nedarim 9a:7 | Tos. Nedarim (Lieberman) 1:1 | TK 1:1:5 | link | **3** (0w / 0% / 2t) | — | …אֲשֶׁר לֹא תִדֹּר וְגוֹ׳״, טוֹב מִזֶּה וּמִזֶּה… | …רשעים, לא אמ' כלום, שאין רשעים מתנדבין.… |
| 5 | Jerusalem Talmud Nedarim 5:4:2 | Tos. Nedarim (Lieberman) 7:6 | TK 7:6:1 | link | **3** (0w / 0% / 2t) | — | הלכה: הֲרֵינִי עָלֶיךָ חֵרֶם כול׳. קוֹנָם שֶׁאֵינִי… | …שאמרה הריני נזירה לכשאיגרש, ר' ישמעאל אומ'… |
