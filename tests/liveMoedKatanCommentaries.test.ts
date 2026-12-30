// Mareh HaPanim and Tosefta Kifshutah on Moed Katan, read comment by comment (D-106): every comment is settled, every pair and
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
const JT = 'Jerusalem Talmud Moed Katan';
const EXACT = / (\d+[ab]|\d+:\d+):\d+(-\d+)?$/;
/** Links from Moed Katan (both Talmuds) to the Tosefta: the same number as before D-106. */
const TOSEFTA_LINKS = 92;
/** Yefeh Einayim on Moed Katan (both Talmuds): his own entries, and those with his mark as well. The same as before D-106. */
const YEFEH_EINAYIM = { own: 1, all: 3 };
/** The links between Bavli Berakhot and Yerushalmi Moed Katan: 7, all of Sefaria. */
const BERAKHOT = [
  `Berakhot 11a:10 <> ${JT} 3:5:16`,
  `Berakhot 16b:3 <> ${JT} 3:5:16`,
  `Berakhot 17b:17 <> ${JT} 3:5:9`,
  `Berakhot 19a:12 <> ${JT} 3:1:9`,
  `Berakhot 19a:7-11 <> ${JT} 3:1:8`,
  `Berakhot 19a:9-10 <> ${JT} 3:1:10`,
  `Berakhot 8b:7 <> ${JT} 3:1:12`,
];

const mhp = readLiveMhpReviewed(RAW).find((f) => f.lists.tractate === 'moed-katan')!;
const tk = readLiveTkReviewed(RAW).find((f) => f.lists.tractate === 'moed-katan')!;
const LISTS = [
  {
    ...mhp,
    name: 'mareh-hapanim',
    title: `Mareh HaPanim on ${JT}`,
    comments: 49,
    comment: /^[1-3]:\d+:\d+:\d+$/,
    codes: MHP_REJECT_CODES as readonly string[],
    plain: MHP_PLAIN_CODES,
    counts: { pairs: 8, reanchored: 0, corroborated: 13, corroboratedTosefta: 0, rejected: 28, deferred: 0 },
  },
  {
    ...tk,
    name: 'tosefta-kifshutah',
    title: 'Tosefta Kifshutah on Moed Katan',
    comments: 67,
    comment: /^[12]:\d+:\d+$/,
    codes: TK_REJECT_CODES as readonly string[],
    plain: new Set<string>(),
    counts: { pairs: 6, reanchored: 0, corroborated: 23, corroboratedTosefta: 2, rejected: 38, deferred: 0 },
  },
] as const;

let result: BuildResult;
let all: ParallelEntry[];

beforeAll(() => {
  result = buildData({ rawDir: RAW });
  all = [...result.entries, ...result.liveEntries];
});

const mark = (e: ParallelEntry, name: string) => e.alsoAttestedBy?.find((a) => a.source === name);
const onMoedKatan = (e: ParallelEntry) => e.sourceRef.book === 'Moed Katan' || e.sourceRef.book === JT;
const pairOf = (p: { bavli: string; yerushalmi: string }) => [
  all.find((e) => e.sourceRef.canonicalRef === p.yerushalmi && e.targetRef.canonicalRef === p.bavli),
  all.find((e) => e.sourceRef.canonicalRef === p.bavli && e.targetRef.canonicalRef === p.yerushalmi),
];

describe.each(LISTS)('$title (D-106)', ({ source, lists, name, title, comments, comment, codes, plain, counts }) => {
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

describe('Moed Katan after both commentaries (D-106)', () => {
  it('keeps every Yefeh Einayim entry and mark, adds no Tosefta link, and has 7 links with Bavli Berakhot', () => {
    expect(result.entries.filter((e) => e.targetRef.book === JT).map((e) => `${e.sourceRef.canonicalRef} <> ${e.targetRef.canonicalRef}`).sort()).toEqual(BERAKHOT);
    const own = result.liveEntries.filter((e) => onMoedKatan(e) && e.provenance === 'yefeh-einayim').length;
    const marked = result.liveEntries.filter((e) => onMoedKatan(e) && mark(e, 'yefeh-einayim')).length;
    expect({ own, all: own + marked }).toEqual(YEFEH_EINAYIM);
    expect(result.liveEntries.filter((e) => onMoedKatan(e) && e.category === 'tosefta')).toHaveLength(TOSEFTA_LINKS);
  });

  it('counts each commentary as a second witness on a link that another one gives', () => {
    for (const [b, y, own, second] of [
      ['Moed Katan 12a:18', '2:2:3', 'mareh-hapanim', undefined],
      ['Moed Katan 8b:5', '1:6:3', undefined, ['mareh-hapanim', 'tosefta-kifshutah']],
      ['Moed Katan 5a:5-9', '1:2:3', undefined, ['tosefta-kifshutah']],
      ['Moed Katan 20a:2-5', '3:5:5', undefined, ['tosefta-kifshutah']],
      ['Ketubot 4a:7', '3:5:28', 'tosefta-kifshutah', undefined],
      ['Moed Katan 28a:23', '3:5:20', 'guggenheimer', undefined],
      ['Moed Katan 14a:11', '3:1:3', undefined, ['tosefta-kifshutah']],
    ] as const) {
      for (const x of pairOf({ bavli: b, yerushalmi: `${JT} ${y}` })) expect([x?.provenance, x?.alsoAttestedBy?.map((a) => a.source).sort()], b).toEqual([own, second]);
    }
  });
});
