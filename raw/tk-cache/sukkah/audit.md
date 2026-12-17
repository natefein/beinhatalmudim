# Tosefta Kifshutah Precision Audit — Sukkah (D-032)

## 1. Corpus & Extraction Summary
- **TK Book:** Tosefta Kifshutah on Sukkah (**267** non-empty DH comments)
- **Raw Sefaria `/api/links/` (same tractate):** **137** Bavli · **28** Yerushalmi
- **Prose-recovered Yerushalmi citations:** **35** total (**17** new beyond `/api/links/` on the same DH)
- **Cross-tractate catalog links (audit only):** **47** Bavli · **7** Yerushalmi
- **Non-catalog Talmud links (audit only):** **74**

## 2. D-032 Locked Acceptance Results (Post-`±1` Snapping)
- **Deduplicated Talmud → Tosefta (Lieberman) candidates:** **164** (already in baseline: **59**; net-new: **105**)
- **Accepted Talmud → Tosefta (`score >= 28`):** **20** (**19** Bavli · **1** Yerushalmi)
  - `±1` snapped among accepted: **5** (**4** rescued from `< 28`)
- **Accepted Two-Hop Bavli ↔ Yerushalmi (High):** **1** pairs (**2** bidirectional entries; out of **42** net-new / **67** total co-cited pairs)

## 3. Accepted Two-Hop Bavli ↔ Yerushalmi Pairs
| # | Bavli Ref | Yerushalmi Ref | Via TK | Score (pw / ov / sh) | Bavli Hebrew | Yerushalmi Hebrew |
|---|---|---|---|---|---|---|
| 1 | Sukkah 26a:4 | Jerusalem Talmud Sukkah 2:5:4 | TK 2:3:3 | **99** (26w / 84% / 10t) | …רַבָּנַן: שׁוֹמְרֵי הָעִיר בַּיּוֹם — פְּטוּרִין מִן… | תַּנֵּי. שׁוֹמְרֵי הָעִיר בַּיּוֹם פְּטוּרִין מִן הַסּוּכָּה… |

## 4. `Tosefta Sukkah (Lieberman)` English Coverage & License
- Non-empty Hebrew halakhot: **68** · English: **14** (**20.6%**)
- Hebrew edition: The Tosefta according to to codex Vienna. Third Augmented Edition, JTS 2001 (CC-BY)

## 5. Sample — Top 10 Accepted Talmud → Tosefta Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Sukkah 7b:11 | Tos. Sukkah (Lieberman) 2:2 | TK 2:2:7 | link | **89** (10w / 91% / 6t) | — | …אוֹמֵר: כׇּל סוּכָּה שֶׁאֵין בָּהּ אַרְבַּע אַמּוֹת… | …או' כל סוכה שאין בה ארבע אמות… |
| 2 | Sukkah 43b:13 | Tos. Sukkah (Lieberman) 3:1 | TK 3:1:1 | link | **84** (12w / 55% / 13t) | +1 (61→84) | …הַמִּזְבֵּחַ. לְפִי שֶׁאֵין בַּיְיתּוֹסִין מוֹדִים שֶׁחִיבּוּט עֲרָבָה… | …בשבת, לפי שאין ביתסין מודין שחבוט ערבה… |
| 3 | Jerusalem Talmud Sukkah 1:12:1 | Tos. Sukkah (Lieberman) 1:10 | TK 1:10:4 | prose (בירושלמי ספ"א,) | **71** (14w / 28% / 11t) | — | משנה: הָעוֹשֶׂה סוּכָּתוֹ כְּמִין צְרִיף אוֹ שֶׁסְּמָכָהּ… | העושה סוכתו כמין צריף, או שסמכה על… |
| 4 | Sukkah 14b:9 | Tos. Sukkah (Lieberman) 1:7 | TK 1:7:3 (+1) | link | **56** (7w / 33% / 11t) | — | …וְיָשַׁבְנוּ תַּחְתֵּיהֶן! אָמְרוּ לוֹ: מִשָּׁם רְאָיָה?! אֵין… | …וישנים תחתיהן, אמרו לו אין שעת סכנה… |
| 5 | Sukkah 31a:15 | Tos. Sukkah (Lieberman) 2:10 | TK 2:10:3 | link | **56** (7w / 39% / 8t) | — | …וְהָתְנַן: אֵין אוֹגְדִין אֶת הַלּוּלָב אֶלָּא בְּמִינוֹ,… | …ואוגדו. אין אוגדין את הלולב אלא במינו… |
| 6 | Sukkah 51a:8 | Tos. Sukkah (Lieberman) 4:14 | TK 4:14:1 | link | **55** (7w / 37% / 8t) | — | …שׁוֹאֵבָה דּוֹחֶה אֶת הַשַּׁבָּת, דִּבְרֵי רַבִּי יוֹסֵי… | החליל דוחה את השבת בתחלתו דברי ר'… |
| 7 | Sukkah 48b:8 | Tos. Sukkah (Lieberman) 3:12 | TK 3:12:3 (+1) | link | **53** (8w / 30% / 7t) | — | …מָר: עֵירָה שֶׁל מַיִם לְתוֹךְ שֶׁל יַיִן,… | …יין, עירה של מים בתוך של יין,… |
| 8 | Sukkah 7b:6 | Tos. Sukkah (Lieberman) 1:2 | TK 1:2:2 | link | **53** (3w / 75% / 3t) | -1 (0→53) | וְשֶׁחֲמָתָהּ מְרוּבָּה מְצִלָּתָהּ — פְּסוּלָה. | …שחמתה מרובה מצילתה פסולה. במי דברים אמורים… |
| 9 | Sukkah 31b:4 | Tos. Sukkah (Lieberman) 2:9 | TK 2:9:1 (+1) | link | **50** (8w / 25% / 6t) | — | …יָבִיא לֹא רִמּוֹן וְלֹא פָּרִישׁ וְלֹא דָּבָר… | …עמו לא רמון, פריש, ולא דבר אחר.… |
| 10 | Sukkah 3a:8 | Tos. Sukkah (Lieberman) 2:2 | TK 2:2:7 | link | **47** (6w / 32% / 7t) | +1 (16→47) | …שֶׁיְּהֵא בָּהּ אַרְבַּע אַמּוֹת עַל אַרְבַּע אַמּוֹת. | …שאין בה ארבע אמות על ארבע אמות… |

## 6. Sample — 10 Borderline Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Jerusalem Talmud Sukkah 2:1:1 | Tos. Sukkah (Lieberman) 2:3 | TK 2:3:1 | prose (בירושלמי פ״ב ה״א) | **24** (3w / 6% / 7t) | — | …שֶׁעֲבָדִים פְּטוּרִין מִן הַסּוּכָּה וְיָשֵׁן לוֹ תַּחַת… | …ביום, פטורין מן הסוכה ביום, וחייבין בלילה,… |
| 2 | Jerusalem Talmud Sukkah 4:3:4 | Tos. Sukkah (Lieberman) 4:23 | TK 4:23:6 | prose (ירושלמי פ"ד ה"ג) | **24** (3w / 15% / 4t) | — | …נִכְנָסִין בֵּין הָאוּלָם וְלַמִּזְבֵּחַ. אָמַר לֵיהּ. כְּשֵׁירִים… | …להכנס בין האולם ולמזבח. |
| 3 | Sukkah 44a:10 | Tos. Sukkah (Lieberman) 3:1 | TK 3:1:1 | link | **23** (3w / 11% / 5t) | — | …— הֲלָכָה לְמֹשֶׁה מִסִּינַי? אֶשְׁתּוֹמַם כְּשָׁעָה חֲדָא… | …ערבה הלכה למשה מסיני, אבא שאול או'… |
| 4 | Sukkah 34a:8 | Tos. Sukkah (Lieberman) 2:7 | TK 2:7:3 | link | **23** (2w / 25% / 2t) | -1 (0→23) | …נָמֵי! ״עַרְבֵי נַחַל״ אָמַר רַחֲמָנָא, מִכׇּל מָקוֹם. | …נאמ' ערבי נחל, פרט לצפצף. אי זהו… |
| 5 | Sukkah 37a:3 | Tos. Sukkah (Lieberman) 1:7 | TK 1:7:2 | link | **23** (2w / 5% / 9t) | — | …מֵאִיר שֶׁאִם יֵשׁ בֵּין נֶסֶר לְנֶסֶר כִּמְלֹא… | …מודים שאם יש בנסר ארבעה טפחים שיהא… |
| 6 | Sukkah 56a:1 | Tos. Sukkah (Lieberman) 4:21 | TK 4:21:1 | link | **23** (2w / 25% / 2t) | — | …אֶלָּא: לֶחֶם הַפָּנִים. | לחם הפנים עבודתו במשמר הקבוע ואכילתו בכל… |
| 7 | Jerusalem Talmud Sukkah 1:1:2 | Tos. Sukkah (Lieberman) 2:3 | TK 2:3:2 | prose (ובירושלמי פ"א ה"א) | **23** (2w / 1% / 10t) | — | …וְסִיכֵּךְ עַל גַּבֵּיהֶן. בַּסּוּכָּה כָשֵׁר וּבְמָבוֹי פָסוּל.… | …ומסככין על גביהן, וישנין תחתיהן. פסל היוצא… |
| 8 | Sukkah 28a:9 | Tos. Sukkah (Lieberman) 2:2 | TK 2:2:1 | link | **22** (3w / 11% / 4t) | -1 (0→22) | …וּקְטַנִּים פְּטוּרִין מִן הַסּוּכָּה. קָטָן שֶׁאֵינוֹ צָרִיךְ… | …ומשמשיהן פטורין מן הסוכה, ולא חולה מסכן,… |
| 9 | Sukkah 28a:9 | Tos. Sukkah (Lieberman) 2:3 | TK 2:3:5 | link (sec) | **22** (3w / 11% / 4t) | — | …וּקְטַנִּים פְּטוּרִין מִן הַסּוּכָּה. קָטָן שֶׁאֵינוֹ צָרִיךְ… | …ביום, פטורין מן הסוכה ביום, וחייבין בלילה,… |
| 10 | Sukkah 2a:12 | Tos. Sukkah (Lieberman) 1:1 | TK 1:1:1 | link | **22** (3w / 8% / 5t) | — | …עֲרַאי, לְמַעְלָה מֵעֶשְׂרִים אַמָּה — אֵין אָדָם… | …גבוהה למעלה מעשרים אמה פסולה, ור' יהודה… |

## 7. Sample — 5 Low-Scoring Rejected Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Sukkah 46b:7 | Tos. Sukkah (Lieberman) 1:7 | TK 1:7:6 | link | **3** (0w / 0% / 2t) | — | …דְּחַזְיָא לְבֵין הַשְּׁמָשׁוֹת, דְּאִי אִיתְרְמִי לֵיהּ סְעוֹדְתָּא… | …בינו לבין חבירו כמלואו. תלה בה אגוזין… |
| 2 | Sukkah 47a:12 | Tos. Sukkah (Lieberman) 4:17 | TK 4:17:4 | link | **3** (0w / 0% / 2t) | — | …שְׁמִינִי רֶגֶל בִּפְנֵי עַצְמוֹ הוּא. שֶׁכְּשֵׁם שֶׁשִּׁבְעַת… | …לעצמו, רגל לעצמו, קרבן לעצמו, שיר לעצמו,… |
| 3 | Sukkah 8b:6 | Tos. Sukkah (Lieberman) 1:4 | TK 1:4:1 | link | **3** (0w / 0% / 2t) | — | …לְאֵתוֹיֵי: סוּכַּת רַקְבַּ״‎שׁ. דְּתָנוּ רַבָּנַן: סוּכַּת רַקְבַּ״‎שׁ:… | סוכת הרועין, סוכת הקייצין, וסוכה גזולה, פסולה.… |
| 4 | Jerusalem Talmud Sukkah 1:4:2 | Tos. Sukkah (Lieberman) 1:5 | TK 1:5:1 | link (sec) | **3** (0w / 0% / 2t) | — | …קִיטִיוֹת כְּשֵׁירָה. אָמַר רִבִּי חֲנַנְיָה. הָדָא דְאַתְּ… | …פשתן, כשירה, בעניצי פשתן, פסולה. |
| 5 | Jerusalem Talmud Sukkah 2:8:3 | Tos. Sukkah (Lieberman) 2:4 | TK 2:4:4 | link | **3** (0w / 0% / 2t) | — | …וּמֵאָה. אִין תֵּימַר. בֵּית הִלֵּל הוֹדוּ לְבֵית… | …גשמים אין מחייבין אותו לחזור, עד שיגמור.… |
