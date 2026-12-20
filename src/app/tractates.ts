// Tractate catalog & verified section shapes (D-024, D-028).
// Curated tractates (Berakhot) serve prebuilt texts and precomputed parallels from public/data/.
// All other tractates in the catalog are enabled for live reading via Sefaria v3 (D-028).

import { hebrewNumeral } from '../core/hebrewNumerals';
import type { SectionSummary, Talmud } from '../core/types';

export const TRACTATES = [
  'berakhot',
  'peah',
  'demai',
  'kilayim',
  'sheviit',
  'terumot',
  'maasrot',
  'maaser-sheni',
  'challah',
  'orlah',
  'bikkurim',
  'shabbat',
  'eruvin',
  'pesachim',
  'shekalim',
  'yoma',
  'sukkah',
  'beitzah',
  'rosh-hashanah',
  'taanit',
  'megillah',
  'moed-katan',
  'chagigah',
  'yevamot',
  'ketubot',
  'nedarim',
  'nazir',
  'sotah',
  'gittin',
  'kiddushin',
  'bava-kamma',
  'bava-metzia',
  'bava-batra',
  'sanhedrin',
  'makkot',
  'shevuot',
  'avodah-zarah',
  'horayot',
  'zevachim',
  'menachot',
  'chullin',
  'bekhorot',
  'arakhin',
  'temurah',
  'keritot',
  'meilah',
  'tamid',
  'niddah',
] as const;
export type TractateId = (typeof TRACTATES)[number];

/** Default tractate (and the first curated tractate with precomputed parallels). */
export const ACTIVE_TRACTATE: TractateId = 'berakhot';

export const isTractateId = (v: string): v is TractateId => (TRACTATES as readonly string[]).includes(v);

/** Tractates served statically from public/data/ with precomputed parallel indexes. */
export const CURATED_TRACTATES: ReadonlySet<TractateId> = new Set(['berakhot']);

export const isCuratedTractate = (id: TractateId): boolean => CURATED_TRACTATES.has(id);

/** All 48 catalog tractates are enabled in the picker (curated static + live Sefaria v3, D-028, D-042, D-043). */
export const isAvailableTractate = (_id: TractateId): boolean => true;

export interface TractateMeta {
  /** Sefaria English title for Bavli (e.g. "Taanit" without apostrophe). */
  bavliBook: string;
  /** Sefaria English title for Yerushalmi (e.g. "Jerusalem Talmud Taanit"). */
  yerushalmiBook: string;
  /** Sefaria English title for Mishnah (e.g. "Mishnah Ta'anit" — note apostrophe on Ta'anit). */
  mishnahBook: string;
  /** Hebrew tractate name (e.g. "ברכות"). */
  heBook: string;
  /** First Bavli amud when the tractate does not open on 2a (Tamid starts on 25b, D-043). Defaults to '2a'. */
  bavliFirstAmud?: string;
  /** Last Bavli amud, or null for Yerushalmi-only tractates (e.g. Shekalim, D-035). */
  bavliLastAmud: string | null;
  /** Halakha count per chapter, verified against Sefaria /api/shape/Jerusalem_Talmud_<Book> ([] for Bavli-only Seder Kodashim, D-043). */
  yerushalmiHalakhotPerChapter: readonly number[];
  /** True for the 33 tractates covered by R' Saul Lieberman's published Tosefta Kifshutah (Zeraim, Moed, Nashim, Bavot; D-040).
   *  False for the post-Lieberman tractates: Nezikin Sanhedrin–Horayot (D-042), Seder Kodashim and Niddah (D-043). */
  hasToseftaKifshutah: boolean;
}

export const TRACTATE_META: Record<TractateId, TractateMeta> = {
  berakhot: {
    bavliBook: 'Berakhot',
    yerushalmiBook: 'Jerusalem Talmud Berakhot',
    mishnahBook: 'Mishnah Berakhot',
    heBook: 'ברכות',
    bavliLastAmud: '64a',
    yerushalmiHalakhotPerChapter: [6, 9, 6, 6, 5, 8, 5, 8, 5],
    hasToseftaKifshutah: true,
  },
  peah: {
    bavliBook: 'Peah',
    yerushalmiBook: 'Jerusalem Talmud Peah',
    mishnahBook: 'Mishnah Peah',
    heBook: 'פאה',
    bavliLastAmud: null,
    yerushalmiHalakhotPerChapter: [5, 5, 8, 7, 7, 8, 7, 8],
    hasToseftaKifshutah: true,
  },
  demai: {
    bavliBook: 'Demai',
    yerushalmiBook: 'Jerusalem Talmud Demai',
    mishnahBook: 'Mishnah Demai',
    heBook: 'דמאי',
    bavliLastAmud: null,
    yerushalmiHalakhotPerChapter: [4, 5, 6, 5, 8, 8, 8],
    hasToseftaKifshutah: true,
  },
  kilayim: {
    bavliBook: 'Kilayim',
    yerushalmiBook: 'Jerusalem Talmud Kilayim',
    mishnahBook: 'Mishnah Kilayim',
    heBook: 'כלאים',
    bavliLastAmud: null,
    yerushalmiHalakhotPerChapter: [9, 8, 6, 6, 7, 4, 6, 4, 6],
    hasToseftaKifshutah: true,
  },
  sheviit: {
    bavliBook: 'Sheviit',
    yerushalmiBook: 'Jerusalem Talmud Sheviit',
    mishnahBook: 'Mishnah Sheviit',
    heBook: 'שביעית',
    bavliLastAmud: null,
    yerushalmiHalakhotPerChapter: [6, 7, 7, 8, 4, 4, 2, 8, 6, 4],
    hasToseftaKifshutah: true,
  },
  terumot: {
    bavliBook: 'Terumot',
    yerushalmiBook: 'Jerusalem Talmud Terumot',
    mishnahBook: 'Mishnah Terumot',
    heBook: 'תרומות',
    bavliLastAmud: null,
    yerushalmiHalakhotPerChapter: [5, 3, 5, 8, 3, 3, 3, 4, 3, 6, 5],
    hasToseftaKifshutah: true,
  },
  maasrot: {
    bavliBook: 'Maasrot',
    yerushalmiBook: 'Jerusalem Talmud Maasrot',
    mishnahBook: 'Mishnah Maasrot',
    heBook: 'מעשרות',
    bavliLastAmud: null,
    yerushalmiHalakhotPerChapter: [5, 4, 4, 4, 3],
    hasToseftaKifshutah: true,
  },
  'maaser-sheni': {
    bavliBook: 'Maaser Sheni',
    yerushalmiBook: 'Jerusalem Talmud Maaser Sheni',
    mishnahBook: 'Mishnah Maaser Sheni',
    heBook: 'מעשר שני',
    bavliLastAmud: null,
    yerushalmiHalakhotPerChapter: [3, 4, 6, 6, 5],
    hasToseftaKifshutah: true,
  },
  challah: {
    bavliBook: 'Challah',
    yerushalmiBook: 'Jerusalem Talmud Challah',
    mishnahBook: 'Mishnah Challah',
    heBook: 'חלה',
    bavliLastAmud: null,
    yerushalmiHalakhotPerChapter: [6, 3, 5, 5],
    hasToseftaKifshutah: true,
  },
  orlah: {
    bavliBook: 'Orlah',
    yerushalmiBook: 'Jerusalem Talmud Orlah',
    mishnahBook: 'Mishnah Orlah',
    heBook: 'ערלה',
    bavliLastAmud: null,
    yerushalmiHalakhotPerChapter: [5, 9, 7],
    hasToseftaKifshutah: true,
  },
  bikkurim: {
    bavliBook: 'Bikkurim',
    yerushalmiBook: 'Jerusalem Talmud Bikkurim',
    mishnahBook: 'Mishnah Bikkurim',
    heBook: 'ביכורים',
    bavliLastAmud: null,
    yerushalmiHalakhotPerChapter: [9, 6, 6],
    hasToseftaKifshutah: true,
  },
  shabbat: {
    bavliBook: 'Shabbat',
    yerushalmiBook: 'Jerusalem Talmud Shabbat',
    mishnahBook: 'Mishnah Shabbat',
    heBook: 'שבת',
    bavliLastAmud: '157b',
    yerushalmiHalakhotPerChapter: [11, 7, 8, 3, 4, 9, 4, 7, 7, 6, 6, 6, 7, 4, 3, 9, 7, 3, 6, 5, 3, 6, 5, 5],
    hasToseftaKifshutah: true,
  },
  eruvin: {
    bavliBook: 'Eruvin',
    yerushalmiBook: 'Jerusalem Talmud Eruvin',
    mishnahBook: 'Mishnah Eruvin',
    heBook: 'עירובין',
    bavliLastAmud: '105a',
    yerushalmiHalakhotPerChapter: [10, 8, 10, 10, 8, 10, 10, 9, 5, 14],
    hasToseftaKifshutah: true,
  },
  pesachim: {
    bavliBook: 'Pesachim',
    yerushalmiBook: 'Jerusalem Talmud Pesachim',
    mishnahBook: 'Mishnah Pesachim',
    heBook: 'פסחים',
    bavliLastAmud: '121b',
    yerushalmiHalakhotPerChapter: [8, 7, 8, 9, 10, 6, 13, 8, 10, 7],
    hasToseftaKifshutah: true,
  },
  shekalim: {
    bavliBook: 'Shekalim',
    yerushalmiBook: 'Jerusalem Talmud Shekalim',
    mishnahBook: 'Mishnah Shekalim',
    heBook: 'שקלים',
    bavliLastAmud: null,
    yerushalmiHalakhotPerChapter: [4, 5, 3, 5, 4, 4, 3, 4],
    hasToseftaKifshutah: true,
  },
  yoma: {
    bavliBook: 'Yoma',
    yerushalmiBook: 'Jerusalem Talmud Yoma',
    mishnahBook: 'Mishnah Yoma',
    heBook: 'יומא',
    bavliLastAmud: '88a',
    yerushalmiHalakhotPerChapter: [8, 4, 9, 6, 7, 7, 3, 7],
    hasToseftaKifshutah: true,
  },
  sukkah: {
    bavliBook: 'Sukkah',
    yerushalmiBook: 'Jerusalem Talmud Sukkah',
    mishnahBook: 'Mishnah Sukkah',
    heBook: 'סוכה',
    bavliLastAmud: '56b',
    yerushalmiHalakhotPerChapter: [12, 10, 12, 7, 8],
    hasToseftaKifshutah: true,
  },
  beitzah: {
    bavliBook: 'Beitzah',
    yerushalmiBook: 'Jerusalem Talmud Beitzah',
    mishnahBook: 'Mishnah Beitzah',
    heBook: 'ביצה',
    bavliLastAmud: '40b',
    yerushalmiHalakhotPerChapter: [12, 10, 9, 7, 8],
    hasToseftaKifshutah: true,
  },
  'rosh-hashanah': {
    bavliBook: 'Rosh Hashanah',
    yerushalmiBook: 'Jerusalem Talmud Rosh Hashanah',
    mishnahBook: 'Mishnah Rosh Hashanah',
    heBook: 'ראש השנה',
    bavliLastAmud: '35a',
    yerushalmiHalakhotPerChapter: [8, 8, 10, 10],
    hasToseftaKifshutah: true,
  },
  taanit: {
    bavliBook: 'Taanit',
    yerushalmiBook: 'Jerusalem Talmud Taanit',
    mishnahBook: "Mishnah Ta'anit",
    heBook: 'תענית',
    bavliLastAmud: '31a',
    yerushalmiHalakhotPerChapter: [8, 14, 11, 7],
    hasToseftaKifshutah: true,
  },
  megillah: {
    bavliBook: 'Megillah',
    yerushalmiBook: 'Jerusalem Talmud Megillah',
    mishnahBook: 'Mishnah Megillah',
    heBook: 'מגילה',
    bavliLastAmud: '32a',
    yerushalmiHalakhotPerChapter: [12, 7, 7, 12],
    hasToseftaKifshutah: true,
  },
  'moed-katan': {
    bavliBook: 'Moed Katan',
    yerushalmiBook: 'Jerusalem Talmud Moed Katan',
    mishnahBook: 'Mishnah Moed Katan',
    heBook: 'מועד קטן',
    bavliLastAmud: '29a',
    yerushalmiHalakhotPerChapter: [10, 5, 9],
    hasToseftaKifshutah: true,
  },
  chagigah: {
    bavliBook: 'Chagigah',
    yerushalmiBook: 'Jerusalem Talmud Chagigah',
    mishnahBook: 'Mishnah Chagigah',
    heBook: 'חגיגה',
    bavliLastAmud: '27a',
    yerushalmiHalakhotPerChapter: [8, 7, 8],
    hasToseftaKifshutah: true,
  },
  yevamot: {
    bavliBook: 'Yevamot',
    yerushalmiBook: 'Jerusalem Talmud Yevamot',
    mishnahBook: 'Mishnah Yevamot',
    heBook: 'יבמות',
    bavliLastAmud: '122b',
    yerushalmiHalakhotPerChapter: [6, 12, 12, 16, 8, 6, 8, 6, 8, 8, 7, 6, 14, 7, 10, 9],
    hasToseftaKifshutah: true,
  },
  ketubot: {
    bavliBook: 'Ketubot',
    yerushalmiBook: 'Jerusalem Talmud Ketubot',
    mishnahBook: 'Mishnah Ketubot',
    heBook: 'כתובות',
    bavliLastAmud: '112b',
    yerushalmiHalakhotPerChapter: [10, 10, 10, 14, 11, 7, 9, 11, 10, 6, 7, 5, 11],
    hasToseftaKifshutah: true,
  },
  nedarim: {
    bavliBook: 'Nedarim',
    yerushalmiBook: 'Jerusalem Talmud Nedarim',
    mishnahBook: 'Mishnah Nedarim',
    heBook: 'נדרים',
    bavliLastAmud: '91b',
    yerushalmiHalakhotPerChapter: [4, 5, 9, 10, 6, 11, 11, 9, 9, 8, 12],
    hasToseftaKifshutah: true,
  },
  nazir: {
    bavliBook: 'Nazir',
    yerushalmiBook: 'Jerusalem Talmud Nazir',
    mishnahBook: 'Mishnah Nazir',
    heBook: 'נזיר',
    bavliLastAmud: '66b',
    yerushalmiHalakhotPerChapter: [5, 10, 7, 6, 4, 11, 4, 2, 6],
    hasToseftaKifshutah: true,
  },
  sotah: {
    bavliBook: 'Sotah',
    yerushalmiBook: 'Jerusalem Talmud Sotah',
    mishnahBook: 'Mishnah Sotah',
    heBook: 'סוטה',
    bavliLastAmud: '49b',
    yerushalmiHalakhotPerChapter: [10, 6, 8, 5, 6, 4, 8, 10, 16],
    hasToseftaKifshutah: true,
  },
  gittin: {
    bavliBook: 'Gittin',
    yerushalmiBook: 'Jerusalem Talmud Gittin',
    mishnahBook: 'Mishnah Gittin',
    heBook: 'גיטין',
    bavliLastAmud: '90b',
    yerushalmiHalakhotPerChapter: [5, 7, 8, 9, 10, 7, 8, 10, 11],
    hasToseftaKifshutah: true,
  },
  kiddushin: {
    bavliBook: 'Kiddushin',
    yerushalmiBook: 'Jerusalem Talmud Kiddushin',
    mishnahBook: 'Mishnah Kiddushin',
    heBook: 'קידושין',
    bavliLastAmud: '82b',
    yerushalmiHalakhotPerChapter: [9, 9, 13, 12],
    hasToseftaKifshutah: true,
  },
  'bava-kamma': {
    bavliBook: 'Bava Kamma',
    yerushalmiBook: 'Jerusalem Talmud Bava Kamma',
    mishnahBook: 'Mishnah Bava Kamma',
    heBook: 'בבא קמא',
    bavliLastAmud: '119b',
    yerushalmiHalakhotPerChapter: [5, 8, 11, 9, 8, 8, 7, 8, 10, 11],
    hasToseftaKifshutah: true,
  },
  'bava-metzia': {
    bavliBook: 'Bava Metzia',
    yerushalmiBook: 'Jerusalem Talmud Bava Metzia',
    mishnahBook: 'Mishnah Bava Metzia',
    heBook: 'בבא מציעא',
    bavliLastAmud: '119a',
    yerushalmiHalakhotPerChapter: [8, 11, 9, 7, 8, 6, 7, 9, 13, 6],
    hasToseftaKifshutah: true,
  },
  'bava-batra': {
    bavliBook: 'Bava Batra',
    yerushalmiBook: 'Jerusalem Talmud Bava Batra',
    mishnahBook: 'Mishnah Bava Batra',
    heBook: 'בבא בתרא',
    bavliLastAmud: '176b',
    yerushalmiHalakhotPerChapter: [5, 11, 11, 8, 5, 4, 4, 9, 9, 10],
    hasToseftaKifshutah: true,
  },
  sanhedrin: {
    bavliBook: 'Sanhedrin',
    yerushalmiBook: 'Jerusalem Talmud Sanhedrin',
    mishnahBook: 'Mishnah Sanhedrin',
    heBook: 'סנהדרין',
    bavliLastAmud: '113b',
    yerushalmiHalakhotPerChapter: [4, 6, 12, 9, 5, 10, 13, 9, 7, 8, 6],
    hasToseftaKifshutah: false,
  },
  makkot: {
    bavliBook: 'Makkot',
    yerushalmiBook: 'Jerusalem Talmud Makkot',
    mishnahBook: 'Mishnah Makkot',
    heBook: 'מכות',
    bavliLastAmud: '24b',
    yerushalmiHalakhotPerChapter: [8, 7, 13],
    hasToseftaKifshutah: false,
  },
  shevuot: {
    bavliBook: 'Shevuot',
    yerushalmiBook: 'Jerusalem Talmud Shevuot',
    mishnahBook: 'Mishnah Shevuot',
    heBook: 'שבועות',
    bavliLastAmud: '49b',
    yerushalmiHalakhotPerChapter: [7, 5, 10, 10, 6, 8, 8, 4],
    hasToseftaKifshutah: false,
  },
  'avodah-zarah': {
    bavliBook: 'Avodah Zarah',
    yerushalmiBook: 'Jerusalem Talmud Avodah Zarah',
    mishnahBook: 'Mishnah Avodah Zarah',
    heBook: 'עבודה זרה',
    bavliLastAmud: '76b',
    yerushalmiHalakhotPerChapter: [10, 9, 14, 12, 15],
    hasToseftaKifshutah: false,
  },
  horayot: {
    bavliBook: 'Horayot',
    yerushalmiBook: 'Jerusalem Talmud Horayot',
    mishnahBook: 'Mishnah Horayot',
    heBook: 'הוריות',
    bavliLastAmud: '14a',
    yerushalmiHalakhotPerChapter: [8, 7, 5],
    hasToseftaKifshutah: false,
  },
  zevachim: {
    bavliBook: 'Zevachim',
    yerushalmiBook: 'Jerusalem Talmud Zevachim',
    mishnahBook: 'Mishnah Zevachim',
    heBook: 'זבחים',
    bavliLastAmud: '120b',
    // Bavli-only (no Yerushalmi on Seder Kodashim; D-043): empty halakhot list disables the Yerushalmi corpus.
    yerushalmiHalakhotPerChapter: [],
    hasToseftaKifshutah: false,
  },
  menachot: {
    bavliBook: 'Menachot',
    yerushalmiBook: 'Jerusalem Talmud Menachot',
    mishnahBook: 'Mishnah Menachot',
    heBook: 'מנחות',
    bavliLastAmud: '110a',
    // Bavli-only (no Yerushalmi on Seder Kodashim; D-043): empty halakhot list disables the Yerushalmi corpus.
    yerushalmiHalakhotPerChapter: [],
    hasToseftaKifshutah: false,
  },
  chullin: {
    bavliBook: 'Chullin',
    yerushalmiBook: 'Jerusalem Talmud Chullin',
    mishnahBook: 'Mishnah Chullin',
    heBook: 'חולין',
    bavliLastAmud: '142a',
    // Bavli-only (no Yerushalmi on Seder Kodashim; D-043): empty halakhot list disables the Yerushalmi corpus.
    yerushalmiHalakhotPerChapter: [],
    hasToseftaKifshutah: false,
  },
  bekhorot: {
    bavliBook: 'Bekhorot',
    yerushalmiBook: 'Jerusalem Talmud Bekhorot',
    mishnahBook: 'Mishnah Bekhorot',
    heBook: 'בכורות',
    bavliLastAmud: '61a',
    // Bavli-only (no Yerushalmi on Seder Kodashim; D-043): empty halakhot list disables the Yerushalmi corpus.
    yerushalmiHalakhotPerChapter: [],
    hasToseftaKifshutah: false,
  },
  arakhin: {
    bavliBook: 'Arakhin',
    yerushalmiBook: 'Jerusalem Talmud Arakhin',
    mishnahBook: 'Mishnah Arakhin',
    heBook: 'ערכין',
    bavliLastAmud: '34a',
    // Bavli-only (no Yerushalmi on Seder Kodashim; D-043): empty halakhot list disables the Yerushalmi corpus.
    yerushalmiHalakhotPerChapter: [],
    hasToseftaKifshutah: false,
  },
  temurah: {
    bavliBook: 'Temurah',
    yerushalmiBook: 'Jerusalem Talmud Temurah',
    mishnahBook: 'Mishnah Temurah',
    heBook: 'תמורה',
    bavliLastAmud: '34a',
    // Bavli-only (no Yerushalmi on Seder Kodashim; D-043): empty halakhot list disables the Yerushalmi corpus.
    yerushalmiHalakhotPerChapter: [],
    hasToseftaKifshutah: false,
  },
  keritot: {
    bavliBook: 'Keritot',
    yerushalmiBook: 'Jerusalem Talmud Keritot',
    mishnahBook: 'Mishnah Keritot',
    heBook: 'כריתות',
    bavliLastAmud: '28b',
    // Bavli-only (no Yerushalmi on Seder Kodashim; D-043): empty halakhot list disables the Yerushalmi corpus.
    yerushalmiHalakhotPerChapter: [],
    hasToseftaKifshutah: false,
  },
  meilah: {
    bavliBook: 'Meilah',
    yerushalmiBook: 'Jerusalem Talmud Meilah',
    mishnahBook: 'Mishnah Meilah',
    heBook: 'מעילה',
    bavliLastAmud: '22a',
    // Bavli-only (no Yerushalmi on Seder Kodashim; D-043): empty halakhot list disables the Yerushalmi corpus.
    yerushalmiHalakhotPerChapter: [],
    hasToseftaKifshutah: false,
  },
  tamid: {
    bavliBook: 'Tamid',
    yerushalmiBook: 'Jerusalem Talmud Tamid',
    mishnahBook: 'Mishnah Tamid',
    heBook: 'תמיד',
    bavliFirstAmud: '25b',
    bavliLastAmud: '33b',
    // Bavli-only (no Yerushalmi on Seder Kodashim; D-043): empty halakhot list disables the Yerushalmi corpus.
    yerushalmiHalakhotPerChapter: [],
    hasToseftaKifshutah: false,
  },
  niddah: {
    bavliBook: 'Niddah',
    yerushalmiBook: 'Jerusalem Talmud Niddah',
    mishnahBook: 'Mishnah Niddah',
    heBook: 'נידה',
    bavliLastAmud: '73a',
    yerushalmiHalakhotPerChapter: [6, 7, 5, 7],
    hasToseftaKifshutah: false,
  },
};

/** Whether R' Saul Lieberman published Tosefta Kifshutah on this tractate (33 tractates: Zeraim, Moed, Nashim, Bavot; D-040). */
export function hasToseftaKifshutah(tractate: TractateId): boolean {
  return TRACTATE_META[tractate].hasToseftaKifshutah;
}

/** Whether a catalog tractate has Gemara in the given Talmud (handles Yerushalmi-only Shekalim and future Bavli-only Kodashim, D-035). */
export function hasTalmud(tractate: TractateId, talmud: Talmud): boolean {
  const meta = TRACTATE_META[tractate];
  return talmud === 'bavli' ? meta.bavliLastAmud !== null : meta.yerushalmiHalakhotPerChapter.length > 0;
}

/** Default Talmud to open for a tractate (Bavli when present, otherwise Yerushalmi). */
export function defaultTalmudForTractate(tractate: TractateId): Talmud {
  return hasTalmud(tractate, 'bavli') ? 'bavli' : 'yerushalmi';
}

/** Resolves a valid (talmud, first sectionId) pair for a tractate, falling back to its available Talmud when needed. */
export function defaultSectionForTractate(
  tractate: TractateId,
  preferredTalmud?: Talmud,
): { talmud: Talmud; sectionId: string } {
  const talmud = preferredTalmud && hasTalmud(tractate, preferredTalmud) ? preferredTalmud : defaultTalmudForTractate(tractate);
  return { talmud, sectionId: firstSectionId(talmud, tractate) };
}

/** Catalog tractates available in the given Talmud. */
export function tractatesForTalmud(talmud: Talmud): TractateId[] {
  return TRACTATES.filter((id) => hasTalmud(id, talmud));
}

const sectionIdCache = new Map<string, string[]>();

/** Ordered section ids for a tractate: ['2a', '2b', ..., lastAmud] or ['1:1', '1:2', ...]. */
export function getTractateSectionIds(talmud: Talmud, tractate: TractateId): string[] {
  const key = `${talmud}|${tractate}`;
  const cached = sectionIdCache.get(key);
  if (cached) return cached;
  const meta = TRACTATE_META[tractate];
  const ids: string[] = [];
  if (talmud === 'bavli') {
    if (!meta.bavliLastAmud) {
      sectionIdCache.set(key, ids);
      return ids;
    }
    const first = amudOrdinal(meta.bavliFirstAmud ?? '2a');
    const last = amudOrdinal(meta.bavliLastAmud);
    for (let o = first; o <= last; o++) ids.push(amudFromOrdinal(o));
  } else {
    meta.yerushalmiHalakhotPerChapter.forEach((count, idx) => {
      const ch = idx + 1;
      for (let h = 1; h <= count; h++) ids.push(`${ch}:${h}`);
    });
  }
  sectionIdCache.set(key, ids);
  return ids;
}

/** Synchronous section summaries (segmentCount: 0) so the location picker populates immediately. */
export function getTractateSectionSummaries(talmud: Talmud, tractate: TractateId): SectionSummary[] {
  const meta = TRACTATE_META[tractate];
  return getTractateSectionIds(talmud, tractate).map((sectionId) => {
    if (talmud === 'bavli') {
      const m = sectionId.match(/^(\d+)([ab])$/);
      const heAmud = m ? `${hebrewNumeral(Number(m[1]))} ${m[2] === 'a' ? 'א' : 'ב'}` : sectionId;
      return {
        sectionId,
        displayTitle: `${meta.bavliBook} ${sectionId}`,
        hebrewTitle: `${meta.heBook} ${heAmud}`,
        segmentCount: 0,
      };
    }
    const [ch, hal] = sectionId.split(':').map(Number);
    return {
      sectionId,
      displayTitle: `Yerushalmi ${meta.bavliBook} ${sectionId}`,
      hebrewTitle: `ירושלמי ${meta.heBook} ${hebrewNumeral(ch!)}:${hebrewNumeral(hal!)}`,
      segmentCount: 0,
    };
  });
}

/** First section of a tractate: its first Bavli amud ('2a', or e.g. '25b' for Tamid, D-043) or Yerushalmi '1:1'. */
export function firstSectionId(talmud: Talmud, tractate: TractateId = ACTIVE_TRACTATE): string {
  return talmud === 'bavli' ? (TRACTATE_META[tractate].bavliFirstAmud ?? '2a') : '1:1';
}

/** Absolute amud ordinal: '1a' = 0, '1b' = 1, '2a' = 2, … (matches Sefaria's Bavli shape array index). */
export function amudOrdinal(amud: string): number {
  const m = amud.match(/^(\d+)([ab])$/);
  if (!m) return Number.NaN;
  return (Number(m[1]) - 1) * 2 + (m[2] === 'b' ? 1 : 0);
}

/** Inverse of amudOrdinal: 2 -> '2a', 49 -> '25b'. */
export function amudFromOrdinal(ordinal: number): string {
  return `${Math.floor(ordinal / 2) + 1}${ordinal % 2 === 0 ? 'a' : 'b'}`;
}

const BOOK_TITLE_TO_TRACTATE = new Map<string, TractateId>(
  TRACTATES.flatMap((id) => {
    const pairs: (readonly [string, TractateId])[] = [];
    if (hasTalmud(id, 'bavli')) pairs.push([TRACTATE_META[id].bavliBook, id]);
    if (hasTalmud(id, 'yerushalmi')) pairs.push([TRACTATE_META[id].yerushalmiBook, id]);
    return pairs;
  }),
);

/** Maps a Sefaria book title (e.g. "Shabbat", "Jerusalem Talmud Shekalim") to its catalog TractateId, or null if outside the catalog. */
export function tractateIdForBookTitle(book: string): TractateId | null {
  return BOOK_TITLE_TO_TRACTATE.get(book.trim()) ?? null;
}
