// Batch 1b / 2 / 3 / 4 / 5 / 6 fetch for Yefeh Einayim on Shabbat (D-048 – D-063). Run once from a machine that can reach Sefaria; the build
// never reads what this writes except the two raw/mh-cache/ files noted below, so re-running it changes no output.
//
//   npx tsx scripts/fetch-shabbat-ye-texts.ts [--offline] [--refetch-errors] [--only <group>[,<group>…]]
//   groups: bavli, targets, snippets, berakhot, mareh-hapanim, shabbat-commentary, shabbat-cross, pesachim, pesachim-cross,
//           eruvin-yoma-sukkah, beitzah-rosh-hashanah-taanit, kodashim-mesorat, megillah-moed-katan-chagigah-shekalim, seder-nashim, bava-kamma, bava-metzia
//
// What it caches (each request once; cached files are skipped, so a re-run makes zero network calls):
//   1. bavli    — William Davidson Hebrew + English for every Bavli Shabbat amud (2a–157b), so no future Shabbat
//                 scan stalls on a missing amud -> raw/ye-sources/shabbat/bavli/<amud>.json and <amud>.en.json
//   2. targets  — the cited texts behind held-back rows (raw/shabbat-<pages>.review.md for each batch):
//                 whole Yerushalmi chapters (Guggenheimer; Vilna halakha numbers often differ, D-004), other Bavli
//                 amudim, Midrash and Sifra sections, and Sefaria's Sifra index (exact Sifra section titles)
//                 -> raw/ye-sources/targets/<slug>.json
//   3. snippets — William Davidson Hebrew + English for Shabbat 9b and 11a in raw/mh-cache/, which the three deferred
//                 Shabbat <-> Yerushalmi Berakhot pairs need for their curated reverse snippet (D-026 invariant: every
//                 other-tractate snippet carries full English). Shabbat 9b/11a are already in raw/tk-cache/, which the
//                 build's text lookup reads first, so adding them here changes no other parallel.
//
//   4. berakhot — the Bavli amudim that Guggenheimer cites in his notes on JT Berakhot (D-081, D-082, D-083),
//                 and pages that comments of Tosefta Kifshutah (D-084) and Mareh HaPanim (D-085) on Berakhot need
//                 -> raw/ye-sources/targets/
//   5. mareh-hapanim — Mareh HaPanim on JT Berakhot, one request per chapter, for D-085. Sefaria's sections are chapter,
//                 halakhah, segment and comment, and the segments are those of the Yerushalmi on this site
//                 -> raw/ye-sources/mareh-hapanim/berakhot-<chapter>.json
//   6. shabbat-commentary — for D-087: the 8 chapters of JT Shabbat not yet cached, with Guggenheimer's notes (they are in
//                 his English), and Mareh HaPanim on all 24 chapters -> raw/ye-sources/targets/ and
//                 raw/ye-sources/mareh-hapanim/shabbat-<chapter>.json
//   7. shabbat-cross — for D-088: the pages of other Bavli tractates that Guggenheimer cites on JT Shabbat, those that
//                 Sefaria links to it as a whole page, and the page after each. Hebrew only: these tractates load live, so
//                 no snippet needs the English -> raw/ye-sources/targets/
//   8. pesachim — for the commentaries on Pesachim: the 6 chapters of JT Pesachim not yet cached, with Guggenheimer's
//                 notes, Mareh HaPanim on chapters 1-7 (Sefaria has none on 8-10), and the 50 Bavli Pesachim amudim that no
//                 cache holds, Hebrew only -> raw/ye-sources/targets/ and raw/ye-sources/mareh-hapanim/pesachim-<chapter>.json
//   9. pesachim-cross — the pages of other Bavli tractates that Guggenheimer, Mareh HaPanim and Tosefta Kifshutah cite on
//                 Pesachim, those that Sefaria links to JT Pesachim, and the page after a cited or linked one. Hebrew only:
//                 these tractates load live -> raw/ye-sources/targets/
//  10. eruvin-yoma-sukkah — for the commentaries on Eruvin, Yoma and Sukkah, in one run: the 17 chapters of their Yerushalmi
//                 not yet cached, with Guggenheimer's notes; Mareh HaPanim on all 23 chapters; the 129 Bavli amudim of the
//                 three tractates that no cache holds; the pages of other tractates that Sefaria links to them, and the page
//                 after each. Then the run reads those notes and Tosefta Kifshutah (raw/tk-cache/), and fetches the pages
//                 that they cite and no cache holds (commentaryCitations.ts), with the page after each that Guggenheimer
//                 cites. Bavli pages in Hebrew only -> raw/ye-sources/targets/ and raw/ye-sources/mareh-hapanim/
//  11. beitzah-rosh-hashanah-taanit — the same for Beitzah, Rosh Hashanah and Taanit, in one run (D-099): 6 chapters of their
//                 Yerushalmi, Mareh HaPanim on all 13, and 33 Bavli amudim; with six pages that earlier passes wait for
//  12. kodashim-mesorat — for the Mesorat HaShas pilot on Seder Kodashim (D-103): every Bavli page on either end of a Sefaria
//                 link that touches one of its nine tractates and that no cache holds. The list is read from
//                 raw/live-tractates/, so nothing is written here by hand. Hebrew only -> raw/ye-sources/targets/
//  13. megillah-moed-katan-chagigah-shekalim — the same as 10 and 11 for the last four tractates of Seder Moed, in one run
//                 (D-104): 15 chapters of their Yerushalmi, Mareh HaPanim on all 18, and the Bavli amudim that no cache holds
//                 (Shekalim has none); with Bava Batra 14a, which D-101 waits for. The amudim and the pages that Sefaria links
//                 are read from raw/live-tractates/ and the caches, so nothing is written here by hand
//  14. seder-nashim — the same as 13 for the seven tractates of Seder Nashim, in one run, Yevamot first (D-110): the chapters of
//                 their Yerushalmi that no cache holds, Mareh HaPanim on all 71, the Bavli amudim that no cache holds, the pages
//                 that Sefaria links to the Yerushalmi with the page after each, eight pages that D-103 waits for, and the pages
//                 that the notes cite
//
// Requests are at least 400 ms apart and retried with back-off on 429 / 5xx; other failures are cached as
// <file>.error.json (retry with --refetch-errors). --offline only reports what is missing. Sefaria headers come from
// scripts/lib/sefariaHeaders.ts (the only reader of SEFARIA_API_KEY; the key is never printed).

import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { getTractateSectionIds } from '../src/app/tractates';
import { type BavliPage, amudimOf, guggenheimerPages, hebrewPages } from './lib/commentaryCitations';
import { BAVLI, type MesoratRawLink, parseRef } from './lib/mesoratClusters';
import { sefariaFetchHeaders } from './lib/sefariaHeaders';
import { MH_CACHE_DIR, mhCacheStem } from './rawStore';
import { OTHER_BAVLI_EDITIONS } from './strategies/mesoratHashasStrategy';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const RAW = join(ROOT, 'raw');
const OUT = join(RAW, 'ye-sources');
const args = process.argv.slice(2);
const OFFLINE = args.includes('--offline');
const REFETCH_ERRORS = args.includes('--refetch-errors');
const ONLY = args.includes('--only') ? (args[args.indexOf('--only') + 1] ?? '').split(',') : null;
const API = process.env.SEFARIA_API ?? 'https://www.sefaria.org/api'; // override only for testing
const DELAY_MS = 400;
const USER_AGENT = 'bein-hatalmudim-ye-fetch/1.0';
const GUGGENHEIMER_HE = 'The Jerusalem Talmud, edition by Heinrich W. Guggenheimer. Berlin, De Gruyter, 1999-2015';
const GUGGENHEIMER_EN = 'The Jerusalem Talmud, translation and commentary by Heinrich W. Guggenheimer. Berlin, De Gruyter, 1999-2015';
/** The only edition on Sefaria; public domain. */
const MAREH_HAPANIM_HE = 'Piotrków, 1898-1900';
const enc = encodeURIComponent;

interface SefariaBody {
  ref?: string;
  error?: string;
  versions?: { language?: string; versionTitle?: string; text?: unknown }[];
}
interface Job {
  group: 'bavli' | 'targets' | 'snippets' | 'berakhot' | 'mareh-hapanim' | 'shabbat-commentary' | 'shabbat-cross' | 'pesachim' | 'pesachim-cross' | 'eruvin-yoma-sukkah' | 'beitzah-rosh-hashanah-taanit' | 'kodashim-mesorat' | 'megillah-moed-katan-chagigah-shekalim' | 'seder-nashim' | 'bava-kamma' | 'bava-metzia';
  label: string;
  /** Absolute cache path without ".json". */
  base: string;
  url: string;
  check: (body: SefariaBody) => string | null;
}

const hasText = (t: unknown): boolean => (Array.isArray(t) ? t.some(hasText) : typeof t === 'string' && t.trim() !== '');
const hasVersion = (b: SefariaBody, lang: 'he' | 'en', title?: string) =>
  (b.versions ?? []).some((v) => v.language === lang && (!title || v.versionTitle === title) && hasText(v.text));
const dirOf = (book: string) => book.toLowerCase().replace(/ /g, '-');
const slug = (ref: string) => ref.replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '');

const davidson = (group: Job['group'], ref: string, base: string): Job[] => {
  const { he, en } = OTHER_BAVLI_EDITIONS;
  return [
    {
      group,
      label: `${ref} (Hebrew)`,
      base,
      url: `${API}/v3/texts/${enc(ref)}?version=${enc(`hebrew|${he.versionTitle}`)}`,
      check: (b) => (hasVersion(b, 'he', he.versionTitle) ? null : 'no William Davidson Hebrew in response'),
    },
    {
      group,
      label: `${ref} (English)`,
      base: `${base}.en`,
      url: `${API}/v3/texts/${enc(ref)}?version=${enc(`english|${en.versionTitle}`)}`,
      check: (b) => (hasVersion(b, 'en', en.versionTitle) ? null : 'no William Davidson English in response'),
    },
  ];
};

// ---------------------------------------------------------------- what to fetch

/** Whole Yerushalmi chapters cited by held-back Batch 1 rows (see raw/shabbat-2a-11b.review.md). */
const YERUSHALMI_CHAPTERS = [
  'Shevuot 1', // 2a יציאות השבת
  'Gittin 8', // 5a לא מחייב ר'
  'Nedarim 8', // 11a לוה אדם תעניתו
  'Maasrot 4', // 11b מפני שהוא מחזיר (printed 4:3; Sefaria links 4:2)
  'Shabbat 11', // 6a ארבע רשויות, 8b אי אסקופה (11:2), 4b דבעי רבה
  'Eruvin 9', // 8b ובלבד שלא יחליפו (פ' כל גגות)
  'Eruvin 10', // 3b היתה ידו מלאה פירות (10:3), 7b באנו למחלוקת (10:6)
  'Orlah 3', // 3b בקנסו שוגג אטו מזיד (3:6)
  'Peah 1', // 3b בקנסו שוגג (פאה פ"א)
  'Peah 4', // 3b בקנסו שוגג (4:2)
  'Terumot 2', // 3b בקנסו שוגג (2:3)
  'Shabbat 1', // 5b, 9a, 3a/3b, 7a, 9b, 10a rows citing JT Shabbat 1:1–1:3
  'Shabbat 3', // 3b בקנסו שוגג (רפ"ג)
  'Shabbat 14', // 3a ומפיס מורסא (14:3)
];
/** Batch 2 (11b–26a): Yerushalmi chapters cited by rows with no local text (raw/shabbat-11b-26a.review.md). */
const YERUSHALMI_CHAPTERS_BATCH2 = [
  'Terumot 8', // 13a העוף עולה (8:5), 16b משום גדר מי חטאת (8:5), 19a השום והבוסר (8:2)
  'Taanit 1', // 24a ערבית שחרית ומנחה (1:1)
  'Chagigah 3', // 14a ר' אליעזר אומר (3:3)
  'Nazir 9', // 15b על ו' ספיקות (פ"ט)
  'Maasrot 3', // 19a השום והבוסר (3:4)
  'Sukkah 3', // 23a מברך אקב"ו, הדמאי מערבין בו (פ"ג)
  'Demai 4', // 23a רבא אמר רוב ע"ה (4:4)
  'Pesachim 3', // 23b לפי שאין שורפין קדשים (3:3)
  'Bikkurim 2', // 25a דאמר ר' אבהו (2:1)
];
/** Batch 3 (26a–38b): Yerushalmi chapters cited by rows with no local text (raw/shabbat-26a-38b.review.md). */
const YERUSHALMI_CHAPTERS_BATCH3 = [
  'Shabbat 2', // 26a (2:2), 28a / 28b / 29b (2:3), 32a (2:6) — tk-cache has only 2:1, 2:4, 2:5, 2:7
  'Shabbat 17', // 35b מקום צנוע יש (פי"ז)
  'Taanit 2', // 30a כ"ד רננות (2:2)
  'Kilayim 9', // 30a כיון שמת אדם (9:3), 35a א"ר חייא הרוצה (9:4)
];
/** Batch 4 (39a–49b, D-054): Yerushalmi chapters whose cited halakhot are not cached. */
const YERUSHALMI_CHAPTERS_BATCH4 = [
  'Avodah Zarah 3', // 40b ובהכ"ס / בתלמידו של ר"מ (3:4)
  'Yoma 3', // 42a אפי' של עץ נמי (3:5)
  'Shabbat 18', // 43a טבל מוכן (18:1)
  'Beitzah 5', // 45b אין משקין / אלו הן מדבריות (5:7, end of the chapter)
  'Nedarim 10', // 46b מפירין נדרים (10:8)
];
const OTHER_BAVLI_BATCH4 = ['Chullin 104b', 'Bekhorot 54a', 'Eruvin 8a', 'Chullin 75a', 'Kiddushin 18b', 'Eruvin 48b']; // 40b, 41b, 44a ×2, 45a, 45b
const MIDRASH_SECTIONS_BATCH4 = ['Bereshit Rabbah 80', 'Pesikta Rabbati 3']; // 40b מיחם אדם אלונטית, 45a ושוין בסוכת החג
/** Batch 5 (50a–54a, D-056). */
const YERUSHALMI_CHAPTERS_BATCH5 = [
  'Maasrot 1', // 50b אינו חושש (1:8)
  'Shabbat 6', // 52b אלא לענין שבת (6:3) — not cached
  'Ketubot 13', // 54b כל מי שאפשר למחות (13:1)
];
const OTHER_BAVLI_BATCH5 = ['Shevuot 11a', 'Avodah Zarah 18a']; // 52a פרה דדמיה, 54b כל מי שאפשר למחות
const MIDRASH_SECTIONS_BATCH5 = ['Bereshit Rabbah 90', 'Midrash Tehillim 12', 'Midrash Tanchuma, Mishpatim', 'Bereshit Rabbah 30']; // 53b כמה גרוע (פ' צ' or ל', D-057); 54b כל מי שאפשר למחות (×2)
/** Batch 6 (55a–68a, D-058). */
const YERUSHALMI_CHAPTERS_BATCH6 = [
  'Sanhedrin 1', // 60b חמש בזה (פ"א ה"ח)
  'Sanhedrin 4', // 64a מופנה מצד אחד (פ"ד)
  'Sanhedrin 10', // 55a אלו בני אדם (פ"י)
  'Sotah 5', // 55b כל האומר בני עלי (5:5)
  'Sotah 8', // 56a קופה יתירה (8:5)
  'Avodah Zarah 5', // 56b ירד גבריאל (פ"ה ה"ג)
  'Megillah 1', // 62a לא תצא אשה במחט (1:8)
];
const OTHER_BAVLI_BATCH6 = ['Avodah Zarah 19a']; // 63a אין בין העולם הזה
const MIDRASH_SECTIONS_BATCH6 = [
  'Vayikra Rabbah 27', // 55a ×3, 62b מור ואפרסמון
  'Midrash Tehillim 13', // 55a דכתיב ויאמר, הנאנחים והנאנקים
  'Sifrei Devarim 310', // 55b אמרו מלאכי השרת (printed ש"י)
  'Sifrei Bamidbar 136', // 55b אף משה ואהרן בחטאם מתו
  'Sifrei Bamidbar 157', // 64a שק אין לי
  'Midrash Mishlei 28', // 56b דר' נתן רמי
  'Sifra, Shemini, Chapter 7', // 59a יכול כפה סאה
  'Sifra, Shemini, Section 9', // 65b ושנינו בת"כ
  'Sifra, Kedoshim, Chapter 1', // 68a כל שהוא אוכל ונשמר (Sefaria link 1:7; printed פ"ד)
  'Midrash Tanchuma, Pekudei', // 67b כל השוכח עיקר שבת
  'Sifra, Metzora Parashat Zavim, Chapter 7', // 59a יכול כפה סאה (Lev. 15:6; printed פרש' זבים פ"ז, D-059)
];
/** Batch 7 (68b–80a, D-061). */
const YERUSHALMI_CHAPTERS_BATCH7 = [
  'Sanhedrin 7', // 70a ריב"ח, 72b זיבח וקיטר וניסך (ד' מיתות)
  'Horayot 3', // 71a אכל שני זיתים, 71b אכל שני זיתי חלב (פ"ג ה"ב)
  'Terumot 7', // 69a ששגג בקרבן (פ"ז ה"א)
  'Ketubot 3', // 69a ששגג בקרבן (רפ"ג)
];
const OTHER_BAVLI_BATCH7 = ['Bava Metzia 105b']; // 79a אמר אביי רבעא דרבעא (ב"מ ק"ה)
/** Batch 8 (80b–98b, D-063). */
const YERUSHALMI_CHAPTERS_BATCH8 = [
  'Shabbat 9', // 83b נלמדה משק, 90a ואמר חזקיה במיני, 90b חגב חי טהור; re-check 90b:1 → 9:7:1 (D-050)
  'Sanhedrin 5', // 96b תולש הוה (printed פ"ד, corrected to פ"ה)
  'Sanhedrin 11', // re-check 89b:5 → 11:5:2 (D-050)
  'Sheviit 10', // 95a מ"ט דר' אליעזר (שביעית פ"י)
  'Kiddushin 1', // re-check 91b:10 → 1:5:12 (D-050; the cached chapter lacks 1:5)
];
const OTHER_BAVLI_BATCH8 = ['Yevamot 33a', 'Yevamot 33b']; // 93a יחיד שעשאה חייב (יבמות ל"ג)
const MIDRASH_SECTIONS_BATCH8 = [
  'Midrash Tehillim 137', // 80b ובת צדעא
  'Sifrei Bamidbar 145', // 80b שנתות היו בהין (ספרי פנחס)
  'Sifra, Metzora Parashat Zavim, Chapter 6', // re-check 86a:4 → Zavim 6:5 (D-050)
  'Mekhilta DeRabbi Yishmael, Tractate Bachodesh 3', // 86a פולטת, 87b ששי ששי בחדש
  'Mekhilta DeRabbi Yishmael, Tractate Bachodesh 1', // 86b בראש חודש באו למדבר סיני
  'Shemot Rabbah 46', // 87a שלשה דברים עשה משה
  'Avot DeRabbi Natan 2', // 87a שלשה דברים, ואית דאמרי פה אל פה
  'Midrash Tehillim 146', // 87a ומה ישראל שלא
  'Sifrei Bamidbar 103', // 87a ואית דאמרי פה אל פה
  'Midrash Tanchuma, Tzav', // 87a ואית דאמרי פה אל פה (צו סי\' י"ג)
  'Mekhilta DeRabbi Yishmael, Tractate Vayassa 1', // 87b ששי ששי, השלים ניסן
  'Seder Olam Rabbah 5', // 87b כאשר צוך במרה
  'Sifra, Shemini, Mekhilta DeMiluim II 1', // 87b עשר עטרות (ספרא שמיני)
  'Midrash Tanchuma, Shmini', // 88a מאי דכתיב משמים (Sefaria node name; "Shemini" was rejected, D-064)
  'Midrash Tanchuma, Ki Tisa', // 87a ומה פסח (סי\' ל\'), 88a בשעה שהקדימו (סי\' י"ג; print confirmed תשא, not תצוה)
  'Pirkei DeRabbi Eliezer 47', // 88a בשעה שהקדימו
  'Pesikta Rabbati 21', // 88a שהתנה, בשעה שהקדימו
  'Shemot Rabbah 51', // 88a ופרקום, 89a חמשה שמות
  'Sifrei Devarim 356', // 88a ופרקום (ספרי ברכה)
  'Tractate Derekh Eretz Rabbah 2', // 88b הנעלבים ("Derekh Eretz Rabbah 2" was rejected, D-064)
  'Midrash Tehillim 68', // 88b כל דבור ודבור (print confirmed ס"ח)
  'Mekhilta DeRabbi Yishmael, Tractate Bachodesh 9', // 88b חזרו ישראל לאחוריהן (print confirmed יתרו פ"ט)
  'Sifra, Metzora, Chapter 1', // 87a לאהליכם (עי' ת"כ מצורע ספ"א)
  'Sifra, Metzora, Section 2', // 87a לאהליכם: "וישב מחוץ לאהלו … אין אהלו אלא אשתו" (Parashah 2; Chapter 1 ends before it, D-064)
  'Shemot Rabbah 2', // 89a מאי הר סיני, חמשה שמות
  'Midrash Tanchuma, Bamidbar', // 89a חמשה שמות (במדבר סי\' ז\')
  'Avot DeRabbi Natan 9', // 92a משה רבינו פרשו
  'Avot DeRabbi Natan 4', // 95a מלמד שקלעה
  'Sifrei Bamidbar 113', // 96b מקושש זה צלפחד
  'Sifrei Bamidbar 133', // 96b מקושש זה צלפחד
  'Pirkei DeRabbi Eliezer 45', // 97a ר\' יהודה בן בתירה
  'Bamidbar Rabbah 6', // 98b ביתדות
];
/** Batch 9 (99a–121b, D-065). */
const YERUSHALMI_CHAPTERS_BATCH9 = [
  'Shabbat 12', // 102b אחד נותן את האבן (כאן), 103b יכול עד שיכתוב (פי"ב ה"ג), 104b הרי שהי' צריך לכתוב (only 12:4 is cached)
  'Shabbat 13', // re-check 106b:2 → 13:5:2 (D-050; only 13:1, 13:6-7 are cached)
  'Shabbat 15', // 113b שלא יהא דבורך, 114b מנין ליוה"כ (only 15:2-3 are cached)
  'Shabbat 16', // 112a גמי (פט"ז ה"א), 115a-120a (only 16:5-7 are cached)
  'Avodah Zarah 2', // 107a מחט של יד, 108b חד אמר יין (ע"ז פ"ב ה"ג)
  'Nedarim 4', // re-check 121a:4 → 4:9:2 (D-050; the cached chapter has no 4:9 text)
  'Bava Batra 8', // 116b בן ובת שוים ("בירושלמי ב"ב", no chapter printed; the inheritance chapter)
];
const OTHER_BAVLI_BATCH9 = [
  'Menachot 37a', 'Menachot 37b', // 103a בשולט בשתי ידיו (מנחות דל"ז, no amud)
  'Zevachim 113a', 'Zevachim 113b', // 113b למה נקרא שמה שנער (זבחים קי"ג, no amud)
]; // 121a ביומא דף פ"ח: Yoma 88a is already cached (print confirmed; credited)
const MIDRASH_SECTIONS_BATCH9 = [
  'Bereshit Rabbah 1', // 104a מנצפ"ך צופים אמרום
  'Midrash Tanchuma, Korach', // 104a מנצפ"ך (סוף קרח)
  'Sifra, Bechukotai, Chapter 13', // 104a שאין הנביא רשאי לחדש (בחקתי פי"ג)
  'Sifra, Vayikra Dibbura DeNedavah, Chapter 14', // 105a כי ירט, כרמל (דנדבה פי"ד)
  'Tractate Semachot 9', // 105b חכם שמת (שמחות פ"ט)
  'Avot DeRabbi Natan 3', // 105b רשב"א משום חילפא (אדר"נ פ"ג)
  'Midrash Tanchuma, Lech Lecha', // 108a נאמר כאן ערלתו (תנחומא לך סי' י"ח)
  'Pirkei DeRabbi Eliezer 29', // 108a נאמר כאן ערלתו
  'Sifra, Emor, Chapter 7', // 110b מנין לסירוס באדם (אמור פרק ז')
  'Midrash Tanchuma, Bereshit', // 113a אם יש לו להחליף, מעשות דרכיך (סי' ג'); 113b שלא יהא דבורך (סי' ב'); 114a שינוי בגדים (only siman 1 is cached)
  'Eikhah Rabbah, Petichta 23', // 113b למה נקרא שמה שנער (פתיחתא כ"ג)
  'Ruth Rabbah 5', // 113b אלו בגדים של שבת, רמז רמז לה, מכאן שהחומץ יפה
  'Tractate Soferim 5', // 115a ומקק שלהן (פ"ה הי"ד)
  'Tractate Soferim 15', // 115a כל כתבי, ע"ג מעלה (פט"ו ה"ב)
  'Sifrei Bamidbar 84', // 115b ס"ת שבלה; 116a פרשה זו עשה לה, ס"ת שנמחק
  'Sifrei Bamidbar 75', // 116a אקפח (print confirmed: ספרי בהעלותך ע"ה)
  'Sifrei Bamidbar 85', // 116a אקפח (kept beside 75 for the re-check)
  'Avot DeRabbi Natan 34', // 116a פרשה זו עשה לה
  'Bereshit Rabbah 64', // 116a א"ר יונתן חצבה
  'Bereshit Rabbah 63', // 106a ידאגו כל האחין (ב"ר פ' ק' וס"ג; print confirmed)
  'Sifrei Bamidbar 16', // 116a ק"ו ומה לעשות (ספרי נשא, no siman; Sefaria links 116a:9 to 16:1)
  'Vayikra Rabbah 11', // 116a א"ר יונתן חצבה
  'Midrash Tanchuma, Vayera', // 116b מצילין תיק הספר (וירא סי' ט')
  'Mekhilta DeRabbi Yishmael, Tractate Vayassa 5', // 117b כמה סעודות (ויסע פ"ה)
  'Midrash Tehillim 33', // 118b מחול לו
  'Vayikra Rabbah 3', // 118b אלמלי משמרין ישראל
];
/** Batch 9c (D-066): rows still queued after the Batch 9b re-check. */
const MIDRASH_SECTIONS_BATCH9C = [
  'Sifra, Vayikra Dibbura DeNedavah, Section 13', // 105a כי ירט, כרמל (printed פי"ד; Chapter 14 is on salt)
  'Sifra, Vayikra Dibbura DeNedavah, Chapter 15', // same rows
  'Midrash Tanchuma, Behar', // 113b רות דאלו נעמי (תנחומא בהר, no siman)
  'Sifrei Bamidbar 150', // 103b וכתבתם (ספרי פנחס, no siman; Sefaria links 103b:15 to 150:1)
];
/** Batch 9d (D-067): chapters that were only partly cached, the 108a Sifra row and the 121a Yoma check. */
const YERUSHALMI_CHAPTERS_BATCH9D = [
  'Bava Kamma 3', // 105b כל המקלקלין (פ"ג ה"ו; 3:6, 3:9, 3:10 missing)
  'Bava Kamma 7', // 69a ששגג בקרבן (פ"ז, no halakha; 7:2-4 missing)
  'Bikkurim 1', // 105a אב נתתיך לאומות (פ"א; 1:1, 1:2, 1:4-6 missing)
];
const OTHER_BAVLI_BATCH9D = [
  'Yoma 8a', // 121a טבילה בזמנה מצוה (the scan prints ביומא דף ח'; re-check before moving the Yoma 88a credit)
];
const MIDRASH_SECTIONS_BATCH9D = [
  'Sifra, Vayikra Dibbura DeNedavah, Chapter 9', // 108a בכנפי' להכשיר (no chapter printed; Leviticus 1:17)
];
/** Batch 10b (121b–129b, D-069). */
const YERUSHALMI_CHAPTERS_BATCH10 = [
  'Pesachim 5', // re-check 123b:14 → 5:9:2 (D-050; 5:9 is not cached)
  'Challah 1', // re-check 127b:17 → 1:3:4 (D-050; only 1:1 is cached)
];
const MIDRASH_SECTIONS_BATCH10 = [
  'Sifra, Shemini, Chapter 10', // 125a מחוסר נתיצה (שמיני פרק י')
  'Avot DeRabbi Natan 40', // 127a אלו דברים שאדם (אדר"נ פ"מ)
  'Sifrei Devarim 107', // 128a דבר שיש בו צורה (ספרי ראה, no siman; "וצרת הכסף")
];
/**
 * D-071: texts the wording pass over Batches 1-8 still needs. Whole Yerushalmi chapters (D-067), and sections the
 * printed "פרק" may mean as "פרשה".
 */
const YERUSHALMI_CHAPTERS_D071 = [
  'Pesachim 4', // 19a ומצור לצידון (פ"ד ה"א; 4:2, 4:3, 4:5, 4:6 missing)
  'Pesachim 7', // 24b אין מדליקין בשמן שרפה (פ"ז ה"א; 7:3, 7:10 missing)
  'Maaser Sheni 5', // 19b אין צולין (פ"ה ה"ג; 5:2 missing)
  'Eruvin 3', // 43a טבל מוכן (פ"ג ה"ב; 3:6 missing)
  'Avodah Zarah 1', // 56b ירד גבריאל (printed פ"ה ה"ג; Sefaria links 56b:14 to 1:2:8)
  'Gittin 9', // 64b איידי דתנא זקינה (פ"ט ה"ח; 9:2, 9:3, 9:5-7 missing)
  'Sukkah 1', // 97a המשלשל דפנות (פ"א ה"א; 1:2, 1:3, 1:5, 1:8-11 missing)
];
const OTHER_BAVLI_D071 = [
  'Niddah 34a', // 16a עבדי בהו רבנן היכרא (printed נדה ל"ה.; Mesoret HaShas links 16a:4 to 34a:10-11)
];
const MIDRASH_SECTIONS_D071 = [
  'Sifra, Shemini, Section 6', // 35a מ' סאה בלח, 79a מצה וחיפה (שמיני פ"ו; Leviticus 11:32)
  'Sifra, Vayikra Dibbura DeNedavah, Section 10', // 38b כופח (דנדבה פ"י; Leviticus 2:4)
  'Vayikra Rabbah 23', // 56b דר' נתן רמי (printed פי"ג; only another reading)
  'Mekhilta DeRabbi Yishmael, Tractate Vayassa 2', // 87b ששי ששי, השלים ניסן, ואותו היום שבת (Exodus 16:1)
  'Sifrei Devarim 313', // 88b חזרו ישראל לאחוריהן (ספרי האזינו, no siman; Deuteronomy 32:10)
];
/** Batch 11b (129b–142b, D-073): whole Yerushalmi chapters (D-067), then the sections the held rows and the D-050 credits need. */
const YERUSHALMI_CHAPTERS_BATCH11 = [
  'Shabbat 19', // 130b, 131a (five rows printed only בירושלמי; 19:1 and 19:5 are not cached)
  'Shabbat 20', // 137b הכל מודים, 139b ובלבד שלא יעשה גומא, 140a א' זה וא' זה, 140b הרעי, נוטלין מלפני בהמה
  'Shabbat 21', // 141b נוטל אדם את בנו (chapter mishnah)
  'Rosh Hashanah 2', // 130a כורתים עצים (פ"ב סוף ה"ג)
  'Megillah 2', // 130a כלל אר"ע (פ"ב ה"ז)
  'Nedarim 3', // re-check 132a:1, 132b:4 → 3:9 (D-050)
  'Beitzah 1', // 134a מהו לגבן (no halakha; 1:7, 1:8, 1:11, 1:12 missing)
  'Kilayim 6', // 139a כל המקיל בארץ (פ"ו ה"א)
  'Demai 7', // re-check 142a:6 → 7:2 (D-050)
  'Orlah 2', // re-check 142a:12, 142b:1 → 2:1 (D-050)
];
const OTHER_BAVLI_BATCH11 = [
  'Menachot 72b', // 130a כלל אר"ע
  'Eruvin 74a', // 130b אפי' חורבה (printed ערובין ע"א)
  'Moed Katan 8a', // re-check 131b:4 (D-050)
];
const MIDRASH_SECTIONS_BATCH11 = [
  'Sifrei Devarim 76', // 130a רשב"ג אומר כל מצוה (ספרי ראה, no siman)
  'Sifrei Bamidbar 90', // 130a על עסקי משפחתו (בהעלותך צ')
  'Midrash Lekach Tov, Numbers 11', // 130a על עסקי משפחתו (לקח טוב, ר' יהודה)
  'Sifra, Tazria Parashat Yoledet, Chapter 1', // re-check 132a:22, 132b:4 (D-050)
  'Sifrei Bamidbar 144', // re-check 133a:11 (D-050)
  'Midrash Tanchuma, Beshalach', // 133a אספלנית (בשלח כ"ד; only siman 2 is cached)
  'Mekhilta DeRabbi Yishmael, Tractate Shirah 3', // re-check 133b:5 (D-050)
  'Tractate Soferim 3', // 133b התנאה לפניו
  'Sifra, Shemini, Section 10', // re-check 136a:5 (D-050)
  'Sifra, Bechukotai, Chapter 3', // re-check 136b:5 (D-050)
  'Midrash Tanchuma, Tetzaveh', // 137a קטן נימול לשמנה (ריש תצוה)
  'Devarim Rabbah 4', // 137b אין בין יו"ט לשבת
  'Mekhilta DeRabbi Yishmael, Tractate Pischa 12', // 138b עתידה תורה שתשתכח (בא פי"ב)
  'Midrash Lekach Tov, Exodus 12', // 138b עתידה תורה שתשתכח (בא, והיה כי יאמרו)
  'Bamidbar Rabbah 7', // re-check 139a:3 (D-050)
  'Bereshit Rabbah 98', // 139a מיום שפירש (פצ"ח)
];
/** Batch 11c (D-074). */
const OTHER_BAVLI_BATCH11C = [
  'Menachot 72a', // 130a כלל אר"ע (מנחות ע"ב as the folio; 72b does not quote the rule)
];
const MIDRASH_SECTIONS_BATCH11C = [
  'Sifra, Bechukotai, Section 3', // 136b דתניא הזכר (פ"ג as פרשה; Leviticus 27:3)
];
/** Batch 12b (142b–157b, D-076): the held rows of the last Shabbat batch, its five D-050 credits, and the nine older D-050 credits still without local text (D-062). */
const YERUSHALMI_CHAPTERS_BATCH12 = [
  'Makkot 1', // 148b השוחט את הבהמה (פ"א ה"ב)
  'Nedarim 6', // 148b אם היה החדש מעובר (פ"ו ה"ח)
  'Yevamot 16', // 151b לאחר ג' ימים (פט"ז ה"ג)
  'Maaser Sheni 3', // re-check 148a:5 → 3:1 (D-050)
  'Taanit 3', // re-check 13b:6 → 3:8 (D-050)
  'Ketubot 8', // re-check 14b:5 → 8:11 (D-050)
  'Sheviit 6', // re-check 17b:1 → 6:3 (D-050)
  'Beitzah 2', // re-check 40a:2 → 2:5 (D-050)
];
const OTHER_BAVLI_BATCH12 = [
  'Sanhedrin 101a', // 147b ובלבד שלא יעשה כדרך
  'Beitzah 30b', // re-check 45a:5 (D-050)
];
const MIDRASH_SECTIONS_BATCH12 = [
  'Sifrei Devarim 230', // 144b המקיים קוצים בכרם (ספרי תצא, no siman; Deut. 22:9)
  'Eikhah Rabbah, Petichta 34', // 145b נ"ב שנה (פתיחתא ל"ד)
  'Seder Olam Rabbah 27', // re-check 145b:12 (D-050)
  'Bereshit Rabbah 33', // 147b חמרא דפורגייתא (פל"ג)
  'Sifrei Devarim 112', // 148b המחזיר חוב בשביעית (ספרי ראה, no siman; Deut. 15:2)
  'Sifra, Tzav, Section 9', // 148b בממנה אחרים עמו (צו פרשה ט')
  'Tractate Semachot 1', // 151b משל לנר שכבה (פ"א ה"ד)
  'Shemot Rabbah 31', // 151b גלגל הוא שחוזר (פל"א)
  'Vayikra Rabbah 18', // 151b עד אשר לא תחשך, 152a אלו נקביו, ויסתבל החגב, מלמד שכל צדיק; re-check 152a:7 (D-050)
  'Kohelet Rabbah 12', // 151b עד אשר לא תחשך, 152a קרובים, ויסתבל החגב, מלמד שכל צדיק; re-check 151b:11, 152a:8 (D-050)
  'Sifrei Devarim 96', // 151b רבן גמליאל בר' (ספרי ראה צ"ו)
  'Avot DeRabbi Natan 12', // 152b יבא שלום, נשמתן של צדיקים (אדר"נ פי"ב)
  'Midrash Tehillim 116', // 152b יבא שלום (שוח"ט קט"ז)
  'Tractate Semachot 3', // 153a עשה דברים לפני (פ"ג ה"ז)
  'Sifrei Bamidbar 112', // 153b הוקשה כל התורה לע"ג (שלח קי"ב); re-check 69a:1 (D-050)
  'Midrash Tanchuma, Pinchas', // 155b אין אובסין את הגמל (no siman)
  'Midrash Mishlei 13', // 155b אין אובסין את הגמל (סי' י"ג)
  'Pirkei DeRabbi Eliezer 27', // 156a אמר לפניו רבש"ע (פכ"ז)
  'Pesikta Rabbati 43', // 156a אמר לפניו רבש"ע (פמ"ג)
  'Bamidbar Rabbah 17', // re-check 27b:2 (D-050)
  'Tosefta Bava Metzia 3', // re-check 31a:12 (D-050)
  'Pesikta Rabbati 25', // re-check 34a:3 (D-050)
];
/** Batch 12c (D-077): three Mesoret HaShas credits whose page was never local, and the likely chapters behind two misprinted Batch 12 citations. */
const OTHER_BAVLI_BATCH12C = [
  'Pesachim 118b', // re-check 15a:8
  'Avodah Zarah 8b', // re-check 15a:9
  'Gittin 19a', // re-check 104b:2
];
const MIDRASH_SECTIONS_BATCH12C = [
  'Bereshit Rabbah 36', // 147b חמרא דפורגייתא (printed פל"ג; chapter 33 does not have it)
  'Pirkei DeRabbi Eliezer 28', // 156a אמר לפניו רבש"ע (printed פכ"ז; chapter 27 does not have it)
];
/** D-078: the Bavli's own discussion of Rav's saying in 149b:2, needed to check that pair. */
const OTHER_BAVLI_D078 = ['Bava Metzia 75a'];
/** D-079: three Midrash citations read correctly for the first time in the photographed print. */
const MIDRASH_SECTIONS_D079 = [
  'Bereshit Rabbah 99', // 31b שכן בלשון יוני (פצ"ט; first transcribed as פ"ט)
  'Aggadat Bereshit 15', // 31b שכן בלשון יוני (אגד"ב פט"ו; first transcribed as Bamidbar Rabbah 14)
  'Sifra, Metzora Parashat Zavim, Chapter 9', // 64b והדוה בנדתה (ספרא מצורע, בסופו)
];
/** The 59a re-check found Zavim Chapter 7 is on the niddah; the zav (Lev. 15:6) passage is earlier. */
const MIDRASH_SECTIONS_BATCH7 = [
  'Sifra, Bechukotai, Chapter 12', // 68a דהתם נמי (בת"כ בחקתי פי"ב)
  'Sifra, Vayikra Dibbura DeChovah, Chapter 1', // 69a הוקשו כולם לע"ג, 70a ר' יוסי אומר (פ"א)
  'Mekhilta DeRabbi Yishmael, Tractate Bachodesh 7', // 70a מחלליה (יתרו פ' בחדש פ"ז)
  'Mekhilta DeRabbi Yishmael, Tractate Shabbata 1', // 70a מחלליה (תשא פ"א)
  'Midrash Lekach Tov, Exodus 31', // 70a מחלליה (לקח טוב פ' תשא)
  'Sifrei Devarim 170', // 75a לא תלמד (ספרי שופטים)
  'Tractate Soferim 1', // 79b דוכסוסטוס במקום שער (סופרים פ"א ה"ד)
  'Sifra, Metzora Parashat Zavim, Section 1',
  'Sifra, Metzora Parashat Zavim, Chapter 1',
  'Sifra, Metzora Parashat Zavim, Chapter 2',
  'Sifra, Metzora Parashat Zavim, Chapter 3',
];
/** Other Bavli amudim cited by held-back rows. */
const OTHER_BAVLI = ['Eruvin 67b', 'Eruvin 100a', // Eruvin 108b dropped: it does not exist (recorded only, D-049)
   'Gittin 53b', 'Chullin 30b', 'Pesachim 64a', 'Ketubot 72a', 'Ketubot 72b', 'Zevachim 15a', 'Nedarim 7a'];
/** Batch 2: other Bavli amudim (both amudim where the printed amud is uncertain). */
const OTHER_BAVLI_BATCH2 = [
  'Chagigah 5a', // 12b כמה גדולים, 13b מפני מה מת
  'Ketubot 111a', 'Ketubot 111b', // 13b ברוך המקום שהרגו
  'Yoma 56b', // 14a הא שכיחא (26b is local and has no match)
  'Sukkah 26b', 'Niddah 53a', // 14a שהידים עסקניות הן
  'Niddah 35a', 'Bekhorot 35a', // 16a עבדי בהו רבנן היכרא
  'Eruvin 43a', // 19a אין משלחין אגרת, אין מפליגין בספינה, ומצור לצידון
  'Ketubot 80a', // 22b חזינא
  'Zevachim 57b', // 24b אין מדליקין בשמן שרפה (printed נ"ז:)
  'Yevamot 74a', 'Kiddushin 56a', 'Bekhorot 14a', 'Bekhorot 14b', // 25a דאמר ר' אבהו
  'Chullin 137a', // 25b תתן לו ולא לאורו
];
/** Midrash sections cited by held-back rows (Sefaria titles). */
const MIDRASH_SECTIONS = ['Bereshit Rabbah 42', 'Bereshit Rabbah 48', 'Bereshit Rabbah 84', 'Bereshit Rabbah 10', 'Bereshit Rabbah 17', 'Vayikra Rabbah 1', 'Vayikra Rabbah 9', 'Eikhah Rabbah 1', 'Sifrei Bamidbar 42', 'Devarim Rabbah 10'];
/** Batch 3: other Bavli amudim. */
const OTHER_BAVLI_BATCH3 = [
  'Pesachim 36b', // 29b והדר ביה ר"ע לגבי ר"י (36a is local and has no match)
  'Eruvin 24a', // 35b מנהג אבותיהן
];
/** Batch 3: Midrash and Tosefta sections (Sefaria titles). */
const MIDRASH_SECTIONS_BATCH3 = [
  'Bereshit Rabbah 85', // 30a שמחים שנהנו
  'Midrash Tehillim 24', // 30a כשבנה שלמה, 30b שאין השכינה שורה
  'Midrash Tehillim 114', // 30b עתידה א"י שתוציא
  'Midrash Tehillim 8', // 33b תינוקות
  'Midrash Tehillim 52', // 32b בעון נדרים
  'Shemot Rabbah 19', // 31a אמונת זה סדר זרעים
  'Shemot Rabbah 30', // 31a אי יראת ה'
  'Vayikra Rabbah 37', // 32b בעון נדרים
  'Tractate Kallah', // 32b דברי ר"א בר"ש (כלה פ"א; the passage is 4:6; "Kallah Rabbati 1" resolved to this work)
  'Avot DeRabbi Natan 36', // 32b בעון חלה
  'Avot DeRabbi Natan 38', // 32b בעון עינוי הדין
  'Pirkei DeRabbi Eliezer 49', // 35a א"ר חייא הרוצה
  'Sifrei Devarim 341', // 33b דא"ר גוריון
  'Tosefta Sukkah 4', // 35b ואין הקרובין, מקום צנוע יש
  'Midrash Tanchuma, Noach', // 31b על שלש עבירות, אמר הקב"ה
  'Midrash Tanchuma, Vayishlach', // 32a / 32b (סי' ח')
  'Midrash Tanchuma, Vayigash', // 31b, 33b תינוקות (סי' ב')
  'Midrash Tanchuma, Emor', // 31b שכן בלשון יוני
  'Midrash Tanchuma, Chukat', // 35a א"ר חייא הרוצה
  'Midrash Tanchuma, Matot', // 35b שש תקיעות (סי' ב')
  'Sifra, Tazria Parashat Negaim, Chapter 13', // 26b בגד אין לי, 27b השתי משישלה
  'Sifra, Tazria Parashat Negaim, Chapter 14', // 28a ריבה עור בהמה טמאה
  'Sifra, Shemini, Chapter 6', // 35a מ' סאה בלח
  'Sifra, Kedoshim, Chapter 4', // 31a דעלך סני
  'Sifra, Bechukotai, Chapter 1', // 30b פירות בכל יום
  'Sifra, Vayikra Dibbura DeNedavah, Chapter 10', // 38b כופה
];
/** Sefaria indexes for complex titles whose node names the Batch 2 fetch could not guess (HTTP 400). */
const INDEXES = ['Sifra', 'Midrash Tanchuma', 'Mekhilta DeRabbi Yishmael'];
/** Batch 2: Midrash, Mekhilta and Tosefta sections (Sefaria titles; Tanchuma by parashah, Mekhilta by verse). */
const MIDRASH_SECTIONS_BATCH2 = [
  'Midrash Tanchuma, Achrei Mot', // 12b ששכינה למעלה מראשותיו (title from Sefaria's Tanchuma index, D-052)
  'Midrash Tanchuma, Metzora', // 13a איבעי' להו נדה
  'Midrash Tanchuma, Vayakhel', // 13b כמחט בבשר החי
  "Midrash Tanchuma, Sh'lach", // 19a אין מפליגין בספינה (סי' ח'; title from the index, D-052)
  'Midrash Tanchuma, Nasso', // 19a אפי' בשבת (סי' כ"ח)
  'Midrash Tanchuma, Masei', // 19a אפי' בשבת (סי' ה')
  'Midrash Tanchuma, Vayeshev', // 22a מים אין בו
  "Midrash Tanchuma, Beha'alotcha", // 23b / 24b אין מדליקין בשמן שרפה (סי' א')
  'Bamidbar Rabbah 16', // 19a אין מפליגין בספינה
  'Sifrei Bamidbar 59', // 22b זה נר מערבי
  'Sifrei Bamidbar 76', // 17a אקפח
  'Sifrei Devarim 203', // 19a אין מפליגין בספינה, אין צרין
  'Sifrei Devarim 204', // 19a אפי' בשבת
  'Pesikta Rabbati 2', // 21b מצותה משתשקע
  'Pesikta Rabbati 8', // 22a מדליקין, 22b מחוץ לפרוכת
  // Mekhilta by tractate and chapter, mapped from Exodus verses through the index's "Chapter" structure (D-052):
  'Mekhilta DeRabbi Yishmael, Tractate Shabbata 2', // 20a בכל מושבותיכם (Ex. 35:3 = Shabbata 2:8-16)
  'Mekhilta DeRabbi Yishmael, Tractate Vayehi Beshalach 1', // 23b תניא לא ימיש (Ex. 13:22 = Vayehi Beshalach 1:28)
  'Mekhilta DeRabbi Yishmael, Tractate Pischa 6', // 24b אין מדליקין בשמן שרפה (Ex. 12:10 = Pischa 6:21-24)
  'Tosefta Demai 4', // 23a הדמאי מערבין בו (Zuckermandel; Lieberman 4 is local and has no match)
];
/**
 * Sifra sections, with the exact titles from the saved Sifra index (raw/ye-sources/targets/index_Sifra.json).
 * Batch 1b leftovers: 2b "מראות נגעים" and 3a "בעשותה העושה". Batch 2: 13a, 20a, 21a, 22b.
 */
const SIFRA_SECTIONS = [
  'Sifra, Tazria Parashat Negaim, Section 1',
  'Sifra, Tazria Parashat Negaim, Section 2',
  'Sifra, Tazria Parashat Negaim, Chapter 2',
  'Sifra, Vayikra Dibbura DeChovah, Section 7',
  'Sifra, Vayikra Dibbura DeChovah, Chapter 10',
  'Sifra, Acharei Mot, Chapter 13', // 13a אפי' שום קורבה
  'Sifra, Emor, Section 13', // 20a שתהא שלהבת עולה, 21a כדי שתהא שלהבת
  'Sifra, Emor, Chapter 13', // 22b מחוץ לפרוכת
];

/** D-081 / D-082: amudim that Guggenheimer cites in his notes on JT Berakhot and the cache lacks (Horayot 5b is for 9:1:3). */
const BERAKHOT_BAVLI = [
  'Arakhin 32b', 'Avodah Zarah 13a', 'Avodah Zarah 14b', 'Avodah Zarah 16b', 'Avodah Zarah 2a', 'Avodah Zarah 36b', 'Bava Batra 110a',
  'Bava Batra 16b', 'Bava Kamma 116b', 'Bava Kamma 73b', 'Bekhorot 31b', 'Bekhorot 45b', 'Chullin 105a', 'Chullin 106b',
  'Chullin 107a', 'Chullin 107b', 'Chullin 26b', 'Chullin 33b', 'Chullin 35b', 'Chullin 56b', 'Chullin 7b',
  'Chullin 9a', 'Eruvin 46b', 'Eruvin 47a', 'Eruvin 65a', 'Eruvin 96a', 'Gittin 56b', 'Horayot 5b',
  'Ketubot 5b', 'Kiddushin 34a', 'Kiddushin 44a', 'Megillah 21b', 'Megillah 23a', 'Megillah 27b', 'Menachot 32b',
  'Menachot 36a', 'Menachot 42b', 'Menachot 43b', 'Menachot 49a', 'Menachot 64b', 'Moed Katan 21a', 'Moed Katan 25b',
  'Moed Katan 26b', 'Nazir 52b', 'Nedarim 50b', 'Nedarim 56a', 'Niddah 33b', 'Niddah 47a', 'Niddah 65a',
  'Pesachim 100b', 'Pesachim 101a', 'Pesachim 104a', 'Pesachim 106b', 'Pesachim 22b', 'Pesachim 51b', 'Rosh Hashanah 26a',
  'Rosh Hashanah 35a', 'Sanhedrin 20a', 'Sanhedrin 21b', 'Sanhedrin 42a', 'Sanhedrin 5b', 'Sanhedrin 6a', 'Sanhedrin 86a',
  'Sanhedrin 90b', 'Sanhedrin 97a', 'Sanhedrin 97b', 'Shevuot 15b', 'Shevuot 26a', 'Sotah 22b', 'Sotah 38b',
  'Sotah 39b', 'Sukkah 10b', 'Sukkah 38b', 'Sukkah 42b', 'Tamid 31b', 'Temurah 32b', 'Yevamot 61a',
  'Yoma 62a', 'Yoma 69b', 'Yoma 77b',
];
/** D-083: the pages beside (or meant by) nine of his references that no cached page settles; read in D-084. */
const BERAKHOT_BAVLI_D084 = [
  'Nazir 52a', // 1:1:34 (printed 52b)
  'Menachot 29a', // 2:3:16 (printed 49a)
  'Ketubot 7a', // 2:6:3 (starts on 6b)
  'Ketubot 6a', // 2:6:4 (printed 5b)
  'Niddah 64b', 'Niddah 65b', // 2:6:5 (printed 65a)
  'Moed Katan 23a', // 2:7:8 (printed Megillah 23a)
  'Sanhedrin 20b', // 3:1:8 (starts on 20a)
  'Menachot 42a', // 9:3:3: where the discussion on 42b:2-3 begins
];
const BERAKHOT_BAVLI_ENGLISH_D084 = [
  'Yoma 62b', // 4:1:15 (printed 62a)
  'Beitzah 39a', // 8:6:4 (printed 29a)
];
/** D-084: pages that comments of Tosefta Kifshutah on Berakhot need (his chapter:halakhah:comment). */
const BERAKHOT_BAVLI_TK = [
  'Pesachim 105a', // 3:8:2: the passage starts at the end of it and ends on 105b:1
  'Pesachim 100a', // 5:1:3, 5:2:1-2: already linked to Yerushalmi Pesachim 10:1:2
  'Zevachim 20b', // 4:20:2: already linked to Yerushalmi Yoma 3:2:6
];
const BERAKHOT_BAVLI_ENGLISH_TK = [
  'Pesachim 101b', // 4:20:2
  'Gittin 59b', // 5:7:2
];
/** D-085: pages that comments of Mareh HaPanim on Berakhot need (chapter:halakhah:segment:comment). */
const BERAKHOT_BAVLI_MHP = [
  'Moed Katan 9a', // 1:2:9:3: the passage ends on 9b:3
  'Menachot 36b', // 2:3:7:2
  'Sanhedrin 19a', // 3:2:5:2
  'Moed Katan 16a', // 5:1:15:1: the passage ends on 16b
  'Taanit 3a', // 5:2:3:1
  'Pesachim 107a', // 8:1:4:1
  'Chullin 122b', // 8:2:5:1: the passage ends on 123a
  'Chullin 94a', // 8:2:8:1
  'Chullin 79a', // 8:5:6:1
];
const BERAKHOT_BAVLI_ENGLISH_MHP = [
  'Moed Katan 9b', // 1:2:9:3
  'Megillah 29a', // 2:3:15:1
  'Megillah 24b', // 2:4:6:1
  'Chagigah 4a', // 3:3:3:1
  'Rosh Hashanah 29a', // 3:3:9:1, 7:3:4:2
  'Bava Kamma 82b', // 4:1:12:2
  'Moed Katan 16b', 'Eruvin 53b', 'Eruvin 54a', // 5:1:15:1
  'Rosh Hashanah 28b', // 7:3:4:2
  'Pesachim 46a', 'Chullin 123a', // 8:2:5:1
  'Eruvin 53a', // 8:6:10:1
];
/** D-081 / D-082: amudim he cites whose Hebrew is cached elsewhere; a Berakhot snippet also needs the English (D-026). */
const BERAKHOT_BAVLI_ENGLISH = [
  'Avodah Zarah 4a', 'Avodah Zarah 7b', 'Avodah Zarah 8a', 'Bava Batra 25a', 'Bava Kamma 81b', 'Bava Metzia 33a', 'Beitzah 16a',
  'Beitzah 29a', 'Chagigah 12a', 'Chagigah 15a', 'Chagigah 20a', 'Chullin 106a', 'Chullin 89a', 'Eruvin 6b',
  'Ketubot 6b', 'Ketubot 8b', 'Kiddushin 12b', 'Kiddushin 31b', 'Kiddushin 33b', 'Megillah 17b', 'Megillah 18a',
  'Megillah 18b', 'Megillah 22b', 'Megillah 25a', 'Megillah 28a', 'Megillah 29b', 'Menachot 35b', 'Menachot 43a',
  'Menachot 44a', 'Menachot 99b', 'Moed Katan 23b', 'Moed Katan 27a', 'Nedarim 87a', 'Niddah 17a', 'Niddah 31a',
  'Niddah 8a', 'Pesachim 102a', 'Pesachim 103b', 'Pesachim 105b', 'Pesachim 106a', 'Pesachim 114a', 'Pesachim 115a',
  'Pesachim 117b', 'Pesachim 118a', 'Pesachim 120b', 'Pesachim 53b', 'Pesachim 54a', 'Pesachim 7b', 'Pesachim 93b',
  'Pesachim 94a', 'Rosh Hashanah 25b', 'Rosh Hashanah 27a', 'Rosh Hashanah 31a', 'Rosh Hashanah 34b', 'Sanhedrin 98b', 'Sotah 13a',
  'Sotah 17a', 'Sotah 38a', 'Sotah 40a', 'Sukkah 19a', 'Sukkah 26a', 'Sukkah 35b', 'Sukkah 38a',
  'Sukkah 41b', 'Sukkah 45b', 'Sukkah 46a', 'Taanit 10a', 'Taanit 13a', 'Taanit 13b', 'Taanit 14a',
  'Taanit 14b', 'Taanit 16a', 'Taanit 25b', 'Taanit 2a', 'Taanit 3b', 'Taanit 6b', 'Yevamot 105b',
  'Yevamot 96b', 'Yoma 19b', 'Yoma 37a', 'Yoma 37b', 'Yoma 83b', 'Yoma 87b', 'Yoma 88a',
  'Zevachim 102b',
];

/** D-087: the chapters of Yerushalmi Shabbat that no earlier batch fetched, for Guggenheimer's notes (they are in his English). */
const SHABBAT_COMMENTARY_CHAPTERS = [4, 5, 7, 8, 10, 22, 23, 24];

/** D-088: pages that Guggenheimer cites on Yerushalmi Shabbat and that no earlier batch fetched. */
const SHABBAT_CROSS_CITED = [
  'Arakhin 2b', 'Arakhin 8b', 'Arakhin 9a', 'Arakhin 9b', 'Arakhin 10a', 'Avodah Zarah 7a', 'Avodah Zarah 20b', 'Avodah Zarah 27a',
  'Avodah Zarah 27b', 'Avodah Zarah 28a', 'Avodah Zarah 28b', 'Avodah Zarah 30b', 'Avodah Zarah 34a', 'Avodah Zarah 47b',
  'Avodah Zarah 72b', 'Bava Batra 26a', 'Bava Batra 55b', 'Bava Metzia 84b', 'Bava Metzia 107b', 'Beitzah 18b', 'Bekhorot 16a',
  'Bekhorot 25a', 'Chullin 15a', 'Chullin 16b', 'Chullin 31a', 'Chullin 31b', 'Chullin 58a', 'Chullin 63a', 'Chullin 64b', 'Chullin 77b',
  'Chullin 103b', 'Eruvin 5a', 'Eruvin 16a', 'Eruvin 77a', 'Eruvin 83a', 'Gittin 79a', 'Horayot 8a', 'Horayot 13b', 'Keritot 3b',
  'Keritot 8b', 'Keritot 16a', 'Keritot 17a', 'Keritot 20a', 'Keritot 20b', 'Ketubot 31a', 'Ketubot 31b', 'Ketubot 34a', 'Ketubot 35a',
  'Ketubot 38a', 'Makkot 14b', 'Megillah 32a', 'Meilah 15a', 'Meilah 20a', 'Menachot 29b', 'Menachot 38a', 'Menachot 41b', 'Menachot 46b',
  'Menachot 55b', 'Menachot 98a', 'Menachot 103b', 'Menachot 104a', 'Moed Katan 3a', 'Nedarim 49b', 'Niddah 32a', 'Niddah 33a',
  'Niddah 60a', 'Niddah 67b', 'Niddah 69b', 'Pesachim 6b', 'Pesachim 10a', 'Pesachim 27b', 'Pesachim 29b', 'Pesachim 37b', 'Sanhedrin 6b',
  'Sanhedrin 35b', 'Sanhedrin 62a', 'Sanhedrin 62b', 'Sanhedrin 68a', 'Sanhedrin 75a', 'Sanhedrin 84b', 'Shevuot 19a', 'Shevuot 27b',
  'Shevuot 32b', 'Shevuot 35a', 'Sukkah 5a', 'Temurah 4b', 'Temurah 18a', 'Yevamot 9a', 'Yevamot 16b', 'Yevamot 55a', 'Yevamot 72b',
  'Yoma 11b', 'Yoma 71b', 'Yoma 81a', 'Yoma 84b', 'Zevachim 106a', 'Zevachim 107b',
];
/** D-088: pages that a whole-page Sefaria link from Yerushalmi Shabbat names, without a reference of his. */
const SHABBAT_CROSS_LINKED = [
  'Avodah Zarah 36a', 'Avodah Zarah 38a', 'Avodah Zarah 38b', 'Avodah Zarah 39b', 'Avodah Zarah 43a', 'Beitzah 23b', 'Bekhorot 22a',
  'Chullin 47a', 'Chullin 59a', 'Gittin 16a', 'Keritot 3a', 'Keritot 13b', 'Keritot 19b', 'Menachot 57b', 'Menachot 64a', 'Nazir 12a',
  'Nedarim 50a', 'Niddah 67a', 'Sanhedrin 7a', 'Shevuot 5a', 'Shevuot 24b', 'Yevamot 6a', 'Zevachim 94b',
];
/** D-088: the page after a cited or linked one, for a passage that runs over the page. */
const SHABBAT_CROSS_NEXT = [
  'Arakhin 10b', 'Avodah Zarah 21a', 'Avodah Zarah 29b', 'Avodah Zarah 31a', 'Avodah Zarah 34b', 'Avodah Zarah 37a', 'Avodah Zarah 39a',
  'Avodah Zarah 42a', 'Avodah Zarah 43b', 'Avodah Zarah 46b', 'Avodah Zarah 48a', 'Avodah Zarah 73a', 'Bava Batra 26b', 'Bava Batra 56a',
  'Bava Batra 59b', 'Bava Kamma 35b', 'Bava Kamma 60b', 'Bava Kamma 93a', 'Bava Metzia 33b', 'Bava Metzia 85a', 'Beitzah 13a',
  'Bekhorot 16b', 'Bekhorot 22b', 'Bekhorot 25b', 'Chagigah 23a', 'Chullin 9b', 'Chullin 17a', 'Chullin 32a', 'Chullin 47b', 'Chullin 63b',
  'Chullin 65a', 'Chullin 78a', 'Chullin 79b', 'Chullin 104a', 'Eruvin 5b', 'Eruvin 21b', 'Eruvin 34a', 'Eruvin 44a', 'Eruvin 45a',
  'Eruvin 77b', 'Gittin 54a', 'Horayot 8b', 'Keritot 4a', 'Keritot 9a', 'Keritot 14a', 'Keritot 16b', 'Keritot 17b', 'Keritot 21a',
  'Ketubot 34b', 'Ketubot 38b', 'Makkot 15a', 'Meilah 15b', 'Meilah 20b', 'Menachot 30a', 'Menachot 38b', 'Menachot 47a', 'Menachot 56a',
  'Menachot 58a', 'Menachot 98b', 'Menachot 104b', 'Moed Katan 3b', 'Niddah 32b', 'Niddah 34b', 'Niddah 60b', 'Niddah 68a', 'Niddah 70a',
  'Pesachim 7a', 'Pesachim 25b', 'Pesachim 34a', 'Pesachim 109b', 'Pesachim 111b', 'Rosh Hashanah 17a', 'Sanhedrin 5a', 'Sanhedrin 7b',
  'Sanhedrin 36a', 'Sanhedrin 63a', 'Sanhedrin 68b', 'Sanhedrin 75b', 'Sanhedrin 85b', 'Sanhedrin 101b', 'Shevuot 5b', 'Shevuot 16a',
  'Shevuot 19b', 'Shevuot 25a', 'Shevuot 26b', 'Shevuot 28a', 'Shevuot 35b', 'Sukkah 6a', 'Sukkah 39a', 'Temurah 5a', 'Temurah 18b',
  'Yevamot 7a', 'Yevamot 34b', 'Yevamot 73a', 'Yoma 6b', 'Yoma 45b', 'Yoma 72a', 'Yoma 85a', 'Zevachim 95a', 'Zevachim 106b',
  'Zevachim 108a',
];

/** The chapters of Yerushalmi Pesachim that no earlier batch fetched, for Guggenheimer's notes. */
const PESACHIM_CHAPTERS = [1, 2, 6, 8, 9, 10];
/** The amudim of Bavli Pesachim that no cache holds (tk-cache, mh-cache, ye-sources). */
const PESACHIM_AMUDIM = [
  '3b', '4a', '4b', '5b', '9a', '9b', '11a', '11b', '12a', '14a', '16a', '17a', '17b', '18a', '18b', '19a', '19b',
  '20a', '21b', '22a', '23a', '23b', '24b', '26a', '26b', '27a', '30b', '32b', '34b', '43b', '44a', '44b', '47a', '51a',
  '52a', '59b', '60a', '60b', '63a', '71b', '74b', '77a', '77b', '78a', '80b', '97b', '110b', '112a', '116b', '121b',
];

/** Pages that Guggenheimer cites on Yerushalmi Pesachim and that no earlier batch fetched. */
const PESACHIM_CROSS_CITED = [
  'Arakhin 21a', 'Avodah Zarah 5b', 'Avodah Zarah 15a', 'Avodah Zarah 16a', 'Bava Batra 121a', 'Beitzah 4b', 'Bekhorot 2b', 'Bekhorot 15a',
  'Bekhorot 33a', 'Bekhorot 33b', 'Bekhorot 35b', 'Bekhorot 39b', 'Chullin 39a', 'Chullin 101a', 'Chullin 118a', 'Chullin 129a',
  'Eruvin 40b', 'Kiddushin 56b', 'Makkot 17a', 'Meilah 7a', 'Meilah 17b', 'Meilah 18a', 'Menachot 4a', 'Menachot 15a', 'Menachot 19a',
  'Menachot 52a', 'Menachot 63b', 'Menachot 71a', 'Menachot 73a', 'Nazir 63b', 'Nedarim 36a', 'Niddah 44b', 'Niddah 66b', 'Sanhedrin 12a',
  'Sanhedrin 47a', 'Shevuot 3b', 'Shevuot 11b', 'Shevuot 21a', 'Tamid 27a', 'Temurah 16a', 'Temurah 17a', 'Temurah 20a', 'Temurah 20b',
  'Temurah 22b', 'Temurah 31a', 'Yoma 2b', 'Yoma 7a', 'Zevachim 7b', 'Zevachim 8a', 'Zevachim 8b', 'Zevachim 9a', 'Zevachim 9b',
  'Zevachim 10a', 'Zevachim 11a', 'Zevachim 22b', 'Zevachim 23a', 'Zevachim 23b', 'Zevachim 29b', 'Zevachim 31a', 'Zevachim 34b',
  'Zevachim 36b', 'Zevachim 37a', 'Zevachim 60a', 'Zevachim 82a', 'Zevachim 100b', 'Zevachim 101b', 'Zevachim 104b',
];
/** Pages that Mareh HaPanim or Tosefta Kifshutah cites on Pesachim, without a reference of Guggenheimer. */
const PESACHIM_CROSS_COMMENTARY = [
  'Arakhin 11b', 'Arakhin 14a', 'Avodah Zarah 66a', 'Bava Batra 11a', 'Bava Batra 96a', 'Bava Batra 96b', 'Bava Kamma 17a',
  'Bava Metzia 23a', 'Bava Metzia 57a', 'Bava Metzia 63a', 'Bekhorot 7b', 'Bekhorot 15b', 'Bekhorot 59a', 'Bekhorot 59b', 'Chullin 2b',
  'Chullin 4b', 'Chullin 6a', 'Chullin 6b', 'Chullin 11a', 'Chullin 23a', 'Chullin 64a', 'Chullin 74b', 'Chullin 77a', 'Chullin 101b',
  'Chullin 103a', 'Chullin 115b', 'Chullin 117b', 'Chullin 121a', 'Chullin 129b', 'Chullin 135a', 'Eruvin 2a', 'Eruvin 62b', 'Eruvin 64b',
  'Horayot 4a', 'Horayot 10b', 'Keritot 28a', 'Ketubot 17a', 'Kiddushin 41b', 'Kiddushin 57a', 'Kiddushin 57b', 'Makkot 11a', 'Meilah 13a',
  'Meilah 17a', 'Menachot 5a', 'Menachot 9a', 'Menachot 21b', 'Menachot 26a', 'Menachot 48b', 'Menachot 49b', 'Menachot 53a',
  'Menachot 57a', 'Menachot 58b', 'Menachot 66a', 'Menachot 66b', 'Menachot 71b', 'Menachot 87a', 'Menachot 95a', 'Moed Katan 26a',
  'Nazir 23a', 'Nazir 55b', 'Nazir 61b', 'Nedarim 60a', 'Nedarim 77b', 'Niddah 24b', 'Niddah 61a', 'Niddah 61b', 'Rosh Hashanah 4a',
  'Rosh Hashanah 5a', 'Rosh Hashanah 6b', 'Rosh Hashanah 30b', 'Sukkah 54b', 'Tamid 28b', 'Temurah 9a', 'Temurah 9b', 'Temurah 17b',
  'Temurah 19a', 'Temurah 23a', 'Temurah 26a', 'Temurah 27a', 'Yevamot 60b', 'Yevamot 114a', 'Yevamot 114b', 'Yoma 2a', 'Yoma 29a',
  'Yoma 29b', 'Yoma 51a', 'Yoma 64a', 'Zevachim 2a', 'Zevachim 13a', 'Zevachim 13b', 'Zevachim 24a', 'Zevachim 25b', 'Zevachim 35a',
  'Zevachim 37b', 'Zevachim 49a', 'Zevachim 49b', 'Zevachim 74b', 'Zevachim 79a', 'Zevachim 82b', 'Zevachim 86a', 'Zevachim 89a',
  'Zevachim 97b', 'Zevachim 100a', 'Zevachim 103b', 'Zevachim 104a', 'Zevachim 109a', 'Zevachim 111a', 'Zevachim 117b', 'Zevachim 118b',
  'Zevachim 119b',
];
/** D-093: the page of Tosefta Kifshutah 2:21:1 on Yerushalmi Pesachim 2:4:10 (Menachot 23b), which waited in D-092, and the page on each side. */
const PESACHIM_CROSS_D093 = ['Menachot 23a', 'Menachot 23b', 'Menachot 24a'];
/** Pages that only a Sefaria link from Yerushalmi Pesachim names. */
const PESACHIM_CROSS_LINKED = [
  'Arakhin 21b', 'Avodah Zarah 49a', 'Avodah Zarah 64b', 'Bava Batra 94b', 'Bava Kamma 102a', 'Bekhorot 2a', 'Bekhorot 3a', 'Bekhorot 58a',
  'Chullin 17b', 'Chullin 123b', 'Horayot 3a', 'Keritot 22a', 'Menachot 45b', 'Menachot 70b', 'Menachot 96a', 'Menachot 109b',
  'Shevuot 24a', 'Sukkah 36b', 'Yevamot 70b', 'Zevachim 101a',
];
/** The page after one that he cites or that is linked, for a passage that runs over the page. */
const PESACHIM_CROSS_NEXT = [
  'Arakhin 22a', 'Avodah Zarah 6a', 'Avodah Zarah 15b', 'Avodah Zarah 17a', 'Avodah Zarah 49b', 'Avodah Zarah 65a', 'Avodah Zarah 73b',
  'Bava Kamma 102b', 'Beitzah 5a', 'Bekhorot 3b', 'Bekhorot 34a', 'Bekhorot 40a', 'Bekhorot 58b', 'Chagigah 8b', 'Chullin 18a',
  'Chullin 39b', 'Chullin 118b', 'Chullin 124a', 'Eruvin 9b', 'Eruvin 79b', 'Horayot 3b', 'Horayot 6a', 'Keritot 22b', 'Kiddushin 41a',
  'Kiddushin 79a', 'Makkot 17b', 'Megillah 14b', 'Meilah 7b', 'Meilah 18b', 'Menachot 4b', 'Menachot 15b', 'Menachot 19b', 'Menachot 26b',
  'Menachot 46a', 'Menachot 52b', 'Menachot 54b', 'Menachot 96b', 'Menachot 97b', 'Menachot 110a', 'Nazir 64a', 'Nedarim 36b',
  'Nedarim 43b', 'Niddah 45a', 'Sanhedrin 13a', 'Sanhedrin 47b', 'Sanhedrin 71a', 'Sanhedrin 109a', 'Shevuot 4a', 'Shevuot 12a',
  'Shevuot 21b', 'Sotah 41a', 'Temurah 16b', 'Temurah 19b', 'Temurah 21a', 'Temurah 31b', 'Yevamot 7b', 'Yevamot 43a', 'Yoma 3a',
  'Yoma 7b', 'Zevachim 30a', 'Zevachim 60b', 'Zevachim 102a', 'Zevachim 105a', 'Zevachim 118a',
];

/** Eruvin, Yoma and Sukkah: the chapters of the Yerushalmi, those that no earlier batch fetched, and the amudim that no cache holds. */
const EYS: { book: string; chapters: number; missingChapters: number[]; amudim: string[] }[] = [
  {
    book: 'Eruvin',
    chapters: 10,
    missingChapters: [1, 2, 4, 5, 6, 7, 8],
    amudim: [
      '7a', '7b', '13a', '23a', '23b', '24b', '25a', '25b', '26a', '26b', '27b', '28a', '37a', '40a', '41b', '42a', '45b', '46a', '50a', '52b',
      '60a', '63b', '66a', '66b', '67a', '74b', '78b', '81b', '84a', '84b', '89b', '90b', '95b', '97b', '99a', '104a', '105a',
    ],
  },
  {
    book: 'Yoma',
    chapters: 8,
    missingChapters: [1, 2, 4, 5, 6, 7, 8],
    amudim: [
      '4a', '5b', '9b', '13b', '14a', '15a', '16b', '17a', '18b', '19a', '20a', '20b', '21a', '21b', '23a', '23b', '24a', '27a', '27b', '28a',
      '31a', '31b', '32b', '33a', '34a', '36a', '41b', '42a', '42b', '43b', '44a', '46a', '46b', '47b', '48a', '49a', '49b', '50b', '55b', '56a',
      '57b', '58a', '63a', '65b', '69a', '72b', '73a', '73b', '74a', '74b', '75b', '76b', '78a', '79a', '80a', '82b', '84a',
    ],
  },
  {
    book: 'Sukkah',
    chapters: 5,
    missingChapters: [2, 4, 5],
    amudim: [
      '3b', '4a', '4b', '6b', '7a', '8a', '9a', '9b', '11a', '11b', '12a', '15a', '16b', '17a', '17b', '18a', '18b', '21a', '22a', '22b', '23a',
      '23b', '24a', '24b', '27a', '28b', '30a', '30b', '39b', '40a', '40b', '41a', '44b', '52a', '55a',
    ],
  },
];
/** Pages of other tractates that Sefaria links to the three, and the page after a linked one. */
const EYS_LINKED = [
  'Arakhin 13b', 'Arakhin 16a', 'Bava Batra 109b', 'Bava Batra 122a', 'Bava Batra 143a', 'Bava Batra 155b', 'Bava Kamma 69a', 'Bava Metzia 46b',
  'Bava Metzia 47a', 'Bava Metzia 48a', 'Bekhorot 13b', 'Chullin 28b', 'Chullin 29a', 'Chullin 83a', 'Chullin 128a', 'Chullin 141a',
  'Horayot 12b', 'Keritot 6a', 'Keritot 6b', 'Keritot 7a', 'Keritot 25b', 'Kiddushin 26a', 'Makkot 12a', 'Meilah 11a', 'Meilah 12a',
  'Menachot 11a', 'Menachot 22a', 'Menachot 24b', 'Menachot 76a', 'Menachot 85a', 'Menachot 88b', 'Menachot 95b', 'Menachot 108a',
  'Moed Katan 15b', 'Moed Katan 28a', 'Nazir 35b', 'Nedarim 11b', 'Nedarim 13b', 'Niddah 26a', 'Niddah 63a', 'Rosh Hashanah 4b', 'Sanhedrin 21a',
  'Shevuot 12b', 'Shevuot 14b', 'Shevuot 36a', 'Sotah 47a', 'Taanit 9a', 'Taanit 9b', 'Taanit 24b', 'Temurah 14a', 'Zevachim 14b', 'Zevachim 18b',
  'Zevachim 19a', 'Zevachim 19b', 'Zevachim 20a', 'Zevachim 21a', 'Zevachim 21b', 'Zevachim 29a', 'Zevachim 32a', 'Zevachim 52a', 'Zevachim 52b',
  'Zevachim 58b', 'Zevachim 63a', 'Zevachim 65a', 'Zevachim 69a', 'Zevachim 88b', 'Zevachim 109b', 'Zevachim 110b',
];
const EYS_NEXT = [
  'Arakhin 16b', 'Avodah Zarah 2b', 'Avodah Zarah 30a', 'Bava Batra 122b', 'Bava Batra 156a', 'Bava Kamma 69b', 'Bava Kamma 107a',
  'Bava Metzia 48b', 'Bekhorot 44a', 'Chullin 8a', 'Chullin 29b', 'Chullin 83b', 'Chullin 121b', 'Chullin 128b', 'Chullin 141b', 'Horayot 13a',
  'Keritot 7b', 'Keritot 26a', 'Kiddushin 26b', 'Makkot 12b', 'Meilah 11b', 'Menachot 11b', 'Menachot 20b', 'Menachot 22b', 'Menachot 25a',
  'Menachot 27a', 'Menachot 76b', 'Menachot 85b', 'Menachot 89a', 'Menachot 108b', 'Moed Katan 28b', 'Nazir 36a', 'Niddah 26b', 'Niddah 63b',
  'Rosh Hashanah 3b', 'Sanhedrin 22a', 'Sanhedrin 48b', 'Shevuot 13a', 'Shevuot 15a', 'Shevuot 17a', 'Shevuot 23b', 'Shevuot 25b', 'Shevuot 36b',
  'Taanit 5b', 'Tamid 28a', 'Temurah 14b', 'Zevachim 22a', 'Zevachim 32b', 'Zevachim 53a', 'Zevachim 59a', 'Zevachim 61a', 'Zevachim 63b',
  'Zevachim 65b', 'Zevachim 69b', 'Zevachim 95b', 'Zevachim 105b', 'Zevachim 110a', 'Zevachim 111b',
];

/** The next batch, for the commentaries on Beitzah, Rosh Hashanah and Taanit (D-099). */
const BRT: typeof EYS = [
  {
    book: 'Beitzah',
    chapters: 5,
    missingChapters: [3, 4],
    amudim: [
      '3b', '4a', '5b', '10b', '20a', '28b', '34b', '38b', '39b', '40b',
    ],
  },
  {
    book: 'Rosh Hashanah',
    chapters: 4,
    missingChapters: [1, 3, 4],
    amudim: [
      '9b', '10a', '10b', '11b', '13b', '14a', '15a', '15b', '18b', '19a', '20b', '21a', '22a', '23a', '23b', '24b',
    ],
  },
  {
    book: 'Taanit',
    chapters: 4,
    missingChapters: [4],
    amudim: [
      '4a', '8b', '11b', '15a', '18a', '20b', '23b',
    ],
  },
];
/** Pages of other tractates that Sefaria links to the three, and the page after a linked one. */
const BRT_LINKED = [
  'Avodah Zarah 10a', 'Avodah Zarah 35a', 'Bekhorot 8a', 'Bekhorot 21a', 'Bekhorot 21b', 'Bekhorot 27b', 'Bekhorot 28a', 'Bekhorot 36b',
  'Bekhorot 56a', 'Bekhorot 57b', 'Chagigah 20b', 'Chullin 14a', 'Chullin 116a', 'Chullin 116b', 'Chullin 132a', 'Gittin 57a', 'Ketubot 103b',
  'Ketubot 112a', 'Makkot 9b', 'Megillah 5b', 'Menachot 9b', 'Menachot 67a', 'Nedarim 25b', 'Nedarim 38b', 'Nedarim 63a', 'Niddah 11b', 'Niddah 13b',
  'Sanhedrin 10b', 'Sanhedrin 11a', 'Sanhedrin 15a', 'Sanhedrin 18a', 'Sanhedrin 22b', 'Sanhedrin 25b', 'Sanhedrin 27a', 'Sanhedrin 27b',
  'Sanhedrin 44b', 'Sanhedrin 56b', 'Sanhedrin 93b', 'Sanhedrin 94b', 'Sanhedrin 96b', 'Sanhedrin 98a', 'Sanhedrin 105a', 'Sanhedrin 107a',
  'Shevuot 7b', 'Temurah 12b', 'Zevachim 41b',
];
const BRT_NEXT = [
  'Arakhin 12b', 'Avodah Zarah 18b', 'Bava Batra 9b', 'Bava Batra 61a', 'Bava Kamma 113b', 'Bava Metzia 29a', 'Bava Metzia 85b', 'Bekhorot 8b',
  'Bekhorot 28b', 'Bekhorot 37a', 'Bekhorot 56b', 'Chullin 14b', 'Chullin 85a', 'Chullin 117a', 'Chullin 132b', 'Ketubot 21b', 'Ketubot 112b',
  'Makkot 24a', 'Menachot 10a', 'Menachot 65a', 'Moed Katan 17a', 'Niddah 12a', 'Niddah 14a', 'Sanhedrin 15b', 'Sanhedrin 19b', 'Sanhedrin 23a',
  'Sanhedrin 26a', 'Sanhedrin 28a', 'Sanhedrin 45a', 'Sanhedrin 57a', 'Sanhedrin 91a', 'Sanhedrin 94a', 'Sanhedrin 102b', 'Sanhedrin 103b',
  'Sanhedrin 107b', 'Shevuot 8a', 'Shevuot 39b', 'Sotah 11b', 'Temurah 13a', 'Yevamot 46b', 'Yevamot 79a',
];
/** Pages that earlier passes wait for: JT Eruvin 7:1:2 (D-097), JT Yoma (D-098), and JT Sukkah 5:8:6 and 3:12:2 (D-099). */
const BRT_WAITING = ['Bava Batra 20a', 'Zevachim 90b', 'Arakhin 28a', 'Arakhin 28b', 'Chullin 24a', 'Chullin 24b'];

/** The last batch of Seder Moed: Megillah, Moed Katan, Chagigah and Shekalim (D-104). `uncached`: every amud that no cache holds. */
interface CommentaryTractate {
  book: string;
  chapters: number;
  missingChapters: number[];
  /** Null when the tractate has no Bavli. */
  amudim: string[] | 'uncached' | null;
}
const MMCS: CommentaryTractate[] = [
  { book: 'Megillah', chapters: 4, missingChapters: [3, 4], amudim: 'uncached' },
  { book: 'Moed Katan', chapters: 3, missingChapters: [1, 2, 3], amudim: 'uncached' },
  { book: 'Chagigah', chapters: 3, missingChapters: [1, 2], amudim: 'uncached' },
  { book: 'Shekalim', chapters: 8, missingChapters: [1, 2, 3, 4, 5, 6, 7, 8], amudim: null },
];

/** The pages that eight links of Kodashim wait for (`no-text` in raw/mesorat-hashas/kodashim-pairs.json, D-103). */
const KODASHIM_WAITING = ['Bekhorot 11b', 'Bekhorot 55b', 'Bekhorot 56b', 'Bekhorot 58b', 'Chullin 71a', 'Chullin 127a', 'Zevachim 97a', 'Zevachim 100b'];
/** Seder Nashim (D-110). A chapter that is not missing was cached for Yefeh Einayim, with Guggenheimer's notes. */
const NASHIM: CommentaryTractate[] = [
  { book: 'Yevamot', chapters: 16, missingChapters: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], amudim: 'uncached' },
  { book: 'Ketubot', chapters: 13, missingChapters: [1, 2, 4, 5, 6, 7, 9, 10, 11, 12], amudim: 'uncached' },
  { book: 'Nedarim', chapters: 11, missingChapters: [1, 2, 5, 7, 9, 11], amudim: 'uncached' },
  { book: 'Nazir', chapters: 9, missingChapters: [1, 2, 3, 4, 5, 6, 7, 8], amudim: 'uncached' },
  { book: 'Sotah', chapters: 9, missingChapters: [1, 2, 3, 4, 6, 7, 9], amudim: 'uncached' },
  { book: 'Gittin', chapters: 9, missingChapters: [1, 2, 3, 4, 5, 6, 7], amudim: 'uncached' },
  { book: 'Kiddushin', chapters: 4, missingChapters: [2, 3, 4], amudim: 'uncached' },
];

/** Bava Kamma (D-117, first tractate of Seder Nezikin). Chapters 3 and 7 are already in raw/ye-sources/targets/. */
const BAVA_KAMMA: CommentaryTractate[] = [
  { book: 'Bava Kamma', chapters: 10, missingChapters: [1, 2, 4, 5, 6, 8, 9, 10], amudim: 'uncached' },
];
/** Bava Metzia (D-118, second tractate of Seder Nezikin). */
const BAVA_METZIA: CommentaryTractate[] = [
  { book: 'Bava Metzia', chapters: 10, missingChapters: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], amudim: 'uncached' },
];

/** The batches that fetch the notes on a few tractates, and then the pages that the notes cite. */
const COMMENTARY_BATCHES: { group: Job['group']; tractates: CommentaryTractate[]; pages: string[]; linked?: boolean }[] = [
  { group: 'eruvin-yoma-sukkah', tractates: EYS, pages: [...EYS_LINKED, ...EYS_NEXT] },
  { group: 'beitzah-rosh-hashanah-taanit', tractates: BRT, pages: [...BRT_LINKED, ...BRT_NEXT, ...BRT_WAITING] },
  { group: 'megillah-moed-katan-chagigah-shekalim', tractates: MMCS, pages: ['Bava Batra 14a'], linked: true },
  { group: 'seder-nashim', tractates: NASHIM, pages: KODASHIM_WAITING, linked: true },
  { group: 'bava-kamma', tractates: BAVA_KAMMA, pages: [], linked: true },
  { group: 'bava-metzia', tractates: BAVA_METZIA, pages: [], linked: true },
];

const guggenheimerChapter = (group: Job['group'], tractate: string, ch: number): Job => {
  const ref = `Jerusalem Talmud ${tractate} ${ch}`;
  return {
    group,
    label: `${ref} (Guggenheimer Hebrew + English)`,
    base: join(OUT, 'targets', slug(ref)),
    url: `${API}/v3/texts/${enc(ref)}?version=${enc(`hebrew|${GUGGENHEIMER_HE}`)}&version=${enc(`english|${GUGGENHEIMER_EN}`)}`,
    check: (b) => (hasVersion(b, 'he', GUGGENHEIMER_HE) && hasVersion(b, 'en', GUGGENHEIMER_EN) ? null : 'no Guggenheimer Hebrew and English in response'),
  };
};

const marehHapanim = (group: Job['group'], tractate: string, ch: number): Job => {
  const ref = `Mareh HaPanim on Jerusalem Talmud ${tractate} ${ch}`;
  return {
    group,
    label: `${ref} (Hebrew)`,
    base: join(OUT, 'mareh-hapanim', `${dirOf(tractate)}-${ch}`),
    url: `${API}/v3/texts/${enc(ref)}?version=${enc(`hebrew|${MAREH_HAPANIM_HE}`)}`,
    check: (b) => (hasVersion(b, 'he', MAREH_HAPANIM_HE) ? null : 'no Mareh HaPanim Hebrew in response'),
  };
};

export function shabbatYeJobs(): Job[] {
  const jobs: Job[] = [];

  for (const amud of getTractateSectionIds('bavli', 'shabbat')) {
    jobs.push(...davidson('bavli', `Shabbat ${amud}`, join(OUT, 'shabbat', 'bavli', amud)));
  }

  for (const ch of [...YERUSHALMI_CHAPTERS, ...YERUSHALMI_CHAPTERS_BATCH2, ...YERUSHALMI_CHAPTERS_BATCH3, ...YERUSHALMI_CHAPTERS_BATCH4, ...YERUSHALMI_CHAPTERS_BATCH5, ...YERUSHALMI_CHAPTERS_BATCH6, ...YERUSHALMI_CHAPTERS_BATCH7, ...YERUSHALMI_CHAPTERS_BATCH8, ...YERUSHALMI_CHAPTERS_BATCH9, ...YERUSHALMI_CHAPTERS_BATCH9D, ...YERUSHALMI_CHAPTERS_BATCH10, ...YERUSHALMI_CHAPTERS_D071, ...YERUSHALMI_CHAPTERS_BATCH11, ...YERUSHALMI_CHAPTERS_BATCH12]) {
    const ref = `Jerusalem Talmud ${ch}`;
    jobs.push({
      group: 'targets',
      label: `${ref} (Guggenheimer Hebrew + English)`,
      base: join(OUT, 'targets', slug(ref)),
      url: `${API}/v3/texts/${enc(ref)}?version=${enc(`hebrew|${GUGGENHEIMER_HE}`)}&version=${enc(`english|${GUGGENHEIMER_EN}`)}`,
      check: (b) => (hasVersion(b, 'he', GUGGENHEIMER_HE) ? null : 'no Guggenheimer Hebrew in response'),
    });
  }
  for (const ref of [...OTHER_BAVLI, ...OTHER_BAVLI_BATCH2, ...OTHER_BAVLI_BATCH3, ...OTHER_BAVLI_BATCH4, ...OTHER_BAVLI_BATCH5, ...OTHER_BAVLI_BATCH6, ...OTHER_BAVLI_BATCH7, ...OTHER_BAVLI_BATCH8, ...OTHER_BAVLI_BATCH9, ...OTHER_BAVLI_BATCH9D, ...OTHER_BAVLI_D071, ...OTHER_BAVLI_BATCH11, ...OTHER_BAVLI_BATCH11C, ...OTHER_BAVLI_BATCH12, ...OTHER_BAVLI_BATCH12C, ...OTHER_BAVLI_D078]) jobs.push(...davidson('targets', ref, join(OUT, 'targets', slug(ref))));
  for (const ref of [...MIDRASH_SECTIONS, ...MIDRASH_SECTIONS_BATCH2, ...SIFRA_SECTIONS, ...MIDRASH_SECTIONS_BATCH3, ...MIDRASH_SECTIONS_BATCH4, ...MIDRASH_SECTIONS_BATCH5, ...MIDRASH_SECTIONS_BATCH6, ...MIDRASH_SECTIONS_BATCH7, ...MIDRASH_SECTIONS_BATCH8, ...MIDRASH_SECTIONS_BATCH9, ...MIDRASH_SECTIONS_BATCH9C, ...MIDRASH_SECTIONS_BATCH9D, ...MIDRASH_SECTIONS_BATCH10, ...MIDRASH_SECTIONS_D071, ...MIDRASH_SECTIONS_BATCH11, ...MIDRASH_SECTIONS_BATCH11C, ...MIDRASH_SECTIONS_BATCH12, ...MIDRASH_SECTIONS_BATCH12C, ...MIDRASH_SECTIONS_D079]) {
    jobs.push({
      group: 'targets',
      label: `${ref} (Hebrew + English)`,
      base: join(OUT, 'targets', slug(ref)),
      url: `${API}/v3/texts/${enc(ref)}?version=primary&version=english`,
      check: (b) => (hasVersion(b, 'he') ? null : 'no Hebrew text in response'),
    });
  }
  for (const title of INDEXES) {
    jobs.push({
      group: 'targets',
      label: `${title} index (node titles)`,
      base: join(OUT, 'targets', `index_${slug(title)}`),
      url: `${API}/v2/raw/index/${enc(title)}`,
      check: (b) => (b && !b.error ? null : 'no index in response'),
    });
  }

  for (const amud of ['9b', '11a']) {
    jobs.push(...davidson('snippets', `Shabbat ${amud}`, join(RAW, MH_CACHE_DIR, mhCacheStem('Shabbat', amud))));
  }
  for (const ref of [...BERAKHOT_BAVLI, ...BERAKHOT_BAVLI_D084, ...BERAKHOT_BAVLI_TK, ...BERAKHOT_BAVLI_MHP]) jobs.push(...davidson('berakhot', ref, join(OUT, 'targets', slug(ref))));
  for (const ref of [...BERAKHOT_BAVLI_ENGLISH, ...BERAKHOT_BAVLI_ENGLISH_D084, ...BERAKHOT_BAVLI_ENGLISH_TK, ...BERAKHOT_BAVLI_ENGLISH_MHP]) jobs.push(davidson('berakhot', ref, join(OUT, 'targets', slug(ref)))[1]!);
  for (let ch = 1; ch <= 9; ch++) jobs.push(marehHapanim('mareh-hapanim', 'Berakhot', ch));
  for (const ch of SHABBAT_COMMENTARY_CHAPTERS) jobs.push(guggenheimerChapter('shabbat-commentary', 'Shabbat', ch));
  for (let ch = 1; ch <= 24; ch++) jobs.push(marehHapanim('shabbat-commentary', 'Shabbat', ch));
  for (const ref of [...SHABBAT_CROSS_CITED, ...SHABBAT_CROSS_LINKED, ...SHABBAT_CROSS_NEXT]) jobs.push(davidson('shabbat-cross', ref, join(OUT, 'targets', slug(ref)))[0]!);
  for (const ch of PESACHIM_CHAPTERS) jobs.push(guggenheimerChapter('pesachim', 'Pesachim', ch));
  for (let ch = 1; ch <= 7; ch++) jobs.push(marehHapanim('pesachim', 'Pesachim', ch));
  for (const amud of PESACHIM_AMUDIM) jobs.push(davidson('pesachim', `Pesachim ${amud}`, join(OUT, 'targets', slug(`Pesachim ${amud}`)))[0]!);
  for (const ref of [...PESACHIM_CROSS_CITED, ...PESACHIM_CROSS_COMMENTARY, ...PESACHIM_CROSS_D093, ...PESACHIM_CROSS_LINKED, ...PESACHIM_CROSS_NEXT]) jobs.push(davidson('pesachim-cross', ref, join(OUT, 'targets', slug(ref)))[0]!);
  for (const { group, tractates, pages, linked } of COMMENTARY_BATCHES) {
    for (const t of tractates) {
      for (const ch of t.missingChapters) jobs.push(guggenheimerChapter(group, t.book, ch));
      for (let ch = 1; ch <= t.chapters; ch++) jobs.push(marehHapanim(group, t.book, ch));
    }
    const amudim = tractates.flatMap((t) => {
      const list = t.amudim === 'uncached' ? amudimOf(t.book).filter((amud) => !bavliCached({ book: t.book, amud })) : (t.amudim ?? []);
      return list.map((a) => `${t.book} ${a}`);
    });
    const links = linked ? yerushalmiLinkedPages(tractates.map((t) => t.book)) : [];
    for (const ref of new Set([...amudim, ...links, ...pages])) jobs.push(davidson(group, ref, join(OUT, 'targets', slug(ref)))[0]!);
  }
  for (const { book, amud } of mesoratPages(KODASHIM)) jobs.push(davidson('kodashim-mesorat', `${book} ${amud}`, join(OUT, 'targets', slug(`${book} ${amud}`)))[0]!);
  return ONLY ? jobs.filter((j) => ONLY.includes(j.group)) : jobs;
}

/** The Bavli pages that Sefaria links to the Yerushalmi of these tractates, and the page after each, that no cache holds (D-104). */
function yerushalmiLinkedPages(books: string[]): string[] {
  const refs = new Map<string, BavliPage>();
  for (const book of books) {
    const dir = join(RAW, 'live-tractates', dirOf(book), 'links', 'yerushalmi');
    for (const f of readdirSync(dir)) {
      for (const l of JSON.parse(readFileSync(join(dir, f), 'utf8')) as MesoratRawLink[]) {
        const end = l.category === 'Talmud' ? parseRef(l.ref) : null;
        if (!end || !BAVLI.has(end.tractate)) continue;
        const list = amudimOf(end.tractate);
        const at = list.indexOf(end.amud);
        if (at >= 0) for (const amud of list.slice(at, at + 2)) refs.set(`${end.tractate} ${amud}`, { book: end.tractate, amud });
      }
    }
  }
  return [...refs]
    .filter(([, page]) => !bavliCached(page))
    .map(([ref]) => ref)
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
}

const KODASHIM = ['Zevachim', 'Menachot', 'Chullin', 'Bekhorot', 'Arakhin', 'Temurah', 'Keritot', 'Meilah', 'Tamid'];
/** Both ends of every Sefaria link between two Bavli pages, from the snapshots of these tractates, that no cache holds (D-103). */
function mesoratPages(books: string[]): BavliPage[] {
  const refs = new Map<string, BavliPage>();
  for (const book of books) {
    const dir = join(RAW, 'live-tractates', dirOf(book), 'links', 'bavli');
    for (const f of readdirSync(dir)) {
      for (const l of JSON.parse(readFileSync(join(dir, f), 'utf8')) as MesoratRawLink[]) {
        const ends = l.category === 'Talmud' ? [parseRef(l.anchorRef), parseRef(l.ref)] : [];
        if (ends.length < 2 || ends.some((e) => !e || e.broad || !BAVLI.has(e.tractate))) continue;
        for (const e of ends) refs.set(`${e!.tractate} ${e!.amud}`, { book: e!.tractate, amud: e!.amud });
      }
    }
  }
  return [...refs]
    .filter(([, page]) => !bavliCached(page))
    .sort(([a], [b]) => a.localeCompare(b, 'en', { numeric: true }))
    .map(([, page]) => page);
}

const readBody = (path: string): SefariaBody | null => (existsSync(path) ? (JSON.parse(readFileSync(path, 'utf8')) as SefariaBody) : null);
const flat = (t: unknown): string[] => (Array.isArray(t) ? t.flatMap(flat) : typeof t === 'string' ? [t] : []);
const textOf = (body: SefariaBody | null, lang: 'he' | 'en') => flat(body?.versions?.find((v) => v.language === lang)?.text);
/** True when a cache already holds the Hebrew of a Bavli page. */
function bavliCached({ book, amud }: BavliPage): boolean {
  if (book === 'Berakhot') return true; // raw/texts/bavli/ holds the whole tractate
  const paths = [
    join(RAW, 'tk-cache', book.toLowerCase().replace(/ /g, '-'), 'talmud-texts', `bavli-${amud}.json`),
    join(RAW, MH_CACHE_DIR, `${mhCacheStem(book, amud)}.json`),
    join(OUT, 'shabbat', 'bavli', `${book === 'Shabbat' ? amud : ''}.json`),
  ];
  return paths.some((p) => textOf(readBody(p), 'he').some(hasText));
}

/** The pages that the three commentaries cite on the tractates of one batch, read from the caches after the first part of the run. */
export function citedJobs({ group, tractates }: (typeof COMMENTARY_BATCHES)[number]): Job[] {
  const refs = new Map<string, BavliPage>();
  const add = (p: BavliPage) => refs.set(`${p.book} ${p.amud}`, p);
  for (const t of tractates) {
    for (let ch = 1; ch <= t.chapters; ch++) {
      for (const segment of textOf(readBody(join(OUT, 'targets', `${slug(`Jerusalem Talmud ${t.book} ${ch}`)}.json`)), 'en')) {
        for (const p of guggenheimerPages(segment, t.amudim ? t.book : null)) {
          add(p);
          const next = amudimOf(p.book)[amudimOf(p.book).indexOf(p.amud) + 1];
          if (next) add({ book: p.book, amud: next });
        }
      }
      for (const comment of textOf(readBody(join(OUT, 'mareh-hapanim', `${dirOf(t.book)}-${ch}.json`)), 'he')) hebrewPages(comment).forEach(add);
    }
    const tk = join(RAW, 'tk-cache', dirOf(t.book), 'tk-chapters');
    for (const f of readdirSync(tk)) {
      for (const comment of textOf(readBody(join(tk, f)), 'he')) if (comment.includes('בבלי') && comment.includes('ירושלמי')) hebrewPages(comment).forEach(add);
    }
  }
  return [...refs]
    .filter(([, page]) => !bavliCached(page))
    .sort(([a], [b]) => a.localeCompare(b, 'en', { numeric: true }))
    .map(([ref]) => davidson(group, ref, join(OUT, 'targets', slug(ref)))[0]!);
}

// ---------------------------------------------------------------- fetching

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
let lastCall = 0;
let networkCalls = 0;
type Outcome = 'cached' | 'fetched' | 'error-cached' | 'error' | 'missing-offline';

async function run(job: Job): Promise<{ outcome: Outcome; detail?: string }> {
  if (existsSync(`${job.base}.json`)) return { outcome: 'cached' };
  if (existsSync(`${job.base}.error.json`) && !REFETCH_ERRORS) {
    return { outcome: 'error-cached', detail: (JSON.parse(readFileSync(`${job.base}.error.json`, 'utf8')) as { error: string }).error };
  }
  if (OFFLINE) return { outcome: 'missing-offline' };
  mkdirSync(dirname(job.base), { recursive: true });
  const fail = (error: string) => {
    writeFileSync(`${job.base}.error.json`, JSON.stringify({ url: job.url, error, at: new Date().toISOString() }));
    return { outcome: 'error' as const, detail: error };
  };
  for (let attempt = 1; attempt <= 4; attempt++) {
    const wait = lastCall + DELAY_MS - Date.now();
    if (wait > 0) await sleep(wait);
    networkCalls++;
    let res: Response;
    try {
      res = await fetch(job.url, { headers: sefariaFetchHeaders(USER_AGENT) });
    } catch (err) {
      lastCall = Date.now();
      return { outcome: 'error', detail: `network error: ${(err as Error).message}` }; // not cached: retried next run
    }
    if (res.status === 429 || res.status >= 500) {
      lastCall = Date.now();
      await sleep(2000 * attempt);
      continue;
    }
    const body = (await res.json().catch(() => ({}))) as SefariaBody;
    lastCall = Date.now(); // spacing is measured from the end of each response
    if (!res.ok || body.error) return fail(`HTTP ${res.status}${body.error ? `: ${body.error}` : ''}`);
    const problem = job.check(body);
    if (problem) return fail(problem);
    writeFileSync(`${job.base}.json`, JSON.stringify(body));
    return { outcome: 'fetched' };
  }
  return { outcome: 'error', detail: 'gave up after retries (429/5xx)' };
}

async function main() {
  const jobs = shabbatYeJobs();
  // The pages that the notes cite are known only once the notes are here, so they are added when the first part is done.
  let follow = true;
  const tally: Record<Outcome, number> = { cached: 0, fetched: 0, 'error-cached': 0, error: 0, 'missing-offline': 0 };
  const problems: string[] = [];
  let i = 0;
  for (const job of jobs) {
    const r = await run(job);
    tally[r.outcome]++;
    i++;
    if (r.outcome === 'fetched' && i % 25 === 0) console.log(`  … ${i}/${jobs.length}`);
    if (r.outcome === 'error' || r.outcome === 'error-cached') problems.push(`${job.label}: ${r.detail}`);
    if (r.outcome === 'missing-offline') problems.push(`${job.label}: not cached (--offline)`);
    if (follow && i === jobs.length) {
      follow = false;
      const known = new Set(jobs.map((j) => j.base));
      for (const batch of COMMENTARY_BATCHES.filter((x) => !ONLY || ONLY.includes(x.group))) {
        const cited = citedJobs(batch).filter((j) => !known.has(j.base));
        for (const j of cited) known.add(j.base);
        console.log(`  pages cited in the notes on ${batch.tractates.map((t) => t.book).join(', ')}: ${cited.length} more`);
        jobs.push(...cited);
      }
    }
  }
  console.log(`\nYefeh Einayim and commentary texts (${jobs.length} requests${ONLY ? `, --only ${ONLY}` : ''})`);
  console.log(
    `  already cached ${tally.cached} · downloaded ${tally.fetched} · errors ${tally.error + tally['error-cached']}` +
      (OFFLINE ? ` · missing ${tally['missing-offline']}` : '') +
      ` · network calls ${networkCalls}`,
  );
  if (problems.length) {
    console.log(`\nNeeds attention (${problems.length}):`);
    for (const p of problems) console.log(`  - ${p}`);
    console.log('\n  Sifra titles come from the saved Sifra index; Tanchuma and Mekhilta node names may still need adjusting (an error there is reported, not fatal to the batch).');
    if (tally['error-cached']) console.log('  Cached errors are not retried; run again with --refetch-errors to retry them.');
  }
  console.log('');
  if (tally.error) process.exitCode = 1;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
