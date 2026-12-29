// Offline pipeline & data integrity tests for D-030:
//   - All 7 live catalog tractates have precomputed baseline parallel files for both Bavli and Yerushalmi.
//   - Zero dangling reverseId pointers across every live and Berakhot parallel file.
//   - Sukkah 2a has bidirectional Shared Mishnah -> Jerusalem Talmud Sukkah 1:1 plus direct Talmud & Tosefta entries.
//   - All 73 D-029 Berakhot <-> live7 Mesoret HaShas bidirectional pairs remain intact.

import { describe, expect, it } from 'vitest';

import { TRACTATES, hasTalmud, isCuratedTractate, tractateIdForBookTitle, getTractateSectionIds } from '../src/app/tractates';
import { VERIFIED_SINGLE_LINE_LINKS } from '../scripts/build-live-tractate-parallels';
import { ParallelService } from '../src/core/parallelService';
import { liveParallelsFile, parallelsFile } from '../src/core/paths';
import { HybridTextRepository } from '../src/core/repositories/hybridTextRepository';
import { StaticJsonRepository } from '../src/core/repositories/staticJsonRepository';
import type { ParallelEntry, Talmud } from '../src/core/types';
import { MemoryLiveCache, SefariaLiveClient } from '../src/lib/sefariaLiveClient';
import { builtFiles, inMemoryLoader } from './helpers/inMemoryData';

const LIVE_TRACTATES = TRACTATES.filter((t) => !isCuratedTractate(t));

describe('Live catalog tractate baseline parallels (D-030)', () => {
  const files = builtFiles();
  const liveParallelEntries = new Map<string, ParallelEntry[]>();
  const allEntriesById = new Map<string, { file: string; entry: ParallelEntry }>();

  for (const [path, raw] of files) {
    if (!path.startsWith('parallels/')) continue;
    const entries = JSON.parse(raw) as ParallelEntry[];
    if (path.startsWith('parallels/live-')) liveParallelEntries.set(path, entries);
    for (const entry of entries) {
      allEntriesById.set(entry.id, { file: path, entry });
    }
  }

  it('produces precomputed parallel files for every available Talmud across all 47 live catalog tractates (10 Zeraim + 12 Moed + 7 Nashim + 8 Nezikin + 9 Kodashim + Niddah)', () => {
    expect(LIVE_TRACTATES).toHaveLength(47);
    for (const tractate of LIVE_TRACTATES) {
      const bavliFiles = [...liveParallelEntries.keys()].filter((p) => p.startsWith(`parallels/live-${tractate}-bavli-`));
      const jtFiles = [...liveParallelEntries.keys()].filter((p) => p.startsWith(`parallels/live-${tractate}-yerushalmi-`));
      if (hasTalmud(tractate, 'bavli')) {
        // Tamid has only 17 amudim (25b–33b, D-043)
        expect(bavliFiles.length, `${tractate} bavli`).toBeGreaterThan(Math.min(20, Math.floor(getTractateSectionIds('bavli', tractate).length * 0.8)));
      } else {
        expect(bavliFiles.length, `${tractate} bavli (Yerushalmi-only)`).toBe(0);
      }
      if (hasTalmud(tractate, 'yerushalmi')) {
        expect(jtFiles.length, `${tractate} yerushalmi`).toBeGreaterThan(15);
      } else {
        expect(jtFiles.length, `${tractate} yerushalmi (Bavli-only Kodashim)`).toBe(0);
      }

      const tractateEntries = [...bavliFiles, ...jtFiles].flatMap((p) => liveParallelEntries.get(p)!);
      const cats = new Set(tractateEntries.map((e) => e.category));
      // Shared Mishnah pairs need both Talmuds (none on Yerushalmi-only Zeraim/Shekalim or Bavli-only Kodashim)
      const expectedCats =
        hasTalmud(tractate, 'bavli') && hasTalmud(tractate, 'yerushalmi')
          ? new Set(['shared-mishnah', 'direct-talmud', 'tosefta', 'midrash'])
          : new Set(['direct-talmud', 'tosefta', 'midrash']);
      expect(cats, tractate).toEqual(expectedCats);
    }
  });

  it('maintains 100% valid reverseId pointers with zero dangling references across all built parallel files', () => {
    let checked = 0;
    const dangling: string[] = [];
    const badTarget: string[] = [];

    for (const [id, { entry }] of allEntriesById) {
      if (!entry.reverseId) continue;
      checked++;
      const target = allEntriesById.get(entry.reverseId);
      if (!target) {
        dangling.push(`${id} -> ${entry.reverseId}`);
        continue;
      }
      // For cross-amud spans (D-011/D-014), multiple amud entries legitimately share one reverse entry
      // anchored at the starting amud; verify the reverse entry's source matches our target and points back.
      if (target.entry.sourceRef.canonicalRef !== entry.targetRef.canonicalRef || !target.entry.reverseId) {
        badTarget.push(`${id} -> ${entry.reverseId}`);
      }

      // Also verify the reverse entry lives in the exact file the repository looks up
      const t = entry.targetRef;
      if (t.corpus === 'bavli' || t.corpus === 'yerushalmi' || t.corpus === 'bavli-other' || t.corpus === 'yerushalmi-other') {
        const targetTractate = tractateIdForBookTitle(t.book);
        if (targetTractate) {
          const targetTalmud: Talmud = t.corpus === 'yerushalmi' || t.corpus === 'yerushalmi-other' ? 'yerushalmi' : 'bavli';
          const bareSec = t.corpus === 'bavli-other' || t.corpus === 'yerushalmi-other' ? t.sectionId.split(' ').at(-1)! : t.sectionId;
          const expectedFile = isCuratedTractate(targetTractate)
            ? parallelsFile(targetTalmud, bareSec)
            : liveParallelsFile(targetTractate, targetTalmud, bareSec);
          expect(target.file, `${id} expected file`).toBe(expectedFile);
        }
      }
    }

    expect(dangling).toEqual([]);
    expect(badTarget).toEqual([]);
    expect(checked).toBeGreaterThan(5000);
  });

  it('connects Sukkah 2a bidirectionally to Jerusalem Talmud Sukkah 1:1 via Shared Mishnah and resolves both directions', async () => {
    const sukkah2a = liveParallelEntries.get(liveParallelsFile('sukkah', 'bavli', '2a')) ?? [];
    const jt11 = liveParallelEntries.get(liveParallelsFile('sukkah', 'yerushalmi', '1:1')) ?? [];

    const shared = sukkah2a.find(
      (e) =>
        e.category === 'shared-mishnah' &&
        e.targetRef.corpus === 'yerushalmi' &&
        e.targetRef.book === 'Jerusalem Talmud Sukkah' &&
        e.targetRef.sectionId === '1:1',
    );
    expect(shared).toBeDefined();
    expect(shared!.reverseId).toBeTruthy();

    const reverse = jt11.find((e) => e.id === shared!.reverseId);
    expect(reverse).toBeDefined();
    expect(reverse!.category).toBe('shared-mishnah');
    expect(reverse!.targetRef.book).toBe('Sukkah');
    expect(reverse!.targetRef.sectionId).toBe('2a');
    expect(reverse!.reverseId).toBe(shared!.id);

    // Also has Direct Talmud and Tosefta connections on Sukkah 2a
    expect(sukkah2a.some((e) => e.category === 'direct-talmud')).toBe(true);
    expect(sukkah2a.some((e) => e.category === 'tosefta' && e.snippetId === e.targetRef.canonicalRef)).toBe(true);

    // Verify ParallelService.getReverse works symmetrically through HybridTextRepository with 0 live calls
    const hybrid = new HybridTextRepository(
      new StaticJsonRepository(inMemoryLoader()),
      new SefariaLiveClient({ cache: new MemoryLiveCache() }),
    );
    const service = new ParallelService(hybrid);
    expect((await service.getReverse(shared!))?.id).toBe(reverse!.id);
    expect((await service.getReverse(reverse!))?.id).toBe(shared!.id);
  });

  it('makes all 156 Berakhot <-> live catalog Mesoret HaShas pairs bidirectional (73 D-029 + 8 D-035 + 5 D-038b1 + 11 D-038b2 + 7 D-038b3 + 10 D-040 + 22 D-042 + 20 D-043)', () => {
    const berakhotCross = [...allEntriesById.values()]
      .filter(({ file, entry }) => !file.startsWith('parallels/live-') && entry.category === 'direct-talmud' && (!entry.provenance || entry.provenance === 'mesorat-hashas') && entry.targetRef.corpus === 'bavli-other')
      .map(({ entry }) => entry);
    const bidirectional = berakhotCross.filter((e) => e.reverseId !== null);
    expect(bidirectional).toHaveLength(156);
    // D-043: with 48 / 48 Shas in the catalog, no one-way Berakhot Mesoret HaShas links remain
    expect(berakhotCross.filter((e) => e.reverseId === null)).toEqual([]);
    expect(bidirectional.filter((e) => /--(zevachim|menachot|chullin|bekhorot|arakhin|temurah|keritot|meilah|tamid|niddah)-/.test(e.id))).toHaveLength(20);
    // D-042: 22 Berakhot pairs into Sanhedrin–Horayot became pivotable (e.g. Berakhot 10b:9-10 <-> Sanhedrin 12b:8-9)
    const sanh = bidirectional.find((e) => e.id === 'p-b-10b.9_10--sanhedrin-12b.8_9');
    expect(sanh?.reverseId).toBe('p-sanhedrin-12b.8_9--b-10b.9_10');
    expect(allEntriesById.get(sanh!.reverseId!)?.file).toBe('parallels/live-sanhedrin-bavli-12b.json');
    expect(bidirectional.filter((e) => /--(sanhedrin|makkot|shevuot|avodah-zarah|horayot)-/.test(e.id))).toHaveLength(22);
    for (const fwd of bidirectional) {
      const rev = allEntriesById.get(fwd.reverseId!);
      expect(rev, fwd.id).toBeDefined();
      expect(rev!.entry.targetRef.book).toBe('Berakhot');
      expect(rev!.entry.reverseId).toBe(fwd.id);
    }
  });

  it('publishes the verified single-line Mesoret HaShas links on both sides, without a Yefeh Einayim credit (D-079)', () => {
    expect([...VERIFIED_SINGLE_LINE_LINKS.values()]).toEqual(['Shabbat 45b:2 <> Beitzah 40a:14']);
    const fwd = allEntriesById.get('p-shabbat-45b.2--beitzah-40a.14')!.entry;
    const rev = allEntriesById.get('p-beitzah-40a.14--shabbat-45b.2')!.entry;
    for (const e of [fwd, rev]) {
      expect(e.provenance, e.id).toBe('mesorat-hashas');
      expect(e.linkTypes, e.id).toEqual(['mesorat hashas']);
      expect(e.alsoAttestedBy ?? [], e.id).toEqual([]);
    }
    expect([fwd.reverseId, rev.reverseId]).toEqual([rev.id, fwd.id]);
    // The Yefeh Einayim pair it replaces is gone; other single-line links stay out (D-026).
    expect(allEntriesById.has('p-shabbat-45b.2--beitzah-40a.14_16')).toBe(false);
    expect(allEntriesById.has('p-shabbat-45b.2--shabbat-157a.2')).toBe(false);
  });
});
