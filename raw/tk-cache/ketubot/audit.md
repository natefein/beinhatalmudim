# Tosefta Kifshutah Precision Audit — Ketubot (D-032)

## 1. Corpus & Extraction Summary
- **TK Book:** Tosefta Kifshutah on Ketubot (**478** non-empty DH comments)
- **Raw Sefaria `/api/links/` (same tractate):** **303** Bavli · **98** Yerushalmi
- **Prose-recovered Yerushalmi citations:** **114** total (**51** new beyond `/api/links/` on the same DH)
- **Cross-tractate catalog links (audit only):** **39** Bavli · **18** Yerushalmi
- **Non-catalog Talmud links (audit only):** **212**

## 2. D-032 Locked Acceptance Results (Post-`±1` Snapping)
- **Deduplicated Talmud → Tosefta (Lieberman) candidates:** **392** (already in baseline: **135** [Sefaria: **135**, Yefeh Einayim: **0**]; net-new: **257**)
- **Accepted Talmud → Tosefta (`score >= 28`):** **93** (**57** Bavli · **36** Yerushalmi)
  - `±1` snapped among accepted: **26** (**17** rescued from `< 28`)
- **Accepted Two-Hop Bavli ↔ Yerushalmi (High):** **18** pairs (**36** bidirectional entries; out of **140** net-new / **175** total co-cited pairs; already in baseline: **35** [Sefaria: **35**, Yefeh Einayim: **0**])

## 3. Accepted Two-Hop Bavli ↔ Yerushalmi Pairs
| # | Bavli Ref | Yerushalmi Ref | Via TK | Score (pw / ov / sh) | Bavli Hebrew | Yerushalmi Hebrew |
|---|---|---|---|---|---|---|
| 1 | Ketubot 72a:8 | Jerusalem Talmud Ketubot 7:5:2 | TK 7:4:1 | **85** (25w / 56% / 17t) | …שֶׁמַּשִּׂיאָהּ שֵׁם רַע בִּשְׁכֵינוֹתֶיהָ. וְכֵן הִיא שֶׁנָּדְרָה… | …מַשִּׂיאָהּ שֶׁם רַע בִּשְׁכֵינוֹתֶיהָ. וְכֵן הִיא שֶׁנָּדְרָה… |
| 2 | Ketubot 45a:2 | Jerusalem Talmud Ketubot 4:4:11 | TK 1:5:7 | **84** (15w / 54% / 17t) | …שֶׁזִּינְּתָה, וּמִשֶּׁבָּגְרָה הוֹצִיא עָלֶיהָ שֵׁם רַע הוּא… | …אָבִיהָ וּמִשֶּׁבָּגְרָה הוֹצִיא עָלֶיהָ שֵׁם רַע. הוּא… |
| 3 | Ketubot 61b:15 | Jerusalem Talmud Ketubot 7:1:1 | TK 7:1:1 | **82** (16w / 50% / 13t) | …דִּתְנַן: הַמַּדִּיר אֶת אִשְׁתּוֹ מִלֵּיהָנוֹת לוֹ, עַד… | משנה: הַמַּדִּיר אֶת אִשְׁתּוֹ מִלֵּיהָנוֹת לוֹ עַד… |
| 4 | Ketubot 25a:7 | Jerusalem Talmud Ketubot 2:7:3 | TK 3:1:1 | **71** (10w / 42% / 14t) | …— נְשִׂיאוּת כַּפַּיִם רְאָיָה, אֲבָל לֹא חִילּוּק… | …וּבְסוּרִיָּא נְשִׂיאוּת כַּפַּיִם אֲבָל לֹא חִילּוּק גְּרָנוֹת.… |
| 5 | Ketubot 48b:8 | Jerusalem Talmud Ketubot 4:7:1 | TK 4:4:1 | **71** (12w / 40% / 6t) | מֵיתִיבִי: הָלַךְ הָאָב עִם שְׁלוּחֵי הַבַּעַל, אוֹ… | …הַבַּעַל. הָלַךְ הָאָב עִם שְׁלוּחֵי הַבַּעַל אוֹ… |
| 6 | Ketubot 78b:2 | Jerusalem Talmud Ketubot 8:2:2 | TK 8:1:2 | **70** (11w / 32% / 15t) | תַּנְיָא, אָמַר רַבִּי חֲנִינָא בֶּן עֲקַבְיָא: לֹא… | …קַיָים. אָמַר רִבִּי חֲנִינָה בֶּן עֲקִיבָה. לֹא… |
| 7 | Ketubot 28a:15 | Jerusalem Talmud Ketubot 2:10:1 | TK 3:3:3 | **63** (9w / 36% / 9t) | וְ״שֶׁהָיָה אִישׁ פְּלוֹנִי יוֹצֵא מִבֵּית הַסֵּפֶר לִטְבּוֹל,… | …פָּרוּעַ וְשֶׁהָיָה אִישׁ פְּלוֹנִי יוֹצֵא מִבֵּית הַסֵּפֶר… |
| 8 | Ketubot 71a:6 | Jerusalem Talmud Ketubot 7:2:1 | TK 7:2:1 | **61** (8w / 38% / 9t) | תְּנַן: הַמַּדִּיר אֶת אִשְׁתּוֹ שֶׁלֹּא תִּטְעוֹם אֶחָד… | משנה: הַמַּדִּיר אֶת אִשְׁתּוֹ שֶׁלֹּא תִטְעוֹם בְּאֶחָד… |
| 9 | Ketubot 75b:3 | Jerusalem Talmud Ketubot 7:7:4 | TK 7:10:3 | **58** (9w / 29% / 8t) | …סֵיפָא: נִכְנְסָה לִרְשׁוּת הַבַּעַל — הַבַּעַל צָרִיךְ… | …לָקִישׁ. נִכְנְסָה לִרְשׁוּת הַבַּעַל הַבַּעַל צָרִיךְ לְהָבִיא… |
| 10 | Ketubot 58a:5 | Jerusalem Talmud Ketubot 5:3:4 | TK 5:1:3 | **55** (8w / 31% / 8t) | …הָכִי, רַבִּי טַרְפוֹן אוֹמֵר: נוֹתְנִין לָהּ הַכֹּל… | תַּנֵּי. רִבִּי טַרְפוֹן אוֹמֵר. נוֹתְנִין לָהּ הַכֹּל… |
| 11 | Ketubot 71b:12 | Jerusalem Talmud Ketubot 7:1:1 | TK 7:1:2 | **55** (8w / 36% / 6t) | …— יוֹצִיא וְיִתֵּן כְּתוּבָּה. אֵימָא סֵיפָא: שְׁלֹשָׁה… | …וּשְׁנַיִם יוֹצִיא וְיִתֵּן כְּתוּבָּה וּבַכֹּהֶנֶת שְׁנַיִם מְקַיֵים… |
| 12 | Ketubot 66b:10 | Jerusalem Talmud Ketubot 5:11:3 | TK 5:9:3 | **54** (7w / 29% / 11t) | …נַקְדִּימוֹן בֶּן גּוּרְיוֹן שֶׁפָּסְקוּ לָהּ חֲכָמִים אַרְבַּע… | …שֶׁלְּשִׁמְעוֹן בֶּן גּוֹרְיוֹן שֶׁפָּסְקוּ לָהּ חֲכָמִים בַּחֲמֵשׁ… |
| 13 | Ketubot 93b:4 | Jerusalem Talmud Ketubot 10:4:4 | TK 10:4:1 | **54** (9w / 30% / 5t) | …— זֶה נוֹטֵל לְפִי מְעוֹתָיו, וְזֶה נוֹטֵל… | …סְתַמָּן זֶה נוֹטֵל לְפִי כִיסוֹ וְזֶה נוֹטֵל… |
| 14 | Ketubot 90b:18 | Jerusalem Talmud Ketubot 10:1:1 | TK 10:1:6 | **49** (8w / 28% / 5t) | …דְּתַנְיָא: נָשָׂא אֶת הָרִאשׁוֹנָה וָמֵתָה, נָשָׂא אֶת… | …הַשְּׁנִיָיה. נָשָׂא אֶת הָרִאשׁוֹנָה וָמֵתָה נָשָׂה אֶת… |
| 15 | Ketubot 104a:17 | Jerusalem Talmud Ketubot 12:5:1 | TK 12:3:22 | **47** (7w / 19% / 9t) | …אֵינָהּ גּוֹבָה אֶלָּא עַד עֶשְׂרִים וְחָמֵשׁ שָׁנִים. | …אָבִיהָ גּוֹבָה כְתוּבָּתָהּ עַד עֶשְׂרִים וְחָמֵשׁ שָׁנִים.… |
| 16 | Ketubot 104a:15 | Jerusalem Talmud Ketubot 12:5:1 | TK 12:3:20 | **42** (6w / 27% / 5t) | וַחֲכָמִים אוֹמְרִים: כׇּל זְמַן. אֲמַר לֵיהּ אַבָּיֵי… | …גַּמְלִיאֵל. וַחֲכָמִים אוֹמְרִים כָּל זְמַן שֶׁהִיא בְּבֵית… |
| 17 | Ketubot 36a:8 | Jerusalem Talmud Ketubot 1:1:9 | TK 1:3:11 | **39** (5w / 19% / 8t) | …אֵין לָהֶן טַעֲנַת בְּתוּלִים. הַסּוֹמָא וְאַיְילוֹנִית —… | …וְיֵשׁ לָהֶן טַעֲנַת בְּתוּלִים. הָדָא דְאַתְּ אָמַר.… |
| 18 | Ketubot 73b:3 | Jerusalem Talmud Ketubot 7:7:4 | TK 7:10:3 | **38** (6w / 24% / 3t) | …מְקוּדֶּשֶׁת. קִידְּשָׁה סְתָם וּכְנָסָהּ סְתָם — תֵּצֵא… | …אִם קִידְּשָׁהּ סְתָם וּכְנָסָהּ סְתָם יֵשׁ לָהּ… |

## 4. `Tosefta Ketubot (Lieberman)` English Coverage & License
- Non-empty Hebrew halakhot: **100** · English: **0** (**0%**)
- Hebrew edition: The Tosefta according to to codex Vienna. Third Augmented Edition, JTS 2001 (CC-BY)

## 5. Sample — Top 10 Accepted Talmud → Tosefta Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Jerusalem Talmud Ketubot 2:8:1 | Tos. Ketubot (Lieberman) 2:3 | TK 2:3:11 | link | **98** (23w / 82% / 17t) | -1 (11→98) | …אֶחָד. רַבָּן שִׁמְעוֹן בֶּן גַּמְלִיאֵל אוֹמֵר מִשּׁוּם… | …ויאמר. רבן שמעון בן גמליאל או' משם… |
| 2 | Jerusalem Talmud Ketubot 12:5:1 | Tos. Ketubot (Lieberman) 12:3 | TK 12:3:20 (+2) | link | **96** (48w / 79% / 26t) | -1 (65→96) | משנה: כָּל זְמַן שֶׁהִיא בְּבֵית אָבִיהָ גּוֹבָה… | …מרובה. כל זמן שהיא בבית אביה גובה… |
| 3 | Jerusalem Talmud Ketubot 7:3:1 | Tos. Ketubot (Lieberman) 7:3 | TK 7:3:2 | link | **96** (15w / 79% / 14t) | -1 (37→96) | …אוֹמֵר בָּעֲנִיּוֹת שֶׁלֹּא נָתַן קִיצְבָּה וּבָעֲשִׁירוֹת שְׁלֹשִׁים… | …אומ' בעניות שלא נתן קצבה, ובעשירות שלשים… |
| 4 | Jerusalem Talmud Ketubot 10:1:1 | Tos. Ketubot (Lieberman) 10:1 | TK 10:1:4 (+2) | link | **95** (22w / 76% / 15t) | — | משנה: מִי שֶׁהָיָה נָשׂוּי שְׁתֵּי נָשִׁים וָמֵת… | מי שהיה נשוי שתי נשים ומת, הראשונה… |
| 5 | Jerusalem Talmud Ketubot 4:8:15 | Tos. Ketubot (Lieberman) 8:2 | TK 8:2:1 | prose (בירושלמי פ"ד ה"ח) | **92** (12w / 71% / 12t) | — | הַיּוֹרֵד לְנִיכְסֵי אִשְׁתּוֹ וְנָתַן עֵינָיו בָּהּ לְגָרְשָׁהּ… | היורד לנכסי אשתו ונתן עיניו לגרשה, אם… |
| 6 | Jerusalem Talmud Ketubot 8:3:1 | Tos. Ketubot (Lieberman) 8:1 | TK 8:1:5 | link | **89** (16w / 64% / 11t) | -1 (55→89) | …יְדוּעִים לַבַּעַל לא תִמְכּוֹר וְאַם מָכְרָה וְנָתְנָה… | …ידועין לבעל לא תמכור, ואם מכרה ונתנה… |
| 7 | Ketubot 109a:3 | Tos. Ketubot (Lieberman) 12:4 | TK 12:4:2 (+1) | link | **87** (25w / 61% / 19t) | +1 (62→87) | …— מָה אֲנִי יְכוֹלָה לַעֲשׂוֹת? אוֹ כְּנוֹס… | …לי, מה אני יכולה לעשות, או כנוס,… |
| 8 | Jerusalem Talmud Ketubot 7:1:1 | Tos. Ketubot (Lieberman) 7:1 | TK 7:1:1 (+1) | prose (בירושלמי פ"ז ה"א) | **85** (16w / 55% / 15t) | — | …רִבִּי יְהוּדָה אוֹמֵר בְּיִשְׂרָאֵל חֹדֶשׁ אֶחָד יְקַיֵים… | …ר' יהודה אומ' בישראל חדש אחד יקיים,… |
| 9 | Jerusalem Talmud Ketubot 4:8:15 | Tos. Ketubot (Lieberman) 8:3 | TK 8:3:4 | link | **84** (40w / 54% / 35t) | — | …הַקַּרְקַע הֲרֵי זֶה זָרִיז וְנִשְׂכָּר. אֵילּוּ הֵן… | …שהוא הרי זה זריז ונשכר. אילו הן… |
| 10 | Ketubot 93a:17 | Tos. Ketubot (Lieberman) 10:4 | TK 10:4:1 | link | **83** (9w / 82% / 7t) | — | …שְׁמוּאֵל: שְׁנַיִם שֶׁהִטִּילוּ לְכִיס, זֶה מָנֶה וְזֶה… | …וחולקין. שנים שהטילו לכיס זה מנה וזה… |

## 6. Sample — 10 Borderline Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Ketubot 75a:4 | Tos. Ketubot (Lieberman) 7:8 | TK 7:8:6 | link | **28** (4w / 14% / 5t) | — | …שֶׁהָלַךְ אֵצֶל חָכָם וְהִתִּירוֹ, אֵצֶל רוֹפֵא וְרִיפֵּא… | …הלכה אצל חכם והתיר לה את נדרה… |
| 2 | Ketubot 89a:3 | Tos. Ketubot (Lieberman) 9:6 | TK 9:6:1 | link | **28** (3w / 23% / 4t) | — | …אוֹמֵר: מִן הַסַּכָּנָה וְאֵילָךְ — אִשָּׁה גּוֹבָה… | …אומ' מן הסכנה ואילך התקינו שתהא מקרעתו… |
| 3 | Ketubot 74b:3 | Tos. Ketubot (Lieberman) 7:8 | TK 7:8:6 | link | **27** (4w / 11% / 5t) | — | וְהָתַנְיָא: אֵצֶל חָכָם וְהִתִּירָהּ, אֵצֶל רוֹפֵא וְרִיפֵּא… | …הלכה אצל חכם והתיר לה את נדרה… |
| 4 | Jerusalem Talmud Ketubot 9:1:1 | Tos. Ketubot (Lieberman) 8:1 | TK 8:1:4 | prose (בירושלמי פ"ט ה"א) | **27** (3w / 3% / 15t) | — | …שֶׁאִם מָכְרָה וְנָתְנָה קַיָים. כָּתַב לָהּ דִּין… | …אם מכרה ונתנה קיים. אמרו לו הואיל… |
| 5 | Ketubot 71a:13 | Tos. Ketubot (Lieberman) 7:3 | TK 7:3:1 | link | **26** (4w / 11% / 4t) | — | …יוֹסֵי בַּעֲנִיּוּת שֶׁלֹּא נָתַן קִצְבָה, אַלְמָא בַּעַל… | …אומ' בעניות שלא נתן קצבה, ובעשירות שלשים… |
| 6 | Ketubot 72a:6 | Tos. Ketubot (Lieberman) 7:6 | TK 7:6:3 | link | **26** (3w / 17% / 5t) | +1 (5→26) | …הָכִי יוֹצִיא וְיִתֵּן כְּתוּבָּה. אֶלָּא לְמַתְנִיתָא מַאי… | …לבינה, יוציא ויתן כתובה, מפני שלא נהג… |
| 7 | Ketubot 36a:4 | Tos. Ketubot (Lieberman) 3:8 | TK 3:8:1 | link | **25** (3w / 10% / 6t) | — | …עַד שֶׁתָּבִיא שְׁתֵּי שְׂעָרוֹת, דִּבְרֵי רַבִּי מֵאִיר.… | …ועד שתביא שתי שערות יש לה מכר… |
| 8 | Ketubot 44b:4 | Tos. Ketubot (Lieberman) 1:5 | TK 1:5:3 | link | **25** (3w / 20% / 3t) | — | …חֲנִינָא: הַמּוֹצִיא שֵׁם רַע עַל הַיְּתוֹמָה פָּטוּר,… | המוציא שם רע, ונמצאו עדיו זוממין, הוא… |
| 9 | Ketubot 71a:2 | Tos. Ketubot (Lieberman) 7:1 | TK 7:1:2 | link | **25** (3w / 18% / 4t) | — | רַבִּי יְהוּדָה אוֹמֵר: בְּיִשְׂרָאֵל חֹדֶשׁ אֶחָד וְכוּ׳.… | …ר' יהודה אומ' בישראל חדש אחד יקיים,… |
| 10 | Ketubot 78b:10 | Tos. Ketubot (Lieberman) 8:1 | TK 8:1:5 | link | **25** (3w / 9% / 7t) | — | רַבִּי שִׁמְעוֹן חוֹלֵק בֵּין נְכָסִים. אֵלּוּ הֵן… | …ר' שמעון חולק בין נכסין לנכסין. נכסין… |

## 7. Sample — 5 Low-Scoring Rejected Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Ketubot 39b:9 | Tos. Ketubot (Lieberman) 1:5 | TK 1:5:4 | link | **3** (0w / 0% / 2t) | — | …כְּשֶׁיּוֹצִיא הוּא אֵין לָהּ עָלָיו כְּלוּם. כְּשֶׁיּוֹצִיא?!… | …זוממין, הוא לוקה ונותן ארבע מאות זוז,… |
| 2 | Ketubot 45a:3 | Tos. Ketubot (Lieberman) 1:1 | TK 1:1:3 | link (sec) | **3** (0w / 0% / 2t) | — | …מַקְדִּימִין לְבֵית הַסְּקִילָה. | …משכים לבית דין. אם כן תנשא לאחר… |
| 3 | Ketubot 48b:8 | Tos. Ketubot (Lieberman) 12:2 | TK 12:2:2 | link (sec) | **3** (0w / 0% / 2t) | — | …שֶׁהָיְתָה לָהּ חָצֵר בַּדֶּרֶךְ וְנִכְנְסָה עִמּוֹ לָלִין,… | …שאין לה קצבה. מפני מה אמרו הנזקין… |
| 4 | Ketubot 51b:3 | Tos. Ketubot (Lieberman) 2:2 | TK 2:2:1 | link | **3** (0w / 0% / 2t) | — | …מֵאִיר הִיא, וְשָׁאנֵי לֵיהּ לְרַבִּי מֵאִיר בֵּין… | …נשבית היא, הרי זו לא תנשא (נשביתי… |
| 5 | Ketubot 53b:3 | Tos. Ketubot (Lieberman) 4:17 | TK 4:17:1 | link | **3** (0w / 0% / 2t) | — | …בְּמַתְנִיתֵיהּ: ״עַד דְּתִבְגְּרָן וְיִמְטֵי זִמְנֵיהוֹן דְּאִינַּסְבָן״. תַּרְתֵּי?… | …שניסו עד שלא בגרו, ובין בגרו עד… |
