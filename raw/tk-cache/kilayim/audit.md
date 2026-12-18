# Tosefta Kifshutah Precision Audit — Kilayim (D-032)

## 1. Corpus & Extraction Summary
- **TK Book:** Tosefta Kifshutah on Kilayim (**381** non-empty DH comments)
- **Raw Sefaria `/api/links/` (same tractate):** **0** Bavli · **40** Yerushalmi
- **Prose-recovered Yerushalmi citations:** **32** total (**14** new beyond `/api/links/` on the same DH)
- **Cross-tractate catalog links (audit only):** **51** Bavli · **9** Yerushalmi
- **Non-catalog Talmud links (audit only):** **65**

## 2. D-032 Locked Acceptance Results (Post-`±1` Snapping)
- **Deduplicated Talmud → Tosefta (Lieberman) candidates:** **49** (already in baseline: **17** [Sefaria: **17**, Yefeh Einayim: **0**]; net-new: **32**)
- **Accepted Talmud → Tosefta (`score >= 28`):** **7** (**0** Bavli · **7** Yerushalmi)
  - `±1` snapped among accepted: **3** (**2** rescued from `< 28`)
- **Accepted Two-Hop Bavli ↔ Yerushalmi (High):** **0** pairs (**0** bidirectional entries; out of **0** net-new / **0** total co-cited pairs; already in baseline: **0** [Sefaria: **0**, Yefeh Einayim: **0**])

## 3. Accepted Two-Hop Bavli ↔ Yerushalmi Pairs
| # | Bavli Ref | Yerushalmi Ref | Via TK | Score (pw / ov / sh) | Bavli Hebrew | Yerushalmi Hebrew |
|---|---|---|---|---|---|---|

## 4. `Tosefta Kilayim (Lieberman)` English Coverage & License
- Non-empty Hebrew halakhot: **92** · English: **0** (**0%**)
- Hebrew edition: The Tosefta according to to codex Vienna. Third Augmented Edition, JTS 2001 (CC-BY)

## 5. Sample — Top 10 Accepted Talmud → Tosefta Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Jerusalem Talmud Kilayim 7:1:1 | Tos. Kilayim (Lieberman) 4:11 | TK 4:11:7 | link | **73** (14w / 32% / 14t) | -1 (8→73) | …בְסִילוֹן. הִבְרִיכָהּ בְּסֶלַע אַף עַל פִּי שֶׁאֵין… | …גביו. הבריכה שבסלע, אף על פי שאין… |
| 2 | Jerusalem Talmud Kilayim 6:3:1 | Tos. Kilayim (Lieberman) 4:7 | TK 4:7:7 | link | **71** (30w / 28% / 28t) | -1 (22→71) | …מוּדְלֶה עַל מִקְצַת תְּאֵינָה. אָמַר לוֹ מַה… | …שמודלה על מקצת תאנה, אמ' לו מה… |
| 3 | Jerusalem Talmud Kilayim 2:1:1 | Tos. Kilayim (Lieberman) 1:16 | TK 1:16:5 | link | **70** (17w / 25% / 19t) | -1 (34→70) | משנה: כָּל סְאָה שֶׁיֵּשׁ בָּהּ רוֹבַע זֶרַע… | כל סאה שיש בה רובע ממין אחר… |
| 4 | Jerusalem Talmud Kilayim 1:1:1 | Tos. Kilayim (Lieberman) 1:1 | TK 1:1:1 | prose (ירושלמי פ"א ה"א) | **50** (8w / 35% / 3t) | — | …וְהַזְּוָנִין אֵינָן כִּלְאַיִם זֶה בְזֶה. הַשְּׂעוֹרִים וְשִׁבּוֹלֶת… | …במינו אינן כלאים זה בזה, ושאר ירקות… |
| 5 | Jerusalem Talmud Kilayim 4:3:2 | Tos. Kilayim (Lieberman) 3:3 | TK 3:3:6 (+1) | link | **44** (9w / 10% / 5t) | — | …אוֹסֵר שָׁלֹשׁ כְּנֶגֶד שָׁלֹשׁ. זָרַע כְּנֶגֶד הַבֵּנַיִין… | …מטעתה, שלש כנגד שלש. ניטלה אחת מן… |
| 6 | Jerusalem Talmud Kilayim 3:6:6 | Tos. Kilayim (Lieberman) 2:14 | TK 2:14:2 | link | **44** (6w / 18% / 9t) | — | …אוֹ לַעֲשׂוֹת לוֹ מְחִיצָה גְבוֹהָה עֲשָׂרָה טְפָחִים.… | …וצריך לעשות מחיצה גבוהה עשרה טפחים, ורחבה… |
| 7 | Jerusalem Talmud Kilayim 4:6:3 | Tos. Kilayim (Lieberman) 3:3 | TK 3:3:7 | link (sec) | **32** (4w / 14% / 7t) | — | …לָעְזָר מֵאַרְבַּע אַמּוֹת וְעַד שְׁמוֹנֶה אָסוּר וּמְקַדֵּשׁ.… | …והזנב מארבע אמות ועד שמונה. היו שתים… |

## 6. Sample — 10 Borderline Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Jerusalem Talmud Kilayim 4:6:3 | Tos. Kilayim (Lieberman) 3:3 | TK 3:3:7 | link (sec) | **32** (4w / 14% / 7t) | — | …לָעְזָר מֵאַרְבַּע אַמּוֹת וְעַד שְׁמוֹנֶה אָסוּר וּמְקַדֵּשׁ.… | …והזנב מארבע אמות ועד שמונה. היו שתים… |
| 2 | Jerusalem Talmud Kilayim 5:7:1 | Tos. Kilayim (Lieberman) 3:16 | TK 3:16:3 | prose (בירושלמי ספ"ה) | **26** (4w / 13% / 4t) | — | …אֵינוֹ כִּלְאַיִם. וַחֲכָמִים אוֹמְרִים כִּלְאַיִם. וְהַקִּינַרָס כִּלְאַיִם… | …אין כלאים, וחכמים אומ' כלאים. אמ' ר'… |
| 3 | Jerusalem Talmud Kilayim 9:1:1 | Tos. Kilayim (Lieberman) 5:12 | TK 5:12:3 | prose (בירושלמי פ"ט ה"א) | **26** (3w / 8% / 8t) | — | …וְהַפִּשְׁתָּן שֶׁטְּרָפָן זֶה בְזֶה. הַשֵּׂירָיִין וְהַכַּלָּךְ אֵין… | …בזמן שטרפן זה בזה והביא פשתן ביניהן… |
| 4 | Jerusalem Talmud Kilayim 4:3:2 | Tos. Kilayim (Lieberman) 3:1 | TK 3:1:6 | link | **24** (3w / 5% / 7t) | — | …חֲמִישִּׁית אֵי זוֹ הִיא נֶאֱמַר. אִם הָיוּ… | אי זו היא קרחת הכרם, כרם שחרב… |
| 5 | Jerusalem Talmud Kilayim 2:3:1 | Tos. Kilayim (Lieberman) 1:16 | TK 1:16:7 (+1) | link | **23** (2w / 3% / 11t) | — | …נְטוּעָה וְנִמְלַךְ לְזוֹרְעָהּ לֹא יֹאמַר אֶזְרַע וְאַחַר… | …חטין, ונמלך לזרעה שעורים לא יזרע עד… |
| 6 | Jerusalem Talmud Kilayim 1:5:1 | Tos. Kilayim (Lieberman) 1:2 | TK 1:2:1 | link | **21** (3w / 16% / 2t) | -1 (3→21) | …לְזֶה כִּלְאַיִם זֶה בְזֶה. | …אינן כלאים זה בזה. |
| 7 | Jerusalem Talmud Kilayim 8:4:7 | Tos. Kilayim (Lieberman) 1:8 | TK 1:8:2 | link (sec) | **21** (3w / 9% / 4t) | — | …מִדְבָּר כִּלְאַיִם זֶה בְזֶה. אַוָוז עִם אַוַוז… | …לזה, כלאים זה בזה. |
| 8 | Jerusalem Talmud Kilayim 6:4:1 | Tos. Kilayim (Lieberman) 4:7 | TK 4:7:3 | link (sec) | **21** (2w / 2% / 9t) | — | …בַּכֶּרֶם אֵין בָּהֶן וְעוֹד חוּץ מִפִּיסְקֵי עָרִיס.… | …אומ' אין מחיצה, אלא עד שתהא עשוייה… |

## 7. Sample — 5 Low-Scoring Rejected Candidates
| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |
|---|---|---|---|---|---|---|---|---|
| 1 | Jerusalem Talmud Kilayim 8:1:4 | Tos. Kilayim (Lieberman) 1:19 | TK 1:19:2 | prose (בירושלמי פ"ח ה"א) | **6** (0w / 0% / 4t) | — | …שָׁם שְׂדֵה תְבוּאָה וְהִקְרִיחַ לְתוֹכָהּ אַרְבַּע אַמּוֹת.… | שדה שעלו בה עשבים, אין מחייבין אותו… |
| 2 | Jerusalem Talmud Kilayim 5:3:2 | Tos. Kilayim (Lieberman) 5:18 | TK 5:18:2 | prose (בירושלמי ה"ג,) | **3** (0w / 0% / 2t) | — | …מֵימַר אֲפִילוּ אֵינוֹ מְבָרֵיק כְּדֵי הוּא וַעֲבוֹדָתוֹ.… | …כתפו] אפילו להוציא עליה את הזבל. ור'… |
| 3 | Jerusalem Talmud Kilayim 5:4:3 | Tos. Kilayim (Lieberman) 3:10 | TK 3:10:2 | link | **3** (0w / 0% / 2t) | — | …שֵׁשׁ אוֹ שֶׁבַע עַל שֶׁבַע הָדָא מְסַיְיעָא… | …ליעזר או' זורעין בתוכו שלשה זרעונין, אחד… |
| 4 | Jerusalem Talmud Kilayim 7:1:2 | Tos. Kilayim (Lieberman) 1:10 | TK 1:10:1 | link | **3** (0w / 0% / 2t) | — | …שְלֹשָׁה. אִין כְרִבִּי עֲקִיבָה אֲפִילוּ מִן הַצַּד… | אין נוטעין שרביט של רמון ולא עקצין… |
| 5 | Jerusalem Talmud Kilayim 5:3:3 | Tos. Kilayim (Lieberman) 3:14 | TK 3:14:1 | link | **2** (0w / 0% / 1t) | — | …טְפָחִים הֲרֵי אֵילּוּ מוּתָּרִין. שַׁנְיָיא הִיא שֶׁאֲוֵיר… | …דשאים, הרי הן כלאים בכרם. |
