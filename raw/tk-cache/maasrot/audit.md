# Tosefta Kifshutah Precision Audit — Maasrot (D-032)

## 1. Corpus & Extraction Summary
- **TK Book:** Tosefta Kifshutah on Maasrot (**277** non-empty DH comments)
- **Raw Sefaria `/api/links/` (same tractate):** **0** Bavli · **17** Yerushalmi
- **Prose-recovered Yerushalmi citations:** **20** total (**14** new beyond `/api/links/` on the same DH)
- **Cross-tractate catalog links (audit only):** **32** Bavli · **15** Yerushalmi
- **Non-catalog Talmud links (audit only):** **37**

## 2. D-032 Locked Acceptance Results (Post-`±1` Snapping)
- **Deduplicated Talmud → Tosefta (Lieberman) candidates:** **24** (already in baseline: **8** [Sefaria: **8**, Yefeh Einayim: **0**]; net-new: **16**)
- **Accepted Talmud → Tosefta (`score >= 28`):** **3** (**0** Bavli · **3** Yerushalmi)
  - `±1` snapped among accepted: **0** (**0** rescued from `< 28`)
- **Accepted Two-Hop Bavli ↔ Yerushalmi (High):** **0** pairs (**0** bidirectional entries; out of **0** net-new / **0** total co-cited pairs; already in baseline: **0** [Sefaria: **0**, Yefeh Einayim: **0**])

## 3. Accepted Two-Hop Bavli ↔ Yerushalmi Pairs
| # | Bavli Ref | Yerushalmi Ref | Via TK | Score (pw / ov / sh) | Bavli Hebrew | Yerushalmi Hebrew |
|---|---|---|---|---|---|---|

## 4. `Tosefta Maasrot (Lieberman)` English Coverage & License
- Non-empty Hebrew halakhot: **49** · English: **0** (**0%**)
- Hebrew edition: The Tosefta according to to codex Vienna. Third Augmented Edition, JTS 2001 (CC-BY)

## 5. Sample — Top 10 Accepted Talmud → Tosefta Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Jerusalem Talmud Maasrot 1:1:1 | Tos. Maasrot (Lieberman) 1:1 | TK 1:1:4 | prose (ובירושלמי פ"א ה"א) | **55** (9w / 21% / 9t) | — | …וְכָל שֶׁאֵין תְּחִילָּתוֹ אוֹכֶל אֲבָל סוֹפוֹ אוֹכֶל… | …כל שאין תחלתו אוכל אבל סופו אוכל],… |
| 2 | Jerusalem Talmud Maasrot 5:1:1 | Tos. Maasrot (Lieberman) 3:8 | TK 3:8:1 | link | **42** (6w / 13% / 11t) | — | משנה: הָעוֹקֵר שְׁתָלִים מִתּוֹךְ שֶׁלּוֹ וְנוֹטֵעַ מִתּוֹךְ… | העוקר שתלים מתוך שלו ליטעון בחוצה לארץ,… |
| 3 | Jerusalem Talmud Maasrot 4:4:8 | Tos. Maasrot (Lieberman) 3:10 | TK 3:10:1 | prose (בירושלמי פ"ד ה"ד) | **29** (4w / 9% / 7t) | — | הַצְּלָף בֵּית שַׁמַּי אוֹמְרִים כִּלְאַיִם בַּכֶּרֶם וְאֵינוֹ… | …נחלקו בית שמיי ובית הלל על הבורר… |

## 6. Sample — 10 Borderline Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Jerusalem Talmud Maasrot 4:4:8 | Tos. Maasrot (Lieberman) 3:10 | TK 3:10:1 | prose (בירושלמי פ"ד ה"ד) | **29** (4w / 9% / 7t) | — | הַצְּלָף בֵּית שַׁמַּי אוֹמְרִים כִּלְאַיִם בַּכֶּרֶם וְאֵינוֹ… | …נחלקו בית שמיי ובית הלל על הבורר… |
| 2 | Jerusalem Talmud Maasrot 2:4:10 | Tos. Maasrot (Lieberman) 2:2 | TK 2:2:2 | link (sec) | **19** (2w / 2% / 7t) | — | …בַּעֲנָבִים לֹא יֹאכַל בִּתְאֵנִים. כְּנַפְשְׁךָ. כָּל דָּבָר… | …אומ' לא יאכל מהן עראי. וחכמים אומ'… |
| 3 | Jerusalem Talmud Maasrot 2:4:10 | Tos. Maasrot (Lieberman) 2:3 | TK 2:3:1 | prose (בירושלמי פ"ב ה"ד) | **18** (2w / 4% / 6t) | — | …אוֹמֵר לֹא יֹאכַל הַפּוֹעֵל יוֹתֵר עַל שְׂכָרוֹ… | …אומ' לא יאכל מהן עריי, ומעשרן דמיי.… |

## 7. Sample — 5 Low-Scoring Rejected Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Jerusalem Talmud Maasrot 2:3:1 | Tos. Maasrot (Lieberman) 2:1 | TK 2:1:3 (+2) | link (sec) | **9** (0w / 0% / 6t) | — | …יֹאכַל עַד שֶׁיְּעַשֵּׂר דִּבְרֵי רִבִּי מֵאִיר. רִבִּי… | …ופטורין עד שמגיעין לאותו מקום. לפיכך אם… |
| 2 | Jerusalem Talmud Maasrot 5:2:5 | Tos. Maasrot (Lieberman) 3:8 | TK 3:8:1 (+1) | link (sec) | **9** (0w / 0% / 6t) | — | …הַתּוֹסֶפֶת חַיָיב. רִבִּי אֲבִינָא עוּלָא בְּרִבִּי יִשְׁמָעֵאל… | …זה חייב, מפני שמוציאן מידי מעשרות. ר'… |
| 3 | Jerusalem Talmud Maasrot 1:4:8 | Tos. Maasrot (Lieberman) 2:12 | TK 2:12:1 | link | **8** (0w / 0% / 5t) | — | …יִרְמְיָה מִן הָדָא. וְעוֹד אָמַר רִבִּי לִיעֶזֶר… | …גרוגרות מן המקצה, לא יאכל עד שיעשר… |
| 4 | Jerusalem Talmud Maasrot 4:1:3 | Tos. Maasrot (Lieberman) 2:2 | TK 2:2:3 | prose (בירוש' פ"ד ה"א) | **5** (0w / 0% / 3t) | — | …הַמְקַטֵּף שִׁיבֳּלִין לְעִיסָתוֹ לְאוֹכְלָן מְלִילוֹת נִטְבְּלוּ לַעֲשׂוֹתָן… | …בתורם שבלין ועתיד לעשותן גורן, ענבים ועתיד… |
| 5 | Jerusalem Talmud Maasrot 4:1:1 | Tos. Maasrot (Lieberman) 3:2 | TK 3:2:1 | prose (בירושלמי פ"ד ה"א) | **3** (0w / 0% / 2t) | — | …הַמְטַבֵּל בַּשָּׂדֶה פָּטוּר. הַפּוֹצֵעַ זֵיתִים שֶׁיֵּצֵא מֵהֶן… | …השחלים בשדה הרי זה חייב. תינוקות שטמנו… |
