// D-048 – D-063: Yefeh Einayim on live tractates — Shabbat 2a–11b (Batches 1 and 1b), 11b–26a (Batches 2 and 2b), 26a–38b (Batches 3 and 3b), 39a–49b (Batches 4 and 4b), 50a–54a (Batches 5 and 5b), 55a–68a (Batches 6 and 6b), 68b–80a (Batches 7 and 7b), 80b–98b (Batch 8). Every approved entry is emitted with
// Yefeh Einayim provenance and a symmetric reverse entry; every corroboration credits Yefeh Einayim on both
// directions of an existing parallel without duplicating it; /updates shows 2/48 complete, Berakhot and Shabbat (D-077).

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

import { MESSAGES, amudRangeLabel, entrySources } from '../src/app/i18n';
import type { CoverageReport, ParallelEntry } from '../src/core/types';
import { LIVE_APPROVED_FILE, type LiveYeBatch } from '../scripts/lib/liveYefehEinayim';
import { builtFiles } from './helpers/inMemoryData';

const RAW = resolve(__dirname, '..', 'raw');
const batch = JSON.parse(readFileSync(resolve(RAW, 'shabbat-2a-11b.approved.json'), 'utf8')) as LiveYeBatch & {
  entries: (LiveYeBatch['entries'][number] & { seedIds: string[]; verification: string })[];
  corroborations: (LiveYeBatch['corroborations'][number] & { seedIds: string[]; verification: string })[];
};
const seed = JSON.parse(readFileSync(resolve(RAW, 'shabbat-2a-11b.yefeh-einayim.json'), 'utf8')) as { entries: { id: string }[] };
type Batch = typeof batch;
const loadBatch = (pages: string) => ({
  pages,
  batch: JSON.parse(readFileSync(resolve(RAW, `shabbat-${pages}.approved.json`), 'utf8')) as Batch,
  seed: JSON.parse(readFileSync(resolve(RAW, `shabbat-${pages}.yefeh-einayim.json`), 'utf8')) as {
    entries: { id: string; targetCategory: string }[];
  },
});
/** Batches after 1/1b, with their approved counts (D-050/D-052: 11b–26a, D-051/D-052: 26a–38b, D-054/D-055: 39a–49b, D-056/D-057: 50a–54a, D-058/D-059/D-061: 55a–68a, D-061/D-062: 68b–80a, D-063/D-064/D-065: 80b–98b, D-065: 99a–121b, D-069: 121b–129b, D-073 – D-075: 129b–142b, D-076 – D-077: 142b–157b). */
const LATER = [
  { ...loadBatch('11b-26a'), decision: 'D-050', entries: 39, corroborations: 40 },
  { ...loadBatch('26a-38b'), decision: 'D-051', entries: 62, corroborations: 36 },
  { ...loadBatch('39a-49b'), decision: 'D-054', entries: 19, corroborations: 29 },
  { ...loadBatch('50a-54a'), decision: 'D-056', entries: 13, corroborations: 15 },
  { ...loadBatch('55a-68a'), decision: 'D-058', entries: 11, corroborations: 32 },
  { ...loadBatch('68b-80a'), decision: 'D-061', entries: 33, corroborations: 29 },
  { ...loadBatch('80b-98b'), decision: 'D-063', entries: 87, corroborations: 35 },
  { ...loadBatch('99a-121b'), decision: 'D-065', entries: 114, corroborations: 64 },
  { ...loadBatch('121b-129b'), decision: 'D-069', entries: 16, corroborations: 25 },
  { ...loadBatch('129b-142b'), decision: 'D-073', entries: 63, corroborations: 50 },
  { ...loadBatch('142b-157b'), decision: 'D-076', entries: 74, corroborations: 29 },
];
const batch2 = LATER[0]!.batch;
const laterEntries = LATER.reduce((n, b) => n + b.batch.entries.length, 0);

const all = (): Map<string, ParallelEntry> => {
  const m = new Map<string, ParallelEntry>();
  for (const [p, text] of builtFiles()) if (p.startsWith('parallels/')) for (const e of JSON.parse(text) as ParallelEntry[]) m.set(e.id, e);
  return m;
};

describe('Yefeh Einayim on Shabbat 2a–11b (D-048)', () => {
  it('names its batch files so the live pipeline (not the Berakhot strategy) reads them', () => {
    expect(LIVE_APPROVED_FILE.test('shabbat-2a-11b.approved.json')).toBe(true);
    expect(LIVE_APPROVED_FILE.test('rosh-hashanah-2a-9b.approved.json')).toBe(true);
    expect(LIVE_APPROVED_FILE.test('berakhot-2a-5b.approved.json')).toBe(false);
    expect(batch.status).toBe('approved');
    expect(batch.tractate).toBe('shabbat');
    // Every approved row traces back to a transcribed seed row, and records its local-text evidence.
    const seedIds = new Set(seed.entries.map((e) => e.id));
    for (const x of [...batch.entries, ...batch.corroborations]) {
      expect(x.seedIds.length).toBeGreaterThan(0);
      for (const id of x.seedIds) expect(seedIds.has(id), id).toBe(true);
      expect(x.verification.length).toBeGreaterThan(20);
    }
    expect(batch.entries).toHaveLength(24); // + 2 Sifra rows resolved in Batch 2b (D-052)
    expect(batch.corroborations).toHaveLength(23);
    // Batch 1b: the three Shabbat <-> Yerushalmi Berakhot pairs deferred in Batch 1 (waiting for the English text of
    // Shabbat 9b / 11a, which their curated reverse snippet needs, D-026) are now approved; nothing stays deferred.
    const deferred = (batch as unknown as { deferred: { id: string }[] }).deferred;
    expect(deferred).toEqual([]);
    const ids = batch.entries.map((e) => e.id);
    for (const id of ['ye-sha-9b-yt-01', 'ye-sha-9b-yt-04', 'ye-sha-11a-yt-02']) expect(ids).toContain(id);
    // No seed row is approved twice, and no existing parallel is corroborated twice.
    const used = [...batch.entries, ...batch.corroborations].flatMap((x) => x.seedIds);
    expect(new Set(used).size).toBe(used.length);
    const corr = batch.corroborations.map((c) => c.existingId);
    expect(new Set(corr).size).toBe(corr.length);
  });

  it('emits every approved parallel with Yefeh Einayim provenance, its dibbur hamatchil, and a symmetric reverse', () => {
    const byId = all();
    const forward = [...byId.values()].filter(
      (e) => e.provenance === 'yefeh-einayim' && e.sourceRef.book === 'Shabbat' && e.sourceRef.corpus === 'bavli',
    );
    // Batches 1/1b (2a–11b) + every later batch, + the reverses of Shabbat 46b:4 <-> 157a:5 (D-054) and 50a:10 <-> 125b:7 (D-056), which also start on Bavli Shabbat
    expect(forward).toHaveLength(24 + laterEntries + 2);
    for (const a of batch.entries) {
      const e = forward.find((x) => x.sourceRef.canonicalRef === a.sourceRef.canonicalRef && x.targetRef.canonicalRef === a.targetRef.sefariaRef);
      expect(e, `${a.id} ${a.sourceRef.canonicalRef} -> ${a.targetRef.sefariaRef}`).toBeTruthy();
      expect(e!.sourceAnchor).toBe(a.sourceAnchor);
      expect(entrySources(e!, 'en')[0]!.viaLabel).toBe('via Yefeh Einayim');
      expect(entrySources(e!, 'he')[0]!.viaLabel).toBe('עפ״י יפה עיניים');
      if (a.targetCategory === 'midrash') {
        expect(e!.reverseId).toBeNull();
        expect(e!.targetRef.heRef).toMatch(/^[א-ת]/);
        continue;
      }
      const rev = byId.get(e!.reverseId!);
      expect(rev, `reverse of ${e!.id}`).toBeTruthy();
      expect(rev!.reverseId).toBe(e!.id);
      expect(rev!.provenance).toBe('yefeh-einayim');
      expect(rev!.targetRef.canonicalRef).toBe(e!.sourceRef.canonicalRef);
    }
    // Pairs with Yerushalmi Berakhot (curated): the reverse entry points at the live Bavli as 'bavli-other' with a static
    // snippet carrying the Hebrew and English of the Shabbat line (Batch 1b).
    for (const [fwd, back] of [
      ['p-shabbat-3a.2--y-2.6.3', 'p-y-2.6.3--shabbat-3a.2'],
      ['p-shabbat-9b.1--y-1.2.8', 'p-y-1.2.8--shabbat-9b.1'],
      ['p-shabbat-9b.3--y-4.1.16', 'p-y-4.1.16--shabbat-9b.3'],
      ['p-shabbat-11a.8--y-1.2.9', 'p-y-1.2.9--shabbat-11a.8'],
    ] as const) {
      expect(byId.get(fwd)?.reverseId, fwd).toBe(back);
      const rev = byId.get(back)!;
      expect(rev.provenance).toBe('yefeh-einayim');
      expect(rev.targetRef.corpus).toBe('bavli-other');
      expect(rev.snippetId).toBeTruthy();
      const snip = JSON.parse(builtFiles().get(`snippets/${rev.snippetId!.replace(/ /g, '_').replace(':', '.')}.json`)!) as { segments: { he: string; en: string }[] };
      expect(snip.segments.every((g) => g.he !== '' && g.en !== '')).toBe(true);
    }
  });

  it('credits Yefeh Einayim on both directions of every corroborated parallel without duplicating it', () => {
    const byId = all();
    for (const c of batch.corroborations) {
      const e = byId.get(c.existingId)!;
      expect(e, c.existingId).toBeTruthy();
      expect(e.provenance ?? 'sefaria').not.toBe('yefeh-einayim');
      expect(e.alsoAttestedBy?.map((a) => a.source)).toContain('yefeh-einayim');
      if (e.reverseId) expect(byId.get(e.reverseId)!.alsoAttestedBy?.map((a) => a.source)).toContain('yefeh-einayim');
      // Source line: the primary source plus Yefeh Einayim, in English and Latin-free Hebrew (D-046).
      const en = entrySources(e, 'en').map((s) => s.shortLabel);
      expect(en).toContain('Yefeh Einayim');
      const he = entrySources(e, 'he').map((s) => s.shortLabel);
      expect(he).toContain('יפה עיניים');
      for (const s of he) expect(s).not.toMatch(/[A-Za-z]/);
      // Never a second entry for the same pair
      const same = [...byId.values()].filter((x) => x.sourceRef.canonicalRef === e.sourceRef.canonicalRef && x.targetRef.canonicalRef === e.targetRef.canonicalRef);
      expect(same).toHaveLength(1);
    }
  });

  it('shows 2/48 complete on /updates, with Shabbat complete (2a–157b, D-077)', () => {
    const cov = JSON.parse(builtFiles().get('coverage.json')!) as CoverageReport;
    const ye = cov.totals.bySource.yefehEinayim;
    expect(ye.tractates).toBe(2);
    expect(ye.inProgress).toBe(0);
    const shabbat = cov.tractates.find((t) => t.id === 'shabbat')!.sources.yefehEinayim;
    expect(shabbat.progress).toEqual({ status: 'complete', pages: '2a-157b' });
    // Bavli-side entries + reverses on Yerushalmi Shabbat — Batch 1/1b: 24 + 8; Batch 2/2b: 31 + 9; Batch 3/3b: 48 + 4 (D-052, D-053) + 1 (D-068);
    // Batch 4/4b: 19 + 6 on Yerushalmi Shabbat + 1 on Shabbat 157a (D-054, D-055);
    // Batch 5/5b: 12 + 4 on Yerushalmi Shabbat + 1 on Shabbat 125b (D-056, D-057); Batch 6/6b: 7 + 1 (59a, D-058, D-059, D-061);
    // Batch 7/7b: 24 + 9 on Yerushalmi Shabbat (D-061) + 7 (D-062) + 2 (D-068); Batch 8: 42 + 8 on Yerushalmi Shabbat (D-063) + 17 (D-064) + 1 (D-065) + 3 (D-066);
    // Batch 9/9b: 58 + 6 on Yerushalmi Shabbat (D-065) + 41 + 8 on Yerushalmi Shabbat (D-066) + 4 (D-067) + 4 (D-068); Batch 10/10b: 13 + 8 on Yerushalmi Shabbat (D-069) + 3 (D-070);
    // the D-071 wording pass over Batches 1-8: 38 + 2 on Yerushalmi Shabbat (6:3, 7:2);
    // the D-072 pass over Batches 9-10 and the D-071 fetch: 13 + 1 on Yerushalmi Shabbat (16:1).
    // Batch 11/11b: 44 + 5 on Yerushalmi Shabbat (D-073) + 18 + 4 on Yerushalmi Shabbat (D-074) + 1 (D-075); Batch 12: 47 + 5 on Yerushalmi Shabbat (2:6, 3:3, 4:1, 14:3; D-076); Batches 12b and 12c: 26, and Shabbat 104b:2 <-> Gittin 19a:8 (D-077); 149b:2 <-> JT Bava Metzia 5:5:8 (D-078);
    // two citations read in the print: 31b:3 -> Vayikra Rabbah 27:7, and 64b:10-11 <-> JT Shabbat 6:5:2 on both sides; 13a:10 -> Sifra, Acharei Mot 13:15;
    // 45b:2 <-> Beitzah 40a is not in the print and is now a Mesoret HaShas pair (D-079);
    // the D-079 fetch: 31b:3 -> Bereshit Rabbah 99:7 and Aggadat Bereshit 15:1, 64b:15 -> Sifra, Zavim 9:12 (D-080).
    expect(shabbat.count).toBe(32 + 40 + 53 + 26 + 17 + 8 + 42 + 71 + 121 + 24 + 40 + 14 + 49 + 22 + 1 + 52 + 26 + 1 + 1 + 3 + 1 - 1 + 3);
    expect(cov.tractates.find((t) => t.id === 'berakhot')!.sources.yefehEinayim.progress?.status).toBe('complete');
    expect(ye.entries).toBe(cov.tractates.reduce((n, t) => n + t.sources.yefehEinayim.count, 0));
    expect(amudRangeLabel('2a-157b', 'en')).toBe('2a–157b');
    expect(MESSAGES.he.updatesYeInProgress('2a-157b')).toBe('בתהליך · ב׳ ע״א–קנ״ז ע״ב');
  });
});

describe.each(LATER)('Yefeh Einayim on Shabbat $pages ($decision)', ({ pages, batch: batch2, seed: seed2, entries, corroborations }) => {
  it('traces every approved row to one seed row with local-text evidence, and uses no seed row or existing id twice', () => {
    expect(LIVE_APPROVED_FILE.test(`shabbat-${pages}.approved.json`)).toBe(true);
    expect(batch2.status).toBe('approved');
    expect(batch2.tractate).toBe('shabbat');
    expect(batch2.entries).toHaveLength(entries);
    expect(batch2.corroborations).toHaveLength(corroborations);
    const seedIds = new Map(seed2.entries.map((e) => [e.id, e]));
    const used = [...batch2.entries, ...batch2.corroborations].flatMap((x) => x.seedIds);
    expect(new Set(used).size).toBe(used.length);
    for (const x of [...batch2.entries, ...batch2.corroborations]) {
      for (const id of x.seedIds) {
        expect(seedIds.has(id), id).toBe(true);
        // Yalkut Shimoni, Mishnah and cross-Shas phrase lists are recorded only (Berakhot / D-049 threshold).
        expect(['yalkut-shimoni', 'mishnah', 'lexical-list']).not.toContain(seedIds.get(id)!.targetCategory);
      }
      expect(x.verification.length).toBeGreaterThan(20);
    }
    const corr = batch2.corroborations.map((c) => c.existingId);
    expect(new Set(corr).size).toBe(corr.length);
    // No two batches credit the same existing parallel or approve the same pair.
    for (const other of [batch, ...LATER.map((b) => b.batch)].filter((b) => b !== batch2)) {
      for (const id of other.corroborations.map((c) => c.existingId)) expect(corr).not.toContain(id);
      const pairs = new Set(other.entries.map((e) => `${e.sourceRef.canonicalRef}|${e.targetRef.sefariaRef}`));
      for (const e of batch2.entries) expect(pairs.has(`${e.sourceRef.canonicalRef}|${e.targetRef.sefariaRef}`)).toBe(false);
    }
  });

  it('emits every parallel of the batch with Yefeh Einayim provenance and a symmetric reverse, and credits every corroboration on both sides', () => {
    const byId = all();
    for (const a of batch2.entries) {
      const e = [...byId.values()].find(
        (x) => x.provenance === 'yefeh-einayim' && x.sourceRef.canonicalRef === a.sourceRef.canonicalRef && x.targetRef.canonicalRef === a.targetRef.sefariaRef,
      );
      expect(e, `${a.id} ${a.sourceRef.canonicalRef} -> ${a.targetRef.sefariaRef}`).toBeTruthy();
      expect(e!.sourceAnchor).toBe(a.sourceAnchor);
      expect(entrySources(e!, 'he')[0]!.viaLabel).toBe('עפ״י יפה עיניים');
      if (a.targetCategory === 'midrash') {
        expect(e!.reverseId).toBeNull();
        expect(e!.targetRef.heRef).toMatch(/^[א-ת]/);
        continue;
      }
      const rev = byId.get(e!.reverseId!)!;
      expect(rev.reverseId).toBe(e!.id);
      expect(rev.provenance).toBe('yefeh-einayim');
    }
    for (const c of batch2.corroborations) {
      const e = byId.get(c.existingId)!;
      expect(e, c.existingId).toBeTruthy();
      expect(e.provenance ?? 'sefaria').not.toBe('yefeh-einayim');
      expect(e.alsoAttestedBy?.map((x) => x.source)).toContain('yefeh-einayim');
      if (e.reverseId) expect(byId.get(e.reverseId)!.alsoAttestedBy?.map((x) => x.source)).toContain('yefeh-einayim');
      for (const s of entrySources(e, 'he').map((x) => x.shortLabel)) expect(s).not.toMatch(/[A-Za-z]/);
    }
  });
});
