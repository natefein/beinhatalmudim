# Tosefta Kifshutah Precision Audit — Gittin (D-032)

## 1. Corpus & Extraction Summary
- **TK Book:** Tosefta Kifshutah on Gittin (**294** non-empty DH comments)
- **Raw Sefaria `/api/links/` (same tractate):** **213** Bavli · **58** Yerushalmi
- **Prose-recovered Yerushalmi citations:** **87** total (**44** new beyond `/api/links/` on the same DH)
- **Cross-tractate catalog links (audit only):** **56** Bavli · **27** Yerushalmi
- **Non-catalog Talmud links (audit only):** **73**

## 2. D-032 Locked Acceptance Results (Post-`±1` Snapping)
- **Deduplicated Talmud → Tosefta (Lieberman) candidates:** **270** (already in baseline: **89** [Sefaria: **89**, Yefeh Einayim: **0**]; net-new: **181**)
- **Accepted Talmud → Tosefta (`score >= 28`):** **93** (**66** Bavli · **27** Yerushalmi)
  - `±1` snapped among accepted: **16** (**13** rescued from `< 28`)
- **Accepted Two-Hop Bavli ↔ Yerushalmi (High):** **18** pairs (**36** bidirectional entries; out of **133** net-new / **167** total co-cited pairs; already in baseline: **34** [Sefaria: **34**, Yefeh Einayim: **0**])

## 3. Accepted Two-Hop Bavli ↔ Yerushalmi Pairs
| # | Bavli Ref | Yerushalmi Ref | Via TK | Score (pw / ov / sh) | Bavli Hebrew | Yerushalmi Hebrew |
|---|---|---|---|---|---|---|
| 1 | Gittin 30a:11 | Jerusalem Talmud Gittin 3:7:1 | TK 3:1:7 | **100** (17w / 100% / 13t) | …רַבָּנַן: הַמַּלְוֶה מָעוֹת אֶת הַכֹּהֵן וְאֶת הַלֵּוִי… | משנה: הַמַּלְוֶה מָעוֹת אֶת הַכֹּהֵן וְאֶת הַלֵּוִי… |
| 2 | Gittin 75b:20 | Jerusalem Talmud Gittin 7:6:1 | TK 5:6:1 | **100** (29w / 97% / 20t) | …מְנָת שֶׁתָּנִיקִי אֶת בְּנִי שְׁתֵּי שָׁנִים״ –… | …מְנָת שֶׁתָּנִיקִי אֶת בְּנִי שְׁתֵּי שָׁנִים. מֵת… |
| 3 | Gittin 28b:8 | Jerusalem Talmud Gittin 3:4:3 | TK 2:12:1 | **84** (13w / 54% / 14t) | …עֲלֵיהֶן חוּמְרֵי חַיִּים וְחוּמְרֵי מֵתִים – בַּת… | …עָלֶיהָ חוּמְרֵי חַיִים וְחוּמְרֵי מֵתִים. בַּת יִשְׂרָאֵל… |
| 4 | Gittin 21b:3 | Jerusalem Talmud Gittin 2:3:8 | TK 2:4:2 | **80** (22w / 46% / 14t) | …לוֹמַר ״סֵפֶר״? מָה סֵפֶר – דָּבָר שֶׁאֵין… | …הַגָּלִילִי. סֵפֶר. מַה סֵפֶר מְיוּחָד דָּבָר שֶׁאֵין… |
| 5 | Gittin 40b:2 | Jerusalem Talmud Gittin 1:5:3 | TK 5:3:3 | **68** (9w / 53% / 7t) | …״עָשׂוּי בֶּן חוֹרִין״; ״הֲרֵי הוּא בֶּן חוֹרִין״… | …אוֹתוֹ בֶּן חוֹרִין. הֲרֵי זֶה בֶן חוֹרִין.… |
| 6 | Gittin 6b:2 | Jerusalem Talmud Gittin 1:2:3 | TK 1:3:7 | **68** (11w / 29% / 15t) | …לוֹ: צָרִיךְ אֲנִי לוֹמַר ״בְּפָנַי נִכְתַּב וּבְפָנַי… | …אַתְּ צָרִיךְ לוֹמַר. בְּפָנַיי נִכְתַּב וּבְפָנַיי נֶחְתַּם.… |
| 7 | Gittin 75b:18 | Jerusalem Talmud Gittin 7:6:1 | TK 5:6:1 | **67** (10w / 37% / 9t) | תְּנַן: כַּמָּה הִיא מְנִיקָתוֹ? שְׁתֵּי שָׁנִים. רַבִּי… | …בְּנִי כַּמָּה הִיא מְנִיקַתּוּ שְׁתֵּי שָׁנִים. רִבִּי… |
| 8 | Gittin 63a:13 | Jerusalem Talmud Gittin 6:1:1 | TK 4:1:1 | **62** (10w / 29% / 8t) | …אוֹמֵר: ״הוֹלֵךְ וְתֵן לָהּ״ – רָצָה לַחְזוֹר,… | …אֶלָּא הוֹלֵךְ וְתֵן לָהּ אִם רָצָה לְהַחֲזִיר… |
| 9 | Gittin 70b:9 | Jerusalem Talmud Gittin 7:1:1 | TK 5:1:1 | **60** (7w / 47% / 8t) | …וְרָמַז וְאָמַר: ״כִּתְבוּ גֵּט לְאִשְׁתִּי״ – הֲרֵי… | …קוֹרְדְּיַיקּוֹס וְאָמַר כִּתְבוּ גֵט לְאִשְׁתִּי לֹא אָמַר… |
| 10 | Gittin 29a:11 | Jerusalem Talmud Gittin 3:5:1 | TK 2:13:1 | **57** (9w / 32% / 6t) | …– הֲרֵי זֶה מְשַׁלְּחוֹ בְּיַד אַחֵר. ״אַתְּ… | …וְחָלָה הֲרֵי זֶה מְשַׁלְּחוֹ בְּיַד אַחֵר. אִם… |
| 11 | Gittin 38a:6 | Jerusalem Talmud Gittin 4:4:2 | TK 3:4:1 | **57** (8w / 35% / 8t) | תְּנַן, רַבָּן שִׁמְעוֹן בֶּן גַּמְלִיאֵל אוֹמֵר: בֵּין… | …כֵּן. רַבָּן שִׁמְעוֹן בֶּן גַּמְלִיאֵל אוֹמֵר. בֵּין… |
| 12 | Gittin 65a:7 | Jerusalem Talmud Gittin 5:8:1 | TK 3:12:1 | **57** (6w / 55% / 6t) | הַפָּעוֹטוֹת – מִקָּחָן מִקָּח וּמִמְכָּרָן מִמְכָּר בְּמִטַּלְטְלִין;… | …בִּמְטַלְטְלִין. הַפָּעוֹטוֹת מִקְחָן מֶקַח וּמִמְכָּרָן מִמְכָּר בִּמְטַלְטְלִין. |
| 13 | Gittin 59a:14 | Jerusalem Talmud Gittin 5:8:1 | TK 3:12:1 | **53** (6w / 46% / 6t) | הַפָּעוֹטוֹת מִקָּחָן מִקָּח וּמִמְכָּרָן מִמְכָּר – בְּמִטַּלְטְלִין.… | …בִּמְטַלְטְלִין. הַפָּעוֹטוֹת מִקְחָן מֶקַח וּמִמְכָּרָן מִמְכָּר בִּמְטַלְטְלִין. |
| 14 | Gittin 58b:7 | Jerusalem Talmud Gittin 5:7:3 | TK 3:11:2 | **49** (5w / 33% / 10t) | …מֵחֲמַת חוֹב וּמֵחֲמַת אַנְפָּרוּת – אֵין בּוֹ… | …מִשֵּׁם חוֹב וּמִשֵּׁם אֲנָפָרוּת אֵין בָּהֶן מִשּׁוּם… |
| 15 | Gittin 14a:16 | Jerusalem Talmud Gittin 3:5:1 | TK 2:13:1 | **48** (5w / 46% / 5t) | …אֵין רְצוֹנוֹ שֶׁיְּהֵא פִּקְדוֹנוֹ בְּיַד אַחֵר! אָמַר… | …שֶׁאֵין רְצוֹנוֹ שֶׁיְּהֵא פִקְדוֹנוֹ בְּיַד אַחֵר. |
| 16 | Gittin 16b:12 | Jerusalem Talmud Gittin 2:1:1 | TK 2:2:4 | **47** (6w / 32% / 7t) | …לְמַעוֹטֵי אֶחָד אוֹמֵר ״בְּפָנַי נִכְתַּב״ וְאֶחָד אוֹמֵר… | …פָּסוּל. אֶחָד אוֹמֵר בְּפָנַיי נִכְתַּב וְאֶחָד אוֹמֵר… |
| 17 | Gittin 76a:3 | Jerusalem Talmud Gittin 7:3:4 | TK 5:6:3 | **42** (7w / 17% / 6t) | …הַתְּנַאי, הֲרֵי זֶה גֵּט; לְפִי שֶׁלֹּא אָמַר… | …אָמְרִין. הֲרֵי זֶה גֵט. אֶלָּא בְּגִין דְּאָמַר.… |
| 18 | Gittin 55a:6 | Jerusalem Talmud Gittin 8:2:2 | TK 6:1:3 | **40** (5w / 28% / 6t) | …לָהּ: כִּנְסִי שְׁטַר חוֹב זֶה – הֲרֵי… | …לָהּ כִּינְסִי שְׁטָר חוֹב זֶה כול׳. אָמַר… |

## 4. `Tosefta Gittin (Lieberman)` English Coverage & License
- Non-empty Hebrew halakhot: **83** · English: **0** (**0%**)
- Hebrew edition: The Tosefta according to to codex Vienna. Third Augmented Edition, JTS 2001 (CC-BY)

## 5. Sample — Top 10 Accepted Talmud → Tosefta Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Gittin 65a:12 | Tos. Gittin (Lieberman) 4:4 | TK 4:4:3 | link | **100** (23w / 92% / 16t) | — | הָאִשָּׁה שֶׁאָמְרָה: ״הִתְקַבֵּל לִי גִּיטִּי בְּמָקוֹם פְּלוֹנִי״,… | האשה שאמרה התקבל לי גיטי במקום פלוני,… |
| 2 | Gittin 75b:20 | Tos. Gittin (Lieberman) 5:6 | TK 5:6:1 | link | **90** (20w / 67% / 17t) | +1 (26→90) | מֵיתִיבִי: ״הֲרֵי זֶה גִּיטִּיךְ עַל מְנָת שֶׁתְּשַׁמְּשִׁי… | הרי זה גיטיך על מנת שתשמשי את… |
| 3 | Gittin 58b:15 | Tos. Gittin (Lieberman) 3:10 | TK 3:10:6 (+1) | link | **90** (16w / 67% / 18t) | — | …דִּין וְנִמְנוּ, שֶׁאִם שָׁהֲתָה בִּפְנֵי סִיקָרִיקוֹן שְׁנֵים… | …דינו ונמנו, שאם שהתה בפני סיקריקון שנים… |
| 4 | Gittin 76b:7 | Tos. Gittin (Lieberman) 5:8 | TK 5:8:2 | link (sec) | **89** (20w / 65% / 14t) | — | …יוֹחָנָן: ״הֲרֵי זֶה גִּיטִּיךְ כׇּל זְמַן שֶׁאֶעֱבוֹר… | הרי זה גיטיך כל זמן שאעבור מכנגד… |
| 5 | Gittin 76a:7 | Tos. Gittin (Lieberman) 5:6 | TK 5:6:5 | link | **89** (18w / 64% / 14t) | — | וּרְמִינְהוּ: ״הֲרֵי זֶה גִּיטִּיךְ עַל מְנָת שֶׁתְּשַׁמְּשִׁי… | הרי זה גיטיך על מנת שתשמשי את… |
| 6 | Gittin 30a:11 | Tos. Gittin (Lieberman) 3:1 | TK 3:1:7 | link | **89** (12w / 71% / 8t) | -1 (22→89) | …רַבָּנַן: הַמַּלְוֶה מָעוֹת אֶת הַכֹּהֵן וְאֶת הַלֵּוִי… | המלוה מעות את הכהן, ואת הלוי, ואת… |
| 7 | Jerusalem Talmud Gittin 6:3:1 | Tos. Gittin (Lieberman) 4:4 | TK 4:4:3 | link | **88** (22w / 61% / 15t) | -1 (54→88) | …כָּשֵׁר. הָאִשָּׁה שֶׁאָמְרָה הִתְקַבֵּל לִי גִיטִּי בְּמָקוֹם… | האשה שאמרה התקבל לי גיטי במקום פלוני,… |
| 8 | Gittin 63a:14 | Tos. Gittin (Lieberman) 4:1 | TK 4:1:4 | link | **88** (13w / 62% / 10t) | -1 (16→88) | …לוֹ: ״אִי אֶיפְשִׁי שֶׁתְּקַבֵּל לָהּ, אֶלָּא הוֹלֵךְ… | …שיאמר אי איפשי שתקבל לה, אלא הולך,… |
| 9 | Jerusalem Talmud Gittin 2:7:1 | Tos. Gittin (Lieberman) 2:6 | TK 2:6:2 | prose (ובירושלמי ספ"ב,) | **85** (21w / 55% / 18t) | — | …שֶׁאֵינָן נֶאֱמָנוֹת לוֹמַר מֵת בַּעֲלָהּ נֶאֱמָנוֹת לְהָבִיא… | …שאין נאמנת לומר מת בעלה, נאמנות להביא… |
| 10 | Gittin 21b:7 | Tos. Gittin (Lieberman) 5:11 | TK 5:11:1 | link | **85** (18w / 56% / 12t) | — | …כִּדְתַנְיָא: ״הֲרֵי זֶה גִּיטִּיךְ עַל מְנָת שֶׁלֹּא… | הרי זה גיטיך על מנת שלא תלכי… |

## 6. Sample — 10 Borderline Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Gittin 20a:4 | Tos. Gittin (Lieberman) 2:7 | TK 2:7:1 | link | **28** (3w / 23% / 4t) | — | …חִסְדָּא: גֵּט שֶׁכְּתָבוֹ שֶׁלֹּא לִשְׁמָהּ, וְהֶעֱבִיר עָלָיו… | גט אשה שכתבו שלא לשמה, פסול, שנ'… |
| 2 | Gittin 79b:9 | Tos. Gittin (Lieberman) 6:3 | TK 6:3:1 | link | **28** (3w / 14% / 7t) | — | …אָדָם אִשְׁתּוֹ בְּגֵט יָשָׁן. וּבֵית הִלֵּל אוֹסְרִין.… | …את אשתו בגט ישן, שלא יהא גיטה… |
| 3 | Gittin 76b:4 | Tos. Gittin (Lieberman) 5:7 | TK 5:7:2 (+1) | link | **27** (4w / 11% / 5t) | — | …מָטֵינָא לִמְדִינַת הַיָּם – לְאַלְתַּר לֶיהֱוֵי גִּיטָּא,… | …הולך למדינת הים, והגיע לעכו וחזר, בטל… |
| 4 | Jerusalem Talmud Gittin 6:1:2 | Tos. Gittin (Lieberman) 2:6 | TK 2:6:5 | prose (הירושלמי פ"ו ה"א) | **27** (4w / 7% / 6t) | — | …הִיא עַצְמָהּ מֵבִיאָה אֶת גִּיטָּהּ. חָשׁ לוֹמַר… | …אשה עצמה מביאה את גיטה, מקל וחומר,… |
| 5 | Jerusalem Talmud Gittin 7:3:6 | Tos. Gittin (Lieberman) 5:3 | TK 5:3:2 | link | **27** (4w / 7% / 6t) | — | …דְּרִבִּי הֲרֵי זֶה גֵּט. עַל דַּעְתִּין דְּרַבָנִין… | …לאשתו הרי זה גיטיך מהיום לאחר מיתה,… |
| 6 | Gittin 9b:10 | Tos. Gittin (Lieberman) 2:7 | TK 2:7:2 | link (sec) | **27** (0w / 50% / 1t) | — | וְהָאִיכָּא לִשְׁמָהּ? | …שלא לשמה, פסול, שנ' וכתב לה, לשמה.… |
| 7 | Jerusalem Talmud Gittin 1:5:4 | Tos. Gittin (Lieberman) 1:4 | TK 1:4:5 | prose (הירושלמי פ"א ה"ה) | **26** (4w / 5% / 6t) | — | …עָלָיו. רַבָּן שִׁמְעוֹן בֶּן גַּמְלִיאֵל אוֹמֵר. מִכֵּיוָן… | …עבדים. רבן שמעון בן גמליאל אומ' אף… |
| 8 | Jerusalem Talmud Gittin 3:1:6 | Tos. Gittin (Lieberman) 5:12 | TK 5:12:5 | prose (הירושלמי פ"ג ה"א) | **26** (4w / 5% / 6t) | — | …בִּכְתָב. הֲרֵי זֶה גִיטֵּיךְ עַל מְנָת שֶׁתִּתְּנִי… | …ברגליך, הרי זה גט. על מנת שתפרחי… |
| 9 | Gittin 30b:4 | Tos. Gittin (Lieberman) 3:1 | TK 3:1:1 (+1) | link | **26** (3w / 17% / 5t) | — | …– צָרִיךְ לִיטּוֹל רְשׁוּת וְכוּ׳: תַּנְיָא, רַבִּי… | …ומתו, צריך ליטול רשות מן היורשין. אילו… |
| 10 | Gittin 84b:16 | Tos. Gittin (Lieberman) 5:12 | TK 5:12:5 | link | **25** (4w / 19% / 1t) | +1 (13→25) | …גָּזְרִינַן ״עַל מְנָת״ אַטּוּ ״חוּץ״; וְרַבָּנַן סָבְרִי:… | על מנת שלא תפרחי באויר, על מנת… |

## 7. Sample — 5 Low-Scoring Rejected Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Gittin 82a:9 | Tos. Gittin (Lieberman) 7:1 | TK 7:1:4 | link | **3** (0w / 0% / 2t) | — | …שַׁיַּיר לַהּ בְּגֵט; אֲבָל בְּ״עַל מְנָת״ –… | …ואמ' לה הרי את מותרת לכל אדם… |
| 2 | Gittin 86a:16 | Tos. Gittin (Lieberman) 6:9 | TK 6:9:1 | link | **3** (0w / 0% / 2t) | — | …לְרַבִּי מֵאִיר, אֶלָּא לְרַבָּנַן מַאי אִיכָּא לְמֵימַר?)… | …ר' מאיר שאמ' משם ר' עקיבא. וחכמים… |
| 3 | Gittin 86b:16 | Tos. Gittin (Lieberman) 6:8 | TK 6:8:1 | link (sec) | **3** (0w / 0% / 2t) | — | …חוּץ מִן הַיּוֹנָה – מִפְּנֵי שֶׁמּוֹצֶצֶת. וְאִם… | …פסלה מן הכהונה. הוליך אשתו אצל לבלר,… |
| 4 | Jerusalem Talmud Gittin 1:2:3 | Tos. Gittin (Lieberman) 5:7 | TK 5:7:3 | prose (ירושלמי פ"א ה"ב) | **3** (0w / 0% / 2t) | — | …וַהֲלֹא כְּפַר סִמַיי מֵאֶרֶץ יִשְׂרָאֵל הִיא קְרוּבָה… | כפר עותני, בגליל. אנטיפטרס, ביהודה. בינתים, מטילין… |
| 5 | Jerusalem Talmud Gittin 3:5:1 | Tos. Gittin (Lieberman) 2:13 | TK 2:13:1 | link (sec) | **3** (0w / 0% / 2t) | — | …אִם אָמַר לוֹ טוֹל לִי מִמֶּנָּה חֵפֶץ… | …לו. אמר לו הולך גט זה לאשתי,… |
