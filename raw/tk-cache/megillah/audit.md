# Tosefta Kifshutah Precision Audit — Megillah (D-032)

## 1. Corpus & Extraction Summary
- **TK Book:** Tosefta Kifshutah on Megillah (**241** non-empty DH comments)
- **Raw Sefaria `/api/links/` (same tractate):** **105** Bavli · **29** Yerushalmi
- **Prose-recovered Yerushalmi citations:** **50** total (**28** new beyond `/api/links/` on the same DH)
- **Cross-tractate catalog links (audit only):** **45** Bavli · **7** Yerushalmi
- **Non-catalog Talmud links (audit only):** **125**

## 2. D-032 Locked Acceptance Results (Post-`±1` Snapping)
- **Deduplicated Talmud → Tosefta (Lieberman) candidates:** **144** (already in baseline: **67**; net-new: **77**)
- **Accepted Talmud → Tosefta (`score >= 28`):** **23** (**18** Bavli · **5** Yerushalmi)
  - `±1` snapped among accepted: **4** (**3** rescued from `< 28`)
- **Accepted Two-Hop Bavli ↔ Yerushalmi (High):** **1** pairs (**2** bidirectional entries; out of **24** net-new / **38** total co-cited pairs)

## 3. Accepted Two-Hop Bavli ↔ Yerushalmi Pairs
| # | Bavli Ref | Yerushalmi Ref | Via TK | Score (pw / ov / sh) | Bavli Hebrew | Yerushalmi Hebrew |
|---|---|---|---|---|---|---|
| 1 | Megillah 26a:4 | Jerusalem Talmud Megillah 3:1:1 | TK 2:12:1 | **45** (6w / 26% / 7t) | גְּמָ׳ בְּנֵי הָעִיר שֶׁמָּכְרוּ רְחוֹבָהּ שֶׁל עִיר.… | משנה: בְּנֵי הָעִיר שֶׁמָּכְרוּ רְחוֹבָהּ שֶׁל עִיר… |

## 4. `Tosefta Megillah (Lieberman)` English Coverage & License
- Non-empty Hebrew halakhot: **80** · English: **1** (**1.3%**)
- Hebrew edition: The Tosefta according to to codex Vienna. Third Augmented Edition, JTS 2001 (CC-BY)

## 5. Sample — Top 10 Accepted Talmud → Tosefta Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Megillah 20a:5 | Tos. Megillah (Lieberman) 2:8 | TK 2:8:1 | link | **84** (9w / 75% / 11t) | +1 (70→84) | …יְהוּדָה, אָמְרוּ לוֹ: אֵין מְבִיאִין רְאָיָה מִן… | …דבר, אמרו לו אין מביאין ראיה מן… |
| 2 | Megillah 2a:3 | Tos. Megillah (Lieberman) 1:2 | TK 1:2:2 (+1) | link (sec) | **83** (14w / 52% / 13t) | — | …— כְּפָרִים מַקְדִּימִין לְיוֹם הַכְּנִיסָה, וַעֲיָירוֹת גְּדוֹלוֹת… | …בשבת, כפרים מקדימין ליום הכניסה, ועיירות גדולות… |
| 3 | Megillah 24b:4 | Tos. Megillah (Lieberman) 3:28 | TK 3:28:1 (+1) | link (sec) | **79** (10w / 59% / 11t) | — | סוֹמֵא פּוֹרֵס עַל שְׁמַע וְכוּ׳. תַּנְיָא, אָמְרוּ… | סומא פורס על שמע ומתרגם, ר' יהודה… |
| 4 | Megillah 29b:18 | Tos. Megillah (Lieberman) 3:4 | TK 3:4:4 | link | **76** (9w / 64% / 8t) | — | …לָהּ, בֵּין מִלְּפָנֶיהָ וּבֵין מִלְּאַחֲרֶיהָ — קוֹרִין… | …לאדר, בין מלפניה בין מלאחריה, קורין אותה… |
| 5 | Jerusalem Talmud Megillah 1:3:1 | Tos. Megillah (Lieberman) 1:2 | TK 1:2:2 | prose (ירושלמי פ"א ה"ג) | **75** (15w / 37% / 14t) | — | …חוֹמָה קוֹרִין בּוֹ בַּיּוֹם. חָל לִהְיוֹת בַּשַּׁבָּת… | …אבל קורין עמהן בו ביום. חל להיות… |
| 6 | Megillah 24b:8 | Tos. Megillah (Lieberman) 3:29 | TK 3:29:1 | link | **63** (9w / 39% / 8t) | -1 (27→63) | …סְטֵיס לֹא יִשָּׂא אֶת כַּפָּיו, מִפְּנֵי שֶׁהָעָם… | …זה לא ישא את כפיו, שהעם מסתכלין… |
| 7 | Megillah 30a:9 | Tos. Megillah (Lieberman) 3:4 | TK 3:4:4 | link | **56** (6w / 55% / 5t) | — | …— קוֹרִין אוֹתָהּ וְכוֹפְלִין אוֹתָהּ. | …מלאחריה, קורין אותה וחוזרין וכופלין אותה. וכן… |
| 8 | Megillah 19a:13 | Tos. Megillah (Lieberman) 2:9 | TK 2:9:3 | link | **53** (7w / 37% / 7t) | — | …דְּאָמַר מֵ״אַחַר הַדְּבָרִים הָאֵלֶּה״ — תּוֹקְפּוֹ שֶׁל… | …או' מאחר הדברים האלה, ר' שמעון בן… |
| 9 | Megillah 28b:4 | Tos. Megillah (Lieberman) 2:18 | TK 2:18:1 | link | **53** (7w / 37% / 7t) | — | …כֵן, אֵין נוֹהֲגִין בָּהֶן קַלּוּת רֹאשׁ. וּמַאי… | …כנסיות, אין נוהגין בהן קלות ראש, לא… |
| 10 | Megillah 31b:2 | Tos. Megillah (Lieberman) 3:9 | TK 3:9:2 | link | **50** (6w / 40% / 6t) | — | …תַּנְיָא, אֲחֵרִים אוֹמְרִים: ״וְאִם לֹא תִשְׁמְעוּ לִי״,… | …באב, אחרים אומ', ואם לא תשמעו לי. |

## 6. Sample — 10 Borderline Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Megillah 30a:22 | Tos. Megillah (Lieberman) 3:4 | TK 3:4:5 | link | **32** (4w / 21% / 5t) | +1 (5→32) | …אֵיזוֹ הִיא שַׁבָּת שְׁלִישִׁית — כֹּל שֶׁסְּמוּכָה… | …זו היא שבת רביעית, כל שראש חדש… |
| 2 | Megillah 26a:8 | Tos. Megillah (Lieberman) 2:17 | TK 2:17:1 | link | **31** (4w / 15% / 6t) | — | …רַבִּי יְהוּדָה: מַעֲשֶׂה בְּבֵית הַכְּנֶסֶת שֶׁל טוּרְסִיִּים… | …ר' יהודה מעשה בר' לעזר בי ר'… |
| 3 | Megillah 9b:18 | Tos. Megillah (Lieberman) 1:17 | TK 1:17:1 | link | **31** (4w / 22% / 4t) | +1 (6→31) | מַתְנִי׳ אֵין בֵּין שִׁילֹה לִירוּשָׁלַיִם, אֶלָּא שֶׁבְּשִׁילֹה… | אין בין במת יחיד לבמת צבור, אלא… |
| 4 | Megillah 27a:20 | Tos. Megillah (Lieberman) 2:12 | TK 2:12:3 | link | **29** (4w / 14% / 5t) | — | …אַנְשֵׁי הָעִיר, אֲבָל הִתְנוּ שִׁבְעָה טוֹבֵי הָעִיר… | …אותה העיר, אבל אם התנו עמהן פרנסי… |
| 5 | Jerusalem Talmud Megillah 1:10:1 | Tos. Megillah (Lieberman) 1:14 | TK 1:14:1 | prose (בירושלמי פ"א ה"י) | **26** (4w / 15% / 3t) | — | משנה: אֵין בֵּין כֹּהֵן מָשׁוּחַ בְּשֶׁמֶן הַמִּשְׁחָה… | אין בין זב הרואה שתי ראיות לרואה… |
| 6 | Jerusalem Talmud Megillah 4:5:3 | Tos. Megillah (Lieberman) 3:17 | TK 3:17:2 | link | **24** (3w / 6% / 7t) | — | …פְסוּקִים קוֹרֵא אֶת כּוּלָּהּ. לֹא עָשָׁה כֵן… | …זה קורא את כולה. היתה פרשה של… |
| 7 | Megillah 9a:2 | Tos. Megillah (Lieberman) 2:6 | TK 2:6:3 | link | **22** (3w / 11% / 4t) | — | …אַשּׁוּרִית עַל הַסֵּפֶר בִּדְיוֹ! | …עברי, על הספר, בדיו. |
| 8 | Jerusalem Talmud Megillah 4:1:4 | Tos. Megillah (Lieberman) 3:21 | TK 3:21:1 (+1) | prose (בירושלמי פ"ד ה"א) | **21** (4w / 4% / 3t) | — | …שֶׁנִּיתְנָה עַל יְדֵי סִרְסוּר כָּךְ אָנוּ צְרִיכִין… | …מתרגם על ידי גדול, אבל אין כבודו… |
| 9 | Megillah 28b:9 | Tos. Megillah (Lieberman) 2:18 | TK 2:18:5 | link | **21** (3w / 11% / 3t) | — | …בָּהֶן הֶסְפֵּד שֶׁל רַבִּים. הֵיכִי דָּמֵי הֶסְפֵּידָא… | …בהן, הספד של רבים יוספד בהן. אמ'… |
| 10 | Jerusalem Talmud Megillah 4:5:3 | Tos. Megillah (Lieberman) 3:18 | TK 3:18:4 | link | **21** (3w / 4% / 6t) | -1 (2→21) | …פְסוּקִים קוֹרֵא אֶת כּוּלָּהּ. לֹא עָשָׁה כֵן… | …זה קורא את כולה. המקצר הרי זה… |

## 7. Sample — 5 Low-Scoring Rejected Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Megillah 18a:15 | Tos. Megillah (Lieberman) 2:6 | TK 2:6:1 | link | **3** (0w / 0% / 2t) | — | …אָמְרַתְּ: קְרָאָהּ בְּכׇל לָשׁוֹן — לֹא יָצָא!… | קראה בלעז, הלעוזות יוצאין ידי חובתן, קראה… |
| 2 | Megillah 18a:19 | Tos. Megillah (Lieberman) 2:5 | TK 2:5:1 | link | **3** (0w / 0% / 2t) | — | הָא לָא דָּמְיָא אֶלָּא לְהָא: גִּיפְּטִית לְגִיפְּטִים,… | …פה לא יצא ידי חובתו, אמ' ר'… |
| 3 | Megillah 20b:13 | Tos. Megillah (Lieberman) 3:7 | TK 3:7:1 | link (sec) | **3** (0w / 0% / 2t) | — | …דִּכְתִיב: ״בַּיּוֹם הַזֶּה יְכַפֵּר עֲלֵיכֶם״. | ביום הכפורים, קורין אחרי מות, ומפטירין בעשור… |
| 4 | Megillah 27a:5 | Tos. Megillah (Lieberman) 2:13 | TK 2:13:4 | link | **3** (0w / 0% / 2t) | — | אֲבָל מָכְרוּ תּוֹרָה לֹא יִקְחוּ סְפָרִים וְכוּ׳.… | …הדיוט, אבל משאיל אדם מטפחתו לספר, וחוזר… |
| 5 | Megillah 2a:19 | Tos. Megillah (Lieberman) 3:8 | TK 3:8:3 | link | **3** (0w / 0% / 2t) | — | …אֵין קוֹרִין אוֹתָהּ אֶלָּא בִּזְמַנָּהּ. | …חג, קורין דבר אל בני ישראל לאמר… |
