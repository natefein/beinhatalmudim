// Mareh HaPanim and Tosefta Kifshutah on Nazir, read comment by comment (D-113): every comment is settled, every pair and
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
const JT = 'Jerusalem Talmud Nazir';
const EXACT = / (\d+[ab]|\d+:\d+):\d+(-\d+)?$/;
/** Links from Nazir (both Talmuds) to the Tosefta: the same number as before D-113. */
const TOSEFTA_LINKS = 303;
/** Yefeh Einayim on Nazir (both Talmuds): his own entries, and those with his mark as well. The same as before D-113. */
const YEFEH_EINAYIM = { own: 0, all: 1 };

const mhp = readLiveMhpReviewed(RAW).find((f) => f.lists.tractate === 'nazir')!;
const tk = readLiveTkReviewed(RAW).find((f) => f.lists.tractate === 'nazir')!;
const LISTS = [
  {
    ...mhp,
    name: 'mareh-hapanim',
    title: `Mareh HaPanim on ${JT}`,
    comments: 157,
    comment: /^[1-9]:\d+:\d+:\d+$/,
    codes: MHP_REJECT_CODES as readonly string[],
    plain: MHP_PLAIN_CODES,
    counts: { pairs: 23, reanchored: 0, corroborated: 61, corroboratedTosefta: 0, rejected: 78, deferred: 0 },
  },
  {
    ...tk,
    name: 'tosefta-kifshutah',
    title: 'Tosefta Kifshutah on Nazir',
    comments: 120,
    comment: /^[1-6]:\d+:\d+$/,
    codes: TK_REJECT_CODES as readonly string[],
    plain: new Set<string>(),
    counts: { pairs: 23, reanchored: 0, corroborated: 37, corroboratedTosefta: 0, rejected: 62, deferred: 0 },
  },
] as const;

let result: BuildResult;
let all: ParallelEntry[];

beforeAll(() => {
  result = buildData({ rawDir: RAW });
  all = [...result.entries, ...result.liveEntries];
});

const mark = (e: ParallelEntry, name: string) => e.alsoAttestedBy?.find((a) => a.source === name);
const onNazir = (e: ParallelEntry) => e.sourceRef.book === 'Nazir' || e.sourceRef.book === JT;
const pairOf = (p: { bavli: string; yerushalmi: string }) => [
  all.find((e) => e.sourceRef.canonicalRef === p.yerushalmi && e.targetRef.canonicalRef === p.bavli),
  all.find((e) => e.sourceRef.canonicalRef === p.bavli && e.targetRef.canonicalRef === p.yerushalmi),
];

describe.each(LISTS)('$title (D-113)', ({ source, lists, name, title, comments, comment, codes, plain, counts }) => {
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

describe('Nazir after both commentaries (D-113)', () => {
  it('keeps every Yefeh Einayim entry and mark, adds no Tosefta link, and has four links with Bavli Berakhot', () => {
    expect(result.entries.filter((e) => e.targetRef.book === JT).map((e) => `${e.sourceRef.canonicalRef} <> ${e.targetRef.canonicalRef}`).sort()).toEqual([
      'Berakhot 19b:3-4 <> Jerusalem Talmud Nazir 7:1:15',
      'Berakhot 19b:9-11 <> Jerusalem Talmud Nazir 7:1:15',
      'Berakhot 36b:8 <> Jerusalem Talmud Nazir 6:2:3',
      'Berakhot 48a:5-7 <> Jerusalem Talmud Nazir 5:3:4',
    ]);
    const own = result.liveEntries.filter((e) => onNazir(e) && e.provenance === 'yefeh-einayim').length;
    const marked = result.liveEntries.filter((e) => onNazir(e) && mark(e, 'yefeh-einayim')).length;
    expect({ own, all: own + marked }).toEqual(YEFEH_EINAYIM);
    expect(result.liveEntries.filter((e) => onNazir(e) && e.category === 'tosefta')).toHaveLength(TOSEFTA_LINKS);
  });

  it('counts each commentary as a second witness on a link that another one gives', () => {
    for (const [b, y, own, second] of [
      ['Nazir 12b:8-9', '2:6:2', 'mareh-hapanim', ['tosefta-kifshutah']],
      ['Nazir 6b:4', '3:4:2', 'mareh-hapanim', ['tosefta-kifshutah']],
      ['Nedarim 9b:5-7', '1:5:4', 'mareh-hapanim', ['tosefta-kifshutah']],
      ['Nazir 17a:2', '2:9:2', 'tosefta-kifshutah', ['guggenheimer']],
      ['Nazir 29b:3', '4:6:3', 'tosefta-kifshutah', ['guggenheimer']],
      ['Nazir 7a:8', '1:4:3', 'guggenheimer', ['mareh-hapanim', 'tosefta-kifshutah']],
      ['Bava Batra 164b:10', '1:2:3', 'guggenheimer', ['tosefta-kifshutah']],
      ['Berakhot 48a:5-7', '5:3:4', undefined, ['mareh-hapanim']],
      ['Nazir 8b:1', '1:2:7', undefined, ['mareh-hapanim', 'tosefta-kifshutah']],
      ['Nazir 4b:3', '1:2:10', undefined, ['mareh-hapanim', 'tosefta-kifshutah']],
    ] as const) {
      for (const x of pairOf({ bavli: b, yerushalmi: `${JT} ${y}` })) expect([x?.provenance, x?.alsoAttestedBy?.map((a) => a.source).sort()], b).toEqual([own, second]);
    }
  });
});
