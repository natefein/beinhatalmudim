// Mareh HaPanim and Tosefta Kifshutah on Taanit, read comment by comment (D-102): every comment is settled, every pair and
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
const JT = 'Jerusalem Talmud Taanit';
const EXACT = / (\d+[ab]|\d+:\d+):\d+(-\d+)?$/;
/** Links from Taanit (both Talmuds) to the Tosefta: the same number as before D-102. */
const TOSEFTA_LINKS = 165;
/** Yefeh Einayim on Taanit (both Talmuds): his own entries, and those with his mark as well. The same as before D-102. */
const YEFEH_EINAYIM = { own: 4, all: 7 };
/** The links between Bavli Berakhot and Yerushalmi Taanit: 26 of Sefaria, 2 that Guggenheimer names, and one that Mareh HaPanim names, and one that no source names. */
const BERAKHOT = [
  `Berakhot 12a:13-15 <> ${JT} 2:3:2`,
  `Berakhot 19a:11 <> ${JT} 3:10:1`,
  `Berakhot 22b:3-5 <> ${JT} 1:6:9`,
  `Berakhot 27b:14 <> ${JT} 4:1:15`,
  `Berakhot 27b:16-22 <> ${JT} 4:1:16`,
  `Berakhot 27b:9-12 <> ${JT} 4:1:14`,
  `Berakhot 28a:9-12 <> ${JT} 4:1:16`,
  `Berakhot 28b:16-17 <> ${JT} 2:2:3`,
  `Berakhot 28b:17-18 <> ${JT} 2:2:4`,
  `Berakhot 28b:17-22 <> ${JT} 2:2:5`,
  `Berakhot 29a:10 <> ${JT} 2:2:8`,
  `Berakhot 29a:12 <> ${JT} 2:2:10`,
  `Berakhot 29a:13 <> ${JT} 2:2:14`,
  `Berakhot 29a:22-24 <> ${JT} 1:1:7`,
  `Berakhot 29a:22-24 <> ${JT} 1:1:8`,
  `Berakhot 29b:2-3 <> ${JT} 1:1:9`,
  `Berakhot 31a:26 <> ${JT} 1:1:10`,
  `Berakhot 31b:27 <> ${JT} 3:4:5`,
  `Berakhot 32a:1-3 <> ${JT} 3:4:5`,
  `Berakhot 32b:8-9 <> ${JT} 4:1:6`,
  `Berakhot 33a:12-13 <> ${JT} 1:1:4`,
  `Berakhot 33b:13 <> ${JT} 3:9:7`,
  `Berakhot 35b:6-7 <> ${JT} 4:2:3`,
  `Berakhot 44a:6 <> ${JT} 4:5:16`,
  `Berakhot 46b:12 <> ${JT} 4:2:14`,
  `Berakhot 48b:2 <> ${JT} 4:5:14`,
  `Berakhot 59a:1 <> ${JT} 1:3:2`,
  `Berakhot 59b:6-7 <> ${JT} 1:3:4`,
  `Berakhot 63a:4-5 <> ${JT} 2:10:2`,
  `Berakhot 9b:26-30 <> ${JT} 2:2:3`,
];

const mhp = readLiveMhpReviewed(RAW).find((f) => f.lists.tractate === 'taanit')!;
const tk = readLiveTkReviewed(RAW).find((f) => f.lists.tractate === 'taanit')!;
const LISTS = [
  {
    ...mhp,
    name: 'mareh-hapanim',
    title: `Mareh HaPanim on ${JT}`,
    comments: 55,
    comment: /^[1-4]:\d+:\d+:\d+$/,
    codes: MHP_REJECT_CODES as readonly string[],
    plain: MHP_PLAIN_CODES,
    counts: { pairs: 6, reanchored: 0, corroborated: 29, corroboratedTosefta: 0, rejected: 21, deferred: 0 },
  },
  {
    ...tk,
    name: 'tosefta-kifshutah',
    title: 'Tosefta Kifshutah on Taanit',
    comments: 98,
    comment: /^[1-3]:\d+:\d+$/,
    codes: TK_REJECT_CODES as readonly string[],
    plain: new Set<string>(),
    counts: { pairs: 14, reanchored: 0, corroborated: 54, corroboratedTosefta: 24, rejected: 25, deferred: 0 },
  },
] as const;

let result: BuildResult;
let all: ParallelEntry[];

beforeAll(() => {
  result = buildData({ rawDir: RAW });
  all = [...result.entries, ...result.liveEntries];
});

const mark = (e: ParallelEntry, name: string) => e.alsoAttestedBy?.find((a) => a.source === name);
const onTaanit = (e: ParallelEntry) => e.sourceRef.book === 'Taanit' || e.sourceRef.book === JT;
const pairOf = (p: { bavli: string; yerushalmi: string }) => [
  all.find((e) => e.sourceRef.canonicalRef === p.yerushalmi && e.targetRef.canonicalRef === p.bavli),
  all.find((e) => e.sourceRef.canonicalRef === p.bavli && e.targetRef.canonicalRef === p.yerushalmi),
];

describe.each(LISTS)('$title (D-102)', ({ source, lists, name, title, comments, comment, codes, plain, counts }) => {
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

describe('Taanit after both commentaries (D-102)', () => {
  it('keeps every Yefeh Einayim entry and mark, adds no Tosefta link, and has 30 links with Bavli Berakhot', () => {
    expect(result.entries.filter((e) => e.targetRef.book === JT).map((e) => `${e.sourceRef.canonicalRef} <> ${e.targetRef.canonicalRef}`).sort()).toEqual(BERAKHOT);
    const own = result.liveEntries.filter((e) => onTaanit(e) && e.provenance === 'yefeh-einayim').length;
    const marked = result.liveEntries.filter((e) => onTaanit(e) && mark(e, 'yefeh-einayim')).length;
    expect({ own, all: own + marked }).toEqual(YEFEH_EINAYIM);
    expect(result.liveEntries.filter((e) => onTaanit(e) && e.category === 'tosefta')).toHaveLength(TOSEFTA_LINKS);
  });

  it('counts each commentary as a second witness on a link that another one gives', () => {
    for (const [b, y, own, second] of [
      ['Taanit 11b:3', '2:1:6', 'mareh-hapanim', ['tosefta-kifshutah']],
      ['Taanit 26b:16-17', '4:1:3', 'mareh-hapanim', undefined],
      ['Taanit 25b:5', '3:4:6', 'tosefta-kifshutah', undefined],
      ['Taanit 6a:9-11', '1:3:2', undefined, ['mareh-hapanim', 'tosefta-kifshutah']],
    ] as const) {
      for (const x of pairOf({ bavli: b, yerushalmi: `${JT} ${y}` })) expect([x?.provenance, x?.alsoAttestedBy?.map((a) => a.source).sort()], b).toEqual([own, second]);
    }
  });
});
