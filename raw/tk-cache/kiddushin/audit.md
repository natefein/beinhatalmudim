# Tosefta Kifshutah Precision Audit — Kiddushin (D-032)

## 1. Corpus & Extraction Summary
- **TK Book:** Tosefta Kifshutah on Kiddushin (**223** non-empty DH comments)
- **Raw Sefaria `/api/links/` (same tractate):** **117** Bavli · **11** Yerushalmi
- **Prose-recovered Yerushalmi citations:** **47** total (**40** new beyond `/api/links/` on the same DH)
- **Cross-tractate catalog links (audit only):** **59** Bavli · **13** Yerushalmi
- **Non-catalog Talmud links (audit only):** **51**

## 2. D-032 Locked Acceptance Results (Post-`±1` Snapping)
- **Deduplicated Talmud → Tosefta (Lieberman) candidates:** **156** (already in baseline: **46** [Sefaria: **46**, Yefeh Einayim: **0**]; net-new: **110**)
- **Accepted Talmud → Tosefta (`score >= 28`):** **40** (**24** Bavli · **16** Yerushalmi)
  - `±1` snapped among accepted: **10** (**9** rescued from `< 28`)
- **Accepted Two-Hop Bavli ↔ Yerushalmi (High):** **4** pairs (**8** bidirectional entries; out of **41** net-new / **59** total co-cited pairs; already in baseline: **18** [Sefaria: **18**, Yefeh Einayim: **0**])

## 3. Accepted Two-Hop Bavli ↔ Yerushalmi Pairs
| # | Bavli Ref | Yerushalmi Ref | Via TK | Score (pw / ov / sh) | Bavli Hebrew | Yerushalmi Hebrew |
|---|---|---|---|---|---|---|
| 1 | Kiddushin 46a:10 | Jerusalem Talmud Kiddushin 2:1:10 | TK 3:1:3 | **80** (10w / 71% / 6t) | …וּמַאי ״עַד שֶׁיְּהֵא בְּאַחַת מֵהֶן שָׁוֶה פְּרוּטָה״… | …מְקוּדֶּשֶׁת עַד שֶׁיְּהֵא בְאַחַת מֵהֶן שָׁוֶה פְרוּטָה.… |
| 2 | Kiddushin 19a:11 | Jerusalem Talmud Kiddushin 2:1:10 | TK 3:1:3 | **53** (7w / 29% / 9t) | …עִמּוֹ שָׁוֶה פְּרוּטָה – מְקוּדֶּשֶׁת, וְאִם לָאו… | …שָׁם שָׁוֶה פְרוּטָה מְקוּדֶּשֶׁת וְאִם לָאו אֵינָהּ… |
| 3 | Kiddushin 19a:11 | Jerusalem Talmud Kiddushin 3:6:2 | TK 3:1:3 | **48** (7w / 29% / 6t) | …– מְקוּדֶּשֶׁת, וְאִם לָאו – אֵינָהּ מְקוּדֶּשֶׁת.… | …פְרוּטָה מְקוּדֶּשֶׁת וְאִם לָאו אֵינָהּ מְקוּדֶּשֶׁת. בַּמֶּה… |
| 4 | Kiddushin 46a:7 | Jerusalem Talmud Kiddushin 2:1:1 | TK 2:3:1 | **47** (6w / 24% / 9t) | …וּבָזוֹ וּבָזוֹ״ אִם יֵשׁ בְּכוּלָּן שָׁוֶה פְּרוּטָה… | …בָּזוֹ וּבָזוֹ אִם יֵשׁ בְּכוּלָּן שָׁוֶה פְרוּטָה… |

## 4. `Tosefta Kiddushin (Lieberman)` English Coverage & License
- Non-empty Hebrew halakhot: **73** · English: **0** (**0%**)
- Hebrew edition: The Tosefta according to to codex Vienna. Third Augmented Edition, JTS 2001 (CC-BY)

## 5. Sample — Top 10 Accepted Talmud → Tosefta Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Jerusalem Talmud Kiddushin 3:5:1 | Tos. Kiddushin (Lieberman) 4:9 | TK 4:9:2 | prose (בירושלמי פ"ג ה"ה) | **100** (25w / 86% / 17t) | — | משנה: הָאוֹמֵר לָאִשָּׁה הֲרֵי אַתְּ מְקוּדֶּשֶׁת לִי… | האומר לאשה הרי את מקודשת לאחר שאתגייר,… |
| 2 | Jerusalem Talmud Kiddushin 3:10:1 | Tos. Kiddushin (Lieberman) 4:13 | TK 4:13:1 | link | **94** (14w / 74% / 13t) | -1 (0→94) | …קִידַּשְׁתָּ אֶלָּא בִתִּי הוּא אָסוּר בִּקְרוֹבוֹת הַגְּדוֹלָה… | …נתקדשה אלא בתי, אסור בקרובות גדולה, וגדולה… |
| 3 | Jerusalem Talmud Kiddushin 4:3:1 | Tos. Kiddushin (Lieberman) 5:1 | TK 5:1:2 | prose (הירושלמי פ"ד ה"ג) | **91** (19w / 68% / 16t) | — | …אוֹמֵר וַודָּאָן בְּוַדָּאָן מוּתָּר וַודָּאָן בִּסְפֵיקָן וּסְפֵיקָן… | …בקהל, ודאן בודאן מותר, ודאן בספיקן, ספיקן… |
| 4 | Kiddushin 63a:7 | Tos. Kiddushin (Lieberman) 3:2 | TK 3:2:4 | link | **90** (17w / 65% / 15t) | -1 (37→90) | …הָאוֹמֵר לָאִשָּׁה ״הֲרֵי אַתְּ מְקוּדֶּשֶׁת לִי עַל… | האומ' לאשה הרי את מקודשת לי על… |
| 5 | Jerusalem Talmud Kiddushin 1:3:1 | Tos. Kiddushin (Lieberman) 1:6 | TK 1:6:1 (+2) | prose (בירושלמי פ"א ה"ג) | **88** (23w / 62% / 12t) | — | …אַף בְּכֶסֶף עַל יְדֵי עַצְמוֹ וּבִשְׁטָר עַל… | …או' בכסף על ידי עצמו, ובשטר על… |
| 6 | Jerusalem Talmud Kiddushin 2:1:18 | Tos. Kiddushin (Lieberman) 4:5 | TK 4:5:1 | prose (ובירושלמי פ"ב ה"א) | **83** (17w / 52% / 16t) | — | …רוֹצִין אֵינָהּ מְקוּדֶּשֶׁת. כֵּיצַד יַעֲשֶׂה. יִטְּלֵינוּ מִמֶּנָּה… | …בידך, אינה מקודשת. כיצד יעשה, יטלנו הימנה… |
| 7 | Jerusalem Talmud Kiddushin 2:1:1 | Tos. Kiddushin (Lieberman) 2:3 | TK 2:3:1 | prose (בירושלמי פ"ב ה"א) | **75** (20w / 35% / 16t) | — | …מֵהֶן שָׁוֶה פְרוּטָה מְקוּדֶּשֶׁת וְאִם לָאו אֵינָהּ… | …שבתוכו שוה פרוטה, מקודשת, ואם לאו, אינה… |
| 8 | Jerusalem Talmud Kiddushin 2:1:12 | Tos. Kiddushin (Lieberman) 2:8 | TK 2:8:1 (+1) | prose (ובירושלמי פ"ב ה"א) | **75** (16w / 36% / 10t) | — | הִתְקַדְּשִׁי לִי בְסֶלַע זוֹ. וְאָמְרָה. הַשְׁלִיכָהּ לַיָּם… | התקדשי לי בסלע זו, משנטלתו מידו הטילתו… |
| 9 | Jerusalem Talmud Kiddushin 3:6:2 | Tos. Kiddushin (Lieberman) 3:2 | TK 3:2:4 | link | **70** (21w / 26% / 18t) | — | …לַשִּׁלְטוֹן בְּשָׁוֶה פְרוּטָה מְקוּדֶּשֶׁת וְאִם לָאו אֵינָהּ… | …עמה בשוה פרוטה מקודשת, ואם לאו, אינה… |
| 10 | Kiddushin 40b:3 | Tos. Kiddushin (Lieberman) 1:15 | TK 1:15:1 | link | **68** (9w / 45% / 9t) | — | …שֶׁנֶּאֱמַר: ״צִדְקַת הַצַּדִּיק לֹא תַצִּילֶנּוּ בְּיוֹם פִּשְׁעוֹ״.… | …שנ' צדקת הצדיק לא תצילנו ביום רשעו. |

## 6. Sample — 10 Borderline Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Kiddushin 30b:12 | Tos. Kiddushin (Lieberman) 1:11 | TK 1:11:8 | link | **33** (3w / 33% / 4t) | +1 (6→33) | וְיֵשׁ אוֹמְרִים אַף לַהֲשִׁיטוֹ בַּנָּהָר. מַאי טַעְמָא?… | …אשה. ויש אומ' אף להשיטו בנהר. ר'… |
| 2 | Kiddushin 46a:10 | Tos. Kiddushin (Lieberman) 3:1 | TK 3:1:3 | link | **31** (4w / 29% / 2t) | -1 (15→31) | …מֵהֶן שָׁוֶה פְּרוּטָה״ – עַד שֶׁיְּהֵא בָּאַחֲרוֹנָה… | …בידה שוה פרוטה מקודשת, ואם לאו, אינה… |
| 3 | Kiddushin 31b:14 | Tos. Kiddushin (Lieberman) 1:11 | TK 1:11:2 | link | **30** (4w / 17% / 5t) | — | …– מַאֲכִיל וּמַשְׁקֶה, מַלְבִּישׁ וּמְכַסֶּה, מַכְנִיס וּמוֹצִיא. | …האב, מאכיל ומשקה מלביש ומכסה מוציא ומכניס… |
| 4 | Kiddushin 53b:2 | Tos. Kiddushin (Lieberman) 4:7 | TK 4:7:2 | link | **30** (4w / 13% / 6t) | — | …קִידֵּשׁ, בְּשׁוֹגֵג – לֹא קִידֵּשׁ, דִּבְרֵי רַבִּי… | …שמעל. בשוגג לא מעל, דברי ר' מאיר.… |
| 5 | Kiddushin 29a:19 | Tos. Kiddushin (Lieberman) 1:11 | TK 1:11:1 | link | **27** (0w / 50% / 1t) | +1 (5→27) | …יִרְמְיָה: הַכֹּל מוֹדִין | …אין הכל מסתכלין בה, ואם אין מתקשטת… |
| 6 | Kiddushin 49b:4 | Tos. Kiddushin (Lieberman) 3:6 | TK 3:6:2 | link | **26** (4w / 15% / 3t) | — | ״עַל מְנָת שֶׁאֲנִי צַדִּיק״ – אֲפִילּוּ רָשָׁע… | על מנת שירצה אבא, אע"פ שלא רצה… |
| 7 | Kiddushin 9a:6 | Tos. Kiddushin (Lieberman) 1:2 | TK 1:2:1 | link | **26** (3w / 13% / 6t) | — | …– הֲרֵי זוֹ מְקוּדֶּשֶׁת. | …לה, הרי זו מקודשת. |
| 8 | Kiddushin 12b:12 | Tos. Kiddushin (Lieberman) 2:7 | TK 2:7:1 (+1) | link | **26** (2w / 7% / 10t) | — | …לָהּ: כִּנְסִי סֶלַע זוֹ בְּפִקָּדוֹן, וְחָזַר וְאָמַר… | כינסי לי סלע זו, ובשעת מתנה אמ'… |
| 9 | Jerusalem Talmud Kiddushin 4:4:2 | Tos. Kiddushin (Lieberman) 5:3 | TK 5:3:3 | prose (בירושלמי פ"ד ה"ד) | **24** (3w / 5% / 7t) | — | …אֵילּוּ בִּתָּהּ כְּשֵׁירָה לִכְהוּנָּה. אֲבָל מִשְׁפָּחָה שֶׁנִּשְׁתַּקַּע… | …לישראל, בתה כשרה לכהונה. שבויה פסולה לכהונה,… |
| 10 | Kiddushin 47b:4 | Tos. Kiddushin (Lieberman) 3:1 | TK 3:1:3 | link | **24** (2w / 15% / 6t) | -1 (9→24) | …פִּי שֶׁנִּשְׁתַּיֵּיר הֵימֶנָּה שָׁוֶה פְּרוּטָה – אֵינָהּ… | …אע"פ שנשתייר בידה שוה פרוטה אין מקודשת.… |

## 7. Sample — 5 Low-Scoring Rejected Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Kiddushin 65a:22 | Tos. Kiddushin (Lieberman) 2:1 | TK 2:1:1 | link (sec) | **3** (0w / 0% / 2t) | — | …מִפְּנֵי שֶׁאֵין לִבּוֹ גַּס בָּהּ. וְאִי סָלְקָא… | כשם שאין האיש מקדש לבנו בו, ובשלוחו,… |
| 2 | Kiddushin 67a:4 | Tos. Kiddushin (Lieberman) 5:2 | TK 5:2:3 | link | **3** (0w / 0% / 2t) | — | …וְתוּ לָא? וַהֲרֵי חָלָל שֶׁנָּשָׂא בַּת יִשְׂרָאֵל,… | …גר לא ישא את הגיורת. גר ועבד… |
| 3 | Kiddushin 72b:14 | Tos. Kiddushin (Lieberman) 5:4 | TK 5:4:3 | link | **3** (0w / 0% / 2t) | — | …רַב יְהוּדָה אָמַר שְׁמוּאֵל הֲלָכָה כְּרַבִּי יוֹסֵי,… | …ר' יהודה בנימן גר מצרי היה לו… |
| 4 | Kiddushin 73a:6 | Tos. Kiddushin (Lieberman) 5:1 | TK 5:1:1 | link | **3** (0w / 0% / 2t) | — | …דִּשְׁכִיחִי גִּיּוֹרֵי? דְּרַשׁ רָבָא בְּמָחוֹזָא: גֵּר מוּתָּר… | גירי, וחרורי, ממזרי, ונתיני, שתוקי, ואסופי, וכל… |
| 5 | Kiddushin 75b:6 | Tos. Kiddushin (Lieberman) 5:1 | TK 5:1:3 | link | **3** (0w / 0% / 2t) | — | …שֶׁאִיסּוּרוֹ אִיסּוּר עֶרְוָה וְעָנוּשׁ כָּרֵת! | …בספיקן, אסור. אילו הן הספיקות, שתוקי, ואסופי,… |
