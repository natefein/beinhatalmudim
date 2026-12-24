// Tosefta Kifshutah on Berakhot, read comment by comment (D-084): every comment that names both Talmuds is settled, every
// accepted pair and mark is built on both sides, no new Tosefta target is added (D-052), and only references are published.

import { resolve } from 'node:path';

import { beforeAll, describe, expect, it } from 'vitest';

import { type BuildResult, buildData } from '../scripts/build-berakhot-data';
import { TK_REJECT_CODES, readTkReviewed, tkCredit } from '../scripts/lib/toseftaKifshutahReviewed';
import type { ParallelEntry } from '../src/core/types';

/** Links from Berakhot to the Tosefta: the same number as before D-084. */
const TOSEFTA_LINKS = 367;
const RAW = resolve(__dirname, '..', 'raw');
const tk = readTkReviewed(RAW);
let result: BuildResult;
let all: ParallelEntry[];
let byId: Map<string, ParallelEntry>;

beforeAll(() => {
  result = buildData({ rawDir: RAW });
  all = [...result.entries, ...result.liveEntries];
  byId = new Map(all.map((e) => [e.id, e]));
});

const mark = (e: ParallelEntry) => e.alsoAttestedBy?.find((a) => a.source === 'tosefta-kifshutah');

describe('Tosefta Kifshutah on Berakhot (D-084)', () => {
  it('settles every comment that names both Talmuds, with a code and a reason for each one that gives no link', () => {
    expect({
      pairs: tk.pairs.length,
      reanchored: tk.reanchored.length,
      corroborated: tk.corroborated.length,
      corroboratedTosefta: tk.corroboratedTosefta.length,
      rejected: tk.rejected.length,
      deferred: tk.deferred.length,
    }).toEqual({ pairs: 16, reanchored: 5, corroborated: 111, corroboratedTosefta: 106, rejected: 51, deferred: 0 });
    const accepted = new Set([...tk.pairs, ...tk.reanchored, ...tk.corroborated].flatMap((r) => r.comments));
    const rejected = tk.rejected.map((r) => r.comment);
    for (const r of tk.rejected) {
      expect(TK_REJECT_CODES).toContain(r.code);
      expect(r.reason.length, r.comment).toBeGreaterThan(20);
      expect(accepted.has(r.comment), r.comment).toBe(false);
    }
    expect(new Set([...accepted, ...rejected, ...tk.deferred.map((d) => d.comment)]).size).toBe(245);
  });

  it('builds every new pair in both directions with a link to his comment', () => {
    for (const p of tk.pairs) {
      const { ref, url } = tkCredit(p);
      // A passage that crosses the page (105a:11-105b:1) is opened at its first amud, and the second one points back too.
      const second = p.bavli.match(/^(.+) \d+[ab]:\d+-(\d+[ab]:\d+)$/);
      const opened = second ? p.bavli.slice(0, p.bavli.lastIndexOf('-')) : p.bavli;
      if (second) {
        const tail = all.filter((x) => x.sourceRef.canonicalRef === `${second[1]} ${second[2]}` && x.targetRef.canonicalRef === p.yerushalmi);
        expect(tail.map((x) => [x.provenance, x.provenanceRef]), p.bavli).toEqual([['tosefta-kifshutah', ref]]);
      }
      expect(url).toMatch(/^https:\/\/www\.sefaria\.org\/Tosefta_Kifshutah_on_Berakhot\.\d+\.\d+\.\d+$/);
      const [e, ...more] = result.entries.filter((x) => x.sourceRef.canonicalRef === p.yerushalmi && x.targetRef.canonicalRef === opened);
      expect(e, `${p.yerushalmi} -> ${p.bavli}`).toBeTruthy();
      expect(more).toEqual([]);
      const back = byId.get(e!.reverseId!)!;
      expect([back.sourceRef.canonicalRef, back.targetRef.canonicalRef, back.reverseId]).toEqual([opened, p.yerushalmi, e!.id]);
      for (const x of [e!, back]) {
        expect([x.provenance, x.provenanceRef, x.provenanceUrl]).toEqual(['tosefta-kifshutah', ref, url]);
        expect(x.category).toBe('direct-talmud');
      }
      if (!p.bavli.startsWith('Berakhot ')) {
        const s = result.snippets.find((x) => x.snippetId === opened)!;
        for (const seg of s.segments) expect([/[א-ת]/.test(seg.he), /[A-Za-z]/.test(seg.en ?? '')], seg.ref).toEqual([true, true]);
      }
    }
  });

  it('names the exact lines on the links that he locates, and keeps their other marks', () => {
    for (const r of tk.reanchored) {
      const at = (bavli: string) => result.entries.filter((e) => [e.sourceRef.canonicalRef, e.targetRef.canonicalRef].sort().join() === [bavli, r.yerushalmi].sort().join());
      expect(at(r.from), r.from).toEqual([]);
      expect(at(r.to), r.to).toHaveLength(2);
      for (const e of at(r.to)) expect([e.provenance ?? 'sefaria', mark(e)?.source], e.id).toEqual(['sefaria', 'tosefta-kifshutah']);
    }
    for (const id of ['p-b-53a.28--y-6.6.6', 'p-b-52a.4--y-8.5.2']) expect(byId.get(id)!.alsoAttestedBy!.map((a) => a.source)).toContain('yefeh-einayim');
  });

  it('marks each pair that he confirms on both sides, and each existing Tosefta link', () => {
    for (const p of tk.corroborated) {
      const { ref, url } = tkCredit(p);
      const marked = all.filter((e) => e.sourceRef.canonicalRef === p.yerushalmi && e.targetRef.corpus.startsWith('bavli') && mark(e)?.ref === ref);
      expect(marked.length, `${p.yerushalmi} ${ref}`).toBeGreaterThan(0);
      for (const e of marked) expect([mark(e)!.url, mark(byId.get(e.reverseId!)!)?.ref], e.id).toEqual([url, ref]);
    }
    for (const p of tk.corroboratedTosefta) {
      const found = result.entries.filter((e) => e.sourceRef.canonicalRef === p.talmud && e.targetRef.canonicalRef === p.tosefta);
      expect(found.map((e) => mark(e)?.ref)).toEqual([tkCredit(p).ref]);
    }
  });

  it('adds no net-new Tosefta target (D-052) and publishes references only (D-081)', () => {
    expect(result.entries.filter((e) => e.targetRef.corpus === 'tosefta')).toHaveLength(TOSEFTA_LINKS);
    const pairs = new Set(tk.pairs.flatMap((p) => [`${p.yerushalmi}|${p.bavli}`, `${p.bavli}|${p.yerushalmi}`]));
    for (const e of all) {
      if (pairs.has(`${e.sourceRef.canonicalRef}|${e.targetRef.canonicalRef}`)) expect([e.note, e.sourceAnchor], e.id).toEqual([null, null]);
      expect(mark(e)?.note, e.id).toBeUndefined();
    }
  });
});
