// Mareh HaPanim on Yerushalmi Shabbat, read comment by comment (D-090): every comment is settled, every pair and mark is
// built on both sides of the live files, the marks of the other commentaries stay as they were, no Tosefta link is added
// (D-052), and only references are published (D-081).

import { resolve } from 'node:path';

import { beforeAll, describe, expect, it } from 'vitest';

import { buildData } from '../scripts/build-berakhot-data';
import { commentaryCredit } from '../scripts/lib/commentaryPairs';
import { MHP_PLAIN_CODES, MHP_REJECT_CODES, liveMhpPairKeys, readLiveMhpReviewed } from '../scripts/lib/marehHapanimReviewed';
import type { ParallelEntry } from '../src/core/types';

/** His comments on Yerushalmi Shabbat, as Sefaria numbers them. */
const COMMENTS = 328;
/** Links from Shabbat (both Talmuds) to the Tosefta: the same number as before D-090. */
const TOSEFTA_LINKS = 981;
/** Yefeh Einayim on Shabbat (both Talmuds): his own entries, and those with his mark as well. The same as before D-090. */
const YEFEH_EINAYIM = { own: 646, all: 1_270 }; // 1,271 until D-110: his mark on 136b:5 <> Yevamot 8:1:15 had a second, one-way copy on the whole page 137a
const RAW = resolve(__dirname, '..', 'raw');
const JT = 'Jerusalem Talmud Shabbat';
const { source, lists } = readLiveMhpReviewed(RAW).find((f) => f.lists.tractate === 'shabbat')!;
let live: ParallelEntry[];
let berakhot: ParallelEntry[];
let byId: Map<string, ParallelEntry>;

beforeAll(() => {
  const result = buildData({ rawDir: RAW });
  live = result.liveEntries;
  berakhot = result.entries;
  byId = new Map(live.map((e) => [e.id, e]));
});

const mark = (e: ParallelEntry) => e.alsoAttestedBy?.find((a) => a.source === 'mareh-hapanim');
const onShabbat = (e: ParallelEntry) => e.sourceRef.book === 'Shabbat' || e.sourceRef.book === JT;
const pairOf = (p: { bavli: string; yerushalmi: string }) => [
  live.find((e) => e.sourceRef.canonicalRef === p.yerushalmi && e.targetRef.canonicalRef === p.bavli),
  live.find((e) => e.sourceRef.canonicalRef === p.bavli && e.targetRef.canonicalRef === p.yerushalmi),
];

describe('Mareh HaPanim on Yerushalmi Shabbat (D-090)', () => {
  it('settles each of his 328 comments, with a code for each one that gives no link', () => {
    expect(source.title).toBe(`Mareh HaPanim on ${JT}`);
    expect({
      pairs: lists.pairs.length,
      reanchored: lists.reanchored.length,
      corroborated: lists.corroborated.length,
      corroboratedTosefta: lists.corroboratedTosefta.length,
      rejected: lists.rejected.length,
      deferred: lists.deferred.length,
    }).toEqual({ pairs: 61, reanchored: 0, corroborated: 141, corroboratedTosefta: 10, rejected: 153, deferred: 0 });
    const accepted = new Set([...lists.pairs, ...lists.reanchored, ...lists.corroborated, ...lists.corroboratedTosefta].flatMap((r) => r.comments));
    for (const r of lists.rejected) {
      expect(MHP_REJECT_CODES).toContain(r.code);
      if (!MHP_PLAIN_CODES.has(r.code)) expect(r.reason!.length, r.comment).toBeGreaterThan(15);
      expect(accepted.has(r.comment), r.comment).toBe(false);
    }
    const settled = new Set([...accepted, ...lists.rejected.map((r) => r.comment), ...lists.deferred.map((d) => d.comment)]);
    expect(settled.size).toBe(COMMENTS);
    for (const c of settled) expect(c).toMatch(/^([1-9]|1\d|2[0-4]):\d+:\d+:\d+$/);
  });

  it('builds every new pair in both directions, inside Shabbat and to the other live tractates', () => {
    for (const p of lists.pairs) {
      const { ref, url } = commentaryCredit(source, p);
      expect(url).toMatch(/^https:\/\/www\.sefaria\.org\/Mareh_HaPanim_on_Jerusalem_Talmud_Shabbat\.\d+\.\d+\.\d+\.\d+$/);
      const [e, back] = pairOf(p);
      expect([e?.reverseId, back?.reverseId], `${p.yerushalmi} -> ${p.bavli}`).toEqual([back?.id, e?.id]);
      for (const x of [e!, back!]) {
        expect([x.provenance, x.provenanceRef, x.provenanceUrl, x.category]).toEqual(['mareh-hapanim', ref, url, 'direct-talmud']);
        expect([x.note, x.sourceAnchor, x.snippetId], x.id).toEqual([null, null, null]);
        // Exact lines on both sides.
        for (const r of [x.sourceRef, x.targetRef]) expect(r.canonicalRef, x.id).toMatch(/ (\d+[ab]|\d+:\d+):\d+(-\d+)?$/);
      }
    }
    expect(new Set(live.filter((e) => e.provenance === 'mareh-hapanim' && onShabbat(e)).map((e) => e.id)).size).toBeGreaterThanOrEqual(lists.pairs.length);
    expect(lists.pairs.some((p) => p.bavli.startsWith('Berakhot '))).toBe(false);
  });

  it('takes in the answer on the pan of coals: the link of 47a:2 is now 47a:2-3, and stays Sefaria’s', () => {
    const yerushalmi = `${JT} 3:7:13`;
    expect(pairOf({ bavli: 'Shabbat 47a:2', yerushalmi })).toEqual([undefined, undefined]);
    const [e, back] = pairOf({ bavli: 'Shabbat 47a:2-3', yerushalmi });
    expect([e?.reverseId, back?.reverseId]).toEqual([back?.id, e?.id]);
    for (const x of [e!, back!]) expect([x.provenance ?? 'sefaria', mark(x)?.ref], x.id).toEqual(['sefaria', `Mareh HaPanim on ${JT} 3:7:13:1`]);
  });

  it('marks each pair that he confirms on both sides, whoever found it, and each existing Tosefta link', () => {
    const primaries = new Set<string>();
    for (const p of lists.corroborated) {
      const { ref, url } = commentaryCredit(source, p);
      const [e, back] = pairOf(p);
      for (const x of [e, back]) {
        expect([x && mark(x)?.ref, x && mark(x)?.url], `${p.bavli} <> ${p.yerushalmi}`).toEqual([ref, url]);
        primaries.add(x!.provenance ?? 'sefaria');
      }
    }
    // He is an independent witness, so he is counted on the pairs that Sefaria links too (D-085).
    expect([...primaries].sort()).toEqual(['guggenheimer', 'sefaria', 'tosefta-kifshutah', 'yefeh-einayim']);
    for (const p of lists.corroboratedTosefta) {
      const found = live.filter((e) => e.sourceRef.canonicalRef === p.talmud && e.targetRef.canonicalRef === p.tosefta);
      expect(found.map((e) => mark(e)?.ref), `${p.talmud} -> ${p.tosefta}`).toEqual([commentaryCredit(source, p).ref]);
    }
  });

  it('keeps every mark of the other commentaries', () => {
    const own = live.filter((e) => onShabbat(e) && e.provenance === 'yefeh-einayim');
    const marked = live.filter((e) => onShabbat(e) && e.alsoAttestedBy?.some((a) => a.source === 'yefeh-einayim'));
    expect({ own: own.length, all: own.length + marked.length }).toEqual(YEFEH_EINAYIM);
    // Shabbat 39a on eggs, the pair of the home page: four witnesses, in the order of the build.
    expect(byId.get('p-shabbat-39a.5--jerusalem-talmud-shabbat-3.3.6')!.alsoAttestedBy!.map((a) => a.source)).toEqual(['tosefta-kifshutah', 'yefeh-einayim', 'mareh-hapanim']);
  });

  it('adds no net-new Tosefta target (D-052), and publishes references only (D-081)', () => {
    expect(live.filter((e) => onShabbat(e) && e.category === 'tosefta')).toHaveLength(TOSEFTA_LINKS);
    expect(live.filter((e) => e.provenance === 'mareh-hapanim' && e.category !== 'direct-talmud')).toEqual([]);
    for (const e of live) expect(mark(e)?.note, e.id).toBeUndefined();
  });

  it('leaves Berakhot as it was, and gives the audit the links whose lines he fixes', () => {
    expect(berakhot.filter((e) => (e.provenanceRef ?? '').includes(`HaPanim on ${JT}`) || mark(e)?.ref?.includes(JT))).toEqual([]);
    expect([...liveMhpPairKeys(RAW)].filter((k) => k.includes(`|${JT} `))).toEqual(lists.reanchored.map((r) => `${r.to}|${r.yerushalmi}`));
  });
});
