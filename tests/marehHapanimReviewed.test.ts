// Mareh HaPanim on Yerushalmi Berakhot, read comment by comment (D-085): every comment is settled, every accepted pair and
// mark is built on both sides, no new Tosefta target is added (D-052), and only references are published (D-081).

import { resolve } from 'node:path';

import { beforeAll, describe, expect, it } from 'vitest';

import { type BuildResult, buildData } from '../scripts/build-berakhot-data';
import { REVIEWED_TOSEFTA_SNAPS } from '../scripts/lib/catalogRemediation';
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
    }).toEqual({ pairs: 42, reanchored: 15, corroborated: 224, corroboratedTosefta: 38, rejected: 135, deferred: 0 });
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
// A range that crosses the page opens at its first amud, and each amud points back.
      const cross = p.bavli.match(/^(.+) (\d+[ab]):(\d+)-(\d+[ab]):(\d+)$/);
      const inRange = (x: ParallelEntry['sourceRef']) =>
        cross ? x.book === cross[1] && ((x.sectionId === `${cross[1]} ${cross[2]}` && x.startSegment === Number(cross[3])) || (x.sectionId === `${cross[1]} ${cross[4]}` && x.startSegment === 1 && x.endSegment === Number(cross[5]))) : x.canonicalRef === p.bavli;
      const found = result.entries.filter((x) => x.sourceRef.canonicalRef === p.yerushalmi && inRange(x.targetRef));
      expect(found, `${p.yerushalmi} -> ${p.bavli}`).toHaveLength(1);
      const e = found[0]!;
      const backs = all.filter((x) => x.reverseId === e.id);
      expect(backs.map((x) => x.targetRef.canonicalRef), p.bavli).toEqual(Array(cross ? 2 : 1).fill(p.yerushalmi));
      expect(backs.every((x) => inRange({ ...x.sourceRef, sectionId: x.sourceRef.book === 'Berakhot' ? x.sourceRef.sectionId : `${x.sourceRef.book} ${x.sourceRef.sectionId}` })), p.bavli).toBe(true);
      expect(backs.map((x) => x.id)).toContain(e.reverseId);
      for (const x of [e, ...backs]) {
        expect([x.provenance, x.provenanceRef, x.provenanceUrl, x.category]).toEqual(['mareh-hapanim', ref, url, 'direct-talmud']);
        expect([x.note, x.sourceAnchor], x.id).toEqual([null, null]);
      }
      if (!p.bavli.startsWith('Berakhot ')) {
        const s = result.snippets.find((x) => x.snippetId === e.snippetId)!;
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

  it('moves the off-by-one Sefaria link of 1:2:6 to the halakhah that the passage quotes (D-086)', () => {
    // The four rows on Shabbat are tested in liveToseftaKifshutah.test.ts (D-091).
    expect(REVIEWED_TOSEFTA_SNAPS.filter((r) => r.talmud.includes('Berakhot'))).toEqual([{ talmud: 'Jerusalem Talmud Berakhot 1:2:6', from: 'Tosefta Berakhot (Lieberman) 1:3', to: 'Tosefta Berakhot (Lieberman) 1:2' }]);
    const links = result.entries.filter((e) => e.sourceRef.canonicalRef === 'Jerusalem Talmud Berakhot 1:2:6' && e.targetRef.corpus === 'tosefta');
    expect(links.map((e) => e.targetRef.canonicalRef)).toEqual(['Tosefta Berakhot (Lieberman) 1:2']);
    const link = links[0]!;
    // Still Sefaria's link, with Mareh HaPanim as the second witness.
    expect([link.provenance ?? 'sefaria', link.sources, link.id]).toEqual(['sefaria', ['tosefta'], 'p-y-1.2.6--tosefta-berakhot-lieberman-1.2']);
    expect(mark(link)?.ref).toBe('Mareh HaPanim on Jerusalem Talmud Berakhot 1:2:6:1');
    expect(link.sefariaUrl).toBe('https://www.sefaria.org/Tosefta_Berakhot_(Lieberman).1.2');
    const text = result.snippets.find((s) => s.snippetId === link.snippetId)!.segments.map((s) => s.he.replace(/[\u0591-\u05C7]/g, '')).join(' ');
    expect(text).toContain('קריתי ושניתי');
    // The passage that quotes 1:3 keeps its own link.
    expect(result.entries.some((e) => e.id === 'p-y-1.3.2--tosefta-berakhot-lieberman-1.3')).toBe(true);
  });

  it('adds no net-new Tosefta target (D-052), and publishes references only (D-081)', () => {
    expect(result.entries.filter((e) => e.targetRef.corpus === 'tosefta')).toHaveLength(TOSEFTA_LINKS);
    expect(all.filter((e) => e.provenance === 'mareh-hapanim' && e.targetRef.corpus === 'tosefta')).toEqual([]);
    for (const e of all) expect(mark(e)?.note, e.id).toBeUndefined();
  });
});
