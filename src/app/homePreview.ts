// Static reader preview on the Home Screen (D-044, D-045, D-082): Berakhot 21b:2 beside its Yerushalmi parallel.
// Bundled as data, so `/` makes no network request (D-031). It shows references and texts only, and no words of ours about them (D-081).
//
// Texts are copied from the editions the reader shows:
//   Bavli        William Davidson Edition - Vocalized Aramaic / William Davidson Edition - English (CC-BY-NC)
//   Yerushalmi   The Jerusalem Talmud, edition / translation and commentary by Heinrich W. Guggenheimer. Berlin, De Gruyter,
//                1999-2015 (CC-BY)
// `entry` is the built parallel itself, copied whole from public/data/parallels/. Its citation, provenance badges, source line
// and reader link are worked out from it by the same functions the reader uses, and the Diff marks by the same comparison;
// whether a pair is highlighted at all follows the full pair in the reader (`lowOverlap`).
// tests/homePreview.test.ts checks every text, entry, count and link.

import type { ParallelCategory, ParallelEntry } from '../core/types';
import type { UiLang } from './i18n';
import type { TractateId } from './tractates';

export type PreviewViewId = 'yerushalmi' | 'tosefta' | 'midrash' | 'mishnah';

export interface PreviewLine {
  /** First and last line of the Bavli passage. */
  span: readonly [number, number];
  he: string;
  /** Edition HTML: bold is the literal translation, as in the reader. */
  en: string;
}

export interface PreviewView {
  id: PreviewViewId;
  /** Key in the passage's `lines`. */
  line: string;
  /** Short name on the switch, where one line has several parallels. */
  pill?: Record<UiLang, string>;
  he: string;
  en: string;
  /**
   * The reader finds too few words in common in the full pair behind `entry` and the line's `span`, so it highlights nothing.
   * The card follows that result, not its own shorter excerpts.
   */
  lowOverlap: boolean;
  entry: ParallelEntry;
}

/** One category row of the rail: it switches the card to `view`, or opens a parallel that the card does not hold. */
export interface PreviewRailRow {
  category: ParallelCategory;
  /** Parallels of this category on the amud. */
  count: number;
  glyph: string;
  view?: PreviewViewId;
  open?: { span: readonly [number, number]; parallelId: string };
}

export interface PreviewPassage {
  id: string;
  tractate: TractateId;
  sectionId: string;
  /** Subject of the passage, in two or three neutral words. */
  topic: Record<UiLang, string>;
  lines: Record<string, PreviewLine>;
  views: PreviewView[];
  rail: PreviewRailRow[];
}

/** Reader URL that opens the amud with this parallel selected. */
export function previewReaderPath(p: Pick<PreviewPassage, 'tractate' | 'sectionId'>, span: readonly [number, number], parallelId: string, category: ParallelCategory): string {
  const lines = span[0] === span[1] ? `${span[0]}` : `${span[0]}-${span[1]}`;
  return `/bavli/${p.tractate}/${p.sectionId}?span=${lines}&parallel=${parallelId}&cat=${category}`;
}

export const HOME_PREVIEWS: readonly PreviewPassage[] = [
  {
    id: 'berakhot-21b',
    tractate: 'berakhot',
    sectionId: '21b',
    topic: { en: 'Entering a synagogue', he: 'הנכנס לבית הכנסת' },
    lines: {
      main: {
        span: [2, 2],
        he: 'אָמַר רַב הוּנָא: הַנִּכְנָס לְבֵית הַכְּנֶסֶת וּמָצָא צִבּוּר שֶׁמִּתְפַּלְּלִין, אִם יָכוֹל לְהַתְחִיל וְלִגְמוֹר עַד שֶׁלֹּא יַגִּיעַ שְׁלִיחַ צִבּוּר לְ״מוֹדִים״ — יִתְפַּלֵּל. וְאִם לָאו — אַל יִתְפַּלֵּל. רַבִּי יְהוֹשֻׁעַ בֶּן לֵוִי אָמַר: אִם יָכוֹל לְהַתְחִיל וְלִגְמוֹר עַד שֶׁלֹּא יַגִּיעַ שְׁלִיחַ צִבּוּר לִ״קְדוּשָּׁה״ — יִתְפַּלֵּל, וְאִם לָאו — אַל יִתְפַּלֵּל.',
        en: '<b>Rav Huna said: One who</b> did not yet pray and <b>enters a synagogue and found that the congregation is</b> in the midst of <b>reciting</b> the <i>Amida</i> <b>prayer, if he is able to begin and complete</b> his own prayer <b>before the prayer leader reaches</b> the blessing of <b>thanksgiving [<i>modim</i>], he should</b> begin to <b>pray, and, if not, he should not</b> begin to <b>pray. Rabbi Yehoshua ben Levi said: If he is able to begin and complete</b> his prayer <b>before the prayer leader reaches sanctification [<i>kedusha</i>], then he should</b> begin to <b>pray. If not, then he should not</b> begin to <b>pray.</b>',
      },
    },
    views: [
      {
        id: 'yerushalmi',
        line: 'main',
        he: 'אָמַר רִבִּי שְׁמוּאֵל בַּר אֶבְדּוּמָא זֶה שֶׁהוּא נִכְנַס לְבֵית הַכְּנֶסֶת וּמָצְאָן עוֹמְדִין וּמִתְפַּלְלִין. אִם יוֹדֵעַ הוּא מַתְחִיל וְגוֹמֵר עַד שֶׁלֹּא יַתְחִיל שְׁלִיחַ צִיבּוּר כְּדֵי לַעֲנוֹת אַחֲרָיו אָמֵן יִתְפַּלֵּל וְאִם לָאו אַל יִתְפַּלֵּל. בְּאֵי זֶה אָמֵן אָמְרוּ תְּרֵין אֲמוֹרָאִין חַד אָמַר בְּאָמֵן שֶׁל הָאֵל הַקָּדוֹשׁ. וְחַד אָמַר בְּאָמֵן שֶׁל שׁוֹמֵעַ תְּפִילָּה. אָמַר רִבִּי פִּינְחָס וְלֹא פְלִיגֵי. מַאן דָּמַר בְּאָמֵן שֶׁל הָאֵל הַקָּדוֹשׁ בְּשַׁבָּת. וּמַאן דָּמַר בְּשׁוֹמֵעַ תְּפִילָּה בְּחוֹל.',
        en: 'Rebbi Samuel ben Eudaimon said: He who enters the synagogue and finds them standing and praying, if he knows that he could start and finish before the reader starts, so that he may answer “Amen”, he may pray, otherwise he should not pray. About which “Amen” did they talk? Two Amoraïm, one says the Amen of “the holy King” and the other says the Amen of “He Who listens to prayer”. Rebbi Phineas said, they do not disagree. He who said: the Amen of “the holy King”, on the Sabbath, and he who said: the Amen of “He Who listens to prayer” on weekdays.',
        lowOverlap: false,
        entry: {
          id: 'p-b-21b.2--y-3.2.4',
          sourceRef: {
            corpus: 'bavli',
            book: 'Berakhot',
            sectionId: '21b',
            startSegment: 2,
            endSegment: 2,
            canonicalRef: 'Berakhot 21b:2',
          },
          targetRef: {
            corpus: 'yerushalmi',
            book: 'Jerusalem Talmud Berakhot',
            sectionId: '3:2',
            startSegment: 4,
            endSegment: 4,
            canonicalRef: 'Jerusalem Talmud Berakhot 3:2:4',
          },
          category: 'direct-talmud',
          sources: ['direct-talmud'],
          linkTypes: ['related passage'],
          note: null,
          sourceAnchor: null,
          sefariaUrl: 'https://www.sefaria.org/Jerusalem_Talmud_Berakhot.3.2.4',
          reverseId: 'p-y-3.2.4--b-21b.2',
          snippetId: null,
          alsoAttestedBy: [
            {
              source: 'yefeh-einayim',
              note: 'עד שלא יגיע',
            },
            {
              source: 'mareh-hapanim',
              ref: 'Mareh HaPanim on Jerusalem Talmud Berakhot 3:2:4:1',
              url: 'https://www.sefaria.org/Mareh_HaPanim_on_Jerusalem_Talmud_Berakhot.3.2.4.1',
            },
          ],
        },
      },
    ],
    rail: [
      { category: 'direct-talmud', count: 8, glyph: 'י', view: 'yerushalmi' },
      { category: 'tosefta', count: 1, glyph: 'ת', open: { span: [13, 13], parallelId: 'p-b-21b.13--tosefta-yevamot-12.1' } },
    ],
  },
];
