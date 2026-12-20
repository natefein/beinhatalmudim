# Tosefta Kifshutah Precision Audit — Nazir (D-032)

## 1. Corpus & Extraction Summary
- **TK Book:** Tosefta Kifshutah on Nazir (**263** non-empty DH comments)
- **Raw Sefaria `/api/links/` (same tractate):** **148** Bavli · **52** Yerushalmi
- **Prose-recovered Yerushalmi citations:** **81** total (**44** new beyond `/api/links/` on the same DH)
- **Cross-tractate catalog links (audit only):** **43** Bavli · **7** Yerushalmi
- **Non-catalog Talmud links (audit only):** **51**

## 2. D-032 Locked Acceptance Results (Post-`±1` Snapping)
- **Deduplicated Talmud → Tosefta (Lieberman) candidates:** **198** (already in baseline: **56** [Sefaria: **56**, Yefeh Einayim: **0**]; net-new: **142**)
- **Accepted Talmud → Tosefta (`score >= 28`):** **71** (**43** Bavli · **28** Yerushalmi)
  - `±1` snapped among accepted: **18** (**11** rescued from `< 28`)
- **Accepted Two-Hop Bavli ↔ Yerushalmi (High):** **14** pairs (**28** bidirectional entries; out of **84** net-new / **103** total co-cited pairs; already in baseline: **19** [Sefaria: **19**, Yefeh Einayim: **0**])

## 3. Accepted Two-Hop Bavli ↔ Yerushalmi Pairs
| # | Bavli Ref | Yerushalmi Ref | Via TK | Score (pw / ov / sh) | Bavli Hebrew | Yerushalmi Hebrew |
|---|---|---|---|---|---|---|
| 1 | Nazir 56b:7 | Jerusalem Talmud Nazir 7:4:3 | TK 5:1:17 | **100** (24w / 89% / 15t) | …רַבִּי אֱלִיעֶזֶר מִשּׁוּם רַבִּי יְהוֹשֻׁעַ: כׇּל טוּמְאָה… | …רִבִּי אֶלְעָזָר אָמַר מִשּׁוּם רִבִּי יְהוֹשֻׁעַ. כָּל… |
| 2 | Nazir 28a:11 | Jerusalem Talmud Nazir 4:5:2 | TK 3:13:4 | **98** (22w / 82% / 14t) | …אַף בְּתִגְלַחַת הַטׇּהֳרָה יָפֵר, שֶׁהוּא יָכוֹל לוֹמַר:… | …אוֹף בְּתִגְלַחַת יָפֵר. שֶׁהוּא יָכוֹל לוֹמַר. אֵי… |
| 3 | Nazir 56b:7 | Jerusalem Talmud Nazir 7:3:3 | TK 5:1:17 | **96** (21w / 78% / 11t) | …— חַיָּיבִין עָלֶיהָ עַל בִּיאַת מִקְדָּשׁ. וְכׇל… | …מְגַלֵּחַ חַיָיבִין עָלֶיהָ עַל בִּיאַת הַמִּקְדָּשׁ. וְכָל… |
| 4 | Nazir 7a:6 | Jerusalem Talmud Nazir 1:2:7 | TK 1:3:6 | **83** (12w / 52% / 12t) | …רֹאשִׁי״, וּ״כְחוֹל הַיָּם״ — הֲרֵי זֶה נְזִיר… | …הָאָרֶץ וְכַחוֹל הַיָּם. הֲרֵי זֶה נְזִיר עוֹלָם… |
| 5 | Nazir 11a:8 | Jerusalem Talmud Nazir 2:4:1 | TK 2:2:1 | **78** (13w / 42% / 12t) | …אָמַר ״הֲרֵינִי נָזִיר עַל מְנָת שֶׁאֱהֵא שׁוֹתֶה… | משנה: הֲרֵינִי נָזִיר עַל מְנָת שֶׁאֱהֵא שׁוֹתֶה… |
| 6 | Nazir 17a:2 | Jerusalem Talmud Nazir 2:9:2 | TK 2:14:5 | **74** (12w / 34% / 12t) | …טָהוֹר שֶׁנִּטְמָא — אֵין שְׁבִיעִי שֶׁלּוֹ עוֹלֶה… | …נָזִיר שֶׁנִּיטְמָא אֵין שְׁבִיעִי שֶׁלּוֹ עוֹלֶה לוֹ… |
| 7 | Nazir 17a:6 | Jerusalem Talmud Nazir 2:9:2 | TK 2:14:5 | **74** (13w / 33% / 13t) | …טָהוֹר שֶׁנִּטְמָא — אֵין שְׁבִיעִי שֶׁלּוֹ עוֹלֶה… | …נָזִיר שֶׁנִּיטְמָא אֵין שְׁבִיעִי שֶׁלּוֹ עוֹלֶה לוֹ… |
| 8 | Nazir 29b:3 | Jerusalem Talmud Nazir 4:6:3 | TK 3:16:2 | **65** (9w / 41% / 9t) | …— עַד שֶׁיָּבִיא שְׁתֵּי שְׂעָרוֹת, דִּבְרֵי רַבִּי.… | …מֵימַר. עַד שֶׁיָּבִיא שְׁתֵּי שְׂעָרוֹת. אִית דְּבָעֵי… |
| 9 | Nazir 60a:2 | Jerusalem Talmud Nazir 8:2:2 | TK 6:1:4 | **62** (5w / 71% / 6t) | וְשׁוֹתֶה יַיִן וּמִיטַּמֵּא לְמֵתִים לְאַחַר אַרְבַּע שָׁנִים. | …יוֹם. וְשׁוֹתֶה יַיִן וּמִיטַּמֵּא לַמֵּתִים לְאַחַר ק̇כ̇… |
| 10 | Nazir 22a:5 | Jerusalem Talmud Nazir 4:3:5 | TK 3:9:1 | **59** (8w / 32% / 11t) | …בְּהֶדְיָא: הָאִשָּׁה שֶׁנָּדְרָה בְּנָזִיר, וְשָׁמְעָה חֲבֶירְתָּהּ וְאָמְרָה… | …לַחֲבֵרַיָיא. הָאִשָּׁה שֶׁנָּדְרָה בַנָּזִיר וְשָׁ‍מְעָה חֲבֵירָתָהּ וְאָמְרָה.… |
| 11 | Nazir 12b:7 | Jerusalem Talmud Nazir 2:5:2 | TK 2:6:2 | **55** (8w / 24% / 11t) | …נָזִיר״, וְשָׁמַע חֲבֵירוֹ וְאָמַר ״וַאֲנִי עָלַי לְגַלֵּחַ… | …יוֹם. וְשָׁמַע חֲבֵירוֹ וְאָמַר. וַאֲנִי. זֶה נָזִיר… |
| 12 | Nazir 61a:1 | Jerusalem Talmud Nazir 2:10:3 | TK 5:2:4 | **51** (7w / 35% / 6t) | …מַיִם, זֶה לִפְנֵי זְרִיקַת דָּמִים וְזֶה לְאַחַר… | …אִילּוּ זֶה מְגַלֵּחַ לִפְנֵי זְרִיקַת דָּמִים וְזֶה… |
| 13 | Nazir 57b:4 | Jerusalem Talmud Nazir 8:2:14 | TK 6:1:18 | **42** (6w / 21% / 7t) | …וּמוּחְלָט בְּסָפֵק — אוֹכֵל בְּקָדָשִׁים לְאַחַר שִׁשִּׁים… | …מוּחְלָט בְּסָפֵק אוֹכֵל בַּקֳּדָשִׁים לְאַחַר עֶשְׂרִים יוֹם… |
| 14 | Nazir 7a:2 | Jerusalem Talmud Nazir 1:3:4 | TK 1:4:3 | **41** (5w / 29% / 6t) | …נָזִיר אַחַת גְּדוֹלָה״, ״הֲרֵינִי נָזִיר אַחַת קְטַנָּה״,… | …שָׁעָה אַחַת. הֲרֵינִי נָזִיר אַחַת וּמֶחֱצָה. הֲרֵי… |

## 4. `Tosefta Nazir (Lieberman)` English Coverage & License
- Non-empty Hebrew halakhot: **61** · English: **0** (**0%**)
- Hebrew edition: The Tosefta according to to codex Vienna. Third Augmented Edition, JTS 2001 (CC-BY)

## 5. Sample — Top 10 Accepted Talmud → Tosefta Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Nazir 31b:10 | Tos. Nazir (Lieberman) 3:18 | TK 3:18:2 | link | **100** (18w / 90% / 16t) | -1 (32→100) | …וְהִתִּירוֹ, הָיְתָה לוֹ בְּהֵמָה מוּפְרֶשֶׁת — תֵּצֵא… | …שאם היתה לו בהמה מפורשת תצא ותרעה… |
| 2 | Jerusalem Talmud Nazir 8:1:1 | Tos. Nazir (Lieberman) 5:3 | TK 5:3:2 | prose (ובירושלמי פ"ח ה"א) | **96** (59w / 79% / 25t) | — | …וְאוֹמֵר אִם אֲנִי הוּא טָמֵא קָרְבַּן טוּמְאָה… | …ואומ' אם אני טמא, קרבן טומאה שלי… |
| 3 | Jerusalem Talmud Nazir 3:3:1 | Tos. Nazir (Lieberman) 2:12 | TK 2:12:2 | link | **96** (20w / 80% / 9t) | -1 (30→96) | …אֵינוֹ סָתַר אֶלָּא שִׁבְעָה. הֲרֵינִי נָזִיר שְׁלֹשִׁים… | …לא סתר אלא שבעה. הריני נזיר שלשים… |
| 4 | Nazir 60b:2 | Tos. Nazir (Lieberman) 6:1 | TK 6:1:37 (+4) | link | **95** (13w / 77% / 14t) | — | …— אוֹכֵל בְּקָדָשִׁים לְאַחַר שְׁמוֹנָה יָמִים, וְשׁוֹתֶה… | …בודיי, אוכל בקדשים לאחר שמנה ימים, שותה… |
| 5 | Nazir 34a:5 | Tos. Nazir (Lieberman) 3:18 | TK 3:18:7 (+1) | link (sec) | **92** (22w / 71% / 11t) | — | …נָזִיר״, ״הֲרֵינִי נָזִיר שֶׁאֵין אֶחָד מִכֶּם נָזִיר״,… | …אומ' הריני נזיר שאין אחד מכם נזיר,… |
| 6 | Nazir 28a:11 | Tos. Nazir (Lieberman) 3:13 | TK 3:13:4 | link | **88** (17w / 63% / 14t) | +1 (3→88) | בַּמֶּה דְּבָרִים אֲמוּרִים — בְּתִגְלַחַת הַטׇּהֳרָה, אֲבָל… | …וסליחה. במה דברים אמורים בתגלחת טהרה, אבל… |
| 7 | Jerusalem Talmud Nazir 5:4:1 | Tos. Nazir (Lieberman) 3:18 | TK 3:18:1 | prose (ובירושלמי פ"ה ה"ד) | **87** (68w / 59% / 36t) | — | משנה: הָיוּ מְהַלְּכִין בַּדֶּרֶךְ וְאֶחָד בָּא כְנֶגְדָּן… | …בנדר. היו מהלכין בדרך, ואחד בא כנגדן,… |
| 8 | Nazir 22a:5 | Tos. Nazir (Lieberman) 3:9 | TK 3:9:1 (+1) | link | **85** (14w / 56% / 13t) | — | …וּבָא בַּעְלָהּ שֶׁל רִאשׁוֹנָה וְהֵפֵר לָהּ —… | …בא בעלה של זו והיפר לה, היא… |
| 9 | Jerusalem Talmud Nazir 8:1:1 | Tos. Nazir (Lieberman) 5:4 | TK 5:4:11 (+1) | prose (ובירושלמי פ"ח ה"א) | **84** (64w / 55% / 30t) | — | …וְאוֹמֵר אִם טָמֵא הָיִיתִי הֲרֵי אַתָּה נָזִיר… | …אומ' אם טמא הייתי הרי אתה נזיר… |
| 10 | Nazir 22b:8 | Tos. Nazir (Lieberman) 3:4 | TK 3:4:2 | link | **84** (14w / 54% / 13t) | -1 (40→84) | …שְׁנֵיהֶם מוּתָּרִין, מִפְּנֵי שֶׁתָּלָה נִדְרוֹ בְּנִדְרָהּ. | …שניהן מותרין, מפני שתולה נדרו בנדרה. |

## 6. Sample — 10 Borderline Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Nazir 30b:3 | Tos. Nazir (Lieberman) 3:17 | TK 3:17:1 | link | **31** (4w / 10% / 8t) | -1 (9→31) | …וְהִפְרִישׁ אָבִיו מָעוֹת לִנְזִירוּתוֹ וָמֵת — הֲרֵי… | …שהניח אביו מעות סתומין לנזירותו, ומת, אבל… |
| 2 | Nazir 46b:2 | Tos. Nazir (Lieberman) 1:6 | TK 1:6:1 | link | **31** (4w / 11% / 8t) | — | …אֵינוֹ צָרִיךְ לְהַעֲבִיר תַּעַר עַל רֹאשׁוֹ, וּבֵית… | …אומ' צריך להעביר תער על כל בשרו,… |
| 3 | Jerusalem Talmud Nazir 6:1:13 | Tos. Nazir (Lieberman) 4:1 | TK 4:1:8 | link | **28** (4w / 14% / 5t) | — | …רִאשׁוֹנָה עַד שֶׁיִּשְׁתֶּה רְבִיעִית יַיִן. דַּהֲווֹן דָּרְשִׁין… | …פוטר עד שישתה רביעית יין. בין שמזגו… |
| 4 | Jerusalem Talmud Nazir 8:1:4 | Tos. Nazir (Lieberman) 2:14 | TK 2:14:6 | prose (בירושלמי פ"ח ה"א) | **28** (4w / 7% / 7t) | — | …פִּיו. וְשָׁתָה יַיִן וְנִיטְמָא לַמֵּתִים וְהִתְרוּ בוֹ… | …גילח, ושתה יין, וניטמא למתים, סופג את… |
| 5 | Jerusalem Talmud Nazir 1:3:2 | Tos. Nazir (Lieberman) 2:11 | TK 2:11:1 | link | **27** (4w / 6% / 7t) | — | הלכה: סְתָם נְזִירוּת שְׁלֹשִׁים יוֹם כול׳. בַּר… | …נזירות סתם, ושניה נזירות שלשים, מגלח את… |
| 6 | Jerusalem Talmud Nazir 5:4:1 | Tos. Nazir (Lieberman) 6:1 | TK 6:1:40 | prose (בירושלמי ספ"ה) | **27** (3w / 3% / 17t) | — | …נְזִיר חוֹבָה. וְאִם לָאו הֲרֵינִי נְזִיר נְדָבָה.… | …זו חובה, ואם לאו, הרי זו נדבה.… |
| 7 | Jerusalem Talmud Nazir 5:4:3 | Tos. Nazir (Lieberman) 3:18 | TK 3:18:8 | link | **27** (2w / 13% / 9t) | — | …אוֹמֵר מִשּׁוּם רִבִּי טַרְפוֹן. אֵין אֶחָד מֵהֶן… | …או' משום ר' טרפון אין אחד מהן,… |
| 8 | Nazir 57b:1 | Tos. Nazir (Lieberman) 5:3 | TK 5:3:3 | link (sec) | **26** (2w / 29% / 3t) | — | דְּקָתָנֵי ״וְאֵינִי יוֹדֵעַ אֵיזֶה מִכֶּם״. שְׁמַע מִינַּהּ. | …שנטמא ואיני יודע אי זה מכם, סופרין… |
| 9 | Jerusalem Talmud Nazir 6:2:3 | Tos. Nazir (Lieberman) 4:2 | TK 4:2:3 | link | **25** (3w / 8% / 7t) | — | …מִשּׁוּם עֲנָבִים לַחִים וִיבֵישִׁים וְחַרְצַנִּים וְזַגִּין. שְׁרִיָין… | …הימנו ענבים לחים, ויבשים, אכל הימנו שני… |
| 10 | Jerusalem Talmud Nazir 2:10:3 | Tos. Nazir (Lieberman) 4:11 | TK 4:11:2 | link | **25** (2w / 5% / 10t) | +1 (2→25) | …רָאוּי לְהָבִיא קָרְבָּן. רָאוּי. שַׁבָּת הִיא שֶׁגָּרְמָה.… | …צריך להביא קרבן טומאה, ר' יוסה אומ'… |

## 7. Sample — 5 Low-Scoring Rejected Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Nazir 5a:15 | Tos. Nazir (Lieberman) 2:10 | TK 2:10:3 | link | **5** (0w / 0% / 3t) | — | …נְזִירוּת שְׁלֹשִׁים יוֹם. | …ומונה שלשים ומספק, מונה שמונים (וחוזר ומונה… |
| 2 | Jerusalem Talmud Nazir 6:10:2 | Tos. Nazir (Lieberman) 1:5 | TK 1:5:4 | link | **5** (0w / 0% / 3t) | — | …זְבָחָייו לֹא עָלוּ לוֹ. רִבִּי יוֹחָנָן בָּעֵי.… | …כשמשון לא אמ' כלום שלא יצתה נזירות… |
| 3 | Nazir 10a:6 | Tos. Nazir (Lieberman) 2:1 | TK 2:1:1 | link | **3** (0w / 0% / 2t) | — | …דְּאָמְרִי בֵּית שַׁמַּאי הָוֵי נָזִיר, מִשּׁוּם דְּמִיחַלְּפָן… | בית שמיי אומ' כנויי כנויין אסורין. כיצד,… |
| 4 | Nazir 17b:4 | Tos. Nazir (Lieberman) 6:6 | TK 6:6:3 | link | **3** (0w / 0% / 2t) | — | …מַיְיתֵי, אֲבָל גַּלּוֹחֵי בָּעֵי! ״מַה טַּעַם״ קָאָמַר:… | …לנזיר, אבל לא לנדרים, ולא לשבועות. עבד… |
| 5 | Nazir 26b:4 | Tos. Nazir (Lieberman) 3:17 | TK 3:17:3 | link | **3** (0w / 0% / 2t) | — | …תְּמִימָה, אֲבָל בַּעֲלַת מוּם — הֲרֵי הִיא… | …אביו, אבל נזר לאחר מיתת אביו, אין… |
