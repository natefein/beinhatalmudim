# Tosefta Kifshutah Precision Audit — Chagigah (D-032)

## 1. Corpus & Extraction Summary
- **TK Book:** Tosefta Kifshutah on Chagigah (**212** non-empty DH comments)
- **Raw Sefaria `/api/links/` (same tractate):** **82** Bavli · **13** Yerushalmi
- **Prose-recovered Yerushalmi citations:** **27** total (**18** new beyond `/api/links/` on the same DH)
- **Cross-tractate catalog links (audit only):** **62** Bavli · **7** Yerushalmi
- **Non-catalog Talmud links (audit only):** **72**

## 2. D-032 Locked Acceptance Results (Post-`±1` Snapping)
- **Deduplicated Talmud → Tosefta (Lieberman) candidates:** **96** (already in baseline: **41** [Sefaria: **41**, Yefeh Einayim: **0**]; net-new: **55**)
- **Accepted Talmud → Tosefta (`score >= 28`):** **18** (**11** Bavli · **7** Yerushalmi)
  - `±1` snapped among accepted: **1** (**0** rescued from `< 28`)
- **Accepted Two-Hop Bavli ↔ Yerushalmi (High):** **6** pairs (**12** bidirectional entries; out of **27** net-new / **30** total co-cited pairs; already in baseline: **3** [Sefaria: **3**, Yefeh Einayim: **0**])

## 3. Accepted Two-Hop Bavli ↔ Yerushalmi Pairs
| # | Bavli Ref | Yerushalmi Ref | Via TK | Score (pw / ov / sh) | Bavli Hebrew | Yerushalmi Hebrew |
|---|---|---|---|---|---|---|
| 1 | Chagigah 22b:20 | Jerusalem Talmud Chagigah 3:1:1 | TK 3:5:1 | **63** (10w / 37% / 6t) | הַנּוֹשֵׂא אֶת הַמִּדְרָס — נוֹשֵׂא אֶת הַתְּרוּמָה,… | …בַּקּוֹדֶשׁ. הַנּוֹשֵׂא אֶת הַמִּדְרָס נוֹשֵׂא אֶת הַתְּרוּמָה… |
| 2 | Chagigah 11b:9 | Jerusalem Talmud Chagigah 2:1:7 | TK 2:1:2 | **56** (7w / 35% / 9t) | …וְלֹא בַּמֶּרְכָּבָה לַיָּחִיד, אֶלָּא אִם כֵּן הָיָה… | …וְלֹא בַּמֶּרְכָּבָה. אֶלָּא אִם כֵּן הָיָה חָכָם… |
| 3 | Chagigah 21b:2 | Jerusalem Talmud Chagigah 3:2:7 | TK 3:6:5 | **42** (6w / 23% / 6t) | …לְחוּלִּין שֶׁנַּעֲשׂוּ עַל טׇהֳרַת הַקֹּדֶשׁ, אַחֲרוֹנוֹת —… | …בְּחוּלִין שֶׁנַּעֲשׂוּ עַל טַהֲרַת הַקּוֹדֶשׁ. נִישְׁמְעִינָהּ מִן… |
| 4 | Chagigah 6a:9 | Jerusalem Talmud Chagigah 1:2:3 | TK 1:4:1 | **42** (6w / 23% / 6t) | …כֶּסֶף. שֶׁהָרְאִיָּיה עוֹלָה כּוּלָּהּ לַגָּבוֹהַּ, מַה שֶּׁאֵין… | …בָּרְאִיָיה. שֶׁהָרְאִיָיה כוּלָּהּ לַּגְּבוֹהַּ. מַה שֶׁאֵין כֵּן… |
| 5 | Chagigah 10b:9 | Jerusalem Talmud Chagigah 1:2:3 | TK 1:4:2 | **41** (5w / 23% / 8t) | …הָכָא: ״וְיָחוֹגּוּ לִי בַּמִּדְבָּר״, וּכְתִיב הָתָם: ״הַזְּבָחִים… | …עַמִּי וְיָחוֹגּוּ לִי בַּמִּדְבָּר. וּבַשִּׂמְחָה מַה שֶׁאֵין… |
| 6 | Chagigah 22a:2 | Jerusalem Talmud Chagigah 3:2:7 | TK 3:6:5 | **40** (6w / 20% / 6t) | …לְחוּלִּין שֶׁנַּעֲשׂוּ עַל טׇהֳרַת הַקּוֹדֶשׁ. אַחֲרוֹנוֹת —… | …בְּחוּלִין שֶׁנַּעֲשׂוּ עַל טַהֲרַת הַקּוֹדֶשׁ. נִישְׁמְעִינָהּ מִן… |

## 4. `Tosefta Chagigah (Lieberman)` English Coverage & License
- Non-empty Hebrew halakhot: **57** · English: **57** (**100%**)
- Hebrew edition: The Tosefta according to to codex Vienna. Third Augmented Edition, JTS 2001 (CC-BY)

## 5. Sample — Top 10 Accepted Talmud → Tosefta Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Jerusalem Talmud Chagigah 3:1:1 | Tos. Chagigah (Lieberman) 3:4 | TK 3:4:2 (+1) | link | **78** (15w / 43% / 10t) | — | משנה: חוֹמֶר בַּקּוֹדֶשׁ מִבַּתְּרוּמָה שֶׁמַּטְבִּילִין כֵּלִים בְּתוֹךְ… | חומר בקודש מבתרומה, שמטבילין כלים בתוך כלים,… |
| 2 | Jerusalem Talmud Chagigah 3:2:1 | Tos. Chagigah (Lieberman) 3:7 | TK 3:7:2 | prose (הירושלמי פ"ג ה"ב) | **75** (14w / 35% / 12t) | — | …לַתְּרוּמָה. הַכֶּלִי מְצָרֵף מַה שֶּׁבְּתוֹכוֹ לַקּוֹדֶשׁ אֲבָל… | …התרומה, הכלי מצרף מה שבתוכו לקודש, אבל… |
| 3 | Chagigah 15a:3 | Tos. Chagigah (Lieberman) 2:6 | TK 2:6:1 (+1) | link | **73** (19w / 33% / 21t) | — | …לוֹ: מֵאַיִן וּלְאַיִן בֶּן זוֹמָא? אָמַר לוֹ:… | …לו מאין לאין, בן זומא, אמ' לו… |
| 4 | Chagigah 14b:7 | Tos. Chagigah (Lieberman) 2:2 | TK 2:2:1 | link | **70** (11w / 42% / 7t) | — | …רַבִּי עֲקִיבָא הִרְצָה לִפְנֵי רַבִּי יְהוֹשֻׁעַ, חֲנַנְיָא… | …ר' עקיבא הרצה לפני ר' יהושע, חנניה… |
| 5 | Chagigah 26a:5 | Tos. Chagigah (Lieberman) 3:34 | TK 3:34:1 | link | **70** (10w / 44% / 9t) | — | …הַקּוֹדֶשׁ, וּבִשְׁעַת הָרֶגֶל אַף עַל הַתְּרוּמָה. | …לתרומה, ובשעת הרגל אף על התרומה. |
| 6 | Chagigah 8a:5 | Tos. Chagigah (Lieberman) 1:4 | TK 1:4:11 | link | **66** (10w / 32% / 10t) | +1 (31→66) | …רִאשׁוֹן מִן הַחוּלִּין, מִכָּאן וְאֵילָךְ מִן הַמַּעֲשֵׂר.… | …אלא מן החולין, ועל שלמים הבאין בשאר… |
| 7 | Chagigah 17b:2 | Tos. Chagigah (Lieberman) 2:13 | TK 2:13:2 | link | **61** (9w / 28% / 10t) | — | …וּבֵית הִלֵּל אוֹמְרִים: אֵין לָהּ יוֹם טְבוֹחַ.… | …בית הלל אומ' אין לה יום טבוח.… |
| 8 | Chagigah 25a:12 | Tos. Chagigah (Lieberman) 3:32 | TK 3:32:3 | link | **51** (7w / 26% / 9t) | — | עָבְרוּ הַגִּיתּוֹת וְהַבַּדִּים וְהֵבִיאוּ לוֹ חָבִית שֶׁל… | עברו הגיתות והבדים, חזרו לאיסורן. הביאו לו… |
| 9 | Jerusalem Talmud Chagigah 2:4:2 | Tos. Chagigah (Lieberman) 2:13 | TK 2:13:4 | prose (הירושלמי פ"ב ה"ד) | **50** (8w / 18% / 9t) | — | …שַׁבָּת. בֵּית הִלֵּל אוֹמְרִים. אֵין לָהּ יוֹם… | …אחריה, בית הלל אומ' אין לה יום… |
| 10 | Chagigah 11a:5 | Tos. Chagigah (Lieberman) 1:9 | TK 1:9:3 | link | **49** (8w / 28% / 5t) | — | …וְאֹהָלוֹת, מִקְרָא מוּעָט וַהֲלָכוֹת מְרוּבּוֹת. נְגָעִים מִקְרָא… | …בסערה, מקרא מועט והלכות מרובות, אין להן… |

## 6. Sample — 10 Borderline Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Jerusalem Talmud Chagigah 1:4:2 | Tos. Chagigah (Lieberman) 2:10 | TK 2:10:2 | prose (הירושלמי פ"א ה"ד) | **30** (4w / 3% / 17t) | — | …לֵילֵי יוֹם טוֹב הָרִאשׁוֹן. תַּלְמוּד לוֹמַר אַךְ.… | …מערב יום טוב, בית הלל או' מביאין… |
| 2 | Chagigah 22a:9 | Tos. Chagigah (Lieberman) 3:4 | TK 3:4:2 | link | **29** (4w / 18% / 4t) | — | …טְהוֹרִין. אַבָּא שָׁאוּל אוֹמֵר: לַתְּרוּמָה אֲבָל לֹא… | …ומטביל, אבא שאול או' כך היו עושין… |
| 3 | Chagigah 24a:7 | Tos. Chagigah (Lieberman) 3:9 | TK 3:9:2 | link | **29** (3w / 30% / 2t) | — | וּבַתְּרוּמָה אִם נִטְמֵאת כּוּ׳. אָמַר רַב שֵׁיזְבִי:… | ובתרומה אם נטמאת אחת מידיו חברתה טהורה,… |
| 4 | Chagigah 8a:2 | Tos. Chagigah (Lieberman) 1:4 | TK 1:4:9 | link | **29** (3w / 15% / 7t) | — | …בָּא אֶלָּא מִן הַחוּלִּין? אָמַר עוּלָּא: בְּטוֹפֵל. | …יביא אלא מן החולין, ועל שלמים הבאין… |
| 5 | Jerusalem Talmud Chagigah 1:1:16 | Tos. Chagigah (Lieberman) 1:4 | TK 1:4:5 | prose (ירושלמי פ"א ה"א) | **27** (4w / 5% / 7t) | — | …יַנַּאי. בֵּית שַׁמַּי וּבֵית הִלֵּל מִקְרָא אֶחָד… | בית שמיי או' מרובה מדת הראיה ממדת… |
| 6 | Jerusalem Talmud Chagigah 3:1:1 | Tos. Chagigah (Lieberman) 3:12 | TK 3:12:1 | prose (בירושלמי פ"ג ה"א) | **27** (4w / 16% / 3t) | — | …צְבִיעָה בַּתְּרוּמָה אֲבָל לֹא בַּקּוֹדֶשׁ. הַנּוֹשֵׂא אֶת… | …בצל, בתרומה, אבל לא בקודש. |
| 7 | Chagigah 25b:12 | Tos. Chagigah (Lieberman) 3:30 | TK 3:30:3 | link | **24** (4w / 12% / 3t) | — | …נֶאֱמָנִין לֹא עַל הַקַּנְקַנִּים וְלֹא עַל הַתְּרוּמָה.… | …אבל לא על התרומה, בשעת הגיתות והבדים… |
| 8 | Chagigah 13a:10 | Tos. Chagigah (Lieberman) 2:1 | TK 2:1:2 | link | **22** (3w / 8% / 5t) | — | …הוּא חָכָם מֵבִין מִדַּעְתּוֹ — אִין, אִי… | …היה חכם מבין מדעתו. מעשה ברבן יוחנן… |
| 9 | Chagigah 24a:8 | Tos. Chagigah (Lieberman) 3:10 | TK 3:10:1 | link | **21** (2w / 10% / 6t) | — | …נְגוּבָה מְטַמָּא חֲבֶירְתָּהּ לְטַמֵּא לַקֹּדֶשׁ, אֲבָל לֹא… | …שהיד מטמא את חברתה לטמא בקודש דברי… |
| 10 | Chagigah 21a:1 | Tos. Chagigah (Lieberman) 3:4 | TK 3:4:1 | link | **20** (2w / 22% / 1t) | -1 (2→20) | …לַקֹּדֶשׁ, אֲבָל לֹא לִתְרוּמָה. | …בתרומה, אבל לא בקדש. בקדש נותן לתוך… |

## 7. Sample — 5 Low-Scoring Rejected Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Chagigah 7a:2 | Tos. Chagigah (Lieberman) 1:4 | TK 1:4:9 | link | **5** (0w / 0% / 3t) | — | …אֲבָל יֵשׁ לוֹ שִׁיעוּר — לְמַטָּה, עַד… | …ושמחה. יש בראיה מה שאין בשתיהן, ראיה… |
| 2 | Jerusalem Talmud Chagigah 1:2:4 | Tos. Chagigah (Lieberman) 1:1 | TK 1:1:1 | prose (בירושלמי פ"א ה"ב) | **5** (0w / 0% / 3t) | — | …וְעוֹד מִן הָדָא דְּאָמַר רִבִּי לָא בְשֵׁם… | …פטור מן הראיה, שנ' ובאת שמה והבאתם… |
| 3 | Chagigah 15a:7 | Tos. Chagigah (Lieberman) 2:3 | TK 2:3:2 | link | **3** (0w / 0% / 2t) | — | …נְפַק אַחֵר לְתַרְבּוּת רָעָה. נְפַק, אַשְׁכַּח זוֹנָה… | …זומא אחר ור' עקיבא. אחד הציץ ומת,… |
| 4 | Chagigah 15b:2 | Tos. Chagigah (Lieberman) 2:3 | TK 2:3:7 | link | **3** (0w / 0% / 2t) | — | עַיְּילֵיהּ לְבֵי כְנִישְׁתָּא אַחֲרִיתִי, עַד דְּעַיְּילֵיהּ לִתְלֵיסַר… | …ואחד עלה בשלום וירד בשלום. בן עזיי… |
| 5 | Chagigah 2b:3 | Tos. Chagigah (Lieberman) 1:1 | TK 1:1:2 | link | **3** (0w / 0% / 2t) | — | …דֵעָה, אַף חֵרֵשׁ — דְּלָאו בַּר דֵּעָה… | …יהודה אף הסומא, שנאמ' יראה, פרט לסומא.… |
