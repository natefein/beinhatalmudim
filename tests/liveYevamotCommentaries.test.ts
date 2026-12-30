// Mareh HaPanim and Tosefta Kifshutah on Yevamot, read comment by comment (D-110): every comment is settled, every pair and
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
const JT = 'Jerusalem Talmud Yevamot';
const EXACT = / (\d+[ab]|\d+:\d+):\d+(-\d+)?$/;
/** Links from Yevamot (both Talmuds) to the Tosefta: the same number as before D-110. */
const TOSEFTA_LINKS = 617;
/** Yefeh Einayim on Yevamot (both Talmuds): his own entries, and those with his mark as well. The same as before D-110. */
const YEFEH_EINAYIM = { own: 4, all: 13 };

const mhp = readLiveMhpReviewed(RAW).find((f) => f.lists.tractate === 'yevamot')!;
const tk = readLiveTkReviewed(RAW).find((f) => f.lists.tractate === 'yevamot')!;
const LISTS = [
  {
    ...mhp,
    name: 'mareh-hapanim',
    title: `Mareh HaPanim on ${JT}`,
    comments: 231,
    comment: /^(1[0-6]|[1-9]):\d+:\d+:\d+$/,
    codes: MHP_REJECT_CODES as readonly string[],
    plain: MHP_PLAIN_CODES,
    counts: { pairs: 25, reanchored: 0, corroborated: 67, corroboratedTosefta: 0, rejected: 140, deferred: 0 },
  },
  {
    ...tk,
    name: 'tosefta-kifshutah',
    title: 'Tosefta Kifshutah on Yevamot',
    comments: 284,
    comment: /^(1[0-4]|[1-9]):\d+:\d+$/,
    codes: TK_REJECT_CODES as readonly string[],
    plain: new Set<string>(),
    counts: { pairs: 47, reanchored: 0, corroborated: 78, corroboratedTosefta: 37, rejected: 144, deferred: 0 },
  },
] as const;

let result: BuildResult;
let all: ParallelEntry[];

beforeAll(() => {
  result = buildData({ rawDir: RAW });
  all = [...result.entries, ...result.liveEntries];
});

const mark = (e: ParallelEntry, name: string) => e.alsoAttestedBy?.find((a) => a.source === name);
const onYevamot = (e: ParallelEntry) => e.sourceRef.book === 'Yevamot' || e.sourceRef.book === JT;
const pairOf = (p: { bavli: string; yerushalmi: string }) => [
  all.find((e) => e.sourceRef.canonicalRef === p.yerushalmi && e.targetRef.canonicalRef === p.bavli),
  all.find((e) => e.sourceRef.canonicalRef === p.bavli && e.targetRef.canonicalRef === p.yerushalmi),
];

describe.each(LISTS)('$title (D-110)', ({ source, lists, name, title, comments, comment, codes, plain, counts }) => {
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

describe('Yevamot after both commentaries (D-110)', () => {
  it('keeps every Yefeh Einayim entry and mark, adds no Tosefta link, and has six links with Bavli Berakhot', () => {
    expect(result.entries.filter((e) => e.targetRef.book === JT).map((e) => `${e.sourceRef.canonicalRef} <> ${e.targetRef.canonicalRef}`).sort()).toEqual(['Berakhot 10b:22 <> Jerusalem Talmud Yevamot 2:4:3', 'Berakhot 10b:24 <> Jerusalem Talmud Yevamot 2:4:3', 'Berakhot 33a:4 <> Jerusalem Talmud Yevamot 16:3:6', 'Berakhot 47b:16-17 <> Jerusalem Talmud Yevamot 11:6:2', 'Berakhot 63b:24 <> Jerusalem Talmud Yevamot 4:12:3', 'Berakhot 64a:1 <> Jerusalem Talmud Yevamot 4:12:3']);
    const own = result.liveEntries.filter((e) => onYevamot(e) && e.provenance === 'yefeh-einayim').length;
    const marked = result.liveEntries.filter((e) => onYevamot(e) && mark(e, 'yefeh-einayim')).length;
    expect({ own, all: own + marked }).toEqual(YEFEH_EINAYIM);
    expect(result.liveEntries.filter((e) => onYevamot(e) && e.category === 'tosefta')).toHaveLength(TOSEFTA_LINKS);
  });

  it('counts each commentary as a second witness on a link that another one gives', () => {
    for (const [b, y, own, second] of [
      ['Yevamot 41b:9', '4:1:2', 'mareh-hapanim', ['tosefta-kifshutah']],
      ['Yevamot 66a:9-12', '7:1:3', 'mareh-hapanim', ['tosefta-kifshutah']],
      ['Yevamot 85a:11-14', '9:4:9', 'mareh-hapanim', ['tosefta-kifshutah']],
      ['Yevamot 57a:7-10', '8:2:10', 'mareh-hapanim', undefined],
      ['Yevamot 91a:17', '10:2:5', 'tosefta-kifshutah', undefined],
      ['Yevamot 120a:16', '16:3:4', 'guggenheimer', ['mareh-hapanim', 'tosefta-kifshutah']],
      ['Kiddushin 74b:14', '7:5:5', 'tosefta-kifshutah', undefined],
      ['Berakhot 33a:4', '16:3:6', 'tosefta-kifshutah', undefined],
      ['Yevamot 14b:16', '1:6:3', undefined, ['mareh-hapanim', 'tosefta-kifshutah']],
      ['Yevamot 65a:2-4', '6:6:3', undefined, ['mareh-hapanim', 'tosefta-kifshutah']],
    ] as const) {
      for (const x of pairOf({ bavli: b, yerushalmi: `${JT} ${y}` })) expect([x?.provenance, x?.alsoAttestedBy?.map((a) => a.source).sort()], b).toEqual([own, second]);
    }
  });
});
