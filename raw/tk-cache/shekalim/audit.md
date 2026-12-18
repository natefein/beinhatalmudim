# Tosefta Kifshutah Precision Audit — Shekalim (D-032)

## 1. Corpus & Extraction Summary
- **TK Book:** Tosefta Kifshutah on Shekalim (**255** non-empty DH comments)
- **Raw Sefaria `/api/links/` (same tractate):** **0** Bavli · **22** Yerushalmi
- **Prose-recovered Yerushalmi citations:** **31** total (**15** new beyond `/api/links/` on the same DH)
- **Cross-tractate catalog links (audit only):** **43** Bavli · **10** Yerushalmi
- **Non-catalog Talmud links (audit only):** **125**

## 2. D-032 Locked Acceptance Results (Post-`±1` Snapping)
- **Deduplicated Talmud → Tosefta (Lieberman) candidates:** **34** (already in baseline: **13** [Sefaria: **13**, Yefeh Einayim: **0**]; net-new: **21**)
- **Accepted Talmud → Tosefta (`score >= 28`):** **3** (**0** Bavli · **3** Yerushalmi)
  - `±1` snapped among accepted: **1** (**1** rescued from `< 28`)
- **Accepted Two-Hop Bavli ↔ Yerushalmi (High):** **0** pairs (**0** bidirectional entries; out of **0** net-new / **0** total co-cited pairs; already in baseline: **0** [Sefaria: **0**, Yefeh Einayim: **0**])

## 3. Accepted Two-Hop Bavli ↔ Yerushalmi Pairs
| # | Bavli Ref | Yerushalmi Ref | Via TK | Score (pw / ov / sh) | Bavli Hebrew | Yerushalmi Hebrew |
|---|---|---|---|---|---|---|

## 4. `Tosefta Shekalim (Lieberman)` English Coverage & License
- Non-empty Hebrew halakhot: **57** · English: **57** (**100%**)
- Hebrew edition: The Tosefta according to to codex Vienna. Third Augmented Edition, JTS 2001 (CC-BY)

## 5. Sample — Top 10 Accepted Talmud → Tosefta Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Jerusalem Talmud Shekalim 7:2:1 | Tos. Shekalim (Lieberman) 3:9 | TK 3:9:2 | link | **80** (19w / 46% / 17t) | -1 (6→80) | משנה: מָעוֹת שֶׁנִּמְצְאוּ לִפְנֵי סוֹחֲרֵי בְּהֵמָה לְעוֹלָם… | מעות שנמצאו לפני סוחרי בהמה לעולם מעשר,… |
| 2 | Jerusalem Talmud Shekalim 5:1:1-6 | Tos. Shekalim (Lieberman) 2:14 | TK 2:14:1 | link | **66** (11w / 29% / 9t) | — | משנה: אֵילּוּ הֵן הַמְמוּנִּין שֶׁהָיוּ בַּמִּקְדָּשׁ. יוֹחָנָן… | אילו הן הממונין שהיו במקדש, יוחנן בן… |
| 3 | Jerusalem Talmud Shekalim 3:2:1 | Tos. Shekalim (Lieberman) 2:2 | TK 2:2:1 | prose (ובירושלמי פ"ג ה"ב) | **45** (7w / 10% / 12t) | — | …וְאוֹמֵר וּמְצָא חֵן וְשֵׂכֶל טוֹב בְּעֵינֵי אֱלֹהִים… | …ואומ' ומצא חן ושכל טוב בעיני אלים… |

## 6. Sample — 10 Borderline Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Jerusalem Talmud Shekalim 4:1:2-3 | Tos. Shekalim (Lieberman) 2:7 | TK 2:7:2 | link | **23** (2w / 9% / 8t) | — | …אֶלָּא מִן הֶחָדָשׁ וּמִן הָאָרֶץ. רִבִּי חוּנָה… | …קריבין מן החדש, ואם לאו, קריבין מן… |
| 2 | Jerusalem Talmud Shekalim 4:3:2 | Tos. Shekalim (Lieberman) 2:6 | TK 2:6:5 (+1) | link (sec) | **23** (2w / 2% / 12t) | — | …וּבְמַעֲשֶׂה לֶחֶם הַפָּנִים. אָמַר רִבִּי שְׁמוּאֵל בַּר… | …מעשה לחם הפנים, בית אבטינס היו עושין… |
| 3 | Jerusalem Talmud Shekalim 4:3:3 | Tos. Shekalim (Lieberman) 2:6 | TK 2:6:7 | link | **20** (2w / 2% / 8t) | — | …בָאָה מִתְּרוּמַת הַלִּישְׁכָּה. אָמַר רִבִּי יוֹסֵי בֵּירִבִּי… | …שכרן מתרומת הלשכה. הסירות והיעים והמזמרות והמזרקות,… |

## 7. Sample — 5 Low-Scoring Rejected Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Jerusalem Talmud Shekalim 6:3:4 | Tos. Shekalim (Lieberman) 2:15 | TK 2:15:4 | prose (ובירושלמי פ"ו ה"ג) | **9** (0w / 0% / 6t) | — | …וַיַּעַשׂ אֶת מְנוֹרוֹת הַזָּהָב עֶשֶׂר כְּמִשְׁפָּטוֹ. אּין… | …פודין את הערכין ואת החרמין ואת ההקדשות… |
| 2 | Jerusalem Talmud Shekalim 5:3:1 | Tos. Shekalim (Lieberman) 2:15 | TK 2:15:5 | link | **8** (0w / 0% / 5t) | — | …חֲמִשָּׁה הָיוּ וַאֲרָמִית כָּתוּב עֲלֵיהֶן עֵגֶל דָכָר… | …בהן היו פודין את הערכין ואת החרמין… |
| 3 | Jerusalem Talmud Shekalim 4:3:2 | Tos. Shekalim (Lieberman) 2:5 | TK 2:5:5 (+1) | link | **6** (0w / 0% / 4t) | — | …מִתָחַלֵּל עַל הַהֶקְדֵּשׁ. כֵּיצַד הוּא עוֹשֶׂה. אָמַר… | תורמין על המשכון, ועל הגבוי, ועל העתיד… |
| 4 | Jerusalem Talmud Shekalim 2:5:7 | Tos. Shekalim (Lieberman) 1:9 | TK 1:9:2 | prose (ירושלמי ספ"ב,) | **3** (0w / 0% / 2t) | — | …לְךָ וְלֹא יָמִים חֲסֵרִים. כְּלוּם שְׁלֹמֹה בִנְךָ… | …תחתיו, ולא הספיק להקריב עד שנמצא הראשון,… |
| 5 | Jerusalem Talmud Shekalim 7:1:2 | Tos. Shekalim (Lieberman) 2:11 | TK 2:11:3 | prose (בירושלמי פ"ז ה"א) | **3** (0w / 0% / 2t) | — | …לְשִׂיֵּרֵי הַלִּשְׁכָּה. אִית דְּבָעֵי מֵימַר. מֶחֱצָה לְמֶחֱצָה… | …את הלשכה. כל מי שמכר להן יינות… |
