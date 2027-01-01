// Complete Shas catalog for the /updates roadmap checklist (D-033):
// All 48 tractates with Talmud Bavli and/or Talmud Yerushalmi Gemara across the 6 Sedarim
// (37 Bavli tractates + 39 Yerushalmi tractates).

import type { TractateId } from './tractates';

export type SederId = 'zeraim' | 'moed' | 'nashim' | 'nezikin' | 'kodashim' | 'tohorot';

export interface ShasTractateEntry {
  key: string;
  /** Present when this tractate is live in the Bein haTalmudim catalog. */
  catalogId?: TractateId;
  en: string;
  he: string;
  /** Which Talmuds contain Gemara for this tractate. */
  talmuds: 'both' | 'bavli' | 'yerushalmi';
}

export interface SederCatalog {
  id: SederId;
  en: string;
  he: string;
  tractates: readonly ShasTractateEntry[];
}

export const SHAS_CATALOG: readonly SederCatalog[] = [
  {
    id: 'zeraim',
    en: 'Seder Zeraim',
    he: 'סדר זרעים',
    tractates: [
      { key: 'berakhot', catalogId: 'berakhot', en: 'Berakhot', he: 'ברכות', talmuds: 'both' },
      { key: 'peah', catalogId: 'peah', en: 'Peah', he: 'פאה', talmuds: 'yerushalmi' },
      { key: 'demai', catalogId: 'demai', en: 'Demai', he: 'דמאי', talmuds: 'yerushalmi' },
      { key: 'kilayim', catalogId: 'kilayim', en: 'Kilayim', he: 'כלאים', talmuds: 'yerushalmi' },
      { key: 'sheviit', catalogId: 'sheviit', en: "Shevi'it", he: 'שביעית', talmuds: 'yerushalmi' },
      { key: 'terumot', catalogId: 'terumot', en: 'Terumot', he: 'תרומות', talmuds: 'yerushalmi' },
      { key: 'maasrot', catalogId: 'maasrot', en: "Ma'asrot", he: 'מעשרות', talmuds: 'yerushalmi' },
      { key: 'maaser-sheni', catalogId: 'maaser-sheni', en: "Ma'aser Sheni", he: 'מעשר שני', talmuds: 'yerushalmi' },
      { key: 'challah', catalogId: 'challah', en: 'Challah', he: 'חלה', talmuds: 'yerushalmi' },
      { key: 'orlah', catalogId: 'orlah', en: 'Orlah', he: 'ערלה', talmuds: 'yerushalmi' },
      { key: 'bikkurim', catalogId: 'bikkurim', en: 'Bikkurim', he: 'ביכורים', talmuds: 'yerushalmi' },
    ],
  },
  {
    id: 'moed',
    en: 'Seder Moed',
    he: 'סדר מועד',
    tractates: [
      { key: 'shabbat', catalogId: 'shabbat', en: 'Shabbat', he: 'שבת', talmuds: 'both' },
      { key: 'eruvin', catalogId: 'eruvin', en: 'Eruvin', he: 'עירובין', talmuds: 'both' },
      { key: 'pesachim', catalogId: 'pesachim', en: 'Pesachim', he: 'פסחים', talmuds: 'both' },
      { key: 'shekalim', catalogId: 'shekalim', en: 'Shekalim', he: 'שקלים', talmuds: 'yerushalmi' },
      { key: 'yoma', catalogId: 'yoma', en: 'Yoma', he: 'יומא', talmuds: 'both' },
      { key: 'sukkah', catalogId: 'sukkah', en: 'Sukkah', he: 'סוכה', talmuds: 'both' },
      { key: 'beitzah', catalogId: 'beitzah', en: 'Beitzah', he: 'ביצה', talmuds: 'both' },
      { key: 'rosh-hashanah', catalogId: 'rosh-hashanah', en: 'Rosh Hashanah', he: 'ראש השנה', talmuds: 'both' },
      { key: 'taanit', catalogId: 'taanit', en: "Ta'anit", he: 'תענית', talmuds: 'both' },
      { key: 'megillah', catalogId: 'megillah', en: 'Megillah', he: 'מגילה', talmuds: 'both' },
      { key: 'moed-katan', catalogId: 'moed-katan', en: 'Moed Katan', he: 'מועד קטן', talmuds: 'both' },
      { key: 'chagigah', catalogId: 'chagigah', en: 'Chagigah', he: 'חגיגה', talmuds: 'both' },
    ],
  },
  {
    id: 'nashim',
    en: 'Seder Nashim',
    he: 'סדר נשים',
    tractates: [
      { key: 'yevamot', catalogId: 'yevamot', en: 'Yevamot', he: 'יבמות', talmuds: 'both' },
      { key: 'ketubot', catalogId: 'ketubot', en: 'Ketubot', he: 'כתובות', talmuds: 'both' },
      { key: 'nedarim', catalogId: 'nedarim', en: 'Nedarim', he: 'נדרים', talmuds: 'both' },
      { key: 'nazir', catalogId: 'nazir', en: 'Nazir', he: 'נזיר', talmuds: 'both' },
      { key: 'sotah', catalogId: 'sotah', en: 'Sotah', he: 'סוטה', talmuds: 'both' },
      { key: 'gittin', catalogId: 'gittin', en: 'Gittin', he: 'גיטין', talmuds: 'both' },
      { key: 'kiddushin', catalogId: 'kiddushin', en: 'Kiddushin', he: 'קידושין', talmuds: 'both' },
    ],
  },
  {
    id: 'nezikin',
    en: 'Seder Nezikin',
    he: 'סדר נזיקין',
    tractates: [
      { key: 'bava-kamma', catalogId: 'bava-kamma', en: 'Bava Kamma', he: 'בבא קמא', talmuds: 'both' },
      { key: 'bava-metzia', catalogId: 'bava-metzia', en: 'Bava Metzia', he: 'בבא מציעא', talmuds: 'both' },
      { key: 'bava-batra', catalogId: 'bava-batra', en: 'Bava Batra', he: 'בבא בתרא', talmuds: 'both' },
      { key: 'sanhedrin', catalogId: 'sanhedrin', en: 'Sanhedrin', he: 'סנהדרין', talmuds: 'both' },
      { key: 'makkot', catalogId: 'makkot', en: 'Makkot', he: 'מכות', talmuds: 'both' },
      { key: 'shevuot', catalogId: 'shevuot', en: 'Shevuot', he: 'שבועות', talmuds: 'both' },
      { key: 'avodah-zarah', catalogId: 'avodah-zarah', en: 'Avodah Zarah', he: 'עבודה זרה', talmuds: 'both' },
      { key: 'horayot', catalogId: 'horayot', en: 'Horayot', he: 'הוריות', talmuds: 'both' },
    ],
  },
  {
    id: 'kodashim',
    en: 'Seder Kodashim',
    he: 'סדר קדשים',
    tractates: [
      { key: 'zevachim', catalogId: 'zevachim', en: 'Zevachim', he: 'זבחים', talmuds: 'bavli' },
      { key: 'menachot', catalogId: 'menachot', en: 'Menachot', he: 'מנחות', talmuds: 'bavli' },
      { key: 'chullin', catalogId: 'chullin', en: 'Chullin', he: 'חולין', talmuds: 'bavli' },
      { key: 'bekhorot', catalogId: 'bekhorot', en: 'Bekhorot', he: 'בכורות', talmuds: 'bavli' },
      { key: 'arakhin', catalogId: 'arakhin', en: 'Arakhin', he: 'ערכין', talmuds: 'bavli' },
      { key: 'temurah', catalogId: 'temurah', en: 'Temurah', he: 'תמורה', talmuds: 'bavli' },
      { key: 'keritot', catalogId: 'keritot', en: 'Keritot', he: 'כריתות', talmuds: 'bavli' },
      { key: 'meilah', catalogId: 'meilah', en: "Me'ilah", he: 'מעילה', talmuds: 'bavli' },
      { key: 'tamid', catalogId: 'tamid', en: 'Tamid', he: 'תמיד', talmuds: 'bavli' },
    ],
  },
  {
    id: 'tohorot',
    en: 'Seder Tohorot',
    he: 'סדר טהרות',
    tractates: [{ key: 'niddah', catalogId: 'niddah', en: 'Niddah', he: 'נידה', talmuds: 'both' }],
  },
];

/** Tractates read in full against Guggenheimer, Mareh HaPanim and Tosefta Kifshutah: each has its lists in raw/ (D-081 – D-116). */
export const COMMENTARY_TRACTATES: readonly TractateId[] = ['berakhot', 'shabbat', 'eruvin', 'pesachim', 'shekalim', 'yoma', 'sukkah', 'beitzah', 'rosh-hashanah', 'taanit', 'megillah', 'moed-katan', 'chagigah', 'yevamot', 'ketubot', 'nedarim', 'nazir', 'sotah', 'gittin', 'kiddushin', 'bava-kamma', 'bava-metzia'];

export const TOTAL_SHAS_TRACTATES = SHAS_CATALOG.reduce((n, s) => n + s.tractates.length, 0);
