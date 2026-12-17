# Tosefta Kifshutah Precision Audit — Pesachim (D-032)

## 1. Corpus & Extraction Summary
- **TK Book:** Tosefta Kifshutah on Pesachim (**633** non-empty DH comments)
- **Raw Sefaria `/api/links/` (same tractate):** **386** Bavli · **79** Yerushalmi
- **Prose-recovered Yerushalmi citations:** **152** total (**92** new beyond `/api/links/` on the same DH)
- **Cross-tractate catalog links (audit only):** **56** Bavli · **16** Yerushalmi
- **Non-catalog Talmud links (audit only):** **209**

## 2. D-032 Locked Acceptance Results (Post-`±1` Snapping)
- **Deduplicated Talmud → Tosefta (Lieberman) candidates:** **489** (already in baseline: **151**; net-new: **338**)
- **Accepted Talmud → Tosefta (`score >= 28`):** **100** (**75** Bavli · **25** Yerushalmi)
  - `±1` snapped among accepted: **20** (**17** rescued from `< 28`)
- **Accepted Two-Hop Bavli ↔ Yerushalmi (High):** **19** pairs (**38** bidirectional entries; out of **153** net-new / **204** total co-cited pairs)

## 3. Accepted Two-Hop Bavli ↔ Yerushalmi Pairs
| # | Bavli Ref | Yerushalmi Ref | Via TK | Score (pw / ov / sh) | Bavli Hebrew | Yerushalmi Hebrew |
|---|---|---|---|---|---|---|
| 1 | Pesachim 55b:3 | Jerusalem Talmud Pesachim 4:7:2 | TK 3:18:7 | **81** (19w / 48% / 19t) | …מוֹעֵד. רַבִּי יוֹסֵי בְּרַבִּי יְהוּדָה אוֹמֵר: אַף… | …בְּמוֹעֵד. רִבִּי יוֹסֵה בֵּירִבִּי יְהוּדָה אוֹמֵר אַף… |
| 2 | Pesachim 93a:7 | Jerusalem Talmud Pesachim 9:3:3 | TK 8:7:4 | **77** (14w / 48% / 7t) | …הָרִאשׁוֹן אֵינוֹ חַיָּיב כָּרֵת אֶלָּא אִם כֵּן… | …הַשֵּׁינִי. אֵינוֹ עָנוּשׁ כָּרֵת אֶלָּא אִם כֵּן… |
| 3 | Pesachim 58b:11 | Jerusalem Talmud Pesachim 5:1:9 | TK 4:2:3 | **76** (10w / 53% / 12t) | …רַבָּנַן: מִנַּיִן שֶׁלֹּא יְהֵא דָּבָר קוֹדֶם לְתָמִיד… | …פְסָחִים. מְנַיִין שֶׁלֹּא יְהֵא דָבָר קוֹדֵם לְתָמִיד… |
| 4 | Pesachim 20b:6 | Jerusalem Talmud Pesachim 3:6:1 | TK 3:10:1 | **73** (10w / 46% / 11t) | דְּתַנְיָא: אַרְבָּעָה עָשָׂר שֶׁחָל לִהְיוֹת בְּשַׁבָּת, מְבַעֲרִין… | משנה: אַרְבָּעָה עָשָׂר שֶׁחָל לִהְיוֹת בַּשַּׁבָּת מְבַעֲרִין… |
| 5 | Pesachim 32a:6 | Jerusalem Talmud Pesachim 2:3:1 | TK 1:10:1 | **69** (8w / 57% / 8t) | תְּנַן: הָאוֹכֵל תְּרוּמַת חָמֵץ בַּפֶּסַח, בְּשׁוֹגֵג מְשַׁלֵּם… | משנה: הָאוֹכֵל תְּרוּמַת חָמֵץ בַּפֶּסַח בְּשׁוֹגֵג מְשַׁלֵם… |
| 6 | Pesachim 55a:7 | Jerusalem Talmud Pesachim 4:1:1 | TK 3:18:1 | **67** (11w / 26% / 11t) | …עוֹשִׂין מְלָאכָה בְּעַרְבֵי פְסָחִים עַד חֲצוֹת, וּבַגָּלִיל… | …לַעֲשׂוֹת מְלָאכָה בְּעַרְבֵי פְסָחִים עַד חֲצוֹת עוֹשִׂין.… |
| 7 | Pesachim 63b:13 | Jerusalem Talmud Pesachim 5:4:1 | TK 4:3:3 | **60** (10w / 22% / 9t) | …פָּפָּא: הַשּׁוֹחֵט אֶת הַפֶּסַח עַל הֶחָמֵץ —… | משנה: הַשּׁוֹחֵט אֶת הַפֶּסַח עַל הֶחָמֵץ עוֹבֵר… |
| 8 | Pesachim 85b:1 | Jerusalem Talmud Pesachim 7:13:3 | TK 6:11:5 | **60** (8w / 35% / 11t) | …דְּתַנְיָא: ״לֹא תוֹצִיא מִן הַבַּיִת מִן הַבָּשָׂר… | …מִשּׁוּם לֹא תוֹצִיא מִן הַבַּיִת וּמִשּׁוּם לֹא… |
| 9 | Pesachim 31a:8 | Jerusalem Talmud Pesachim 2:2:1 | TK 2:9:1 | **56** (8w / 38% / 6t) | …גּוֹי שֶׁהִלְוָה אֶת יִשְׂרָאֵל עַל חֲמֵצוֹ —… | …נָכְרִי שֶׁהִלְוָה אֶת יִשְׂרָאֵל עַל חֲמֵיצוֹ לְאַחַר… |
| 10 | Pesachim 88b:7 | Jerusalem Talmud Pesachim 8:1:8 | TK 7:3:1 | **56** (6w / 46% / 8t) | שָׁחַט גְּדִי וְטָלֶה — יֹאכַל מִן הָרִאשׁוֹן.… | …כֵן. שָׁחַט גְּדִי וְטָלֶה יֹאכַל מִן הָרִאשׁוֹן. |
| 11 | Pesachim 84a:7 | Jerusalem Talmud Pesachim 7:11:1 | TK 6:8:1 | **53** (7w / 35% / 7t) | …דְּרָבָא: כׇּל הַנֶּאֱכָל בְּשׁוֹר הַגָּדוֹל בְּשִׁלְקָא —… | משנה: כָּל הַנֶּאֱכָל בְּשׁוֹר הַגָּדוֹל יֵאָכֵל בִּגְדִי… |
| 12 | Pesachim 67a:6 | Jerusalem Talmud Pesachim 9:1:3 | TK 8:4:3 | **51** (7w / 27% / 9t) | …נִדְחֶה לְפֶסַח שֵׁנִי, וְאֵין צִיבּוּר נִדְחֶה לְפֶסַח… | …נִדָּחִין לְפֶסַח שֵׁינִי. וְאֵין צִיבּוּר טָמֵא נֶפֶשׁ… |
| 13 | Pesachim 92a:7 | Jerusalem Talmud Pesachim 8:8:3-9 | TK 7:14:1 | **50** (6w / 29% / 10t) | …הַכֹּל טוֹבֵל וְאוֹכֵל אֶת פִּסְחוֹ לָעֶרֶב, וְלָא… | …אונֵן טוֹבֵל וְאוֹכֵל פִּסְחוֹ לָעָרֶב. וַהֲרֵי אֲנִינוּת… |
| 14 | Pesachim 49a:1 | Jerusalem Talmud Pesachim 1:8:2-8 | TK 3:10:2 | **41** (5w / 23% / 8t) | …הַשַּׁבָּת, דִּבְרֵי רַבִּי מֵאִיר. וַחֲכָמִים אוֹמְרִים: בִּזְמַנּוֹ.… | …זוֹב [דִּבְרֵי רִבִּי מֵאִיר. וַחֲכָמִים אוֹמְרִים אֵין… |
| 15 | Pesachim 79b:9 | Jerusalem Talmud Pesachim 7:6:2 | TK 6:2:1 | **41** (5w / 26% / 7t) | …מֶחֱצָה טְהוֹרִין וּמֶחֱצָה טְמֵאִין, טְהוֹרִין עוֹשִׂין אֶת… | …חֶצְיָים טְהוֹרִין וְחֶצְיָין טְמֵאִין. הַטְּהוֹרִין עוֹשִׂין אֶת… |
| 16 | Pesachim 31b:4 | Jerusalem Talmud Pesachim 2:2:1 | TK 2:9:1 | **40** (6w / 21% / 6t) | …גּוֹי שֶׁהִלְוָה יִשְׂרָאֵל עַל חֲמֵצוֹ — אַחַר… | …נָכְרִי שֶׁהִלְוָה אֶת יִשְׂרָאֵל עַל חֲמֵיצוֹ לְאַחַר… |
| 17 | Pesachim 65a:8 | Jerusalem Talmud Pesachim 5:8:1 | TK 4:12:6 | **40** (5w / 28% / 6t) | …תַּנְיָא רַבִּי יְהוּדָה אוֹמֵר: כּוֹס הָיָה מְמַלֵּא… | …חֲכָמִים. רִבִּי יְהוּדָה אוֹמֵר כּוֹס הָיָה מְמַלֵּא… |
| 18 | Pesachim 79b:20 | Jerusalem Talmud Pesachim 7:6:4 | TK 6:2:2 | **39** (3w / 43% / 5t) | …אוֹמֵר: אֵין הַיָּחִיד מַכְרִיעַ אֶת הַצִּיבּוּר לְטוּמְאָה,… | …דְּאָמַר. אֵין הַיָּחִיד מַכְרִיעַ עַל הַטּומָאָה. מְשַׁלְּחִין… |
| 19 | Pesachim 79a:5 | Jerusalem Talmud Pesachim 7:5:1 | TK 6:3:1 | **36** (6w / 23% / 2t) | …— זוֹרֵק אֶת הַדָּם. כַּחֲצִי זַיִת בָּשָׂר… | …אֵינוֹ זוֹרֵק אֶת הַדָּם. נִיטְמָא הַחֵלֶב וְהַבָּשָׂר… |

## 4. `Tosefta Pesachim (Lieberman)` English Coverage & License
- Non-empty Hebrew halakhot: **167** · English: **0** (**0%**)
- Hebrew edition: The Tosefta according to to codex Vienna. Third Augmented Edition, JTS 2001 (CC-BY)

## 5. Sample — Top 10 Accepted Talmud → Tosefta Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Jerusalem Talmud Pesachim 9:10:1 | Tos. Pesachim (Lieberman) 9:1 | TK 9:1:9 | prose (בירושלמי ספ"ט) | **100** (49w / 88% / 23t) | — | משנה: שְׁנַיִם שֶׁנִּתְעָרְבוּ פִסְחֵיהֶן זֶה מוֹשֵׁךְ לוֹ… | …שנתערבו. שנים שנתערבו פסחיהן, זה מושך לו… |
| 2 | Jerusalem Talmud Pesachim 7:6:6 | Tos. Pesachim (Lieberman) 7:15 | TK 7:15:1 | link | **97** (19w / 79% / 15t) | — | בְּנֵי חֲבוּרָה שֶׁנִּיטְמָא אֶחָד מֵהֶן. וְאֵין יָדוּעַ… | בני חבורה שנטמא אחד מהן, ואין ידוע… |
| 3 | Jerusalem Talmud Pesachim 10:1:1 | Tos. Pesachim (Lieberman) 10:1 | TK 10:1:2 | link | **96** (21w / 78% / 16t) | -1 (43→96) | משנה: עֶרֶב פְּסָחִים סָמוּךְ לַמִּנְחָה לֹא יֹאכַל… | ערב פסחים סמוך למנחה לא יאכל אדם… |
| 4 | Pesachim 61b:4 | Tos. Pesachim (Lieberman) 4:2 | TK 4:2:19 (+1) | link | **95** (15w / 75% / 13t) | — | נִרְאֶה לְמִי דּוֹמֶה: דָּנִין דָּבָר שֶׁאֵינוֹ נוֹהֵג… | …ככולה, נראה למי דומה, דנין דבר שנוהג… |
| 5 | Jerusalem Talmud Pesachim 5:8:1 | Tos. Pesachim (Lieberman) 4:12 | TK 4:12:6 | prose (ובירושלמי פ"ה ה"ח) | **93** (21w / 72% / 22t) | — | …רִבִּי יְהוּדָה אוֹמֵר כּוֹס הָיָה מְמַלֵּא מִדַּם… | …ר' יהודה או' כוס היה ממלא מדם… |
| 6 | Pesachim 79a:6 | Tos. Pesachim (Lieberman) 6:3 | TK 6:3:3 | link | **87** (13w / 59% / 13t) | -1 (0→87) | …אֲפִילּוּ כַּחֲצִי זַיִת בָּשָׂר וְכַחֲצִי זַיִת חֵלֶב… | …אלא כחצי זית בשר וכחצי זית חלב,… |
| 7 | Pesachim 7b:19 | Tos. Pesachim (Lieberman) 1:1 | TK 1:1:2 | link | **83** (10w / 71% / 8t) | — | …רַבָּנַן: אֵין בּוֹדְקִין לֹא לְאוֹר הַחַמָּה, וְלֹא… | …הנר. אין בודקין לאור החמה, ולא לאור… |
| 8 | Pesachim 20b:6 | Tos. Pesachim (Lieberman) 3:9 | TK 3:9:1 | link | **82** (10w / 67% / 9t) | — | דְּתַנְיָא: אַרְבָּעָה עָשָׂר שֶׁחָל לִהְיוֹת בְּשַׁבָּת, מְבַעֲרִין… | ארבעה עשר שחל להיות בשבת מבערין את… |
| 9 | Pesachim 80a:1 | Tos. Pesachim (Lieberman) 6:2 | TK 6:2:4 | link | **82** (7w / 100% / 5t) | -1 (16→82) | ״לֹא תוּכַל לִזְבֹּחַ אֶת הַפָּסַח בְּאַחַד שְׁעָרֶיךָ״. | …שנ' לא תוכל לזבוח את הפסח באחד… |
| 10 | Pesachim 95b:12 | Tos. Pesachim (Lieberman) 8:9 | TK 8:9:5 | link (sec) | **79** (13w / 45% / 16t) | — | …לוֹמַר: ״כׇּל טָהוֹר יֹאכַל בָּשָׂר. וְהַנֶּפֶשׁ אֲשֶׁר… | …שנ' כל טהור יאכל בשר, והנפש אשר… |

## 6. Sample — 10 Borderline Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Pesachim 31b:4 | Tos. Pesachim (Lieberman) 2:9 | TK 2:9:1 | link | **26** (3w / 13% / 6t) | — | …גּוֹי שֶׁהִלְוָה יִשְׂרָאֵל עַל חֲמֵצוֹ — אַחַר… | נכרי שהלוה את ישראל על חמיצו, אמ'… |
| 2 | Pesachim 28a:10 | Tos. Pesachim (Lieberman) 1:8 | TK 1:8:1 | link | **25** (3w / 17% / 4t) | -1 (6→25) | …גּוֹי שֶׁעָבַר עָלָיו הַפֶּסַח — מוּתָּר בַּהֲנָאָה,… | …וחמץ שעבר עליו הפסח, הרי זה בלא… |
| 3 | Pesachim 20b:6 | Tos. Pesachim (Lieberman) 3:10 | TK 3:10:1 | link | **25** (2w / 11% / 8t) | — | …הַכֹּל מִלִּפְנֵי הַשַּׁבָּת, וְשׂוֹרְפִין תְּרוּמוֹת טְמֵאוֹת תְּלוּיוֹת… | …אותן מלפני השבת דברי ר' מאיר, וחכמים… |
| 4 | Pesachim 71a:9 | Tos. Pesachim (Lieberman) 5:3 | TK 5:3:6 | link | **24** (3w / 9% / 6t) | — | …יוֹצֵא מִשּׁוּם שִׂמְחָה — לָא בָּעֵינַן זְבִיחָה… | …חובתו משם שמחה, ואין יוצא בה ידי… |
| 5 | Jerusalem Talmud Pesachim 2:4:8 | Tos. Pesachim (Lieberman) 2:18 | TK 2:18:2 | prose (ירושלמי פ"ב ה"ד) | **24** (2w / 8% / 9t) | — | …עִיסַּת מַעֲשֵׂר שֵׂינִי בִירוּשָׁלִַם. הוֹאִיל וְאֵינָהּ רָאוּיָה… | …לבכורים? מעשר שני יש לו היתר אכילה… |
| 6 | Pesachim 16b:5 | Tos. Pesachim (Lieberman) 6:5 | TK 6:5:2 | link | **23** (3w / 12% / 4t) | — | …מָה הַצִּיץ מְרַצֶּה — עַל הַדָּם וְעַל… | …והיחיד הציץ מרצה על טומאת אדם ועל… |
| 7 | Pesachim 39a:8 | Tos. Pesachim (Lieberman) 2:21 | TK 2:21:6 | link | **23** (3w / 11% / 5t) | — | …רַבִּי יוֹחָנָן בֶּן בְּרוֹקָה אוֹמֵר: כֹּל שֶׁפָּנָיו… | …ר' יוחנן בן ברוקה או' כל שיש… |
| 8 | Pesachim 45b:12 | Tos. Pesachim (Lieberman) 3:1 | TK 3:1:2 | link | **23** (3w / 14% / 4t) | — | …חַיָּיב לְבַעֵר. וְאִם לָאו — אֵינוֹ חַיָּיב… | …צריך לבער, ואם לאו, אין צריך לבער. |
| 9 | Pesachim 33a:8 | Tos. Pesachim (Lieberman) 1:10 | TK 1:10:5 | link | **23** (2w / 13% / 6t) | — | …בַּמֶּה דְּבָרִים אֲמוּרִים — בְּמַפְרִישׁ תְּרוּמָה וְהֶחְמִיצָה,… | …במי דברים אמורים בתרומה שהפרישה חמץ קודם… |
| 10 | Pesachim 35a:10 | Tos. Pesachim (Lieberman) 2:17 | TK 2:17:1 | link | **23** (2w / 17% / 5t) | -1 (3→23) | …רַבִּי יוֹחָנָן בֶּן נוּרִי: אוֹרֶז מִין דָּגָן… | ר' יוחנן בן נורי אומ' אף הקרמית… |

## 7. Sample — 5 Low-Scoring Rejected Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Pesachim 80a:7 | Tos. Pesachim (Lieberman) 7:13 | TK 7:13:1 | link (sec) | **3** (0w / 0% / 2t) | — | …כְּרַבִּי יְהוּדָה, דְּאָמַר: אֵין קׇרְבַּן צִיבּוּר חָלוּק… | …ר' יהודה אומ' שומרת יום כנגד יום… |
| 2 | Pesachim 84b:5 | Tos. Pesachim (Lieberman) 6:10 | TK 6:10:2 | link | **3** (0w / 0% / 2t) | — | …עַל מוֹחַ שֶׁבָּרֹאשׁ מַאי טַעְמָא — הוֹאִיל… | …כזית מוח מן המוח שבעצמות, שבראש, ושבקולית,… |
| 3 | Pesachim 85a:2 | Tos. Pesachim (Lieberman) 6:10 | TK 6:10:1 | link | **3** (0w / 0% / 2t) | — | …בּוֹ מוֹחַ, וְאֶחָד עֶצֶם שֶׁאֵין בּוֹ מוֹחַ.… | …כזית מוח מן המוח שבעצמות, שבראש, ושבקולית,… |
| 4 | Pesachim 89a:5 | Tos. Pesachim (Lieberman) 9:7 | TK 9:7:1 | link | **3** (0w / 0% / 2t) | — | …בַּאֲכִילַת שְׁלָמִים, דְּאִילּוּ פֶּסַח לְיוֹם וְלַיְלָה, וְאִילּוּ… | …שבהן שלמים. קרב פסחו, יביא בדמיו פסח… |
| 5 | Pesachim 89a:7 | Tos. Pesachim (Lieberman) 4:6 | TK 4:6:3 | link | **3** (0w / 0% / 2t) | — | …נִיהְוֵי פֶּסַח, אִי דִּידִי תָּם הוּא —… | …כח פסח ואתה נותן כח לשלמים. חזר… |
