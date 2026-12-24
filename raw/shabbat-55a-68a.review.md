# Yefeh Einayim on Shabbat 55a–68a — review (Batch 6)

Reviewed 2026-12-21 against local text only (no network): Bavli Shabbat from `raw/ye-sources/` and every cached target. 126 seed rows = 11 behind the 11 net-new parallels + 38 behind the 32 corroborations + 37 still needing verification + 40 recorded only. Status: approved (`raw/shabbat-55a-68a.approved.json`).

Seed: 126 citation rows (`raw/shabbat-55a-68a.yefeh-einayim.json`). Pure Rishonim notes and internal cross-references listed in the seed's scope notes are not rows.

## Net-new parallels (11) — provenance `yefeh-einayim`

| Bavli | Target | Anchor | Evidence |
|---|---|---|---|
| Shabbat 55a:5-7 | Midrash Tanchuma, Mishpatim 7:4 | דכתיב ויאמר | Midrash Tanchuma, Mishpatim 7:4: "ויאמר ה' אליו עבר בתוך העיר … והתוית תו על מצחות האנשים הנאנחים והנאנקים … אמרה מדת הדין … היה בידם למחות ולא מחו" = Bavli 55a:5-7. |
| Shabbat 59b:2 | Midrash Tanchuma, Vayishlach 5:1 | לא תצא אשה | Midrash Tanchuma, Vayishlach 5:1: "מהו שתצא אשה בעיר של זהב בשבת. כך שנו רבותינו, לא תצא אשה בעיר של זהב … ואם יצאה בהן לרשות הרבים, חיבת חטאת" = Bavli 59b:2 "לא תצא אשה בעיר של זהב, ואם יצתה חייבת חטאת". Yefeh Einayim prints סי' ו'; the passage is Sefaria's Vayishlach 5:1. |
| Shabbat 60b:4 | Bamidbar Rabbah 14:4 | לא יצא האיש בסנדל המסומר | Bamidbar Rabbah 14:4: "כמה מסמרין יהיו בו בסנדל, רבי יוחנן אמר חמשה … רב הונא אמר שבעה … רבי היה נותן אחד עשר על זה ושלשה עשר על זה" = Bavli 60b:4 ("רבי יוחנן אמר: חמש בזה וחמש בזה. ורבי חנינא אמר: שבע"). Yefeh Einayim prints פי"ג פי"ד; the passage is Bamidbar Rabbah 14:4. Listed under the mishnah at 60a:7; the matching lines are 60b:4. |
| Shabbat 62b:19 | Vayikra Rabbah 16:1 | ומשקרות עינים | Vayikra Rabbah 16:1 reads Isaiah 3:16 phrase by phrase: "יען כי גבהו בנות ציון ותלכנה נטויות גרון ומשקרות עינים … שהיתה אחת מהן לובשת תכשיטיה והיתה מטה גרונה" = Bavli 62b:19 (Rava son of Rav Ilai on the same verse). Yefeh Einayim prints פ"ט ויקרא רבה; the passage on "ומשקרות עינים" is Vayikra Rabbah 16:1. |
| Shabbat 64b:15 | Sifra, Metzora Parashat Zavim, Chapter 9:12 | והדוה בנדתה | Sifra, Metzora Parashat Zavim, Chapter 9:12: "זקנים הראשונים היו אומרים תהיה בנדתה, לא תכחול ולא תפקוס עד שתבא במים. עד שבא רבי עקיבא ולמד" = the baraita at Bavli 64b:15. The print cites "ספרא מצורע, בסופו" (D-079); read in the D-079 fetch (D-080). |
| Shabbat 64b:10-11 | Jerusalem Talmud Shabbat 6:5:2 | איידי דתנא זקינה | JT Shabbat 6:5:2: "ובלבד שלא תצא לא ילדה בשלזקינה ולא זקינה בשלילדה" = the baraita at Bavli 64b:10, "ובלבד שלא תצא ילדה בשל זקנה וזקנה בשל ילדה", which 64b:11 explains. Yefeh Einayim: in the Yerushalmi both are forbidden (D-079). Yefeh Einayim prints ה"א; Sefaria/Guggenheimer numbering is 6:5:2. |
| Shabbat 64b:16 | Jerusalem Talmud Eruvin 8:9:4 | כ"מ שאסרו | Bavli 64b:16 "כל מקום שאסרו חכמים מפני מראית העין — אפילו בחדרי חדרים אסור" (Rav) = JT Eruvin 8:9:4 "דרב אמר. כל שאסור משום מראית העין אפילו בחדרי חדרים אסור". |
| Shabbat 64a:3-5 | Sifrei Bamidbar 157:8 | ת"ר שק אין לי | Sifrei Bamidbar 157:8: "או עור או שק, אין לי אלא שק. מנין לעשות כל מעשה עזים כשק? אמרת ק"ו: ומה המת חמור … שרץ הקל" = Bavli 64a:3-5 ("שק — אין לי אלא שק … הרי הוא אומר במת … טימא בשרץ, וטימא במת"). |
| Shabbat 65b:4 | Sifra, Shemini, Section 9:3 | ושנינו בת"כ | Sifra, Shemini, Section 9:3: "אי מה מעין מטהר בזוחלין אף מקוה מטהר בזוחלין… תלמוד לומר אך מעין – המעין מטהר בזוחלין והמקוה באשבורן" = Bavli 65b:4 (Shmuel: "אין המים מטהרין בזוחלין אלא פרת ביומי תשרי"). |
| Shabbat 59a:3 | Sifra, Metzora Parashat Zavim, Chapter 2:5 | יכול כפה סאה | Sifra, Metzora Parashat Zavim, Chapter 2:5: "ת"ל וכל הכלי ריבה. יכול אפילו כפה סאה וישב עליו, תרקב וישב עליה? ת"ל אשר ישב עליו – המיוחד לישיבה, לא שאומר לו עמוד ונעשה מלאכתנו" = Bavli 59a:3. Yefeh Einayim prints ת"כ פרש' זבים פרק ז' (first misread as שמיני, D-059); the zav passage on Lev. 15:6 is Sefaria's Parashat Zavim, Chapter 2:5. |
| Shabbat 60a:1 | Jerusalem Talmud Shabbat 6:3:3 | בסולם אחר שליבותיו | JT 6:3:3: "וכן היה רבי נחמיה אומר. בטבעת אחר חותמה. בסולם אחר שליביו. בקולב אחר מעמידיו" = R. Nechemiah at Bavli 60a:1, "בקולב הלך אחר מסמרותיו. בסולם הלך אחר שליבותיו". Tractate: Yefeh Einayim prints עירובין פ"ו ה"ג, but JT Eruvin 6:3 (local) has no ladder passage. The wording stands at the same chapter and halakhah of JT Shabbat, 6:3:3, so the print names the wrong tractate (D-071). |

## Corroborations (32) — `alsoAttestedBy: yefeh-einayim` on both directions

| Anchor line | Existing entry | Anchor | Evidence |
|---|---|---|---|
| Shabbat 57a:7 | `p-shabbat-57a.1_17--jerusalem-talmud-shabbat-6.1.2` | אר"נ בר יצחק | JT 6:1:2: "רב נחמן בר יעקב אמר. על ידי שהיא מתרתן שהן חצין בנידתה" (Bavli 57a:7, Rav Nachman bar Yitzchak). |
| Shabbat 57b:15 | `p-shabbat-57b.17--jerusalem-talmud-shabbat-6.1.5` | כל שהוא למטה מן השבכה | JT 6:1:5: "לא בטוטפת … דבר שהוא נותן במקום הטוטפת … רבי שמעון בן אלעזר מתיר. רבי אחא בשם כהנא. אתיא דרבי שמעון בן לעזר כרבי" (Bavli 57b:12-15). |
| Shabbat 57b:18 | `p-shabbat-57b.17--jerusalem-talmud-shabbat-6.1.9` | משום ר"ש אמרו | JT 6:1:9: "אין יוצאין באיסטמא … רבי שמעון בן אלעזר אומר. אף אין בה משום עטרה לכלות" (Bavli 57b:17-18 "משום רבי שמעון אמרו"). |
| Shabbat 58a:8 | `p-shabbat-58a.1_19--jerusalem-talmud-shabbat-6.1.4` | זה וזה מקבלין | JT 6:1:4: "יוצא הוא בזוגין שבכסותו … אית תניי תני. בין אילו בין אילו מקבלין טומאה. ואית תניי תני … אין מקבלין טומאה" (Bavli 58a:8-9). |
| Shabbat 59a:9 | `p-shabbat-59a.9--jerusalem-talmud-shabbat-6.1.10` | אמר רבב"ח אר"י | JT 6:1:10: "ולא בעיר שלזהב. רב יהודה אמר. כגון ירושלם דדהב" (Bavli 59a:9 "ירושלים דדהבא"). |
| Shabbat 59b:2 | `p-shabbat-59b.2--jerusalem-talmud-shabbat-6.1.10` | ר"א אומר יוצאה | JT 6:1:10: "תמן תנינן. שנים משם רבי אליעזר. יוצאה אשה בעיר שלזהב" (Bavli 59b:2). |
| Shabbat 60a:7 | `p-shabbat-60a.7--jerusalem-talmud-shabbat-6.2.1` | לא יצא האיש בסנדל המסומר | JT 6:2:1 (mishnah): "לא יצא האיש בסנדל מסומר" (Bavli 60a:7). |
| Shabbat 60a:13 | `p-shabbat-60a.1_13--jerusalem-talmud-shabbat-6.2.2` | א"ה אפילו בחול נמי | JT 6:2:2: "מפני מה גזרו על סנדל מסומר … ולא בשעת השמד" (Bavli 60a:13 "אי הכי, בחול נמי ליתסר"). |
| Shabbat 60b:18 | `p-shabbat-60b.14--jerusalem-talmud-shabbat-6.2.3` | עד שלש עשרה | JT 6:2:3: "רבי היה נותן שלשה עשר בזה ואחד עשר בזה" (Bavli 60b:18 "רבי מתיר עד שלש עשרה"). |
| Shabbat 61a:2 | `p-shabbat-61a.1_18--jerusalem-talmud-shabbat-6.2.10` | רב אמר | JT 6:2:10: "שמואל אמר. על אותה שאין בה מכה הוא נותן … רבי יוחנן אמר. על אותה שיש בה מכה … כשהוא נועל נועל שלימין" (Bavli 61a:2-10). |
| Shabbat 63b:5 | `p-shabbat-63b.6--jerusalem-talmud-shabbat-6.4.3` | בירית זו אצעדה | JT 6:4:3: "בירית. כל שהיא יחידית. כבלים. כל שהשלשלת בנתים. רבי יהודה אומר. בירית זו אצעדה" (Bavli 63b:5-9). |
| Shabbat 64a:20 | `p-shabbat-64a.20--jerusalem-talmud-shabbat-6.4.3` | כומז זה טפוס | JT 6:4:3: "וכומז. יש אומרין. זה טפוס שלרחם" (Bavli 64a:20). |
| Shabbat 64b:13 | `p-shabbat-64b.3_7--jerusalem-talmud-shabbat-6.1.11` | ר' ענני בר ששון | JT 6:1:11: "רבי אנייני בר סוסיי אמר משום רבי ליעזר. כל מקום שאמרו. לא תצא … מותרת לצאת בו בחצר … ובכבול ובפיאה נכרית בחצר" (Bavli 64b:12-14, "רבי ענני בר ששון"). |
| Shabbat 64b:15 | `p-shabbat-64b.15--jerusalem-talmud-gittin-9.11.3` | והדוה בנדתה | JT Gittin 9:11:3: "כתיב והדוה בנידתה … זקינים הראשונים היו אומרים. תהא בנידתה. לא תכחול ולא תפקוס עד שתבוא במים. אמר להן רבי עקיבה" (Bavli 64b:15). The print has this citation at "והדוה בנדתה", פ"ט הי"א (D-079). |
| Shabbat 64b:16 | `p-shabbat-64b.16--jerusalem-talmud-kilayim-9.1.9` | כ"מ שאסרו | JT Kilayim 9:1:9: "רב אמר כל שהוא אסור מפני מראית העין אפילו בחדרי חדרים אסור" (Bavli 64b:16). |
| Shabbat 65a:8 | `p-shabbat-65a.1_17--jerusalem-talmud-shabbat-6.5.4` | בשל כסף | JT 6:5:4: "מסתברא בשן שלזהב שעמדה לה ביוקר לא תצא" (Bavli 65a:8 "לא שנו אלא של זהב, אבל בשל כסף"). |
| Shabbat 65a:12 | `p-shabbat-65a.12--jerusalem-talmud-shabbat-6.6.1` | הבנות קטנות | JT 6:6:1 (mishnah): "הבנות יוצאות בחוטין אפילו בקיסמים שבאזניהן" (Bavli 65a:12). |
| Shabbat 65a:12 | `p-shabbat-65a.1_17--jerusalem-talmud-shabbat-6.6.3` | ואפי' בקסמין | JT 6:6:3: "לא תקבל עליך מתניתא אלא. אבל לא בקיסמין שבאזניהן" (Bavli 65a:12 "ואפילו בקיסמין"). |
| Shabbat 65b:5 | `p-shabbat-65b.1_10--jerusalem-talmud-shabbat-6.7.2` | סיפא אתאן למטבע | JT 6:7:2: "לא שנו אלא מטבע ואבן. הא באגוז מותר" (Bavli 65b:5 "סיפא אתאן למטבע"). |
| Shabbat 65b:10 | `p-shabbat-65b.10--jerusalem-talmud-shabbat-6.8.1` | דברי ר' מאיר | JT 6:8:1 (mishnah): "הקיטע יוצא בקב שלו דברי רבי יוסי ורבי מאיר אוסר" (Bavli 65b:10). The names are reversed: in the Bavli R. Meir permits and R. Yose forbids. |
| Shabbat 66b:20 | `p-shabbat-66b.20--tosefta-shabbat-lieberman-4.12` | יוצאין באבן תקומה | Tosefta Shabbat (Lieberman) 4:12: "יוצאה באבן תקומה, אם נפלה תחזיר" (Bavli 66b:20). Yefeh Einayim cites תוספתא שבת פ"ו (another edition's numbering); Lieberman 4:12. |
| Shabbat 67a:12 | `p-shabbat-67a.12--jerusalem-talmud-shabbat-6.9.3` | יוצאין בביצת | JT 6:9:3: "יוצאין בביצת החרגול ובשן … ובמסמר הצלוב" (Bavli 67a:11-12). Yefeh Einayim cites ה"ט / ה"י; Sefaria/Guggenheimer numbering is 6:9. |
| Shabbat 67a:14 | `p-shabbat-67a.1_18--jerusalem-talmud-shabbat-6.9.4` | אביי ורבא | JT 6:9:4: "רבי שמואל רבי אבהו בשם רבי יוחנן. כל שהוא מרפא אין בו משום דרכי האמרי" (Bavli 67a:14 Abaye and Rava). Yefeh Einayim prints ה"י; Sefaria/Guggenheimer numbering is 6:9:4. |
| Shabbat 67a:15 | `p-shabbat-67a.1_18--jerusalem-talmud-sheviit-4.4.4` | אילן שמשיר פירותיו | JT Shevi'it 4:4:4: "אילן שהוא מנבל פירותיו סוקרין אותו בסיקרא ומטעינין אותו אבנים" (Bavli 67a:15). Yefeh Einayim prints שביעית פ"ד ה"ו; Sefaria/Guggenheimer numbering is 4:4:4. |
| Shabbat 67a:17 | `p-shabbat-67a.17--tosefta-shabbat-lieberman-7.20` | בפרק אמוראי | Tosefta Shabbat (Lieberman) 7:20, the end of the Tosefta's "Amorite" chapters: "עמד עצם בגרונו נותן על ראשו מאותו המין" (Bavli 67a:17 "בפרק אמוראי"). |
| Shabbat 67b:6 | `p-shabbat-67b.6--tosefta-shabbat-lieberman-7.6` | אשתה ואותיר | Tosefta Shabbat (Lieberman) 7:6: "האומר יתיר ונותר, הרי זה מדרכי האמורי" (Bavli 67b:6 "אשתה ואותיר"). |
| Shabbat 68a:3 | `p-shabbat-68a.2--jerusalem-talmud-shabbat-7.1.2` | אמר ר' יוסי בר אבין | JT 7:1:2: "מהו גדול. אמר רבי יוסה בירבי בון. שהוא גדול מכלל שביעית … תני בר קפרא. כלל גדול אמרו במעשרות" (Bavli 68a:3-5). |
| Shabbat 68a:5 | `p-shabbat-68a.5--sifra-kedoshim-chapter-1-7` | כל שהוא אוכל ונשמר | Sifra, Kedoshim, Chapter 1:7: "מה קציר מיוחד שהוא אוכל ונשמר וגידולו מן הארץ ולקיטתו כאחד ומכניסו לקיום" = the rule of פאה quoted at Bavli 68a:5. The Batch 6 candidate list read ספרי קדושים פ"ד; the page yod-dalet scan prints "שם. בת"כ. קדושים פ"א", which is Sifra, Kedoshim, Chapter 1:7 (corrected in D-061). |
| Shabbat 55a:17 | `p-shabbat-55a.17_18--vayikra-rabbah-37.1` | אמר ר' אמי אין מיתה | Vayikra Rabbah 37:1: "אמר רבי אמי אין מיתה בלא חטא ואין יסורין בלא עון" = Bavli 55a:17-18, with the same two verses. Yefeh Einayim prints פכ"ז; chapter 27 has no such passage, and the wording is in chapter 37 (פל"ז). |
| Shabbat 55b:12 | `p-shabbat-55b.1_20--jerusalem-talmud-sotah-1.4.5` | כל האומר בני עלי | JT Sotah 1:4:5: "ישכיבון כתיב. שהיו הנשים מביאות קיניהין לטהר לבתיהן והיו משהין אותן. הקדוש ברוך הוא מעלה עליהן כאילו הן שוכבין אותן" = the defence of the sons of Eli at Bavli 55b:12-13. Yefeh Einayim prints סוטה פ"ה ה"ה; JT Sotah 5 has no passage on the sons of Eli, and the wording is 1:4:5 (פ"א ה"ד). |
| Shabbat 56a:3 | `p-shabbat-56a.1_16--jerusalem-talmud-sotah-1.4.5` | קופה יתירה | JT Sotah 1:4:5: "ויטו אחרי הבצע. שהיו נוטלין מעשר ודנין … והיו מניחין צרכיהן שלישראל והיו הולכין ועוסקין בפרקמטיא" = the tannaitic readings of "ויטו אחרי הבצע" at Bavli 56a:3. Yefeh Einayim prints סוטה פ"ח ה"ה; JT Sotah 8 has no such passage, and the wording is 1:4:5 (פ"א ה"ד). |
| Shabbat 56b:14 | `p-shabbat-56b.14--jerusalem-talmud-avodah-zarah-1.2.8` | ירד גבריאל | JT Avodah Zarah 1:2:8: "יום שנתחתן שלמה לפרעה נכה מלך מצרים ירד מיכאל ונעץ קנה בים והעלה שלעטוט … וזה הוא כרך גדול שברומי" = Bavli 56b:14, where the angel is Gabriel. Yefeh Einayim prints ע"ז פ"ה ה"ג; chapter 5 has no such passage, and the story is 1:2:8 (פ"א). |

## Needs verification (37)

| Seed | Amud | Anchor | Cited | Why |
|---|---|---|---|---|
| ye-sha-55a-mid-01 | 55a | מעולם לא יצתה | Vayikra Rabbah 27 | Vayikra Rabbah 27 (local since Batch 6b) has no "מעולם לא יצתה מדה טובה" passage. |
| ye-sha-55a-mid-05 | 55a | דכתיב ויאמר | Midrash Tehillim 13 | Midrash Tehillim 13 (local since Batch 6b) has no "והתוית תו" passage. |
| ye-sha-55a-mid-06 | 55a | הנאנחים והנאנקים | Midrash Tehillim 13 | Midrash Tehillim 13 (local since Batch 6b) has no "הנאנחים והנאנקים" passage. |
| ye-sha-55a-mid-07 | 55a | אלו ב"א | Vayikra Rabbah 27 | Vayikra Rabbah 27 (local since Batch 6b) has no ת"ו / "אלו בני אדם שקיימו את התורה" passage. |
| ye-sha-55a-mid-08 | 55a | אלו ב"א | Devarim Rabbah 8 | Devarim Rabbah 8 (local) has no "תו" / "אלו בני אדם שקיימו את התורה" passage. |
| ye-sha-55a-yt-01 | 55a | אלו ב"א | Jerusalem Talmud Sanhedrin 10:1 | JT Sanhedrin 10 (local since Batch 6b) has no ת"ו / "אלו בני אדם" passage. |
| ye-sha-55a-mid-09 | 55a | אלו ב"א | Midrash Tanchuma, ? | Citation unreadable in the scan. |
| ye-sha-55b-mid-01 | 55b | אמרו מה"ש | Sifrei Devarim 310 | Sifrei Devarim 310 (local since Batch 6b) has no "מלאכי השרת … מפני מה קנסת מיתה" passage. |
| ye-sha-55b-mid-02 | 55b | רשב"א אומר אף משה | Sifrei Bamidbar 136 | Sifrei Bamidbar 136 (local since Batch 6b) has Moses longing for a death like Aaron, not "אף משה ואהרן בחטאם מתו". |
| ye-sha-55b-mid-03 | 55b | ר"א אומר פותה | Devarim Rabbah 8 | Devarim Rabbah 8 (local) has no "ראובן … בלבל מצעו" passage. |
| ye-sha-55b-mid-04 | 55b | ר"א אומר פותה | Midrash Tanchuma, Vayechi | Midrash Tanchuma, Vayechi (local) has no "פחז / בלבל מצעו" passage. |
| ye-sha-55b-mid-05 | 55b | ר"א אומר פותה | Sifrei Devarim ? | Citation unreadable in the scan. |
| ye-sha-56b-mid-01 | 56b | דר' נתן רמי כתיב | Vayikra Rabbah 13 | Neither Vayikra Rabbah 13 nor chapter 23 (local since D-071), the other reading in the candidate list, has R. Natan's contradiction on Solomon. |
| ye-sha-56b-mid-02 | 56b | דר' נתן רמי כתיב | Midrash Mishlei 28 | Midrash Mishlei 28 (local since Batch 6b) has no R. Natan / David passage. |
| ye-sha-56b-mid-03 | 56b | דר' נתן רמי כתיב | Midrash Tanchuma, Shemot | Midrash Tanchuma, Shemot (local) has no matching passage. |
| ye-sha-58a-yt-02 | 58a | ה"מ בתינוק | Jerusalem Talmud Shabbat 6:1 | JT Shabbat 6:1 (local) has no "בתינוק" passage; the anchor is not found on Sefaria 58a. |
| ye-sha-58a-yt-03 | 58a | כל שהוא אריג | Jerusalem Talmud Shabbat 6:1 | JT Shabbat 6:1 (local) has no "לה לילך" / אריג passage; the anchor is not found on Sefaria 58a. |
| ye-sha-60b-yt-01 | 60b | חמש בזה | Jerusalem Talmud Sanhedrin 1:8 | JT Sanhedrin 1 (local since Batch 6b) has no halakha 1:8 in Sefaria/Guggenheimer and no nails / משמרות passage. |
| ye-sha-60b-bv-01 | 60b | מסתברא טעמי' דר"א בר"ש | Yevamot 117a | Yevamot 117a (local) has no passage on R. Elazar b. R. Shimon or nails. |
| ye-sha-60b-mid-01 | 60b | מסתברא טעמי' דר"א בר"ש | Pesikta Rabbati 3 | Pesikta Rabbati 3:1 (local) has no matching passage. |
| ye-sha-62a-yt-01 | 62a | לא תצא אשה במחט | Jerusalem Talmud Megillah 1:8 | JT Megillah 1:8 (local since Batch 6b) has no needle / ring passage. |
| ye-sha-62b-mid-01 | 62b | קנישקנין | Vayikra Rabbah 25 | Vayikra Rabbah 25 (local) has no "קנישקנין" passage. |
| ye-sha-62b-yt-01 | 62b | הלוך וטפוף | Jerusalem Talmud Shabbat 6:4 | JT Shabbat 6 (local) has no "הלוך וטפוף" passage. |
| ye-sha-62b-mid-03 | 62b | מור ואפרסמון | Vayikra Rabbah 27 | Vayikra Rabbah 27 (local) has no "מור ואפרסמון" passage. The exposition of the daughters of Zion stands at Vayikra Rabbah 16:1, credited on 62b:19 from another row. |
| ye-sha-62b-mid-04 | 62b | מלמד שפרחה בהן צרעת | Sifra, ? | Citation unreadable in the scan. |
| ye-sha-62b-mid-05 | 62b | שנשפכו כקיתון | Bamidbar Rabbah 10 | Bamidbar Rabbah 10 (local) has no "כקיתון" passage. |
| ye-sha-63a-mid-01 | 63a | לא יצא האיש לא בסיף | ? ? | Citation unreadable in the scan. |
| ye-sha-63a-bv-01 | 63a | אין בין עוה"ז | Avodah Zarah 19a | Avodah Zarah 19a (local since Batch 6b) has no "אין בין העולם הזה לימות המשיח" passage. |
| ye-sha-63b-mid-01 | 63b | ומנין לאריג כ"ש | Sifra, Tazria Parashat Negaim, Chapter 14 | Sifra, Tazria Parashat Negaim, Chapter 14 (local) has no "אריג" passage. |
| ye-sha-64a-yt-01 | 64a | מופנה מצד א' | Jerusalem Talmud Shabbat 6:4 | JT Shabbat 6:4 (local) has no "מופנה" passage. |
| ye-sha-64a-yt-02 | 64a | מופנה מצד א' | Jerusalem Talmud Sanhedrin 4:1 | JT Sanhedrin 4:1 (local since Batch 6b) has no "מופנה" passage. |
| ye-sha-64a-mid-03 | 64a | מת אתקיש לש"ז | Sifrei Bamidbar ? | Citation unreadable in the scan. |
| ye-sha-65a-yt-04 | 65a | מאי צינית | Jerusalem Talmud Gittin 8:8 | JT Gittin 8:8 (local) has no "צינית" passage. |
| ye-sha-66a-yt-01 | 66a | מאי תנא אמר שמואל | Jerusalem Talmud Shabbat 6:6 | JT 6:8:2 has Shmuel on the קב as a sandal ("יוצאין בו משום סנדל"), not "מאן תנא … רבי מאיר היא" (Bavli 66a:10); not clean enough. |
| ye-sha-67b-yt-01 | 67b | אשתה ואותיר | Jerusalem Talmud Berakhot 6:8 | JT Berakhot 6 (curated, local) has no "אשתה ואותיר" passage; the Tosefta row is credited above. |
| ye-sha-67b-mid-01 | 67b | כל שוכח עיקר שבת | Midrash Tanchuma, Pekudei | Midrash Tanchuma, Pekudei (local since Batch 6b) has no "השוכח עיקר שבת" passage. |
| ye-sha-68a-yt-03 | 68a | ולבר קפרא | Jerusalem Talmud ? ? | Citation unreadable in the scan. |

## Recorded, not ingested (40)

- Yalkut Shimoni (25): 55a ילקוט משלי תתקנ"ט, 55a ילקוט יחזקאל ש"ס, 55a ילקוט יחזקאל ש"ס, 55a ילקוט יחזקאל ש"ס, 55b ילקוט שופטים ס"ח, 55b ילקוט פנחס תשע"ו, 55b ילקוט שופטים ס"ח, 55b ילקוט שמואל ע"ו, 55b ילקוט שמואל ק"מ, 56a ילקוט שמואל ק"מ, 56a ילקוט שמואל קכ"ו, 56b ילקוט שמואל קכ"ו, 56b ילקוט מלכים קפ"ו, 56b ילקוט מלכים רל"ו, 56b ילקוט מלכים רל"ז, 59a ילקוט שמיני תקס"ז, 62b ילקוט ישעיה שכ"ח, 63a ילקוט תהלים תרנ"ט, 63a ילקוט משלי תתקל"ד, 63a ילקוט איוב תתקכ"ה, 63a ילקוט רות תר"א, 63b ילקוט מטות תשפ"ו, 63b ילקוט תהלים תתס"ט, 63b ילקוט שמיני תקמ"ט, 67a ילקוט משלי תתקס"ו — recorded but not resolved, as for Berakhot.
- Mishnah (1): Mishnah Kelim 11:8 (59b) — no Mishnah-target category.
- 55a "מעולם לא יצתה" → Midrash Tanchuma, Masei 7: Marked "ועי'" (Tanchuma Masei 7): an analogy pointer, not a parallel (D-055).
- 55a "מעולם לא יצתה" → Midrash Tehillim 13: Marked "ועי'" (Midrash Tehillim 13 for "מעולם לא יצתה"): an analogy pointer (D-055); the Midrash Tehillim 13 rows on 55a "דכתיב ויאמר" / "הנאנחים" wait on the fetch.
- 55b "כל האומר בני עלי" → Tosefta Sotah 4: A new Tosefta target (Tosefta Sotah) with no existing link from 55b:12: recorded only (D-052).
- 55b "כל האומר בני שמואל" → Midrash Shmuel 27: Marked "ועי' מדרש שמואל פכ"ז": an analogy pointer (D-055).
- 58a "זוג של בהמה" → Tosefta Kelim Bava Metzia 4:8: Tosefta Kelim Bava Metzia 4:8: no existing link from 58a:19; new Tosefta targets are recorded only (D-052).
- 58b "מספורת" → Tosefta Kelim Bava Metzia 3:3: Tosefta Kelim Bava Metzia 3:3: no existing link from 58b:11; recorded only (D-052).
- 59a "סנדל של בהמה" → Tosefta Kelim Bava Metzia 3:3: Tosefta Kelim Bava Metzia 3:3: no existing link from 59a:6; recorded only (D-052).
- 61b "משום מראית עין" → Jerusalem Talmud Sheviit 3:3: JT Shevi'it 3:3:1 shares only the phrase "מפני מראית העין" in another context; a stock phrase, not a parallel (D-049).
- 63b "מוסף שק על הבגד" → Tosefta Kelim Bava Metzia 1:7: Tosefta Kelim Bava Metzia 1:7: no existing link from 63b:18; recorded only (D-052).
- 64a "נאמר בגד ועור בשרץ" → Sifrei Bamidbar 159: Sifrei Bamidbar 159: recorded only, as the candidate list directs.
- 64a "אמר להן משה לישראל" → Sifrei Bamidbar 139: Sifrei Bamidbar 139: recorded only, as the candidate list directs.
- 64a "מפ"מ הוצרכו מישראל" → Tosefta Kelim Bava Metzia 4:8: Tosefta Kelim Bava Metzia 4:8: no existing link from 64a:23; recorded only (D-052).
- 66a "סנדל של סיידין" → Tosefta Eduyot 2:8: Tosefta Eduyot 2:8: no existing link from 66a; recorded only (D-052).
- 67a "אילן שמשיר פירותיו" → Tosefta Sheviit 4: Tosefta Shevi'it ch. 4: no existing link from 67a:15; recorded only (D-052). The Yerushalmi row is credited through JT Shevi'it 4:4:4.
- Tosafot anchors (0): .

## Folded rows

- 57b "טוטפת המוקפת" rides with "כל שהוא למטה מן השבכה" (JT 6:1:5); 59b "לא תצא אשה" with "ר"א אומר יוצאה" (JT 6:1:10); 61a "עשית של שמאל" and "כשהוא נועל" with "רב אמר" (JT 6:2:10); 63b "א"ל ר"ה" with "בירית" (JT 6:4:3); 68a "דאילו מעשר" with "ר' יוסי בר אבין" (JT 7:1:2).

## Anchor placements and numbering

- Yefeh Einayim's Yerushalmi halakha numbers in ch. 6 differ from Sefaria/Guggenheimer: printed ה"ב for עיר של זהב is 6:1:10; ה"ו/ה"ז for the בנות קטנות and קיטע mishnayot are 6:6 and 6:8; ה"י for דרכי האמורי is 6:9:4.
- The Bamidbar Rabbah sandal-nails passage is listed under the 60a mishnah but matches 60b:4; "ר' ענני בר ששון" is 64b:13, credited through the existing 64b:3-7 → JT 6:1:11 link.

## Batch 6b

The 20-request fetch (the 19 Batch 6b titles and Bereshit Rabbah 30) landed with 0 errors. Of the 21 rows waiting on it: 2 new parallels (Sifrei Bamidbar 157:8 on 64a:3-5; Sifra, Shemini, Section 9:3 on 65b:4) and 19 still held with reasons above. The 68a "אוכל ונשמר" row is now credited through the existing 68a:5 → Sifra, Kedoshim, Chapter 1:7 link (the page yod-dalet scan prints "בת"כ. קדושים פ"א"; the Batch 6 list's פ"ד was corrected in D-061). `Sifra, Metzora Parashat Zavim, Chapter 7` is added to the fetch script for the 59a row.

## D-061 re-check (Batch 7)

Chapter 7 of Parashat Zavim turned out to be on the niddah (Lev. 15:24). After the Batch 7 fetch of Section 1 and Chapters 1-3, the 59a row "יכול כפה סאה" is promoted: Bavli 59a:3 = Sifra, Metzora Parashat Zavim, Chapter 2:5 ("יכול אפילו כפה סאה וישב עליו, תרקב וישב עליה? … המיוחד לישיבה, לא שאומר לו עמוד ונעשה מלאכתנו"). The 68a corroboration note now follows the page yod-dalet scan ("בת"כ. קדושים פ"א").

## D-071 re-check

The held rows were searched by their wording in every local work, and the cited chapter was read segment by segment. One new parallel: 60a:1 → JT Shabbat 6:3:3 (the print gives the same chapter and halakhah under עירובין). Three corroborations: 55a:17 → Vayikra Rabbah 37:1 (printed פכ"ז), 55b:12 → JT Sotah 1:4:5 (printed פ"ה ה"ה) and 56a:3 → JT Sotah 1:4:5 (printed פ"ח ה"ה).

## D-072 re-check

The D-071 fetch settles the three queued rows. One corroboration: 56b:14 → JT Avodah Zarah 1:2:8 (printed פ"ה ה"ג). 56b "דר' נתן רמי" stays held. The Gittin citation on 64b waited for the print; it stands at 64b:15 and is credited there (D-079).

## Ledger buckets

Mirrors the Held / Unresolved Citations Ledger in `TASKS.md`. Held 37 = unreadable 6 + source/edition/chapter mismatch 31 + likely slip / re-check 0. Recorded only (non-error): 40.

- Unreadable / corrupted print (6): `ye-sha-55a-mid-09`, `ye-sha-55b-mid-05`, `ye-sha-62b-mid-04`, `ye-sha-63a-mid-01`, `ye-sha-64a-mid-03`, `ye-sha-68a-yt-03`
- Source / edition / chapter mismatch (31): `ye-sha-55a-mid-01`, `ye-sha-55a-mid-05`, `ye-sha-55a-mid-06`, `ye-sha-55a-mid-07`, `ye-sha-55a-mid-08`, `ye-sha-55a-yt-01`, `ye-sha-55b-mid-01`, `ye-sha-55b-mid-02`, `ye-sha-55b-mid-03`, `ye-sha-55b-mid-04`, `ye-sha-56b-mid-01`, `ye-sha-56b-mid-02`, `ye-sha-56b-mid-03`, `ye-sha-58a-yt-02`, `ye-sha-58a-yt-03`, `ye-sha-60b-yt-01`, `ye-sha-60b-bv-01`, `ye-sha-60b-mid-01`, `ye-sha-62a-yt-01`, `ye-sha-62b-mid-01`, `ye-sha-62b-yt-01`, `ye-sha-62b-mid-03`, `ye-sha-62b-mid-05`, `ye-sha-63a-bv-01`, `ye-sha-63b-mid-01`, `ye-sha-64a-yt-01`, `ye-sha-64a-yt-02`, `ye-sha-65a-yt-04`, `ye-sha-66a-yt-01`, `ye-sha-67b-yt-01`, `ye-sha-67b-mid-01`
