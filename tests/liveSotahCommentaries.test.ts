// Mareh HaPanim and Tosefta Kifshutah on Sotah, read comment by comment (D-114): every comment is settled, every pair and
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
const JT = 'Jerusalem Talmud Sotah';
const EXACT = / (\d+[ab]|\d+:\d+):\d+(-\d+)?$/;
/** Links from Sotah (both Talmuds) to the Tosefta: the same number as before D-114. */
const TOSEFTA_LINKS = 361;
/** Yefeh Einayim on Sotah (both Talmuds): his own entries, and those with his mark as well. The same as before D-114. */
const YEFEH_EINAYIM = { own: 1, all: 3 };

const mhp = readLiveMhpReviewed(RAW).find((f) => f.lists.tractate === 'sotah')!;
const tk = readLiveTkReviewed(RAW).find((f) => f.lists.tractate === 'sotah')!;
const LISTS = [
  {
    ...mhp,
    name: 'mareh-hapanim',
    title: `Mareh HaPanim on ${JT}`,
    comments: 187,
    comment: /^[1-9]:\d+:\d+:\d+$/,
    codes: MHP_REJECT_CODES as readonly string[],
    plain: MHP_PLAIN_CODES,
    counts: { pairs: 33, reanchored: 0, corroborated: 50, corroboratedTosefta: 6, rejected: 98, deferred: 0 },
  },
  {
    ...tk,
    name: 'tosefta-kifshutah',
    title: 'Tosefta Kifshutah on Sotah',
    comments: 249,
    comment: /^(?:[1-9]|1[0-5]):\d+:\d+$/,
    codes: TK_REJECT_CODES as readonly string[],
    plain: new Set<string>(),
    counts: { pairs: 8, reanchored: 0, corroborated: 27, corroboratedTosefta: 28, rejected: 187, deferred: 0 },
  },
] as const;

let result: BuildResult;
let all: ParallelEntry[];

beforeAll(() => {
  result = buildData({ rawDir: RAW });
  all = [...result.entries, ...result.liveEntries];
});

const mark = (e: ParallelEntry, name: string) => e.alsoAttestedBy?.find((a) => a.source === name);
const onSotah = (e: ParallelEntry) => e.sourceRef.book === 'Sotah' || e.sourceRef.book === JT;
const pairOf = (p: { bavli: string; yerushalmi: string }) => [
  all.find((e) => e.sourceRef.canonicalRef === p.yerushalmi && e.targetRef.canonicalRef === p.bavli),
  all.find((e) => e.sourceRef.canonicalRef === p.bavli && e.targetRef.canonicalRef === p.yerushalmi),
];

describe.each(LISTS)('$title (D-114)', ({ source, lists, name, title, comments, comment, codes, plain, counts }) => {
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

describe('Sotah after both commentaries (D-114)', () => {
  it('keeps every Yefeh Einayim entry and mark, adds no Tosefta link, and has four links with Bavli Berakhot', () => {
    expect(result.entries.filter((e) => e.targetRef.book === JT).map((e) => `${e.sourceRef.canonicalRef} <> ${e.targetRef.canonicalRef}`).sort()).toEqual([
      'Berakhot 28b:11 <> Jerusalem Talmud Sotah 9:16:3',
      'Berakhot 31b:12 <> Jerusalem Talmud Sotah 3:4:5',
      'Berakhot 50a:12 <> Jerusalem Talmud Sotah 5:4:2',
      'Berakhot 8b:7 <> Jerusalem Talmud Sotah 8:3:3',
    ]);
    const own = result.liveEntries.filter((e) => onSotah(e) && e.provenance === 'yefeh-einayim').length;
    const marked = result.liveEntries.filter((e) => onSotah(e) && mark(e, 'yefeh-einayim')).length;
    expect({ own, all: own + marked }).toEqual(YEFEH_EINAYIM);
    expect(result.liveEntries.filter((e) => onSotah(e) && e.category === 'tosefta')).toHaveLength(TOSEFTA_LINKS);
  });

  it('narrows the two Shabbat Yefeh Einayim links on JT Sotah 1:4:5 without losing his mark', () => {
    for (const [bav, jt] of [
      ['Shabbat 55b:12-13', '1:4:5'],
      ['Shabbat 56a:1-3', '1:4:5'],
    ] as const) {
      for (const x of pairOf({ bavli: bav, yerushalmi: `${JT} ${jt}` })) {
        expect(x?.alsoAttestedBy?.some((a) => a.source === 'yefeh-einayim'), bav).toBe(true);
      }
    }
  });
});
