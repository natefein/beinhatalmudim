// D-048: Yefeh Einayim on live tractates — Shabbat Batch 1 (2a–11b). Every approved entry is emitted with
// Yefeh Einayim provenance and a symmetric reverse entry; every corroboration credits Yefeh Einayim on both
// directions of an existing parallel without duplicating it; /updates keeps 1/48 complete with Shabbat in progress.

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
    expect(batch.entries).toHaveLength(10);
    expect(batch.corroborations).toHaveLength(17);
    // Three verified Shabbat <-> Yerushalmi Berakhot pairs wait for the English text of Shabbat 9b / 11a, which their
    // curated reverse snippet needs (every other-tractate snippet carries full English, D-026).
    const deferred = (batch as unknown as { deferred: { id: string; blockedOn: string }[] }).deferred;
    expect(deferred.map((d) => d.id)).toEqual(['ye-sha-9b-yt-01', 'ye-sha-9b-yt-04', 'ye-sha-11a-yt-02']);
    for (const d of deferred) expect(d.blockedOn).toMatch(/^English text of Shabbat (9b|11a)/);
  });

  it('emits every approved parallel with Yefeh Einayim provenance, its dibbur hamatchil, and a symmetric reverse', () => {
    const byId = all();
    const forward = [...byId.values()].filter(
      (e) => e.provenance === 'yefeh-einayim' && e.sourceRef.book === 'Shabbat' && e.sourceRef.corpus === 'bavli',
    );
    expect(forward).toHaveLength(10);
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
    // Deferred pairs are not built yet.
    expect(byId.has('p-shabbat-11a.8--y-1.2.9')).toBe(false);
    expect(byId.has('p-y-1.2.9--shabbat-11a.8')).toBe(false);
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

  it('keeps 1/48 complete on /updates, with Shabbat in progress (2a–11b)', () => {
    const cov = JSON.parse(builtFiles().get('coverage.json')!) as CoverageReport;
    const ye = cov.totals.bySource.yefehEinayim;
    expect(ye.tractates).toBe(1);
    expect(ye.inProgress).toBe(1);
    const shabbat = cov.tractates.find((t) => t.id === 'shabbat')!.sources.yefehEinayim;
    expect(shabbat.progress).toEqual({ status: 'in-progress', pages: '2a-11b' });
    expect(shabbat.count).toBe(17); // 10 Bavli-side entries + 7 reverse entries on Yerushalmi Shabbat
    expect(cov.tractates.find((t) => t.id === 'berakhot')!.sources.yefehEinayim.progress?.status).toBe('complete');
    expect(ye.entries).toBe(cov.tractates.reduce((n, t) => n + t.sources.yefehEinayim.count, 0));
    expect(amudRangeLabel('2a-11b', 'en')).toBe('2a–11b');
    expect(MESSAGES.he.updatesYeInProgress('2a-11b')).toBe('בתהליך · ב׳ ע״א–י״א ע״ב');
  });
});
