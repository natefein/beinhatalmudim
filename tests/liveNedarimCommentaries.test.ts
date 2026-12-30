// Mareh HaPanim and Tosefta Kifshutah on Nedarim, read comment by comment (D-112): every comment is settled, every pair and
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
const JT = 'Jerusalem Talmud Nedarim';
const EXACT = / (\d+[ab]|\d+:\d+):\d+(-\d+)?$/;
/** Links from Nedarim (both Talmuds) to the Tosefta: the same number as before D-112. */
const TOSEFTA_LINKS = 287;
/** Yefeh Einayim on Nedarim (both Talmuds): his own entries, and those with his mark as well. The same as before D-112. */
const YEFEH_EINAYIM = { own: 6, all: 10 };

const mhp = readLiveMhpReviewed(RAW).find((f) => f.lists.tractate === 'nedarim')!;
const tk = readLiveTkReviewed(RAW).find((f) => f.lists.tractate === 'nedarim')!;
const LISTS = [
  {
    ...mhp,
    name: 'mareh-hapanim',
    title: `Mareh HaPanim on ${JT}`,
    comments: 86,
    comment: /^(1[01]|[1-9]):\d+:\d+:\d+$/,
    codes: MHP_REJECT_CODES as readonly string[],
    plain: MHP_PLAIN_CODES,
    counts: { pairs: 7, reanchored: 0, corroborated: 33, corroboratedTosefta: 2, rejected: 49, deferred: 0 },
  },
  {
    ...tk,
    name: 'tosefta-kifshutah',
    title: 'Tosefta Kifshutah on Nedarim',
    comments: 135,
    comment: /^[1-7]:\d+:\d+$/,
    codes: TK_REJECT_CODES as readonly string[],
    plain: new Set<string>(),
    counts: { pairs: 20, reanchored: 0, corroborated: 51, corroboratedTosefta: 40, rejected: 46, deferred: 0 },
  },
] as const;

let result: BuildResult;
let all: ParallelEntry[];

beforeAll(() => {
  result = buildData({ rawDir: RAW });
  all = [...result.entries, ...result.liveEntries];
});

const mark = (e: ParallelEntry, name: string) => e.alsoAttestedBy?.find((a) => a.source === name);
const onNedarim = (e: ParallelEntry) => e.sourceRef.book === 'Nedarim' || e.sourceRef.book === JT;
const pairOf = (p: { bavli: string; yerushalmi: string }) => [
  all.find((e) => e.sourceRef.canonicalRef === p.yerushalmi && e.targetRef.canonicalRef === p.bavli),
  all.find((e) => e.sourceRef.canonicalRef === p.bavli && e.targetRef.canonicalRef === p.yerushalmi),
];

describe.each(LISTS)('$title (D-112)', ({ source, lists, name, title, comments, comment, codes, plain, counts }) => {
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

describe('Nedarim after both commentaries (D-112)', () => {
  it('keeps every Yefeh Einayim entry and mark, adds no Tosefta link, and has seven links with Bavli Berakhot', () => {
    expect(result.entries.filter((e) => e.targetRef.book === JT).map((e) => `${e.sourceRef.canonicalRef} <> ${e.targetRef.canonicalRef}`).sort()).toEqual([
      'Berakhot 10b:6-8 <> Jerusalem Talmud Nedarim 6:8:8',
      'Berakhot 14a:7-10 <> Jerusalem Talmud Nedarim 8:1:6',
      'Berakhot 35b:16 <> Jerusalem Talmud Nedarim 6:1:3',
      'Berakhot 37a:4 <> Jerusalem Talmud Nedarim 6:2:2',
      'Berakhot 44a:3 <> Jerusalem Talmud Nedarim 6:1:3',
      'Berakhot 63a:23-27 <> Jerusalem Talmud Nedarim 6:8:13',
      'Berakhot 63b:1-3 <> Jerusalem Talmud Nedarim 6:8:13',
    ]);
    const own = result.liveEntries.filter((e) => onNedarim(e) && e.provenance === 'yefeh-einayim').length;
    const marked = result.liveEntries.filter((e) => onNedarim(e) && mark(e, 'yefeh-einayim')).length;
    expect({ own, all: own + marked }).toEqual(YEFEH_EINAYIM);
    expect(result.liveEntries.filter((e) => onNedarim(e) && e.category === 'tosefta')).toHaveLength(TOSEFTA_LINKS);
  });

  it('counts each commentary as a second witness on a link that another one gives', () => {
    for (const [b, y, own, second] of [
      ['Shevuot 20b:2', '1:1:6', 'mareh-hapanim', ['tosefta-kifshutah']],
      ['Nedarim 69a:1', '10:1:4', 'tosefta-kifshutah', ['mareh-hapanim']],
      ['Nedarim 10a:12', '1:2:3', 'guggenheimer', ['mareh-hapanim']],
      ['Nedarim 71a:4-5', '10:1:4', 'guggenheimer', ['tosefta-kifshutah']],
      ['Nedarim 77a:1-4', '10:8:4', 'guggenheimer', ['mareh-hapanim']],
      ['Shevuot 22b:1-2', '4:2:6', 'guggenheimer', ['tosefta-kifshutah']],
      ['Nedarim 46b:1-3', '5:1:2', 'tosefta-kifshutah', undefined],
      ['Berakhot 14a:7-10', '8:1:6', undefined, ['mareh-hapanim']],
      ['Nedarim 29a:3', '3:5:3', undefined, ['mareh-hapanim', 'tosefta-kifshutah']],
      ['Nedarim 82b:1-3', '11:2:3', undefined, ['mareh-hapanim', 'tosefta-kifshutah']],
    ] as const) {
      for (const x of pairOf({ bavli: b, yerushalmi: `${JT} ${y}` })) expect([x?.provenance, x?.alsoAttestedBy?.map((a) => a.source).sort()], b).toEqual([own, second]);
    }
  });
});
