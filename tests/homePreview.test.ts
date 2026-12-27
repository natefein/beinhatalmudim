// The Home preview (D-044, D-045, D-082) shows nothing the reader cannot back up: its parallels are the built entries, its counts
// and links come from the built files, and every excerpt is word for word in the edition it is taken from.

import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

import { glyphFor } from '../src/app/categories';
import { HOME_PREVIEWS, type PreviewPassage, previewReaderPath } from '../src/app/homePreview';
import { citationLabel, entrySources, talmudRefLabel } from '../src/app/i18n';
import { diffHebrewLines } from '../src/core/hebrewDiff';
import type { ParallelEntry } from '../src/core/types';
import { cleanHebrewText, cleanText } from '../src/lib/sanitizeSefariaText';
import { builtFiles } from './helpers/inMemoryData';

const RAW = resolve(__dirname, '..', 'raw');
const DAVIDSON_HE = 'William Davidson Edition - Vocalized Aramaic';
const DAVIDSON_EN = 'William Davidson Edition - English';
const GUGGENHEIMER_HE = 'The Jerusalem Talmud, edition by Heinrich W. Guggenheimer. Berlin, De Gruyter, 1999-2015';
const GUGGENHEIMER_EN = 'The Jerusalem Talmud, translation and commentary by Heinrich W. Guggenheimer. Berlin, De Gruyter, 1999-2015';

const built = (path: string) => {
  const text = builtFiles().get(path);
  if (text === undefined) throw new Error(`missing built file ${path}`);
  return JSON.parse(text);
};
const entriesOf = (p: PreviewPassage) =>
  built(p.tractate === 'berakhot' ? `parallels/bavli-${p.sectionId}.json` : `parallels/live-${p.tractate}-bavli-${p.sectionId}.json`) as ParallelEntry[];

const plain = (html: string) => html.replace(/<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().normalize('NFC');
/** The stretches between "…", with outer punctuation trimmed. Each must be word for word in its source. */
const fragments = (excerpt: string) =>
  plain(excerpt)
    .split('…')
    .map((f) => f.trim().replace(/^[\s.,:—-]+|[\s.,:—-]+$/g, ''))
    .filter(Boolean);

interface Source {
  he: string;
  en: string;
  editions: [string, string];
}
/** Lines of a built section or snippet (Berakhot is curated: its texts are in public/data). */
const fromBuilt = (path: string, lines: number[]): Source => {
  const file = built(path) as { editions: { he: { versionTitle: string }; en: { versionTitle: string } }; segments: { index: number; he: string; en: string }[] };
  const text = (k: 'he' | 'en') => plain(file.segments.filter((s) => lines.includes(s.index)).map((s) => s[k]).join(' '));
  // "hearts5 towards": a footnote number that Tosefta Online leaves in the running text
  return { he: text('he'), en: text('en').replace(/([a-z])\d+(?= )/g, '$1'), editions: [file.editions.he.versionTitle, file.editions.en.versionTitle] };
};
/** A line of a live tractate: the reader loads it from Sefaria, so it is checked against the saved API texts. */
const english = JSON.parse(readFileSync(join(RAW, 'home-preview', 'english.json'), 'utf8')) as {
  segments: Record<string, { versionTitle: string; license: string; text: string }>;
};
const fromCache = (file: string, line: number, ref: string): Source => {
  const { versions } = JSON.parse(readFileSync(join(RAW, 'tk-cache', file), 'utf8')) as { versions: { language: string; versionTitle: string; text: string[] }[] };
  const he = versions.find((v) => v.language === 'he')!;
  const en = english.segments[ref]!;
  return { he: plain(cleanHebrewText(he.text[line - 1])), en: plain(cleanText(en.text)), editions: [he.versionTitle, en.versionTitle] };
};

const SOURCES: Record<string, { lines: Record<string, Source>; views: Record<string, Source> }> = {
  'shabbat-39a': {
    lines: { main: fromCache('shabbat/talmud-texts/bavli-39a.json', 5, 'Shabbat 39a:5') },
    views: { yerushalmi: fromCache('shabbat/talmud-texts/yerushalmi-3-3.json', 6, 'Jerusalem Talmud Shabbat 3:3:6') },
  },
  'berakhot-33b': {
    lines: { main: fromBuilt('bavli/33b.json', [21, 22]) },
    views: { yerushalmi: fromBuilt('yerushalmi/9-1.json', [6]) },
  },
  'shabbat-149b': {
    lines: { main: fromCache('shabbat/talmud-texts/bavli-149b.json', 2, 'Shabbat 149b:2') },
    views: { yerushalmi: fromCache('bava-metzia/talmud-texts/yerushalmi-5-5.json', 8, 'Jerusalem Talmud Bava Metzia 5:5:8') },
  },
  'berakhot-30a': {
    lines: { baraita: fromBuilt('bavli/30a.json', [9]), mishnah: fromBuilt('bavli/30a.json', [17]) },
    views: {
      yerushalmi: fromBuilt('yerushalmi/4-5.json', [4, 5]),
      tosefta: fromBuilt('snippets/Tosefta_Berakhot_3.16.json', [16]),
      midrash: fromBuilt('snippets/Shir_HaShirim_Rabbah_4.4.8.json', [8]),
      mishnah: fromBuilt('yerushalmi/4-6.json', [1]),
    },
  },
};

describe('Home preview data (D-045, D-082)', () => {
  it('holds the four passages, in order, with their real lines and parallel ids', () => {
    expect(HOME_PREVIEWS.map((p) => [talmudRefLabel('bavli', p.sectionId, null, 'en', p.tractate), p.topic.en, p.topic.he])).toEqual([
      ['Shabbat 39a', 'Heat from the sun', 'תולדות החמה'],
      ['Berakhot 33b', 'Praises in prayer', 'שבחים בתפילה'],
      ['Shabbat 149b', 'Interest within a household', 'ריבית בבני הבית'],
      ['Berakhot 30a', 'Direction of prayer', 'כיוון התפילה'],
    ]);
    expect(HOME_PREVIEWS.flatMap((p) => p.views.map((v) => previewReaderPath(p, p.lines[v.line]!.span, v.entry.id, v.entry.category)))).toEqual([
      '/bavli/shabbat/39a?span=5&parallel=p-shabbat-39a.5--jerusalem-talmud-shabbat-3.3.6&cat=direct-talmud',
      '/bavli/berakhot/33b?span=21-22&parallel=p-b-33b.21_22--y-9.1.6&cat=direct-talmud',
      '/bavli/shabbat/149b?span=2&parallel=p-shabbat-149b.2--jerusalem-talmud-bava-metzia-5.5.8&cat=direct-talmud',
      '/bavli/berakhot/30a?span=9&parallel=p-b-30a.9--y-4.5.4_5&cat=direct-talmud',
      '/bavli/berakhot/30a?span=9&parallel=p-b-30a.8_9--tosefta-berakhot-3.16&cat=tosefta',
      '/bavli/berakhot/30a?span=9&parallel=p-b-30a.9--shir-hashirim-rabbah-4.4.8&cat=midrash',
      '/bavli/berakhot/30a?span=17&parallel=p-b-30a.17--y-4.6.1&cat=shared-mishnah',
    ]);
  });

  it('carries every parallel exactly as it is built, inside its lines', () => {
    for (const p of HOME_PREVIEWS) {
      const entries = entriesOf(p);
      for (const v of p.views) {
        expect(v.entry, v.entry.id).toEqual(entries.find((e) => e.id === v.entry.id));
        const [first, last] = p.lines[v.line]!.span;
        expect(v.entry.sourceRef.startSegment, v.entry.id).toBeLessThanOrEqual(first);
        expect(v.entry.sourceRef.endSegment, v.entry.id).toBeGreaterThanOrEqual(last);
      }
    }
  });

  it('shows the source line of the built entry, in English and in Hebrew', () => {
    const lines = (lang: 'en' | 'he') => HOME_PREVIEWS.flatMap((p) => p.views.map((v) => entrySources(v.entry, lang).map((s) => s.shortLabel).join(' · ')));
    expect(lines('en')).toEqual([
      'Sefaria link index · Tosefta Kifshutah 2:22 · Yefeh Einayim · Mareh HaPanim 3:3',
      'Sefaria link index (Mesorat HaShas link) · Yefeh Einayim · Mareh HaPanim 9:1',
      'Yefeh Einayim',
      'Yefeh Einayim · Mareh HaPanim 4:5',
      'Sefaria link index (Mesorat HaShas link) · Tosefta Kifshutah 3:16',
      'Sefaria link index (Mesorat HaShas link)',
      'Shared Mishnah mapping',
    ]);
    for (const s of lines('he')) expect(s).toMatch(/^[^A-Za-z]+$/);
  });

  it('counts every parallel on each amud, and links each other category to a real one', () => {
    for (const p of HOME_PREVIEWS) {
      const entries = entriesOf(p);
      const counts: Record<string, number> = {};
      for (const e of entries) counts[e.category] = (counts[e.category] ?? 0) + 1;
      expect(Object.fromEntries(p.rail.map((r) => [r.category, r.count])), p.id).toEqual(counts);
      for (const r of p.rail) {
        expect(r.glyph).toBe(glyphFor(r.category, entries.filter((e) => e.category === r.category)));
        expect(Boolean(r.view) !== Boolean(r.open), `${p.id} ${r.category}`).toBe(true);
        if (r.view) expect(p.views.find((v) => v.id === r.view)!.entry.category).toBe(r.category);
        if (r.open) {
          const e = entries.find((x) => x.id === r.open!.parallelId)!;
          expect([e.category, e.sourceRef.startSegment, e.sourceRef.endSegment]).toEqual([r.category, ...r.open.span]);
        }
      }
    }
  });

  it('quotes every Hebrew and English excerpt word for word from the editions the reader shows', () => {
    const check = (id: string, part: { he: string; en: string }, src: Source) => {
      for (const k of ['he', 'en'] as const) {
        expect(fragments(part[k]).length, id).toBeGreaterThan(0);
        for (const f of fragments(part[k])) expect(src[k], `${id} ${k}: ${f}`).toContain(f);
      }
    };
    for (const p of HOME_PREVIEWS) {
      const src = SOURCES[p.id]!;
      expect(Object.keys(p.lines)).toEqual(Object.keys(src.lines));
      expect(p.views.map((v) => v.id)).toEqual(Object.keys(src.views));
      for (const [k, l] of Object.entries(p.lines)) {
        check(`${p.id} ${k}`, l, src.lines[k]!);
        expect(src.lines[k]!.editions).toEqual([DAVIDSON_HE, DAVIDSON_EN]);
      }
      for (const v of p.views) {
        check(`${p.id} ${v.id}`, v, src.views[v.id]!);
        if (v.entry.targetRef.corpus === 'yerushalmi') expect(src.views[v.id]!.editions).toEqual([GUGGENHEIMER_HE, GUGGENHEIMER_EN]);
      }
    }
    // The licences recorded with the saved English
    for (const s of Object.values(english.segments)) expect(s.license).toBe(s.versionTitle === DAVIDSON_EN ? 'CC-BY-NC' : 'CC-BY');
  });

  it('is highlighted exactly where the reader highlights the full pair behind the link', () => {
    const low: string[] = [];
    for (const p of HOME_PREVIEWS) {
      for (const v of p.views) {
        // What the reader compares on opening the link: the whole lines of `span` with the whole target passage
        const full = diffHebrewLines([SOURCES[p.id]!.lines[v.line]!.he], [SOURCES[p.id]!.views[v.id]!.he]);
        expect(v.lowOverlap, `${p.id} ${v.id}: overlap ${full.overlap}`).toBe(full.lowOverlap);
        if (v.lowOverlap) low.push(`${p.id} ${v.id}`);
        // A highlighted card needs real marks: its excerpts must clear the same threshold
        else expect(diffHebrewLines([p.lines[v.line]!.he], [v.he]).lowOverlap, `${p.id} ${v.id} excerpt`).toBe(false);
      }
    }
    expect(low).toEqual(['berakhot-33b yerushalmi', 'shabbat-149b yerushalmi']);
  });

  it('keeps every Hebrew-interface string Latin-free, and names passages by topic or citation only', () => {
    for (const p of HOME_PREVIEWS) {
      const he = [p.topic.he, talmudRefLabel('bavli', p.sectionId, null, 'he', p.tractate), ...p.views.flatMap((v) => [v.pill?.he ?? '', citationLabel(v.entry, 'he')])];
      for (const s of he) expect(s).not.toMatch(/[A-Za-z]/);
      for (const s of [p.topic.en, p.topic.he]) expect(s.split(' ').length, s).toBeLessThanOrEqual(4);
    }
  });
});
