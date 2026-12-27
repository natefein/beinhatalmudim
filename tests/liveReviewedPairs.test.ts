// Guggenheimer inside Shabbat (D-087) and inside Pesachim (D-093): the reviewed lists of a live tractate are applied
// exactly, no Yefeh Einayim citation is lost when a whole-amud link is narrowed, and only references are published.

import { resolve } from 'node:path';

import { beforeAll, describe, expect, it } from 'vitest';

import { type BuildResult, buildData } from '../scripts/build-berakhot-data';
import { LIVE_REJECT_CODES, readLiveReviewedPairs } from '../scripts/lib/liveReviewedPairs';
import { readLiveYefehEinayimBatches } from '../scripts/lib/liveYefehEinayim';
import { DROP_CODES } from '../scripts/lib/reviewedPairs';
import type { ParallelEntry } from '../src/core/types';

const RAW = resolve(__dirname, '..', 'raw');
const FILES = readLiveReviewedPairs(RAW);
const TRACTATES = [
  { id: 'shabbat', book: 'Shabbat', counts: { reanchored: 302, dropped: 60, added: 17, attested: 22, rejected: 25 } },
  { id: 'pesachim', book: 'Pesachim', counts: { reanchored: 97, dropped: 28, added: 10, attested: 13, rejected: 24 } },
].map((t) => ({ ...t, ...FILES.find((f) => f.pairs.tractate === t.id)! }));
let result: BuildResult;
let byId: Map<string, ParallelEntry>;
/** "Bavli ref|Yerushalmi ref" of every direct link inside one of these tractates, with its entries (one for each direction). */
let links: Map<string, ParallelEntry[]>;

beforeAll(() => {
  result = buildData({ rawDir: RAW });
  byId = new Map([...result.entries, ...result.liveEntries].map((e) => [e.id, e]));
  links = new Map();
  for (const e of result.liveEntries) {
    const [b, y] = e.sourceRef.corpus === 'bavli' ? [e.sourceRef, e.targetRef] : [e.targetRef, e.sourceRef];
    if (e.category !== 'direct-talmud' || y.book !== `Jerusalem Talmud ${b.book}`) continue;
    const key = `${b.canonicalRef}|${y.canonicalRef}`;
    links.set(key, [...(links.get(key) ?? []), e]);
  }
});

const both = (bavli: string, yerushalmi: string) => {
  const found = links.get(`${bavli}|${yerushalmi}`) ?? [];
  expect(found.map((e) => e.sourceRef.corpus).sort(), `${bavli} <> ${yerushalmi}`).toEqual(['bavli', 'yerushalmi']);
  expect(found[0]!.reverseId).toBe(found[1]!.id);
  expect(found[1]!.reverseId).toBe(found[0]!.id);
  return found;
};
const marks = (e: ParallelEntry) => (e.alsoAttestedBy ?? []).map((a) => a.source);

it('has one reviewed file for each tractate', () => {
  expect(FILES.map((f) => f.file.replace(/^.*[\\/]/, '')).sort()).toEqual(['pesachim-pairs.json', 'shabbat-pairs.json']);
});

describe.each(TRACTATES)('Guggenheimer inside $book (D-087, D-093)', ({ book, counts, pairs }) => {
  const inside = () => [...links.values()].flat().filter((e) => e.sourceRef.book === book || e.targetRef.book === book);

  it('has a code and a reason for every dropped link and every reference that made no pair', () => {
    expect(Object.fromEntries((['reanchored', 'dropped', 'added', 'attested', 'rejected'] as const).map((k) => [k, pairs[k].length]))).toEqual(counts);
    for (const d of pairs.dropped) expect(DROP_CODES).toContain(d.code);
    for (const r of pairs.rejected) expect(LIVE_REJECT_CODES).toContain(r.code);
    for (const r of [...pairs.dropped, ...pairs.rejected]) expect(r.reason.length, r.yerushalmi).toBeGreaterThan(20);
  });

  it('moves each narrowed link to its lines in both directions, and never credits him on a link that Sefaria has', () => {
    for (const r of pairs.reanchored) {
      expect(links.has(`${r.from}|${r.yerushalmi}`), `${r.from} <> ${r.yerushalmi}`).toBe(false);
      for (const e of both(r.to, r.yerushalmi)) {
        expect(e.provenance ?? 'sefaria', e.id).toBe('sefaria');
        expect(marks(e), e.id).not.toContain('guggenheimer');
      }
    }
  });

  it('removes every dropped link', () => {
    for (const d of pairs.dropped) expect(links.has(`${d.bavli}|${d.yerushalmi}`), `${d.bavli} <> ${d.yerushalmi}`).toBe(false);
  });

  it('builds his own pairs in both directions, credited to his note, with no prose', () => {
    for (const a of pairs.added) {
      for (const e of both(a.bavli, a.yerushalmi)) {
        expect([e.provenance, e.provenanceRef, e.note, e.sourceAnchor], e.id).toEqual(['guggenheimer', `Guggenheimer on ${a.yerushalmi}`, null, null]);
        expect(e.provenanceUrl).toMatch(new RegExp(`^https://www\\.sefaria\\.org/Jerusalem_Talmud_${book}\\.\\d+\\.\\d+\\.\\d+$`));
      }
    }
  });

  it('adds him as second witness only to pairs that Sefaria does not have', () => {
    for (const a of pairs.attested) for (const e of both(a.bavli, a.yerushalmi)) expect(marks(e), e.id).toContain('guggenheimer');
    const credited = inside().filter((e) => marks(e).includes('guggenheimer'));
    expect(credited).toHaveLength(2 * pairs.attested.length);
    for (const e of credited) expect(['yefeh-einayim', 'tosefta-kifshutah', 'mareh-hapanim']).toContain(e.provenance);
  });
});

describe('Yefeh Einayim behind the narrowed links of Shabbat (D-087)', () => {
  const { pairs } = TRACTATES[0]!;

  it('keeps every Yefeh Einayim citation: each narrowed link still holds the line that he cites', () => {
    const narrowed = new Set(pairs.reanchored.map((r) => `${r.to}|${r.yerushalmi}`));
    const corroborations = readLiveYefehEinayimBatches(RAW).flatMap(({ batch }) => (batch.tractate === 'shabbat' ? batch.corroborations : []));
    expect(corroborations).toHaveLength(407);
    let checked = 0;
    for (const c of corroborations) {
      const e = byId.get(c.existingId)!;
      expect(marks(e), c.existingId).toContain('yefeh-einayim');
      const [b, y] = e.sourceRef.corpus === 'bavli' ? [e.sourceRef, e.targetRef] : [e.targetRef, e.sourceRef];
      if (!narrowed.has(`${b.canonicalRef}|${y.canonicalRef}`)) continue;
      const [, amud, line] = c.anchorLine.match(/^Shabbat (\d+[ab]):(\d+)/)!;
      expect(b.sectionId, c.existingId).toBe(amud);
      expect(Number(line) >= b.startSegment! && Number(line) <= b.endSegment!, `${c.anchorLine} in ${b.canonicalRef}`).toBe(true);
      checked++;
    }
    expect(checked).toBe(130);
    const coverage = JSON.parse(JSON.stringify(result.files.get('coverage.json'))) as { tractates: { id: string; sources: { yefehEinayim: { count: number } } }[] };
    expect(coverage.tractates.find((t) => t.id === 'shabbat')!.sources.yefehEinayim.count).toBe(646);
  });
});

describe('Pesachim after his notes (D-093)', () => {
  const at = (yerushalmi: string) => [...links].filter(([k]) => k.endsWith(`|Jerusalem Talmud Pesachim ${yerushalmi}`)).map(([k]) => k.split('|')[0]);

  it('leaves no link inside Pesachim on a whole page', () => {
    const last = new Map<string, number>();
    for (const e of result.liveEntries) {
      if (e.sourceRef.book === 'Pesachim') last.set(e.sourceRef.sectionId, Math.max(last.get(e.sourceRef.sectionId) ?? 0, e.sourceRef.endSegment ?? 0));
    }
    for (const r of TRACTATES[1]!.pairs.reanchored) {
      const [, amud, end] = r.from.match(/^Pesachim (\d+[ab]):1-(\d+)$/) ?? [];
      if (amud) last.set(amud, Math.max(last.get(amud) ?? 0, Number(end)));
    }
    const pages = [...links.keys()].filter((k) => {
      const [, amud, end] = k.match(/^Pesachim (\d+[ab]):1-(\d+)\|/) ?? [];
      return amud !== undefined && Number(end) >= last.get(amud)!;
    });
    expect(pages).toEqual([]);
  });

  it('corrects the Sefaria links that were off by some lines, and keeps one link to 59a', () => {
    expect(at('9:2:2')).toContain('Pesachim 93b:14');
    expect(at('9:2:2')).not.toContain('Pesachim 93b:3');
    expect(at('7:8:2')).toEqual(expect.arrayContaining(['Pesachim 81b:22', 'Pesachim 82a:5-7']));
    expect(at('7:8:2')).toHaveLength(2);
    expect(at('5:1:6')).not.toContain('Pesachim 59a:1');
    expect(at('5:1:6-7')).toEqual(['Pesachim 59a:1']);
    for (const e of both('Pesachim 93b:14', 'Jerusalem Talmud Pesachim 9:2:2')) expect([e.provenance ?? 'sefaria', marks(e)], e.id).toEqual(['sefaria', ['tosefta-kifshutah']]);
  });
});
