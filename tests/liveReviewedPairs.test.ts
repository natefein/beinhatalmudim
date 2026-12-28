// Guggenheimer inside Shabbat (D-087), Pesachim (D-093), Eruvin (D-095), Yoma (D-098) and Sukkah (D-099): the reviewed lists of a live tractate are applied
// exactly, no Yefeh Einayim citation is lost when a whole-amud link is narrowed, and only references are published.

import { resolve } from 'node:path';

import { beforeAll, describe, expect, it } from 'vitest';

import { type BuildResult, buildData } from '../scripts/build-berakhot-data';
import { LIVE_REJECT_CODES, readLiveReviewedPairs } from '../scripts/lib/liveReviewedPairs';
import { readLiveYefehEinayimBatches } from '../scripts/lib/liveYefehEinayim';
import { DROP_CODES } from '../scripts/lib/reviewedPairs';
import { readTextComparisonPairs } from '../scripts/lib/textComparisonPairs';
import { entrySources } from '../src/app/i18n';
import type { ParallelEntry } from '../src/core/types';

const RAW = resolve(__dirname, '..', 'raw');
const FILES = readLiveReviewedPairs(RAW);
const TRACTATES = [
  { id: 'shabbat', book: 'Shabbat', counts: { reanchored: 302, dropped: 60, added: 17, attested: 22, rejected: 25 } },
  { id: 'pesachim', book: 'Pesachim', counts: { reanchored: 97, dropped: 28, added: 10, attested: 13, rejected: 24 } },
  { id: 'eruvin', book: 'Eruvin', counts: { reanchored: 213, dropped: 24, added: 16, attested: 0, rejected: 39 } },
  { id: 'yoma', book: 'Yoma', counts: { reanchored: 137, dropped: 14, added: 11, attested: 0, rejected: 5 } },
  { id: 'sukkah', book: 'Sukkah', counts: { reanchored: 90, dropped: 12, added: 12, attested: 0, rejected: 4 } },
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
  expect(FILES.map((f) => f.file.replace(/^.*[\\/]/, '')).sort()).toEqual(['eruvin-pairs.json', 'pesachim-pairs.json', 'shabbat-pairs.json', 'sukkah-pairs.json', 'yoma-pairs.json']);
});

describe.each(TRACTATES)('Guggenheimer inside $book (D-087, D-093, D-095, D-098, D-099)', ({ book, counts, pairs }) => {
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

describe('Eruvin after his notes (D-095)', () => {
  const at = (yerushalmi: string) => [...links].filter(([k]) => k.endsWith(`|Jerusalem Talmud Eruvin ${yerushalmi}`)).map(([k]) => k.split('|')[0]);
  const { pairs } = TRACTATES[2]!;

  it('leaves no link inside Eruvin on a whole page', () => {
    const last = new Map<string, number>();
    for (const r of [...pairs.reanchored.map((r) => r.from), ...pairs.dropped.map((d) => d.bavli)]) {
      const [, amud, end] = r.match(/^Eruvin (\d+[ab]):1-(\d+)$/) ?? [];
      if (amud) last.set(amud, Number(end));
    }
    const pages = [...links.keys()].filter((k) => {
      const [, amud, end] = k.match(/^Eruvin (\d+[ab]):1-(\d+)\|/) ?? [];
      return amud !== undefined && Number(end) >= 8 && Number(end) >= (last.get(amud) ?? 0);
    });
    expect(pages).toEqual([]);
  });

  it('corrects the Sefaria links that named the wrong lines', () => {
    expect(at('2:1:3')).toEqual(expect.arrayContaining(['Eruvin 20b:22', 'Eruvin 104b:5']));
    expect(at('4:7:2')).toEqual(expect.arrayContaining(['Eruvin 50b:9', 'Eruvin 51a:4']));
    expect(at('4:7:2')).toHaveLength(2);
    expect(at('5:1:10')).toEqual(['Eruvin 55a:10-12']);
    expect(at('10:14:6')).toEqual([]);
  });

  it('adds the page that he means where the note prints another one', () => {
    expect(pairs.added.filter((a) => a.citedAs).map((a) => `${a.yerushalmi.split(' ').at(-1)} ${a.bavli} <- ${a.citedAs}`)).toEqual([
      '1:5:4 Eruvin 14b:5-9 <- Eruvin 14a',
      '4:8:2 Eruvin 51b:6-7 <- Eruvin 52a',
      '8:8:3 Eruvin 87b:17 <- Eruvin 97b',
      '10:12:2 Eruvin 103a:3 <- Eruvin 102b',
    ]);
  });

  it('moves 6:10:3 to the next amud, and leaves out the pages that are not of Eruvin', () => {
    expect(at('6:10:3')).toEqual(expect.arrayContaining(['Eruvin 59b:9', 'Eruvin 75b:11']));
    expect(at('6:10:3')).toHaveLength(2);
    expect(pairs.dropped.filter((d) => d.code === 'wrong-page').map((d) => `${d.yerushalmi.split(' ').at(-1)} ${d.bavli.split(':')[0]}`)).toEqual(['3:4:5 Eruvin 53b', '3:5:4 Eruvin 37b', '7:10:2 Eruvin 28b', '8:8:3 Eruvin 97b']);
  });

  // 1:3:3 <> 14a:7-8 was the fifth, until Mareh HaPanim 1:3:3:1 was read (D-097).
  it('does not build the four parallels that no source names', () => {
    for (const [y, page] of [['3:4:5', '55b'], ['3:9:2', '39b'], ['4:8:2', '51a'], ['9:1:3', '89a']] as const) {
      expect(at(y).filter((b) => b!.startsWith(`Eruvin ${page}:`)), `${y} <> ${page}`).toEqual([]);
    }
  });

  it('keeps every mark of Tosefta Kifshutah on the links that he narrowed', () => {
    const tk = pairs.reanchored.filter((r) => both(r.to, r.yerushalmi).every((e) => marks(e).includes('tosefta-kifshutah')));
    // The other links that he marks came with the reading of his comments on Eruvin (D-097).
    expect(tk.map((r) => r.yerushalmi.split(' ').at(-1))).toEqual(expect.arrayContaining(['1:2:2', '1:3:6', '2:1:5', '3:1:2', '5:7:5', '5:8:3', '6:4:4', '9:1:3', '9:1:5']));
  });
});

describe('Yoma after his notes (D-098)', () => {
  const at = (yerushalmi: string) => [...links].filter(([k]) => k.endsWith(`|Jerusalem Talmud Yoma ${yerushalmi}`)).map(([k]) => k.split('|')[0]!);
  const { pairs } = TRACTATES[3]!;
  const page = (r: string) => r.split(':')[0]!;

  it('leaves no link inside Yoma on a whole page', () => {
    const wholes = new Set([...pairs.reanchored.map((r) => r.from), ...pairs.dropped.map((d) => d.bavli)].filter((r) => / \d+[ab]:1-\d+$/.test(r)));
    expect(wholes.size).toBeGreaterThan(70);
    expect([...links.keys()].filter((k) => wholes.has(k.split('|')[0]!) && k.includes('|Jerusalem Talmud Yoma '))).toEqual([]);
  });

  it('moves a link to the page that has the matter', () => {
    expect(pairs.reanchored.filter((r) => page(r.from) !== page(r.to)).map((r) => `${r.yerushalmi.split(' ').at(-1)} ${page(r.from)} -> ${r.to}`)).toEqual([
      '1:1:4 Yoma 2a -> Yoma 8b:1',
      '1:1:5 Yoma 4a -> Yoma 4b:13',
      '2:2:4 Yoma 26a -> Yoma 14b:3-5',
      '3:6:2 Yoma 71a -> Yoma 32a:9',
      '3:6:8 Yoma 71a -> Yoma 32a:7-9',
      '5:4:6 Yoma 59b -> Yoma 58b:4-5',
      '5:4:7 Yoma 37a -> Yoma 57a:7-10',
      '8:7:4 Yoma 86b -> Yoma 86a:6-8',
    ]);
    expect(pairs.added.filter((a) => a.citedAs).map((a) => `${a.yerushalmi.split(' ').at(-1)} ${a.bavli} <- ${a.citedAs}`)).toEqual(['7:2:4 Yoma 71a:1 <- Yoma 70b', '7:3:8 Yoma 73b:1-2 <- Yoma 73a']);
  });

  it('corrects the Sefaria links that named the wrong lines', () => {
    expect(at('2:1:3')).toContain('Yoma 23b:4-6');
    expect(at('4:1:6')).toEqual([]);
    expect(at('4:6:6')).toEqual([]);
    expect(at('6:3:5')).toEqual(['Yoma 39a:15-17']);
    expect(at('6:4:1')).toEqual(['Yoma 66b:20']);
  });

  it('does not build the six parallels that no source names', () => {
    for (const [y, p] of [['1:1:26', '5a'], ['1:5:8', '53a'], ['4:1:7', '40b'], ['5:1:7', '48a'], ['7:1:5', '69b'], ['8:3:2', '76a']] as const) {
      expect(at(y).filter((b) => b.startsWith(`Yoma ${p}:`)), `${y} <> ${p}`).toEqual([]);
    }
  });
});

describe('Sukkah after his notes (D-099)', () => {
  const at = (yerushalmi: string) => [...links].filter(([k]) => k.endsWith(`|Jerusalem Talmud Sukkah ${yerushalmi}`)).map(([k]) => k.split('|')[0]!);
  const { pairs } = TRACTATES[4]!;
  const page = (r: string) => r.split(':')[0]!;

  it('leaves no link inside Sukkah on a whole page', () => {
    const wholes = new Set([...pairs.reanchored.map((r) => r.from), ...pairs.dropped.map((d) => d.bavli)].filter((r) => / \d+[ab]:1-\d+$/.test(r)));
    expect(wholes.size).toBeGreaterThan(55);
    expect([...links.keys()].filter((k) => wholes.has(k.split('|')[0]!) && k.includes('|Jerusalem Talmud Sukkah '))).toEqual([]);
  });

  it('moves a link to the page that has the matter', () => {
    expect(pairs.reanchored.filter((r) => page(r.from) !== page(r.to)).map((r) => `${r.yerushalmi.split(' ').at(-1)} ${page(r.from)} -> ${r.to}`)).toEqual([
      '1:9:3 Sukkah 17a -> Sukkah 16a:6-8',
      '3:1:4 Sukkah 30a -> Sukkah 30b:3-4',
      '3:3:2 Sukkah 34b -> Sukkah 34a:1',
      '5:7:2-3 Sukkah 47b -> Sukkah 48a:1',
    ]);
    expect(pairs.added.filter((a) => a.citedAs && page(a.bavli) !== a.citedAs).map((a) => `${a.yerushalmi.split(' ').at(-1)} ${a.bavli} <- ${a.citedAs}`)).toEqual(['1:1:8 Sukkah 3a:8-9 <- Sukkah 3b', '2:5:3 Sukkah 25b:7 <- Sukkah 26a']);
  });

  it('corrects the Sefaria links that named the wrong lines', () => {
    for (const [y, b] of [['1:1:18', '22b:6-7'], ['1:5:3', '12b:2-5'], ['1:9:3', '12a:9-13'], ['1:11:2', '19a:15-16'], ['3:5:2', '35a:1-5'], ['3:7:2', '36a:8-9'], ['4:6:5', '49a:2-4'], ['5:6:7', '54b:11-13'], ['5:8:3', '56a:10-11']] as const) {
      expect(at(y), y).toContain(`Sukkah ${b}`);
    }
    expect(at('2:10:3')).not.toContain('Sukkah 29b:3');
    expect(at('4:6:4')).toEqual(['Sukkah 49b:4']);
  });

  it('keeps the guarded link on the hall of Alexandria, and gives the rest of the page links of its own', () => {
    expect(at('5:1:4').sort()).toEqual(['Sukkah 51b:6', 'Sukkah 51b:7', 'Sukkah 51b:8']);
  });
});

describe('parallels that no source names (D-099)', () => {
  const files = readTextComparisonPairs(RAW);
  const PAIRS = [
    ['1:12:3', '13b:3'],
    ['4:5:4', '48a:6'],
    ['5:1:5', '51b:8'],
  ] as const;

  it('holds only the pairs that were approved by name, with references and no prose', () => {
    expect(files.map((f) => f.file)).toEqual(['text-comparison/sukkah-pairs.json']);
    expect(files[0]!.pairs.added).toEqual(PAIRS.map(([y, b]) => ({ bavli: `Sukkah ${b}`, yerushalmi: `Jerusalem Talmud Sukkah ${y}`, decision: 'D-099' })));
  });

  it('builds each one both ways under a provenance of its own, and credits no source with it', () => {
    for (const [y, b] of PAIRS) {
      const found = links.get(`Sukkah ${b}|Jerusalem Talmud Sukkah ${y}`)!;
      expect(found, y).toHaveLength(2);
      expect(found[0]!.reverseId).toBe(found[1]!.id);
      expect(found[1]!.reverseId).toBe(found[0]!.id);
      for (const e of found) expect([e.provenance, e.provenanceRef, e.provenanceUrl, e.alsoAttestedBy, e.note, e.linkTypes], e.id).toEqual(['text-comparison', undefined, undefined, undefined, null, []]);
    }
    expect([...links.values()].flat().filter((e) => e.provenance === 'text-comparison')).toHaveLength(2 * PAIRS.length);
  });

  it('names it in both languages, with no link to a comment', () => {
    const e = links.get('Sukkah 51b:8|Jerusalem Talmud Sukkah 5:1:5')![0]!;
    expect(entrySources(e, 'en').map((s) => [s.shortLabel, s.viaLabel, s.url])).toEqual([['Text comparison', 'via text comparison', undefined]]);
    expect(entrySources(e, 'he').map((s) => [s.shortLabel, s.viaLabel, s.url])).toEqual([['השוואת הטקסטים', 'עפ״י השוואת הטקסטים', undefined]]);
  });
});
