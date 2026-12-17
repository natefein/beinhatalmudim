# Tosefta Kifshutah Precision Audit — Taanit (D-032)

## 1. Corpus & Extraction Summary
- **TK Book:** Tosefta Kifshutah on Taanit (**185** non-empty DH comments)
- **Raw Sefaria `/api/links/` (same tractate):** **113** Bavli · **17** Yerushalmi
- **Prose-recovered Yerushalmi citations:** **35** total (**22** new beyond `/api/links/` on the same DH)
- **Cross-tractate catalog links (audit only):** **32** Bavli · **7** Yerushalmi
- **Non-catalog Talmud links (audit only):** **63**

## 2. D-032 Locked Acceptance Results (Post-`±1` Snapping)
- **Deduplicated Talmud → Tosefta (Lieberman) candidates:** **138** (already in baseline: **51**; net-new: **87**)
- **Accepted Talmud → Tosefta (`score >= 28`):** **36** (**26** Bavli · **10** Yerushalmi)
  - `±1` snapped among accepted: **12** (**8** rescued from `< 28`)
- **Accepted Two-Hop Bavli ↔ Yerushalmi (High):** **3** pairs (**6** bidirectional entries; out of **38** net-new / **47** total co-cited pairs)

## 3. Accepted Two-Hop Bavli ↔ Yerushalmi Pairs
| # | Bavli Ref | Yerushalmi Ref | Via TK | Score (pw / ov / sh) | Bavli Hebrew | Yerushalmi Hebrew |
|---|---|---|---|---|---|---|
| 1 | Taanit 26b:7 | Jerusalem Talmud Taanit 4:1:1 | TK 3:1:3 | **63** (8w / 42% / 9t) | …כֹּהֲנִים נוֹשְׂאִין אֶת כַּפֵּיהֶם כּוּ׳. תַּעֲנִיּוֹת וּמַעֲמָדוֹת… | …הַכֹּהֲנִים נוֹשְׂאִין אֶת כַּפֵּיהֶם אַרְבָּעָה פְּעָמִים בַּיוֹם… |
| 2 | Taanit 27b:10 | Jerusalem Talmud Taanit 4:3:1 | TK 3:4:2 | **46** (7w / 22% / 7t) | בַּיּוֹם הָרִאשׁוֹן ״בְּרֵאשִׁית״ וִ״יהִי רָקִיעַ״. תָּנָא: ״בְּרֵאשִׁית״… | משנה: בַּיּוֹם הָרִאשׁוֹן קוֹרִין בְּרֵאשִׁית וִיְהִי רָקִיעַ.… |
| 3 | Taanit 6a:4 | Jerusalem Talmud Taanit 1:2:1 | TK 1:1:1 | **44** (6w / 27% / 6t) | …לִצְדָקָה וַיּוֹרֶד לָכֶם גֶּשֶׁם מוֹרֶה וּמַלְקוֹשׁ בָּרִאשׁוֹן״. | …שֶׁנֶּאֱמַר וַיּוֹרֶד לָכֶם גֶּשֶׁם מוֹרֶה וּמַלְקוֹשׁ בָּרִאשׁוֹן: |

## 4. `Tosefta Taanit (Lieberman)` English Coverage & License
- Non-empty Hebrew halakhot: **44** · English: **1** (**2.3%**)
- Hebrew edition: The Tosefta according to to codex Vienna. Third Augmented Edition, JTS 2001 (CC-BY)

## 5. Sample — Top 10 Accepted Talmud → Tosefta Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Taanit 16b:13 | Tos. Taanit (Lieberman) 1:12 | TK 1:12:1 | link | **96** (18w / 78% / 13t) | — | …רַבָּנַן: עַל הָרִאשׁוֹנוֹת הוּא אוֹמֵר ״בָּרוּךְ ה׳… | על הראשונה הוא אומ' ברוך ה' אלהי… |
| 2 | Taanit 16b:14 | Tos. Taanit (Lieberman) 1:13 | TK 1:13:4 | link | **87** (37w / 60% / 35t) | — | …חֲנַנְיָה בֶּן תְּרַדְיוֹן בְּסִיכְנִי. וּכְשֶׁבָּא דָּבָר אֵצֶל… | …חנניא בן תרדיון בסיכני. וכשבא דבר אצל… |
| 3 | Taanit 16b:13 | Tos. Taanit (Lieberman) 1:13 | TK 1:13:1 (+1) | link | **83** (37w / 53% / 31t) | — | …וְאוֹמֵר: ״מִי שֶׁעָנָה אֶת אַבְרָהָם בְּהַר הַמּוֹרִיָּה,… | …להם מי שענה את אברהם בהר המוריה… |
| 4 | Taanit 28a:2 | Tos. Taanit (Lieberman) 3:4 | TK 3:4:4 | link | **77** (18w / 39% / 11t) | -1 (59→77) | פָּרָשָׁה גְּדוֹלָה קוֹרִין אוֹתָהּ בִּשְׁנַיִם בַּשַּׁחֲרִית וּבַמּוּסָף.… | …עצים. פרשה גדולה קורין אותה בשנים, וקטנה… |
| 5 | Jerusalem Talmud Taanit 2:1:11 | Tos. Taanit (Lieberman) 1:8 | TK 1:8:1 (+2) | prose (בירושלמי פ"ב ה"א) | **71** (13w / 28% / 15t) | — | …לָעְזָר. הֲכָזֶה יִהְיֶה צוֹם אֶבְחָרֵהוּ אֶלָּא יוֹם… | …וגו' הכזה יהיה צום אבחרהו יום ענות… |
| 6 | Jerusalem Talmud Taanit 4:3:1 | Tos. Taanit (Lieberman) 3:4 | TK 3:4:2 | prose (בירושלמי פ"ד ה"ג) | **68** (14w / 22% / 23t) | — | …צָבָאָם. פָּרָשָׁה גְדוֹלָה קוֹרִין אוֹתָה בִּשְׁנַיִם וְהַקְּטַנָּה… | …עצים. פרשה גדולה קורין אותה בשנים, וקטנה… |
| 7 | Jerusalem Talmud Taanit 1:6:1 | Tos. Taanit (Lieberman) 1:5 | TK 1:5:2 | prose (ירושלמי פ"א ה"ו) | **63** (9w / 32% / 11t) | — | …הַצִּבּוּר. אוֹכְלִין וְשׁוֹתִין מִבְּעוֹד יוֹם וַאֲסוּרִין בִּמְלָאכָה… | …שאמרו אוכלין ושותין מבעוד יום, ואסורין במלאכה,… |
| 8 | Jerusalem Talmud Taanit 1:2:1 | Tos. Taanit (Lieberman) 1:1 | TK 1:1:1 | link | **61** (10w / 21% / 11t) | — | …עַד שֶׁיֵּצֵא נִיסָן שֶׁנֶּאֱמַר וַיּוֹרֶד לָכֶם גֶּשֶׁם… | …עד שיצא ניסן, שנ' ויורד לכם גשם… |
| 9 | Jerusalem Talmud Taanit 3:11:1 | Tos. Taanit (Lieberman) 2:17 | TK 2:17:2 | prose (בירושלמי ספ"ג,) | **60** (8w / 42% / 7t) | — | …הַגָּדוֹל: אֵי זֶהוּ הַלֵּל הַגָּדוֹל הוֹדוּ לֵאלֹהֵי… | …עמהן. אי זהו הלל הגדול, הודו לאלי… |
| 10 | Taanit 28a:3 | Tos. Taanit (Lieberman) 3:4 | TK 3:4:1 | link | **59** (9w / 24% / 12t) | -1 (18→59) | …תוֹרָה עַל פֶּה בְּצִיבּוּר? אֶלָּא כּוּלָּן נִכְנָסִין… | …קורא על פה, אלא נכנסין לבתי כנסיו'… |

## 6. Sample — 10 Borderline Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Taanit 30b:13 | Tos. Taanit (Lieberman) 3:7 | TK 3:7:2 | link | **32** (4w / 24% / 4t) | — | …פְּרוֹסְדָיוֹת שֶׁהוֹשִׁיב יָרׇבְעָם בֶּן נְבָט עַל הַדְּרָכִים… | …כדרך שהושיב ירבעם בן נבט, כל מי… |
| 2 | Taanit 8a:12 | Tos. Taanit (Lieberman) 1:8 | TK 1:8:9 | link | **32** (4w / 9% / 9t) | — | …שֶׁנֶּאֱמַר: ״נִשָּׂא לְבָבֵנוּ אֶל כַּפָּיִם״, אִינִי?! וְהָא… | …ואו' נשא לבבינו אל כפים וגו'. |
| 3 | Taanit 27a:4 | Tos. Taanit (Lieberman) 3:3 | TK 3:3:1 | link | **31** (4w / 11% / 8t) | — | …יִשְׂרְאֵלִים. הִגִּיעַ זְמַן מִשְׁמָר לַעֲלוֹת, כֹּהֲנִים וּלְוִיִּם… | הגיע זמן המשמר, כהניו ולויו עולין לירושלם,… |
| 4 | Jerusalem Talmud Taanit 4:7:2 | Tos. Taanit (Lieberman) 3:7 | TK 3:7:2 (+1) | link (sec) | **31** (4w / 4% / 10t) | — | …פְּרוֹסִדִיּוֹת שֶׁהוֹשִׁיב יְרָבְעָם בֶּן נְבָט עַל הַדְּרָכִים.… | …כדרך שהושיב ירבעם בן נבט, כל מי… |
| 5 | Taanit 28a:4 | Tos. Taanit (Lieberman) 2:6 | TK 2:6:2 | link | **29** (4w / 20% / 3t) | — | …הַלָּלוּ דִּבְרֵי תוֹרָה, וְהַלָּלוּ דִּבְרֵי סוֹפְרִים. | …ואין דברי תורה צריכין חזוק, ואילו דברי… |
| 6 | Taanit 30a:4 | Tos. Taanit (Lieberman) 3:11 | TK 3:11:2 | link | **29** (4w / 13% / 6t) | — | עֶרֶב תִּשְׁעָה בְּאָב לֹא יֹאכַל אָדָם שְׁנֵי… | …מסעודת תשעה באב, אסור לוכל בשר, ואסור… |
| 7 | Jerusalem Talmud Taanit 4:1:1 | Tos. Taanit (Lieberman) 2:4 | TK 2:4:11 | link | **27** (3w / 16% / 6t) | -1 (3→27) | …כַּפֵּיהֶם אַרְבָּעָה פְּעָמִים בַּיוֹם בַּשַּׁחֲרִית וּבַמּוּסָף וּבַמִּנְחָה… | …כפיהן ארבעה פעמים ביום, מה שאין כן… |
| 8 | Taanit 27b:3 | Tos. Taanit (Lieberman) 3:3 | TK 3:3:4 | link | **26** (3w / 13% / 6t) | — | וְיִשְׂרָאֵל שֶׁבְּאוֹתוֹ מִשְׁמָר מִתְכַּנְּסִין בְּעָרֵיהֶן וְקוֹרִין בְּמַעֲשֵׂה… | …לירושלם, וישראל שבאותו משמר, שאין יכולין לעלות… |
| 9 | Taanit 6b:8 | Tos. Taanit (Lieberman) 1:4 | TK 1:4:6 | link | **25** (2w / 9% / 9t) | — | …חִסְדָּא: גְּשָׁמִים שֶׁיָּרְדוּ כְּדֵי לָגוּף בָּהֶן פִּי… | …אומ' גשמים שירדו שבעה ימים זה אחר… |
| 10 | Taanit 12b:10 | Tos. Taanit (Lieberman) 1:7 | TK 1:7:3 | link | **24** (4w / 11% / 3t) | -1 (3→24) | …נַעֲנוּ, בֵּית דִּין גּוֹזְרִין עֲלֵיהֶן עוֹד שֶׁבַע… | …מנוהו בית דין על הצבור. ר' שמעון… |

## 7. Sample — 5 Low-Scoring Rejected Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Taanit 11a:8 | Tos. Taanit (Lieberman) 2:14 | TK 2:14:2 | link (sec) | **3** (0w / 0% / 2t) | — | …וְכִי לֹא הָיָה לוֹ לְמֹשֶׁה כַּר אֶחָד… | …תעניות לא היו מתענות, ולא שינהגו את… |
| 2 | Taanit 14a:5 | Tos. Taanit (Lieberman) 2:14 | TK 2:14:1 | link | **3** (0w / 0% / 2t) | — | …אֵין מִתְעַנּוֹת, לֹא בָּרִאשׁוֹנוֹת וְלֹא בָּאַחֲרוֹנוֹת. | …והמניקות מתענות בתשעה באב וביום הכפורים ובשלש… |
| 3 | Taanit 14a:8 | Tos. Taanit (Lieberman) 2:4 | TK 2:4:11 | link (sec) | **3** (0w / 0% / 2t) | — | …מִשֶּׁבַע תַּעֲנִיּוֹת עַל הַצִּבּוּר, שֶׁבָּהֶן שְׁמוֹנֶה עֶשְׂרֵה… | …בין תענית צבור לתענית יחיד, תענית צבור… |
| 4 | Taanit 16b:3 | Tos. Taanit (Lieberman) 1:10 | TK 1:10:1 | link | **3** (0w / 0% / 2t) | — | …וְאַרְבַּע בְּרָכוֹת, שְׁמוֹנֶה עֶשְׂרֵה שֶׁבְּכָל יוֹם וּמוֹסִיף… | …היא ברכת המינין. היכן אומ', בין גואל… |
| 5 | Taanit 17b:10 | Tos. Taanit (Lieberman) 3:4 | TK 3:4:1 | link | **3** (0w / 0% / 2t) | — | …מִתְּרֵי בְּנִיסָן, וְרֹאשׁ חוֹדֶשׁ גּוּפֵיהּ יוֹם טוֹב… | באחד בניסן אין בו מנחה ונעילה, משם… |
