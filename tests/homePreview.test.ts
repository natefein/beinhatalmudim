// The Home preview (D-044, D-045, D-082) shows nothing the reader cannot back up: its parallel is the built entry, its counts
// and links come from the built files, and every excerpt is word for word in the edition it is taken from.

import { describe, expect, it } from 'vitest';

import { glyphFor } from '../src/app/categories';
import { HOME_PREVIEWS, type PreviewPassage, previewReaderPath } from '../src/app/homePreview';
import { citationLabel, entrySources, talmudRefLabel } from '../src/app/i18n';
import { diffHebrewLines } from '../src/core/hebrewDiff';
import type { ParallelEntry } from '../src/core/types';
import { builtFiles } from './helpers/inMemoryData';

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
  return { he: text('he'), en: text('en'), editions: [file.editions.he.versionTitle, file.editions.en.versionTitle] };
};

const SOURCES: Record<string, { lines: Record<string, Source>; views: Record<string, Source> }> = {
  'berakhot-21b': {
    lines: { main: fromBuilt('bavli/21b.json', [2]) },
    views: { yerushalmi: fromBuilt('yerushalmi/3-2.json', [4]) },
  },
};

describe('Home preview data (D-045, D-082)', () => {
  it('holds Berakhot 21b:2 beside Yerushalmi Berakhot 3:2:4 with its real reader link', () => {
    expect(HOME_PREVIEWS.map((p) => [talmudRefLabel('bavli', p.sectionId, null, 'en', p.tractate), p.topic.en, p.topic.he])).toEqual([
      ['Berakhot 21b', 'Entering a synagogue', 'הנכנס לבית הכנסת'],
    ]);
    expect(HOME_PREVIEWS.flatMap((p) => p.views.map((v) => previewReaderPath(p, p.lines[v.line]!.span, v.entry.id, v.entry.category)))).toEqual([
      '/bavli/berakhot/21b?span=2&parallel=p-b-21b.2--y-3.2.4&cat=direct-talmud',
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
      'Sefaria link index (related passage) · Yefeh Einayim · Mareh HaPanim 3:2',
    ]);
    for (const s of lines('he')) expect(s).toMatch(/^[^A-Za-z]+$/);
  });

  it('counts every parallel on the amud, and links each other category to a real one', () => {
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
  });

  it('is highlighted exactly where the reader highlights the full pair behind the link', () => {
    for (const p of HOME_PREVIEWS) {
      for (const v of p.views) {
        const full = diffHebrewLines([SOURCES[p.id]!.lines[v.line]!.he], [SOURCES[p.id]!.views[v.id]!.he]);
        expect(v.lowOverlap, `${p.id} ${v.id}: overlap ${full.overlap}`).toBe(full.lowOverlap);
        expect(v.lowOverlap).toBe(false);
        expect(diffHebrewLines([p.lines[v.line]!.he], [v.he]).lowOverlap, `${p.id} ${v.id} excerpt`).toBe(false);
      }
    }
  });

  it('keeps every Hebrew-interface string Latin-free, and names the passage by topic or citation only', () => {
    for (const p of HOME_PREVIEWS) {
      const he = [p.topic.he, talmudRefLabel('bavli', p.sectionId, null, 'he', p.tractate), ...p.views.flatMap((v) => [v.pill?.he ?? '', citationLabel(v.entry, 'he')])];
      for (const s of he) expect(s).not.toMatch(/[A-Za-z]/);
      for (const s of [p.topic.en, p.topic.he]) expect(s.split(' ').length, s).toBeLessThanOrEqual(4);
    }
  });
});
