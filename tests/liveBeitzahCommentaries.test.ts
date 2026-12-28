// Mareh HaPanim and Tosefta Kifshutah on Beitzah, read comment by comment (D-100): every comment is settled, every pair and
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
const JT = 'Jerusalem Talmud Beitzah';
const EXACT = / (\d+[ab]|\d+:\d+):\d+(-\d+)?$/;
/** Links from Beitzah (both Talmuds) to the Tosefta: the same number as before D-100. */
const TOSEFTA_LINKS = 273;
/** Yefeh Einayim on Beitzah (both Talmuds): his own entries, and those with his mark as well. The same as before D-100. */
const YEFEH_EINAYIM = { own: 8, all: 24 };
/** The two links between Bavli Berakhot and Yerushalmi Beitzah: Sefaria’s to 60a:27 (D-102), and the one that Guggenheimer names. */
const BERAKHOT = [`Berakhot 19a:12 <> ${JT} 2:7:3`, `Berakhot 60a:27 <> ${JT} 1:7:2`];

const mhp = readLiveMhpReviewed(RAW).find((f) => f.lists.tractate === 'beitzah')!;
const tk = readLiveTkReviewed(RAW).find((f) => f.lists.tractate === 'beitzah')!;
const LISTS = [
  {
    ...mhp,
    name: 'mareh-hapanim',
    title: `Mareh HaPanim on ${JT}`,
    comments: 92,
    comment: /^[1-5]:\d+:\d+:\d+$/,
    codes: MHP_REJECT_CODES as readonly string[],
    plain: MHP_PLAIN_CODES,
    counts: { pairs: 9, reanchored: 0, corroborated: 52, corroboratedTosefta: 0, rejected: 35, deferred: 0 },
  },
  {
    ...tk,
    name: 'tosefta-kifshutah',
    title: 'Tosefta Kifshutah on Beitzah',
    comments: 161,
    comment: /^[1-4]:\d+:\d+$/,
    codes: TK_REJECT_CODES as readonly string[],
    plain: new Set<string>(),
    counts: { pairs: 15, reanchored: 1, corroborated: 81, corroboratedTosefta: 30, rejected: 60, deferred: 0 },
  },
] as const;

let result: BuildResult;
let all: ParallelEntry[];

beforeAll(() => {
  result = buildData({ rawDir: RAW });
  all = [...result.entries, ...result.liveEntries];
});

const mark = (e: ParallelEntry, name: string) => e.alsoAttestedBy?.find((a) => a.source === name);
const onBeitzah = (e: ParallelEntry) => e.sourceRef.book === 'Beitzah' || e.sourceRef.book === JT;
const pairOf = (p: { bavli: string; yerushalmi: string }) => [
  all.find((e) => e.sourceRef.canonicalRef === p.yerushalmi && e.targetRef.canonicalRef === p.bavli),
  all.find((e) => e.sourceRef.canonicalRef === p.bavli && e.targetRef.canonicalRef === p.yerushalmi),
];

describe.each(LISTS)('$title (D-100)', ({ source, lists, name, title, comments, comment, codes, plain, counts }) => {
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

describe('Beitzah after both commentaries (D-100)', () => {
  it('keeps every Yefeh Einayim entry and mark, adds no Tosefta link, and has two links with Bavli Berakhot', () => {
    expect(result.entries.filter((e) => e.targetRef.book === JT).map((e) => `${e.sourceRef.canonicalRef} <> ${e.targetRef.canonicalRef}`).sort()).toEqual(BERAKHOT);
    const own = result.liveEntries.filter((e) => onBeitzah(e) && e.provenance === 'yefeh-einayim').length;
    const marked = result.liveEntries.filter((e) => onBeitzah(e) && mark(e, 'yefeh-einayim')).length;
    expect({ own, all: own + marked }).toEqual(YEFEH_EINAYIM);
    expect(result.liveEntries.filter((e) => onBeitzah(e) && e.category === 'tosefta')).toHaveLength(TOSEFTA_LINKS);
  });

  it('counts each commentary as a second witness on a link that another one gives', () => {
    for (const [b, y, own, second] of [
      ['28a:2', '3:6:3', 'mareh-hapanim', ['tosefta-kifshutah']],
      ['23a:14', '2:8:5', 'mareh-hapanim', ['tosefta-kifshutah']],
      ['40a:17', '4:1:5', 'mareh-hapanim', ['tosefta-kifshutah']],
      ['8a:8', '1:3:4', 'guggenheimer', ['tosefta-kifshutah']],
      ['16b:2-4', '2:1:7', 'guggenheimer', ['mareh-hapanim', 'tosefta-kifshutah']],
      ['37b:1-2', '5:3:2', 'tosefta-kifshutah', ['mareh-hapanim']],
    ] as const) {
      for (const x of pairOf({ bavli: `Beitzah ${b}`, yerushalmi: `${JT} ${y}` })) expect([x?.provenance, x?.alsoAttestedBy?.map((a) => a.source).sort()], b).toEqual([own, second]);
    }
  });
});

describe('the pages that waited for a fetch (D-100)', () => {
  it('gives Mareh HaPanim his pairs on Bava Batra 20a and Arakhin 28b', () => {
    for (const [t, c, b, y] of [
      ['Eruvin', '7:1:1:1', 'Bava Batra 20a:2-4', '7:1:2'],
      ['Sukkah', '5:8:6:1', 'Arakhin 28b:4', '5:8:6'],
    ] as const) {
      const found = pairOf({ bavli: b, yerushalmi: `Jerusalem Talmud ${t} ${y}` });
      for (const x of found) expect([x?.provenance, x?.provenanceRef], b).toEqual(['mareh-hapanim', `Mareh HaPanim on Jerusalem Talmud ${t} ${c}`]);
      expect(found[0]!.reverseId).toBe(found[1]!.id);
    }
  });

  it('puts the question on the frequent and the holy on Zevachim 90b, where it is asked', () => {
    const JY = 'Jerusalem Talmud Yoma 7:2:2';
    for (const x of pairOf({ bavli: 'Zevachim 90b:14', yerushalmi: JY })) expect(x).toBeDefined();
    expect(pairOf({ bavli: 'Zevachim 91a:4', yerushalmi: JY })).toEqual([undefined, undefined]);
  });
});
