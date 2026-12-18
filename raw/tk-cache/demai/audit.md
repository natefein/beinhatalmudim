# Tosefta Kifshutah Precision Audit — Demai (D-032)

## 1. Corpus & Extraction Summary
- **TK Book:** Tosefta Kifshutah on Demai (**698** non-empty DH comments)
- **Raw Sefaria `/api/links/` (same tractate):** **0** Bavli · **77** Yerushalmi
- **Prose-recovered Yerushalmi citations:** **56** total (**16** new beyond `/api/links/` on the same DH)
- **Cross-tractate catalog links (audit only):** **35** Bavli · **19** Yerushalmi
- **Non-catalog Talmud links (audit only):** **131**

## 2. D-032 Locked Acceptance Results (Post-`±1` Snapping)
- **Deduplicated Talmud → Tosefta (Lieberman) candidates:** **81** (already in baseline: **42** [Sefaria: **42**, Yefeh Einayim: **0**]; net-new: **39**)
- **Accepted Talmud → Tosefta (`score >= 28`):** **8** (**0** Bavli · **8** Yerushalmi)
  - `±1` snapped among accepted: **4** (**3** rescued from `< 28`)
- **Accepted Two-Hop Bavli ↔ Yerushalmi (High):** **0** pairs (**0** bidirectional entries; out of **0** net-new / **0** total co-cited pairs; already in baseline: **0** [Sefaria: **0**, Yefeh Einayim: **0**])

## 3. Accepted Two-Hop Bavli ↔ Yerushalmi Pairs
| # | Bavli Ref | Yerushalmi Ref | Via TK | Score (pw / ov / sh) | Bavli Hebrew | Yerushalmi Hebrew |
|---|---|---|---|---|---|---|

## 4. `Tosefta Demai (Lieberman)` English Coverage & License
- Non-empty Hebrew halakhot: **180** · English: **0** (**0%**)
- Hebrew edition: The Tosefta according to to codex Vienna. Third Augmented Edition, JTS 2001 (CC-BY)

## 5. Sample — Top 10 Accepted Talmud → Tosefta Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Jerusalem Talmud Demai 2:2:1 | Tos. Demai (Lieberman) 2:2 | TK 2:2:10 | link (sec) | **95** (28w / 76% / 19t) | — | …לִהְיוֹת נֶאֱמָן מְעַשֵּׂר אֶת שֶׁהוּא אוֹכֵל וְאֶת… | …להיות נאמן, מעשר את שהוא אוכל, ואת… |
| 2 | Jerusalem Talmud Demai 7:5:1 | Tos. Demai (Lieberman) 8:9 | TK 8:9:2 | link | **78** (18w / 42% / 18t) | -1 (5→78) | …הָיוּ דְמַאי אוֹמֵר מַה שֶׁאֲנִי עָתִיד לְהַפְרִישׁ… | היו דמאי, אומ' מה שאני עתיד להפריש… |
| 3 | Jerusalem Talmud Demai 7:1:2 | Tos. Demai (Lieberman) 8:8 | TK 8:8:2 | link | **77** (12w / 40% / 10t) | — | …תַּמָּן הָיוּ לוֹ תְאֵנִים שֶׁל טֵבֵל בְּתוֹךְ… | היו לו תאינים של טבל בתוך ביתו… |
| 4 | Jerusalem Talmud Demai 4:1:1 | Tos. Demai (Lieberman) 5:1 | TK 5:1:2 (+1) | link | **76** (21w / 39% / 17t) | -1 (46→76) | משנה: הַלּוֹקֵחַ פֵּירוֹת מִמִּי שֶׁאֵינוֹ נֶאֱמָן עַל… | הלוקח פירות ממי שאין נאמן על המעשרות… |
| 5 | Jerusalem Talmud Demai 2:5:1 | Tos. Demai (Lieberman) 3:12 | TK 3:12:3 | link | **44** (6w / 15% / 10t) | -1 (5→44) | …סַלֵּי תְאֵינִים וְסַלֵּי עֲנָבִים וְקוּפּוֹת שֶׁל יֶרֶק… | …ו)סלי תאנים וסלי ענבים וקופות של ירק.… |
| 6 | Jerusalem Talmud Demai 4:2:1 | Tos. Demai (Lieberman) 5:1 | TK 5:1:5 (+1) | link | **41** (6w / 15% / 8t) | -1 (6→41) | …הֲנִיָיה לֹא יֹאכַל עַד שֶׁיְּעַשֵּׂר. | …שבת לא יאכל עד שיעשר. |
| 7 | Jerusalem Talmud Demai 6:8:1 | Tos. Demai (Lieberman) 8:1 | TK 8:1:1 | link | **38** (5w / 18% / 8t) | — | משנה: עַם הָאָרֶץ שֶׁאָמַר לְחָבֵר קַח לִי… | עם הארץ שאמ' לחבר תן לי אגודת… |
| 8 | Jerusalem Talmud Demai 7:7:4 | Tos. Demai (Lieberman) 8:17 | TK 8:17:1 | link (sec) | **28** (3w / 25% / 3t) | — | …זְמַן שֶׁהַטֵּבֵל מְרוּבָּה עַל הַמַּעֲשֵׂר מַעֲשֵׂר לֹא… | …בין שהטבל מרובה על החולין בין שהחולין… |

## 6. Sample — 10 Borderline Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Jerusalem Talmud Demai 7:7:4 | Tos. Demai (Lieberman) 8:17 | TK 8:17:1 | link (sec) | **28** (3w / 25% / 3t) | — | …זְמַן שֶׁהַטֵּבֵל מְרוּבָּה עַל הַמַּעֲשֵׂר מַעֲשֵׂר לֹא… | …בין שהטבל מרובה על החולין בין שהחולין… |
| 2 | Jerusalem Talmud Demai 5:2:6 | Tos. Demai (Lieberman) 8:12 | TK 8:12:2 | link | **23** (3w / 15% / 3t) | — | …תְּנַיי בֵּית דִּין. הוּא לִכְשֶׁיִּפָּדֶה מַעֲשֵׂר שֵׁנִי… | …תנאי בית דין הוא. |
| 3 | Jerusalem Talmud Demai 4:3:7 | Tos. Demai (Lieberman) 5:2 | TK 5:2:1 | link (sec) | **19** (2w / 15% / 3t) | — | …צְבוּעָה מִפְּנֵי שֶׁהוּא טוֹעֲנוֹ טַעֲנַת חִנָּם. | …נאמן, מפני שהוא כמשבח מקחו. אבל אמ'… |
| 4 | Jerusalem Talmud Demai 6:3:1 | Tos. Demai (Lieberman) 7:5 | TK 7:5:3 | prose ((ירוש' פ"ו ה"ג) | **19** (2w / 9% / 5t) | — | משנה: יִשְׂרָאֵל שֶׁקִּיבֵּל מִכֹּהֵן וּמִלֵּוִי הַמַּעְשְׂרוֹת לִבְעָלִים.… | ישראל שקיבל שדה מכהן, ואמ' לו על… |
| 5 | Jerusalem Talmud Demai 7:8:2 | Tos. Demai (Lieberman) 5:12 | TK 5:12:2 | link | **19** (2w / 18% / 2t) | — | …חֶצְיָין מִמָּקוֹם אַחֵר. | …פרנסה ממקום אחר מוציא לפי חשבון, ואם… |

## 7. Sample — 5 Low-Scoring Rejected Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Jerusalem Talmud Demai 3:4:1 | Tos. Demai (Lieberman) 4:25 | TK 4:25:1 | link | **5** (0w / 0% / 3t) | — | …דְּמַאי. הַמַּפְקִיד פֵּירוֹתָיו אֶצֶל הַכּוּתִי וְאֶצֶל עַם… | המפקיד פירות אצל הגוי, הרי זה חושש… |
| 2 | Jerusalem Talmud Demai 7:1:4 | Tos. Demai (Lieberman) 8:12 | TK 8:12:1 | link (sec) | **5** (0w / 0% / 3t) | — | …בְּיֶרֶק. וְאִם בְּשֶׁאֵין לוֹ תְּנַאי לֹא עָלָיו… | …ומעשר, ואמ' הריני כמה שאמ' זה, דבריו… |
| 3 | Jerusalem Talmud Demai 1:1:4 | Tos. Demai (Lieberman) 1:4 | TK 1:4:1 | link | **3** (0w / 0% / 2t) | — | …פָּטוּר מִן הַדְּמַאי. שַׁנְיָיא הִיא מִגְּזִיב לְהַלָּן… | …פטורה מן דמיי. חזקת ארץ ישראל חייב… |
| 4 | Jerusalem Talmud Demai 2:4:3 | Tos. Demai (Lieberman) 6:10 | TK 6:10:2 | link | **3** (0w / 0% / 2t) | — | …אוֹ עַל פֶּתַח חֲנוּתוֹ. אֲבָל אִם הָיָה… | …נאמן על המעשרות שלקחו פירות שירשו או… |
| 5 | Jerusalem Talmud Demai 3:1:1 | Tos. Demai (Lieberman) 2:23 | TK 2:23:2 | prose (הירושלמי פ"ג ה"א) | **3** (0w / 0% / 2t) | — | …גַּמְלִיאֵל הָיָה מַאֲכִיל אֶת פּוֹעֲלִין דְּמַאי. גַּבָּאֵי… | היה נדור מן הככר, ואמ' לו תן… |
