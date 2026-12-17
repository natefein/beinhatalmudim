// Offline data-integrity & provenance tests for D-032: Tosefta Kifshutah — Pesachim Pilot.
// Verifies:
//   - Net-new Tosefta Kifshutah parallels exist in live-pesachim-*.json across both `tosefta` and bidirectional `direct-talmud`.
//   - 100% of TK entries carry provenanceRef + provenanceUrl and zero commentary prose fields.
//   - 100% bidirectional reverseId symmetry on TK two-hop Bavli <-> Yerushalmi pairs.
//   - ±1 segment snapping rescued drifted links (e.g. Pesachim 80a:1, Pesachim 2b:6).
//   - Localized provenanceCreditLabel formats EN & pure-Hebrew HE credits cleanly.

import { describe, expect, it } from 'vitest';

import { provenanceCreditLabel } from '../src/app/i18n';
import { ParallelService } from '../src/core/parallelService';
import { liveParallelsFile } from '../src/core/paths';
import { HybridTextRepository } from '../src/core/repositories/hybridTextRepository';
import { StaticJsonRepository } from '../src/core/repositories/staticJsonRepository';
import type { ParallelEntry } from '../src/core/types';
import { MemoryLiveCache, SefariaLiveClient } from '../src/lib/sefariaLiveClient';
import { builtFiles, inMemoryLoader } from './helpers/inMemoryData';

describe('Tosefta Kifshutah — Pesachim pilot (D-032)', () => {
  const files = builtFiles();
  const pesachimTk: ParallelEntry[] = [];
  const otherTk: ParallelEntry[] = [];
  const byId = new Map<string, { file: string; entry: ParallelEntry }>();

  for (const [path, raw] of files) {
    if (!path.startsWith('parallels/')) continue;
    const entries = JSON.parse(raw) as ParallelEntry[];
    for (const entry of entries) {
      byId.set(entry.id, { file: path, entry });
      if (entry.provenance === 'tosefta-kifshutah') {
        if (path.startsWith('parallels/live-pesachim-')) pesachimTk.push(entry);
        else otherTk.push(entry);
      }
    }
  }

  it('emits net-new TK parallels only on Pesachim across both tosefta and bidirectional direct-talmud', () => {
    expect(otherTk).toEqual([]);
    const tosefta = pesachimTk.filter((e) => e.category === 'tosefta');
    const direct = pesachimTk.filter((e) => e.category === 'direct-talmud');

    expect(tosefta.length).toBeGreaterThanOrEqual(90);
    expect(tosefta.some((e) => e.sourceRef.corpus === 'bavli')).toBe(true);
    expect(tosefta.some((e) => e.sourceRef.corpus === 'yerushalmi')).toBe(true);

    expect(direct.length).toBeGreaterThanOrEqual(30);
    expect(direct.length % 2).toBe(0);
    expect(direct.filter((e) => e.sourceRef.corpus === 'bavli').length).toBe(
      direct.filter((e) => e.sourceRef.corpus === 'yerushalmi').length,
    );
  });

  it('gives 100% of TK entries structured provenanceRef + provenanceUrl, pure Hebrew heRef on Tosefta, and zero commentary prose', () => {
    for (const e of pesachimTk) {
      expect(e.provenance).toBe('tosefta-kifshutah');
      expect(e.provenanceRef, e.id).toMatch(/^Tosefta Kifshutah on Pesachim \d+:\d+:\d+$/);
      expect(e.provenanceUrl, e.id).toMatch(/^https:\/\/www\.sefaria\.org\/Tosefta_Kifshutah_on_Pesachim\.\d+\.\d+\.\d+$/);
      expect(e.note, e.id).toBeNull();
      expect(e.sourceAnchor, e.id).toBeNull();

      if (e.category === 'tosefta') {
        expect(e.reverseId, e.id).toBeNull();
        expect(e.snippetId, e.id).toBe(e.targetRef.canonicalRef);
        expect(e.targetRef.heRef, e.id).toMatch(/^[א-ת]/);
        expect(e.targetRef.heRef, e.id).not.toMatch(/[A-Za-z]/);
      }
    }
  });

  it('maintains 100% symmetric reverseId links on all two-hop Bavli <-> Yerushalmi pairs and resolves them offline', async () => {
    const direct = pesachimTk.filter((e) => e.category === 'direct-talmud');
    const hybrid = new HybridTextRepository(
      new StaticJsonRepository(inMemoryLoader()),
      new SefariaLiveClient({ cache: new MemoryLiveCache() }),
    );
    const service = new ParallelService(hybrid);

    for (const e of direct) {
      expect(e.reverseId, e.id).toBeTruthy();
      expect(e.snippetId, e.id).toBeNull();
      const rev = byId.get(e.reverseId!);
      expect(rev, e.id).toBeDefined();
      expect(rev!.entry.provenance).toBe('tosefta-kifshutah');
      expect(rev!.entry.reverseId).toBe(e.id);
      expect(rev!.entry.sourceRef.canonicalRef).toBe(e.targetRef.canonicalRef);
      expect(rev!.entry.targetRef.canonicalRef).toBe(e.sourceRef.canonicalRef);
    }

    const sample = direct.find((e) => e.sourceRef.corpus === 'bavli')!;
    const revResolved = await service.getReverse(sample);
    expect(revResolved?.id).toBe(sample.reverseId);
    expect((await service.getReverse(revResolved!))?.id).toBe(sample.id);
  });

  it('includes ±1 segment-snapped rescues on known drifted Sefaria links', () => {
    const p80a = JSON.parse(files.get(liveParallelsFile('pesachim', 'bavli', '80a'))!) as ParallelEntry[];
    const p2b = JSON.parse(files.get(liveParallelsFile('pesachim', 'bavli', '2b'))!) as ParallelEntry[];
    expect(
      p80a.some(
        (e) =>
          e.provenance === 'tosefta-kifshutah' &&
          e.sourceRef.canonicalRef === 'Pesachim 80a:1' &&
          e.targetRef.canonicalRef === 'Tosefta Pesachim (Lieberman) 6:2',
      ),
    ).toBe(true);
    expect(
      p2b.some(
        (e) =>
          e.provenance === 'tosefta-kifshutah' &&
          e.sourceRef.canonicalRef === 'Pesachim 2b:6' &&
          e.targetRef.canonicalRef === 'Tosefta Pesachim (Lieberman) 3:18',
      ),
    ).toBe(true);
  });

  it('formats localized EN and pure-Hebrew HE provenance credits with chapter:halakha', () => {
    const sample = pesachimTk.find((e) => e.provenanceRef === 'Tosefta Kifshutah on Pesachim 1:1:2')!;
    expect(sample).toBeDefined();
    expect(provenanceCreditLabel(sample, 'en')).toBe('via Tosefta Kifshutah 1:1');
    const he = provenanceCreditLabel(sample, 'he')!;
    expect(he).toBe('עפ״י תוספתא כפשוטה א׳:א׳');
    expect(he).not.toMatch(/[A-Za-z]/);
  });
});
