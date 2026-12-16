// Live Sefaria v3 text client with versioned IndexedDB caching + silent in-memory fallback (D-028).
// Lives in src/lib/ (outside src/components/ and src/app/) so UI layer boundaries stay clean.
// Strictly fetches primary/companion texts — NEVER fetches parallel links (D-005).

import { TRACTATE_META, type TractateId, getTractateSectionIds } from '../app/tractates';
import { hebrewNumeral } from '../core/hebrewNumerals';
import type { Edition, Section, Segment, Talmud } from '../core/types';
import { cleanText, inferLiveMishnahFlags, isBlank, isHadran } from './sanitizeSefariaText';

export const CACHE_SCHEMA_VERSION = 1;
const DB_NAME = 'bein-hatalmudim-live';
const DB_VERSION = 1;
const STORE_NAME = 'cache';
const CACHE_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
const SEFARIA_API = 'https://www.sefaria.org/api';

export const IGNORED_ENGLISH_VERSIONS: ReadonlySet<string> = new Set(['Google Translate']);

const PREFERRED_EDITIONS: Record<Talmud, { he: string; en: string }> = {
  bavli: {
    he: 'William Davidson Edition - Vocalized Aramaic',
    en: 'William Davidson Edition - English',
  },
  yerushalmi: {
    he: 'The Jerusalem Talmud, edition by Heinrich W. Guggenheimer. Berlin, De Gruyter, 1999-2015',
    en: 'The Jerusalem Talmud, translation and commentary by Heinrich W. Guggenheimer. Berlin, De Gruyter, 1999-2015',
  },
};

export interface CacheRecord {
  schemaVersion: number;
  cachedAt: number;
  value: unknown;
}

export interface LiveCache {
  get(key: string): Promise<CacheRecord | null>;
  set(key: string, record: CacheRecord): Promise<void>;
}

/** Silent in-memory cache used in Node/Vitest or when IndexedDB is unavailable/blocked. */
export class MemoryLiveCache implements LiveCache {
  private readonly store = new Map<string, CacheRecord>();

  async get(key: string): Promise<CacheRecord | null> {
    return this.store.get(key) ?? null;
  }

  async set(key: string, record: CacheRecord): Promise<void> {
    this.store.set(key, record);
  }
}

/** IndexedDB cache backed by silent fallback to MemoryLiveCache if open/transactions fail. */
export class IndexedDbLiveCache implements LiveCache {
  private readonly fallback = new MemoryLiveCache();
  private dbPromise: Promise<IDBDatabase | null> | null = null;
  private broken = false;

  private openDb(): Promise<IDBDatabase | null> {
    if (this.broken || typeof indexedDB === 'undefined') {
      this.broken = true;
      return Promise.resolve(null);
    }
    if (!this.dbPromise) {
      this.dbPromise = new Promise<IDBDatabase | null>((resolve) => {
        try {
          const req = indexedDB.open(DB_NAME, DB_VERSION);
          req.onupgradeneeded = () => {
            try {
              const db = req.result;
              if (!db.objectStoreNames.contains(STORE_NAME)) {
                db.createObjectStore(STORE_NAME);
              }
            } catch {
              // ignore upgrade error; onerror/fallback will catch
            }
          };
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => {
            this.broken = true;
            resolve(null);
          };
          req.onblocked = () => {
            this.broken = true;
            resolve(null);
          };
        } catch {
          this.broken = true;
          resolve(null);
        }
      });
    }
    return this.dbPromise;
  }

  async get(key: string): Promise<CacheRecord | null> {
    try {
      const db = await this.openDb();
      if (!db) return this.fallback.get(key);
      return await new Promise<CacheRecord | null>((resolve) => {
        try {
          const tx = db.transaction(STORE_NAME, 'readonly');
          const req = tx.objectStore(STORE_NAME).get(key);
          req.onsuccess = () => resolve((req.result as CacheRecord | undefined) ?? null);
          req.onerror = () => resolve(null);
        } catch {
          this.broken = true;
          resolve(this.fallback.get(key));
        }
      });
    } catch {
      this.broken = true;
      return this.fallback.get(key);
    }
  }

  async set(key: string, record: CacheRecord): Promise<void> {
    try {
      const db = await this.openDb();
      if (!db) {
        await this.fallback.set(key, record);
        return;
      }
      await new Promise<void>((resolve) => {
        try {
          const tx = db.transaction(STORE_NAME, 'readwrite');
          tx.objectStore(STORE_NAME).put(record, key);
          tx.oncomplete = () => resolve();
          tx.onerror = () => {
            this.broken = true;
            void this.fallback.set(key, record).then(resolve);
          };
          tx.onabort = () => {
            this.broken = true;
            void this.fallback.set(key, record).then(resolve);
          };
        } catch {
          this.broken = true;
          void this.fallback.set(key, record).then(resolve);
        }
      });
    } catch {
      this.broken = true;
      await this.fallback.set(key, record);
    }
  }
}

interface SefariaV3Version {
  language?: string;
  versionTitle?: string;
  license?: string;
  text?: unknown;
}

interface SefariaAvailableVersion {
  language?: string;
  versionTitle?: string;
  license?: string;
}

interface SefariaV3Response {
  ref?: string;
  heRef?: string;
  error?: string;
  versions?: SefariaV3Version[];
  available_versions?: SefariaAvailableVersion[];
}

export interface SefariaLiveClientOptions {
  fetchFn?: typeof fetch;
  cache?: LiveCache;
  now?: () => number;
}

function hasAnyText(t: unknown): boolean {
  if (typeof t === 'string') return !isBlank(cleanText(t));
  if (Array.isArray(t)) return t.some(hasAnyText);
  return false;
}

function extractSegments(text: unknown, talmud: Talmud, sectionId: string): unknown[] {
  if (!Array.isArray(text)) return typeof text === 'string' ? [text] : [];
  if (text.length === 0) return [];
  // Standard 1D array of strings
  if (!text.some((item) => Array.isArray(item))) return text;

  // Nested arrays (e.g. chapter-padded arrays for 3-level Yerushalmi refs)
  if (talmud === 'yerushalmi') {
    const [ch, hal] = sectionId.split(':').map(Number);
    const first = text[0];
    // 3D: [chapter][halakha][segment]
    if (Array.isArray(first) && Array.isArray(first[0]) && ch && hal) {
      const target = (text[ch - 1] as unknown[] | undefined)?.[hal - 1];
      if (Array.isArray(target)) return target;
    }
    // 2D: [halakha][segment] or [[segments]]
    if (text.length === 1 && Array.isArray(first)) return first;
    if (hal && Array.isArray(text[hal - 1]) && (text[hal - 1] as unknown[]).length > 0) {
      return text[hal - 1] as unknown[];
    }
  }
  return (text as unknown[]).flat(2);
}

function toEdition(v: SefariaV3Version): Edition {
  return {
    versionTitle: v.versionTitle ?? 'Unknown Edition',
    license: v.license && v.license.trim() !== '' ? v.license : 'unknown',
  };
}

function isNonEnglishTagged(title: string | undefined): boolean {
  return Boolean(title && /\[[a-z]{2,3}\]\s*$/i.test(title));
}

function pickBestEnglish(versions: readonly SefariaV3Version[], preferredTitle: string): SefariaV3Version | null {
  const usable = versions.filter(
    (v) => v.language === 'en' && v.versionTitle && !IGNORED_ENGLISH_VERSIONS.has(v.versionTitle) && hasAnyText(v.text),
  );
  if (usable.length === 0) return null;
  return (
    usable.find((v) => v.versionTitle === preferredTitle) ??
    usable.find((v) => !isNonEnglishTagged(v.versionTitle)) ??
    usable[0]!
  );
}

function pickBestHebrew(versions: readonly SefariaV3Version[], preferredTitle: string): SefariaV3Version | null {
  const usable = versions.filter((v) => v.language === 'he' && hasAnyText(v.text));
  if (usable.length === 0) return null;
  return usable.find((v) => v.versionTitle === preferredTitle) ?? usable[0]!;
}

function findAvailableFallbackEnglish(
  available: readonly SefariaAvailableVersion[],
  preferredTitle: string,
): string | null {
  const candidates = available.filter(
    (v) => v.language === 'en' && v.versionTitle && !IGNORED_ENGLISH_VERSIONS.has(v.versionTitle),
  );
  if (candidates.length === 0) return null;
  return (
    candidates.find((v) => v.versionTitle === preferredTitle)?.versionTitle ??
    candidates.find((v) => !isNonEnglishTagged(v.versionTitle))?.versionTitle ??
    candidates[0]!.versionTitle!
  );
}

export class SefariaLiveClient {
  private readonly fetchFn: typeof fetch;
  private readonly cache: LiveCache;
  private readonly now: () => number;
  private readonly inFlight = new Map<string, Promise<unknown>>();

  constructor(opts: SefariaLiveClientOptions = {}) {
    this.fetchFn = opts.fetchFn ?? ((...args) => globalThis.fetch(...args));
    this.cache = opts.cache ?? new IndexedDbLiveCache();
    this.now = opts.now ?? (() => Date.now());
  }

  private async readCache<T>(key: string): Promise<T | null> {
    const rec = await this.cache.get(key);
    if (!rec) return null;
    if (rec.schemaVersion !== CACHE_SCHEMA_VERSION) return null;
    if (this.now() - rec.cachedAt > CACHE_TTL_MS) return null;
    return rec.value as T;
  }

  private async writeCache(key: string, value: unknown): Promise<void> {
    await this.cache.set(key, {
      schemaVersion: CACHE_SCHEMA_VERSION,
      cachedAt: this.now(),
      value,
    });
  }

  private async fetchJson<T>(url: string): Promise<T | null> {
    // Plain fetch without custom headers avoids CORS preflight OPTIONS against www.sefaria.org.
    const res = await this.fetchFn(url);
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`Sefaria HTTP ${res.status} for ${url}`);
    const data = (await res.json()) as T & { error?: string };
    if (data && typeof data === 'object' && 'error' in data && data.error) return null;
    return data;
  }

  private dedupe<T>(key: string, load: () => Promise<T>): Promise<T> {
    const existing = this.inFlight.get(key);
    if (existing) return existing as Promise<T>;
    const p = load().finally(() => {
      this.inFlight.delete(key);
    });
    this.inFlight.set(key, p);
    return p;
  }

  async getSection(talmud: Talmud, tractate: TractateId, sectionId: string): Promise<Section | null> {
    const validIds = getTractateSectionIds(talmud, tractate);
    const idx = validIds.indexOf(sectionId);
    if (idx === -1) return null;

    const cacheKey = `v${CACHE_SCHEMA_VERSION}:section:${talmud}:${tractate}:${sectionId}`;
    const cached = await this.readCache<Section>(cacheKey);
    if (cached) return cached;

    return this.dedupe(cacheKey, async () => {
      const meta = TRACTATE_META[tractate];
      const book = talmud === 'bavli' ? meta.bavliBook : meta.yerushalmiBook;
      const tref = `${book} ${sectionId}`;
      const baseUrl = `${SEFARIA_API}/v3/texts/${encodeURIComponent(tref)}`;

      const primary = await this.fetchJson<SefariaV3Response>(`${baseUrl}?version=primary&version=english`);
      if (!primary) return null;

      const preferred = PREFERRED_EDITIONS[talmud];
      const versions: SefariaV3Version[] = [...(primary.versions ?? [])];
      const available = primary.available_versions ?? [];

      let heVer = pickBestHebrew(versions, preferred.he);
      let enVer = pickBestEnglish(versions, preferred.en);

      // Check if a follow-up fetch can retrieve the preferred edition or a non-machine English fallback.
      const followUpParams: string[] = [];
      if (
        heVer?.versionTitle !== preferred.he &&
        available.some((v) => v.language === 'he' && v.versionTitle === preferred.he)
      ) {
        followUpParams.push(`version=${encodeURIComponent(`hebrew|${preferred.he}`)}`);
      }
      if (enVer?.versionTitle !== preferred.en) {
        const hasPreferredEn = available.some((v) => v.language === 'en' && v.versionTitle === preferred.en);
        if (hasPreferredEn) {
          followUpParams.push(`version=${encodeURIComponent(`english|${preferred.en}`)}`);
        } else if (!enVer) {
          const fallbackEn = findAvailableFallbackEnglish(available, preferred.en);
          if (fallbackEn) {
            followUpParams.push(`version=${encodeURIComponent(`english|${fallbackEn}`)}`);
          }
        }
      }

      if (followUpParams.length > 0) {
        const extra = await this.fetchJson<SefariaV3Response>(`${baseUrl}?${followUpParams.join('&')}`);
        if (extra?.versions?.length) {
          versions.push(...extra.versions);
          heVer = pickBestHebrew(versions, preferred.he);
          enVer = pickBestEnglish(versions, preferred.en);
        }
      }

      if (!heVer) return null;

      const heArr = extractSegments(heVer.text, talmud, sectionId);
      const enArr = enVer ? extractSegments(enVer.text, talmud, sectionId) : [];

      if (heArr.length === 0) return null;

      const cleanedPairs = heArr.map((rawHe, i) => {
        const he = cleanText(rawHe);
        const hadran = isHadran(he);
        const en = hadran ? null : cleanText(enArr[i]) || null;
        return { he, en, hadran };
      });

      if (cleanedPairs.every((p) => isBlank(p.he))) return null;

      const mishnahFlags = inferLiveMishnahFlags(talmud, cleanedPairs);
      const segments: Segment[] = cleanedPairs.map((pair, i) => ({
        id: `${book} ${sectionId}:${i + 1}`,
        index: i + 1,
        isMishnah: mishnahFlags[i] ?? false,
        kind: pair.hadran ? 'hadran' : 'text',
        he: pair.he,
        en: pair.en,
      }));

      const displayTitle = talmud === 'bavli' ? `${meta.bavliBook} ${sectionId}` : `Yerushalmi ${meta.bavliBook} ${sectionId}`;
      let hebrewTitle: string;
      if (talmud === 'bavli') {
        const m = sectionId.match(/^(\d+)([ab])$/);
        hebrewTitle =
          primary.heRef ??
          (m ? `${meta.heBook} ${hebrewNumeral(Number(m[1]))} ${m[2] === 'a' ? 'א' : 'ב'}` : `${meta.heBook} ${sectionId}`);
      } else {
        const [ch, hal] = sectionId.split(':').map(Number);
        hebrewTitle = `ירושלמי ${meta.heBook} ${hebrewNumeral(ch!)}:${hebrewNumeral(hal!)}`;
      }

      const section: Section = {
        talmud,
        tractate: meta.bavliBook,
        sectionId,
        displayTitle,
        hebrewTitle,
        prevSectionId: validIds[idx - 1] ?? null,
        nextSectionId: validIds[idx + 1] ?? null,
        editions: {
          he: toEdition(heVer),
          en: enVer ? toEdition(enVer) : null,
        },
        segments,
        isLive: true,
      };

      await this.writeCache(cacheKey, section);
      return section;
    });
  }

  async getBookShape(bookTitle: string): Promise<unknown | null> {
    const cacheKey = `v${CACHE_SCHEMA_VERSION}:shape:${bookTitle}`;
    const cached = await this.readCache<unknown>(cacheKey);
    if (cached) return cached;

    return this.dedupe(cacheKey, async () => {
      const url = `${SEFARIA_API}/shape/${encodeURIComponent(bookTitle)}`;
      const shape = await this.fetchJson<unknown>(url);
      if (shape === null) return null;
      await this.writeCache(cacheKey, shape);
      return shape;
    });
  }
}
