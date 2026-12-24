// Mareh HaPanim on Yerushalmi Berakhot, read comment by comment (D-085): every comment is settled, every accepted pair and
// mark is built on both sides, no new Tosefta target is added (D-052), and only references are published (D-081).

import { resolve } from 'node:path';

import { beforeAll, describe, expect, it } from 'vitest';

import { type BuildResult, buildData } from '../scripts/build-berakhot-data';
import { MHP_PLAIN_CODES, MHP_REJECT_CODES, mhpCredit, readMhpReviewed } from '../scripts/lib/marehHapanimReviewed';
import type { ParallelEntry } from '../src/core/types';

/** Links from Berakhot to the Tosefta: the same number as before D-084. */
const TOSEFTA_LINKS = 367;
/** His comments on Yerushalmi Berakhot, as Sefaria numbers them. */
const COMMENTS = 389;
const RAW = resolve(__dirname, '..', 'raw');
const mhp = readMhpReviewed(RAW);
let result: BuildResult;
let all: ParallelEntry[];
let byId: Map<string, ParallelEntry>;

beforeAll(() => {
  result = buildData({ rawDir: RAW });
  all = [...result.entries, ...result.liveEntries];
  byId = new Map(all.map((e) => [e.id, e]));
});

const mark = (e: ParallelEntry) => e.alsoAttestedBy?.find((a) => a.source === 'mareh-hapanim');

describe('Mareh HaPanim on Yerushalmi Berakhot (D-085)', () => {
  it('settles each of his 389 comments, with a code for each one that gives no link', () => {
    expect({
      pairs: mhp.pairs.length,
      reanchored: mhp.reanchored.length,
      corroborated: mhp.corroborated.length,
      corroboratedTosefta: mhp.corroboratedTosefta.length,
      rejected: mhp.rejected.length,
      deferred: mhp.deferred.length,
    }).toEqual({ pairs: 26, reanchored: 15, corroborated: 224, corroboratedTosefta: 37, rejected: 136, deferred: 18 });
    const accepted = new Set([...mhp.pairs, ...mhp.reanchored, ...mhp.corroborated, ...mhp.corroboratedTosefta].flatMap((r) => r.comments));
    for (const r of mhp.rejected) {
      expect(MHP_REJECT_CODES).toContain(r.code);
      if (!MHP_PLAIN_CODES.has(r.code)) expect(r.reason!.length, r.comment).toBeGreaterThan(15);
      expect(accepted.has(r.comment), r.comment).toBe(false);
    }
    const settled = new Set([...accepted, ...mhp.rejected.map((r) => r.comment), ...mhp.deferred.map((d) => d.comment)]);
    expect(settled.size).toBe(COMMENTS);
    for (const c of settled) expect(c).toMatch(/^[1-9]:\d+:\d+:\d+$/);
  });

  it('builds every new pair in both directions with a link to his comment', () => {
    for (const p of mhp.pairs) {
      const { ref, url } = mhpCredit(p);
      expect(url).toMatch(/^https:\/\/www\.sefaria\.org\/Mareh_HaPanim_on_Jerusalem_Talmud_Berakhot\.\d+\.\d+\.\d+\.\d+$/);
      const [e, ...more] = result.entries.filter((x) => x.sourceRef.canonicalRef === p.yerushalmi && x.targetRef.canonicalRef === p.bavli);
      expect(e, `${p.yerushalmi} -> ${p.bavli}`).toBeTruthy();
      expect(more).toEqual([]);
      const back = byId.get(e!.reverseId!)!;
      expect([back.sourceRef.canonicalRef, back.targetRef.canonicalRef, back.reverseId]).toEqual([p.bavli, p.yerushalmi, e!.id]);
      for (const x of [e!, back]) {
        expect([x.provenance, x.provenanceRef, x.provenanceUrl, x.category]).toEqual(['mareh-hapanim', ref, url, 'direct-talmud']);
        expect([x.note, x.sourceAnchor], x.id).toEqual([null, null]);
      }
      if (!p.bavli.startsWith('Berakhot ')) {
        const s = result.snippets.find((x) => x.snippetId === p.bavli)!;
        for (const seg of s.segments) expect([/[א-ת]/.test(seg.he), /[A-Za-z]/.test(seg.en ?? '')], seg.ref).toEqual([true, true]);
      }
    }
  });

  it('names the exact lines on whole-page links, and keeps their other marks', () => {
    for (const r of mhp.reanchored) {
      const at = (bavli: string) => result.entries.filter((e) => [e.sourceRef.canonicalRef, e.targetRef.canonicalRef].sort().join() === [bavli, r.yerushalmi].sort().join());
      expect(at(r.from), r.from).toEqual([]);
      expect(at(r.to), r.to).toHaveLength(2);
      for (const e of at(r.to)) expect([e.provenance ?? 'sefaria', mark(e)?.source], e.id).toEqual(['sefaria', 'mareh-hapanim']);
    }
    // Yefeh Einayim cites these pages too; his mark stays on the exact lines.
    for (const id of ['p-b-9b.11--y-1.2.2', 'p-b-29a.1_3--y-5.3.5', 'p-b-59a.8_13--y-9.2.8']) {
      expect(byId.get(id)!.alsoAttestedBy!.map((a) => a.source), id).toEqual(['yefeh-einayim', 'mareh-hapanim']);
    }
  });

  it('marks each pair that he confirms on both sides, whoever found it, and each existing Tosefta link', () => {
    const primaries = new Set<string>();
    for (const p of mhp.corroborated) {
      const { ref, url } = mhpCredit(p);
      const marked = all.filter((e) => e.sourceRef.canonicalRef === p.yerushalmi && e.targetRef.corpus.startsWith('bavli') && mark(e)?.ref === ref);
      expect(marked.length, `${p.yerushalmi} ${ref}`).toBeGreaterThan(0);
      for (const e of marked) {
        expect([mark(e)!.url, mark(byId.get(e.reverseId!)!)?.ref], e.id).toEqual([url, ref]);
        primaries.add(e.provenance ?? 'sefaria');
      }
    }
    // He is an independent witness, so he is counted on the pairs that Sefaria links too.
    expect([...primaries].sort()).toEqual(['guggenheimer', 'sefaria', 'tosefta-kifshutah', 'yefeh-einayim']);
    for (const p of mhp.corroboratedTosefta) {
      const found = result.entries.filter((e) => e.sourceRef.canonicalRef === p.talmud && e.targetRef.canonicalRef === p.tosefta);
      expect(found.map((e) => mark(e)?.ref)).toEqual([mhpCredit(p).ref]);
    }
  });

  it('adds no net-new Tosefta target (D-052), and publishes references only (D-081)', () => {
    expect(result.entries.filter((e) => e.targetRef.corpus === 'tosefta')).toHaveLength(TOSEFTA_LINKS);
    expect(all.filter((e) => e.provenance === 'mareh-hapanim' && e.targetRef.corpus === 'tosefta')).toEqual([]);
    for (const e of all) expect(mark(e)?.note, e.id).toBeUndefined();
  });
});
