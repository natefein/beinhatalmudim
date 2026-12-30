// Mareh HaPanim and Tosefta Kifshutah on Eruvin, read comment by comment (D-097): every comment is settled, every pair and
// mark is built on both sides with exact lines, the guarded pairs stay as they were, no Tosefta link is added (D-052), and
// only references are published (D-081).

import { resolve } from 'node:path';

import { beforeAll, describe, expect, it } from 'vitest';

import { type BuildResult, buildData } from '../scripts/build-berakhot-data';
import { commentaryCredit } from '../scripts/lib/commentaryPairs';
import { MHP_PLAIN_CODES, MHP_REJECT_CODES, readLiveMhpReviewed } from '../scripts/lib/marehHapanimReviewed';
import { TK_REJECT_CODES, readLiveTkReviewed } from '../scripts/lib/toseftaKifshutahReviewed';
import type { ParallelEntry } from '../src/core/types';

const RAW = resolve(__dirname, '..', 'raw');
const JT = 'Jerusalem Talmud Eruvin';
const EXACT = / (\d+[ab]|\d+:\d+):\d+(-\d+)?$/;
/** Links from Eruvin (both Talmuds) to the Tosefta: the same number as before D-097. */
const TOSEFTA_LINKS = 496;
/** Yefeh Einayim on Eruvin (both Talmuds): his own entries, and those with his mark as well. The same as before D-097. */
const YEFEH_EINAYIM = { own: 10, all: 15 };
/** The links between Bavli Berakhot and Yerushalmi Eruvin: the same as after D-096. */
const BERAKHOT = ['Berakhot 35b:16 <> ' + JT + ' 3:1:8', 'Berakhot 44a:3 <> ' + JT + ' 3:1:8', 'Berakhot 54b:4 <> ' + JT + ' 3:4:5', 'Berakhot 64a:7-8 <> ' + JT + ' 5:1:4'];

const mhp = readLiveMhpReviewed(RAW).find((f) => f.lists.tractate === 'eruvin')!;
const tk = readLiveTkReviewed(RAW).find((f) => f.lists.tractate === 'eruvin')!;
const LISTS = [
  {
    ...mhp,
    name: 'mareh-hapanim',
    title: `Mareh HaPanim on ${JT}`,
    comments: 212,
    comment: /^([1-9]|10):\d+:\d+:\d+$/,
    codes: MHP_REJECT_CODES as readonly string[],
    plain: MHP_PLAIN_CODES,
    counts: { pairs: 38, reanchored: 0, corroborated: 96, corroboratedTosefta: 0, rejected: 88, deferred: 0 },
  },
  {
    ...tk,
    name: 'tosefta-kifshutah',
    title: 'Tosefta Kifshutah on Eruvin',
    comments: 286,
    comment: /^[1-8]:\d+:\d+$/,
    codes: TK_REJECT_CODES as readonly string[],
    plain: new Set<string>(),
    counts: { pairs: 14, reanchored: 0, corroborated: 95, corroboratedTosefta: 32, rejected: 149, deferred: 0 },
  },
] as const;

let result: BuildResult;
let all: ParallelEntry[];

beforeAll(() => {
  result = buildData({ rawDir: RAW });
  all = [...result.entries, ...result.liveEntries];
});

const mark = (e: ParallelEntry, name: string) => e.alsoAttestedBy?.find((a) => a.source === name);
const onEruvin = (e: ParallelEntry) => e.sourceRef.book === 'Eruvin' || e.sourceRef.book === JT;
const pairOf = (p: { bavli: string; yerushalmi: string }) => [
  all.find((e) => e.sourceRef.canonicalRef === p.yerushalmi && e.targetRef.canonicalRef === p.bavli),
  all.find((e) => e.sourceRef.canonicalRef === p.bavli && e.targetRef.canonicalRef === p.yerushalmi),
];

describe.each(LISTS)('$title (D-097)', ({ source, lists, name, title, comments, comment, codes, plain, counts }) => {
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

describe('Eruvin after both commentaries (D-097)', () => {
  it('keeps the links with Bavli Berakhot, every Yefeh Einayim entry and mark, and adds no Tosefta link', () => {
    expect(result.entries.filter((e) => e.targetRef.book === JT).map((e) => `${e.sourceRef.canonicalRef} <> ${e.targetRef.canonicalRef}`).sort()).toEqual(BERAKHOT);
    const own = result.liveEntries.filter((e) => onEruvin(e) && e.provenance === 'yefeh-einayim').length;
    const marked = result.liveEntries.filter((e) => onEruvin(e) && mark(e, 'yefeh-einayim')).length;
    expect({ own, all: own + marked }).toEqual(YEFEH_EINAYIM);
    expect(result.liveEntries.filter((e) => onEruvin(e) && e.category === 'tosefta')).toHaveLength(TOSEFTA_LINKS);
  });

  it('counts each commentary as a second witness on a link that the other one gives', () => {
    for (const [b, y] of [['Eruvin 73a:1', '6:7:2'], ['Gittin 60b:7-8', '6:7:5'], ['Eruvin 73b:11', '6:8:2'], ['Eruvin 85b:17', '6:8:10']] as const) {
      for (const x of pairOf({ bavli: b, yerushalmi: `${JT} ${y}` })) expect([x?.provenance, x?.alsoAttestedBy?.map((a) => a.source)], b).toEqual(['mareh-hapanim', ['tosefta-kifshutah']]);
    }
  });

  it('builds 1:3:3 with 14a:7-8, since Mareh HaPanim names it, and leaves no comment waiting for a page', () => {
    for (const x of pairOf({ bavli: 'Eruvin 14a:7-8', yerushalmi: `${JT} 1:3:3` })) expect([x?.provenance, x?.provenanceRef]).toEqual(['mareh-hapanim', `Mareh HaPanim on ${JT} 1:3:3:1`]);
    expect([...mhp.lists.deferred, ...tk.lists.deferred].map((d) => [d.comment, d.yerushalmi, d.needs])).toEqual([]);
  });

  it('keeps the guarded pairs, credits the four parallels of D-107 to no commentary, and leaves out Bavli 18a:8, one line after a link that is already there', () => {
    for (const x of pairOf({ bavli: 'Eruvin 88a:9', yerushalmi: `${JT} 8:3:2` })) expect(x?.provenance ?? 'sefaria').toBe('sefaria');
    for (const [b, y] of [['55b:15', '3:4:5'], ['39b:5-6', '3:9:2'], ['51a:17-18', '4:8:2'], ['89a:14-16', '9:1:3']]) {
      for (const x of pairOf({ bavli: `Eruvin ${b}`, yerushalmi: `${JT} ${y}` })) expect([x?.provenance, x?.alsoAttestedBy], y).toEqual(['text-comparison', undefined]);
    }
    expect(pairOf({ bavli: 'Eruvin 18a:8', yerushalmi: `${JT} 2:4:4` })).toEqual([undefined, undefined]);
    for (const x of pairOf({ bavli: 'Eruvin 18a:7', yerushalmi: `${JT} 2:4:4` })) expect(x).toBeDefined();
  });
});
