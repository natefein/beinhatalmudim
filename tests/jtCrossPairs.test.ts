// Yerushalmi Shabbat and the other Bavli tractates (D-088): the reviewed lists are applied exactly, the Sefaria links to
// Bavli Berakhot are built both ways through a 'yerushalmi-other' snippet, and only references are published (D-081).

import { resolve } from 'node:path';

import { beforeAll, describe, expect, it } from 'vitest';

import { type BuildResult, PINNED_EDITIONS, buildData } from '../scripts/build-berakhot-data';
import { JT_SHABBAT_CROSS_FILE, readJtCrossPairs } from '../scripts/lib/jtCrossPairs';
import { LIVE_REJECT_CODES, readLiveReviewedPairs } from '../scripts/lib/liveReviewedPairs';
import { DROP_CODES } from '../scripts/lib/reviewedPairs';
import { targetTalmud } from '../src/app/categories';
import { citationLabel, parallelLabel } from '../src/app/i18n';
import { ParallelService } from '../src/core/parallelService';
import type { ParallelEntry } from '../src/core/types';

const RAW = resolve(__dirname, '..', 'raw');
const JT = 'Jerusalem Talmud Shabbat';
const pairs = readJtCrossPairs(RAW)!;
let result: BuildResult;
let byId: Map<string, ParallelEntry>;
/** "Bavli ref|Yerushalmi ref" of every direct link between Yerushalmi Shabbat and another Bavli tractate. */
let links: Map<string, ParallelEntry[]>;

beforeAll(() => {
  result = buildData({ rawDir: RAW });
  const all = [...result.entries, ...result.liveEntries];
  byId = new Map(all.map((e) => [e.id, e]));
  links = new Map();
  for (const e of all) {
    const [b, y] = e.sourceRef.corpus === 'bavli' ? [e.sourceRef, e.targetRef] : [e.targetRef, e.sourceRef];
    if (e.category !== 'direct-talmud' || y.book !== JT || b.book === 'Shabbat') continue;
    const key = `${b.canonicalRef}|${y.canonicalRef}`;
    links.set(key, [...(links.get(key) ?? []), e]);
  }
});

const both = (bavli: string, yerushalmi: string) => {
  const found = links.get(`${bavli}|${yerushalmi}`) ?? [];
  expect(found.map((e) => e.sourceRef.corpus).sort(), `${bavli} <> ${yerushalmi}`).toEqual(['bavli', 'yerushalmi']);
  expect(found[0]!.reverseId).toBe(found[1]!.id);
  expect(found[1]!.reverseId).toBe(found[0]!.id);
  for (const e of found) expect(e.note, e.id).toBeNull();
  return found;
};
const marks = (e: ParallelEntry) => (e.alsoAttestedBy ?? []).map((a) => a.source);

/** Bavli Berakhot lines whose link another commentary confirms (D-091: Tosefta Kifshutah on Shabbat 2:10:2). */
const CONFIRMED: Record<string, string[]> = { 'Berakhot 31b:15': ['tosefta-kifshutah'] };

describe('Yerushalmi Shabbat and other Bavli tractates (D-088)', () => {
  it('settles each reference once, with a code and a reason for every one that is not linked', () => {
    expect(readLiveReviewedPairs(RAW).map((r) => r.file)).not.toContain(JT_SHABBAT_CROSS_FILE);
    expect(Object.fromEntries((['reanchored', 'dropped', 'added', 'berakhot', 'rejected'] as const).map((k) => [k, pairs[k].length]))).toEqual({
      reanchored: 160,
      dropped: 47,
      added: 28,
      berakhot: 6,
      rejected: 28,
    });
    for (const d of pairs.dropped) expect(DROP_CODES).toContain(d.code);
    for (const r of pairs.rejected) expect(LIVE_REJECT_CODES).toContain(r.code);
    for (const r of [...pairs.dropped, ...pairs.rejected]) expect(r.reason.length, r.yerushalmi).toBeGreaterThan(20);
  });

  it('moves each whole-page link to its lines in both directions, and never credits Guggenheimer on a link that Sefaria has', () => {
    for (const r of pairs.reanchored) {
      expect(links.has(`${r.from}|${r.yerushalmi}`), `${r.from} <> ${r.yerushalmi}`).toBe(false);
      for (const e of both(r.to, r.yerushalmi)) expect([e.provenance ?? 'sefaria', marks(e).includes('guggenheimer')], e.id).toEqual(['sefaria', false]);
    }
    for (const d of pairs.dropped) expect(links.has(`${d.bavli}|${d.yerushalmi}`), `${d.bavli} <> ${d.yerushalmi}`).toBe(false);
  });

  it('builds his own pairs in both directions, credited to his note', () => {
    for (const a of pairs.added) {
      for (const e of both(a.bavli, a.yerushalmi)) {
        expect([e.provenance, e.provenanceRef, e.sourceAnchor], e.id).toEqual(['guggenheimer', `Guggenheimer on ${a.yerushalmi}`, null]);
        expect(e.provenanceUrl).toMatch(/^https:\/\/www\.sefaria\.org\/Jerusalem_Talmud_Shabbat\.\d+\.\d+\.\d+$/);
      }
    }
  });

  it('builds the links to Bavli Berakhot as Sefaria links, with a snippet of the exact Yerushalmi line on the way back', () => {
    const snippets = new Map(result.snippets.map((s) => [s.snippetId, s]));
    const curated = result.entries.filter((e) => e.targetRef.corpus === 'yerushalmi-other' && e.targetRef.book === JT);
    expect(curated).toHaveLength(pairs.berakhot.length);
    for (const p of pairs.berakhot) {
      const found = both(p.to, p.yerushalmi);
      const back = found.find((e) => e.sourceRef.corpus === 'bavli')!;
      const live = found.find((e) => e.sourceRef.corpus === 'yerushalmi')!;
      for (const e of found) expect([e.provenance, marks(e)], e.id).toEqual([undefined, CONFIRMED[p.to] ?? []]);
      expect(result.liveEntries).toContain(live);
      expect(live.targetRef.corpus).toBe('bavli');
      expect(back.targetRef.corpus).toBe('yerushalmi-other');
      expect(targetTalmud(back)).toBe('yerushalmi');
      expect(citationLabel(back, 'en')).toBe(p.yerushalmi.replace('Jerusalem Talmud', 'Yerushalmi'));
      expect(citationLabel(back, 'he')).toMatch(/^ירושלמי שבת [א-ת׳״:]+$/);
      expect(parallelLabel(back, 'he')).not.toMatch(/[A-Za-z]/);
      const s = snippets.get(back.snippetId!)!;
      expect([s.snippetId, s.corpus, s.collection, s.truncated]).toEqual([p.yerushalmi, 'yerushalmi-other', JT, false]);
      expect(s.editions).toEqual(PINNED_EDITIONS.yerushalmi);
      expect(s.segments.map((g) => g.ref)).toEqual([p.yerushalmi]);
      for (const seg of [s.prevContext, ...s.segments, s.nextContext]) {
        if (!seg) continue;
        expect(seg.he, seg.ref).toMatch(/[א-ת]/);
        expect(seg.en, seg.ref).toMatch(/[A-Za-z]/);
        expect(`${seg.he}${seg.en}`, seg.ref).not.toMatch(/footnote/);
      }
    }
  });

  it('opens the reverse entry of such a link from the live halakha', async () => {
    const asked: unknown[] = [];
    const repo = {
      getParallelsForSection: async (talmud: string, sectionId: string, tractate: string) => {
        asked.push([talmud, sectionId, tractate]);
        return result.liveEntries.filter((e) => e.sourceRef.book === JT && e.sourceRef.sectionId === sectionId);
      },
    };
    const service = new ParallelService(repo as never, { hiddenProvenance: [] });
    const e = result.entries.find((x) => x.targetRef.canonicalRef === `${JT} 8:1:6`)!;
    expect((await service.getReverse(e))?.id).toBe(e.reverseId);
    expect(asked).toEqual([['yerushalmi', '8:1', 'shabbat']]);
    expect(byId.get(e.reverseId!)!.targetRef.canonicalRef).toBe('Berakhot 55a:6');
  });
});
