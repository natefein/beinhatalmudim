// Contract tests for HybridTextRepository (D-028):
//   - Curated tractates (Berakhot) route strictly to StaticJsonRepository (precomputed parallels intact).
//   - Live tractates (Shabbat, etc.) route strictly to SefariaLiveClient with [] parallels and 0 link fetches (D-005).

import { describe, expect, it, vi } from 'vitest';

import { ParallelService } from '../src/core/parallelService';
import { HybridTextRepository } from '../src/core/repositories/hybridTextRepository';
import { StaticJsonRepository } from '../src/core/repositories/staticJsonRepository';
import { MemoryLiveCache, SefariaLiveClient } from '../src/lib/sefariaLiveClient';
import { inMemoryLoader } from './helpers/inMemoryData';

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

describe('HybridTextRepository (D-028)', () => {
  it('routes Berakhot strictly to StaticJsonRepository with precomputed parallels and zero live API calls', async () => {
    const fetchFn = vi.fn(async () => jsonResponse({}));
    const staticRepo = new StaticJsonRepository(inMemoryLoader());
    const liveClient = new SefariaLiveClient({ fetchFn: fetchFn as unknown as typeof fetch, cache: new MemoryLiveCache() });
    const hybrid = new HybridTextRepository(staticRepo, liveClient);
    const service = new ParallelService(hybrid);

    const section = await hybrid.getSection('bavli', '2a', 'berakhot');
    expect(section).not.toBeNull();
    expect(section!.tractate).toBe('Berakhot');
    expect(section!.isLive).toBeUndefined();

    const parallels = await hybrid.getParallelsForSection('bavli', '2a', 'berakhot');
    expect(parallels.length).toBeGreaterThan(0);

    const spans = await service.getMarginSpans('bavli', '2a', 'berakhot');
    expect(spans.length).toBeGreaterThan(0);

    const sections = await hybrid.getSectionsForTractate('bavli', 'berakhot');
    expect(sections).toHaveLength(125);
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it('routes Shabbat text to SefariaLiveClient and serves precomputed baseline & Berakhot back-links with 0 Sefaria link calls (D-005, D-029, D-030)', async () => {
    const fetchFn = vi.fn(async () =>
      jsonResponse({
        ref: 'Shabbat 2a',
        heRef: 'שבת ב׳ א',
        versions: [
          { language: 'he', versionTitle: 'William Davidson Edition - Vocalized Aramaic', license: 'CC-BY-NC', text: ['מתני׳ יציאות השבת'] },
          { language: 'en', versionTitle: 'William Davidson Edition - English', license: 'CC-BY-NC', text: ['MISHNA: Carryings out'] },
        ],
      }),
    );
    const staticLoader = vi.fn(inMemoryLoader());
    const staticRepo = new StaticJsonRepository(staticLoader);
    const liveClient = new SefariaLiveClient({ fetchFn: fetchFn as unknown as typeof fetch, cache: new MemoryLiveCache() });
    const hybrid = new HybridTextRepository(staticRepo, liveClient);
    const service = new ParallelService(hybrid);

    // Live amud loads precomputed baseline parallels from static parallels/live-*.json with 0 Sefaria API calls (D-005, D-030)
    const shabbat2aParallels = await hybrid.getParallelsForSection('bavli', '2a', 'shabbat');
    expect(shabbat2aParallels.length).toBeGreaterThan(0);
    expect(shabbat2aParallels.some((e) => e.category === 'shared-mishnah')).toBe(true);
    expect((await service.getMarginSpans('bavli', '2a', 'shabbat')).length).toBeGreaterThan(0);
    // Out-of-range section returns [] with 0 Sefaria API calls
    expect(await hybrid.getParallelsForSection('bavli', '999a', 'shabbat')).toEqual([]);
    expect(fetchFn).toHaveBeenCalledTimes(0);

    // Live amud WITH precomputed Berakhot back-link loads from static parallels/live-*.json with 0 Sefaria API calls
    const revList = await hybrid.getParallelsForSection('bavli', '150a', 'shabbat');
    expect(revList.map((e) => e.id)).toContain('p-shabbat-150a.8_9--b-25b.11');
    const rev = revList.find((e) => e.id === 'p-shabbat-150a.8_9--b-25b.11')!;
    const resolvedBerakhot = await service.resolve(rev);
    expect(resolvedBerakhot.passage?.kind).toBe('talmud');
    expect(resolvedBerakhot.passage?.kind === 'talmud' && resolvedBerakhot.passage.displayTitle).toBe('Berakhot 25b');
    const fwd = await service.getReverse(rev);
    expect(fwd?.id).toBe('p-b-25b.11--shabbat-150a.8_9');
    expect((await service.getReverse(fwd!))?.id).toBe(rev.id);
    expect(fetchFn).toHaveBeenCalledTimes(0);

    // Section list is synchronous metadata from tractates.ts
    const bavliSections = await hybrid.getSectionsForTractate('bavli', 'shabbat');
    expect(bavliSections[0]!.sectionId).toBe('2a');
    expect(bavliSections.at(-1)!.sectionId).toBe('157b');
    expect(bavliSections).toHaveLength(312);

    const jtSections = await hybrid.getSectionsForTractate('yerushalmi', 'shabbat');
    expect(jtSections[0]!.sectionId).toBe('1:1');
    expect(jtSections.at(-1)!.sectionId).toBe('24:5');

    // Text section routes to SefariaLiveClient and carries isLive: true
    const sec = await hybrid.getSection('bavli', '2a', 'shabbat');
    expect(sec).not.toBeNull();
    expect(sec!.isLive).toBe(true);
    expect(sec!.displayTitle).toBe('Shabbat 2a');
    expect(fetchFn).toHaveBeenCalledTimes(1);
  });

  it('serves static Berakhot snippets with 0 liveClient calls and falls back to SefariaLiveClient.getSnippet for live-tractate snippets (D-030)', async () => {
    const fetchFn = vi.fn(async () =>
      jsonResponse({
        ref: 'Tosefta Sukkah 1',
        indexTitle: 'Tosefta Sukkah',
        versions: [
          { language: 'he', versionTitle: 'Vilna Edition', license: 'Public Domain', text: ['סוכה גבוהה', 'שורה שנייה'] },
          { language: 'en', actualLanguage: 'en', versionTitle: 'Sefaria Community Translation', license: 'CC0', text: ['A tall sukkah', 'Second line'] },
        ],
      }),
    );
    const staticRepo = new StaticJsonRepository(inMemoryLoader());
    const liveClient = new SefariaLiveClient({ fetchFn: fetchFn as unknown as typeof fetch, cache: new MemoryLiveCache() });
    const hybrid = new HybridTextRepository(staticRepo, liveClient);

    // Curated Berakhot static snippet resolves locally with 0 live API calls
    const berakhotSnip = await hybrid.getSnippet('Tosefta Berakhot 1:1');
    expect(berakhotSnip).not.toBeNull();
    expect(berakhotSnip!.corpus).toBe('tosefta');
    expect(fetchFn).toHaveBeenCalledTimes(0);

    // Live-tractate companion snippet not in public/data/snippets/ hydrates via SefariaLiveClient.getSnippet()
    const liveSnip = await hybrid.getSnippet('Tosefta Sukkah 1:1');
    expect(liveSnip).not.toBeNull();
    expect(liveSnip!.corpus).toBe('tosefta');
    expect(liveSnip!.segments[0]!.he).toBe('סוכה גבוהה');
    expect(liveSnip!.segments[0]!.en).toBe('A tall sukkah');
    expect(liveSnip!.nextContext?.index).toBe(2);
    expect(fetchFn).toHaveBeenCalledTimes(1);
  });
});
