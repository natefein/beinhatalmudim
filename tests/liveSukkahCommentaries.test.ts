// Mareh HaPanim and Tosefta Kifshutah on Sukkah, read comment by comment (D-099): every comment is settled, every pair and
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
const JT = 'Jerusalem Talmud Sukkah';
const EXACT = / (\d+[ab]|\d+:\d+):\d+(-\d+)?$/;
/** Links from Sukkah (both Talmuds) to the Tosefta: the same number as before D-099. */
const TOSEFTA_LINKS = 206;
/** Yefeh Einayim on Sukkah (both Talmuds): his own entries, and those with his mark as well. The same as before D-099. */
const YEFEH_EINAYIM = { own: 1, all: 4 };
/** The five links between Bavli Berakhot and Yerushalmi Sukkah, which are Sefaria’s (D-102). */
const BERAKHOT = [
  `Berakhot 20b:12 <> ${JT} 3:9:2`,
  `Berakhot 28b:1-2 <> ${JT} 2:5:6`,
  `Berakhot 30a:12 <> ${JT} 3:8:3`,
  `Berakhot 47a:10 <> ${JT} 3:10:4`,
  `Berakhot 62b:8-9 <> ${JT} 5:4:4`,
];

const mhp = readLiveMhpReviewed(RAW).find((f) => f.lists.tractate === 'sukkah')!;
const tk = readLiveTkReviewed(RAW).find((f) => f.lists.tractate === 'sukkah')!;
const LISTS = [
  {
    ...mhp,
    name: 'mareh-hapanim',
    title: `Mareh HaPanim on ${JT}`,
    comments: 90,
    comment: /^[1-5]:\d+:\d+:\d+$/,
    codes: MHP_REJECT_CODES as readonly string[],
    plain: MHP_PLAIN_CODES,
    counts: { pairs: 24, reanchored: 0, corroborated: 41, corroboratedTosefta: 0, rejected: 29, deferred: 0 },
  },
  {
    ...tk,
    name: 'tosefta-kifshutah',
    title: 'Tosefta Kifshutah on Sukkah',
    comments: 122,
    comment: /^[1-4]:\d+:\d+$/,
    codes: TK_REJECT_CODES as readonly string[],
    plain: new Set<string>(),
    counts: { pairs: 10, reanchored: 0, corroborated: 35, corroboratedTosefta: 12, rejected: 59, deferred: 0 },
  },
] as const;

let result: BuildResult;
let all: ParallelEntry[];

beforeAll(() => {
  result = buildData({ rawDir: RAW });
  all = [...result.entries, ...result.liveEntries];
});

const mark = (e: ParallelEntry, name: string) => e.alsoAttestedBy?.find((a) => a.source === name);
const onSukkah = (e: ParallelEntry) => e.sourceRef.book === 'Sukkah' || e.sourceRef.book === JT;
const pairOf = (p: { bavli: string; yerushalmi: string }) => [
  all.find((e) => e.sourceRef.canonicalRef === p.yerushalmi && e.targetRef.canonicalRef === p.bavli),
  all.find((e) => e.sourceRef.canonicalRef === p.bavli && e.targetRef.canonicalRef === p.yerushalmi),
];

describe.each(LISTS)('$title (D-099)', ({ source, lists, name, title, comments, comment, codes, plain, counts }) => {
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

describe('Sukkah after both commentaries (D-099)', () => {
  it('keeps every Yefeh Einayim entry and mark, adds no Tosefta link, and has five links with Bavli Berakhot', () => {
    expect(result.entries.filter((e) => e.targetRef.book === JT).map((e) => `${e.sourceRef.canonicalRef} <> ${e.targetRef.canonicalRef}`).sort()).toEqual(BERAKHOT);
    const own = result.liveEntries.filter((e) => onSukkah(e) && e.provenance === 'yefeh-einayim').length;
    const marked = result.liveEntries.filter((e) => onSukkah(e) && mark(e, 'yefeh-einayim')).length;
    expect({ own, all: own + marked }).toEqual(YEFEH_EINAYIM);
    expect(result.liveEntries.filter((e) => onSukkah(e) && e.category === 'tosefta')).toHaveLength(TOSEFTA_LINKS);
  });

  it('counts each commentary as a second witness on a link that another one gives', () => {
    for (const [b, y, own, second] of [
      ['21b:6-7', '2:1:2', 'mareh-hapanim', ['tosefta-kifshutah']],
      ['26a:5', '2:5:4', 'mareh-hapanim', ['tosefta-kifshutah']],
      ['41b:5-8', '4:2:3', 'mareh-hapanim', ['tosefta-kifshutah']],
      ['3a:8-9', '1:1:8', 'guggenheimer', ['tosefta-kifshutah']],
      ['48a:3-4', '4:5:3', 'guggenheimer', ['mareh-hapanim']],
      ['6b:9-15', '1:1:9', 'guggenheimer', ['mareh-hapanim', 'tosefta-kifshutah']],
    ] as const) {
      for (const x of pairOf({ bavli: `Sukkah ${b}`, yerushalmi: `${JT} ${y}` })) expect([x?.provenance, x?.alsoAttestedBy?.map((a) => a.source).sort()], b).toEqual([own, second]);
    }
  });

  it('sets his line on the end of the hall of Alexandria beside 5:1:4, whose next segment is linked to the same line', () => {
    for (const x of pairOf({ bavli: 'Sukkah 51b:8', yerushalmi: `${JT} 5:1:4` })) expect([x?.provenance, x?.provenanceRef]).toEqual(['mareh-hapanim', `Mareh HaPanim on ${JT} 5:1:4:1`]);
    for (const x of pairOf({ bavli: 'Sukkah 51b:8', yerushalmi: `${JT} 5:1:5` })) expect(x?.provenance).toBe('text-comparison');
  });
});
