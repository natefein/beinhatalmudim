// Yerushalmi Shabbat (D-088), Pesachim (D-094), Eruvin (D-096), Yoma (D-098), Sukkah (D-099), Beitzah (D-100), Rosh Hashanah (D-101), Taanit (D-102), Megillah (D-105), Moed Katan (D-106), Chagigah (D-107), Shekalim (D-108), Yevamot (D-110) and Ketubot (D-111) and the other Bavli tractates: the reviewed lists are applied exactly, the Sefaria links to
// Bavli Berakhot are built both ways through a 'yerushalmi-other' snippet, and only references are published (D-081).

import { resolve } from 'node:path';

import { beforeAll, describe, expect, it } from 'vitest';

import { type BuildResult, PINNED_EDITIONS, buildData } from '../scripts/build-berakhot-data';
import { readJtCrossPairs } from '../scripts/lib/jtCrossPairs';
import { LIVE_REJECT_CODES, readLiveReviewedPairs } from '../scripts/lib/liveReviewedPairs';
import { sefariaUrl } from '../scripts/refs';
import { DROP_CODES } from '../scripts/lib/reviewedPairs';
import { targetTalmud } from '../src/app/categories';
import { citationLabel, parallelLabel } from '../src/app/i18n';
import { ParallelService } from '../src/core/parallelService';
import type { ParallelEntry } from '../src/core/types';

const RAW = resolve(__dirname, '..', 'raw');
const JT = 'Jerusalem Talmud Shabbat';
const FILES = readJtCrossPairs(RAW);
const byTractate = (id: string) => FILES.find(({ pairs }) => pairs.tractate === id)!.pairs;
const TRACTATES = [
  { decision: 'D-088', book: 'Shabbat', bookHe: 'שבת', pairs: byTractate('shabbat'), counts: { reanchored: 160, dropped: 47, added: 28, berakhot: 6, rejected: 28 } },
  { decision: 'D-094', book: 'Pesachim', bookHe: 'פסחים', pairs: byTractate('pesachim'), counts: { reanchored: 120, dropped: 25, added: 21, berakhot: 5, rejected: 13 } },
  { decision: 'D-096', book: 'Eruvin', bookHe: 'עירובין', pairs: byTractate('eruvin'), counts: { reanchored: 46, dropped: 5, added: 8, berakhot: 4, rejected: 12 } },
  { decision: 'D-098', book: 'Yoma', bookHe: 'יומא', pairs: byTractate('yoma'), counts: { reanchored: 104, dropped: 14, added: 8, berakhot: 1, rejected: 10 } },
  { decision: 'D-099', book: 'Sukkah', bookHe: 'סוכה', pairs: byTractate('sukkah'), counts: { reanchored: 41, dropped: 10, added: 5, berakhot: 5, rejected: 3 } },
  { decision: 'D-100', book: 'Beitzah', bookHe: 'ביצה', pairs: byTractate('beitzah'), counts: { reanchored: 71, dropped: 15, added: 12, berakhot: 1, rejected: 8 } },
  { decision: 'D-101', book: 'Rosh Hashanah', bookHe: 'ראש השנה', pairs: byTractate('rosh-hashanah'), counts: { reanchored: 34, dropped: 8, added: 7, berakhot: 3, rejected: 6 } },
  { decision: 'D-102', book: 'Taanit', bookHe: 'תענית', pairs: byTractate('taanit'), counts: { reanchored: 90, dropped: 18, added: 10, berakhot: 26, rejected: 7 } },
  { decision: 'D-105', book: 'Megillah', bookHe: 'מגילה', pairs: byTractate('megillah'), counts: { reanchored: 123, dropped: 34, added: 9, berakhot: 10, rejected: 9 } },
  { decision: 'D-106', book: 'Moed Katan', bookHe: 'מועד קטן', pairs: byTractate('moed-katan'), counts: { reanchored: 41, dropped: 6, added: 3, berakhot: 7, rejected: 3 } },
  { decision: 'D-107', book: 'Chagigah', bookHe: 'חגיגה', pairs: byTractate('chagigah'), counts: { reanchored: 55, dropped: 6, added: 2, berakhot: 0, rejected: 3 } },
  { decision: 'D-108', book: 'Shekalim', bookHe: 'שקלים', pairs: byTractate('shekalim'), counts: { reanchored: 135, dropped: 20, added: 13, berakhot: 1, rejected: 1 } },
  { decision: 'D-110', book: 'Yevamot', bookHe: 'יבמות', pairs: byTractate('yevamot'), counts: { reanchored: 147, dropped: 24, added: 48, berakhot: 0, rejected: 8 } },
  { decision: 'D-111', book: 'Ketubot', bookHe: 'כתובות', pairs: byTractate('ketubot'), counts: { reanchored: 81, dropped: 30, added: 45, berakhot: 0, rejected: 27 } },
  { decision: 'D-112', book: 'Nedarim', bookHe: 'נדרים', pairs: byTractate('nedarim'), counts: { reanchored: 56, dropped: 18, added: 9, berakhot: 7, rejected: 29 } },
  { decision: 'D-113', book: 'Nazir', bookHe: 'נזיר', pairs: byTractate('nazir'), counts: { reanchored: 46, dropped: 29, added: 18, berakhot: 2, rejected: 29 } },
  { decision: 'D-114', book: 'Sotah', bookHe: 'סוטה', pairs: byTractate('sotah'), counts: { reanchored: 106, dropped: 62, added: 40, berakhot: 4, rejected: 42 } },
  { decision: 'D-115', book: 'Gittin', bookHe: 'גיטין', pairs: byTractate('gittin'), counts: { reanchored: 55, dropped: 16, added: 20, berakhot: 0, rejected: 45 } },
  { decision: 'D-116', book: 'Kiddushin', bookHe: 'קידושין', pairs: byTractate('kiddushin'), counts: { reanchored: 121, dropped: 29, added: 10, berakhot: 3, rejected: 40 } },
];
const pesachim = byTractate('pesachim');
const eruvin = byTractate('eruvin');
const yoma = byTractate('yoma');
const sukkah = byTractate('sukkah');
const beitzah = byTractate('beitzah');
const roshHashanah = byTractate('rosh-hashanah');
const taanit = byTractate('taanit');
const megillah = byTractate('megillah');
const moedKatan = byTractate('moed-katan');
const chagigah = byTractate('chagigah');
const shekalim = byTractate('shekalim');
const yevamot = byTractate('yevamot');
const ketubot = byTractate('ketubot');
const nedarim = byTractate('nedarim');
const inBerakhot = (a: { bavli: string }) => a.bavli.startsWith('Berakhot ');
let result: BuildResult;
let byId: Map<string, ParallelEntry>;
/** "Bavli ref|Yerushalmi ref" of every direct link between Yerushalmi Shabbat, Pesachim, Eruvin, Yoma, Sukkah, Beitzah, Rosh Hashanah, Taanit, Megillah, Moed Katan, Chagigah, Shekalim, Yevamot or Ketubot and another Bavli tractate. */
let links: Map<string, ParallelEntry[]>;

beforeAll(() => {
  result = buildData({ rawDir: RAW });
  const all = [...result.entries, ...result.liveEntries];
  byId = new Map(all.map((e) => [e.id, e]));
  links = new Map();
  for (const e of all) {
    const [b, y] = e.sourceRef.corpus === 'bavli' ? [e.sourceRef, e.targetRef] : [e.targetRef, e.sourceRef];
    if (e.category !== 'direct-talmud' || !TRACTATES.some((t) => y.book === `Jerusalem Talmud ${t.book}` && b.book !== t.book)) continue;
    const key = `${b.canonicalRef}|${y.canonicalRef}`;
    links.set(key, [...(links.get(key) ?? []), e]);
  }
});

const both = (bavli: string, yerushalmi: string) => {
  const found = links.get(`${bavli}|${yerushalmi}`) ?? [];
  expect(found.map((e) => e.sourceRef.corpus).sort(), `${bavli} <> ${yerushalmi}`).toEqual(['bavli', 'yerushalmi']);
  expect(found[0]!.reverseId).toBe(found[1]!.id);
  expect(found[1]!.reverseId).toBe(found[0]!.id);
  for (const e of found) expect(e.note, e.id).toBeNull();
  return found;
};
const marks = (e: ParallelEntry) => (e.alsoAttestedBy ?? []).map((a) => a.source);

/** Bavli Berakhot lines whose link another commentary confirms (D-091, D-092, D-102, D-105, D-112, D-113, D-114). */
const CONFIRMED: Record<string, string[]> = { 'Berakhot 31b:15': ['tosefta-kifshutah'], 'Berakhot 9a:23-24': ['mareh-hapanim', 'tosefta-kifshutah'], 'Berakhot 29a:22-24|Jerusalem Talmud Taanit 1:1:7': ['mareh-hapanim'], 'Berakhot 21a:3-6|Jerusalem Talmud Megillah 4:1:11': ['mareh-hapanim'], 'Berakhot 47a:10-11|Jerusalem Talmud Megillah 1:9:20': ['tosefta-kifshutah'], 'Berakhot 14a:7-10|Jerusalem Talmud Nedarim 8:1:6': ['mareh-hapanim'], 'Berakhot 48a:5-7|Jerusalem Talmud Nazir 5:3:4': ['mareh-hapanim'], 'Berakhot 50a:12|Jerusalem Talmud Sotah 5:4:2': ['tosefta-kifshutah'] };

describe.each(TRACTATES)('Yerushalmi $book and other Bavli tractates ($decision)', ({ book, bookHe, pairs, counts }) => {
  it('settles each reference once, with a code and a reason for every one that is not linked', () => {
    const { file } = FILES.find((f) => f.pairs === pairs)!;
    expect(readLiveReviewedPairs(RAW).map((r) => r.file)).not.toContain(file);
    expect(Object.fromEntries((['reanchored', 'dropped', 'added', 'berakhot', 'rejected'] as const).map((k) => [k, pairs[k].length]))).toEqual(counts);
    for (const d of pairs.dropped) expect(DROP_CODES).toContain(d.code);
    for (const r of pairs.rejected) expect(LIVE_REJECT_CODES).toContain(r.code);
    for (const r of [...pairs.dropped, ...pairs.rejected]) expect(r.reason.length, r.yerushalmi).toBeGreaterThan(20);
  });

  it('moves each whole-page link to its lines in both directions, and never credits Guggenheimer on a link that Sefaria has', () => {
    for (const r of pairs.reanchored) {
      expect(links.has(`${r.from}|${r.yerushalmi}`), `${r.from} <> ${r.yerushalmi}`).toBe(false);
      for (const e of both(r.to, r.toYerushalmi ?? r.yerushalmi)) expect([e.provenance ?? 'sefaria', marks(e).includes('guggenheimer')], e.id).toEqual(['sefaria', false]);
    }
    for (const d of pairs.dropped) expect(links.has(`${d.bavli}|${d.yerushalmi}`), `${d.bavli} <> ${d.yerushalmi}`).toBe(false);
  });

  it('builds his own pairs in both directions, credited to his note', () => {
    for (const a of pairs.added) {
      for (const e of both(a.bavli, a.yerushalmi)) {
        expect([e.provenance, e.provenanceRef, e.sourceAnchor], e.id).toEqual(['guggenheimer', `Guggenheimer on ${a.yerushalmi}`, null]);
        expect(e.provenanceUrl).toBe(sefariaUrl(a.yerushalmi));
      }
    }
  });

  it('builds the links to Bavli Berakhot, Sefaria’s and his own, with a snippet of the exact Yerushalmi line on the way back', () => {
    const snippets = new Map(result.snippets.map((s) => [s.snippetId, s]));
    const rows = [...pairs.berakhot.map((p) => ({ to: p.to, yerushalmi: p.toYerushalmi ?? p.yerushalmi, provenance: undefined as string | undefined })), ...pairs.added.filter(inBerakhot).map((a) => ({ yerushalmi: a.yerushalmi, to: a.bavli, provenance: 'guggenheimer' }))];
    const curated = result.entries.filter((e) => e.targetRef.corpus === 'yerushalmi-other' && e.targetRef.book === `Jerusalem Talmud ${book}`);
    // The commentaries on Pesachim give one more (47b:5, D-092).
    const own = curated.filter((e) => e.provenance === undefined || e.provenance === 'guggenheimer');
    expect(own).toHaveLength(rows.length);
    for (const p of rows) {
      const found = both(p.to, p.yerushalmi);
      const back = found.find((e) => e.sourceRef.corpus === 'bavli')!;
      const live = found.find((e) => e.sourceRef.corpus === 'yerushalmi')!;
      for (const e of found) expect([e.provenance, marks(e).sort()], e.id).toEqual([p.provenance, CONFIRMED[p.to] ?? CONFIRMED[`${p.to}|${p.yerushalmi}`] ?? []]);
      expect(result.liveEntries).toContain(live);
      expect(live.targetRef.corpus).toBe('bavli');
      expect(back.targetRef.corpus).toBe('yerushalmi-other');
      expect(targetTalmud(back)).toBe('yerushalmi');
      expect(citationLabel(back, 'en')).toBe(p.yerushalmi.replace('Jerusalem Talmud', 'Yerushalmi').replace('Taanit', "Ta'anit"));
      expect(citationLabel(back, 'he')).toMatch(new RegExp(`^ירושלמי ${bookHe} [א-ת׳״:]+$`));
      expect(parallelLabel(back, 'he')).not.toMatch(/[A-Za-z]/);
      const s = snippets.get(back.snippetId!)!;
      expect([s.snippetId, s.corpus, s.collection, s.truncated]).toEqual([p.yerushalmi, 'yerushalmi-other', `Jerusalem Talmud ${book}`, false]);
      expect(s.editions).toEqual(PINNED_EDITIONS.yerushalmi);
      expect(s.segments.map((g) => g.ref)).toEqual([p.yerushalmi]);
      for (const seg of [s.prevContext, ...s.segments, s.nextContext]) {
        if (!seg) continue;
        expect(seg.he, seg.ref).toMatch(/[א-ת]/);
        expect(seg.en, seg.ref).toMatch(/[A-Za-z]/);
        expect(`${seg.he}${seg.en}`, seg.ref).not.toMatch(/footnote/);
      }
    }
  });

});

describe('Yerushalmi Pesachim and other Bavli tractates, in detail (D-094)', () => {
  const JP = 'Jerusalem Talmud Pesachim';

  it('leaves none of the whole-page links to another tractate', () => {
    const wholes = new Set([...pesachim.reanchored.map((r) => r.from), ...pesachim.dropped.map((d) => d.bavli)].filter((f) => /:1-\d+$/.test(f)));
    expect(wholes.size).toBeGreaterThan(100);
    expect([...links.keys()].filter((k) => k.includes(`|${JP} `) && wholes.has(k.split('|')[0]!))).toEqual([]);
  });

  it('settles a link that runs over two amudim on the lines of one, without his mark', () => {
    for (const [b, y] of [['Avodah Zarah 15a:1', '4:3:2'], ['Chagigah 8a:1-2', '6:4:2']] as const) {
      for (const e of both(b, `${JP} ${y}`)) expect([e.provenance, marks(e).includes('guggenheimer')]).toEqual([undefined, false]);
    }
    expect(marks(both('Chagigah 8a:1-2', `${JP} 6:4:2`)[0]!)).toEqual(['mareh-hapanim']);
    expect([...links.keys()].filter((k) => /^Chagigah 7b.*Pesachim 6:4:2$/.test(k))).toEqual([]);
  });

  it('gives the pair with Berakhot 9a back to Sefaria, with both commentaries as witnesses', () => {
    for (const e of both('Berakhot 9a:23-24', `${JP} 5:1:7`)) expect([e.provenance, marks(e).sort()]).toEqual([undefined, ['mareh-hapanim', 'tosefta-kifshutah']]);
  });

  // Pesachim 65b:1 was held back in D-094, since no source gives it. The user approved both by name in D-107.
  it('gives the two pairs of 5:8:3 that no source names to no commentary', () => {
    for (const b of ['Pesachim 65b:1', 'Zevachim 35a:2-6']) {
      for (const [s, t] of [[b, `${JP} 5:8:3`], [`${JP} 5:8:3`, b]]) {
        const found = result.liveEntries.filter((e) => e.sourceRef.canonicalRef === s && e.targetRef.canonicalRef === t);
        expect(found.map((e) => [e.provenance, e.alsoAttestedBy]), `${s} -> ${t}`).toEqual([['text-comparison', undefined]]);
      }
    }
  });
});

describe('Yerushalmi Eruvin and other Bavli tractates, in detail (D-096)', () => {
  const JE = 'Jerusalem Talmud Eruvin';
  const at = (yerushalmi: string) => [...links.keys()].filter((k) => k.endsWith(`|${JE} ${yerushalmi}`)).map((k) => k.split('|')[0]!);

  it('narrows the two whole-page links that Yefeh Einayim confirms to the lines of his anchor', () => {
    // Mareh HaPanim 7:2:2:1 cites Shabbat 99b as well (D-097).
    for (const [b, y, m] of [['Shabbat 99b:6-7', '7:2:2', ['mareh-hapanim', 'yefeh-einayim']], ['Shabbat 117b:10', '6:7:4', ['yefeh-einayim']]] as const) {
      for (const e of both(b, `${JE} ${y}`)) expect([e.provenance, marks(e).sort()], e.id).toEqual([undefined, m]);
    }
  });

  it('corrects the Sefaria links that named the wrong lines', () => {
    expect(at('7:6:3')).toContain('Bava Kamma 106b:17');
    expect(at('7:10:2')).toContain('Kiddushin 26a:12');
    expect(at('10:6:4-6')).toContain('Gittin 79a:1-3');
    expect(at('6:8:7')).toEqual(['Shabbat 130b:7-8']);
    expect(at('4:1:4').filter((b) => b.startsWith('Beitzah'))).toEqual(['Beitzah 17b:10']);
  });

  it('links Sukkah 24b where the note prints Shabbat 24b', () => {
    expect(eruvin.added.filter((a) => a.citedAs)).toEqual([{ bavli: 'Sukkah 24b:13', yerushalmi: `${JE} 2:1:7`, citedAs: 'Shabbat 24b' }]);
    expect(at('2:1:7')).toEqual(['Sukkah 24b:13']);
  });

  it('settles the partners’ garment, cask and animal on Beitzah 37b, where the page of Eruvin was dropped in D-095', () => {
    expect(at('3:5:4')).toEqual(['Beitzah 37b:5-10']);
  });

  it('gives him no mark on a link that Sefaria or another commentary has', () => {
    for (const [key, found] of links) {
      if (!key.includes(`|${JE} `)) continue;
      for (const e of found) expect(marks(e), e.id).not.toContain('guggenheimer');
    }
  });

  it('leaves none of the whole-page links that the list settles', () => {
    const wholes = new Set([...eruvin.reanchored.map((r) => r.from), ...eruvin.dropped.map((d) => d.bavli)].filter((f) => /:1-\d+$/.test(f)));
    expect(wholes.size).toBeGreaterThan(35);
    expect([...links.keys()].filter((k) => k.includes(`|${JE} `) && wholes.has(k.split('|')[0]!))).toEqual([]);
  });

  it('leaves the open pairs as they were', () => {
    const live = (from: string, to: string) => result.liveEntries.filter((e) => e.sourceRef.canonicalRef === from && e.targetRef.canonicalRef === to).length;
    expect(live('Shabbat 94b:11', 'Jerusalem Talmud Pesachim 6:1:19')).toBe(1);
    expect(live('Eruvin 88a:9', `${JE} 8:3:2`)).toBe(1);
    expect(live(`${JE} 8:3:2`, 'Eruvin 88a:9')).toBe(1);
  });
});

describe('Yerushalmi Yoma and other Bavli tractates, in detail (D-098)', () => {
  const JY = 'Jerusalem Talmud Yoma';
  const at = (yerushalmi: string) => [...links.keys()].filter((k) => k.endsWith(`|${JY} ${yerushalmi}`)).map((k) => k.split('|')[0]!);
  const page = (r: string) => r.split(':')[0]!;

  it('moves a link to the page that has the matter', () => {
    expect(yoma.reanchored.filter((r) => page(r.from) !== page(r.to)).map((r) => `${r.yerushalmi.split(' ').at(-1)} ${page(r.from)} -> ${r.to}`)).toEqual([
      '1:1:13 Menachot 99a -> Menachot 99b:15',
      '2:1:7 Menachot 26b -> Menachot 26a:14-17',
      '2:1:10 Zevachim 20b -> Zevachim 19b:16',
      '3:2:7 Tamid 27b -> Tamid 27a:11',
      '5:4:14 Zevachim 95a -> Zevachim 75a:3',
      '6:6:6 Zevachim 104a -> Zevachim 104b:13-15',
      '7:2:2 Zevachim 69a -> Zevachim 90b:14', // the question itself; on 91a:4 until D-100
    ]);
  });

  it('links Hagigah 17a where the note prints Megillah 17a, and the vessels thrown before the dead on Sanhedrin 48a', () => {
    expect(yoma.added.filter((a) => a.citedAs)).toEqual([
      { bavli: 'Chagigah 17a:8', yerushalmi: `${JY} 2:4:2`, citedAs: 'Megillah 17a' },
      { bavli: 'Sanhedrin 48a:22', yerushalmi: `${JY} 3:6:7`, citedAs: 'Sanhedrin 48a' },
    ]);
    expect(at('3:6:7').sort()).toEqual(['Sanhedrin 48a:22', 'Sanhedrin 48a:7']);
  });

  it('gives him no mark on a link that Sefaria or another commentary has, and leaves no whole page', () => {
    const wholes = new Set([...yoma.reanchored.map((r) => r.from), ...yoma.dropped.map((d) => d.bavli)]);
    expect(wholes.size).toBeGreaterThan(70);
    for (const [key, found] of links) {
      if (!key.includes(`|${JY} `)) continue;
      expect(wholes.has(key.split('|')[0]!), key).toBe(false);
      for (const e of found) expect(marks(e), e.id).not.toContain('guggenheimer');
    }
  });
});

describe('Yerushalmi Sukkah and other Bavli tractates, in detail (D-099)', () => {
  const JS = 'Jerusalem Talmud Sukkah';
  const page = (r: string) => r.split(':')[0]!;

  it('moves a link to the page that has the matter', () => {
    expect(sukkah.reanchored.filter((r) => page(r.from) !== page(r.to)).map((r) => `${r.yerushalmi.split(' ').at(-1)} ${page(r.from)} -> ${r.to}`)).toEqual([
      '1:1:7 Menachot 98a -> Menachot 97a:12',
      '5:6:6 Arakhin 10b -> Arakhin 11a:1',
    ]);
  });

  it('drops the link of 3:11:2 to Shabbat 11a, which has nothing on one ordinance after another', () => {
    expect(sukkah.dropped.filter((d) => d.yerushalmi === `${JS} 3:11:2`).map((d) => [d.bavli.split(':')[0], d.code])).toEqual([['Shabbat 11a', 'not-a-parallel']]);
    expect([...links.keys()].filter((k) => k.endsWith(`|${JS} 3:11:2`) && k.startsWith('Shabbat '))).toEqual([]);
  });

  it('links Eruvin 11b where the note prints 11b of Sukkah, and the raw meat of the goat on Pesachim 71a', () => {
    expect(sukkah.added.filter((a) => a.citedAs)).toEqual([
      { bavli: 'Eruvin 11b:3-7', yerushalmi: `${JS} 1:1:12`, citedAs: 'Sukkah 11b' },
      { bavli: 'Pesachim 71a:7-8', yerushalmi: `${JS} 4:5:3`, citedAs: 'Pesachim 71a' },
    ]);
  });

  it('gives him no mark on a link that Sefaria or another commentary has, and leaves no whole page', () => {
    const wholes = new Set([...sukkah.reanchored.map((r) => r.from), ...sukkah.dropped.map((d) => d.bavli)]);
    expect(wholes.size).toBeGreaterThan(45);
    for (const [key, found] of links) {
      if (!key.includes(`|${JS} `)) continue;
      expect(wholes.has(key.split('|')[0]!), key).toBe(false);
      for (const e of found) expect(marks(e), e.id).not.toContain('guggenheimer');
    }
  });
});

describe('Yerushalmi Beitzah and other Bavli tractates, in detail (D-100)', () => {
  const JB = 'Jerusalem Talmud Beitzah';
  const page = (r: string) => r.split(':')[0]!;

  it('moves the Yerushalmi side of a link whose range starts in an earlier halakha, and no link to another page', () => {
    expect(beitzah.reanchored.filter((r) => page(r.from) !== page(r.to))).toEqual([]);
    expect(beitzah.reanchored.filter((r) => r.toYerushalmi).map((r) => `${r.to}: ${r.yerushalmi.split(' ').at(-1)} -> ${r.toYerushalmi!.split(' ').at(-1)}`)).toEqual(['Shabbat 142b:7: 1:10:3 -> 1:10:4', 'Chullin 14a:3: 3:3:2 -> 3:4:2', 'Pesachim 56b:4: 3:3:2 -> 3:4:2']);
  });

  it('links Shabbat 117b where the note prints 117b of Pesachim', () => {
    expect(beitzah.added.filter((a) => a.citedAs)).toEqual([
      {bavli: 'Shabbat 138a:3', yerushalmi: 'Jerusalem Talmud Beitzah 1:10:5', citedAs: 'Shabbat 138a'},
      {bavli: 'Shabbat 46b:7', yerushalmi: 'Jerusalem Talmud Beitzah 2:10:2', citedAs: 'Shabbat 46a'},
      {bavli: 'Shabbat 117b:5', yerushalmi: 'Jerusalem Talmud Beitzah 3:4:3', citedAs: 'Pesachim 117b'},
    ]);
  });

  it('gives him no mark on a link that Sefaria or another commentary has, and leaves no whole page', () => {
    const wholes = new Set([...beitzah.reanchored.map((r) => r.from), ...beitzah.dropped.map((d) => d.bavli)].filter((r) => / \d+[ab]:1-\d+$/.test(r)));
    expect(wholes.size).toBeGreaterThan(60);
    for (const [key, found] of links) {
      if (!key.includes(`|${JB} `)) continue;
      expect(wholes.has(key.split('|')[0]!), key).toBe(false);
      for (const e of found) expect(marks(e), e.id).not.toContain('guggenheimer');
    }
  });
});

describe('Yerushalmi Rosh Hashanah and other Bavli tractates, in detail (D-101)', () => {
  const JR = 'Jerusalem Talmud Rosh Hashanah';
  const page = (r: string) => r.split(':')[0]!;

  it('moves no link to another page, and corrects the one that named one clause of Ben Azzai', () => {
    expect(roshHashanah.reanchored.filter((r) => page(r.from) !== page(r.to))).toEqual([]);
    expect(links.has(`Bekhorot 58a:14-17|${JR} 1:1:15`)).toBe(true);
    expect(links.has(`Bekhorot 58a:17|${JR} 1:1:15`)).toBe(false);
  });

  it('makes no new pair from a note that only lists the places of a general rule', () => {
    const rule = roshHashanah.rejected.filter((r) => r.yerushalmi === `${JR} 1:1:2`);
    expect(rule.map((r) => [r.cited, r.code])).toEqual([['Bava Kamma 15b', 'wrong-page'], ['Megillah 23b', 'background'], ['Megillah 75b', 'background'], ['Sanhedrin 44b', 'wrong-page'], ['Sanhedrin 66a', 'wrong-page'], ['Yoma 43a', 'background']]);
  });

  it('gives him no mark on a link that Sefaria or another commentary has, and leaves no whole page', () => {
    const wholes = new Set([...roshHashanah.reanchored.map((r) => r.from), ...roshHashanah.dropped.map((d) => d.bavli)].filter((r) => / \d+[ab]:1-\d+$/.test(r)));
    expect(wholes.size).toBeGreaterThan(30);
    for (const [key, found] of links) {
      if (!key.includes(`|${JR} `)) continue;
      expect(wholes.has(key.split('|')[0]!), key).toBe(false);
      for (const e of found) expect(marks(e), e.id).not.toContain('guggenheimer');
    }
  });
});

describe('Yerushalmi Taanit and other Bavli tractates, in detail (D-102)', () => {
  const JTT = 'Jerusalem Talmud Taanit';
  const page = (r: string) => r.split(':')[0]!;

  it('moves no link to another page, and gives a link of several segments the one that has the matter', () => {
    expect(taanit.reanchored.filter((r) => page(r.from) !== page(r.to))).toEqual([]);
    expect(taanit.reanchored.filter((r) => r.toYerushalmi).map((r) => `${r.yerushalmi.split(' ').at(-1)} -> ${r.toYerushalmi!.split(' ').at(-1)} ${r.to}`).sort()).toEqual(['2:1:8-13 -> 2:1:9 Rosh Hashanah 16b:6', '4:2:12-14 -> 4:2:13 Yevamot 49a:2']);
  });

  it('keeps the links to Bavli Berakhot that Sefaria has under its name, and credits him only with the two that it lacks', () => {
    expect(taanit.berakhot).toHaveLength(26);
    expect(taanit.added.filter(inBerakhot).map((a) => `${a.yerushalmi.split(' ').at(-1)} ${a.bavli}`)).toEqual(['2:2:10 Berakhot 29a:12', '4:5:14 Berakhot 48b:2']);
  });

  it('gives him no mark on a link that Sefaria or another commentary has, and leaves no whole page', () => {
    const wholes = new Set([...taanit.reanchored.map((r) => r.from), ...taanit.dropped.map((d) => d.bavli)].filter((r) => / \d+[ab]:1-\d+$/.test(r)));
    expect(wholes.size).toBeGreaterThan(60);
    for (const [key, found] of links) {
      if (!key.includes(`|${JTT} `)) continue;
      expect(wholes.has(key.split('|')[0]!), key).toBe(false);
      for (const e of found) expect(marks(e), e.id).not.toContain('guggenheimer');
    }
  });
});

describe('Yerushalmi Megillah and other Bavli tractates, in detail (D-105)', () => {
  const JTM = 'Jerusalem Talmud Megillah';
  const page = (r: string) => r.split(':')[0]!;

  it('moves no link to another page, and gives a link of several segments the one that has the matter', () => {
    expect(megillah.reanchored.filter((r) => page(r.from) !== page(r.to))).toEqual([]);
    expect(megillah.reanchored.filter((r) => r.toYerushalmi).map((r) => `${r.yerushalmi.split(' ').at(-1)} -> ${r.toYerushalmi!.split(' ').at(-1)} ${r.to}`).sort()).toEqual(['1:11:4-5 -> 1:11:5 Zevachim 116a:13-19', '1:4:5-6 -> 1:4:5 Taanit 12a:3', '2:4:4-5 -> 2:4:5 Taanit 31a:9']);
  });

  it('keeps the links to Bavli Berakhot under the name of Sefaria, which has all of them', () => {
    expect(megillah.berakhot).toHaveLength(10);
    expect(megillah.added.filter(inBerakhot)).toEqual([]);
    expect(megillah.added.map((a) => `${a.yerushalmi.split(' ').at(-1)} ${a.bavli}`)).toEqual(['1:5:7 Sanhedrin 11b:4', '1:10:7 Yoma 72b:21', '1:11:5 Avodah Zarah 24a:20', '1:12:8 Pesachim 38b:4', '1:12:9 Zevachim 119a:9-12', '2:5:6 Yoma 88a:1', '4:1:9 Bava Metzia 85b:5-7', '4:12:3 Menachot 33b:13', '4:12:4 Pesachim 4a:9-10']);
  });

  it('gives him no mark on a link that Sefaria or another commentary has, and leaves no whole page', () => {
    const wholes = new Set([...megillah.reanchored.map((r) => r.from), ...megillah.dropped.map((d) => d.bavli)].filter((r) => / \d+[ab]:1-\d+$/.test(r)));
    expect(wholes.size).toBeGreaterThan(60);
    for (const [key, found] of links) {
      if (!key.includes(`|${JTM} `)) continue;
      expect(wholes.has(key.split('|')[0]!), key).toBe(false);
      for (const e of found) expect(marks(e), e.id).not.toContain('guggenheimer');
    }
  });
});

describe('Yerushalmi Moed Katan and other Bavli tractates, in detail (D-106)', () => {
  const JTM = 'Jerusalem Talmud Moed Katan';
  const page = (r: string) => r.split(':')[0]!;

  it('moves six links to the page that has the matter, and gives a link of several segments the one that has it', () => {
    expect(moedKatan.reanchored.filter((r) => page(r.from) !== page(r.to)).map((r) => `${r.yerushalmi.split(' ').at(-1)} ${page(r.from)} -> ${r.to}`)).toEqual(['1:7:2 Chagigah 2a -> Chagigah 2b:1-2', '1:7:2 Pesachim 88a -> Pesachim 88b:1', '3:5:23 Nedarim 56a -> Nedarim 56b:3-4', '3:5:23 Sanhedrin 20a -> Sanhedrin 20b:1-2', '3:7:15 Shabbat 105b -> Shabbat 106a:1', '3:7:19 Makkot 10b -> Makkot 10a:23']);
    expect(moedKatan.reanchored.filter((r) => r.toYerushalmi).map((r) => `${r.yerushalmi.split(' ').at(-1)} -> ${r.toYerushalmi!.split(' ').at(-1)} ${r.to}`).sort()).toEqual(['3:7:17-18 -> 3:7:18 Yevamot 96b:14-18', '3:7:5-6 -> 3:7:6 Bava Metzia 33a:12-13']);
  });

  it('keeps the links to Bavli Berakhot under the name of Sefaria, which has all of them', () => {
    expect(moedKatan.berakhot).toHaveLength(7);
    expect(moedKatan.added.map((a) => `${a.yerushalmi.split(' ').at(-1)} ${a.bavli}`)).toEqual(['3:1:7 Bava Metzia 59b:1-8', '3:5:17 Taanit 13b:3', '3:7:5 Sanhedrin 60a:15']);
  });

  it('gives him no mark on a link that Sefaria or another commentary has, and leaves no whole page', () => {
    const wholes = new Set([...moedKatan.reanchored.map((r) => r.from), ...moedKatan.dropped.map((d) => d.bavli)].filter((r) => / \d+[ab]:1-\d+$/.test(r)));
    expect(wholes.size).toBeGreaterThan(25);
    for (const [key, found] of links) {
      if (!key.includes(`|${JTM} `)) continue;
      expect(wholes.has(key.split('|')[0]!), key).toBe(false);
      for (const e of found) expect(marks(e), e.id).not.toContain('guggenheimer');
    }
  });
});

describe('Yerushalmi Chagigah and other Bavli tractates, in detail (D-107)', () => {
  const JTC = 'Jerusalem Talmud Chagigah';
  const page = (r: string) => r.split(':')[0]!;

  it('puts the link to a whole chapter of Zevachim on the page that has the matter, and none of the other pages of the chapter', () => {
    expect(chagigah.reanchored.filter((r) => page(r.from) !== page(r.to)).map((r) => `${r.yerushalmi.split(' ').at(-1)} ${page(r.from)} -> ${r.to}`)).toEqual(['3:2:8 Zevachim 47a -> Zevachim 50b:9-11']);
    expect([...links.keys()].filter((k) => k.startsWith('Zevachim ') && k.endsWith(`|${JTC} 3:2:8`))).toEqual([`Zevachim 50b:9-11|${JTC} 3:2:8`]);
    expect(chagigah.reanchored.filter((r) => r.toYerushalmi)).toEqual([]);
  });

  it('has his own pairs only where Sefaria has none, and no link to Bavli Berakhot', () => {
    expect(chagigah.berakhot).toEqual([]);
    expect(chagigah.added.map((a) => `${a.yerushalmi.split(' ').at(-1)} ${a.bavli}`)).toEqual(['1:7:4 Sotah 47a:3', '3:2:5 Menachot 24a:1-6']);
  });

  it('gives him no mark on a link that Sefaria or another commentary has, and leaves no whole page', () => {
    const wholes = new Set([...chagigah.reanchored.map((r) => r.from), ...chagigah.dropped.map((d) => d.bavli)].filter((r) => / \d+[ab]:1-\d+$/.test(r)));
    expect(wholes.size).toBeGreaterThan(25);
    for (const [key, found] of links) {
      if (!key.includes(`|${JTC} `)) continue;
      expect(wholes.has(key.split('|')[0]!), key).toBe(false);
      for (const e of found) expect(marks(e), e.id).not.toContain('guggenheimer');
    }
  });
});

describe('Yerushalmi Shekalim and other Bavli tractates, in detail (D-108)', () => {
  const JTS = 'Jerusalem Talmud Shekalim';
  const page = (r: string) => r.split(':')[0]!;

  it('has no list for a Bavli Shekalim, which does not exist', () => {
    expect(readLiveReviewedPairs(RAW).map((r) => r.pairs.tractate)).not.toContain('shekalim');
    expect([...links.keys()].filter((k) => k.startsWith('Shekalim '))).toEqual([]);
  });

  it('moves eleven links to the page that has the matter, and three to the segment that has it', () => {
    expect(shekalim.reanchored.filter((r) => page(r.from) !== page(r.to)).map((r) => `${r.yerushalmi.split(' ').at(-1)} ${page(r.from)} -> ${r.to}`)).toEqual(['1:3:4 Yoma 62b -> Yoma 62a:10', '1:4:5 Arakhin 5b -> Arakhin 6a:1-3', '2:1:1 Bekhorot 21a -> Bekhorot 51a:5', '2:4:1 Menachot 105a -> Menachot 108a:15', '3:1:1 Bekhorot 27b -> Bekhorot 57b:6-7', '3:1:2 Pesachim 6b -> Pesachim 6a:17', '5:1:15 Yoma 20a -> Yoma 20b:4-5', '5:2:1 Tamid 26a -> Tamid 27a:13', '6:4:1 Menachot 104b -> Menachot 106b:14-16', '8:2:1 Tamid 29a -> Tamid 29b:2-3', '8:4:4 Bekhorot 23a -> Bekhorot 53a:9-10']);
    expect(shekalim.reanchored.filter((r) => r.toYerushalmi).map((r) => `${r.yerushalmi.split(' ').at(-1)} -> ${r.toYerushalmi!.split(' ').at(-1)} ${r.to}`).sort()).toEqual(['1:2:2 -> 1:2:3 Gittin 36b:3', '6:3:4 -> 6:3:3 Yoma 33b:1', '6:4:4 -> 6:4:3 Menachot 106b:17']);
  });

  it('keeps the link to Bavli Berakhot that Sefaria has under its name, and lists his own pairs', () => {
    expect(shekalim.berakhot.map((r) => r.to)).toEqual(['Berakhot 60a:12']);
    expect(shekalim.added.map((a) => `${a.yerushalmi.split(' ').at(-1)} ${a.bavli}`)).toEqual(['1:1:14 Moed Katan 5a:13-16', '1:2:3 Sanhedrin 12a:10-11', '2:1:3 Bava Metzia 58a:4', '4:1:2 Taanit 28a:5-6', '4:2:6 Bava Metzia 70a:5', '4:3:2 Meilah 14a:11-13', '4:4:6 Temurah 20a:1-4', '6:2:3 Yoma 78a:1', '6:3:2 Chullin 43a:6', '6:3:4 Menachot 99a:6-7', '7:3:9 Menachot 52a:1-3', '8:4:3 Berakhot 51b:22', '8:4:3 Pesachim 114a:6']);
  });

  it('gives him no mark on a link that Sefaria or another commentary has, and leaves no whole page', () => {
    const wholes = new Set([...shekalim.reanchored.map((r) => r.from), ...shekalim.dropped.map((d) => d.bavli)].filter((r) => / \d+[ab]:1-\d+$/.test(r)));
    expect(wholes.size).toBeGreaterThan(100);
    for (const [key, found] of links) {
      if (!key.includes(`|${JTS} `)) continue;
      expect(wholes.has(key.split('|')[0]!), key).toBe(false);
      for (const e of found) expect(marks(e), e.id).not.toContain('guggenheimer');
    }
  });
});

describe('Yerushalmi Yevamot and other Bavli tractates, in detail (D-110)', () => {
  const JTY = 'Jerusalem Talmud Yevamot';
  const page = (r: string) => r.split(':')[0]!;

  it('moves a link to the page that has the matter, and none to another segment without a reason', () => {
    expect(yevamot.reanchored.filter((r) => page(r.from) !== page(r.to)).map((r) => `${r.yerushalmi.split(' ').at(-1)} ${page(r.from)} -> ${r.to}`)).toEqual(['4:4:3 Sanhedrin 28a -> Sanhedrin 28b:11', '4:11:8 Gittin 4b -> Gittin 4a:5', '7:3:5 Beitzah 3a -> Beitzah 3b:7', '8:1:5 Zevachim 62a -> Zevachim 82b:11-13', '8:3:11 Kiddushin 70a -> Kiddushin 71a:7']);
    expect(yevamot.reanchored.filter((r) => r.toYerushalmi).map((r) => `${r.yerushalmi.split(' ').at(-1)} -> ${r.toYerushalmi!.split(' ').at(-1)} ${r.to}`).sort()).toEqual([]);
  });

  it('has his own pairs only where Sefaria has none, five of them with Bavli Berakhot', () => {
    expect(yevamot.berakhot).toEqual([]);
    expect(yevamot.added.map((a) => `${a.yerushalmi.split(' ').at(-1)} ${a.bavli}`)).toEqual(['1:6:2 Kiddushin 76a:1', '2:4:3 Berakhot 10b:22', '2:4:3 Berakhot 10b:24', '2:4:7 Sanhedrin 75b:3-4', '4:4:3 Bava Metzia 18a:2', '4:4:3 Ketubot 53a:13', '4:4:3 Ketubot 89b:12', '4:11:5 Bava Batra 16b:1-2', '4:11:6 Eruvin 47a:17-19', '4:12:3 Berakhot 63b:24', '4:12:3 Berakhot 64a:1', '6:6:4 Niddah 66a:2', '6:6:6 Megillah 5b:2', '7:1:4 Bava Kamma 11b:13', '7:1:4 Bava Kamma 33b:4', '7:3:3 Ketubot 10a:4', '7:3:3 Ketubot 56a:17', '7:5:3 Sanhedrin 51a:9', '7:5:3 Temurah 30a:1', '8:1:8 Avodah Zarah 20a:5-6', '8:1:8 Avodah Zarah 65a:1-2', '8:1:8 Bava Metzia 111b:1', '8:1:8 Pesachim 21b:7', '8:1:15 Shabbat 137a:2-3', '10:2:5 Horayot 4a:6', '10:5:4 Kiddushin 67b:8', '11:1:8 Sanhedrin 75b:2', '11:1:11 Keritot 3a:3', '11:1:11 Makkot 14a:11', '11:6:2 Berakhot 47b:16-17', '11:6:2 Gittin 38b:3', '11:7:4 Bava Batra 20a:12', '11:7:6 Chullin 91a:5', '12:4:2 Chullin 83b:10', '12:4:2 Kiddushin 25a:20', '12:4:2 Makkot 18b:8', '12:4:2 Menachot 18b:2', '12:4:2 Menachot 103b:18', '12:4:2 Nedarim 73a:3', '12:4:2 Niddah 66b:4', '15:3:3 Bava Metzia 104a:10-11', '15:3:9 Bava Metzia 39a:1', '15:5:3 Nazir 20b:1', '15:5:4 Sanhedrin 30b:26', '15:5:4 Sanhedrin 41a:18-19', '15:6:2 Sotah 47b:9', '16:6:4 Gittin 28a:2', '16:9:2 Kiddushin 73b:10']);
  });

  it('gives him no mark on a link that Sefaria or another commentary has, and leaves no whole page', () => {
    const wholes = new Set([...yevamot.reanchored.map((r) => r.from), ...yevamot.dropped.map((d) => d.bavli)].filter((r) => / \d+[ab]:1-\d+$/.test(r)));
    expect(wholes.size).toBeGreaterThan(100);
    for (const [key, found] of links) {
      if (!key.includes(`|${JTY} `)) continue;
      expect(wholes.has(key.split('|')[0]!), key).toBe(false);
      for (const e of found) expect(marks(e), e.id).not.toContain('guggenheimer');
    }
  });
});

describe('Yerushalmi Ketubot and other Bavli tractates, in detail (D-111)', () => {
  const JTK = 'Jerusalem Talmud Ketubot';
  const page = (r: string) => r.split(':')[0]!;

  it('moves a link to the page or the segment that has the matter', () => {
    expect(ketubot.reanchored.filter((r) => page(r.from) !== page(r.to)).map((r) => `${r.yerushalmi.split(' ').at(-1)} ${page(r.from)} -> ${r.to}`)).toEqual(['1:1:4 Beitzah 3a -> Beitzah 3b:6', '13:2:6 Nedarim 35b -> Nedarim 35a:4-7', '13:7:2 Bava Kamma 80b -> Bava Kamma 81b:12']);
    expect(ketubot.reanchored.filter((r) => r.toYerushalmi).map((r) => `${r.yerushalmi.split(' ').at(-1)} -> ${r.toYerushalmi!.split(' ').at(-1)} ${r.to}`).sort()).toEqual(['4:4:7 -> 4:4:8 Sanhedrin 9b:5-6']);
  });

  it('has his own pairs only where Sefaria has none, two of them with Bavli Berakhot', () => {
    expect(ketubot.berakhot).toEqual([]);
    expect(ketubot.added.map((a) => `${a.yerushalmi.split(' ').at(-1)} ${a.bavli}`)).toEqual(['1:1:16 Kiddushin 45b:5', '1:1:16 Yevamot 107a:11', '1:3:2 Chagigah 15a:1', '1:10:5 Niddah 18a:13', '2:1:4 Bava Metzia 3a:2', '2:1:4 Bava Metzia 3a:14', '2:4:6 Sanhedrin 30b:9-10', '2:6:3 Berakhot 63a:23', '3:1:6 Makkot 13b:9', '3:6:3 Sanhedrin 66b:13', '3:10:2 Bava Kamma 27a:2', '3:10:2 Bava Kamma 40a:7', '3:10:2 Berakhot 47b:16-17', '4:1:6 Kiddushin 16b:14', '4:2:3 Kiddushin 16b:14', '4:4:4 Kiddushin 19a:9-11', '4:4:12 Sanhedrin 42b:1', '4:12:2 Bava Batra 126a:7', '5:5:3 Bava Metzia 16b:1', '6:1:3 Kiddushin 23b:6', '6:1:3 Nedarim 88b:5-6', '6:6:3 Nedarim 39b:17', '7:6:7 Yevamot 25a:1', '7:9:3 Bava Batra 80b:17', '7:9:3 Sukkah 37a:4', '7:9:3 Taanit 25b:3', '8:10:3 Arakhin 23b:8-9', '8:10:3 Pesachim 31a:1', '9:1:2 Bava Batra 43a:2', '9:1:2 Bava Batra 49a:6-7', '9:1:12 Bava Batra 137a:2-6', '9:5:3 Bava Metzia 29b:12', '9:5:3 Bava Metzia 36a:13', '9:5:3 Bava Metzia 36b:8', '9:7:5 Shevuot 48a:8', '9:7:7 Gittin 50a:9-12', '9:10:4 Bava Metzia 17a:14', '10:1:6 Bava Metzia 13b:7', '11:1:5 Bava Batra 175a:9', '11:1:5 Gittin 13a:7', '11:1:5 Gittin 15a:5', '11:2:4 Gittin 35a:13', '11:4:2 Bava Metzia 56b:2', '11:4:2 Bava Metzia 57a:4-5', '12:2:3 Bava Batra 144a:6']);
  });

  it('gives him no mark on a link that Sefaria or another commentary has, and leaves no whole page', () => {
    const wholes = new Set([...ketubot.reanchored.map((r) => r.from), ...ketubot.dropped.map((d) => d.bavli)].filter((r) => / \d+[ab]:1-\d+$/.test(r)));
    expect(wholes.size).toBeGreaterThan(60);
    for (const [key, found] of links) {
      if (!key.includes(`|${JTK} `)) continue;
      expect(wholes.has(key.split('|')[0]!), key).toBe(false);
      for (const e of found) expect(marks(e), e.id).not.toContain('guggenheimer');
    }
  });
});

describe('Yerushalmi Nedarim and other Bavli tractates, in detail (D-112)', () => {
  const JTN = 'Jerusalem Talmud Nedarim';
  const page = (r: string) => r.split(':')[0]!;

  it('moves a link to the page or the segment that has the matter', () => {
    expect(nedarim.reanchored.filter((r) => page(r.from) !== page(r.to)).map((r) => `${r.yerushalmi.split(' ').at(-1)} ${page(r.from)} -> ${r.to}`)).toEqual(['6:8:5 Sanhedrin 11b -> Sanhedrin 12a:2-4']);
    expect(nedarim.berakhot.filter((r) => r.toYerushalmi).map((r) => `${r.yerushalmi.split(' ').at(-1)} -> ${r.toYerushalmi!.split(' ').at(-1)} ${r.to}`)).toEqual(['6:2:1 -> 6:2:2 Berakhot 37a:4']);
  });

  it('keeps the seven Sefaria links to Bavli Berakhot under its name, and adds his own pairs only where Sefaria has none', () => {
    expect(nedarim.berakhot).toHaveLength(7);
    expect(nedarim.added.map((a) => `${a.yerushalmi.split(' ').at(-1)} ${a.bavli}`)).toEqual(['3:2:6 Shevuot 29a:7', '4:2:6 Shevuot 22b:1-2', '5:4:3 Bava Batra 8a:14', '5:4:3 Sanhedrin 112a:9', '5:4:4 Yoma 86b:14', '6:8:6 Sanhedrin 12b:1-2', '8:1:6 Taanit 12a:1', '11:4:2 Ketubot 59a:4-7', '11:8:2 Kiddushin 23b:6-8']);
  });

  it('gives him no mark on a link that Sefaria or another commentary has, and leaves no whole page', () => {
    const wholes = new Set([...nedarim.reanchored.map((r) => r.from), ...nedarim.dropped.map((d) => d.bavli)].filter((r) => / \d+[ab]:1-\d+$/.test(r)));
    expect(wholes.size).toBeGreaterThan(60);
    for (const [key, found] of links) {
      if (!key.includes(`|${JTN} `)) continue;
      expect(wholes.has(key.split('|')[0]!), key).toBe(false);
      for (const e of found) expect(marks(e), e.id).not.toContain('guggenheimer');
    }
  });
});

describe('Yerushalmi Shabbat and Bavli Berakhot (D-088)', () => {
  it('opens the reverse entry of such a link from the live halakha', async () => {
    const asked: unknown[] = [];
    const repo = {
      getParallelsForSection: async (talmud: string, sectionId: string, tractate: string) => {
        asked.push([talmud, sectionId, tractate]);
        return result.liveEntries.filter((e) => e.sourceRef.book === JT && e.sourceRef.sectionId === sectionId);
      },
    };
    const service = new ParallelService(repo as never, { hiddenProvenance: [] });
    const e = result.entries.find((x) => x.targetRef.canonicalRef === `${JT} 8:1:6`)!;
    expect((await service.getReverse(e))?.id).toBe(e.reverseId);
    expect(asked).toEqual([['yerushalmi', '8:1', 'shabbat']]);
    expect(byId.get(e.reverseId!)!.targetRef.canonicalRef).toBe('Berakhot 55a:6');
  });
});
