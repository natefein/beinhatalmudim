# Tosefta Kifshutah Precision Audit — Berakhot (D-032)

## 1. Corpus & Extraction Summary
- **TK Book:** Tosefta Kifshutah on Berakhot (**610** non-empty DH comments)
- **Raw Sefaria `/api/links/` (same tractate):** **134** Bavli · **32** Yerushalmi
- **Prose-recovered Yerushalmi citations:** **34** total (**23** new beyond `/api/links/` on the same DH)
- **Cross-tractate catalog links (audit only):** **74** Bavli · **14** Yerushalmi
- **Non-catalog Talmud links (audit only):** **136**

## 2. D-032 Locked Acceptance Results (Post-`±1` Snapping)
- **Deduplicated Talmud → Tosefta (Lieberman) candidates:** **179** (already in baseline: **48** [Sefaria: **48**, Yefeh Einayim: **0**]; net-new: **131**)
- **Accepted Talmud → Tosefta (`score >= 28`):** **31** (**19** Bavli · **12** Yerushalmi)
  - `±1` snapped among accepted: **6** (**4** rescued from `< 28`)
- **Accepted Two-Hop Bavli ↔ Yerushalmi (High):** **1** pairs (**2** bidirectional entries; out of **35** net-new / **40** total co-cited pairs; already in baseline: **5** [Sefaria: **5**, Yefeh Einayim: **0**])

## 3. Accepted Two-Hop Bavli ↔ Yerushalmi Pairs
| # | Bavli Ref | Yerushalmi Ref | Via TK | Score (pw / ov / sh) | Bavli Hebrew | Yerushalmi Hebrew |
|---|---|---|---|---|---|---|
| 1 | Berakhot 29a:13 | Jerusalem Talmud Berakhot 4:4:1 | TK 3:7:1 | **47** (7w / 21% / 8t) | …תַעֲנֶה. בָּרוּךְ אַתָּה ה׳ שׁוֹמֵעַ תְּפִלָּה״. | …לְפָנֶיךָ. בָּרוּךְ אַתָּה יי שׁוֹמֵעַ תְּפִילָּה וְתַחֲנוּנִים. |

## 4. `Tosefta Berakhot (Lieberman)` English Coverage & License
- Non-empty Hebrew halakhot: **140** · English: **2** (**1.4%**)
- Hebrew edition: The Tosefta according to to codex Vienna. Third Augmented Edition, JTS 2001 (CC-BY)

## 5. Sample — Top 10 Accepted Talmud → Tosefta Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Berakhot 12b:26 | Tos. Berakhot (Lieberman) 1:10 | TK 1:10:6 | link | **96** (39w / 78% / 26t) | — | …נֶאֱמַר ״הִנֵּה יָמִים בָּאִים נְאֻם ה׳ וְלֹא… | …לכן הנה ימים [באים] נאם ה' ולא… |
| 2 | Jerusalem Talmud Berakhot 8:1:1 | Tos. Berakhot (Lieberman) 5:25 | TK 5:25:1 | link | **96** (24w / 77% / 11t) | -1 (75→96) | …הַיַּיִן. וּבֵית הִלֵּל אוֹמְרִים מְבָרֵךְ עַל הַיַּיִן… | …בא. ובית הלל אומ' מברך על היין… |
| 3 | Jerusalem Talmud Berakhot 4:1:1 | Tos. Berakhot (Lieberman) 3:1 | TK 3:1:3 | prose (ירושלמי פ"ד ה"א) | **82** (12w / 50% / 10t) | — | משנה: תְּפִילַּת הַשַּׁחַר עַד חַצּוֹת. רִבִּי יְהוּדָה… | …אמרו תפלת השחר עד חצות, שכן תמיד… |
| 4 | Berakhot 48b:6 | Tos. Berakhot (Lieberman) 6:1 | TK 6:1:2 | link | **79** (21w / 44% / 20t) | — | …נָפְקָא. ״עַל הָאָרֶץ״ — זוֹ בִּרְכַּת הָאָרֶץ,… | …ראשנה. על הארץ, זו ברכת הארץ. הטובה,… |
| 5 | Berakhot 31a:5 | Tos. Berakhot (Lieberman) 3:21 | TK 3:21:3 | link | **73** (9w / 64% / 6t) | — | …רַבָּנַן: אֵין עוֹמְדִין לְהִתְפַּלֵּל לֹא מִתּוֹךְ דִּין,… | אין עומדין להתפלל לא מתוך סיחה ולא… |
| 6 | Berakhot 41a:4 | Tos. Berakhot (Lieberman) 4:13 | TK 4:13:2 | link | **63** (9w / 50% / 4t) | +1 (41→63) | …— מְבָרֵךְ עַל הַצְּנוֹן וּפוֹטֵר אֶת הַזַּיִת. | …ונובלות, מברך על הצנון ופוטר את הנובלות. |
| 7 | Jerusalem Talmud Berakhot 8:8:7 | Tos. Berakhot (Lieberman) 5:21 | TK 5:21:1 | link | **57** (7w / 44% / 7t) | — | …[בַּשֵּׁם אֵין עוֹנִין אַחֲרָיו אָמֵן]. אָמַר רִבִּי… | …השם אין עונין אחריו אמן, עד שישמע… |
| 8 | Berakhot 49a:10 | Tos. Berakhot (Lieberman) 3:13 | TK 3:13:6 | link | **53** (4w / 67% / 4t) | — | ״מְקַדֵּשׁ הַשַּׁבָּת וְיִשְׂרָאֵל וְהַזְּמַנִּים״! — חוּץ מִזּוֹ. | …ברוך מקדש השבת וישראל והזמנים. |
| 9 | Berakhot 40b:3 | Tos. Berakhot (Lieberman) 4:5 | TK 4:5:3 | link | **49** (7w / 18% / 10t) | — | …רַבִּי יוֹסֵי אוֹמֵר: כׇּל הַמְשַׁנֶּה מִמַּטְבֵּעַ שֶׁטָּבְעוּ… | …ר' יוסי או' כל המשנה ממטבע (ר')… |
| 10 | Jerusalem Talmud Berakhot 6:8:2 | Tos. Berakhot (Lieberman) 4:20 | TK 4:20:2 | link | **48** (8w / 29% / 4t) | — | …בְּמַעֲרָבָהּ צָרִיךְ לְבָרֵךְ. אַבָּא בַּר רַב חוּנָא… | …אין צריך לברך למפרע. וכשהוא חוזר אין… |

## 6. Sample — 10 Borderline Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Berakhot 41b:6 | Tos. Berakhot (Lieberman) 5:12 | TK 5:12:3 | link | **27** (3w / 21% / 4t) | — | …אֶלָּא פַּת הַבָּאָה בְּכִסָנִין בִּלְבַד. וּפְלִיגָא דְּרַבִּי… | …יהודה פת הבאה בכיסנין לאחר המזון, טעונה… |
| 2 | Berakhot 36a:5 | Tos. Berakhot (Lieberman) 4:4 | TK 4:4:4 | link (sec) | **27** (2w / 25% / 5t) | — | …״בּוֹרֵא פְּרִי הָאֲדָמָה״, וְרַב נַחְמָן אָמַר: ״שֶׁהַכֹּל… | …בורא פרי האדמה. ר' יהודה או', ברוך… |
| 3 | Jerusalem Talmud Berakhot 8:1:1 | Tos. Berakhot (Lieberman) 3:13 | TK 3:13:4 | prose (ירושלמי רפ"ח) | **26** (4w / 13% / 4t) | — | …שַׁמַּאי וּבֵית הִלֵּל בִּסְעוּדָה. בֵּית שַׁמַּאי אוֹמְרִים… | …עשר(ה). ובית הלל או' מתפלל תשע. יום… |
| 4 | Berakhot 14a:2 | Tos. Berakhot (Lieberman) 2:3 | TK 2:3:2 | link (sec) | **26** (3w / 25% / 2t) | — | …הָכִי: הַקּוֹרֵא אֶת שְׁמַע וּפָגַע בּוֹ רַבּוֹ… | הקורא את שמע למפרע לא יצא. וכן… |
| 5 | Berakhot 25a:6 | Tos. Berakhot (Lieberman) 2:16 | TK 2:16:2 | link | **26** (3w / 5% / 9t) | — | …— מַרְחִיק אַרְבַּע אַמּוֹת מִמְּקוֹם הָרֵיחַ, וְקוֹרֵא… | …זה מרחיק ארבע אמות וקורא. שלפני המטה,… |
| 6 | Jerusalem Talmud Berakhot 4:1:33 | Tos. Berakhot (Lieberman) 1:2 | TK 1:2:14 | prose (בירושלמי פ"ד ה"א) | **26** (3w / 5% / 9t) | — | …רִבִּי אֶלְעָזָר בֶּן עֲזַרְיָה לִפְנֵי חֲכָמִים בְּכֶרֶם… | …ר' אלעזר בן עזריה, והגיע זמן קרית… |
| 7 | Berakhot 29a:13 | Tos. Berakhot (Lieberman) 3:7 | TK 3:7:1 | link | **25** (4w / 6% / 5t) | — | …״הֲבִינֵנוּ ה׳ אֱלֹהֵינוּ לָדַעַת דְּרָכֶיךָ, וּמוֹל אֶת… | …מלפניך ה' אלהינו שתתן לכל אחד ואחד… |
| 8 | Berakhot 16a:18 | Tos. Berakhot (Lieberman) 5:24 | TK 5:24:1 | link | **25** (3w / 9% / 7t) | — | …מְלָאכָה אֵצֶל בַּעַל הַבַּיִת — קוֹרִין קְרִיאַת… | …עושין אצל בעל הבית, הרי אילו מברכין… |
| 9 | Berakhot 59a:14 | Tos. Berakhot (Lieberman) 6:6 | TK 6:6:5 | link | **24** (3w / 16% / 4t) | — | …אוֹמֵר: ״בָּרוּךְ … עוֹשֵׂה בְרֵאשִׁית״. אִימַּתִּי? אָמַר… | …או' ברוך עושה בראשית. ר' יודה או'… |
| 10 | Berakhot 58b:10 | Tos. Berakhot (Lieberman) 6:4 | TK 6:4:1 | link | **24** (2w / 15% / 6t) | — | …אוֹמֵר: ״בָּרוּךְ … שֶׁכָּכָה לוֹ בְּעוֹלָמוֹ״. | …או' ברוך מי שככה לו בריות נאות. |

## 7. Sample — 5 Low-Scoring Rejected Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Berakhot 41b:7 | Tos. Berakhot (Lieberman) 4:14 | TK 4:14:2 | link | **3** (0w / 0% / 2t) | — | …לְאַחֲרֵיהֶם. לְאַחַר הַסְּעוּדָה — טְעוּנִים בְּרָכָה בֵּין… | …המליח לאחר המזון, טעונה ברכה לפניה ולאחריה.… |
| 2 | Berakhot 49a:15 | Tos. Berakhot (Lieberman) 3:9 | TK 3:9:5 | link | **3** (0w / 0% / 2t) | — | …רַב: לֹא אָמַר בְּרִית וְתוֹרָה וּמַלְכוּת —… | …אם לא אמר מחזירין אותו [ר' יוסי… |
| 3 | Berakhot 50a:9 | Tos. Berakhot (Lieberman) 4:4 | TK 4:4:8 | link (sec) | **3** (0w / 0% / 2t) | — | …שֶׁהוּא מְבָרֵךְ, כָּךְ עוֹנִין אַחֲרָיו: ״בָּרוּךְ ה׳… | …תרגומה, מברך עליהן בורא מיני כסנין. על… |
| 4 | Berakhot 7a:8 | Tos. Berakhot (Lieberman) 1:1 | TK 1:1:8 | link | **3** (0w / 0% / 2t) | — | …לְכַוֵּין אוֹתָהּ שָׁעָה, חוּץ מִבִּלְעָם הָרָשָׁע, דִּכְתִיב… | …קורא אותה שתי פעמים בלילה, אחת עד… |
| 5 | Jerusalem Talmud Berakhot 7:3:2 | Tos. Berakhot (Lieberman) 3:10 | TK 3:10:7 | link | **3** (0w / 0% / 2t) | — | …בָּרְכוּ אֵין תּוֹפְסִין אוֹתוֹ עַל כַּךְ. וְהַנּוֹקְדָּנִין… | …אמ' אין מחזירין אותו. וכל שיש בו… |
