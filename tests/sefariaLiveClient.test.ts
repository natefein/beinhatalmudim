// Unit tests for SefariaLiveClient and its versioned cache (D-028).
// Uses mocked fetchFn + in-memory cache; never touches the live network.

import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  CACHE_SCHEMA_VERSION,
  IndexedDbLiveCache,
  MemoryLiveCache,
  SefariaLiveClient,
} from '../src/lib/sefariaLiveClient';

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

describe('SefariaLiveClient', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('parses Bavli Shabbat 2a with cleaned HTML, Mishnah inference, Hadran tagging, and tolerant en alignment', async () => {
    const fetchFn = vi.fn(async () =>
      jsonResponse({
        ref: 'Shabbat 2a',
        heRef: 'שבת ב׳ א',
        versions: [
          {
            language: 'he',
            versionTitle: 'William Davidson Edition - Vocalized Aramaic',
            license: 'CC-BY-NC',
            text: [
              '<b>מַתְנִי׳</b> יְצִיאוֹת הַשַּׁבָּת<i data-overlay="Vilna Pages" data-value="2a"></i>',
              '<b>גְּמָ׳</b> תְּנַן הָתָם',
              'שׁוּרָה בְּלִי תַּרְגּוּם',
              'הֲדְרָן עֲלָךְ יְצִיאוֹת הַשַּׁבָּת',
            ],
          },
          {
            language: 'en',
            versionTitle: 'William Davidson Edition - English',
            license: 'CC-BY-NC',
            text: [
              '<strong>MISHNA:<strong> Carryings out<sup class="footnote-marker">1</sup><i class="footnote">Hidden note</i>',
              '<b>GEMARA:</b> We learned there',
            ],
          },
        ],
      }),
    );

    const client = new SefariaLiveClient({ fetchFn: fetchFn as unknown as typeof fetch, cache: new MemoryLiveCache() });
    const sec = await client.getSection('bavli', 'shabbat', '2a');

    expect(sec).not.toBeNull();
    expect(sec!.isLive).toBe(true);
    expect(sec!.tractate).toBe('Shabbat');
    expect(sec!.displayTitle).toBe('Shabbat 2a');
    expect(sec!.hebrewTitle).toBe('שבת ב׳ א');
    expect(sec!.prevSectionId).toBeNull();
    expect(sec!.nextSectionId).toBe('2b');
    expect(sec!.editions).toEqual({
      he: { versionTitle: 'William Davidson Edition - Vocalized Aramaic', license: 'CC-BY-NC' },
      en: { versionTitle: 'William Davidson Edition - English', license: 'CC-BY-NC' },
    });
    expect(sec!.segments).toEqual([
      {
        id: 'Shabbat 2a:1',
        index: 1,
        isMishnah: true,
        kind: 'text',
        he: '<b>מַתְנִי׳</b> יְצִיאוֹת הַשַּׁבָּת',
        en: '<strong>MISHNA:</strong> Carryings out',
      },
      {
        id: 'Shabbat 2a:2',
        index: 2,
        isMishnah: false,
        kind: 'text',
        he: '<b>גְּמָ׳</b> תְּנַן הָתָם',
        en: '<b>GEMARA:</b> We learned there',
      },
      {
        id: 'Shabbat 2a:3',
        index: 3,
        isMishnah: false,
        kind: 'text',
        he: 'שׁוּרָה בְּלִי תַּרְגּוּם',
        en: null,
      },
      {
        id: 'Shabbat 2a:4',
        index: 4,
        isMishnah: false,
        kind: 'hadran',
        he: 'הֲדְרָן עֲלָךְ יְצִיאוֹת הַשַּׁבָּת',
        en: null,
      },
    ]);

    // Verify plain fetch (no custom headers to avoid CORS preflight) and cache hit on second call
    expect(fetchFn).toHaveBeenCalledTimes(1);
    expect(fetchFn.mock.calls[0]).toEqual([
      'https://www.sefaria.org/api/v3/texts/Shabbat%202a?version=primary&version=english',
    ]);
    const cached = await client.getSection('bavli', 'shabbat', '2a');
    expect(cached).toEqual(sec);
    expect(fetchFn).toHaveBeenCalledTimes(1);
  });

  it('fetches Jerusalem Talmud Taanit 1:1 (without apostrophe) and unwraps nested arrays cleanly', async () => {
    const fetchFn = vi.fn(async (_url: string) =>
      jsonResponse({
        ref: 'Jerusalem Talmud Taanit 1:1',
        versions: [
          {
            language: 'he',
            versionTitle: 'The Jerusalem Talmud, edition by Heinrich W. Guggenheimer. Berlin, De Gruyter, 1999-2015',
            license: 'CC-BY',
            text: [['<b>מִשְׁנָה:</b> מֵאֵימָתַי מַזְכִּירִין', '<b>הֲלָכָה:</b> תְּנֵינָן']],
          },
          {
            language: 'en',
            versionTitle: 'The Jerusalem Talmud, translation and commentary by Heinrich W. Guggenheimer. Berlin, De Gruyter, 1999-2015',
            license: 'CC-BY',
            text: [['Mishnah: From when do we mention', 'Halakhah: We learned']],
          },
        ],
      }),
    );

    const client = new SefariaLiveClient({ fetchFn: fetchFn as unknown as typeof fetch, cache: new MemoryLiveCache() });
    const sec = await client.getSection('yerushalmi', 'taanit', '1:1');

    expect(fetchFn.mock.calls[0]![0]).toBe(
      'https://www.sefaria.org/api/v3/texts/Jerusalem%20Talmud%20Taanit%201%3A1?version=primary&version=english',
    );
    expect(sec!.displayTitle).toBe('Yerushalmi Taanit 1:1');
    expect(sec!.hebrewTitle).toBe('ירושלמי תענית א׳:א׳');
    expect(sec!.prevSectionId).toBeNull();
    expect(sec!.nextSectionId).toBe('1:2');
    expect(sec!.segments.map((s) => s.isMishnah)).toEqual([true, false]);
    expect(sec!.segments[0]!.id).toBe('Jerusalem Talmud Taanit 1:1:1');
  });

  it('rejects Google Translate and falls back via available_versions when a real English edition exists', async () => {
    const fetchFn = vi
      .fn()
      .mockResolvedValueOnce(
        jsonResponse({
          ref: 'Shabbat 3a',
          versions: [
            { language: 'he', versionTitle: 'William Davidson Edition - Vocalized Aramaic', license: 'CC-BY-NC', text: ['אמר רב'] },
            { language: 'en', versionTitle: 'Google Translate', license: 'unknown', text: ['Machine text'] },
          ],
          available_versions: [
            { language: 'en', versionTitle: 'Google Translate', license: 'unknown' },
            { language: 'en', versionTitle: 'Sefaria Community Translation', license: 'CC0' },
          ],
        }),
      )
      .mockResolvedValueOnce(
        jsonResponse({
          ref: 'Shabbat 3a',
          versions: [{ language: 'en', versionTitle: 'Sefaria Community Translation', license: 'CC0', text: ['Rav said'] }],
        }),
      );

    const client = new SefariaLiveClient({ fetchFn: fetchFn as unknown as typeof fetch, cache: new MemoryLiveCache() });
    const sec = await client.getSection('bavli', 'shabbat', '3a');

    expect(fetchFn).toHaveBeenCalledTimes(2);
    expect(fetchFn.mock.calls[1]![0]).toContain(encodeURIComponent('english|Sefaria Community Translation'));
    expect(sec!.editions.en).toEqual({ versionTitle: 'Sefaria Community Translation', license: 'CC0' });
    expect(sec!.segments[0]!.en).toBe('Rav said');
  });

  it('sets editions.en to null when Google Translate is the only English version', async () => {
    const fetchFn = vi.fn(async () =>
      jsonResponse({
        ref: 'Shabbat 3b',
        versions: [
          { language: 'he', versionTitle: 'William Davidson Edition - Vocalized Aramaic', license: 'CC-BY-NC', text: ['אמר רב'] },
          { language: 'en', versionTitle: 'Google Translate', license: 'unknown', text: ['Machine text'] },
        ],
        available_versions: [{ language: 'en', versionTitle: 'Google Translate', license: 'unknown' }],
      }),
    );

    const client = new SefariaLiveClient({ fetchFn: fetchFn as unknown as typeof fetch, cache: new MemoryLiveCache() });
    const sec = await client.getSection('bavli', 'shabbat', '3b');

    expect(fetchFn).toHaveBeenCalledTimes(1);
    expect(sec!.editions.en).toBeNull();
    expect(sec!.segments[0]!.en).toBeNull();
  });

  it('invalidates stale CACHE_SCHEMA_VERSION and expired TTL records', async () => {
    const cache = new MemoryLiveCache();
    let now = 1_000_000;
    const key = `v${CACHE_SCHEMA_VERSION}:section:bavli:shabbat:4a`;

    // Wrong schemaVersion is ignored
    await cache.set(key, {
      schemaVersion: CACHE_SCHEMA_VERSION + 99,
      cachedAt: now,
      value: { stale: true },
    });

    const fetchFn = vi.fn(async () =>
      jsonResponse({
        ref: 'Shabbat 4a',
        versions: [{ language: 'he', versionTitle: 'William Davidson Edition - Vocalized Aramaic', license: 'CC-BY-NC', text: ['אמר רבא'] }],
      }),
    );

    const client = new SefariaLiveClient({ fetchFn: fetchFn as unknown as typeof fetch, cache, now: () => now });
    const first = await client.getSection('bavli', 'shabbat', '4a');
    expect(first!.segments[0]!.he).toBe('אמר רבא');
    expect(fetchFn).toHaveBeenCalledTimes(1);

    // Advance clock past 30 days -> cache expires and refetches
    now += 31 * 24 * 60 * 60 * 1000;
    await client.getSection('bavli', 'shabbat', '4a');
    expect(fetchFn).toHaveBeenCalledTimes(2);
  });

  it('never caches 500/network failures and retries on next call; makes zero calls for out-of-range sections', async () => {
    const fetchFn = vi
      .fn()
      .mockResolvedValueOnce(new Response('Server error', { status: 500 }))
      .mockResolvedValueOnce(
        jsonResponse({
          ref: 'Shabbat 5a',
          versions: [{ language: 'he', versionTitle: 'William Davidson Edition - Vocalized Aramaic', license: 'CC-BY-NC', text: ['תנו רבנן'] }],
        }),
      );

    const client = new SefariaLiveClient({ fetchFn: fetchFn as unknown as typeof fetch, cache: new MemoryLiveCache() });

    // Out-of-range section -> null immediately with 0 network calls
    expect(await client.getSection('bavli', 'shabbat', '199a')).toBeNull();
    expect(await client.getSection('yerushalmi', 'taanit', '9:1')).toBeNull();
    expect(fetchFn).toHaveBeenCalledTimes(0);

    // 500 error rejects and is NOT cached; retry succeeds
    await expect(client.getSection('bavli', 'shabbat', '5a')).rejects.toThrow(/HTTP 500/);
    const recovered = await client.getSection('bavli', 'shabbat', '5a');
    expect(recovered!.sectionId).toBe('5a');
    expect(fetchFn).toHaveBeenCalledTimes(2);
  });

  it('falls back silently to in-memory storage when IndexedDB throws', async () => {
    const original = (globalThis as { indexedDB?: unknown }).indexedDB;
    Object.defineProperty(globalThis, 'indexedDB', {
      configurable: true,
      value: {
        open: () => {
          throw new Error('SecurityError: blocked in private mode');
        },
      },
    });
    try {
      const cache = new IndexedDbLiveCache();
      await cache.set('k', { schemaVersion: 1, cachedAt: 10, value: { ok: true } });
      expect(await cache.get('k')).toEqual({ schemaVersion: 1, cachedAt: 10, value: { ok: true } });
    } finally {
      Object.defineProperty(globalThis, 'indexedDB', { configurable: true, value: original });
    }
  });

  it('fetches and caches book shapes via getBookShape', async () => {
    const fetchFn = vi.fn(async () => jsonResponse([{ title: 'Shabbat', chapters: [10, 12] }]));
    const client = new SefariaLiveClient({ fetchFn: fetchFn as unknown as typeof fetch, cache: new MemoryLiveCache() });
    const shape1 = await client.getBookShape('Shabbat');
    const shape2 = await client.getBookShape('Shabbat');
    expect(shape1).toEqual([{ title: 'Shabbat', chapters: [10, 12] }]);
    expect(shape2).toEqual(shape1);
    expect(fetchFn).toHaveBeenCalledTimes(1);
  });
});
