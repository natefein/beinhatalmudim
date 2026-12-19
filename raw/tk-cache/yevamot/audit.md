# Tosefta Kifshutah Precision Audit — Yevamot (D-032)

## 1. Corpus & Extraction Summary
- **TK Book:** Tosefta Kifshutah on Yevamot (**729** non-empty DH comments)
- **Raw Sefaria `/api/links/` (same tractate):** **427** Bavli · **66** Yerushalmi
- **Prose-recovered Yerushalmi citations:** **118** total (**87** new beyond `/api/links/` on the same DH)
- **Cross-tractate catalog links (audit only):** **72** Bavli · **13** Yerushalmi
- **Non-catalog Talmud links (audit only):** **149**

## 2. D-032 Locked Acceptance Results (Post-`±1` Snapping)
- **Deduplicated Talmud → Tosefta (Lieberman) candidates:** **491** (already in baseline: **159** [Sefaria: **159**, Yefeh Einayim: **0**]; net-new: **332**)
- **Accepted Talmud → Tosefta (`score >= 28`):** **119** (**79** Bavli · **40** Yerushalmi)
  - `±1` snapped among accepted: **18** (**15** rescued from `< 28`)
- **Accepted Two-Hop Bavli ↔ Yerushalmi (High):** **13** pairs (**26** bidirectional entries; out of **124** net-new / **175** total co-cited pairs; already in baseline: **51** [Sefaria: **51**, Yefeh Einayim: **0**])

## 3. Accepted Two-Hop Bavli ↔ Yerushalmi Pairs
| # | Bavli Ref | Yerushalmi Ref | Via TK | Score (pw / ov / sh) | Bavli Hebrew | Yerushalmi Hebrew |
|---|---|---|---|---|---|---|
| 1 | Yevamot 95b:9 | Jerusalem Talmud Yevamot 10:6:1 | TK 11:7:2 | **79** (16w / 55% / 6t) | …דְּאֵינוֹ פּוֹסֵל עַל יְדֵי אֲחֵרִים — אֵינוֹ… | …שֶׁאֵינוֹ פוֹסֵל עַל יְדֵי אֲחֵרִים אֵינוֹ פוֹסֵל… |
| 2 | Yevamot 14a:15 | Jerusalem Talmud Yevamot 1:6:8 | TK 1:10:14 | **77** (15w / 41% / 12t) | …— לֹא נִמְנְעוּ בֵּית שַׁמַּאי מִלִּישָּׂא נָשִׁים… | …דֵינָר. לֹא נִמְנְעוּ בֵּית שַׁמַּי מִלִּישָּׂא נָשִׁים… |
| 3 | Yevamot 88b:3 | Jerusalem Talmud Yevamot 10:3:2 | TK 14:1:4 | **75** (17w / 35% / 10t) | דְּתַנְיָא: שְׁנַיִם אוֹמְרִים ״מֵת״ וּשְׁנַיִם אוֹמְרִים ״לָא… | …כֵן. שֻׁנַיִם אוֹמְרִים מֵת. וּשְׁנַיִם אוֹמְרִים לֹא… |
| 4 | Yevamot 68a:4 | Jerusalem Talmud Yevamot 5:6:2 | TK 11:10:2 | **74** (14w / 37% / 9t) | …לַן עָשׂוּ בִּיאַת בֶּן תֵּשַׁע שָׁנִים וְיוֹם… | …אָמַר. עָשׂוּ בִיאַת בֶּן תֵּשַׁע שָׁנִים וְיוֹם… |
| 5 | Yevamot 118b:13 | Jerusalem Talmud Yevamot 15:1:2 | TK 14:1:1 | **72** (13w / 30% / 14t) | …נֶאֱמֶנֶת, שֶׁאֵין הָאִשָּׁה נֶאֱמֶנֶת לוֹמַר ״מֵת יְבָמִי״… | …דְּתַנִּינָן שֶׁאֵין הָאִשָּׁה נֶאֱמֶנֶת לוֹמַר. מֵת יְבָמִי.… |
| 6 | Yevamot 106b:1-14 | Jerusalem Talmud Yevamot 12:6:5 | TK 12:15:2 | **58** (10w / 16% / 15t) | …״וְעָנְתָה וְאָמְרָה כָּכָה יֵעָשֶׂה לָאִישׁ אֲשֶׁר לֹא… | …אַרְעָא. וְאָמְרָה כָּכָה יֵעָשֶׂה לָאִישׁ אֲשֶׁר לֹא… |
| 7 | Yevamot 88b:3 | Jerusalem Talmud Yevamot 15:4:4 | TK 14:1:4 | **56** (9w / 19% / 12t) | …— הֲרֵי זוֹ לֹא תִּנָּשֵׂא, וְאִם נִיסֵּת… | …מֵת. הֲרֵי זוֹ לֹא תֵצֵא. מִפְּנֵי שֶׁאָמַר… |
| 8 | Yevamot 105b:1 | Jerusalem Talmud Yevamot 5:6:2 | TK 11:10:10 | **52** (5w / 50% / 6t) | …זוֹ דִּבְרֵי רַבִּי מֵאִיר, אֲבָל חֲכָמִים אוֹמְרִים:… | …אָמַר. דִּבְרֵי רִבִּי מֵאִיר. עָשׂוּ בִיאַת בֶּן… |
| 9 | Yevamot 41a:15 | Jerusalem Talmud Yevamot 3:1:3 | TK 6:4:11 | **50** (6w / 43% / 5t) | …אוֹמֵר: מֵתָה יְבִמְתּוֹ — מוּתָּר בְּאִשְׁתּוֹ, מֵתָה… | …אֶלָּא מֵתָה יְבִמְתּוֹ מוּתָּר בְּאִשְׁתּוֹ. אֲבָל מֵתָה… |
| 10 | Yevamot 51b:3 | Jerusalem Talmud Yevamot 5:1:7 | TK 7:3:12 | **50** (7w / 22% / 10t) | …אֵין מַאֲמָר אַחַר מַאֲמָר, רִאשׁוֹנָה נָמֵי תִּתְיַיבֵּם?… | …וְאֵין מַאֲמָר אַחַר מַאֲמָר בִּיבָמָה כְּרִבִּי שִׁמְעוֹן… |
| 11 | Yevamot 96b:6 | Jerusalem Talmud Yevamot 3:10:1 | TK 5:7:3 | **47** (6w / 29% / 8t) | רַבִּי שִׁמְעוֹן אוֹמֵר: מְיַיבֵּם לְאֵי זוֹ שֶׁיִּרְצֶה,… | …יְבָמִין. רִבִּי שִׁמְעוֹן אוֹמֵר מְיַיבֶּם לְאֵי זוֹ… |
| 12 | Yevamot 92a:16 | Jerusalem Talmud Yevamot 10:1:2 | TK 11:6:6 | **45** (6w / 24% / 8t) | …סֵיפָא: אָמְרוּ לָהּ מֵת בַּעְלִיךְ וְנִשֵּׂאת, וְאַחַר… | …וְהָתַנִּינָן. אָמְרוּ לָהּ. מֵת בַּעֲלֵיךְ. וְנִתְקַדְּשָׁה וְאַחַר… |
| 13 | Yevamot 19b:9 | Jerusalem Talmud Yevamot 2:2:4 | TK 2:1:8 | **43** (6w / 16% / 9t) | …מִתְיַיבֶּמֶת. רַבִּי שִׁמְעוֹן אוֹמֵר: בִּיאָתָהּ אוֹ חֲלִיצָתָהּ… | …הָדָא. רִבִּי שִׁמְעוֹן אוֹמֵר. בִּיאָתָהּ וַחֲלִיצָה שֶׁלְּאַחַת… |

## 4. `Tosefta Yevamot (Lieberman)` English Coverage & License
- Non-empty Hebrew halakhot: **114** · English: **0** (**0%**)
- Hebrew edition: The Tosefta according to to codex Vienna. Third Augmented Edition, JTS 2001 (CC-BY)

## 5. Sample — Top 10 Accepted Talmud → Tosefta Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Yevamot 111b:2 | Tos. Yevamot (Lieberman) 13:7 | TK 13:7:2 | link | **97** (15w / 83% / 9t) | — | קְטַנָּה וְחֵרֶשֶׁת. בָּא יָבָם עַל הַקְּטַנָּה, וְחָזַר… | …חרשות. קטנה וחרשת, בא יבם על הקטנה,… |
| 2 | Yevamot 96a:7 | Tos. Yevamot (Lieberman) 11:10 | TK 11:10:12 | link (sec) | **96** (17w / 77% / 10t) | — | בֶּן תֵּשַׁע שָׁנִים וְיוֹם אֶחָד — הוּא… | בן תשע שנים ויום אחד שבא על… |
| 3 | Jerusalem Talmud Yevamot 15:6:1 | Tos. Yevamot (Lieberman) 14:1 | TK 14:1:5 | link | **96** (14w / 78% / 10t) | -1 (68→96) | …אָמַר לֹא מֵת אִשָּׁה אָמְרָה מֵת וְאִשָּׁה… | …אומ' לא מת, אשה אומרת מת ואשה… |
| 4 | Jerusalem Talmud Yevamot 3:1:1 | Tos. Yevamot (Lieberman) 5:1 | TK 5:1:4 | prose (בירושלמי פ"ג ה"א) | **89** (19w / 63% / 22t) | — | …אֶת הַנְּשׂוּאִין אֶת הָאֲחָיוֹת הֲרֵי אֵלּוּ חוֹלְצוֹת… | …ומתו הנשואין את האחיות, הרי אילו חולצות… |
| 5 | Jerusalem Talmud Yevamot 2:1:1 | Tos. Yevamot (Lieberman) 2:1 | TK 2:1:12 | prose (בירושלמי פ"ב ה"א) | **88** (25w / 63% / 26t) | — | משנה: כֵּיצַד אֵשֶׁת אָחִיו שֶׁלֹּא הָיָה בְעוֹלָמוֹ.… | כיצד אשת אחיו שלא היה בעולמו, שני… |
| 6 | Jerusalem Talmud Yevamot 3:10:1 | Tos. Yevamot (Lieberman) 5:7 | TK 5:7:3 (+1) | link (sec) | **88** (24w / 62% / 24t) | — | משנה: שְׁלֹשָׁה אַחִים נְשׂוּאִין לְשָׁלֹשׁ נָשִׁים נָכְרִיּוֹת… | …פרוטה. שלשה אחים נשואין שלש נשים נכריות,… |
| 7 | Yevamot 121a:9 | Tos. Yevamot (Lieberman) 14:5 | TK 14:5:2 (+1) | link | **88** (18w / 62% / 13t) | — | …רַבָּנַן: נָפַל לַמַּיִם, בֵּין שֶׁיֵּשׁ לָהֶם סוֹף,… | נפל למים, בין שיש להן סוף בין… |
| 8 | Yevamot 92a:12 | Tos. Yevamot (Lieberman) 11:6 | TK 11:6:3 | link | **88** (18w / 62% / 19t) | — | מַתְנִי׳ הָאִשָּׁה שֶׁהָלַךְ בַּעְלָהּ וּבְנָהּ לִמְדִינַת הַיָּם,… | האשה שהלך בעלה ובנה למדינת הים, באו… |
| 9 | Yevamot 67a:14 | Tos. Yevamot (Lieberman) 9:1 | TK 9:1:17 | link | **85** (14w / 56% / 16t) | — | …אוֹמֵר: זְכָרִים יֹאכְלוּ כּוּלָּן, נְקֵבוֹת לֹא יֹאכֵלוּ,… | …כולם, זכרים, יאכלו, נקבות, לא יאכלו, שמא… |
| 10 | Yevamot 51a:8 | Tos. Yevamot (Lieberman) 7:3 | TK 7:3:8 | link | **85** (13w / 56% / 16t) | — | …רַבָּנַן: כֵּיצַד אָמַר רַבָּן גַּמְלִיאֵל אֵין גֵּט… | …גט. כיצד היה רבן גמליאל אומ' אין… |

## 6. Sample — 10 Borderline Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Jerusalem Talmud Yevamot 1:2:7 | Tos. Yevamot (Lieberman) 13:6 | TK 13:6:1 | prose (בירושלמי פ"א ה"ב) | **24** (3w / 6% / 7t) | — | …כֵן תַּמְתִּין עַד שֶׁתַּגְדִיל וּתְמֵאֵן בְּבַעֲלָהּ וְתַתִּיר… | …לאו, תמתין עד שתגדיל ותחלוץ, ותצא הלזו… |
| 2 | Yevamot 117b:8 | Tos. Yevamot (Lieberman) 14:1 | TK 14:1:5 (+1) | link | **24** (2w / 11% / 8t) | — | …רַבִּי נְחֶמְיָה אוֹמֵר: כׇּל מָקוֹם שֶׁהֶאֱמִינָה תּוֹרָה… | …ר' נחמיה אומ' כל מקום שהכשירו חכמים… |
| 3 | Jerusalem Talmud Yevamot 14:1:1 | Tos. Yevamot (Lieberman) 13:7 | TK 13:7:15 | link | **24** (2w / 5% / 11t) | -1 (11→24) | …אִם רָצָה יוֹצִיא וְאִם רָצָה יְקַיֵים. נִשְׁטַתְּתָה… | …ואם רצה להוציא יוציא, אם רצה לקיים… |
| 4 | Yevamot 97b:18 | Tos. Yevamot (Lieberman) 2:6 | TK 2:6:3 | link | **23** (4w / 9% / 3t) | — | …חוֹלְצִין וְלֹא מְיַיבְּמִין, וְאֵין חַיָּיבִין מִשּׁוּם אֵשֶׁת… | …חולצין ולא מיבמין. מוסף עליהן סריס חמה,… |
| 5 | Yevamot 100a:9 | Tos. Yevamot (Lieberman) 12:6 | TK 12:6:5 | link | **23** (3w / 11% / 5t) | — | …וּמְשַׁחְרְרִין זֶה אֶת זֶה. | …ושחררו זה את זה, אינן אוכלין במורם… |
| 6 | Yevamot 109a:2 | Tos. Yevamot (Lieberman) 13:5 | TK 13:5:5 | link | **23** (3w / 14% / 4t) | — | …— הוֹאִיל וְעָמְדָה עָלָיו שָׁעָה אַחַת בְּאִיסּוּרָא.… | …מתיבמת, הואיל ונאסר' עליו שעה אחת, מפני… |
| 7 | Yevamot 89b:7 | Tos. Yevamot (Lieberman) 13:3 | TK 13:3:4 | link | **23** (3w / 7% / 6t) | — | …מִשֶּׁתִּבָּעֵל. וְיוֹרְשָׁהּ, וּמִיטַּמֵּא לָהּ, וְאוֹכֶלֶת בְּגִינוֹ תְּרוּמָה. | …נדריה, ויורשה, ומיטמא לה, והרי היא כאשתו… |
| 8 | Jerusalem Talmud Yevamot 10:7:6 | Tos. Yevamot (Lieberman) 14:3 | TK 14:3:4 | prose (וירושלמי פ"י ה"ז) | **23** (3w / 3% / 7t) | — | …אִשָּׁה וּמֵת הֲרֵי זוֹ פְטוּרָה. אָמַר רִבִּי… | …במדינה ומת, הרי זו אין נאמנת. האשה… |
| 9 | Yevamot 22b:2 | Tos. Yevamot (Lieberman) 2:4 | TK 2:4:4 | link (sec) | **23** (2w / 22% / 3t) | — | …הוּא לְכׇל דָּבָר. לְמַאי הִלְכְתָא? לְיוֹרְשׁוֹ וְלִיטָּמֵא… | …כאשתו לכל דבר. אין להן כתובה, לא… |
| 10 | Yevamot 42a:19 | Tos. Yevamot (Lieberman) 12:7 | TK 12:7:2 | link | **23** (2w / 25% / 2t) | — | …מָלוּ שְׁלֹשָׁה חֳדָשִׁים — לִבְדְּקַהּ! | …בעלה שלשה חדשים, וניסית וילדה, ואין ידוע,… |

## 7. Sample — 5 Low-Scoring Rejected Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Yevamot 27b:7 | Tos. Yevamot (Lieberman) 1:3 | TK 1:3:1 | link | **3** (0w / 0% / 2t) | — | …אִיסּוּר אֲחוֹת אִשָּׁה דְּאוֹרָיְיתָא, אֲבָל הָכָא —… | …או אחת מכל העריות האילו נשואות לאחיו… |
| 2 | Yevamot 33b:12 | Tos. Yevamot (Lieberman) 6:6 | TK 6:6:3 | link | **3** (0w / 0% / 2t) | — | …רְאוּיוֹת לֵילֵד — מַחֲזִירִין אוֹתָן מִיָּד. וְאִי… | …ראויה לילד, צריכות להמתין שלשה חדשים, דברי… |
| 3 | Yevamot 41b:2 | Tos. Yevamot (Lieberman) 6:3 | TK 6:3:2 (+1) | link | **3** (0w / 0% / 2t) | — | …בִּשְׁלָמָא לֹא תִּתְיַיבֵּם: שֶׁמָּא יִהְיֶה הַוָּלָד בֶּן… | …זו לא תנשא צרתה עד שיודע שהוא… |
| 4 | Yevamot 61b:6 | Tos. Yevamot (Lieberman) 12:12 | TK 12:12:1 | link | **3** (0w / 0% / 2t) | — | …סָרִיס, קְטַנָּה — שֶׁמָּא תִּמָּצֵא אַיְלוֹנִית, וְנִמְצְאוּ… | קטנה שחלצה תחלוץ משתגדיל. אם לא חלצה,… |
| 5 | Yevamot 75b:12 | Tos. Yevamot (Lieberman) 10:4 | TK 10:4:1 | link | **3** (0w / 0% / 2t) | — | וְאִם נִשְׁתַּיֵּיר מֵעֲטָרָה כּוּ׳. יָתֵיב רָבִינָא וְקָמִיבַּעְיָא… | …אם נשתייר מן עטרה אפי' כחוט השערה… |
