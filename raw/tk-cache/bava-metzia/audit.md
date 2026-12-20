# Tosefta Kifshutah Precision Audit — Bava Metzia (D-032)

## 1. Corpus & Extraction Summary
- **TK Book:** Tosefta Kifshutah on Bava Metzia (**942** non-empty DH comments)
- **Raw Sefaria `/api/links/` (same tractate):** **328** Bavli · **53** Yerushalmi
- **Prose-recovered Yerushalmi citations:** **93** total (**51** new beyond `/api/links/` on the same DH)
- **Cross-tractate catalog links (audit only):** **129** Bavli · **53** Yerushalmi
- **Non-catalog Talmud links (audit only):** **53**

## 2. D-032 Locked Acceptance Results (Post-`±1` Snapping)
- **Deduplicated Talmud → Tosefta (Lieberman) candidates:** **394** (already in baseline: **119** [Sefaria: **119**, Yefeh Einayim: **0**]; net-new: **275**)
- **Accepted Talmud → Tosefta (`score >= 28`):** **90** (**77** Bavli · **13** Yerushalmi)
  - `±1` snapped among accepted: **19** (**14** rescued from `< 28`)
- **Accepted Two-Hop Bavli ↔ Yerushalmi (High):** **3** pairs (**6** bidirectional entries; out of **65** net-new / **85** total co-cited pairs; already in baseline: **20** [Sefaria: **20**, Yefeh Einayim: **0**])

## 3. Accepted Two-Hop Bavli ↔ Yerushalmi Pairs
| # | Bavli Ref | Yerushalmi Ref | Via TK | Score (pw / ov / sh) | Bavli Hebrew | Yerushalmi Hebrew |
|---|---|---|---|---|---|---|
| 1 | Bava Metzia 50b:9 | Jerusalem Talmud Bava Metzia 4:3:1 | TK 3:16:4 | **55** (9w / 21% / 9t) | …– אוֹמֵר לוֹ: ״תֵּן לִי מִקָּחִי״, אוֹ… | …שֶׁהוּא אוֹמֵר לוֹ תֶּן לִי אֶת מָעוֹתַי… |
| 2 | Bava Metzia 51a:16 | Jerusalem Talmud Bava Metzia 4:3:1 | TK 3:16:4 | **47** (6w / 38% / 5t) | מִי שֶׁהוּטַּל עָלָיו יָדוֹ עַל הָעֶלְיוֹנָה וְכוּ׳.… | …הוֹנָיָיה. מִי שֶׁהוּטַּל עָלָיו יָדוֹ עַל הָעֶלְיוֹנָה… |
| 3 | Bava Metzia 76a:2 | Jerusalem Talmud Bava Metzia 6:1:1-4 | TK 7:1:1 | **43** (6w / 23% / 7t) | …אֶלָּא ״הִטְעוּ זֶה אֶת זֶה״, דְּאַטְעוֹ פּוֹעֲלִים… | …כול׳. הִטְעוּ זֶה אֶת זֶה מָהוּ. אַיתֵיי… |

## 4. `Tosefta Bava Metzia (Lieberman)` English Coverage & License
- Non-empty Hebrew halakhot: **285** · English: **0** (**0%**)
- Hebrew edition: The Tosefta according to to codex Vienna. Third Augmented Edition, JTS 2001 (CC-BY)

## 5. Sample — Top 10 Accepted Talmud → Tosefta Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Bava Metzia 38a:2 | Tos. Bava Metzia (Lieberman) 3:7 | TK 3:7:1 (+1) | link | **100** (17w / 85% / 19t) | -1 (26→100) | מַתְנִי׳ הַמַּפְקִיד פֵּירוֹת אֵצֶל חֲבֵירוֹ, אֲפִילּוּ הֵן… | המפקיד פירות אצל חבירו אפי' הן אובדין… |
| 2 | Jerusalem Talmud Bava Metzia 9:3:1 | Tos. Bava Metzia (Lieberman) 9:12 | TK 9:12:4 | link | **92** (17w / 71% / 17t) | -1 (24→92) | משנה: הַמְקַבֵּל שָׂדֶה מֵחֲבֵירוֹ אִם מִשֶׁזָּכָה בָהּ… | המקבל שדה מחבירו, משזכה בה הבירה, שמין… |
| 3 | Bava Metzia 95b:2 | Tos. Bava Metzia (Lieberman) 8:20 | TK 8:20:3 | link | **86** (16w / 57% / 11t) | — | …שְׂכָרָהּ וְשָׂכַר בְּעָלֶיהָ עִמָּהּ, שְׁאָלָהּ וְשָׂכַר בְּעָלֶיהָ… | …הפרה ושכר בעלה עמה, שאלה ושאל בעלה,… |
| 4 | Bava Metzia 72a:4 | Tos. Bava Metzia (Lieberman) 5:21 | TK 5:21:1 (+1) | link | **84** (19w / 54% / 16t) | — | …זְקָפָן עָלָיו בְּמִלְוֶה – גּוֹבֶה אֶת הַקֶּרֶן… | …שזקפן עליו במלוה משנתגייר, גובה את הקרן,… |
| 5 | Bava Metzia 116b:14 | Tos. Bava Metzia (Lieberman) 11:3 | TK 11:3:1 | link | **84** (7w / 100% / 6t) | — | …אוֹמֵר: הַתַּחְתּוֹן נוֹתֵן אֶת הַתִּקְרָה, וְהָעֶלְיוֹן אֶת… | …או' התחתון נותן את התקרה והעליון נותן… |
| 6 | Bava Metzia 111a:5 | Tos. Bava Metzia (Lieberman) 10:2 | TK 10:2:1 | link | **77** (17w / 52% / 6t) | — | שְׂכִיר שָׁעוֹת גּוֹבֶה כׇּל הַלַּיְלָה וְכׇל הַיּוֹם.… | שכר שעות ביום גובה כל היום, בלילה,… |
| 7 | Bava Metzia 40a:14 | Tos. Bava Metzia (Lieberman) 3:10 | TK 3:10:4 | link | **77** (12w / 40% / 12t) | — | …נַחְמָן: בַּמֶּה דְּבָרִים אֲמוּרִים? שֶׁמָּדַד לוֹ מִתּוֹךְ… | …יהודה במה דברים אמורים בזמן שמדד לו… |
| 8 | Bava Metzia 45b:8 | Tos. Bava Metzia (Lieberman) 3:13 | TK 3:13:2 (+1) | link | **76** (12w / 39% / 13t) | — | …רֵישָׁא: הַזָּהָב קוֹנֶה אֶת הַכֶּסֶף, כֵּיצַד? מָכַר… | הזהב קונה את הכסף. כיצד, נתן לו… |
| 9 | Bava Metzia 6a:13 | Tos. Bava Metzia (Lieberman) 1:1 | TK 1:1:1 (+1) | link (sec) | **76** (12w / 39% / 12t) | — | …יָדוֹ שֶׁל אֶחָד מֵהֶן, הַמּוֹצִיא מֵחֲבֵירוֹ עָלָיו… | …בידו של אחד מהן, המוציא מחבירו עליו… |
| 10 | Bava Metzia 20b:20 | Tos. Bava Metzia (Lieberman) 1:9 | TK 1:9:4 | link | **76** (7w / 88% / 5t) | — | תְּנַן: אִם יֵשׁ עִמָּהֶן סִמְפּוֹנוֹת, יַעֲשֶׂה מָה… | …דבר, אם יש עמהן סמפונות, יעשה מה… |

## 6. Sample — 10 Borderline Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Bava Metzia 87b:21 | Tos. Bava Metzia (Lieberman) 8:9 | TK 8:9:2 | link (sec) | **25** (3w / 11% / 6t) | — | …לְכֶלְיוֹ שֶׁל בַּעַל הַבַּיִת – אִי אַתָּה… | …מלאכתו של בעל הבית. |
| 2 | Jerusalem Talmud Bava Metzia 7:7:2 | Tos. Bava Metzia (Lieberman) 3:22 | TK 3:22:2 | prose (ירושלמי ספ"ז,) | **25** (3w / 20% / 3t) | — | …לִי עַל מְנָת שֶׁאֵין לִיךְ עָלַי שְׁאֵר… | …לחבירו על מנת שאין לך עלי אונאה… |
| 3 | Bava Metzia 102b:2 | Tos. Bava Metzia (Lieberman) 8:31 | TK 8:31:2 | link | **24** (4w / 9% / 4t) | — | …מֵחֲבֵירוֹ בִּשְׁנֵים עָשָׂר זְהוּבִים לְשָׁנָה מִדִּינַר זָהָב… | …לשנה בשנים עשר זהובים לשנה, הרי זה… |
| 4 | Bava Metzia 31a:9 | Tos. Bava Metzia (Lieberman) 2:19 | TK 2:19:2 | link | **24** (4w / 10% / 3t) | — | …הָא רוֹעָה בֵּין הַכְּרָמִים הָוְיָא אֲבֵידָה בַּאֲבֵידַת… | …ופרה רועה בין הזרעים, הרי זו אבידה.… |
| 5 | Bava Metzia 63b:3 | Tos. Bava Metzia (Lieberman) 6:1 | TK 6:1:1 | link (sec) | **24** (4w / 11% / 3t) | — | …רַבָּנַן פּוֹסְקִין עַל שַׁעַר שֶׁבַּשּׁוּק וְאַף עַל… | אין פוסקין על הפירות עד שיצא השער.… |
| 6 | Bava Metzia 113a:7 | Tos. Bava Metzia (Lieberman) 10:8 | TK 10:8:2 | link | **24** (3w / 13% / 5t) | — | …וְהָתְנַן: הַמַּלְוֶה אֶת חֲבֵירוֹ לֹא יְמַשְׁכְּנֶנּוּ אֶלָּא… | המלוה את חבירו אינו רשיי למשכנו, ואם… |
| 7 | Jerusalem Talmud Bava Metzia 5:7:2 | Tos. Bava Metzia (Lieberman) 5:16 | TK 5:16:1 | link | **24** (3w / 11% / 5t) | — | …חִטִּים וַאֲנִי נוֹתֵן לָךְ לַגּוֹרֶן. הָא עַד… | …לי ואני נותן לך כדרך שאתה נותנן… |
| 8 | Bava Metzia 94a:12 | Tos. Bava Metzia (Lieberman) 8:15 | TK 8:15:3 | link (sec) | **23** (4w / 11% / 2t) | — | דְּתַנְיָא: ״הֲרֵי זֶה גִּיטִּךְ עַל מְנָת שֶׁתַּעֲלִי… | …ליסטין, הרי זה אונס. הוליכה למקום גדודי… |
| 9 | Bava Metzia 32b:10 | Tos. Bava Metzia (Lieberman) 2:27 | TK 2:27:2 (+1) | link | **23** (3w / 15% / 3t) | — | …וּלְהַטְעִינָהּ יֵין נֶסֶךְ אֵין זָקוּק לָהּ. | …טעון יין נסך, אין רשיי ליגע בו. |
| 10 | Bava Metzia 74a:7 | Tos. Bava Metzia (Lieberman) 6:2 | TK 6:2:1 | link | **23** (3w / 19% / 2t) | +1 (0→23) | …פּוֹסֵק עִמּוֹ עַל הַגָּדִישׁ, וְהָא מְחוּסָּר מִשְׁדֵּא… | ופוסק עמו על הגדיש של תבואה, ועל… |

## 7. Sample — 5 Low-Scoring Rejected Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Jerusalem Talmud Bava Metzia 5:5:2 | Tos. Bava Metzia (Lieberman) 4:21 | TK 4:21:1 | prose (ירושלמי פ"ה ה"ה) | **3** (0w / 0% / 2t) | — | …אָמַר לוֹ. הֲרֵי הֵן עֲשׂוּיוֹת עָלָיו בְּק̇… | …ליקח לו מאותו המין. וכשהוא מוכר אין… |
| 2 | Jerusalem Talmud Bava Metzia 5:5:7 | Tos. Bava Metzia (Lieberman) 6:2 | TK 6:2:1 | link (sec) | **3** (0w / 0% / 2t) | — | …עַד שֶׁלֹּא נִתְגַּיֵיר בֵּין מִשֶׁנִּתְגַּיָיר גּוֹבֶה הַקֶּרֶן… | …אע"פ שלא יצא השער, אבל אחרים לא… |
| 3 | Jerusalem Talmud Bava Metzia 5:6:1 | Tos. Bava Metzia (Lieberman) 5:8 | TK 5:8:2 (+1) | prose (ובירושלמי פ"ה ה"ו) | **3** (0w / 0% / 2t) | — | …הַפֵּירוֹת עַד שֶׁיֵּצֵא הַשַׁעַר. הָיָה הוּא תְּחִלָּה… | …מחבירו, עד מתי חייב ליטפל באתונות, סמכוס… |
| 4 | Jerusalem Talmud Bava Metzia 5:7:2 | Tos. Bava Metzia (Lieberman) 5:20 | TK 5:20:2 | link | **3** (0w / 0% / 2t) | — | …שַׁבָּתוֹת מוּתָּר. וְהִלֵּל אוֹסֵר. שְׁמוּאֵל אָמַר. הֲלָכָה… | …סנטר, מותר ללוות הימנו בריבית, וגוי שנעשה… |
| 5 | Bava Metzia 104b:12 | Tos. Bava Metzia (Lieberman) 9:29 | TK 9:29:1 | link | **2** (0w / 0% / 1t) | — | …אַרְעָא, וְלָא לִכְחוֹשׁ מָרַהּ. | …נרה ולא זרעה, נותן לו חכירו, אע"פ… |
