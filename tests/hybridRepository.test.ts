// Contract tests for HybridTextRepository (D-028):
//   - Curated tractates (Berakhot) route strictly to StaticJsonRepository (precomputed parallels intact).
//   - Live tractates (Shabbat, etc.) route strictly to SefariaLiveClient with [] parallels and 0 link fetches (D-005).

import { beforeAll, describe, expect, it, vi } from 'vitest';

import { ParallelService } from '../src/core/parallelService';
import { HybridTextRepository } from '../src/core/repositories/hybridTextRepository';
import { StaticJsonRepository, fetchLoader } from '../src/core/repositories/staticJsonRepository';
import { MemoryLiveCache, SefariaLiveClient } from '../src/lib/sefariaLiveClient';
import { inMemoryLoader } from './helpers/inMemoryData';

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

describe('HybridTextRepository (D-028)', () => {
  beforeAll(() => {
    // Warm the lazy in-memory buildData() snapshot once outside individual 5s test timeouts.
    inMemoryLoader();
  }, 15_000);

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

  it('falls through to SefariaLiveClient.getSnippet when a static host returns 200 HTML SPA fallback or errors on a missing snippet', async () => {
    const originalFetch = globalThis.fetch;
    const spaFetch = vi.fn(async (url: string | URL) => {
      const s = String(url);
      if (s.includes('Sifrei_Devarim_41.25')) {
        return new Response('<!doctype html><div id="root"></div>', { status: 200, headers: { 'content-type': 'text/html; charset=utf-8' } });
      }
      // Also simulate a CDN returning HTML without a text/html content-type
      return new Response('<!doctype html><html></html>', { status: 200, headers: { 'content-type': 'text/plain' } });
    });
    vi.stubGlobal('fetch', spaFetch);
    try {
      const liveFetch = vi.fn(async () =>
        jsonResponse({
          ref: 'Sifrei Devarim 41',
          indexTitle: 'Sifrei Devarim',
          versions: [
            { language: 'he', versionTitle: 'Sefaria Vocalized Edition', license: 'CC0', text: ['פסקה א', 'פסקה ב'] },
            { language: 'en', actualLanguage: 'en', versionTitle: 'Trans. by Marty Jaffee, 2015', license: 'CC-BY-NC', text: ['Para 1', 'Para 2'] },
          ],
        }),
      );
      const staticRepo = new StaticJsonRepository(fetchLoader('/data'));
      const liveClient = new SefariaLiveClient({ fetchFn: liveFetch as unknown as typeof fetch, cache: new MemoryLiveCache() });
      const hybrid = new HybridTextRepository(staticRepo, liveClient);

      const s1 = await hybrid.getSnippet('Sifrei Devarim 41:25');
      expect(s1).not.toBeNull();
      expect(s1!.collection).toBe('Sifrei Devarim');
      expect(s1!.segments[0]!.he).toBe('פסקה א');

      const s2 = await hybrid.getSnippet('Sifrei Devarim 41:1');
      expect(s2).not.toBeNull();
      expect(s2!.segments[0]!.en).toBe('Para 1');
      expect(liveFetch).toHaveBeenCalledTimes(1); // cached section reused
    } finally {
      vi.stubGlobal('fetch', originalFetch);
    }
  });

  it('passes the source Hebrew anchor from ParallelService.resolve so re-segmented Sifrei Devarim 41:25 snaps to segment 18', async () => {
    const taanitSegs = Array.from({ length: 12 }, (_, i) =>
      i === 10
        ? 'וּמְנָא לַן דְּבִתְפִלָּה — דְּתַנְיָא: לְאַהֲבָה אֶת ה׳ אֱלֹהֵיכֶם וּלְעָבְדוֹ בְּכָל לְבַבְכֶם, אֵיזוֹ הִיא עֲבוֹדָה שֶׁהִיא בַּלֵּב — הֱוֵי אוֹמֵר: זוֹ תְּפִלָּה.'
        : `שורה ${i + 1}`,
    );
    const sifreiSegs = Array.from({ length: 20 }, (_, i) =>
      i === 17
        ? '<b>דָּבָר אַחֵר: וּלְעָבְדוֹ – זוֹ תְּפִלָּה</b>; וְכִי יֵשׁ עֲבוֹדָה בַּלֵּב? בְּכָל לְבַבְכֶם — וּלְעָבְדוֹ – זוֹ תְּפִלָּה!'
        : `פסקה ${i + 1}`,
    );
    const liveFetch = vi.fn(async (url: string) => {
      if (url.includes('Taanit%202a')) {
        return jsonResponse({
          ref: 'Taanit 2a',
          versions: [{ language: 'he', versionTitle: 'William Davidson Edition - Vocalized Aramaic', license: 'CC-BY-NC', text: taanitSegs }],
        });
      }
      return jsonResponse({
        ref: 'Sifrei Devarim 41',
        indexTitle: 'Sifrei Devarim',
        versions: [{ language: 'he', versionTitle: 'Sefaria Vocalized Edition', license: 'CC0', text: sifreiSegs }],
      });
    });

    const hybrid = new HybridTextRepository(
      new StaticJsonRepository(inMemoryLoader()),
      new SefariaLiveClient({ fetchFn: liveFetch as unknown as typeof fetch, cache: new MemoryLiveCache() }),
    );
    const service = new ParallelService(hybrid);
    const entry = await service.getEntry('bavli', '2a', 'p-taanit-2a.11--sifrei-devarim-41.25', 'taanit');
    expect(entry).not.toBeNull();

    const resolved = await service.resolve(entry!);
    expect(resolved.passage?.kind).toBe('companion');
    if (resolved.passage?.kind === 'companion') {
      expect(resolved.passage.snippet.segments.map((s) => s.index)).toEqual([18]);
      expect(resolved.passage.snippet.prevContext?.index).toBe(17);
      expect(resolved.passage.snippet.nextContext?.index).toBe(19);
      expect(resolved.passage.snippet.sefariaUrl).toBe('https://www.sefaria.org/Sifrei_Devarim.41.18');
      expect(resolved.passage.snippet.segments[0]!.he).not.toMatch(/<\/?(b|strong)\b/i);
    }
  });
});
