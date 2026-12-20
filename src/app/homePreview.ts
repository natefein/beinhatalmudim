// Static preview on the Home Screen (D-044): the Kiddushin 29a:10 baraita beside its Yerushalmi and Tosefta parallels.
// Bundled as data so `/` stays at zero network requests (D-031). Hebrew follows the editions the reader shows:
// William Davidson (Bavli), Guggenheimer (Yerushalmi) and Lieberman, codex Vienna (Tosefta, unvocalized).
// Counts are this amud's precomputed parallels (public/data/parallels/live-kiddushin-bavli-29a.json).

import type { ParallelCategory } from '../core/types';
import type { UiLang } from './i18n';

export type PreviewParallelId = 'yerushalmi' | 'tosefta';

/** A run of Hebrew text; `diff` marks it as differing from every parallel, or only from the Yerushalmi. */
export interface PreviewRun {
  text: string;
  diff?: 'all' | 'yerushalmi';
}

export interface PreviewParallel {
  id: PreviewParallelId;
  category: ParallelCategory;
  glyph: string;
  pill: Record<UiLang, string>;
  heading: Record<UiLang, string>;
  he: PreviewRun[];
  en: string;
  /** Reader URL opening the amud with this parallel selected. */
  readerPath: string;
}

export const HOME_PREVIEW = {
  title: { en: 'Kiddushin 29a', he: 'קידושין כ״ט ע״א' } as Record<UiLang, string>,
  lineLabel: { en: 'line 10', he: 'שורה 10' } as Record<UiLang, string>,
  sourceLabel: { en: 'Bavli · Kiddushin 29a', he: 'בבלי · קידושין כ״ט ע״א' } as Record<UiLang, string>,
  bavli: {
    he: [
      { text: 'תָּנוּ רַבָּנַן: הָאָב חַיָּיב בִּבְנוֹ לְמוּלוֹ, וְלִפְדוֹתוֹ, וּלְלַמְּדוֹ תּוֹרָה, ' },
      { text: 'וּלְהַשִּׂיאוֹ אִשָּׁה, וּלְלַמְּדוֹ אוּמָּנוּת', diff: 'all' },
      { text: '. ' },
      { text: 'וְיֵשׁ אוֹמְרִים', diff: 'yerushalmi' },
      { text: ': אַף לַהֲשִׁיטוֹ ' },
      { text: 'בַּמַּיִם', diff: 'all' },
      { text: '.' },
    ] as PreviewRun[],
    en: 'The Sages taught: A father is obligated regarding his son to circumcise him, to redeem him, to teach him Torah, to marry him to a wife, and to teach him a trade. And some say: also to teach him to swim in water.',
  },
  parallels: [
    {
      id: 'yerushalmi',
      category: 'direct-talmud',
      glyph: 'י',
      pill: { en: 'Yerushalmi 1:7', he: 'ירושלמי א׳:ז׳' },
      heading: { en: 'Talmud · Yerushalmi Kiddushin 1:7', he: 'תלמוד · ירושלמי קידושין א׳:ז׳' },
      he: [
        { text: 'מִצְוֹת שֶׁהָאָב חַיָיב לַעֲשׂוֹת לִבְנוֹ. לְמוֹהֲלוֹ לִפְדוֹתוֹ לְלַמְּדוֹ תוֹרָה ' },
        { text: 'וּלְלַמְּדוֹ אוֹמָנוּת לְהַשִּׂיאוֹ אִשָּׁה', diff: 'all' },
        { text: '. ' },
        { text: 'רִבִּי עֲקִיבָה אוֹמֵר', diff: 'all' },
        { text: '. אַף לְלַמְּדוֹ לָשׁוֹט ' },
        { text: 'עַל פְּנֵי הַמַּיִם', diff: 'all' },
        { text: '.' },
      ],
      en: 'Obligations that a father must perform for his son: to circumcise him, to redeem him, to teach him Torah, to teach him a trade, and to marry him to a wife. Rabbi Akiva says: also to teach him to swim on the face of the waters.',
      readerPath: '/bavli/kiddushin/29a?span=10&parallel=p-kiddushin-29a.1_19--jerusalem-talmud-kiddushin-1.7.2&cat=direct-talmud',
    },
    {
      id: 'tosefta',
      category: 'tosefta',
      glyph: 'ת',
      pill: { en: 'Tosefta 1:11', he: 'תוספתא א׳:י״א' },
      heading: { en: 'Tosefta · Tosefta Kiddushin (Lieberman) 1:11', he: 'תוספתא · תוספתא קידושין (ליברמן) א׳:י״א' },
      he: [
        { text: 'אי זו היא מצות האב על הבן, למולו, ולפדותו, וללמדו תורה, ' },
        { text: 'וללמדו אומנות, ולהשיאו אשה', diff: 'all' },
        { text: '. ויש אומ׳ אף להשיטו ' },
        { text: 'בנהר', diff: 'all' },
        { text: '.' },
      ],
      en: 'What is a father’s obligation toward his son? To circumcise him, to redeem him, to teach him Torah, to teach him a trade, and to marry him to a wife. And some say: also to teach him to swim in a river.',
      readerPath: '/bavli/kiddushin/29a?span=10&parallel=p-kiddushin-29a.10--tosefta-kiddushin-1.8&cat=tosefta',
    },
  ] as PreviewParallel[],
  /** Parallels on Kiddushin 29a by category (all 8 precomputed entries). */
  counts: { 'shared-mishnah': 1, 'direct-talmud': 3, tosefta: 2, midrash: 2 } as Record<ParallelCategory, number>,
  /** Rail badge letters: Talmud targets on this amud span both Talmuds, so the reader shows י (D-027). */
  glyphs: { 'shared-mishnah': 'מ', 'direct-talmud': 'י', tosefta: 'ת', midrash: 'מד' } as Record<ParallelCategory, string>,
};

/** Famous passages offered under the preview. */
export const HOME_FAMOUS_PASSAGES = [
  { tractate: 'berakhot', sectionId: '2a', blurb: { en: 'When is the evening Shema said?', he: 'מאימתי קורין את שמע בערבין?' } },
  { tractate: 'shabbat', sectionId: '21b', blurb: { en: 'What is Hanukkah?', he: 'מאי חנוכה?' } },
  { tractate: 'bava-metzia', sectionId: '59b', blurb: { en: 'The oven of Akhnai', he: 'תנורו של עכנאי' } },
] as const;
