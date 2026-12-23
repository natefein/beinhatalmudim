# Yefeh Einayim on Shabbat 2a–11b — review (Batches 1 and 1b)

Reviewed 2026-12-21 against local text only (no network). Batch 1b re-checked the held rows against the texts fetched by `scripts/fetch-shabbat-ye-texts.ts` into `raw/ye-sources/` (gitignored). 91 seed rows = 24 approved + 25 behind the 23 corroborations + 20 still needing verification + 12 Yalkut/Mishnah + 13 rows in lexical or principle lists. Status: approved (`raw/shabbat-2a-11b.approved.json`).

Seed: 91 citation rows + 3 Rashi/Tosafot anchors (`raw/shabbat-2a-11b.yefeh-einayim.json`).

## Net-new parallels — provenance `yefeh-einayim`

## Batch 1 (10)

| Bavli | Target | Anchor | Evidence |
|---|---|---|---|
| Shabbat 2a:3 | Jerusalem Talmud Shabbat 1:1:17 | העני חייב ובעה"ב פטור | JT 1:1:17: "והיא שתהא ידו שלעני בתוך עשרה … בשהיו פניו הפוכות לפלטיא". |
| Shabbat 2b:15 | Jerusalem Talmud Shabbat 1:1:2 | תרתי סרי הוויין | Bavli 2b:15 "תרתי סרי הויין"; JT 1:1:2 asks the same count ("ניתני שנים עשר פטור"). |
| Shabbat 5a:1 | Jerusalem Talmud Shabbat 11:1:3 | לא מחייב ר' | Bavli 5a:1 "לא מחייב רבי אלא ברשות היחיד מקורה" = JT 11:1:3 "לא חייב רבי אלא על ידי רשות היחיד מקורה". |
| Shabbat 6a:14 | Jerusalem Talmud Shabbat 1:1:23 | אדם עומד | JT 1:1:23 lists the threshold with sea, valley and karmelit ("ים ובקעה ואיסטווה ואסקופה וכרמלית"). |
| Shabbat 6b:5 | Jerusalem Talmud Shabbat 1:1:23 | איזוהי רה"ר | Bavli 6b:5 asks why the desert is not listed; JT 1:1:23 lists it ("איסטרטייא ופלטיא ומדבר"). |
| Shabbat 7a:1 | Jerusalem Talmud Eruvin 2:5:4 | קרפף יותר | Bavli 7a:1 (קרפף beyond בית סאתים, הזורק לתוכו חייב) = JT Eruvin 2:5:4 ("קרפף שיש בו עד בית סאתים … וזרק מרשות הרבים לתוכו חייב"). |
| Shabbat 9b:1 | Jerusalem Talmud Shabbat 1:2:10 | מפסיקין לק"ש | JT Shabbat 1:2:10 discusses "מפסיקין לקרית שמע ואין מפסיקין לתפילה" (R. Acha / R. Ba). |
| Shabbat 10a:12-13 | Nedarim 7a:7 | מרחץ שאמרו | Bavli 10a:13 Rabina's question "הזמינו לבית הכסא … לבית המרחץ" = Nedarim 7a:7. |
| Shabbat 11a:6 | Bereshit Rabbah 44:12 | יפה תענית | Bereshit Rabbah 44:12 quotes "יפה תענית לחלום כאש בנערת. אמר רב יוסף ובו ביום" (Bavli 11a:6). Sefaria links BR 44:12 only to 11a:7. |
| Shabbat 11a:10 | Jerusalem Talmud Shabbat 1:3:8 | באמת אמרו | JT 1:3:8: "כל מקום ששנינו באמת הלכה למשה מסיני" on this mishnah's "באמת". |

## Batch 1b: deferred in Batch 1, now resolved (Shabbat 9b / 11a English cached) (3)

| Bavli | Target | Anchor | Evidence |
|---|---|---|---|
| Shabbat 9b:1 | Jerusalem Talmud Berakhot 1:2:8 | מפסיקין לק"ש | JT Berakhot 1:2:8 quotes this mishnah: "תמן תנינן מפסיקין לקרית שמע ואין מפסיקין לתפילה". |
| Shabbat 9b:3 | Jerusalem Talmud Berakhot 4:1:16 | אסור לטעום | Bavli 9b:3 R. Yehoshua ben Levi (no tasting before Minchah) = JT Berakhot 4:1:16 R. Yehoshua ben Levi: pray Minchah before going up to the אריסטון. |
| Shabbat 11a:8 | Jerusalem Talmud Berakhot 1:2:9 | א"ר יוחנן לא שנו | JT Berakhot 1:2:9: R. Yochanan in the name of R. Shimon bar Yochai, "כגון אנו שעוסקין בתלמוד תורה אפילו לקרית שמע אין אנו מפסיקין". |

## Batch 1b: newly verified (11)

| Bavli | Target | Anchor | Evidence |
|---|---|---|---|
| Shabbat 3a:2 | Jerusalem Talmud Berakhot 2:6:3 | ומפיס מורסא | Bavli 3a:2 (Shmuel: מפיס מורסא is פטור ומותר) = JT Berakhot 2:6:3 "מה בינה למיפיס מורסא בשבת … ובלבד שלא יתכוין לעשותה פה". |
| Shabbat 4b:1-2 | Jerusalem Talmud Shabbat 11:1:4 | דבעי רבה | Bavli 4b:1-2 (do R. Akiva and the Sages dispute below or above ten handbreadths?) = JT 11:1:4 "שמואל אמר. לא שנו אלא למטה מעשרה … מילתיה דרבי אלעזר אמרה. אפילו למעלה מעשרה". |
| Shabbat 5a:1 | Jerusalem Talmud Gittin 8:3:9 | לא מחייב ר' | Bavli 5a:1 "לא מחייב רבי אלא ברשות היחיד מקורה" = JT Gittin 8:3:9 "מתניתא דרבי. דרבי עבד מחיצה כממשו … רבי אומר. מקורה". |
| Shabbat 7a:1 | Eruvin 67b:6 | קרפף יותר | Bavli 7a:1 = Eruvin 67b:6 word for word: "אמר עולא אמר רבי יוחנן: קרפף יותר מבית סאתים שלא הוקף לדירה … הזורק לתוכו חייב". |
| Shabbat 10b:2 | Vayikra Rabbah 9:9 | אסור לאדם שיתן שלום | Vayikra Rabbah 9:9: "ששמו של הקדוש ברוך הוא נקרא שלום … ויקרא לו ה' שלום … מכאן שאסור לו לאדם לשאל בשלום חברו במקום מטנף". |
| Shabbat 10b:2 | Sifrei Bamidbar 42:2 | משום שנאמר | Sifrei Bamidbar 42:2: "גדול השלום ששמו של הקב"ה קרוי שלום שנאמר ויקרא לו ה' שלום" (the verse of Bavli 10b:2). |
| Shabbat 10b:7 | Bereshit Rabbah 84:8 | לעולם אל ישנה | Bereshit Rabbah 84:8: "צריך אדם שלא לשנות בן מבניו, שעל ידי כתנת פסים שעשה אבינו יעקב ליוסף … וישנאו אתו" = Bavli 10b:7. |
| Shabbat 11a:1 | Bereshit Rabbah 42:6 | כ"ז דכתיב | Bavli 11a:1 counts the years of Gen. 14:4 ("שתים עשרה שנה עבדו … ושלש עשרה שנה מרדו"); Bereshit Rabbah 42:6 counts the same verse (R. Yose: 12 + 13; R. Shimon b. Gamliel: 13 in all). |
| Shabbat 11a:7 | Jerusalem Talmud Nedarim 8:1:6 | לוה אדם תעניתו | Bavli 11a:7 Rav Yehuda "לוה אדם תעניתו ופורע" = JT Nedarim 8:1:6 "דרב אמר. לווה אדם תעניתו ופורע". |
| Shabbat 2b:2 | Sifra, Tazria Parashat Negaim, Section 2:4 | מראות נגעים שנים | Sifra, Tazria Parashat Negaim, Section 2:4: "מכאן אמרו: מראות נגעים שנים שהם ד׳ – בהרת עזה כשלג …" (Bavli 2b:2 "מראות נגעים, שנים שהן ארבעה"). |
| Shabbat 3a:5 | Sifra, Vayikra Dibbura DeChovah, Section 7:8 | בעשותה העושה | Sifra, Vayikra Dibbura DeChovah, Section 7:8: "בעשותה אחת – העושה את כולה ולא העושה מקצתה. כיצד? שנים אוחזים …" (Bavli 3a:5). |

## Corroborations — `alsoAttestedBy: yefeh-einayim` on both directions

## Batch 1 (17)

| Anchor line | Existing entry | Anchor | Evidence |
|---|---|---|---|
| Shabbat 2a:1 | `p-shabbat-2a.1_7--jerusalem-talmud-shabbat-1.1.2` | יציאות השבת | JT 1:1:2 opens the halakha on "שתים שהן ארבע". |
| Shabbat 5a:7 | `p-shabbat-5a.7--jerusalem-talmud-shabbat-1.1.18` | ר' יוסי בר"י | JT 1:1:18: "תני רבי הושעיה. מנורה שהיא עומדת ברשות הרבים". |
| Shabbat 5a:15 | `p-shabbat-5a.1_18--jerusalem-talmud-shabbat-1.1.14` | בעי ר' יוחנן | JT 1:1:14: "רבי יוחנן בעי. היה עומד ברשות הרבים וזרק וקידם וקלטה". |
| Shabbat 5a:12 | `p-shabbat-5a.11_12--zevachim-15a.8_9` | אכפל תנא | Zevachim 15a:8-9: "במקום מדרון. איבעית אימא: בגומא. ואיבעית אימא: בסמיכא. ואיכפל תנא לאשמועינן כל הני" (Bavli 5a:11-12, the same objection to a string of forced cases). Read against the local text in D-077. |
| Shabbat 6a:8 | `p-shabbat-6a.1_16--jerusalem-talmud-shabbat-1.1.11` | המוציא מחנות לפלטיא | Anchor is Sefaria 6a:8 (Vilna 5b). JT 1:1:11: Ben Azzai and the Sages dispute. |
| Shabbat 6a:9 | `p-shabbat-6a.9--jerusalem-talmud-shabbat-1.1.23` | ארבע רשויות לשבת | JT 1:1:23 opens "ארבע רשויות לשבת". |
| Shabbat 6a:15 | `p-shabbat-6a.1_16--jerusalem-talmud-shabbat-1.1.26` | ואם היתה אסקופה | JT 1:1:26: "ואמר רבי יוסה. איסקופה שאמרו רחבה ארבעה". |
| Shabbat 6b:10 | `p-shabbat-6b.10--jerusalem-talmud-shabbat-1.1.24` | הבקעה בימות החמה | JT 1:1:24: "בקעה. דתנינן. הבקעה בימות החמה". |
| Shabbat 7a:4 | `p-shabbat-7a.1_9--jerusalem-talmud-shabbat-1.1.25` | בין העמודים נדון ככרמלית | JT 1:1:25: "סימטיות שבין העמודים נידונין ככרמלית". |
| Shabbat 7b:1 | `p-shabbat-7b.1--jerusalem-talmud-shabbat-11.3.2` | הזורק ד"א | JT Shabbat 11:3:2 (Guggenheimer): "רבי חייה בשם רבי יוחנן. תיפתר שהיתה דבילה שמינה". Cited as "פ' הזורק"; the passage is Guggenheimer 11:3:2. |
| Shabbat 7b:1 | `p-shabbat-7b.1--jerusalem-talmud-kilayim-6.2.4` | הזורק ד"א | JT Kilayim 6:2:4 (Guggenheimer): "רבי חייא בשם רבי יוחנן תיפתר שהיתה דבילה שמינה". Printed (Vilna) Kilayim 6:4 / 6:3; the same passage is Guggenheimer 6:2:4 (D-004). |
| Shabbat 8b:10 | `p-shabbat-8b.1_15--jerusalem-talmud-shabbat-1.1.26` | אי אסקופה מאי | The only JT Shabbat 1:1 parallel covering 8b:10; JT 1:1:26 discusses the threshold. |
| Shabbat 9b:4 | `p-shabbat-9b.1_8--jerusalem-talmud-shabbat-1.2.2` | סמוך למנחה גדולה | JT 1:2:2: "אנן תנינן סמוך למנחה. תני רבי חייה סמוך לחשיכה". |
| Shabbat 9b:6 | `p-shabbat-9b.1_8--jerusalem-talmud-shabbat-1.2.4` | התחלת מרחץ | JT 1:2:4: "התחלת המרחץ … רבי זריקן בשם רבי חנינא אמר משיתיר חגורו". |
| Shabbat 10a:3 | `p-shabbat-10a.3--devarim-rabbah-10.1` | מסיר אזנו | Devarim Rabbah 10:1: "כל מי שמסיר אזנו משמע תורה תפלתו נמאסת, שנאמר (משלי כח, ט): מסיר אזנו משמע תורה גם תפלתו תועבה" = the verse R. Zera applies at Bavli 10a:3 to one who leaves his study to pray; the midrash speaks of any refusal to hear Torah. Credited through the existing link (D-050); confirmed against the local text in D-077 (D-062). |
| Shabbat 11a:8 | `p-shabbat-11a.8--jerusalem-talmud-shabbat-1.2.11` | א"ר יוחנן לא שנו | JT Shabbat 1:2:11: R. Yochanan in the name of R. Shimon bar Yochai. |
| Shabbat 11b:6 | `p-shabbat-11b.1_13--jerusalem-talmud-shabbat-1.3.2` | דתניא לא יצא | JT 1:3:2: the tailor's-needle baraita with R. Meir and R. Yehuda. |

## Batch 1b (6)

| Anchor line | Existing entry | Anchor | Evidence |
|---|---|---|---|
| Shabbat 2a:1 | `p-shabbat-2b.1_17--jerusalem-talmud-shevuot-1.1.2` | יציאות השבת | JT Shevuot 1:1:2 on "יציאות שבת שתים שהן ארבע" (חיוב and פטור), the question the Bavli takes up on 2b; the existing link covers 2b:1-17. |
| Shabbat 3b:5 | `p-shabbat-3b.1_13--jerusalem-talmud-shabbat-1.1.16` | היתה ידו מלאה פירות | JT 1:1:16: "וידו מליאה פירות פשוטה לחוץ וקדש עליו היום אסור להחזירה … למטה מעשרה … למעלה מעשרה" (Bavli 3b:5-6). |
| Shabbat 5b:8 | `p-shabbat-5b.1_11--jerusalem-talmud-shabbat-1.1.7` | א"ר יוחנן המעביר | JT 1:1:7: R. Yochanan "עד שיטול על מנת להניח … נטל לאכול ונמלך"; R. Yose "המהלך כמניח" (Bavli 5b:8). |
| Shabbat 9a:5 | `p-shabbat-9a.2--jerusalem-talmud-shabbat-1.1.27` | חציו מקורה | JT 1:1:27 explains the threshold baraita "בשחצייה מקורה וחצייה אינה מקורה" = Rav Yehuda, Bavli 9a:5 (the existing link is anchored on the baraita, 9a:2). |
| Shabbat 11b:4 | `p-shabbat-11b.1_13--jerusalem-talmud-maasrot-4.2.1` | מפני שהוא מחזיר | JT Maasrot 4:2:1 (mishnah): "שותין על הגת … על החמין חייב ועל הצונין פטור מפני שהוא מחזיר את המותר" = Bavli 11b:4. Printed (Vilna) Ma'asrot 4:3; the same mishnah is Guggenheimer 4:2:1. |
| Shabbat 3a:2 | `p-shabbat-3a.1_6--jerusalem-talmud-shabbat-11.2.5` | ומפיס מורסא | JT 11:2:5: "המיפיס מורסא בשבת. אם לעשות לה פה חייב. אם להוציא ממנה הליחה פטור. אמר רבי יוחנן. לית כאן פטור אלא מותר" and the snake after it (Bavli 3a:2, Shmuel's three cases of "פטור ומותר"). Yefeh Einayim prints פי"ד ה"ג; JT Shabbat 14 (complete locally) has no such passage. The list of cases that are "פטור אלא מותר" is 11:2:5; JT Berakhot 2:6:3, credited separately on 3a:2, only mentions the abscess (D-068). |

## Needs verification (17)

| Seed | Amud | Anchor | Cited | Why |
|---|---|---|---|---|
| ye-sha-3b-yt-02 | 3b | היתה ידו מלאה פירות | Jerusalem Talmud Eruvin 10:3 | JT Eruvin 10:3:2 / 10:3:4 state R. Yehudah's rule on the air of ten handbreadths, but not the hand-full-of-fruit case. Not clean enough to pin. |
| ye-sha-6a-bv-01 | 6a | צדי רה"ר | Ketubot ? | Ketubot daf unreadable in the scan (פ"ו. or ל"א:). |
| ye-sha-6a-yt-02 | 6a | ארבע רשויות לשבת | Jerusalem Talmud Shabbat 11:1 | Local JT Shabbat 11 never mentions the four domains; the passage is JT 1:1:23 (already corroborated at 6a:9). |
| ye-sha-6b-bv-01 | 6b | הבקעה בימות החמה | ? | Work unreadable ("top of page ג"). |
| ye-sha-7b-yt-04 | 7b | באנו למחלוקת ר"מ ורבנן | Jerusalem Talmud Eruvin 10:6 | Best JT Eruvin 10:6 candidate is 10:6:6 (R. Meir, "את רואה את הכותל כגמוס"); JT Shabbat 11:3:2 states the same R. Meir / Sages dispute. Not clean enough to pin. |
| ye-sha-8b-yt-02 | 8b | אי אסקופה מאי | Jerusalem Talmud Shabbat 11:2 | Local JT Shabbat 11 never mentions the threshold (אסקופה). |
| ye-sha-8b-yt-03 | 8b | ובלבד שלא יחליפו | Jerusalem Talmud Eruvin 9:? | JT Eruvin 9 (complete locally) has no "יחליפו". R. Yochanan's ruling with "ובלבד שלא יחליף" stands twice in JT Eruvin: 1:1:26, on a threshold ten high and less than four wide (the closer one), and 10:4:2. The print gives only the chapter name כל גגות, which fits neither, so the row is not forced onto one of them. |
| ye-sha-9b-yt-03 | 9b | אסור לטעום | Jerusalem Talmud Shabbat 1:2 | No tasting-before-Minchah passage in JT Shabbat 1:2 (it is JT Berakhot 4:1:16, approved). |
| ye-sha-9b-yt-06 | 9b | סמוך למנחה גדולה | Jerusalem Talmud Berakhot 4:1 | JT Berakhot 4:1:16 (six hours = מנחה גדולה) is inferred only; the approved 9b:3 pair already points there. |
| ye-sha-10a-yt-01 | 10a | מרחץ שאמרו | Jerusalem Talmud Berakhot ? | "מרחץ שאמרו" not found in local JT Berakhot. |
| ye-sha-10a-yt-02 | 10a | מרחץ שאמרו | Jerusalem Talmud Shabbat 1:2 | "מרחץ שאמרו" not found in JT Shabbat 1:2 (1:2:4 is about when bathing begins, Bavli 9b:6, already corroborated). |
| ye-sha-10a-yt-03 | 10a | אבל הזומי והיגי | Jerusalem Talmud Shabbat 1:2 | The anchor is Bavli 7a:7 (היזמי והיגי); no matching segment in local JT Shabbat 1. |
| ye-sha-10b-mid-01 | 10b | אסור לאדם שיתן שלום | Bereshit Rabbah 10 | No greeting or "ויקרא לו ה' שלום" passage in local Bereshit Rabbah 10. |
| ye-sha-11a-mid-02 | 11a | כ"ז דכתיב | Bereshit Rabbah 48 | No Kedorlaomer / year-count passage in local Bereshit Rabbah 48. The dispute stands at Bereshit Rabbah 42:6, credited on 11a:1 from another row. |
| ye-sha-11a-mid-03 | 11a | כ"ז דכתיב | Eikhah Rabbah 1 | Eikhah vs Vayikra Rabbah unreadable; Eikhah Rabbah 1:2 has "עשרים ושש שנים" only in an unrelated context, Vayikra Rabbah 1 has nothing. |
| ye-sha-11a-mid-04 | 11a | יפה תענית | Bereshit Rabbah 17 | No matching passage in local Bereshit Rabbah 17 (the parallel is BR 44:12, approved). |
| ye-sha-11a-mid-06 | 11a | יפה תענית | Midrash Tanchuma ? | Tanchuma parasha unreadable. The same saying is in Tanchuma, Bereshit 2:10, with the printed siman ב'; a look at the parasha name in the scan would settle it. |

## Recorded, not ingested (25)

- Yalkut Shimoni (10): recorded but not resolved, as for Berakhot.
- Mishnah Eduyot 2:5, 2:3 (2): no Mishnah-target category (only Shared Mishnah between the Talmuds).
- 11a "באמת אמרו" cross-Shas list (1 row): a lexical list of "באמת אמרו" occurrences, not parallels (Berakhot threshold).
- 3a "אר"ח בר גמדא" — Pesachim 64a; Chullin 30b; ? (3 rows): A list of R. Chiyya bar Gamda's formula "נזרקה מפי חבורה": Pesachim 64a:10 shares only the formula (about Pesach, not Shabbat); Chullin 30b has no occurrence locally; the third ref is unreadable.
- 3b "בקנסו שוגג אטו מזיד" — Eruvin 108b; Eruvin 100a; Gittin 53b; JT Terumot 2:3; JT Peah 4:2; JT Peah 1:?; JT Orlah 3:6; JT Shabbat 3:1 (8 rows): A cross-Shas list of the principle "קנסו שוגג אטו מזיד" (e.g. the same stock line on Eruvin 100a:15 and Gittin 53b:7; JT Orlah 3:6:2 "קנסו בשוגג מפני מזיד"), not parallels of this sugya. Eruvin 108b does not exist (Eruvin ends at 105a): likely Eruvin 100a/100b or 101b, not guessed.
- 5a "אכפל תנא" — Ketubot 62a:10 (printed ע"ב., the wording is on ס"ב.): the idiom about another mishnah, a phrase list (D-049, D-071).
- Rashi/Tosafot anchors (3): ברש״י ד״ה שהן ארבע (2b), תוס׳ ד״ה פטורי (3a), תוס׳ ד״ה כשני (5a).

## Anchor placements differing from the printed amud

- "המוציא מחנות לפלטיא" (printed 5b) is Sefaria Shabbat 6a:8.
- "אבל הזומי והיגי" (listed under 10a) is Sefaria Shabbat 7a:7.
- "ובלבד שלא יחליפו" is Sefaria Shabbat 8b:14.
- "א"ר יוחנן המעביר" (5b) is Sefaria Shabbat 5b:8; "חציו מקורה" (9a) is 9a:5; "כ"ז דכתיב" (11a) is 11a:1 ("עשרים ושש").

## Sifra rows (resolved in Batch 2b)

The two Sifra rows were checked against the Sifra sections fetched for Batch 2b: 2b:2 "מראות נגעים שנים" is `Sifra, Tazria Parashat Negaim, Section 2:4`, and 3a:5 "בעשותה" is `Sifra, Vayikra Dibbura DeChovah, Section 7:8`. Both are now approved entries.

## D-071 re-check

The held rows were searched by their wording in every local work, and the cited chapter was read segment by segment. One new corroboration: 3a:2 "ומפיס מורסא" → JT Shabbat 11:2:5 (printed פי"ד ה"ג). 5a:12 "אכפל תנא" is found at Ketubot 62a:10 and moves to recorded only as an idiom. 8b:14 "ובלבד שלא יחליפו" stays held: two places in JT Eruvin match and the printed chapter fits neither.

## Ledger buckets

Mirrors the Held / Unresolved Citations Ledger in `TASKS.md`. Held 17 = unreadable 6 + source/edition/chapter mismatch 9 + likely slip / re-check 2. Recorded only (non-error): 25.

- Unreadable / corrupted print (6): `ye-sha-6a-bv-01`, `ye-sha-6b-bv-01`, `ye-sha-8b-yt-03`, `ye-sha-10a-yt-01`, `ye-sha-11a-mid-03`, `ye-sha-11a-mid-06`
- Source / edition / chapter mismatch (9): `ye-sha-3b-yt-02`, `ye-sha-7b-yt-04`, `ye-sha-8b-yt-02`, `ye-sha-9b-yt-06`, `ye-sha-10a-yt-02`, `ye-sha-10a-yt-03`, `ye-sha-10b-mid-01`, `ye-sha-11a-mid-02`, `ye-sha-11a-mid-04`
- Likely slip / re-check (2): `ye-sha-6a-yt-02`, `ye-sha-9b-yt-03`
