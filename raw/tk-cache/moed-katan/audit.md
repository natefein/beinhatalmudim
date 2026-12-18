# Tosefta Kifshutah Precision Audit — Moed Katan (D-032)

## 1. Corpus & Extraction Summary
- **TK Book:** Tosefta Kifshutah on Moed Katan (**89** non-empty DH comments)
- **Raw Sefaria `/api/links/` (same tractate):** **63** Bavli · **19** Yerushalmi
- **Prose-recovered Yerushalmi citations:** **25** total (**8** new beyond `/api/links/` on the same DH)
- **Cross-tractate catalog links (audit only):** **16** Bavli · **4** Yerushalmi
- **Non-catalog Talmud links (audit only):** **33**

## 2. D-032 Locked Acceptance Results (Post-`±1` Snapping)
- **Deduplicated Talmud → Tosefta (Lieberman) candidates:** **81** (already in baseline: **26** [Sefaria: **26**, Yefeh Einayim: **0**]; net-new: **55**)
- **Accepted Talmud → Tosefta (`score >= 28`):** **17** (**10** Bavli · **7** Yerushalmi)
  - `±1` snapped among accepted: **2** (**1** rescued from `< 28`)
- **Accepted Two-Hop Bavli ↔ Yerushalmi (High):** **1** pairs (**2** bidirectional entries; out of **15** net-new / **27** total co-cited pairs; already in baseline: **12** [Sefaria: **12**, Yefeh Einayim: **0**])

## 3. Accepted Two-Hop Bavli ↔ Yerushalmi Pairs
| # | Bavli Ref | Yerushalmi Ref | Via TK | Score (pw / ov / sh) | Bavli Hebrew | Yerushalmi Hebrew |
|---|---|---|---|---|---|---|
| 1 | Moed Katan 7a:13 | Jerusalem Talmud Moed Katan 1:5:1 | TK 1:8:2 | **77** (11w / 50% / 9t) | …תַּנְיָא, רַבִּי מֵאִיר אוֹמֵר: רוֹאִין אֶת הַנְּגָעִים… | משנה: רִבִּי מֵאִיר אוֹמֵר רוֹאִין אֶת הַנְּגָעִים… |

## 4. `Tosefta Moed Katan (Lieberman)` English Coverage & License
- Non-empty Hebrew halakhot: **29** · English: **0** (**0%**)
- Hebrew edition: The Tosefta according to to codex Vienna. Third Augmented Edition, JTS 2001 (CC-BY)

## 5. Sample — Top 10 Accepted Talmud → Tosefta Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Moed Katan 20a:6 | Tos. Moed Katan (Lieberman) 2:9 | TK 2:9:1 | link | **77** (11w / 48% / 11t) | — | …קִיֵּים כְּפִיַּית הַמִּטָּה שְׁלֹשָׁה יָמִים קוֹדֶם הָרֶגֶל… | …שקיים כפיית המטה שלשה ימים קודם לרגל,… |
| 2 | Moed Katan 12a:9 | Tos. Moed Katan (Lieberman) 2:11 | TK 2:11:2 | link | **74** (10w / 48% / 12t) | — | …זָכָר בִּשְׁבִיל שֶׁלֹּא תִּצְטַנֵּן, וּשְׁאָר כׇּל הַבְּהֵמוֹת… | …אותה בשביל שלא תצטנן, ושאר כל הבהמות… |
| 3 | Jerusalem Talmud Moed Katan 3:5:3-10 | Tos. Moed Katan (Lieberman) 2:6 | TK 2:6:2 | link | **63** (9w / 32% / 13t) | — | …לְשִׁבְעָה. הַקּוֹבֵר אֶת מֵתוֹ שְׁלֹשֶׁת יָמִים קוֹדֶם… | הקובר את מתו שני ימים קודם הרגל,… |
| 4 | Moed Katan 11a:1 | Tos. Moed Katan (Lieberman) 1:12 | TK 1:12:1 | link | **53** (6w / 33% / 11t) | — | …וְלוֹקְחִים בְּהֵמָה, עֲבָדִים וּשְׁפָחוֹת, בָּתִּים, שָׂדוֹת וּכְרָמִים,… | …וכרמים, בהמה, עבדים ושפחות, מפני שהוא כמציל… |
| 5 | Moed Katan 25a:2 | Tos. Moed Katan (Lieberman) 2:17 | TK 2:17:1 | link | **50** (6w / 27% / 10t) | — | …הַכֹּל קוֹרְעִין עָלָיו, וְהַכֹּל חוֹלְצִין עָלָיו, וְהַכֹּל… | …הכל קורעין, והכל חולצין, והכל סופדין, והכל… |
| 6 | Jerusalem Talmud Moed Katan 3:5:5 | Tos. Moed Katan (Lieberman) 2:7 | TK 2:7:1 | prose (ובירושלמי פ"ג ה"ה) | **49** (7w / 19% / 15t) | — | …בְּתוֹךְ הָרֶגֶל מוֹנֶה שִׁבְעָה לְאַחַר הָרֶגֶל. שְׁלֹשָׁה… | …מתוך הרגל, מונה שבעה אחר הרגל, ארבעה… |
| 7 | Moed Katan 20a:7 | Tos. Moed Katan (Lieberman) 2:9 | TK 2:9:1 | link | **48** (6w / 26% / 9t) | -1 (31→48) | …אוֹמְרִים: שְׁלֹשָׁה יָמִים, וּבֵית הִלֵּל אוֹמְרִים: אֲפִילּוּ… | …או' שלשה ימים, ובית הלל אומ' אפי'… |
| 8 | Jerusalem Talmud Moed Katan 1:5:1 | Tos. Moed Katan (Lieberman) 1:8 | TK 1:8:2 | prose (בירושלמי פ"א ה"ה) | **46** (7w / 22% / 7t) | — | …אוֹמֵר רוֹאִין אֶת הַנְּגָעִים לְהָקֵל אֲבָל לֹא… | רואין את הנגעים להקל, אבל לא להחמיר… |
| 9 | Jerusalem Talmud Moed Katan 3:5:3-10 | Tos. Moed Katan (Lieberman) 2:8 | TK 2:8:1 | link | **46** (6w / 20% / 13t) | — | …שְׁמוֹנַת יָמִים קוֹדֶם לָרֶגֶל בָּטְלוּ מִמֶּנּוּ גְּזֵירַת… | שמנה ימים קודם לרגל, מספר בערב הרגל,… |
| 10 | Jerusalem Talmud Moed Katan 3:5:5 | Tos. Moed Katan (Lieberman) 2:9 | TK 2:9:1 | prose (בירושלמי פ"ג ה"ה) | **45** (7w / 11% / 16t) | — | …שְׁלֹשֶׁת יָמִים קוֹדֶם לָרֶגֶל בָּטְלוּ מִמֶּנּוּ גְּזֵירַת… | …שלשה ימים קודם לרגל, לא יכפה אחר… |

## 6. Sample — 10 Borderline Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Moed Katan 5a:8 | Tos. Moed Katan (Lieberman) 1:3 | TK 1:3:1 | link | **32** (4w / 20% / 5t) | — | וְאֵין חוֹפְרִין בּוֹרוֹת שִׁיחִין וּמְעָרוֹת שֶׁל רַבִּים… | אין חופרין בורות שיחין ומערות במועד, אבל… |
| 2 | Jerusalem Talmud Moed Katan 3:7:2 | Tos. Moed Katan (Lieberman) 2:17 | TK 2:17:1 | prose (בירושלמי פ"ג ה"ז) | **32** (4w / 8% / 9t) | — | …דְתַנֵּי. חָכָם שֶׁמֵּת [הַכֹּל] קְרוֹבָיו וַאֲפִילוּ קֵרוֹבִים… | חכם שמת, הכל קרוביו. הכל קורעין, והכל… |
| 3 | Moed Katan 17b:13 | Tos. Moed Katan (Lieberman) 2:1 | TK 2:1:1 | link | **30** (3w / 30% / 3t) | -1 (0→30) | …רַבָּנַן: כׇּל אֵלּוּ שֶׁאָמְרוּ מוּתָּרִין לְגַלֵּחַ בַּמּוֹעֵד… | כל אילו שאמרו מגלחין במועד, מותר לספר… |
| 4 | Moed Katan 2a:1 | Tos. Moed Katan (Lieberman) 1:2 | TK 1:2:2 | link (sec) | **23** (3w / 13% / 4t) | — | מַשְׁקִין בֵּית הַשְּׁלָחִין בַּמּוֹעֵד וּבַשְּׁבִיעִית, בֵּין מִמַּעְיָין… | …שדה בית השלחין במועד. אילו הן עגיות,… |
| 5 | Jerusalem Talmud Moed Katan 3:1:2-7 | Tos. Moed Katan (Lieberman) 2:2 | TK 2:2:4 | link | **23** (2w / 3% / 17t) | — | …וְהַמְנוּדֶּה שֶׁהִתִּירוּ לוֹ חֲכָמִים. מָה אֲנָן קַיָימִין.… | …אע"פ שהתירו לו לכבס לא יוליך כליו… |
| 6 | Moed Katan 27a:4 | Tos. Moed Katan (Lieberman) 2:9 | TK 2:9:1 (+1) | link | **22** (3w / 9% / 5t) | — | …שֶׁאֵין לוֹ לֵישֵׁב אֶלָּא יוֹם אֶחָד —… | …נשתייר לו אלא יום אחד בלבד. אבל… |
| 7 | Moed Katan 13b:1 | Tos. Moed Katan (Lieberman) 2:2 | TK 2:2:2 | link | **21** (3w / 6% / 5t) | — | …מְבִיאָן בְּצִנְעָה בְּתוֹךְ בֵּיתוֹ. | …הוא בצנעה בתוך ביתו. וכשם שאסור לספר,… |
| 8 | Jerusalem Talmud Moed Katan 1:2:2 | Tos. Moed Katan (Lieberman) 1:1 | TK 1:1:4 | link (sec) | **21** (3w / 3% / 6t) | — | …רִבִּי לָעְזָר בֶּן עֲזַרְיָה אָמַר. אֵין זֶבֶל… | …ר' לעזר בן עזריה או' אין משקין… |
| 9 | Moed Katan 17b:15 | Tos. Moed Katan (Lieberman) 2:1 | TK 2:1:2 | link | **20** (3w / 13% / 2t) | — | …אִירְיָא כׇּל אֵלּוּ שֶׁאָמְרוּ, אֲפִילּוּ כּוּלֵּי עָלְמָא… | כל אילו שאמרו מגלחין במועד, מותר לספר… |
| 10 | Moed Katan 13a:11 | Tos. Moed Katan (Lieberman) 1:7 | TK 1:7:1 | link | **20** (2w / 11% / 5t) | — | …הַגּוֹהֶה לִרְשׁוּת הָרַבִּים — סוֹתֵר וּבוֹנֶה כְּדַרְכּוֹ… | …גוהה לרשות הרבים, סותרו ובונה אותו, מפני… |

## 7. Sample — 5 Low-Scoring Rejected Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Jerusalem Talmud Moed Katan 2:3:4 | Tos. Moed Katan (Lieberman) 1:2 | TK 1:2:5 | link (sec) | **5** (0w / 0% / 3t) | — | …מָמָל. אִילּוּ הָיָה לִי מִי שֶׁיִימָנֶה עִמִּי… | …במועד. אילו הן עגיות, אילו בדידין שבעיקרי… |
| 2 | Jerusalem Talmud Moed Katan 2:4:2 | Tos. Moed Katan (Lieberman) 2:2 | TK 2:2:4 | prose (בירושלמי ה"ד,) | **5** (0w / 0% / 3t) | — | …אַתְּ לוֹ שֶׁלֹּא יִבְנֶה אַף הוּא אֵינוֹ… | …שהתירו לו לכבס לא יוליך כליו לכובס,… |
| 3 | Jerusalem Talmud Moed Katan 2:5:2 | Tos. Moed Katan (Lieberman) 1:11 | TK 1:11:2 | prose (ירושלמי ספ"ב,) | **5** (0w / 0% / 3t) | — | …יְאַבֵּד דָּבָר מְמוּעָט וְאַל יְאַבֵּד דָּבָר מְרובֶּה.… | …במועד. דבר האבד עושין אותו במועד, דבר… |
| 4 | Moed Katan 14b:5 | Tos. Moed Katan (Lieberman) 1:2 | TK 1:2:1 | link (sec) | **3** (0w / 0% / 2t) | — | …כׇּל אֵלּוּ שֶׁאָמְרוּ מוּתָּר לְגַלֵּחַ בַּמּוֹעֵד —… | …במועד. אילו הן עגיות, אילו בדידין שבעיקרי… |
| 5 | Moed Katan 8b:5 | Tos. Moed Katan (Lieberman) 1:9 | TK 1:9:2 | link | **3** (0w / 0% / 2t) | — | …יְהוּדָה: זוֹ בָּקִיעַ. וְהָתַנְיָא: הַנִּבְרֶכֶת וְהַבָּקִיעַ! אָמַר… | …בה. זו היא נברכה וזו היא בקיע.… |
