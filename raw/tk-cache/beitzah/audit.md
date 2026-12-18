# Tosefta Kifshutah Precision Audit — Beitzah (D-032)

## 1. Corpus & Extraction Summary
- **TK Book:** Tosefta Kifshutah on Beitzah (**273** non-empty DH comments)
- **Raw Sefaria `/api/links/` (same tractate):** **149** Bavli · **44** Yerushalmi
- **Prose-recovered Yerushalmi citations:** **60** total (**26** new beyond `/api/links/` on the same DH)
- **Cross-tractate catalog links (audit only):** **92** Bavli · **15** Yerushalmi
- **Non-catalog Talmud links (audit only):** **44**

## 2. D-032 Locked Acceptance Results (Post-`±1` Snapping)
- **Deduplicated Talmud → Tosefta (Lieberman) candidates:** **198** (already in baseline: **63** [Sefaria: **63**, Yefeh Einayim: **0**]; net-new: **135**)
- **Accepted Talmud → Tosefta (`score >= 28`):** **60** (**45** Bavli · **15** Yerushalmi)
  - `±1` snapped among accepted: **16** (**13** rescued from `< 28`)
- **Accepted Two-Hop Bavli ↔ Yerushalmi (High):** **14** pairs (**28** bidirectional entries; out of **79** net-new / **94** total co-cited pairs; already in baseline: **15** [Sefaria: **15**, Yefeh Einayim: **0**])

## 3. Accepted Two-Hop Bavli ↔ Yerushalmi Pairs
| # | Bavli Ref | Yerushalmi Ref | Via TK | Score (pw / ov / sh) | Bavli Hebrew | Yerushalmi Hebrew |
|---|---|---|---|---|---|---|
| 1 | Beitzah 10a:10 | Jerusalem Talmud Beitzah 4:7:3 | TK 1:8:6 | **97** (16w / 80% / 14t) | מַתְנִי׳ בֵּית שַׁמַּאי אוֹמְרִים: לֹא יִטּוֹל אֶלָּא… | …תַּמָּן. בֵּית שַׁמַּי אוֹמְרִים. לֹא יִטּוֹל אֶלָּא… |
| 2 | Beitzah 7b:14 | Jerusalem Talmud Beitzah 1:2:1 | TK 1:4:1 | **84** (10w / 71% / 9t) | …שַׁמַּאי אוֹמְרִים: שְׂאוֹר בִּכְזַיִת וְחָמֵץ בִּכְכוֹתֶבֶת, וּבֵית… | …שַׁמַּאי אוֹמְרִים שְׂאוֹר כְּזַּיִת וְחָמֵץ כַּכּוֹתְבָת. וּבֵית… |
| 3 | Beitzah 37a:4 | Jerusalem Talmud Beitzah 5:2:1 | TK 4:4:11 | **81** (9w / 75% / 8t) | וְאֵלּוּ הֵן מִשּׁוּם מִצְוָה: לֹא מַקְדִּישִׁין וְלֹא… | …מְיַיבְּמִין. וְאֵילּוּ הֵן מִשּׁוּם מִצְוָה לֹא מַקְדִּישִׁין… |
| 4 | Beitzah 26b:5 | Jerusalem Talmud Beitzah 3:4:2 | TK 3:3:1 | **63** (9w / 32% / 11t) | …אוֹמְרִים: אֵין זֶה מִן הַמּוּכָן. | …טוֹב אֵין זֶה מִן הַמּוּכָן. וְקִיבְּלָהּ וְחָזַר… |
| 5 | Beitzah 26b:7 | Jerusalem Talmud Beitzah 3:4:2 | TK 3:3:1 | **55** (8w / 30% / 8t) | …מוּמוֹ נִיכָּר מֵעֶרֶב יוֹם טוֹב — אֵין… | …שֶׁמּוּמוֹ נִיכָּר מֵעֶרֶב יוֹם טוֹב וְלֹא הִתִּירוֹ… |
| 6 | Beitzah 14a:8 | Jerusalem Talmud Beitzah 1:9:1 | TK 1:15:1 | **54** (8w / 31% / 7t) | …מֶלַח בְּפַךְ וּבְעֵץ הַפָּרוּר לְצָלִי, אֲבָל לֹא… | …וְהַמֶּלַח בַּפַּךְ וּבְעֵץ הַפָּרוּר. וּבֵית הִלֵּל אוֹמְרִים… |
| 7 | Beitzah 26b:1 | Jerusalem Talmud Beitzah 3:4:2 | TK 1:1:2 | **50** (6w / 40% / 6t) | …אוֹמֵר: אֵין זֶה מִן הַמּוּכָן. וְשָׁוִין שֶׁאִם… | …טוֹב אֵין זֶה מִן הַמּוּכָן. והָא תַנֵּי.… |
| 8 | Beitzah 26a:7 | Jerusalem Talmud Beitzah 3:4:2 | TK 3:3:1 | **47** (7w / 15% / 10t) | …לַבּוֹר, רַבִּי יְהוּדָה הַנָּשִׂיא אוֹמֵר: יֵרֵד מוּמְחֶה… | …תַּמָּן. רִבִּי יְהוּדָה אוֹמֵר. אִם לֹא הָיְתָה… |
| 9 | Beitzah 37b:1 | Jerusalem Talmud Beitzah 5:3:2 | TK 4:6:3 | **43** (6w / 15% / 12t) | …לָרוֹעֶה, אַף עַל פִּי שֶׁלֹּא מְסָרָהּ לוֹ… | …לַבַּקָּר אַף עַל פִּי שֵׁלֹּא הוֹדִיעַ לַבַּקָּר… |
| 10 | Beitzah 7a:5 | Jerusalem Talmud Beitzah 1:1:3 | TK 1:3:1 | **43** (6w / 25% / 6t) | …שֶׁיָּצְאָה רוּבָּהּ מֵעֶרֶב יוֹם טוֹב וְחָזְרָה —… | …שֶׁיָּצָא רוּבָּהּ מֵעֶרֶב יוֹם טוֹב שֶׁהִיא נֶאֱכֶלֶת… |
| 11 | Beitzah 35b:13 | Jerusalem Talmud Beitzah 5:1:2 | TK 4:3:2 | **42** (6w / 23% / 6t) | תְּנַן: מַשִּׁילִין פֵּירוֹת דֶּרֶךְ אֲרוּבָּה בְּיוֹם טוֹב.… | הלכה: מַשִּׁילִין פֵּירוֹת דֶּרֶךְ אֲרוּבָּה בְּיוֹם טוֹב… |
| 12 | Beitzah 6b:9 | Jerusalem Talmud Beitzah 1:3:2 | TK 1:1:1 | **40** (6w / 22% / 5t) | …לְאוֹכְלָהּ בְּיוֹם טוֹב. הָא בִּמְעֵי אִמָּהּ אֲסוּרָה… | …נְבֵילָה בְיוֹם טוֹב אֵינוֹ לוֹקֶה. שֶׁהוּתָּר מִכְּלָל… |
| 13 | Beitzah 6b:9 | Jerusalem Talmud Beitzah 5:1:1-8 | TK 1:1:1 | **40** (6w / 22% / 5t) | …לְאוֹכְלָהּ בְּיוֹם טוֹב. הָא בִּמְעֵי אִמָּהּ אֲסוּרָה… | …אֲרוּבָּה בְּיוֹם טוֹב. וּמְכַסִּין אֶת הַפֵּירוֹת בַּכֵּלִים… |
| 14 | Beitzah 33a:3 | Jerusalem Talmud Beitzah 4:5:1 | TK 3:17:2 | **39** (6w / 18% / 6t) | וְאֵין מַנְהִיגִין אֶת הַבְּהֵמָה בַּמַּקֵּל בְּיוֹם טוֹב,… | …אֵין מַנְהִיגִין אֶת הַבְּהֵמָה בַמַּקֵּל בְּיוֹם טוֹב. |

## 4. `Tosefta Beitzah (Lieberman)` English Coverage & License
- Non-empty Hebrew halakhot: **74** · English: **54** (**73%**)
- Hebrew edition: The Tosefta according to to codex Vienna. Third Augmented Edition, JTS 2001 (CC-BY)

## 5. Sample — Top 10 Accepted Talmud → Tosefta Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Jerusalem Talmud Beitzah 5:2:1 | Tos. Beitzah (Lieberman) 4:4 | TK 4:4:11 (+1) | prose (ירושלמי פ"ה ה"ב) | **94** (56w / 74% / 40t) | — | …טוֹב. אֵילּוּ הֵן מִשּׁוּם שְׁבוּת לֹא עוֹלִין… | …שבות. אילו הן משם שבות, לא עולין… |
| 2 | Beitzah 12b:8 | Tos. Beitzah (Lieberman) 1:12 | TK 1:12:1 (+1) | link | **93** (27w / 73% / 22t) | +1 (70→93) | …דָּנִין: חַלָּה וּמַתָּנוֹת — מַתָּנָה לַכֹּהֵן, וּתְרוּמָה… | …שוה, חלה ומתנות מתנה לכהן ותרומה מתנה… |
| 3 | Beitzah 39a:5 | Tos. Beitzah (Lieberman) 4:7 | TK 4:7:2 (+1) | link | **90** (28w / 67% / 28t) | — | …— פָּטוּר. הַמּוּדָּר הֲנָאָה מֵחֲבֵירוֹ — אָסוּר… | …שלהבת פטור, המודר הנאה מחבירו אסור בגחלתו,… |
| 4 | Beitzah 37a:4 | Tos. Beitzah (Lieberman) 4:4 | TK 4:4:8 (+2) | link | **81** (9w / 75% / 8t) | +1 (0→81) | …מִשּׁוּם מִצְוָה: לֹא מַקְדִּישִׁין וְלֹא מַעֲרִיכִין וְלֹא… | …משום מצוה, לא מקדישין ולא מעריכין ולא… |
| 5 | Beitzah 33b:7 | Tos. Beitzah (Lieberman) 3:18 | TK 3:18:1 | link | **77** (18w / 39% / 17t) | — | …לַחְצוֹץ בּוֹ שִׁינָּיו, וַחֲכָמִים אוֹמְרִים: לֹא יִטּוֹל… | …לחצות בו שניו, וחכמים או' לא יטול… |
| 6 | Beitzah 37b:1 | Tos. Beitzah (Lieberman) 4:6 | TK 4:6:3 | link | **73** (13w / 32% / 13t) | -1 (3→73) | …בְּהֵמָה מֵחֲבֵרוֹ מֵעֶרֶב יוֹם טוֹב, אַף עַל… | …בהמה מחבירו מערב יום טוב, כרגלי הלוקח,… |
| 7 | Beitzah 40a:7 | Tos. Beitzah (Lieberman) 4:10 | TK 4:10:1 | link | **72** (14w / 30% / 12t) | — | …— לֹא יוֹלִיכוּ בְּיָדָם מָנוֹת, אֶלָּא אִם… | …אורחין, לא יוליכו בידן מנות אלא אם… |
| 8 | Beitzah 15b:1 | Tos. Beitzah (Lieberman) 2:1 | TK 2:1:3 | link (sec) | **72** (11w / 38% / 12t) | — | יוֹם טוֹב שֶׁחָל לִהְיוֹת עֶרֶב שַׁבָּת —… | יום טוב שחל להיות ערב שבת, אין… |
| 9 | Beitzah 29a:11 | Tos. Beitzah (Lieberman) 3:8 | TK 3:8:5 | link | **71** (8w / 62% / 8t) | — | …עוֹשֶׂה כֵּן מִפְּנֵי בִּטּוּל בֵּית הַמִּדְרָשׁ. | …עושין כן, מפני בטול בית המדרש, וחכמים… |
| 10 | Jerusalem Talmud Beitzah 3:1:1-2 | Tos. Beitzah (Lieberman) 3:1 | TK 3:1:1 | link | **69** (21w / 25% / 22t) | — | …הַבִּיבָרִין וְנוֹתְנִין לִפְנֵיהֶן מְזוֹנוֹת. רַבָּן שִׁמְעוֹן בֶּן… | …טוב, ונותנין לפניהן מזונות, רבן שמעו' בן… |

## 6. Sample — 10 Borderline Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Beitzah 8b:20 | Tos. Beitzah (Lieberman) 1:14 | TK 1:14:1 (+1) | link (sec) | **30** (3w / 27% / 4t) | — | …צִפּוֹר מֵעֶרֶב יוֹם טוֹב, אֵין מְכַסִּין אוֹתוֹ… | …לשה מערב יום טוב, ושכח ולא הפריש,… |
| 2 | Beitzah 2a:1 | Tos. Beitzah (Lieberman) 1:1 | TK 1:1:1 | link | **29** (4w / 15% / 5t) | — | בֵּיצָה שֶׁנּוֹלְדָה בְּיוֹם טוֹב, בֵּית שַׁמַּאי אוֹמְרִים:… | ביצה שנולדה ביום טוב, אחרים אמרו משם… |
| 3 | Beitzah 2b:1 | Tos. Beitzah (Lieberman) 1:3 | TK 1:3:4 | link (sec) | **28** (4w / 16% / 4t) | — | גַּבֵּי יוֹם טוֹב, דִּסְתַם לַן תַּנָּא כְּרַבִּי… | …מערב יום טוב, אע"פ שגמרתה ביום טוב,… |
| 4 | Beitzah 32a:14 | Tos. Beitzah (Lieberman) 3:13 | TK 3:13:2 | link (sec) | **28** (4w / 16% / 4t) | — | …רַבָּן שִׁמְעוֹן בֶּן גַּמְלִיאֵל מַתִּיר בְּאִלְפָּסִין חִרָנִיּוֹת.… | …ורבן שמעון בן גמליאל מתיר. אין מכבין… |
| 5 | Beitzah 25a:2 | Tos. Beitzah (Lieberman) 3:1 | TK 3:1:2 | link (sec) | **28** (3w / 23% / 4t) | — | …הַמַּיִם מֵעֶרֶב יוֹם טוֹב, וּלְמָחָר הִשְׁכִּים וּמָצָא… | …מהן מערב יום טוב, ונותנין לפניהן מזונות,… |
| 6 | Beitzah 11a:16 | Tos. Beitzah (Lieberman) 1:11 | TK 1:11:2 | link | **27** (3w / 15% / 6t) | — | …שֶׁמּוֹלְחִין עָלָיו בָּשָׂר לְצָלִי. אָמַר אַבָּיֵי: לֹא… | …מולחין עליו בשר לצלי. אמ' רבן שמעון… |
| 7 | Beitzah 7b:15 | Tos. Beitzah (Lieberman) 1:5 | TK 1:5:5 | link (sec) | **27** (2w / 33% / 2t) | — | …וָעוֹף בְּיוֹם טוֹב וְכוּ׳. | …שהסיקו ביום טוב אין מכסין בו ביום… |
| 8 | Beitzah 40a:12 | Tos. Beitzah (Lieberman) 4:5 | TK 4:5:1 | link | **26** (4w / 13% / 4t) | — | …וְהָתְנַן: הַבְּהֵמָה וְהַכֵּלִים כְּרַגְלֵי הַבְּעָלִים! | הבהמה והכלים, כרגלי הבעלים, והמוסר בהמתו לבנו,… |
| 9 | Beitzah 17b:5 | Tos. Beitzah (Lieberman) 2:1 | TK 2:1:3 | link | **25** (3w / 8% / 7t) | -1 (2→25) | …הָיוּ חַמִּין טְמוּנִין מֵעֶרֶב יוֹם טוֹב. | …עליו חמין, מערב יום טוב. |
| 10 | Beitzah 30a:11 | Tos. Beitzah (Lieberman) 4:3 | TK 4:3:1 | link | **25** (3w / 20% / 3t) | — | …אוֹמֶרֶת, מַתְחִילִין בָּאוֹצָר תְּחִלָּה. מַנִּי — רַבִּי… | מתחילין באוצר תחילה, ומשילין פירות דרך ארובה,… |

## 7. Sample — 5 Low-Scoring Rejected Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Jerusalem Talmud Beitzah 1:6:3 | Tos. Beitzah (Lieberman) 3:17 | TK 3:17:1 | link | **3** (0w / 0% / 2t) | — | …אוֹמְרִים אֵין נוֹתְנִין אֶת הָעוֹר.] שָׁוִין שֶׁלֹּא… | אין יוצאין בכסא, אחד האנשים ואחד הנשים,… |
| 2 | Jerusalem Talmud Beitzah 1:9:3 | Tos. Beitzah (Lieberman) 1:15 | TK 1:15:3 | link | **3** (0w / 0% / 2t) | — | …וְהַחַרְדָּל נִידּוֹכִין כְּדַרְכָּן. רִבִּי אַבָּהוּ בְשֵׁם רִבִּי… | …שהתבלין נדוכין במדוך של עץ ומלח עמהן,… |
| 3 | Jerusalem Talmud Beitzah 3:2:3 | Tos. Beitzah (Lieberman) 1:3 | TK 1:3:4 | link | **3** (0w / 0% / 2t) | — | …הָכֵן אָסוּר. רִבִּי יוֹחָנָן אָמַר. סְפֵק הָכֵן… | …שספיקה אסור, כך ספק מכונה אסור. נתערבה… |
| 4 | Jerusalem Talmud Beitzah 4:1:5 | Tos. Beitzah (Lieberman) 1:1 | TK 1:1:1 | prose (בירושלמי פ"ד ה"א) | **3** (0w / 0% / 2t) | — | …אָסוּר מִשּׁוּם מוּקְצֶה. אָמַר לֵיהּ. וְאַדַּיִין אַתְּ… | …אמרו משם ר' ליעזר תיאכל היא ואמה.… |
| 5 | Jerusalem Talmud Beitzah 4:2:1 | Tos. Beitzah (Lieberman) 3:11 | TK 3:11:4 (+1) | link (sec) | **3** (0w / 0% / 2t) | — | משנה: אֵין נוֹטְלִין עֵצִים מִן הַסּוּכָּה אֶלָּא… | …שנשבר, אין מסיקין בהן ביום טוב, לפי… |
