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
        he: 'מַתְנִי׳ יְצִיאוֹת הַשַּׁבָּת',
        en: '<strong>MISHNA:</strong> Carryings out',
      },
      {
        id: 'Shabbat 2a:2',
        index: 2,
        isMishnah: false,
        kind: 'text',
        he: 'גְּמָ׳ תְּנַן הָתָם',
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

    const client = new SefariaLiveClient({ fetchFn: fetchFn as unknown as typeof fetch, cache: new MemoryLiveCache(), retryDelaysMs: [] });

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

  describe('sends a failed request again (D-103)', () => {
    const good = () => jsonResponse({ ref: 'Tosefta Bekhorot 3', indexTitle: 'Tosefta Bekhorot', versions: [{ language: 'he', versionTitle: 'Machon Mamre', license: 'Public Domain', text: ['א', 'ב', 'ג', 'ד', 'ה', 'כל פסולי מוקדשין נמכרין באטליז', 'ז'] }] });
    const client = (fetchFn: unknown, opts = {}) => new SefariaLiveClient({ fetchFn: fetchFn as typeof fetch, cache: new MemoryLiveCache(), retryDelaysMs: [1, 1], ...opts });

    it.each([
      ['a network error', () => Promise.reject(new TypeError('Failed to fetch'))],
      ['HTTP 429', () => Promise.resolve(new Response('', { status: 429 }))],
      ['HTTP 503', () => Promise.resolve(new Response('', { status: 503 }))],
    ])('loads Tosefta Bekhorot 3:6 after %s, twice', async (_name, fail) => {
      const fetchFn = vi.fn<(url: string) => Promise<Response>>(async () => good()).mockImplementationOnce(fail).mockImplementationOnce(fail);
      const snippet = await client(fetchFn).getSnippet('Tosefta Bekhorot 3:6');
      expect(snippet!.segments.map((s) => s.he)).toEqual(['כל פסולי מוקדשין נמכרין באטליז']);
      expect(fetchFn).toHaveBeenCalledTimes(3);
      expect(new Set(fetchFn.mock.calls.map((c) => JSON.stringify(c))).size).toBe(1); // the same plain request, with no headers
    });

    it('gives up after three tries, and keeps nothing, so that "Try again" starts afresh', async () => {
      const fetchFn = vi.fn(async () => new Response('', { status: 503 }));
      const c = client(fetchFn);
      await expect(c.getSnippet('Tosefta Bekhorot 3:6')).rejects.toThrow(/HTTP 503/);
      expect(fetchFn).toHaveBeenCalledTimes(3);
      fetchFn.mockImplementation(async () => good());
      expect((await c.getSnippet('Tosefta Bekhorot 3:6'))!.segments).toHaveLength(1);
      expect(fetchFn).toHaveBeenCalledTimes(4);
    });

    it('does not repeat a request that Sefaria answered: 404 and 400', async () => {
      const missing = vi.fn(async () => new Response('', { status: 404 }));
      expect(await client(missing).getSection('bavli', 'temurah', '8a')).toBeNull();
      expect(missing).toHaveBeenCalledTimes(1);
      const refused = vi.fn(async () => new Response('', { status: 400 }));
      await expect(client(refused).getSection('bavli', 'temurah', '8a')).rejects.toThrow(/HTTP 400/);
      expect(refused).toHaveBeenCalledTimes(1);
    });

    it('counts a request without an answer as failed', async () => {
      const fetchFn = vi.fn<(url: string) => Promise<Response>>(async () => good()).mockImplementationOnce(() => new Promise(() => {}));
      expect(await client(fetchFn, { timeoutMs: 20 }).getSnippet('Tosefta Bekhorot 3:6')).not.toBeNull();
      expect(fetchFn).toHaveBeenCalledTimes(2);
    });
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

  it('rejects non-English translations tagged language:"en" (actualLanguage:"de") and falls back to true English (D-030)', async () => {
    const fetchFn = vi
      .fn()
      .mockResolvedValueOnce(
        jsonResponse({
          ref: 'Sukkah 2a',
          heRef: 'סוכה ב׳ א',
          versions: [
            { language: 'he', versionTitle: 'William Davidson Edition - Vocalized Aramaic', license: 'CC-BY-NC', text: ['סוכה שהיא גבוהה'] },
            { language: 'en', actualLanguage: 'de', versionTitle: 'Talmud Bavli. German. Lazarus Goldschmidt. 1929 [de]', license: 'Public Domain', text: ['Eine Sukka'] },
          ],
          available_versions: [
            { language: 'en', actualLanguage: 'de', versionTitle: 'Talmud Bavli. German. Lazarus Goldschmidt. 1929 [de]' },
            { language: 'en', actualLanguage: 'en', versionTitle: 'William Davidson Edition - English' },
          ],
        }),
      )
      .mockResolvedValueOnce(
        jsonResponse({
          ref: 'Sukkah 2a',
          versions: [
            { language: 'en', actualLanguage: 'en', versionTitle: 'William Davidson Edition - English', license: 'CC-BY-NC', text: ['A sukka that is higher'] },
          ],
        }),
      );

    const client = new SefariaLiveClient({ fetchFn: fetchFn as unknown as typeof fetch, cache: new MemoryLiveCache() });
    const sec = await client.getSection('bavli', 'sukkah', '2a');

    expect(fetchFn).toHaveBeenCalledTimes(2);
    expect(sec!.editions.en).toEqual({ versionTitle: 'William Davidson Edition - English', license: 'CC-BY-NC' });
    expect(sec!.segments[0]!.en).toBe('A sukka that is higher');
  });

  it('does not cache a degraded Hebrew-only result when eligible English is listed in available_versions (D-030)', async () => {
    const fetchFn = vi
      .fn()
      // First call: primary has only Hebrew, available_versions lists William Davidson English
      .mockResolvedValueOnce(
        jsonResponse({
          ref: 'Sukkah 2b',
          versions: [{ language: 'he', versionTitle: 'William Davidson Edition - Vocalized Aramaic', license: 'CC-BY-NC', text: ['אמר רבה'] }],
          available_versions: [{ language: 'en', actualLanguage: 'en', versionTitle: 'William Davidson Edition - English' }],
        }),
      )
      // Follow-up English request transiently fails (503)
      .mockResolvedValueOnce(new Response('Service Unavailable', { status: 503 }))
      // Next getSection call should retry instead of reading a stale Hebrew-only cache record
      .mockResolvedValueOnce(
        jsonResponse({
          ref: 'Sukkah 2b',
          versions: [
            { language: 'he', versionTitle: 'William Davidson Edition - Vocalized Aramaic', license: 'CC-BY-NC', text: ['אמר רבה'] },
            { language: 'en', actualLanguage: 'en', versionTitle: 'William Davidson Edition - English', license: 'CC-BY-NC', text: ['Rabba said'] },
          ],
          available_versions: [{ language: 'en', actualLanguage: 'en', versionTitle: 'William Davidson Edition - English' }],
        }),
      );

    const client = new SefariaLiveClient({ fetchFn: fetchFn as unknown as typeof fetch, cache: new MemoryLiveCache() });
    const first = await client.getSection('bavli', 'sukkah', '2b');
    expect(first!.editions.en).toBeNull();
    expect(fetchFn).toHaveBeenCalledTimes(2);

    const second = await client.getSection('bavli', 'sukkah', '2b');
    expect(second!.editions.en?.versionTitle).toBe('William Davidson Edition - English');
    expect(second!.segments[0]!.en).toBe('Rabba said');
    expect(fetchFn).toHaveBeenCalledTimes(3);

    // Now that English succeeded, third call hits cache cleanly
    const third = await client.getSection('bavli', 'sukkah', '2b');
    expect(third).toEqual(second);
    expect(fetchFn).toHaveBeenCalledTimes(3);
  });

  it('hydrates companion snippets via getSnippet with ±1 context, Google Translate exclusion, and section caching (D-030)', async () => {
    const fetchFn = vi.fn(async () =>
      jsonResponse({
        ref: 'Tosefta Sukkah 1',
        indexTitle: 'Tosefta Sukkah',
        versions: [
          {
            language: 'he',
            versionTitle: 'Vilna Edition',
            license: 'Public Domain',
            text: ['שורה ראשונה', 'סוכה גבוהה<sup class="footnote-marker">1</sup><i class="footnote">note</i>', 'שורה שלישית'],
          },
          {
            language: 'en',
            versionTitle: 'Google Translate',
            license: 'unknown',
            text: ['Machine 1', 'Machine 2', 'Machine 3'],
          },
        ],
        available_versions: [{ language: 'en', versionTitle: 'Google Translate' }],
      }),
    );

    const client = new SefariaLiveClient({ fetchFn: fetchFn as unknown as typeof fetch, cache: new MemoryLiveCache() });
    const snip = await client.getSnippet('Tosefta Sukkah 1:2');

    expect(snip).not.toBeNull();
    expect(snip!.corpus).toBe('tosefta');
    expect(snip!.collection).toBe('Tosefta Sukkah');
    expect(snip!.sefariaUrl).toBe('https://www.sefaria.org/Tosefta_Sukkah.1.2');
    expect(snip!.editions).toEqual({
      he: { versionTitle: 'Vilna Edition', license: 'Public Domain' },
      en: null,
    });
    expect(snip!.prevContext).toEqual({ index: 1, ref: 'Tosefta Sukkah 1:1', he: 'שורה ראשונה', en: null });
    expect(snip!.segments).toEqual([{ index: 2, ref: 'Tosefta Sukkah 1:2', he: 'סוכה גבוהה', en: null }]);
    expect(snip!.nextContext).toEqual({ index: 3, ref: 'Tosefta Sukkah 1:3', he: 'שורה שלישית', en: null });
    expect(snip!.truncated).toBe(false);
    expect(snip!.totalSegments).toBe(1);
    expect(fetchFn).toHaveBeenCalledTimes(1);

    // Another segment in the same cached section reuses the cached section with 0 additional fetches
    const snip1 = await client.getSnippet('Tosefta Sukkah 1:1');
    expect(snip1!.prevContext).toBeNull();
    expect(snip1!.segments[0]!.he).toBe('שורה ראשונה');
    expect(snip1!.nextContext?.index).toBe(2);
    expect(fetchFn).toHaveBeenCalledTimes(1);
  });

  it('truncates >5-segment Tosefta/Midrash snippets to 3 lines while keeping bavli-other untruncated (D-030)', async () => {
    const sevenHe = ['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח'];
    const sevenEn = ['1', '2', '3', '4', '5', '6', '7', '8'];
    const fetchFn = vi.fn(async (url: string) => {
      if (url.includes('Vayikra%20Rabbah%2030')) {
        return jsonResponse({
          ref: 'Vayikra Rabbah 30',
          indexTitle: 'Vayikra Rabbah',
          versions: [
            { language: 'he', versionTitle: 'Midrash Rabbah', license: 'Public Domain', text: sevenHe },
            { language: 'en', actualLanguage: 'en', versionTitle: 'Sefaria Community Translation', license: 'CC0', text: sevenEn },
          ],
        });
      }
      return jsonResponse({
        ref: 'Sanhedrin 43a',
        indexTitle: 'Sanhedrin',
        versions: [
          { language: 'he', versionTitle: 'William Davidson Edition - Vocalized Aramaic', license: 'CC-BY-NC', text: sevenHe },
          { language: 'en', actualLanguage: 'en', versionTitle: 'William Davidson Edition - English', license: 'CC-BY-NC', text: sevenEn },
        ],
      });
    });

    const client = new SefariaLiveClient({ fetchFn: fetchFn as unknown as typeof fetch, cache: new MemoryLiveCache() });

    const midrash = await client.getSnippet('Vayikra Rabbah 30:2-7');
    expect(midrash!.corpus).toBe('midrash');
    expect(midrash!.truncated).toBe(true);
    expect(midrash!.totalSegments).toBe(6);
    expect(midrash!.segments.map((s) => s.index)).toEqual([2, 3, 4]);
    expect(midrash!.prevContext?.index).toBe(1);
    expect(midrash!.nextContext).toBeNull();

    const bavliOther = await client.getSnippet('Sanhedrin 43a:2-7');
    expect(bavliOther!.corpus).toBe('bavli-other');
    expect(bavliOther!.truncated).toBe(false);
    expect(bavliOther!.totalSegments).toBe(6);
    expect(bavliOther!.segments.map((s) => s.index)).toEqual([2, 3, 4, 5, 6, 7]);
    expect(bavliOther!.prevContext?.index).toBe(1);
    expect(bavliOther!.nextContext?.index).toBe(8);
  });

  it('falls back to the enclosing section without an anchor and snaps to segment 18 with Ta\'anit 2a:11 anchor on Sifrei Devarim 41:25', async () => {
    const twentyHe = Array.from({ length: 20 }, (_, i) => {
      if (i === 16) return 'וּלְעָבְדוֹ – זֶה תַּלְמוּד.';
      if (i === 17)
        return '<b>דָּבָר אַחֵר: וּלְעָבְדוֹ – זוֹ תְּפִלָּה</b>; וְכִי יֵשׁ עֲבוֹדָה בַּלֵּב? בְּכָל לְבַבְכֶם — הָא מַה תַּלְמוּד לוֹמַר וּלְעָבְדוֹ – זוֹ תְּפִלָּה!';
      if (i === 18) return 'רַבִּי אֱלִיעֶזֶר בֶּן יַעֲקֹב אוֹמֵר: הֲרֵי זוֹ אַזְהָרָה לַכֹּהֲנִים.';
      return `<b>פסקה ${i + 1}</b> תוכן אחר`;
    });
    const twentyEn = Array.from({ length: 20 }, (_, i) => (i === 17 ? '<b>Another word:</b> to serve Him — this refers to prayer.' : `Paragraph ${i + 1}`));
    const fetchFn = vi.fn(async () =>
      jsonResponse({
        ref: 'Sifrei Devarim 41',
        indexTitle: 'Sifrei Devarim',
        versions: [
          { language: 'he', versionTitle: 'Sefaria Vocalized Edition', license: 'CC0', text: twentyHe },
          { language: 'en', actualLanguage: 'en', versionTitle: 'Trans. by Marty Jaffee, 2015', license: 'CC-BY-NC', text: twentyEn },
        ],
      }),
    );

    const client = new SefariaLiveClient({ fetchFn: fetchFn as unknown as typeof fetch, cache: new MemoryLiveCache() });

    // Without anchorHe: falls back cleanly to the truncated enclosing section
    const noAnchor = await client.getSnippet('Sifrei Devarim 41:25');
    expect(noAnchor).not.toBeNull();
    expect(noAnchor!.corpus).toBe('midrash');
    expect(noAnchor!.collection).toBe('Sifrei Devarim');
    expect(noAnchor!.sefariaUrl).toBe('https://www.sefaria.org/Sifrei_Devarim.41');
    expect(noAnchor!.truncated).toBe(true);
    expect(noAnchor!.totalSegments).toBe(20);
    expect(noAnchor!.segments.map((s) => s.index)).toEqual([1, 2, 3]);
    expect(noAnchor!.segments[0]!.he).not.toMatch(/<\/?(b|strong)\b/i);

    // With Ta'anit 2a:11 Hebrew anchor: snaps directly to segment 18 with ±1 context and zero bold Hebrew tags
    const taanitAnchor =
      'וּמְנָא לַן דְּבִתְפִלָּה — דְּתַנְיָא: לְאַהֲבָה אֶת ה׳ אֱלֹהֵיכֶם וּלְעָבְדוֹ בְּכָל לְבַבְכֶם, אֵיזוֹ הִיא עֲבוֹדָה שֶׁהִיא בַּלֵּב — הֱוֵי אוֹמֵר: זוֹ תְּפִלָּה.';
    const snapped = await client.getSnippet('Sifrei Devarim 41:25', { anchorHe: taanitAnchor });
    expect(snapped).not.toBeNull();
    expect(snapped!.displayTitle).toBe('Sifrei Devarim 41:18');
    expect(snapped!.sefariaUrl).toBe('https://www.sefaria.org/Sifrei_Devarim.41.18');
    expect(snapped!.truncated).toBe(false);
    expect(snapped!.totalSegments).toBe(1);
    expect(snapped!.segments).toHaveLength(1);
    expect(snapped!.segments[0]!.index).toBe(18);
    expect(snapped!.segments[0]!.ref).toBe('Sifrei Devarim 41:18');
    expect(snapped!.segments[0]!.he).not.toMatch(/<\/?(b|strong)\b/i);
    expect(snapped!.segments[0]!.he).toContain('וּלְעָבְדוֹ – זוֹ תְּפִלָּה');
    expect(snapped!.segments[0]!.en).toBe('<b>Another word:</b> to serve Him — this refers to prayer.');
    expect(snapped!.prevContext?.index).toBe(17);
    expect(snapped!.nextContext?.index).toBe(19);
    expect(fetchFn).toHaveBeenCalledTimes(1); // cached section reused
  });
});
