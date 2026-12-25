// Guggenheimer's references from Yerushalmi Berakhot to other Bavli tractates (D-083): every reference is settled once, every
// accepted pair is built in both directions with a licensed snippet, and nothing but references is published (D-081).

import { resolve } from 'node:path';

import { beforeAll, describe, expect, it } from 'vitest';

import { type BuildResult, buildData } from '../scripts/build-berakhot-data';
import { REJECT_CODES, readGuggenheimerCross } from '../scripts/lib/guggenheimerCross';
import { OTHER_BAVLI_EDITIONS } from '../scripts/strategies/mesoratHashasStrategy';
import type { ParallelEntry } from '../src/core/types';

const RAW = resolve(__dirname, '..', 'raw');
const cross = readGuggenheimerCross(RAW);
let result: BuildResult;
let all: ParallelEntry[];
let byId: Map<string, ParallelEntry>;

beforeAll(() => {
  result = buildData({ rawDir: RAW });
  all = [...result.entries, ...result.liveEntries];
  byId = new Map(all.map((e) => [e.id, e]));
});

/** "Eruvin 47a:22-47b:1" -> ["Eruvin 47a:22-…", "Eruvin 47b:1"]: the amudim that a range covers. */
const amudim = (ref: string) => {
  const [, book, a, , b] = ref.match(/^(.+) (\d+[ab]):(\d+)(?:-(\d+[ab]):\d+|-\d+)?$/)!;
  return b ? [`${book} ${a}`, `${book} ${b}`] : [`${book} ${a}`];
};
const forward = (p: { yerushalmi: string; bavli: string }) =>
  result.entries.filter((e) => e.provenance === 'guggenheimer' && e.sourceRef.canonicalRef === p.yerushalmi && e.targetRef.sectionId === amudim(p.bavli)[0] && p.bavli.startsWith(e.targetRef.canonicalRef.split('-')[0]!));

describe('Guggenheimer on other tractates (D-083)', () => {
  it('settles each reference once, with a code and a reason for every one that is not linked', () => {
    expect({ pairs: cross.pairs.length, attested: cross.attested.length, rejected: cross.rejected.length, deferred: cross.deferred.length }).toEqual({
      pairs: 158,
      attested: 9,
      rejected: 55,
      deferred: 0,
    });
    const keys = cross.pairs.map((p) => `${p.yerushalmi}|${p.bavli}`);
    expect(new Set(keys).size).toBe(keys.length);
    for (const r of cross.rejected) {
      expect(REJECT_CODES).toContain(r.code);
      expect(r.reason.length, `${r.yerushalmi} ${r.cited}`).toBeGreaterThan(20);
    }
  });

  it('builds every pair from Yerushalmi Berakhot with a snippet of the exact Bavli lines, in Hebrew and English, with its editions', () => {
    const snippets = new Map(result.snippets.map((s) => [s.snippetId, s]));
    for (const p of cross.pairs) {
      const [e, ...more] = forward(p);
      expect(e, `${p.yerushalmi} -> ${p.bavli}`).toBeTruthy();
      expect(more).toEqual([]);
      expect(e!.targetRef.corpus).toBe('bavli-other');
      expect(e!.category).toBe('direct-talmud');
      expect(e!.provenanceRef).toBe(`Guggenheimer on ${p.yerushalmi}`);
      expect(e!.targetRef.heRef, e!.id).toMatch(/^[^A-Za-z]+$/);
      const s = snippets.get(e!.snippetId!)!;
      expect(s.snippetId).toBe(e!.targetRef.canonicalRef);
      expect(s.editions).toEqual({ he: OTHER_BAVLI_EDITIONS.he, en: OTHER_BAVLI_EDITIONS.en });
      expect(s.truncated).toBe(false);
      expect(s.segments).toHaveLength(e!.targetRef.endSegment! - e!.targetRef.startSegment! + 1);
      for (const seg of s.segments) {
        expect(seg.he, `${s.snippetId} ${seg.ref}`).toMatch(/[א-ת]/);
        expect(seg.en, `${s.snippetId} ${seg.ref}`).toMatch(/[A-Za-z]/);
      }
    }
  });

  it('points back from the live amud, and from the second amud of a passage that crosses the page', () => {
    for (const p of cross.pairs) {
      const e = forward(p)[0]!;
      const back = byId.get(e.reverseId!)!;
      expect(back.reverseId, p.bavli).toBe(e.id);
      const sides = result.liveEntries.filter((x) => x.provenance === 'guggenheimer' && x.targetRef.canonicalRef === p.yerushalmi && x.reverseId === e.id);
      expect(sides.map((x) => `${x.sourceRef.book} ${x.sourceRef.sectionId}`)).toEqual(amudim(p.bavli));
      for (const x of sides) expect(x.sourceRef.corpus).toBe('bavli');
    }
  });

  it('builds nothing for a rejected or deferred reference', () => {
    // A rejected note can share its amud with a pair of another line, so only the same line of the Yerushalmi counts.
    for (const r of [...cross.rejected, ...cross.deferred]) {
      const amud = r.cited.split(':')[0]!;
      const accepted = cross.pairs.some((p) => p.yerushalmi === r.yerushalmi && amudim(p.bavli).includes(amud));
      const built = result.entries.filter((e) => e.provenance === 'guggenheimer' && e.sourceRef.canonicalRef === r.yerushalmi && e.targetRef.sectionId === amud);
      expect(built.length > 0, `${r.yerushalmi} -> ${r.cited}`).toBe(accepted);
    }
  });

  it('adds Guggenheimer as second witness to nine Yefeh Einayim pairs, on both sides, and to no pair that Sefaria links', () => {
    const onBerakhot = (e: ParallelEntry) => [e.sourceRef.book, e.targetRef.book].includes('Jerusalem Talmud Berakhot');
    const second = all.filter((e) => onBerakhot(e) && e.alsoAttestedBy?.some((a) => a.source === 'guggenheimer'));
    expect(second).toHaveLength(18);
    for (const e of second) expect(e.provenance, e.id).toBe('yefeh-einayim');
  });

  it('finds the Horayot passage that D-081 dropped as a wrong page', () => {
    const e = byId.get('p-y-9.1.3--horayot-5b.14_16')!;
    expect(e.targetRef.canonicalRef).toBe('Horayot 5b:14-16');
    expect(byId.get(e.reverseId!)!.sourceRef.canonicalRef).toBe('Horayot 5b:14-16');
  });

  it('publishes references only', () => {
    for (const e of all) if (e.provenance === 'guggenheimer') expect([e.note, e.sourceAnchor], e.id).toEqual([null, null]);
  });
});
