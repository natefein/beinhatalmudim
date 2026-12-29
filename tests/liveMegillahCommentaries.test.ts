// Mareh HaPanim and Tosefta Kifshutah on Megillah, read comment by comment (D-105): every comment is settled, every pair and
// mark is built on both sides with exact lines, no Tosefta link is added (D-052), and
// only references are published (D-081).

import { resolve } from 'node:path';

import { beforeAll, describe, expect, it } from 'vitest';

import { type BuildResult, buildData } from '../scripts/build-berakhot-data';
import { commentaryCredit } from '../scripts/lib/commentaryPairs';
import { MHP_PLAIN_CODES, MHP_REJECT_CODES, readLiveMhpReviewed } from '../scripts/lib/marehHapanimReviewed';
import { TK_REJECT_CODES, readLiveTkReviewed } from '../scripts/lib/toseftaKifshutahReviewed';
import type { ParallelEntry } from '../src/core/types';

const RAW = resolve(__dirname, '..', 'raw');
const JT = 'Jerusalem Talmud Megillah';
const EXACT = / (\d+[ab]|\d+:\d+):\d+(-\d+)?$/;
/** Links from Megillah (both Talmuds) to the Tosefta: the same number as before D-105. */
const TOSEFTA_LINKS = 187;
/** Yefeh Einayim on Megillah (both Talmuds): his own entries, and those with his mark as well. The same as before D-105. */
const YEFEH_EINAYIM = { own: 8, all: 13 };
/** The links between Bavli Berakhot and Yerushalmi Megillah: 10 of Sefaria, and one that Mareh HaPanim names. */
const BERAKHOT = [
  `Berakhot 10b:26 <> ${JT} 1:9:8`,
  `Berakhot 13a:26-31 <> ${JT} 2:1:3`,
  `Berakhot 15a:25 <> ${JT} 2:5:2`,
  `Berakhot 21a:3-6 <> ${JT} 4:1:11`,
  `Berakhot 23a:5-8 <> ${JT} 1:9:8`,
  `Berakhot 25a:13 <> ${JT} 3:1:3`,
  `Berakhot 33b:18 <> ${JT} 4:10:3`,
  `Berakhot 45b:20-21 <> ${JT} 1:9:20`,
  `Berakhot 47a:10-11 <> ${JT} 1:9:20`,
  `Berakhot 48b:7-8 <> ${JT} 4:1:11`,
  `Berakhot 8a:25 <> ${JT} 4:4:2`,
];

const mhp = readLiveMhpReviewed(RAW).find((f) => f.lists.tractate === 'megillah')!;
const tk = readLiveTkReviewed(RAW).find((f) => f.lists.tractate === 'megillah')!;
const LISTS = [
  {
    ...mhp,
    name: 'mareh-hapanim',
    title: `Mareh HaPanim on ${JT}`,
    comments: 106,
    comment: /^[1-4]:\d+:\d+:\d+$/,
    codes: MHP_REJECT_CODES as readonly string[],
    plain: MHP_PLAIN_CODES,
    counts: { pairs: 15, reanchored: 0, corroborated: 55, corroboratedTosefta: 0, rejected: 46, deferred: 0 },
  },
  {
    ...tk,
    name: 'tosefta-kifshutah',
    title: 'Tosefta Kifshutah on Megillah',
    comments: 120,
    comment: /^[1-3]:\d+:\d+$/,
    codes: TK_REJECT_CODES as readonly string[],
    plain: new Set<string>(),
    counts: { pairs: 17, reanchored: 0, corroborated: 56, corroboratedTosefta: 1, rejected: 44, deferred: 0 },
  },
] as const;

let result: BuildResult;
let all: ParallelEntry[];

beforeAll(() => {
  result = buildData({ rawDir: RAW });
  all = [...result.entries, ...result.liveEntries];
});

const mark = (e: ParallelEntry, name: string) => e.alsoAttestedBy?.find((a) => a.source === name);
const onMegillah = (e: ParallelEntry) => e.sourceRef.book === 'Megillah' || e.sourceRef.book === JT;
const pairOf = (p: { bavli: string; yerushalmi: string }) => [
  all.find((e) => e.sourceRef.canonicalRef === p.yerushalmi && e.targetRef.canonicalRef === p.bavli),
  all.find((e) => e.sourceRef.canonicalRef === p.bavli && e.targetRef.canonicalRef === p.yerushalmi),
];

describe.each(LISTS)('$title (D-105)', ({ source, lists, name, title, comments, comment, codes, plain, counts }) => {
  it('settles each comment, with a code for each one that gives no link', () => {
    expect(source.title).toBe(title);
    expect(Object.fromEntries(Object.keys(counts).map((k) => [k, (lists[k as keyof typeof lists] as unknown[]).length]))).toEqual(counts);
    const accepted = new Set([...lists.pairs, ...lists.reanchored, ...lists.corroborated, ...lists.corroboratedTosefta].flatMap((r) => r.comments));
    for (const r of lists.rejected) {
      expect(codes).toContain(r.code);
      if (!plain.has(r.code)) expect(r.reason!.length, r.comment).toBeGreaterThan(15);
      expect(accepted.has(r.comment), r.comment).toBe(false);
    }
    const settled = new Set([...accepted, ...lists.rejected.map((r) => r.comment), ...lists.deferred.map((d) => d.comment)]);
    expect(settled.size).toBe(comments);
    for (const c of settled) expect(c).toMatch(comment);
  });

  it('builds every new pair in both directions, with exact lines on both sides', () => {
    for (const p of lists.pairs) {
      const { ref, url } = commentaryCredit(source, p);
      const [e, back] = pairOf(p);
      expect([e?.reverseId, back?.reverseId], `${p.yerushalmi} -> ${p.bavli}`).toEqual([back?.id, e?.id]);
      for (const x of [e!, back!]) {
        expect([x.provenance, x.provenanceRef, x.provenanceUrl, x.category, x.note, x.sourceAnchor]).toEqual([name, ref, url, 'direct-talmud', null, null]);
        for (const r of [x.sourceRef, x.targetRef]) expect(r.canonicalRef, x.id).toMatch(EXACT);
      }
    }
  });

  it('marks each pair that he confirms on both sides, and each existing Tosefta link', () => {
    for (const p of lists.corroborated) {
      const { ref, url } = commentaryCredit(source, p);
      for (const x of pairOf(p)) expect([x && mark(x, name)?.ref, x && mark(x, name)?.url, x && mark(x, name)?.note], `${p.bavli} <> ${p.yerushalmi}`).toEqual([ref, url, undefined]);
    }
    for (const p of lists.corroboratedTosefta) {
      const found = all.filter((e) => e.sourceRef.canonicalRef === p.talmud && e.targetRef.canonicalRef === p.tosefta);
      expect(found.map((e) => mark(e, name)?.ref), `${p.talmud} -> ${p.tosefta}`).toEqual([commentaryCredit(source, p).ref]);
    }
  });
});

describe('Megillah after both commentaries (D-105)', () => {
  it('keeps every Yefeh Einayim entry and mark, adds no Tosefta link, and has 11 links with Bavli Berakhot', () => {
    expect(result.entries.filter((e) => e.targetRef.book === JT).map((e) => `${e.sourceRef.canonicalRef} <> ${e.targetRef.canonicalRef}`).sort()).toEqual(BERAKHOT);
    const own = result.liveEntries.filter((e) => onMegillah(e) && e.provenance === 'yefeh-einayim').length;
    const marked = result.liveEntries.filter((e) => onMegillah(e) && mark(e, 'yefeh-einayim')).length;
    expect({ own, all: own + marked }).toEqual(YEFEH_EINAYIM);
    expect(result.liveEntries.filter((e) => onMegillah(e) && e.category === 'tosefta')).toHaveLength(TOSEFTA_LINKS);
  });

  it('counts each commentary as a second witness on a link that another one gives', () => {
    for (const [b, y, own, second] of [
      ['Megillah 2a:19', '1:4:15', 'mareh-hapanim', ['tosefta-kifshutah']],
      ['Megillah 9b:16-17', '1:11:6', 'mareh-hapanim', ['tosefta-kifshutah']],
      ['Megillah 29b:25-28', '3:5:4', 'tosefta-kifshutah', undefined],
      ['Megillah 27b:14-17', '3:1:3', undefined, ['mareh-hapanim']],
      ['Kiddushin 31b:12-13', '4:10:5', 'mareh-hapanim', ['tosefta-kifshutah']],
      ['Megillah 5a:12', '1:4:8', 'guggenheimer', ['tosefta-kifshutah']],
    ] as const) {
      for (const x of pairOf({ bavli: b, yerushalmi: `${JT} ${y}` })) expect([x?.provenance, x?.alsoAttestedBy?.map((a) => a.source).sort()], b).toEqual([own, second]);
    }
  });
});
