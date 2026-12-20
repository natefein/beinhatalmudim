# Tosefta Kifshutah Precision Audit — Bava Batra (D-032)

## 1. Corpus & Extraction Summary
- **TK Book:** Tosefta Kifshutah on Bava Batra (**613** non-empty DH comments)
- **Raw Sefaria `/api/links/` (same tractate):** **251** Bavli · **51** Yerushalmi
- **Prose-recovered Yerushalmi citations:** **64** total (**23** new beyond `/api/links/` on the same DH)
- **Cross-tractate catalog links (audit only):** **117** Bavli · **31** Yerushalmi
- **Non-catalog Talmud links (audit only):** **41**

## 2. D-032 Locked Acceptance Results (Post-`±1` Snapping)
- **Deduplicated Talmud → Tosefta (Lieberman) candidates:** **289** (already in baseline: **99** [Sefaria: **99**, Yefeh Einayim: **0**]; net-new: **190**)
- **Accepted Talmud → Tosefta (`score >= 28`):** **69** (**50** Bavli · **19** Yerushalmi)
  - `±1` snapped among accepted: **15** (**9** rescued from `< 28`)
- **Accepted Two-Hop Bavli ↔ Yerushalmi (High):** **4** pairs (**8** bidirectional entries; out of **39** net-new / **66** total co-cited pairs; already in baseline: **27** [Sefaria: **27**, Yefeh Einayim: **0**])

## 3. Accepted Two-Hop Bavli ↔ Yerushalmi Pairs
| # | Bavli Ref | Yerushalmi Ref | Via TK | Score (pw / ov / sh) | Bavli Hebrew | Yerushalmi Hebrew |
|---|---|---|---|---|---|---|
| 1 | Bava Batra 141b:1 | Jerusalem Talmud Bava Batra 9:2:2 | TK 9:5:1 | **89** (18w / 64% / 12t) | …אִם זָכָר – יִטּוֹל מָנֶה״, יָלְדָה זָכָר… | …אִשְׁתִּי זָכָר יִטּוֹל מָאתַיִם. יָלְדָה זָכָר נוֹטֵל… |
| 2 | Bava Batra 73a:6 | Jerusalem Talmud Bava Batra 5:1:1 | TK 4:1:1 | **79** (13w / 56% / 6t) | …רַבָּנַן: הַמּוֹכֵר אֶת הַסְּפִינָה – מָכַר אֶת… | משנה: הַמּוֹכֵר אֶת הַסְּפִינָה מָכַר אֶת הַתּוֹרֶן… |
| 3 | Bava Batra 68a:4 | Jerusalem Talmud Bava Batra 4:7:2 | TK 3:5:6 | **67** (11w / 28% / 14t) | …וּבִזְמַן שֶׁאָמַר לוֹ: ״הִיא וְכׇל מַה שֶּׁבְּתוֹכָהּ״… | …בִּזְמַן שֶׁאָמַר לוֹ הִיא וְכָל מַה שֶׁבְּתוֹכָהּ.… |
| 4 | Bava Batra 144a:2 | Jerusalem Talmud Bava Batra 9:3:1 | TK 10:4:2 | **62** (10w / 27% / 9t) | אָמְרוּ ״רְאוּ מַה שֶּׁהִנִּיחַ אַבָּא, הֲרֵי אָנוּ… | …אִם אָמְרוּ רְאוּ מַה שֶׁהִנִּיח לָנוּ אַבָּא… |

## 4. `Tosefta Bava Batra (Lieberman)` English Coverage & License
- Non-empty Hebrew halakhot: **174** · English: **0** (**0%**)
- Hebrew edition: The Tosefta according to to codex Vienna. Third Augmented Edition, JTS 2001 (CC-BY)

## 5. Sample — Top 10 Accepted Talmud → Tosefta Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Jerusalem Talmud Bava Batra 2:9:1 | Tos. Bava Batra (Lieberman) 1:9 | TK 1:9:3 | prose (בירושלמי פ"ב ה"ט) | **100** (16w / 89% / 12t) | — | משנה: מַרְחִיקִין אֶת הַמִּשְׁרָה מִן הַיָּרָק וְאֶת… | מרחיקין את המשרה מן הירק, ואת הכרשין… |
| 2 | Jerusalem Talmud Bava Batra 5:1:1 | Tos. Bava Batra (Lieberman) 4:1 | TK 4:1:1 | link | **89** (37w / 65% / 11t) | -1 (53→89) | …לֹא מָכַר אֶת הַפְּרָדוֹת. מָכַר אֶת הַפְּרָדוֹת… | …הדוגית. מכר את העול מכר את הפרות,… |
| 3 | Jerusalem Talmud Bava Batra 2:1:1 | Tos. Bava Batra (Lieberman) 1:2 | TK 1:2:4 | prose (ובירושלמי פ"ב ה"א) | **89** (29w / 63% / 17t) | — | …ג̇ טְפָחִים וְסָד בְּסִיד. מַרְחִיקִין אֶת הַגֶּפֶת… | …שלשה טפחים וסד בסיד. מרחיקין את הגפת,… |
| 4 | Bava Batra 89a:13 | Tos. Bava Batra (Lieberman) 5:9 | TK 5:9:6 | link | **85** (13w / 56% / 12t) | — | …רַבָּנַן: הָיָה מְבַקֵּשׁ מִמֶּנּוּ עֶשֶׂר לִיטְרִין, לֹא… | …זכוכית. היה מבקש עשר ליטרין, לא יאמר… |
| 5 | Bava Batra 89a:12 | Tos. Bava Batra (Lieberman) 5:9 | TK 5:9:8 | link | **82** (12w / 50% / 13t) | — | …לִיטְרָא, לֹא יֹאמַר לוֹ: שְׁקוֹל לִי שְׁלֹשָׁה… | …ליטרין, לא יאמר לו שקול לי כל… |
| 6 | Jerusalem Talmud Bava Batra 4:3:1 | Tos. Bava Batra (Lieberman) 3:1 | TK 3:1:2 | link | **81** (19w / 49% / 16t) | -1 (57→81) | משנה: הַמּוֹכֵר אֶת הַבַּיִת מָכַר אֶת הַדֶּלֶת… | המוכר את הבית, מכר את הדלת ואת… |
| 7 | Bava Batra 138a:9 | Tos. Bava Batra (Lieberman) 9:6 | TK 9:6:1 | link | **81** (15w / 48% / 15t) | +1 (64→81) | …– אוֹמְרִין: כׇּל הַקּוֹדֵם בַּשְּׁטָר, זוֹכֶה. לְפִיכָךְ,… | …לפל', אומרין כל הקודם בשטר זכה. יצאת… |
| 8 | Bava Batra 27b:14 | Tos. Bava Batra (Lieberman) 1:15 | TK 1:15:2 | link | **80** (11w / 52% / 11t) | — | …הָאִילָן כְּנֶגֶד הַמִּשְׁקוֹלֶת, מִפְּנֵי שֶׁהַצֵּל רַע לְבֵית… | …סרק כנגד המשקולת, מפני שהצל רע לבית… |
| 9 | Jerusalem Talmud Bava Batra 9:7:1 | Tos. Bava Batra (Lieberman) 10:12 | TK 10:12:2 | prose (ובירושלמי פ"ט ה"ז) | **79** (22w / 43% / 20t) | — | …מְסוּכָּן נְכָסִים שֶׁיֵּשׁ לָהֶן אַחֵרָיוּת נִקְנִין בַּכֶּסֶף… | …או' נכסים שיש להן אחריות נקנין בכסף,… |
| 10 | Bava Batra 67a:2 | Tos. Bava Batra (Lieberman) 3:1 | TK 3:1:12 | link | **79** (20w / 44% / 17t) | -1 (34→79) | …מָכַר אֶלָּא אֲוִירָהּ שֶׁל חָצֵר. | …החצר, אלא אוירה של חצר. המוכר את… |

## 6. Sample — 10 Borderline Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Bava Batra 117a:1 | Tos. Bava Batra (Lieberman) 7:8 | TK 7:8:3 | link (sec) | **27** (2w / 29% / 4t) | — | …דְּאָמַר לְיוֹצְאֵי מִצְרַיִם נִתְחַלְּקָה הָאָרֶץ – | …אלא ליוצאי מצרים, ולא נתחלקה אלא לעומדים… |
| 2 | Bava Batra 117a:1 | Tos. Bava Batra (Lieberman) 7:9 | TK 7:9:4 | link | **27** (2w / 29% / 4t) | — | …מִצְרַיִם נִתְחַלְּקָה הָאָרֶץ – | …אף נתחלקה הארץ ליוצאי מצרים, כיצד, היה… |
| 3 | Jerusalem Talmud Bava Batra 8:8:2 | Tos. Bava Batra (Lieberman) 8:1 | TK 8:1:1 | prose (ובירושלמי פ"ח ה"ח) | **26** (4w / 13% / 4t) | — | הלכה: הַכּוֹתֵב נְכָסָיו לְבָנָיו כול׳. רִבִּי שִׁמְעוֹן… | הכותב נכסיו לאחד, והיה כהן, והיו בהן… |
| 4 | Bava Batra 124b:9 | Tos. Bava Batra (Lieberman) 7:6 | TK 7:6:1 | link | **26** (3w / 17% / 5t) | — | …בְּכוֹר נוֹטֵל פִּי שְׁנַיִם, בֵּין בַּמִּלְוָה בֵּין… | …הבכור נוטל פי שנים. יצאו עליו שטרי… |
| 5 | Bava Batra 106b:9 | Tos. Bava Batra (Lieberman) 6:19 | TK 6:19:1 | link (sec) | **25** (3w / 13% / 5t) | — | …בִּשְׁלֹשִׁים אֲנִי מוֹכֵר לָךְ״ – יָכוֹל לַחֲזוֹר… | …גדר אני מוכר לך, בין שהוא כבית… |
| 6 | Bava Batra 148b:9 | Tos. Bava Batra (Lieberman) 9:11 | TK 9:11:1 | link | **25** (0w / 50% / 0t) | -1 (5→25) | לָא, בְּשֶׁעָמַד. | …שבהן לא אמ' כלום. חוץ מעיר פל',… |
| 7 | Bava Batra 78a:3 | Tos. Bava Batra (Lieberman) 4:1 | TK 4:1:5 | link | **24** (4w / 11% / 3t) | +1 (2→24) | …כֵּלָיו. רַבִּי יְהוּדָה אוֹמֵר: פְּעָמִים מְכוּרִין, פְּעָמִים… | …הצמד. רבי יהודה אומר הכל לפי הדמים. |
| 8 | Bava Batra 152a:1 | Tos. Bava Batra (Lieberman) 8:9 | TK 8:9:1 | link | **23** (3w / 16% / 3t) | — | …מַתְּנַת שְׁכִיב מְרַע שֶׁכָּתוּב בָּהּ קִנְיָן –… | …דייתיקי, שכיב מרע שכתב נכסיו מתנה, אע"פ… |
| 9 | Bava Batra 60a:4 | Tos. Bava Batra (Lieberman) 2:14 | TK 2:14:4 | link (sec) | **23** (3w / 7% / 6t) | — | מַתְנִי׳ לֹא יִפְתַּח אָדָם לַחֲצַר הַשּׁוּתָּפִין פֶּתַח… | …אומר לא יפתח אדם פתח על גבי… |
| 10 | Bava Batra 52a:7 | Tos. Bava Batra (Lieberman) 2:5 | TK 2:5:4 | link | **22** (3w / 7% / 5t) | — | …בֵּן שֶׁחָלַק, וְאִשְׁתּוֹ שֶׁנִּתְגָּרְשָׁה – הֲרֵי הֵן… | …הבן שחלק, והאשה שנתגרשה, הרי הן כאחד… |

## 7. Sample — 5 Low-Scoring Rejected Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Bava Batra 28a:3 | Tos. Bava Batra (Lieberman) 2:12 | TK 2:12:1 | link (sec) | **3** (0w / 0% / 2t) | — | …וּשְׁנֵים עָשָׂר חֹדֶשׁ בָּאֶמְצַע; הֲרֵי שְׁמוֹנָה עָשָׂר… | …ממנו עשר שדות, כיון שהחזיק באחת מהן,… |
| 2 | Bava Batra 41a:8 | Tos. Bava Batra (Lieberman) 2:1 | TK 2:1:3 | link | **3** (0w / 0% / 2t) | — | …דְּאָמְרִי: כֹּל בְּפָנָיו – לְאַלְתַּר הָוֵי חֲזָקָה?… | כל שאינו עושה תדיר, כגון שדה בית… |
| 3 | Bava Batra 43a:4 | Tos. Bava Batra (Lieberman) 3:2 | TK 3:2:2 | link (sec) | **3** (0w / 0% / 2t) | — | …דִּשְׁמוּאֵל: הַמּוֹכֵר שָׂדֶה לַחֲבֵירוֹ שֶׁלֹּא בְּאַחְרָיוּת –… | המוכר את בית הבד מכר את היצרין… |
| 4 | Bava Batra 46a:6 | Tos. Bava Batra (Lieberman) 2:6 | TK 2:6:2 | link | **3** (0w / 0% / 2t) | — | …וְכִי אֵין אָדָם עָשׂוּי לוֹמַר לָאוּמָּן ״מְכוֹר… | האומנין אין להם חזקה. כיצד, רואה כליו… |
| 5 | Bava Batra 46b:3 | Tos. Bava Batra (Lieberman) 2:5 | TK 2:5:1 | link | **3** (0w / 0% / 2t) | — | אָרִיס אֵין לוֹ חֲזָקָה. אַמַּאי? עַד הָאִידָּנָא… | …והשכיר אין להם חזקה. |
