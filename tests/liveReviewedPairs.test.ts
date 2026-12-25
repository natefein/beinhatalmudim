// Guggenheimer inside Shabbat (D-087): the reviewed lists of a live tractate are applied exactly, no Yefeh Einayim citation
// is lost when a whole-amud link is narrowed, and only references are published.

import { resolve } from 'node:path';

import { beforeAll, describe, expect, it } from 'vitest';

import { type BuildResult, buildData } from '../scripts/build-berakhot-data';
import { LIVE_REJECT_CODES, readLiveReviewedPairs } from '../scripts/lib/liveReviewedPairs';
import { readLiveYefehEinayimBatches } from '../scripts/lib/liveYefehEinayim';
import { DROP_CODES } from '../scripts/lib/reviewedPairs';
import type { ParallelEntry } from '../src/core/types';

const RAW = resolve(__dirname, '..', 'raw');
const JT = 'Jerusalem Talmud Shabbat';
const { file, pairs } = readLiveReviewedPairs(RAW)[0]!;
let result: BuildResult;
let byId: Map<string, ParallelEntry>;
/** "Bavli ref|Yerushalmi ref" of every direct link inside Shabbat, with its entries (one for each direction). */
let links: Map<string, ParallelEntry[]>;

beforeAll(() => {
  result = buildData({ rawDir: RAW });
  byId = new Map([...result.entries, ...result.liveEntries].map((e) => [e.id, e]));
  links = new Map();
  for (const e of result.liveEntries) {
    const [b, y] = e.sourceRef.corpus === 'bavli' ? [e.sourceRef, e.targetRef] : [e.targetRef, e.sourceRef];
    if (e.category !== 'direct-talmud' || b.book !== 'Shabbat' || y.book !== JT) continue;
    const key = `${b.canonicalRef}|${y.canonicalRef}`;
    links.set(key, [...(links.get(key) ?? []), e]);
  }
});

const both = (bavli: string, yerushalmi: string) => {
  const found = links.get(`${bavli}|${yerushalmi}`) ?? [];
  expect(found.map((e) => e.sourceRef.corpus).sort(), `${bavli} <> ${yerushalmi}`).toEqual(['bavli', 'yerushalmi']);
  expect(found[0]!.reverseId).toBe(found[1]!.id);
  expect(found[1]!.reverseId).toBe(found[0]!.id);
  return found;
};
const marks = (e: ParallelEntry) => (e.alsoAttestedBy ?? []).map((a) => a.source);

describe('Guggenheimer inside Shabbat (D-087)', () => {
  it('has one reviewed file, with a code and a reason for every dropped link and every reference that made no pair', () => {
    expect(readLiveReviewedPairs(RAW)).toHaveLength(1);
    expect(file).toMatch(/shabbat-pairs\.json$/);
    expect(Object.fromEntries((['reanchored', 'dropped', 'added', 'attested', 'rejected'] as const).map((k) => [k, pairs[k].length]))).toEqual({
      reanchored: 302,
      dropped: 60,
      added: 17,
      attested: 22,
      rejected: 25,
    });
    for (const d of pairs.dropped) expect(DROP_CODES).toContain(d.code);
    for (const r of pairs.rejected) expect(LIVE_REJECT_CODES).toContain(r.code);
    for (const r of [...pairs.dropped, ...pairs.rejected]) expect(r.reason.length, r.yerushalmi).toBeGreaterThan(20);
  });

  it('moves each narrowed link to its lines in both directions, and never credits him on a link that Sefaria has', () => {
    for (const r of pairs.reanchored) {
      expect(links.has(`${r.from}|${r.yerushalmi}`), `${r.from} <> ${r.yerushalmi}`).toBe(false);
      for (const e of both(r.to, r.yerushalmi)) {
        expect(e.provenance ?? 'sefaria', e.id).toBe('sefaria');
        expect(marks(e), e.id).not.toContain('guggenheimer');
      }
    }
  });

  it('removes every dropped link', () => {
    for (const d of pairs.dropped) expect(links.has(`${d.bavli}|${d.yerushalmi}`), `${d.bavli} <> ${d.yerushalmi}`).toBe(false);
  });

  it('builds his own pairs in both directions, credited to his note, with no prose', () => {
    for (const a of pairs.added) {
      for (const e of both(a.bavli, a.yerushalmi)) {
        expect([e.provenance, e.provenanceRef, e.note, e.sourceAnchor], e.id).toEqual(['guggenheimer', `Guggenheimer on ${a.yerushalmi}`, null, null]);
        expect(e.provenanceUrl).toMatch(/^https:\/\/www\.sefaria\.org\/Jerusalem_Talmud_Shabbat\.\d+\.\d+\.\d+$/);
      }
    }
  });

  it('adds him as second witness only to pairs that Sefaria does not have', () => {
    for (const a of pairs.attested) for (const e of both(a.bavli, a.yerushalmi)) expect(marks(e), e.id).toContain('guggenheimer');
    const credited = [...links.values()].flat().filter((e) => marks(e).includes('guggenheimer'));
    expect(credited).toHaveLength(2 * pairs.attested.length);
    for (const e of credited) expect(['yefeh-einayim', 'tosefta-kifshutah']).toContain(e.provenance);
  });

  it('keeps every Yefeh Einayim citation: each narrowed link still holds the line that he cites', () => {
    const narrowed = new Set(pairs.reanchored.map((r) => `${r.to}|${r.yerushalmi}`));
    const corroborations = readLiveYefehEinayimBatches(RAW).flatMap(({ batch }) => (batch.tractate === 'shabbat' ? batch.corroborations : []));
    expect(corroborations).toHaveLength(407);
    let checked = 0;
    for (const c of corroborations) {
      const e = byId.get(c.existingId)!;
      expect(marks(e), c.existingId).toContain('yefeh-einayim');
      const [b, y] = e.sourceRef.corpus === 'bavli' ? [e.sourceRef, e.targetRef] : [e.targetRef, e.sourceRef];
      if (!narrowed.has(`${b.canonicalRef}|${y.canonicalRef}`)) continue;
      const [, amud, line] = c.anchorLine.match(/^Shabbat (\d+[ab]):(\d+)/)!;
      expect(b.sectionId, c.existingId).toBe(amud);
      expect(Number(line) >= b.startSegment! && Number(line) <= b.endSegment!, `${c.anchorLine} in ${b.canonicalRef}`).toBe(true);
      checked++;
    }
    expect(checked).toBe(130);
    const coverage = JSON.parse(JSON.stringify(result.files.get('coverage.json'))) as { tractates: { id: string; sources: { yefehEinayim: { count: number } } }[] };
    expect(coverage.tractates.find((t) => t.id === 'shabbat')!.sources.yefehEinayim.count).toBe(646);
  });
});
