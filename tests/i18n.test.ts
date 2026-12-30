// Interface language (D-022): dictionary completeness, no English leaking into Hebrew strings,
// Hebrew numerals and location labels, and Sefaria Hebrew citations on every Tosefta/Midrash target.

import { describe, expect, it } from 'vitest';

import { MESSAGES, SEFARIA_LINK_TYPES, UNNAMED_LINK_TYPES, citationLabel, corpusKickerFor, entrySources, hebrewSectionTitle, sectionPickerLabel, talmudRefLabel } from '../src/app/i18n';
import { SHAS_CATALOG, TOTAL_SHAS_TRACTATES } from '../src/app/shasCatalog';
import {
  ACTIVE_TRACTATE,
  TRACTATES,
  defaultSectionForTractate,
  getTractateSectionIds,
  hasTalmud,
  hasToseftaKifshutah,
  isAvailableTractate,
  isCuratedTractate,
} from '../src/app/tractates';
import { hebrewNumeral } from '../src/core/hebrewNumerals';
import type { ParallelEntry } from '../src/core/types';
import { builtFiles } from './helpers/inMemoryData';

/** Sample arguments for each message function (placeholders are "X" / numbers). */
const SAMPLES: Record<string, unknown[][]> = {
  filterToggle: [[true, 'X'], [false, 'X']],
  sectionNavigation: [['top'], ['bottom']],
  railIcon: [['X', 1, 'X'], ['X', 3, 'X']],
  noParallels: [['amud'], ['halakha']],
  wholeSectionTitle: [['X', 'amud'], ['X', 'halakha']],
  allFiltered: [['amud'], ['halakha']],
  fromSource: [['X', 'X']],
  allParallels: [[3, 'X']],
  parallelsFor: [['X']],
  passageCount: [[1], [4]],
  showingFirst: [[5, 9]],
  companionEditions: [[7]],
  snapshotExported: [['2026']],
  comingSoon: [['X']],
  talmudUnavailable: [['X', 'X']],
  notInTractate: [['X']],
  goToSection: [['X']],
  homePreviewShowParallel: [['X']],
  homePreviewAria: [['X']],
  homePreviewLines: [[5, 5], [21, 22]],
  updatesStatOfShas: [
    [38, 48],
    [48, 48],
  ],
  updatesEntriesCount: [['603']],
  'aboutPage.coverageOpen': [[47, 48], [48, 48]],
  'aboutPage.readBavli': [[36, 37], [37, 37]],
  'aboutPage.readPublished': [[32, 33], [33, 33]],
  'aboutPage.readTractates': [[1], [12]],
  'aboutPage.readNames': [[[]], [['X']], [['X', 'X', 'X']]],
  updatesNextYe: [[1, 48]],
  updatesYeInProgress: [['2a-11b']],
  sourcePrefix: [['X']],
  wholeSectionRef: [['X', 'amud'], ['X', 'halakha']],
  connectionsVisibleCount: [['13,447']],
  connectionsCrossShasNote: [['14', '25', '1,000']],
};

/** Every leaf string of a message bundle, calling functions with their sample arguments. */
function leaves(value: unknown, path = ''): [string, string][] {
  if (typeof value === 'string') return [[path, value]];
  if (typeof value === 'function') {
    const samples = SAMPLES[path];
    if (!samples) throw new Error(`No sample arguments for message function ${path}`);
    return samples.map((a, i) => [`${path}(${i})`, String((value as (...x: unknown[]) => unknown)(...a))]);
  }
  if (value && typeof value === 'object') return Object.entries(value).flatMap(([k, v]) => leaves(v, path ? `${path}.${k}` : k));
  return [];
}

describe('UI dictionary', () => {
  it('has a Hebrew string for every English key', () => {
    const en = leaves(MESSAGES.en).map(([k]) => k);
    const he = leaves(MESSAGES.he).map(([k]) => k);
    expect(he).toEqual(en);
  });

  it('Hebrew strings contain no English (except the Sefaria name and sample placeholders)', () => {
    const leaks = leaves(MESSAGES.he)
      .map(([k, v]) => [k, v.replace(/\(Sefaria\)/g, '').replace(/X/g, '')] as const)
      .filter(([, v]) => /[A-Za-z]/.test(v));
    expect(leaks).toEqual([]);
  });

  it('translates the filter pills and category names', () => {
    expect(MESSAGES.he.categoryShort).toEqual({ 'shared-mishnah': 'משנה', 'direct-talmud': 'תלמוד', tosefta: 'תוספתא', midrash: 'מדרש' });
    expect(MESSAGES.he.lowOverlap).toBe('מעט מילים משותפות, ולכן ההבדלים אינם מודגשים');
    expect(MESSAGES.he.diff).toBe('השוואה');
  });
});

describe('Hebrew numerals and locations', () => {
  it('writes numerals in Sefaria style', () => {
    expect([1, 9, 10, 11, 15, 16, 20, 32, 64, 100, 102, 115].map(hebrewNumeral)).toEqual([
      'א׳', 'ט׳', 'י׳', 'י״א', 'ט״ו', 'ט״ז', 'כ׳', 'ל״ב', 'ס״ד', 'ק׳', 'ק״ב', 'קט״ו',
    ]);
  });

  it('labels sections and spans in both languages', () => {
    expect(sectionPickerLabel('bavli', '2a', 'he')).toBe('דף ב׳ ע״א');
    expect(sectionPickerLabel('bavli', '15b', 'en')).toBe('Daf 15b');
    expect(sectionPickerLabel('yerushalmi', '1:1', 'he')).toBe('פרק א׳ · הלכה א׳');
    expect(sectionPickerLabel('yerushalmi', '9:5', 'en')).toBe('Ch. 9 · Hal. 5');
    expect(hebrewSectionTitle('bavli', '64a')).toBe('ברכות דף ס״ד ע״א');
    expect(hebrewSectionTitle('bavli', '2a', 'shabbat')).toBe('שבת דף ב׳ ע״א');
    expect(hebrewSectionTitle('yerushalmi', '1:1', 'taanit')).toBe('ירושלמי תענית פרק א׳ הלכה א׳');
    expect(talmudRefLabel('bavli', '2a', [1, 5], 'he')).toBe('ברכות ב׳ ע״א:א׳–ה׳');
    expect(talmudRefLabel('yerushalmi', '1:1', [3, 3], 'he')).toBe('ירושלמי ברכות א׳:א׳:ג׳');
    expect(talmudRefLabel('bavli', '2a', [1, 5], 'en')).toBe('Berakhot 2a:1-5');
    expect(talmudRefLabel('yerushalmi', '1:1', null, 'en', 'shabbat')).toBe('Yerushalmi Shabbat 1:1');
    expect(corpusKickerFor('bavli', 'shabbat', 'en')).toBe('Talmud Bavli · Shabbat');
    expect(corpusKickerFor('yerushalmi', 'taanit', 'he')).toBe('תלמוד ירושלמי · מסכת תענית');
  });
});

describe('Hebrew citations in the built data', () => {
  const entries: ParallelEntry[] = [...builtFiles()]
    .filter(([p]) => p.startsWith('parallels/'))
    .flatMap(([, text]) => JSON.parse(text) as ParallelEntry[]);

  it('every Tosefta and Midrash target carries Sefaria’s Hebrew reference', () => {
    const companion = entries.filter((e) => e.targetRef.corpus === 'tosefta' || e.targetRef.corpus === 'midrash');
    expect(companion.length).toBeGreaterThan(800);
    const missing = companion.filter((e) => !e.targetRef.heRef || !/^[א-ת]/.test(e.targetRef.heRef));
    expect(missing.map((e) => e.id)).toEqual([]);
    expect(companion.every((e) => !/[A-Za-z]/.test(e.targetRef.heRef!))).toBe(true);
  });

  it('formats Talmud citations in Hebrew and falls back to English only when nothing Hebrew exists', () => {
    const jt = entries.find((e) => e.id === 'p-b-2a.1_5--y-1.1.1')!;
    expect(citationLabel(jt, 'he')).toBe('ירושלמי ברכות א׳:א׳:א׳');
    expect(citationLabel(jt, 'en')).toBe('Yerushalmi Berakhot 1:1:1');
    const sifra = entries.find((e) => e.id === 'p-b-2a.13--sifra-emor-chapter-4-8')!;
    expect(citationLabel(sifra, 'he')).toMatch(/^ספרא, אמור/);
    expect(citationLabel({ ...sifra, targetRef: { ...sifra.targetRef, heRef: undefined } }, 'he')).toBe(sifra.targetRef.canonicalRef);
  });
});

describe('Tractate picker (D-024, D-028, D-035, D-036, D-038, D-040, D-042)', () => {
  it('enables all 48 Shas tractates (11/11 Zeraim + 12/12 Moed + 7/7 Nashim + 8/8 Nezikin + 9/9 Kodashim + Niddah) and names every tractate in both languages', () => {
    expect(ACTIVE_TRACTATE).toBe('berakhot');
    expect(TRACTATES.filter(isCuratedTractate)).toEqual(['berakhot']);
    expect(TRACTATES.filter(isAvailableTractate)).toEqual([...TRACTATES]);
    expect(TRACTATES).toEqual([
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
    ]);
    expect(Object.keys(MESSAGES.en.tractateName)).toEqual([...TRACTATES]);
    expect(Object.keys(MESSAGES.he.tractateName)).toEqual([...TRACTATES]);
    expect(Object.values(MESSAGES.he.tractateName)).toEqual([
      'ברכות',
      'פאה',
      'דמאי',
      'כלאים',
      'שביעית',
      'תרומות',
      'מעשרות',
      'מעשר שני',
      'חלה',
      'ערלה',
      'ביכורים',
      'שבת',
      'עירובין',
      'פסחים',
      'שקלים',
      'יומא',
      'סוכה',
      'ביצה',
      'ראש השנה',
      'תענית',
      'מגילה',
      'מועד קטן',
      'חגיגה',
      'יבמות',
      'כתובות',
      'נדרים',
      'נזיר',
      'סוטה',
      'גיטין',
      'קידושין',
      'בבא קמא',
      'בבא מציעא',
      'בבא בתרא',
      'סנהדרין',
      'מכות',
      'שבועות',
      'עבודה זרה',
      'הוריות',
      'זבחים',
      'מנחות',
      'חולין',
      'בכורות',
      'ערכין',
      'תמורה',
      'כריתות',
      'מעילה',
      'תמיד',
      'נידה',
    ]);
    // Single-Talmud helpers (D-035 Shekalim + D-036 10 Seder Zeraim Yerushalmi-only tractates)
    for (const jtOnly of ['peah', 'demai', 'kilayim', 'sheviit', 'terumot', 'maasrot', 'maaser-sheni', 'challah', 'orlah', 'bikkurim', 'shekalim'] as const) {
      expect(hasTalmud(jtOnly, 'bavli'), jtOnly).toBe(false);
      expect(hasTalmud(jtOnly, 'yerushalmi'), jtOnly).toBe(true);
      expect(defaultSectionForTractate(jtOnly)).toEqual({ talmud: 'yerushalmi', sectionId: '1:1' });
      expect(defaultSectionForTractate(jtOnly, 'bavli')).toEqual({ talmud: 'yerushalmi', sectionId: '1:1' });
    }
    expect(defaultSectionForTractate('rosh-hashanah')).toEqual({ talmud: 'bavli', sectionId: '2a' });
    // Bava Metzia ends on 119a (235 amudim, not 119b); Lieberman TK covers all 33 tractates through Bava Batra (D-040)
    expect(getTractateSectionIds('bavli', 'bava-metzia').at(-1)).toBe('119a');
    expect(getTractateSectionIds('bavli', 'bava-metzia')).toHaveLength(235);
    expect(getTractateSectionIds('bavli', 'bava-batra').at(-1)).toBe('176b');
    expect(TRACTATES.filter((id) => hasToseftaKifshutah(id))).toHaveLength(33);
    // D-042: post-Lieberman Seder Nezikin (probed Sefaria shapes); TK boundary stays at 33
    expect(TRACTATES.filter((id) => !hasToseftaKifshutah(id))).toEqual([
      'sanhedrin', 'makkot', 'shevuot', 'avodah-zarah', 'horayot',
      'zevachim', 'menachot', 'chullin', 'bekhorot', 'arakhin', 'temurah', 'keritot', 'meilah', 'tamid', 'niddah',
    ]);
    // 48 / 48 Shas (D-043): 37 Bavli, 39 Yerushalmi
    expect(TRACTATES).toHaveLength(48);
    expect(TRACTATES.filter((id) => hasTalmud(id, 'bavli'))).toHaveLength(37);
    expect(TRACTATES.filter((id) => hasTalmud(id, 'yerushalmi'))).toHaveLength(39);
    // Bavli-only Seder Kodashim (D-043)
    for (const bOnly of ['zevachim', 'menachot', 'chullin', 'bekhorot', 'arakhin', 'temurah', 'keritot', 'meilah', 'tamid'] as const) {
      expect(hasTalmud(bOnly, 'yerushalmi'), bOnly).toBe(false);
      expect(getTractateSectionIds('yerushalmi', bOnly), bOnly).toEqual([]);
      expect(defaultSectionForTractate(bOnly, 'yerushalmi').talmud, bOnly).toBe('bavli');
    }
    // Tamid opens on 25b (17 amudim)
    expect(getTractateSectionIds('bavli', 'tamid')).toHaveLength(17);
    expect(getTractateSectionIds('bavli', 'tamid')[0]).toBe('25b');
    expect(getTractateSectionIds('bavli', 'tamid').at(-1)).toBe('33b');
    expect(defaultSectionForTractate('tamid')).toEqual({ talmud: 'bavli', sectionId: '25b' });
    expect(getTractateSectionIds('bavli', 'zevachim').at(-1)).toBe('120b');
    expect(getTractateSectionIds('bavli', 'chullin').at(-1)).toBe('142a');
    expect(getTractateSectionIds('bavli', 'meilah').at(-1)).toBe('22a');
    // Niddah has both Talmuds; Yerushalmi ends at 4:7 (25 halakhot)
    expect(getTractateSectionIds('bavli', 'niddah').at(-1)).toBe('73a');
    expect(getTractateSectionIds('yerushalmi', 'niddah')).toHaveLength(25);
    expect(getTractateSectionIds('yerushalmi', 'niddah').at(-1)).toBe('4:7');
    expect(getTractateSectionIds('bavli', 'sanhedrin').at(-1)).toBe('113b');
    expect(getTractateSectionIds('bavli', 'makkot').at(-1)).toBe('24b');
    expect(getTractateSectionIds('bavli', 'shevuot').at(-1)).toBe('49b');
    expect(getTractateSectionIds('bavli', 'avodah-zarah').at(-1)).toBe('76b');
    expect(getTractateSectionIds('bavli', 'horayot').at(-1)).toBe('14a');
    expect(getTractateSectionIds('bavli', 'horayot')).toHaveLength(25);
    expect(getTractateSectionIds('yerushalmi', 'sanhedrin')).toHaveLength(89);
    expect(getTractateSectionIds('yerushalmi', 'makkot')).toHaveLength(28);
    expect(getTractateSectionIds('yerushalmi', 'shevuot')).toHaveLength(58);
    expect(getTractateSectionIds('yerushalmi', 'avodah-zarah')).toHaveLength(60);
    expect(getTractateSectionIds('yerushalmi', 'avodah-zarah').at(-1)).toBe('5:15');
    expect(getTractateSectionIds('yerushalmi', 'horayot')).toHaveLength(20);
  });

  it('labels upcoming tractates and the section pickers', () => {
    expect(MESSAGES.en.comingSoon(MESSAGES.en.tractateName.shabbat)).toBe('Shabbat (Coming soon)');
    expect(MESSAGES.he.comingSoon(MESSAGES.he.tractateName.taanit)).toBe('תענית (בקרוב)');
    expect(MESSAGES.en.tractate).toBe('Tractate');
    expect(MESSAGES.he.tractate).toBe('מסכת');
    expect(MESSAGES.he.sectionPicker).toEqual({ bavli: 'מעבר לדף ולעמוד', yerushalmi: 'מעבר לפרק ולהלכה' });
  });

  it('lists all 48 Shas tractates across 6 Sedarim with pure Hebrew names and every live catalog tractate mapped (D-033)', () => {
    expect(SHAS_CATALOG).toHaveLength(6);
    expect(TOTAL_SHAS_TRACTATES).toBe(48);
    const all = SHAS_CATALOG.flatMap((s) => s.tractates);
    for (const s of SHAS_CATALOG) {
      expect(s.he).not.toMatch(/[A-Za-z]/);
      for (const tr of s.tractates) expect(tr.he).not.toMatch(/[A-Za-z]/);
    }
    const mapped = all.map((tr) => tr.catalogId).filter(Boolean);
    expect(new Set(mapped)).toEqual(new Set(TRACTATES));
  });
});

// D-046: no parallel in the reader may appear unsourced.
describe('Every parallel names its source (D-046)', () => {
  const all: ParallelEntry[] = [...builtFiles()]
    .filter(([p]) => p.startsWith('parallels/'))
    .flatMap(([, text]) => JSON.parse(text) as ParallelEntry[]);

  it('maps every built parallel to a non-empty source label in English and in Latin-free Hebrew', () => {
    expect(all.length).toBeGreaterThan(50_000);
    const bad: string[] = [];
    const seen = new Set<string>();
    for (const e of all) {
      const en = entrySources(e, 'en');
      const he = entrySources(e, 'he');
      if (en.length === 0 || en.length !== he.length) bad.push(`${e.id}: ${en.length}/${he.length}`);
      for (const s of en) if (!s.shortLabel.trim()) bad.push(`${e.id}: empty EN label`);
      for (const s of he) {
        if (!s.shortLabel.trim()) bad.push(`${e.id}: empty HE label`);
        if (/[A-Za-z]/.test(s.shortLabel)) bad.push(`${e.id}: Latin in HE label ${s.shortLabel}`);
        seen.add(s.shortLabel);
      }
      // A curated primary source always carries its own credit
      if (e.provenance && e.provenance !== 'sefaria') expect(en[0]!.source).toBe(e.provenance);
    }
    expect(bad.slice(0, 10)).toEqual([]);
    expect(seen.size).toBeGreaterThan(5);
  });

  it('knows every Sefaria link type in the data, so none is silently dropped from a source line', () => {
    const known = new Set<string>([...SEFARIA_LINK_TYPES, ...UNNAMED_LINK_TYPES]);
    const unknown = new Set(all.flatMap((e) => e.linkTypes ?? []).filter((x) => !known.has(x)));
    expect([...unknown]).toEqual([]);
  });

  it('labels each kind of source as specified', () => {
    const find = (pred: (e: ParallelEntry) => boolean) => all.find(pred)!;
    const sm = find((e) => e.category === 'shared-mishnah' && !e.provenance && !e.alsoAttestedBy?.length);
    expect(entrySources(sm, 'en').map((s) => s.shortLabel)).toEqual(['Shared Mishnah mapping']);
    expect(entrySources(sm, 'he').map((s) => s.shortLabel)).toEqual(['התאמת משנה משותפת']);
    const rp = find((e) => e.category === 'direct-talmud' && !e.provenance && !e.alsoAttestedBy?.length && e.linkTypes.join() === 'related passage');
    expect(entrySources(rp, 'en')[0]!.shortLabel).toBe('Sefaria link index (related passage)');
    expect(entrySources(rp, 'he')[0]!.shortLabel).toBe('מפתח הקישורים של ספריא (קטע קשור)');
    const untyped = find((e) => !e.provenance && !e.alsoAttestedBy?.length && e.linkTypes.join() === '' && e.category !== 'shared-mishnah');
    expect(entrySources(untyped, 'en')[0]!.shortLabel).toBe('Sefaria link index');
    const mh = find((e) => e.provenance === 'mesorat-hashas');
    expect(entrySources(mh, 'en')[0]!.viaLabel).toBe('via Mesoret HaShas');
    const ye = find((e) => e.provenance === 'yefeh-einayim');
    expect(entrySources(ye, 'he')[0]!.viaLabel).toBe('עפ״י יפה עיניים');
    const tk = find((e) => e.provenance === 'tosefta-kifshutah' && !!e.provenanceUrl);
    expect(entrySources(tk, 'en')[0]!.url).toMatch(/^https:\/\/www\.sefaria\.org\//);
    const multi = find((e) => !e.provenance && (e.alsoAttestedBy?.length ?? 0) >= 2);
    expect(entrySources(multi, 'en').map((s) => s.source)).toEqual(['sefaria', ...multi.alsoAttestedBy!.map((a) => a.source)]);
  });
});
