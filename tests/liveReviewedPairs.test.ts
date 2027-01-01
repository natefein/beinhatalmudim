// Guggenheimer inside Shabbat (D-087), Pesachim (D-093), Eruvin (D-095), Yoma (D-098), Sukkah (D-099), Beitzah (D-100), Rosh Hashanah (D-101), Taanit (D-102), Megillah (D-105), Moed Katan (D-106), Chagigah (D-107), Yevamot (D-110) and Ketubot (D-111): the reviewed lists of a live tractate are applied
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
  { id: 'beitzah', book: 'Beitzah', counts: { reanchored: 86, dropped: 9, added: 6, attested: 0, rejected: 2 } },
  { id: 'rosh-hashanah', book: 'Rosh Hashanah', counts: { reanchored: 73, dropped: 7, added: 5, attested: 0, rejected: 6 } },
  { id: 'taanit', book: 'Taanit', counts: { reanchored: 86, dropped: 17, added: 4, attested: 0, rejected: 8 } },
  { id: 'megillah', book: 'Megillah', counts: { reanchored: 88, dropped: 17, added: 6, attested: 0, rejected: 4 } },
  { id: 'moed-katan', book: 'Moed Katan', counts: { reanchored: 98, dropped: 16, added: 4, attested: 0, rejected: 8 } },
  { id: 'chagigah', book: 'Chagigah', counts: { reanchored: 59, dropped: 7, added: 1, attested: 0, rejected: 2 } },
  { id: 'yevamot', book: 'Yevamot', counts: { reanchored: 263, dropped: 33, added: 38, attested: 0, rejected: 23 } },
  { id: 'ketubot', book: 'Ketubot', counts: { reanchored: 198, dropped: 36, added: 47, attested: 0, rejected: 37 } },
  { id: 'nedarim', book: 'Nedarim', counts: { reanchored: 101, dropped: 34, added: 23, attested: 0, rejected: 21 } },
  { id: 'nazir', book: 'Nazir', counts: { reanchored: 76, dropped: 22, added: 15, attested: 3, rejected: 20 } },
  { id: 'sotah', book: 'Sotah', counts: { reanchored: 133, dropped: 14, added: 22, attested: 1, rejected: 19 } },
  { id: 'gittin', book: 'Gittin', counts: { reanchored: 138, dropped: 32, added: 34, attested: 1, rejected: 28 } },
  { id: 'kiddushin', book: 'Kiddushin', counts: { reanchored: 111, dropped: 10, added: 8, attested: 0, rejected: 10 } },
  { id: 'bava-kamma', book: 'Bava Kamma', counts: { reanchored: 121, dropped: 15, added: 21, attested: 0, rejected: 23 } },
  { id: 'bava-metzia', book: 'Bava Metzia', counts: { reanchored: 106, dropped: 19, added: 12, attested: 0, rejected: 23 } },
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
  expect(FILES.map((f) => f.file.replace(/^.*[\\/]/, '')).sort()).toEqual(['bava-kamma-pairs.json', 'bava-metzia-pairs.json', 'beitzah-pairs.json', 'chagigah-pairs.json', 'eruvin-pairs.json', 'gittin-pairs.json', 'ketubot-pairs.json', 'kiddushin-pairs.json', 'megillah-pairs.json', 'moed-katan-pairs.json', 'nazir-pairs.json', 'nedarim-pairs.json', 'pesachim-pairs.json', 'rosh-hashanah-pairs.json', 'shabbat-pairs.json', 'sotah-pairs.json', 'sukkah-pairs.json', 'taanit-pairs.json', 'yevamot-pairs.json', 'yoma-pairs.json']);
});

describe.each(TRACTATES)('Guggenheimer inside $book (D-087, D-093, D-095, D-098 – D-102, D-105 – D-107)', ({ book, counts, pairs }) => {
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
      for (const e of both(r.to, r.toYerushalmi ?? r.yerushalmi)) {
        // The whole page 106b had come from Tosefta Kifshutah 12:15:2 alone, so that link keeps his name (D-110).
        expect(e.provenance ?? 'sefaria', e.id).toBe(/yevamot-106b\.2--|--yevamot-106b\.2$/.test(e.id) ? 'tosefta-kifshutah' : 'sefaria');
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
        expect(e.provenanceUrl).toMatch(new RegExp(`^https://www\\.sefaria\\.org/Jerusalem_Talmud_${book.replace(' ', '_')}\\.\\d+\\.\\d+\\.\\d+$`));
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

  // 1:3:3 <> 14a:7-8 was the fifth of D-095, until Mareh HaPanim 1:3:3:1 was read (D-097).
  it('has the four parallels that no source names only on the approved lines (D-107)', () => {
    for (const [y, b] of [['3:4:5', '55b:15'], ['3:9:2', '39b:5-6'], ['4:8:2', '51a:17-18'], ['9:1:3', '89a:14-16']] as const) {
      expect(at(y).filter((x) => x!.startsWith(`Eruvin ${b.split(':')[0]}:`)), `${y} <> ${b}`).toEqual([`Eruvin ${b}`]);
    }
    expect(at('4:8:2')).toEqual(expect.arrayContaining(['Eruvin 51b:1-2', 'Eruvin 51b:6-7']));
    // Sefaria's link of 9:1:2 to the same lines stays.
    expect(at('9:1:2')).toEqual(['Eruvin 89a:14-16']);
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

  it('has the six parallels that no source names only on the approved lines (D-106)', () => {
    for (const [y, b] of [['1:1:26', '5a:9-10'], ['1:5:8', '53a:17-19'], ['4:1:7', '40b:10'], ['5:1:7', '48a:4'], ['7:1:5', '69b:17-21'], ['8:3:2', '76a:12-14']] as const) {
      expect(at(y).filter((x) => x.startsWith(`Yoma ${b.split(':')[0]}:`)), `${y} <> ${b}`).toEqual([`Yoma ${b}`]);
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

describe('Beitzah after his notes (D-100)', () => {
  const at = (yerushalmi: string) => [...links].filter(([k]) => k.endsWith(`|Jerusalem Talmud Beitzah ${yerushalmi}`)).map(([k]) => k.split('|')[0]!);
  const { pairs } = TRACTATES[5]!;
  const page = (r: string) => r.split(':')[0]!;

  it('leaves no link inside Beitzah on a whole page', () => {
    const wholes = new Set([...pairs.reanchored.map((r) => r.from), ...pairs.dropped.map((d) => d.bavli)].filter((r) => / \d+[ab]:1-\d+$/.test(r)));
    expect(wholes.size).toBeGreaterThan(40);
    expect([...links.keys()].filter((k) => wholes.has(k.split('|')[0]!) && k.includes('|Jerusalem Talmud Beitzah '))).toEqual([]);
  });

  it('moves a link to the page that has the matter', () => {
    expect(pairs.reanchored.filter((r) => page(r.from) !== page(r.to)).map((r) => `${r.yerushalmi.split(' ').at(-1)} ${page(r.from)} -> ${r.to}`)).toEqual(['2:2:2 Beitzah 18b -> Beitzah 18a:5', '4:6:2 Beitzah 33a -> Beitzah 33b:10']);
  });

  it('moves the Yerushalmi side of a link whose range starts in an earlier halakha', () => {
    expect(pairs.reanchored.filter((r) => r.toYerushalmi).map((r) => `${r.to}: ${r.yerushalmi.split(' ').at(-1)} -> ${r.toYerushalmi!.split(' ').at(-1)}`)).toEqual(['Beitzah 6b:1-2: 3:3:2 -> 3:4:2', 'Beitzah 27b:5: 3:3:2 -> 3:4:2', 'Beitzah 28a:6: 3:6:4 -> 3:6:3']);
    for (const b of ['6b:1-2', '27b:5']) {
      expect(at('3:4:2')).toContain(`Beitzah ${b}`);
      const found = links.get(`Beitzah ${b}|Jerusalem Talmud Beitzah 3:4:2`)!;
      expect(found, b).toHaveLength(2);
      expect(found[0]!.reverseId).toBe(found[1]!.id);
      for (const e of found) expect(e.sefariaUrl).toMatch(e.targetRef.corpus === 'yerushalmi' ? /Jerusalem_Talmud_Beitzah\.3\.4\.2$/ : /\/Beitzah\./);
    }
    expect(at('3:3:2')).toEqual([]);
  });

  it('corrects the links that named the wrong lines', () => {
    for (const [y, b] of [['1:1:2', '7a:7'], ['1:3:3', '8a:6-8'], ['1:4:2', '9b:2-3'], ['1:6:3', '11a:16'], ['2:1:6', '17b:11-12'], ['2:4:5', '20b:1-2'], ['3:7:2', '28a:14-18'], ['4:2:2', '30b:8-10'], ['5:3:2', '37b:1-2']] as const) {
      expect(at(y), y).toContain(`Beitzah ${b}`);
    }
    for (const y of ['1:3:2', '5:1:1-8']) expect(at(y), y).not.toContain('Beitzah 6b:9');
    expect(at('5:3:2')).toEqual(['Beitzah 37b:1-2']);
  });
});

describe('Rosh Hashanah after his notes (D-101)', () => {
  const at = (yerushalmi: string) => [...links].filter(([k]) => k.endsWith(`|Jerusalem Talmud Rosh Hashanah ${yerushalmi}`)).map(([k]) => k.split('|')[0]!);
  const { pairs } = TRACTATES[6]!;
  const page = (r: string) => r.split(':')[0]!;

  it('leaves no link inside Rosh Hashanah on a whole page', () => {
    const wholes = new Set([...pairs.reanchored.map((r) => r.from), ...pairs.dropped.map((d) => d.bavli)].filter((r) => / \d+[ab]:1-\d+$/.test(r)));
    expect(wholes.size).toBeGreaterThan(35);
    expect([...links.keys()].filter((k) => wholes.has(k.split('|')[0]!) && k.includes('|Jerusalem Talmud Rosh Hashanah '))).toEqual([]);
  });

  it('moves a link to the page that has the matter', () => {
    expect(pairs.reanchored.filter((r) => page(r.from) !== page(r.to)).map((r) => `${r.yerushalmi.split(' ').at(-1)} ${page(r.from)} -> ${r.to}`)).toEqual(['1:3:2 Rosh Hashanah 16b -> Rosh Hashanah 16a:11-12']);
  });

  it('corrects the links that named the wrong lines', () => {
    for (const [y, b] of [['1:1:10', '6b:6-10'], ['1:1:12', '5b:4'], ['1:3:5', '8b:1-2'], ['2:4:4', '24a:5-6'], ['2:4:5', '24a:2-3'], ['3:1:3', '20a:14-20'], ['3:1:5', '32a:13-15'], ['4:5:2', '31b:3-5']] as const) {
      expect(at(y), y).toContain(`Rosh Hashanah ${b}`);
    }
    expect(at('3:1:3')).toEqual(['Rosh Hashanah 20a:14-20']);
  });

  it('gives him the matters that his notes put on a page with another link', () => {
    expect(pairs.added.map((a) => `${a.yerushalmi.split(' ').at(-1)} ${a.bavli}`)).toEqual(['1:1:3 Rosh Hashanah 10b:10', '1:1:10 Rosh Hashanah 6b:17-18', '1:1:13 Rosh Hashanah 6a:11', '1:2:6 Rosh Hashanah 14b:1-2', '3:5:3 Rosh Hashanah 34a:1']);
  });
});

describe('Taanit after his notes (D-102)', () => {
  const at = (yerushalmi: string) => [...links].filter(([k]) => k.endsWith(`|Jerusalem Talmud Taanit ${yerushalmi}`)).map(([k]) => k.split('|')[0]!);
  const { pairs } = TRACTATES[7]!;
  const page = (r: string) => r.split(':')[0]!;

  it('leaves no link inside Taanit on a whole page', () => {
    const wholes = new Set([...pairs.reanchored.map((r) => r.from), ...pairs.dropped.map((d) => d.bavli)].filter((r) => / \d+[ab]:1-\d+$/.test(r)));
    expect(wholes.size).toBeGreaterThan(35);
    expect([...links.keys()].filter((k) => wholes.has(k.split('|')[0]!) && k.includes('|Jerusalem Talmud Taanit '))).toEqual([]);
  });

  it('moves a link to the page that has the matter', () => {
    expect(pairs.reanchored.filter((r) => page(r.from) !== page(r.to)).map((r) => `${r.yerushalmi.split(' ').at(-1)} ${page(r.from)} -> ${r.to}`)).toEqual(['1:3:3 Taanit 6a -> Taanit 6b:8', '1:6:2 Taanit 13b -> Taanit 12b:13', '1:6:2 Taanit 14a -> Taanit 13a:8', '2:9:3 Taanit 16b -> Taanit 17a:4']);
  });

  it('corrects the links that named the wrong lines', () => {
    for (const [y, b] of [['1:1:11', '4b:17-18'], ['1:1:11', '10a:12'], ['1:2:3', '4b:3-6'], ['1:3:5', '25b:6-8'], ['1:3:6', '6b:7'], ['1:4:8', '12a:10-11'], ['1:7:3', '14b:7-8'], ['2:1:13', '16a:11-13'], ['2:12:2', '12a:6-9'], ['3:1:3', '19b:8-9'], ['3:2:3', '9b:3-4'], ['3:5:2', '21a:15-16'], ['3:6:3', '22a:17'], ['3:9:5', '23a:5'], ['3:10:3', '23a:11-13'], ['3:11:4', '20b:7-10'], ['4:2:8', '27a:12'], ['4:3:3', '27b:6-7'], ['4:6:4', '29a:8-10'], ['4:7:2', '30b:8-13']] as const) {
      expect(at(y), y).toContain(`Taanit ${b}`);
    }
  });

  it('gives the story of the two segments in 3:10 its lines on 23a', () => {
    expect(at('3:10:1-2')).toEqual(['Taanit 23a:9-10']);
    expect(at('3:9:9')).not.toContain('Taanit 23a:9-10');
  });

  it('has his own pairs only where Sefaria has none', () => {
    expect(pairs.added.map((a) => `${a.yerushalmi.split(' ').at(-1)} ${a.bavli}`)).toEqual(['1:4:2 Taanit 10b:2', '1:4:7 Taanit 23b:1-7', '2:12:2 Taanit 18a:9-11', '4:7:2 Taanit 31a:3']);
  });
});

describe('Megillah after his notes (D-105)', () => {
  const at = (yerushalmi: string) => [...links].filter(([k]) => k.endsWith(`|Jerusalem Talmud Megillah ${yerushalmi}`)).map(([k]) => k.split('|')[0]!);
  const { pairs } = TRACTATES[8]!;
  const page = (r: string) => r.split(':')[0]!;

  it('leaves no link inside Megillah on a whole page, and moves no link to another page', () => {
    const wholes = new Set([...pairs.reanchored.map((r) => r.from), ...pairs.dropped.map((d) => d.bavli)].filter((r) => / \d+[ab]:1-\d+$/.test(r)));
    expect(wholes.size).toBeGreaterThan(30);
    expect([...links.keys()].filter((k) => wholes.has(k.split('|')[0]!) && k.includes('|Jerusalem Talmud Megillah '))).toEqual([]);
    expect(pairs.reanchored.filter((r) => page(r.from) !== page(r.to))).toEqual([]);
  });

  it('corrects the links that named the wrong lines or too many segments', () => {
    for (const [y, b] of [['2:2:3', '18a:25-26'], ['1:1:8', '4a:1-3'], ['1:5:3', '7a:3-5'], ['1:1:10', '5b:9-10'], ['1:4:14', '7b:1'], ['2:1:2', '17a:12-13'], ['2:5:3', '20a:4-6'], ['2:5:3', '4a:5'], ['3:1:2', '26a:4-5'], ['3:7:2', '31b:6-9'], ['3:7:3', '16b:11-12'], ['4:2:2', '21b:9'], ['4:4:7', '23b:12-14'], ['4:5:5', '24a:7-9'], ['1:4:14', '7a:21'], ['3:3:3', '28b:1']] as const) {
      expect(at(y), y).toContain(`Megillah ${b}`);
    }
    for (const y of ['1:4:12-15', '1:9:12-17', '3:3:2-3']) expect(at(y), y).toEqual([]);
  });

  it('has his own pairs only where Sefaria has none', () => {
    expect(pairs.added.map((a) => `${a.yerushalmi.split(' ').at(-1)} ${a.bavli}`)).toEqual(['1:4:8 Megillah 5a:12', '1:5:2 Megillah 7a:1', '1:9:11 Megillah 19b:3', '1:12:9 Megillah 10a:3-5', '2:1:2 Megillah 18a:12-14', '2:4:4 Megillah 20a:8']);
  });
});

describe('Moed Katan after his notes (D-106)', () => {
  const at = (yerushalmi: string) => [...links].filter(([k]) => k.endsWith(`|Jerusalem Talmud Moed Katan ${yerushalmi}`)).map(([k]) => k.split('|')[0]!);
  const { pairs } = TRACTATES[9]!;
  const page = (r: string) => r.split(':')[0]!;

  it('leaves no link inside Moed Katan on a whole page, and moves no link to another page', () => {
    const wholes = new Set([...pairs.reanchored.map((r) => r.from), ...pairs.dropped.map((d) => d.bavli)].filter((r) => / \d+[ab]:1-\d+$/.test(r)));
    expect(wholes.size).toBeGreaterThan(30);
    expect([...links.keys()].filter((k) => wholes.has(k.split('|')[0]!) && k.includes('|Jerusalem Talmud Moed Katan '))).toEqual([]);
    expect(pairs.reanchored.filter((r) => page(r.from) !== page(r.to))).toEqual([]);
  });

  it('corrects the links that named the wrong lines or too many segments', () => {
    for (const [y, b] of [['1:1:4', '4a:18-19'], ['1:2:8', '5b:2-5'], ['3:1:15', '17b:13-16'], ['3:1:16', '17b:17-19'], ['3:4:4', '19a:2-3'], ['3:5:19', '24a:5-6'], ['3:5:23', '27a:14'], ['3:7:5', '26a:2-5'], ['3:7:13', '26a:22-24'], ['3:7:14', '26b:8-12'], ['3:7:11', '26a:20-21']] as const) {
      expect(at(y), y).toContain(`Moed Katan ${b}`);
    }
    for (const y of ['1:1:4-5', '3:7:5-12']) expect(at(y), y).toEqual([]);
  });

  it('has his own pairs only where Sefaria has none', () => {
    expect(pairs.added.map((a) => `${a.yerushalmi.split(' ').at(-1)} ${a.bavli}`)).toEqual(['1:2:3 Moed Katan 4b:17', '3:5:20 Moed Katan 28a:23', '3:8:5 Moed Katan 22b:12-13', '3:8:6 Moed Katan 23a:8']);
  });
});

describe('Chagigah after his notes (D-107)', () => {
  const at = (yerushalmi: string) => [...links].filter(([k]) => k.endsWith(`|Jerusalem Talmud Chagigah ${yerushalmi}`)).map(([k]) => k.split('|')[0]!);
  const { pairs } = TRACTATES[10]!;
  const page = (r: string) => r.split(':')[0]!;

  it('leaves no link inside Chagigah on a whole page, and moves no link to another page', () => {
    const wholes = new Set([...pairs.reanchored.map((r) => r.from), ...pairs.dropped.map((d) => d.bavli)].filter((r) => / \d+[ab]:1-\d+$/.test(r)));
    expect(wholes.size).toBeGreaterThan(20);
    expect([...links.keys()].filter((k) => wholes.has(k.split('|')[0]!) && k.includes('|Jerusalem Talmud Chagigah '))).toEqual([]);
    expect(pairs.reanchored.filter((r) => page(r.from) !== page(r.to))).toEqual([]);
  });

  it('corrects the links that named the wrong lines or too many segments', () => {
    for (const [y, b] of [['1:1:10', '4a:3'], ['1:1:12', '4a:10'], ['1:2:2', '6a:9-13'], ['2:1:4', '4b:8-10'], ['2:1:7', '14b:2-6'], ['2:1:8', '15a:3-4'], ['2:1:13', '11b:22-24'], ['2:2:5', '16b:2'], ['3:2:2', '20a:13-15'], ['3:7:3', '26a:12-14'], ['3:6:2', '26a:6']] as const) {
      expect(at(y), y).toContain(`Chagigah ${b}`);
    }
    for (const y of ['3:2:3-4', '3:5:3']) expect(at(y).filter((b) => /^Chagigah (24a|26a:6)/.test(b)), y).toEqual([]);
  });

  it('has his own pairs only where Sefaria has none', () => {
    expect(pairs.added.map((a) => `${a.yerushalmi.split(' ').at(-1)} ${a.bavli}`)).toEqual(['3:4:2 Chagigah 25a:2-3']);
  });
});

describe('Yevamot after his notes (D-110)', () => {
  const at = (yerushalmi: string) => [...links].filter(([k]) => k.endsWith(`|Jerusalem Talmud Yevamot ${yerushalmi}`)).map(([k]) => k.split('|')[0]!);
  const { pairs } = TRACTATES[11]!;
  const page = (r: string) => r.split(':')[0]!;

  it('leaves no link inside Yevamot on a whole page, and moves a link to another page only where the matter is there', () => {
    const wholes = new Set([...pairs.reanchored.map((r) => r.from), ...pairs.dropped.map((d) => d.bavli)].filter((r) => / \d+[ab]:1-\d+$/.test(r)));
    expect(wholes.size).toBeGreaterThan(100);
    expect([...links.keys()].filter((k) => wholes.has(k.split('|')[0]!) && k.includes('|Jerusalem Talmud Yevamot '))).toEqual([]);
    expect(pairs.reanchored.filter((r) => page(r.from) !== page(r.to)).map((r) => `${r.yerushalmi.split(' ').at(-1)} ${page(r.from)} -> ${r.to}`)).toEqual(['1:1:20 Yevamot 9a -> Yevamot 10b:9-12', '6:4:3 Yevamot 59b -> Yevamot 59a:10-12', '10:1:7 Yevamot 94b -> Yevamot 90b:13', '12:6:2 Yevamot 101a -> Yevamot 101b:7']);
    expect(pairs.reanchored.filter((r) => r.toYerushalmi).map((r) => `${r.yerushalmi.split(' ').at(-1)} -> ${r.toYerushalmi!.split(' ').at(-1)} ${r.to}`).sort()).toEqual(['3:3:2 -> 3:3:4 Yevamot 18b:13-15', '4:11:9 -> 4:11:7 Yevamot 43a:1']);
  });

  it('corrects the links that named the wrong lines, and drops one that is linked elsewhere', () => {
    for (const [y, b] of [['4:15:2', '49a:4-10'], ['1:6:5', '16a:3-11'], ['5:8:2', '53b:6']] as const) {
      expect(at(y), y).toContain(`Yevamot ${b}`);
    }
    expect(at('1:1:2')).not.toContain('Yevamot 12a:5');
  });

  it('has his own pairs only where Sefaria has none', () => {
    expect(pairs.added.map((a) => `${a.yerushalmi.split(' ').at(-1)} ${a.bavli}`)).toEqual(['1:1:15 Yevamot 12a:14', '1:1:17 Yevamot 10b:1', '1:1:25 Yevamot 12a:14', '1:5:3 Yevamot 8b:1', '1:6:6 Yevamot 16a:10', '1:6:6 Yevamot 16a:17-18', '2:1:4 Yevamot 19a:3', '2:1:6 Yevamot 18a:3', '2:3:3 Yevamot 21a:1', '2:4:5 Yevamot 21b:1', '2:4:5 Yevamot 22a:5-6', '3:8:2 Yevamot 30b:2', '3:12:3 Yevamot 33b:9', '4:3:2 Yevamot 39a:5', '4:4:3 Yevamot 29b:8', '4:4:3 Yevamot 43b:8', '5:2:4 Yevamot 52a:2', '7:1:6 Yevamot 67a:2', '7:5:3 Yevamot 59b:2', '7:5:3 Yevamot 61b:14', '7:6:2 Yevamot 45a:10', '8:1:2 Yevamot 74a:8', '8:1:8 Yevamot 48b:6', '8:2:6 Yevamot 76b:3', '8:2:6 Yevamot 78a:13', '10:1:2 Yevamot 89a:1', '10:1:12 Yevamot 11b:7', '11:7:3 Yevamot 80b:1', '11:7:4 Yevamot 80a:15', '12:2:2 Yevamot 104a:1', '13:6:3 Yevamot 109a:11', '13:6:3 Yevamot 110b:16', '13:6:3 Yevamot 111a:1', '13:14:2 Yevamot 111b:20', '15:6:2 Yevamot 88b:12', '15:6:2 Yevamot 117b:8', '15:9:3 Yevamot 118b:5', '16:3:4 Yevamot 120a:16']);
  });
});

describe('Ketubot after his notes (D-111)', () => {
  const at = (yerushalmi: string) => [...links].filter(([k]) => k.endsWith(`|Jerusalem Talmud Ketubot ${yerushalmi}`)).map(([k]) => k.split('|')[0]!);
  const { pairs } = TRACTATES[12]!;
  const page = (r: string) => r.split(':')[0]!;

  it('leaves no link inside Ketubot on a whole page, and moves a link to another page only where the matter is there', () => {
    const wholes = new Set([...pairs.reanchored.map((r) => r.from), ...pairs.dropped.map((d) => d.bavli)].filter((r) => / \d+[ab]:1-\d+$/.test(r)));
    expect(wholes.size).toBeGreaterThan(100);
    expect([...links.keys()].filter((k) => wholes.has(k.split('|')[0]!) && k.includes('|Jerusalem Talmud Ketubot '))).toEqual([]);
    expect(pairs.reanchored.filter((r) => page(r.from) !== page(r.to)).map((r) => `${r.yerushalmi.split(' ').at(-1)} ${page(r.from)} -> ${r.to}`)).toEqual(['13:5:3 Ketubot 108b -> Ketubot 109a:2-3']);
    expect(pairs.reanchored.filter((r) => r.toYerushalmi).map((r) => `${r.yerushalmi.split(' ').at(-1)} -> ${r.toYerushalmi!.split(' ').at(-1)} ${r.to}`).sort()).toEqual(['8:10:2 -> 8:10:1-2 Ketubot 81b:9', '9:1:1 -> 9:1:7 Ketubot 84a:2-6']);
  });

  it('corrects the links that named the wrong lines, and drops those that are on another matter', () => {
    for (const [y, b] of [['3:5:4', '54a:3-5'], ['5:11:3', '65a:6'], ['7:8:2', '77a:3-5'], ['8:1:4', '78b:1'], ['12:3:3', '103a:25-26']] as const) {
      expect(at(y), y).toContain(`Ketubot ${b}`);
    }
    expect([...at('4:14:1'), ...at('4:14:2')]).not.toContain('Ketubot 14b:12');
  });

  it('has his own pairs only where Sefaria has none', () => {
    expect(pairs.added.map((a) => `${a.yerushalmi.split(' ').at(-1)} ${a.bavli}`)).toEqual(['1:1:4 Ketubot 9a:1-2', '1:1:9 Ketubot 9a:1', '1:4:2 Ketubot 13a:6', '1:5:3 Ketubot 12b:2-3', '1:6:2 Ketubot 9a:1', '1:8:3 Ketubot 13b:11', '1:8:3 Ketubot 15a:6', '1:9:3 Ketubot 14a:10', '2:3:3 Ketubot 20a:6', '2:4:3 Ketubot 21a:1', '2:4:6 Ketubot 26b:4', '2:5:4 Ketubot 22b:1', '2:7:3 Ketubot 26a:3', '2:9:2 Ketubot 26b:8', '2:9:6 Ketubot 27b:18', '2:10:7 Ketubot 28b:13', '3:1:2 Ketubot 29b:2', '3:1:2 Ketubot 29b:5', '3:1:6 Ketubot 32b:2-3', '3:5:2 Ketubot 39b:1', '3:9:2 Ketubot 29a:5', '3:9:2 Ketubot 40b:9-10', '4:1:6 Ketubot 43a:15-16', '4:4:3 Ketubot 46b:1', '4:4:7 Ketubot 46a:24', '4:4:9 Ketubot 33a:4-6', '4:6:5 Ketubot 48a:12', '4:8:4 Ketubot 49b:8', '4:12:2 Ketubot 96b:2', '5:4:2 Ketubot 107b:2-3', '5:5:3 Ketubot 59a:6', '5:6:5 Ketubot 61a:3', '5:7:2 Ketubot 61b:11-12', '5:7:3 Ketubot 61b:17', '5:7:5 Ketubot 48a:1', '5:10:2 Ketubot 65b:3-4', '7:9:3 Ketubot 77b:3', '8:5:2 Ketubot 84a:7', '8:8:2 Ketubot 80a:1', '9:1:2 Ketubot 95a:3', '9:1:7 Ketubot 56a:16', '9:1:7 Ketubot 83b:15', '9:9:2 Ketubot 89a:5-7', '10:2:4 Ketubot 91b:1', '11:1:4 Ketubot 58b:4', '11:2:5 Ketubot 96a:12', '13:3:4 Ketubot 43a:7-8']);
  });
});

describe('Nedarim after his notes (D-112)', () => {
  const at = (yerushalmi: string) => [...links].filter(([k]) => k.endsWith(`|Jerusalem Talmud Nedarim ${yerushalmi}`)).map(([k]) => k.split('|')[0]!);
  const { pairs } = TRACTATES[13]!;
  const page = (r: string) => r.split(':')[0]!;

  it('leaves no link inside Nedarim on a whole page, and moves a link to another page only where the matter is there', () => {
    const wholes = new Set([...pairs.reanchored.map((r) => r.from), ...pairs.dropped.map((d) => d.bavli)].filter((r) => / \d+[ab]:1-\d+$/.test(r)));
    expect(wholes.size).toBeGreaterThan(80);
    expect([...links.keys()].filter((k) => wholes.has(k.split('|')[0]!) && k.includes('|Jerusalem Talmud Nedarim '))).toEqual([]);
    expect(pairs.reanchored.filter((r) => page(r.from) !== page(r.to)).map((r) => `${r.yerushalmi.split(' ').at(-1)} ${page(r.from)} -> ${r.to}`)).toEqual(['3:1:3 Nedarim 21a -> Nedarim 21b:3-4', '3:5:3 Nedarim 28b -> Nedarim 29a:3', '8:4:2 Nedarim 61a -> Nedarim 61b:7']);
    expect(pairs.added.filter((a) => a.citedAs).map((a) => `${a.yerushalmi.split(' ').at(-1)} ${a.bavli} <- ${a.citedAs}`)).toEqual(['8:4:4 Nedarim 62b:7 <- Nedarim 63a']);
  });

  it('widens the exact link on 10:6:2 to its full baraita, and keeps his own pairs only where Sefaria has none', () => {
    expect(at('10:6:2')).toContain('Nedarim 74b:5-8');
    expect(at('10:6:2')).not.toContain('Nedarim 74b:7');
    expect(pairs.added.map((a) => `${a.yerushalmi.split(' ').at(-1)} ${a.bavli}`)).toEqual(['1:1:2 Nedarim 3a:10', '1:1:2 Nedarim 3b:4', '1:2:3 Nedarim 10a:12', '1:4:4 Nedarim 13b:2', '1:4:4 Nedarim 11a:2', '2:2:4 Nedarim 17a:1', '2:4:3 Nedarim 12b:2', '3:5:3 Nedarim 30a:1-3', '3:9:5 Nedarim 32a:1-2', '5:4:3 Nedarim 65a:1', '5:4:2 Nedarim 90b:2', '6:4:3 Nedarim 58a:1', '6:8:3 Nedarim 53b:1-2', '7:5:2 Nedarim 56b:2', '7:5:2 Nedarim 56b:5', '8:4:4 Nedarim 62b:7', '8:6:3 Nedarim 63b:1', '8:7:3 Nedarim 24a:4', '9:6:2 Nedarim 27a:1-2', '10:1:4 Nedarim 71a:4-5', '10:8:4 Nedarim 77a:1-4', '11:1:8 Nedarim 81b:8', '11:3:2 Nedarim 84b:5-6']);
  });
});

describe('parallels that no source names (D-099 – D-102, D-105 – D-108, D-110)', () => {
  const files = readTextComparisonPairs(RAW);
  const PAIRS = [
    ['Sukkah 1:12:3', 'Sukkah 13b:3', 'D-099'],
    ['Sukkah 3:12:2', 'Chullin 24b:5-6', 'D-100'],
    ['Sukkah 4:5:4', 'Sukkah 48a:6', 'D-099'],
    ['Sukkah 5:1:5', 'Sukkah 51b:8', 'D-099'],
    ['Beitzah 3:1:2', 'Beitzah 24a:12', 'D-100'],
    ['Beitzah 5:1:5', 'Beitzah 36a:16', 'D-100'],
    ['Beitzah 5:2:5', 'Beitzah 36b:13', 'D-100'],
    ['Beitzah 5:2:15', 'Beitzah 28b:5', 'D-100'],
    ['Rosh Hashanah 1:1:15', 'Rosh Hashanah 8a:4-5', 'D-101'],
    ['Rosh Hashanah 1:2:4', 'Rosh Hashanah 10a:1-2', 'D-101'],
    ['Rosh Hashanah 1:4:3', 'Rosh Hashanah 21a:5-7', 'D-101'],
    ['Rosh Hashanah 2:8:4', 'Rosh Hashanah 25a:8', 'D-101'],
    ['Rosh Hashanah 4:7:3', 'Rosh Hashanah 32b:16-17', 'D-101'],
    ['Rosh Hashanah 4:10:3', 'Rosh Hashanah 27a:4', 'D-101'],
    ['Taanit 1:1:12', 'Taanit 2b:10-11', 'D-102'],
    ['Taanit 1:1:17', 'Sanhedrin 94a:8', 'D-102'],
    ['Taanit 1:6:7', 'Yevamot 74a:15', 'D-102'],
    ['Taanit 2:1:17', 'Taanit 16b:2', 'D-102'],
    ['Taanit 2:14:3', 'Taanit 18b:12', 'D-102'],
    ['Taanit 3:11:2', 'Taanit 25b:10-11', 'D-102'],
    ['Taanit 3:11:4', 'Megillah 28a:21', 'D-102'],
    ['Taanit 4:1:13', 'Megillah 29b:25-27', 'D-102'],
    ['Taanit 4:1:16', 'Berakhot 28a:9-12', 'D-102'],
    ['Taanit 4:5:9', 'Menachot 53b:9', 'D-102'],
    ['Taanit 4:5:20', 'Gittin 57a:13', 'D-102'],
    ['Taanit 4:5:22', 'Chullin 63b:8', 'D-102'],
    ['Taanit 4:6:6', 'Taanit 30b:5-7', 'D-102'],
    ['Taanit 4:7:2', 'Bava Batra 111a:1', 'D-102'],
    ['Megillah 1:6:3', 'Beitzah 37a:9-10', 'D-105'],
    ['Megillah 1:10:9', 'Yoma 5a:9-10', 'D-105'],
    ['Megillah 1:11:3', 'Avodah Zarah 24b:6-8', 'D-105'],
    ['Megillah 2:2:2', 'Megillah 18a:30', 'D-105'],
    ['Megillah 2:5:4', 'Megillah 20a:8', 'D-105'],
    ['Megillah 2:5:6', 'Megillah 20a:10', 'D-105'],
    ['Megillah 2:6:3', 'Megillah 20b:15-16', 'D-105'],
    ['Megillah 2:7:5', 'Menachot 72b:7', 'D-105'],
    ['Megillah 4:1:13', 'Megillah 32a:17', 'D-105'],
    ['Megillah 4:5:6', 'Megillah 24a:5-8', 'D-105'],
    ['Megillah 4:6:2', 'Megillah 24a:14-15', 'D-105'],
    ['Megillah 4:12:5', 'Menachot 34a:3', 'D-105'],
    ['Moed Katan 1:1:4', 'Moed Katan 4a:16', 'D-106'],
    ['Moed Katan 1:2:7', 'Moed Katan 6a:10-12', 'D-106'],
    ['Moed Katan 1:5:4', 'Moed Katan 25a:17-18', 'D-106'],
    ['Moed Katan 1:6:4', 'Moed Katan 8b:6', 'D-106'],
    ['Moed Katan 3:1:2', 'Taanit 17a:10', 'D-106'],
    ['Moed Katan 3:5:3', 'Moed Katan 19b:6-7', 'D-106'],
    ['Moed Katan 3:5:7', 'Moed Katan 11b:9', 'D-106'],
    ['Moed Katan 3:5:8', 'Moed Katan 11b:12', 'D-106'],
    ['Moed Katan 3:5:16', 'Moed Katan 15a:3', 'D-106'],
    ['Moed Katan 3:5:16', 'Moed Katan 15b:7', 'D-106'],
    ['Moed Katan 3:5:22', 'Moed Katan 27a:15', 'D-106'],
    ['Moed Katan 3:8:2', 'Moed Katan 22a:13', 'D-106'],
    ['Moed Katan 3:8:3', 'Moed Katan 24a:10', 'D-106'],
    ['Moed Katan 3:8:8', 'Moed Katan 22b:11', 'D-106'],
    ['Moed Katan 3:8:10', 'Moed Katan 22b:7', 'D-106'],
    ['Moed Katan 3:9:2', 'Moed Katan 27b:5-6', 'D-106'],
    ['Yoma 1:1:26', 'Yoma 5a:9-10', 'D-106'],
    ['Yoma 1:5:8', 'Yoma 53a:17-19', 'D-106'],
    ['Yoma 4:1:7', 'Yoma 40b:10', 'D-106'],
    ['Yoma 5:1:7', 'Yoma 48a:4', 'D-106'],
    ['Yoma 7:1:5', 'Yoma 69b:17-21', 'D-106'],
    ['Yoma 8:3:2', 'Yoma 76a:12-14', 'D-106'],
    ['Chagigah 1:1:13', 'Chagigah 4a:13', 'D-107'],
    ['Chagigah 1:1:15', 'Chagigah 4a:13', 'D-107'],
    ['Chagigah 1:4:2', 'Chagigah 8b:1', 'D-107'],
    ['Chagigah 1:4:2', 'Sukkah 48a:3', 'D-107'],
    ['Chagigah 1:6:2', 'Pesachim 70b:10-11', 'D-107'],
    ['Chagigah 1:7:5', 'Ketubot 17a:11', 'D-107'],
    ['Chagigah 1:8:3', 'Chagigah 10a:9', 'D-107'],
    ['Chagigah 1:8:11', 'Gittin 60b:6', 'D-107'],
    ['Chagigah 2:1:4', 'Chagigah 5a:10', 'D-107'],
    ['Chagigah 2:1:6', 'Chagigah 13a:5', 'D-107'],
    ['Chagigah 2:1:9', 'Chagigah 15a:5', 'D-107'],
    ['Chagigah 2:2:5', 'Sotah 47a:12-13', 'D-107'],
    ['Chagigah 2:2:5', 'Sanhedrin 107b:12-13', 'D-107'],
    ['Chagigah 3:3:4', 'Chagigah 24b:11', 'D-107'],
    ['Chagigah 3:4:12', 'Chagigah 25b:14', 'D-107'],
    ['Eruvin 3:4:5', 'Eruvin 55b:15', 'D-107'],
    ['Eruvin 3:9:2', 'Eruvin 39b:5-6', 'D-107'],
    ['Eruvin 4:8:2', 'Eruvin 51a:17-18', 'D-107'],
    ['Eruvin 4:8:2', 'Eruvin 51b:1-2', 'D-107'],
    ['Eruvin 9:1:3', 'Eruvin 89a:14-16', 'D-107'],
    ['Pesachim 5:8:3', 'Pesachim 65b:1', 'D-107'],
    ['Pesachim 5:8:3', 'Zevachim 35a:2-6', 'D-107'],
    ['Shekalim 1:1:10', 'Nedarim 63a:8', 'D-108'],
    ['Shekalim 1:1:13', 'Moed Katan 6a:10-12', 'D-108'],
    ['Shekalim 1:4:4', 'Chullin 5a:10', 'D-108'],
    ['Shekalim 1:4:4', 'Eruvin 69b:5', 'D-108'],
    ['Shekalim 2:4:2', 'Menachot 108a:11-14', 'D-108'],
    ['Shekalim 2:4:3', 'Zevachim 8b:5', 'D-108'],
    ['Shekalim 2:4:3', 'Zevachim 9a:3-4', 'D-108'],
    ['Shekalim 2:4:3', 'Zevachim 9a:16-18', 'D-108'],
    ['Shekalim 2:4:4', 'Pesachim 60b:3-9', 'D-108'],
    ['Shekalim 2:5:7', 'Makkot 10a:23', 'D-108'],
    ['Shekalim 2:5:7', 'Shabbat 30a:9', 'D-108'],
    ['Shekalim 3:1:4', 'Bekhorot 58a:19', 'D-108'],
    ['Shekalim 3:2:3', 'Pesachim 108b:2-6', 'D-108'],
    ['Shekalim 3:2:5', 'Pesachim 108b:5-7', 'D-108'],
    ['Shekalim 3:2:6', 'Nedarim 49b:9-10', 'D-110'],
    ['Shekalim 3:2:6', 'Berakhot 55a:6', 'D-108'],
    ['Shekalim 3:2:9', 'Menachot 103b:19-22', 'D-108'],
    ['Shekalim 3:2:9', 'Menachot 104a:1-3', 'D-108'],
    ['Shekalim 3:3:5', 'Avodah Zarah 20b:10', 'D-108'],
    ['Shekalim 4:1:2', 'Eruvin 41a:8', 'D-108'],
    ['Shekalim 4:2:2', 'Yoma 42a:1-2', 'D-108'],
    ['Shekalim 4:2:7', 'Menachot 90b:3', 'D-108'],
    ['Shekalim 4:3:1', 'Keritot 6a:20', 'D-108'],
    ['Shekalim 4:3:1', 'Meilah 14b:1-2', 'D-108'],
    ['Shekalim 5:1:2', 'Yoma 38a:6', 'D-108'],
    ['Shekalim 5:1:2', 'Yoma 38b:3', 'D-108'],
    ['Shekalim 5:1:7', 'Chullin 7b:1-2', 'D-108'],
    ['Shekalim 5:1:10', 'Menachot 64b:10-11', 'D-108'],
    ['Shekalim 5:1:12', 'Bava Kamma 50a:22-23', 'D-108'],
    ['Shekalim 5:1:12', 'Yevamot 121b:8', 'D-108'],
    ['Shekalim 5:1:13', 'Bava Kamma 50a:20-21', 'D-108'],
    ['Shekalim 5:1:13', 'Yevamot 121b:6-7', 'D-108'],
    ['Shekalim 5:1:14', 'Yoma 20b:7-8', 'D-108'],
    ['Shekalim 5:1:21', 'Yoma 38a:13-15', 'D-108'],
    ['Shekalim 5:4:7', 'Taanit 21a:9-10', 'D-108'],
    ['Shekalim 5:4:8', 'Chagigah 5b:17-18', 'D-108'],
    ['Shekalim 6:1:7', 'Horayot 11b:7', 'D-108'],
    ['Shekalim 6:1:7', 'Keritot 5a:29', 'D-108'],
    ['Shekalim 6:1:8', 'Keritot 5b:3-4', 'D-108'],
    ['Shekalim 6:1:9', 'Horayot 11b:10-14', 'D-108'],
    ['Shekalim 6:1:9', 'Keritot 5b:4-10', 'D-108'],
    ['Shekalim 6:1:10', 'Keritot 5b:11-15', 'D-108'],
    ['Shekalim 6:1:12', 'Bava Batra 14a:12-13', 'D-108'],
    ['Shekalim 6:1:15', 'Bava Batra 14a:14', 'D-108'],
    ['Shekalim 6:2:6', 'Sanhedrin 100a:11-12', 'D-108'],
    ['Shekalim 6:3:3', 'Menachot 98b:4-6', 'D-108'],
    ['Shekalim 7:2:6', 'Chullin 95a:1-3', 'D-108'],
    ['Shekalim 7:2:7', 'Chullin 95b:1', 'D-108'],
    ['Shekalim 7:2:10', 'Bava Metzia 24b:9-10', 'D-108'],
    ['Shekalim 7:2:10', 'Bava Metzia 24a:5', 'D-108'],
    ['Shekalim 7:2:11', 'Bava Metzia 24a:5', 'D-108'],
    ['Shekalim 7:3:4', 'Menachot 50b:9-12', 'D-108'],
    ['Shekalim 7:3:4', 'Menachot 8a:8', 'D-108'],
    ['Shekalim 8:1:3', 'Menachot 103b:19-22', 'D-108'],
    ['Shekalim 8:1:3', 'Menachot 104a:1-3', 'D-108'],
    ['Shekalim 8:1:5', 'Pesachim 19b:6-8', 'D-108'],
    ['Yevamot 1:2:7', 'Niddah 52b:5', 'D-110'],
    ['Yevamot 2:6:5', 'Yevamot 23a:11', 'D-110'],
    ['Yevamot 2:6:5', 'Kiddushin 68b:3', 'D-110'],
    ['Yevamot 7:1:4', 'Yevamot 66b:5', 'D-110'],
    ['Yevamot 7:6:2', 'Yevamot 68b:13', 'D-110'],
    ['Yevamot 8:2:12', 'Yevamot 60b:14-15', 'D-110'],
    ['Yevamot 8:3:2', 'Yevamot 76b:16', 'D-110'],
    ['Yevamot 8:3:2', 'Yevamot 77a:4', 'D-110'],
    ['Yevamot 8:3:5', 'Yevamot 78b:2-3', 'D-110'],
    ['Yevamot 9:5:3', 'Yevamot 87a:12', 'D-110'],
    ['Yevamot 10:2:2', 'Yevamot 95b:7-9', 'D-110'],
    ['Yevamot 10:6:4', 'Yevamot 94b:9', 'D-110'],
    ['Yevamot 10:6:7', 'Yevamot 95b:7-9', 'D-110'],
    ['Yevamot 10:7:6', 'Kiddushin 16b:2', 'D-110'],
    ['Yevamot 15:3:3', 'Yevamot 117a:2-3', 'D-110'],
    ['Yevamot 16:3:2', 'Yevamot 120a:10-11', 'D-110'],
    ['Ketubot 1:2:2', 'Kiddushin 11b:6-7', 'D-111'],
    ['Ketubot 3:1:16', 'Ketubot 30a:5', 'D-111'],
    ['Ketubot 3:1:16', 'Megillah 7b:17-18', 'D-111'],
    ['Ketubot 5:1:4', 'Ketubot 102a:2', 'D-111'],
    ['Ketubot 5:1:5', 'Ketubot 102b:3-4', 'D-111'],
    ['Ketubot 9:5:3', 'Gittin 29a:17', 'D-111'],
    ['Ketubot 12:3:3', 'Ketubot 103b:2', 'D-111'],
    ['Ketubot 12:3:6', 'Ketubot 103b:4', 'D-111'],
    ['Ketubot 12:5:2', 'Ketubot 104a:17', 'D-111'],
    ['Nedarim 3:1:5', 'Nedarim 23b:1-3', 'D-112'],
    ['Nedarim 3:7:2', 'Nedarim 30b:11-12', 'D-112'],
    ['Nedarim 4:2:4', 'Nedarim 41b:4', 'D-112'],
    ['Nedarim 4:10:3', 'Nedarim 43b:6', 'D-112'],
    ['Nedarim 7:5:3', 'Nedarim 56b:3-4', 'D-112'],
    ['Nedarim 7:11:2', 'Nedarim 15b:3-5', 'D-112'],
    ['Nedarim 10:2:2', 'Nedarim 72b:3', 'D-112'],
    ['Nedarim 10:2:3', 'Nedarim 72a:4', 'D-112'],
    ['Nedarim 11:1:6', 'Nedarim 80b:7-8', 'D-112'],
    ['Nazir 1:5:4', 'Nazir 19a:5', 'D-113'],
    ['Nazir 2:3:2', 'Nazir 11a:3', 'D-113'],
    ['Nazir 4:3:4', 'Nazir 22a:5-6', 'D-113'],
    ['Nazir 4:4:8', 'Nazir 28a:1', 'D-113'],
    ['Nazir 4:5:2', 'Nazir 46a:2', 'D-113'],
    ['Nazir 6:2:2', 'Nazir 38b:2', 'D-113'],
    ['Nazir 6:3:7', 'Nazir 40a:5', 'D-113'],
    ['Nazir 8:1:7', 'Nazir 14b:9-10', 'D-113'],
    ['Nazir 8:2:7', 'Nazir 59b:5', 'D-113'],
    ['Nazir 8:2:8', 'Nazir 59b:4', 'D-113'],
    ['Sotah 1:1:5', 'Sotah 3b:22', 'D-114'],
    ['Sotah 1:7:5', 'Sotah 9b:4', 'D-114'],
    ['Sotah 1:8:11', 'Sotah 9b:7', 'D-114'],
    ['Sotah 6:4:2', 'Sotah 31b:19', 'D-114'],
    ['Sotah 6:4:2', 'Sotah 47b:10', 'D-114'],
    ['Sotah 7:4:4', 'Sotah 37b:5-6', 'D-114'],
    ['Sotah 7:7:2', 'Sotah 41b:3', 'D-114'],
    ['Sotah 7:7:3', 'Sotah 41b:6', 'D-114'],
    ['Sotah 8:5:2', 'Sotah 43a:5', 'D-114'],
    ['Sotah 9:7:2', 'Sotah 32a:2', 'D-114'],
    ['Gittin 4:7:3', 'Gittin 46a:4', 'D-115'],
    ['Gittin 4:8:2', 'Gittin 46a:4', 'D-115'],
    ['Gittin 1:3:3', 'Gittin 29b:2', 'D-115'],
    ['Gittin 4:4:7', 'Gittin 41a:4', 'D-115'],
    ['Gittin 1:1:2', 'Gittin 4a:13', 'D-115'],
    ['Gittin 4:4:4', 'Gittin 38a:12', 'D-115'],
    ['Gittin 1:1:7', 'Gittin 17a:5', 'D-115'],
    ['Kiddushin 2:1:10', 'Kiddushin 47a:14', 'D-116'],
    ['Kiddushin 2:1:5', 'Kiddushin 44b:5', 'D-116'],
    ['Kiddushin 1:2:27', 'Kiddushin 14b:2', 'D-116'],
    ['Kiddushin 1:7:11', 'Kiddushin 30b:20', 'D-116'],
    ['Kiddushin 1:7:14', 'Kiddushin 39b:7', 'D-116'],
    ['Kiddushin 1:1:26', 'Kiddushin 12a:9', 'D-116'],
    ['Kiddushin 2:1:1', 'Kiddushin 47a:2', 'D-116'],
    ['Bava Kamma 7:1:1', 'Bava Kamma 62b:7', 'D-117'],
    ['Bava Kamma 3:9:1', 'Bava Kamma 34a:14', 'D-117'],
    ['Bava Kamma 2:3:1', 'Bava Kamma 19b:12', 'D-117'],
    ['Bava Kamma 6:2:1', 'Bava Kamma 55b:5', 'D-117'],
    ['Bava Kamma 9:3:1', 'Bava Kamma 96b:12', 'D-117'],
    ['Bava Kamma 5:7:1', 'Bava Kamma 52a:6', 'D-117'],
    ['Bava Kamma 3:6:1', 'Bava Kamma 32a:2', 'D-117'],
    ['Bava Metzia 7:7:2', 'Bava Metzia 94a:5', 'D-118'],
    ['Bava Metzia 2:10:4', 'Bava Metzia 33a:5', 'D-118'],
  ] as const;

  it('holds only the pairs that were approved by name, with references and no prose', () => {
    expect(files.map((f) => f.file)).toEqual(['text-comparison/bava-kamma-pairs.json', 'text-comparison/bava-metzia-pairs.json', 'text-comparison/beitzah-pairs.json', 'text-comparison/chagigah-pairs.json', 'text-comparison/eruvin-pairs.json', 'text-comparison/gittin-pairs.json', 'text-comparison/ketubot-pairs.json', 'text-comparison/kiddushin-pairs.json', 'text-comparison/megillah-pairs.json', 'text-comparison/moed-katan-pairs.json', 'text-comparison/nazir-pairs.json', 'text-comparison/nedarim-pairs.json', 'text-comparison/pesachim-pairs.json', 'text-comparison/rosh-hashanah-pairs.json', 'text-comparison/shekalim-pairs.json', 'text-comparison/sotah-pairs.json', 'text-comparison/sukkah-pairs.json', 'text-comparison/taanit-pairs.json', 'text-comparison/yevamot-pairs.json', 'text-comparison/yoma-pairs.json']);
    for (const { pairs } of files) {
      const own = PAIRS.filter(([y]) => y.toLowerCase().replace(' ', '-').startsWith(pairs.tractate));
      expect(pairs.added).toHaveLength(own.length);
      expect(pairs.added).toEqual(expect.arrayContaining(own.map(([yerushalmi, bavli, decision]) => ({ bavli, yerushalmi: `Jerusalem Talmud ${yerushalmi}`, decision }))));
    }
  });

  it('builds each one both ways under a provenance of its own, and credits no source with it', () => {
    const every = [...result.entries, ...result.liveEntries];
    for (const [y, b] of PAIRS) {
      const refs = [b, `Jerusalem Talmud ${y}`];
      const found = every.filter((e) => refs.includes(e.sourceRef.canonicalRef) && refs.includes(e.targetRef.canonicalRef));
      expect(found, y).toHaveLength(2);
      expect(found[0]!.reverseId).toBe(found[1]!.id);
      expect(found[1]!.reverseId).toBe(found[0]!.id);
      for (const e of found) expect([e.provenance, e.provenanceRef, e.provenanceUrl, e.alsoAttestedBy, e.note, e.linkTypes], e.id).toEqual(['text-comparison', undefined, undefined, undefined, null, []]);
    }
    expect(every.filter((e) => e.provenance === 'text-comparison')).toHaveLength(2 * PAIRS.length);
    expect(result.entries.filter((e) => e.provenance === 'text-comparison').map((e) => [e.id, e.snippetId])).toEqual([
      ['p-b-28a.9_12--jerusalem-talmud-taanit-4.1.16', 'Jerusalem Talmud Taanit 4:1:16'],
      ['p-b-55a.6--jerusalem-talmud-shekalim-3.2.6', 'Jerusalem Talmud Shekalim 3:2:6'],
    ]);
  });

  it('names it in both languages, with no link to a comment', () => {
    const e = links.get('Sukkah 51b:8|Jerusalem Talmud Sukkah 5:1:5')![0]!;
    expect(entrySources(e, 'en').map((s) => [s.shortLabel, s.viaLabel, s.url])).toEqual([['Text comparison', 'via text comparison', undefined]]);
    expect(entrySources(e, 'he').map((s) => [s.shortLabel, s.viaLabel, s.url])).toEqual([['השוואת הטקסטים', 'עפ״י השוואת הטקסטים', undefined]]);
  });
});
