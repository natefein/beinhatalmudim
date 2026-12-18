# Tosefta Kifshutah Precision Audit — Sheviit (D-032)

## 1. Corpus & Extraction Summary
- **TK Book:** Tosefta Kifshutah on Sheviit (**631** non-empty DH comments)
- **Raw Sefaria `/api/links/` (same tractate):** **0** Bavli · **47** Yerushalmi
- **Prose-recovered Yerushalmi citations:** **41** total (**19** new beyond `/api/links/` on the same DH)
- **Cross-tractate catalog links (audit only):** **78** Bavli · **29** Yerushalmi
- **Non-catalog Talmud links (audit only):** **107**

## 2. D-032 Locked Acceptance Results (Post-`±1` Snapping)
- **Deduplicated Talmud → Tosefta (Lieberman) candidates:** **64** (already in baseline: **30** [Sefaria: **30**, Yefeh Einayim: **0**]; net-new: **34**)
- **Accepted Talmud → Tosefta (`score >= 28`):** **8** (**0** Bavli · **8** Yerushalmi)
  - `±1` snapped among accepted: **3** (**3** rescued from `< 28`)
- **Accepted Two-Hop Bavli ↔ Yerushalmi (High):** **0** pairs (**0** bidirectional entries; out of **0** net-new / **0** total co-cited pairs; already in baseline: **0** [Sefaria: **0**, Yefeh Einayim: **0**])

## 3. Accepted Two-Hop Bavli ↔ Yerushalmi Pairs
| # | Bavli Ref | Yerushalmi Ref | Via TK | Score (pw / ov / sh) | Bavli Hebrew | Yerushalmi Hebrew |
|---|---|---|---|---|---|---|

## 4. `Tosefta Sheviit (Lieberman)` English Coverage & License
- Non-empty Hebrew halakhot: **157** · English: **0** (**0%**)
- Hebrew edition: The Tosefta according to to codex Vienna. Third Augmented Edition, JTS 2001 (CC-BY)

## 5. Sample — Top 10 Accepted Talmud → Tosefta Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Jerusalem Talmud Sheviit 1:5:1 | Tos. Sheviit (Lieberman) 1:1 | TK 1:1:2 | link (sec) | **83** (13w / 52% / 10t) | — | …עֲטָרָה אֵין חוֹרְשִׁין לָהֶן אֶלָּא צוֹרְכָן. | …קבין, אין חורשין להן אלא צרכן. שלשה… |
| 2 | Jerusalem Talmud Sheviit 3:3:1 | Tos. Sheviit (Lieberman) 2:15 | TK 2:15:4 | link (sec) | **72** (13w / 31% / 17t) | — | משנה: הַמְּדַיֵיר אֶת שָׂדֵהוּ עוֹשֶׂה סַהַר לְבֵית… | המדייר את שדהו, עושה סהר בית סאתים.… |
| 3 | Jerusalem Talmud Sheviit 8:3:1 | Tos. Sheviit (Lieberman) 6:17 | TK 6:17:1 | link | **65** (11w / 30% / 8t) | -1 (0→65) | משנה: אֵין מוֹכְרִין פֵּירוֹת שְׁבִיעִית לֹא בְמִידָּה… | אין מוכרין פירות שביעית לא במדה ולא… |
| 4 | Jerusalem Talmud Sheviit 8:3:1 | Tos. Sheviit (Lieberman) 4:18 | TK 4:18:1 | prose (ירושלמי פ"ח ה"ג) | **60** (8w / 40% / 8t) | — | …שְׁבִיעִית לֹא בְמִידָּה וְלֹא בְמִשְׁקָל וְלֹא בְמִנְיָין… | …אותן לא במדה ולא במשקל ולא במניין,… |
| 5 | Jerusalem Talmud Sheviit 2:7:1 | Tos. Sheviit (Lieberman) 2:4 | TK 2:4:2 | prose (ובירושלמי פ"ב ה"ז) | **56** (9w / 22% / 9t) | — | …מוּתָּר לְקַיְימוֹ בַשְּׁבִיעִית וְאִם לָאו אָסוּר לְקַיְימוֹ… | …ומותר לקיימו בשביעית, אם לאו אסור לקיימו… |
| 6 | Jerusalem Talmud Sheviit 6:4:1 | Tos. Sheviit (Lieberman) 4:19 | TK 4:19:8 | link | **40** (7w / 14% / 6t) | -1 (20→40) | …לָאָרֶץ. אֵין מְבִיאִין תְּרוּמָה מֵחוּצָה לָאָרֶץ לָאָרֶץ.… | …בארץ. אין מביאין ענבים מחוצה לארץ לארץ… |
| 7 | Jerusalem Talmud Sheviit 2:7:1 | Tos. Sheviit (Lieberman) 2:13 | TK 2:13:1 | prose (ירוש' פ"ב ה"ז) | **38** (6w / 14% / 7t) | — | …הוּקְּשׁוּ לִפְנֵי רֹאשׁ הַשָּׁנָה וְנִפְסְלוּ מֵאוֹכֶל מוּתָּר… | …שליש לפני ראש השנה, מתעשרין לשעבר, ומותרין… |
| 8 | Jerusalem Talmud Sheviit 8:3:3 | Tos. Sheviit (Lieberman) 6:17 | TK 6:17:2 | link | **28** (4w / 13% / 5t) | -1 (3→28) | …נִמְכָּרִין לֹא בְמִידָּה וְלֹא בְמִשְׁקָל וּבְמִינְיָין אֶלָּא… | …שביעית לא במדה ולא במשקל ולא במניין,… |

## 6. Sample — 10 Borderline Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Jerusalem Talmud Sheviit 8:3:3 | Tos. Sheviit (Lieberman) 6:17 | TK 6:17:2 | link | **28** (4w / 13% / 5t) | -1 (3→28) | …נִמְכָּרִין לֹא בְמִידָּה וְלֹא בְמִשְׁקָל וּבְמִינְיָין אֶלָּא… | …שביעית לא במדה ולא במשקל ולא במניין,… |
| 2 | Jerusalem Talmud Sheviit 7:2:1 | Tos. Sheviit (Lieberman) 5:12 | TK 5:12:1 | prose (ירושלמי ספ"ז) | **24** (3w / 12% / 5t) | — | …שְׁבִיעִית. אֵין לָהֶן בִּיעוּר וְלֹא לִדְמֵיהֶן בִּיעוּר.… | …חרובין אין להן ביעור, לפי שאינן כלין. |
| 3 | Jerusalem Talmud Sheviit 2:2:6 | Tos. Sheviit (Lieberman) 1:11 | TK 1:11:1 | link | **23** (3w / 14% / 4t) | +1 (3→23) | מְסַקְּלִין עַד רֹאשׁ הַשָּׁנָה כו׳. תַּמָּן תַּנִינָן… | …ומגמזין עד ראש השנה, ונוטל את הרואה.… |
| 4 | Jerusalem Talmud Sheviit 2:7:1 | Tos. Sheviit (Lieberman) 2:5 | TK 2:5:5 | prose (ובירושלמי פ"ב ה"ז) | **23** (3w / 7% / 6t) | — | …הוּקְּשׁוּ לִפְנֵי רֹאשׁ הַשָּׁנָה וְנִפְסְלוּ מֵאוֹכֶל מוּתָּר… | …השריש לפני ראש השנה ומקצתו השריש לאחר… |

## 7. Sample — 5 Low-Scoring Rejected Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Jerusalem Talmud Sheviit 9:2:3 | Tos. Sheviit (Lieberman) 7:10 | TK 7:10:4 | link | **6** (0w / 0% / 4t) | — | …בָּעֵמֶק וְלֹא גְדֵילָה חַיָּה שֶׁבְּעֵמֶק בָּהַר. דִּיֹקְלֵיטִיָּאנוּס… | …שבעמק, ולא מי שבעמק על שבהר, אלא… |
| 2 | Jerusalem Talmud Sheviit 3:2:5 | Tos. Sheviit (Lieberman) 3:11 | TK 3:11:1 (+1) | prose (ובירושלמי ה"ב,) | **5** (0w / 0% / 3t) | — | …אָמַר אֵין עוֹשִׂין אֶת הָאַמָּה בַתְּחִילָּה בְּמוֹעֵד… | אין חוכרין נירין מישראל החשוד על השביעית,… |
| 3 | Jerusalem Talmud Sheviit 9:5:1 | Tos. Sheviit (Lieberman) 8:2 | TK 8:2:5 | link (sec) | **5** (0w / 0% / 3t) | — | …שֶׁל שְׁבִיעִית עַד שֶׁתֵּרֵד רְבִיעָה שְׁנִיָיה. | …פירות שביעית והגיע שעת הביעור, מחלק מהן… |
| 4 | Jerusalem Talmud Sheviit 3:2:4 | Tos. Sheviit (Lieberman) 3:10 | TK 3:10:1 | prose (בירושלמי ה"ב,) | **3** (0w / 0% / 2t) | — | …עֶרֶב שְׁבִיעִית וְהוּא מְבַקֵּשׁ לְהוֹצִיאוֹ לְתוֹךְ שָׂדֵהוּ… | …במוצאי שביעית. אי זהו שדה שניטיבה, כל… |
| 5 | Jerusalem Talmud Sheviit 3:4:6 | Tos. Sheviit (Lieberman) 2:20 | TK 2:20:3 | link (sec) | **3** (0w / 0% / 2t) | — | …שָׂדֵהוּ אֲפִילוּ יוֹתֵר מִיכֵּן מוּתָּר. אָמַר רַבָּן… | …מועד אפילו בטובה. אם באו מאיליהן, אין… |
