// Live Sefaria v3 text & companion snippet client with versioned IndexedDB caching + silent in-memory fallback (D-028, D-030).
// Lives in src/lib/ (outside src/components/ and src/app/) so UI layer boundaries stay clean.
// Strictly fetches primary & companion texts — NEVER fetches parallel links (D-005).

import { TRACTATE_META, type TractateId, getTractateSectionIds } from '../app/tractates';
import { lcsMatch, phraseWords, tokenizeWords } from '../core/hebrewDiff';
import { hebrewNumeral } from '../core/hebrewNumerals';
import type { SnippetOptions } from '../core/repositories/repository.interface';
import type { CompanionCorpus, Edition, ExternalSnippet, Section, Segment, SnippetSegment, Talmud } from '../core/types';
import { cleanHebrewText, cleanText, inferLiveMishnahFlags, isBlank, isHadran, plainText } from './sanitizeSefariaText';

export const CACHE_SCHEMA_VERSION = 2;
const DB_NAME = 'bein-hatalmudim-live';
const DB_VERSION = 1;
const STORE_NAME = 'cache';
const CACHE_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
const SEFARIA_API = 'https://www.sefaria.org/api';
/** A failed request is sent again after these waits, so one brief failure does not show "could not be loaded" (D-103). */
const RETRY_DELAYS_MS: readonly number[] = [500, 1500];
/** A request that has no answer by then counts as failed. */
const REQUEST_TIMEOUT_MS = 15_000;
/** The longest wait that a Retry-After header of Sefaria may ask for; the reader is waiting. */
const MAX_RETRY_AFTER_MS = 5_000;
const isTransientStatus = (status: number) => status === 408 || status === 429 || status >= 500;
const pause = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

const SNIPPET_MAX_SEGMENTS = 5;
const SNIPPET_TRUNCATE_TO = 3;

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
  actualLanguage?: string;
  versionTitle?: string;
  license?: string;
  text?: unknown;
}

interface SefariaAvailableVersion {
  language?: string;
  actualLanguage?: string;
  versionTitle?: string;
  license?: string;
}

interface SefariaV3Response {
  ref?: string;
  heRef?: string;
  book?: string;
  indexTitle?: string;
  error?: string;
  versions?: SefariaV3Version[];
  available_versions?: SefariaAvailableVersion[];
}

interface CachedCompanionSection {
  ref: string;
  collection: string;
  heText: unknown;
  enText: unknown;
  editions: { he: Edition | null; en: Edition | null };
}

export interface SefariaLiveClientOptions {
  fetchFn?: typeof fetch;
  cache?: LiveCache;
  now?: () => number;
  /** The waits before each new try of a failed request; [] sends every request once. */
  retryDelaysMs?: readonly number[];
  timeoutMs?: number;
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

function isEligibleEnglish(v: { language?: string; actualLanguage?: string; versionTitle?: string }): boolean {
  if (v.language !== 'en') return false;
  if (v.actualLanguage && v.actualLanguage !== 'en') return false;
  if (!v.versionTitle || IGNORED_ENGLISH_VERSIONS.has(v.versionTitle)) return false;
  if (isNonEnglishTagged(v.versionTitle)) return false;
  return true;
}

function pickBestEnglish(versions: readonly SefariaV3Version[], preferredTitle?: string): SefariaV3Version | null {
  const usable = versions.filter((v) => isEligibleEnglish(v) && hasAnyText(v.text));
  if (usable.length === 0) return null;
  if (preferredTitle) {
    const exact = usable.find((v) => v.versionTitle === preferredTitle);
    if (exact) return exact;
  }
  return usable[0]!;
}

function pickBestHebrew(versions: readonly SefariaV3Version[], preferredTitle?: string): SefariaV3Version | null {
  const usable = versions.filter((v) => v.language === 'he' && hasAnyText(v.text));
  if (usable.length === 0) return null;
  if (preferredTitle) {
    const exact = usable.find((v) => v.versionTitle === preferredTitle);
    if (exact) return exact;
  }
  return usable[0]!;
}

function findAvailableFallbackEnglish(
  available: readonly SefariaAvailableVersion[],
  preferredTitle?: string,
): string | null {
  const candidates = available.filter(isEligibleEnglish);
  if (candidates.length === 0) return null;
  if (preferredTitle) {
    const exact = candidates.find((v) => v.versionTitle === preferredTitle);
    if (exact?.versionTitle) return exact.versionTitle;
  }
  return candidates[0]!.versionTitle!;
}

interface RawLine {
  ref: string;
  he: unknown;
  en: unknown;
}

function flattenLines(he: unknown, en: unknown, ref: string): RawLine[] {
  if (Array.isArray(he)) {
    const enArr = Array.isArray(en) ? en : [];
    return he.flatMap((h, k) => flattenLines(h, enArr[k], `${ref}:${k + 1}`));
  }
  return [{ ref, he, en }];
}

const lastNumber = (ref: string) => Number(ref.match(/(\d+)$/)?.[1] ?? 0);

function sefariaUrlForRef(ref: string): string {
  const m = ref.match(/^(.*?) (\d+[ab]?(?::\d+)*(?:-\d+[ab]?(?::\d+)*)?)$/);
  const title = m ? m[1]! : ref;
  const address = m ? `.${m[2]!.replace(/:/g, '.')}` : '';
  const encTitle = encodeURIComponent(title.replace(/ /g, '_'))
    .replace(/%2C/g, ',')
    .replace(/%27/g, "'")
    .replace(/%3B/g, ';');
  return `https://www.sefaria.org/${encTitle}${address}`;
}

function inferSnippetCorpus(snippetId: string): CompanionCorpus {
  if (/^Tosefta\b/i.test(snippetId)) return 'tosefta';
  if (!/^Jerusalem Talmud\b/i.test(snippetId) && /^[^:]+\s+\d+[ab](?::|$|-)/.test(snippetId)) {
    return 'bavli-other';
  }
  if (/^Jerusalem Talmud .+ \d+:\d+:\d+/.test(snippetId)) return 'yerushalmi-other';
  return 'midrash';
}

/**
 * Finds the best-matching 1-based segment index inside a re-segmented Sefaria section
 * when a stale link points past the section's end (e.g. Sifrei Devarim 41:25 -> segment 18).
 */
function findBestMatchingSegmentIndex(heSegments: readonly unknown[], anchorHe?: string): number | null {
  if (!anchorHe) return null;
  const anchorPlain = plainText(cleanHebrewText(anchorHe));
  const aToks = tokenizeWords(anchorPlain).map((t) => t.norm);
  const aCounts = aToks.map((w) => w !== '');
  const aSet = new Set(aToks.filter((w) => w.length >= 2));
  if (aSet.size < 2) return null;

  let bestIndex: number | null = null;
  let bestScore = 0;

  for (let i = 0; i < heSegments.length; i++) {
    const segPlain = flattenLines(heSegments[i], null, String(i + 1))
      .map((l) => plainText(cleanHebrewText(l.he)))
      .join(' ');
    if (!segPlain) continue;
    const bToks = tokenizeWords(segPlain).map((t) => t.norm);
    const bCounts = bToks.map((w) => w !== '');
    const match = lcsMatch(aToks, bToks);
    const pw = phraseWords(match.pairs, aCounts, bCounts);
    let sharedUniq = 0;
    const seen = new Set<string>();
    for (const w of bToks) {
      if (w.length >= 2 && aSet.has(w) && !seen.has(w)) {
        seen.add(w);
        sharedUniq++;
      }
    }
    if (sharedUniq < 3 || (pw < 2 && match.common < 5)) continue;
    const score = match.common * 2 + sharedUniq * 2 + pw;
    if (score > bestScore) {
      bestScore = score;
      bestIndex = i + 1;
    }
  }
  return bestIndex;
}

export class SefariaLiveClient {
  private readonly fetchFn: typeof fetch;
  private readonly cache: LiveCache;
  private readonly now: () => number;
  private readonly retryDelaysMs: readonly number[];
  private readonly timeoutMs: number;
  private readonly inFlight = new Map<string, Promise<unknown>>();

  constructor(opts: SefariaLiveClientOptions = {}) {
    this.fetchFn = opts.fetchFn ?? ((...args) => globalThis.fetch(...args));
    this.cache = opts.cache ?? new IndexedDbLiveCache();
    this.now = opts.now ?? (() => Date.now());
    this.retryDelaysMs = opts.retryDelaysMs ?? RETRY_DELAYS_MS;
    this.timeoutMs = opts.timeoutMs ?? REQUEST_TIMEOUT_MS;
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

  /** One request with a time limit. The fetch stays plain: no custom headers, so no CORS preflight against www.sefaria.org. */
  private async request(url: string): Promise<Response> {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error(`Sefaria did not answer in time for ${url}`)), this.timeoutMs);
    });
    try {
      return await Promise.race([this.fetchFn(url), timeout]);
    } finally {
      clearTimeout(timer);
    }
  }

  /** Sends a request again when the network, a 429 or a 5xx answer fails it (D-103). The last failure is returned as it is. */
  private async requestWithRetry(url: string, delays: readonly number[]): Promise<Response> {
    for (let attempt = 0; ; attempt++) {
      const wait = delays[attempt];
      let res: Response;
      try {
        res = await this.request(url);
      } catch (err) {
        if (wait === undefined) throw err;
        await pause(wait);
        continue;
      }
      if (wait === undefined || !isTransientStatus(res.status)) return res;
      const asked = Number(res.headers.get('retry-after')) * 1000;
      await pause(Math.max(wait, asked > 0 ? Math.min(asked, MAX_RETRY_AFTER_MS) : 0));
    }
  }

  private async fetchJson<T>(url: string, delays: readonly number[] = this.retryDelaysMs): Promise<T | null> {
    const res = await this.requestWithRetry(url, delays);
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

  private async fetchVersions(
    tref: string,
    preferred?: { he?: string; en?: string },
  ): Promise<{
    primary: SefariaV3Response;
    heVer: SefariaV3Version | null;
    enVer: SefariaV3Version | null;
    hasEligibleAvailableEn: boolean;
  } | null> {
    const baseUrl = `${SEFARIA_API}/v3/texts/${encodeURIComponent(tref)}`;
    const primary = await this.fetchJson<SefariaV3Response>(`${baseUrl}?version=primary&version=english`);
    if (!primary) return null;

    const versions: SefariaV3Version[] = [...(primary.versions ?? [])];
    const available = primary.available_versions ?? [];
    const hasEligibleAvailableEn = available.some(isEligibleEnglish);

    let heVer = pickBestHebrew(versions, preferred?.he);
    let enVer = pickBestEnglish(versions, preferred?.en);

    const followUpParams: string[] = [];
    if (
      preferred?.he &&
      heVer?.versionTitle !== preferred.he &&
      available.some((v) => v.language === 'he' && v.versionTitle === preferred.he)
    ) {
      followUpParams.push(`version=${encodeURIComponent(`hebrew|${preferred.he}`)}`);
    }
    if (!preferred?.en || enVer?.versionTitle !== preferred.en) {
      const hasPreferredEn = Boolean(
        preferred?.en && available.some((v) => isEligibleEnglish(v) && v.versionTitle === preferred.en),
      );
      if (hasPreferredEn && preferred?.en) {
        followUpParams.push(`version=${encodeURIComponent(`english|${preferred.en}`)}`);
      } else if (!enVer) {
        const fallbackEn = findAvailableFallbackEnglish(available, preferred?.en);
        if (fallbackEn) {
          followUpParams.push(`version=${encodeURIComponent(`english|${fallbackEn}`)}`);
        }
      }
    }

    if (followUpParams.length > 0) {
      try {
        const extra = await this.fetchJson<SefariaV3Response>(`${baseUrl}?${followUpParams.join('&')}`, []); // sent once: the Hebrew is here and should not wait
        if (extra?.versions?.length) {
          versions.push(...extra.versions);
          heVer = pickBestHebrew(versions, preferred?.he);
          enVer = pickBestEnglish(versions, preferred?.en);
        }
      } catch {
        // Keep the primary Hebrew response; caller skips 30-day cache if eligible English was missed.
      }
    }

    return { primary, heVer, enVer, hasEligibleAvailableEn };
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

      const fetched = await this.fetchVersions(tref, PREFERRED_EDITIONS[talmud]);
      if (!fetched || !fetched.heVer) return null;

      const { primary, heVer, enVer, hasEligibleAvailableEn } = fetched;
      const heArr = extractSegments(heVer.text, talmud, sectionId);
      const enArr = enVer ? extractSegments(enVer.text, talmud, sectionId) : [];

      if (heArr.length === 0) return null;

      const cleanedPairs = heArr.map((rawHe, i) => {
        const he = cleanHebrewText(rawHe);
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

      // Avoid caching a transient partial English miss for 30 days (D-030).
      if (section.editions.en !== null || !hasEligibleAvailableEn) {
        await this.writeCache(cacheKey, section);
      }
      return section;
    });
  }

  private async fetchCompanionSection(sectionRef: string, corpus: CompanionCorpus): Promise<CachedCompanionSection | null> {
    const cacheKey = `v${CACHE_SCHEMA_VERSION}:snippet-sec:${sectionRef}`;
    const cached = await this.readCache<CachedCompanionSection>(cacheKey);
    if (cached) return cached;

    return this.dedupe(cacheKey, async () => {
      const preferred = corpus === 'bavli-other' ? PREFERRED_EDITIONS.bavli : corpus === 'yerushalmi-other' ? PREFERRED_EDITIONS.yerushalmi : undefined;
      const fetched = await this.fetchVersions(sectionRef, preferred);
      if (!fetched || !fetched.heVer) return null;

      const { primary, heVer, enVer, hasEligibleAvailableEn } = fetched;
      const ref = primary.ref ?? sectionRef;
      const collection = primary.indexTitle ?? primary.book ?? ref.replace(/ [\d:ab]+.*$/, '');
      const result: CachedCompanionSection = {
        ref,
        collection,
        heText: heVer.text,
        enText: enVer?.text ?? null,
        editions: {
          he: toEdition(heVer),
          en: enVer ? toEdition(enVer) : null,
        },
      };

      if (result.editions.en !== null || !hasEligibleAvailableEn) {
        await this.writeCache(cacheKey, result);
      }
      return result;
    });
  }

  /**
   * Hydrates a companion snippet (Tosefta, Midrash, or other-tractate Bavli) on demand via Sefaria v3,
   * matching the build-time CompanionResolver shape (+1/-1 context lines, >5 truncation for Tosefta/Midrash, D-030).
   */
  async getSnippet(snippetId: string, opts?: SnippetOptions): Promise<ExternalSnippet | null> {
    const trimmed = snippetId.trim();
    if (!trimmed) return null;

    const corpus = inferSnippetCorpus(trimmed);
    const rm = trimmed.match(/^(.*?)(?:-([\d:]+[ab]?))?$/);
    if (!rm) return null;
    const startStr = rm[1]!;
    const endStr = rm[2] ?? null;

    const segMatch = startStr.match(/^(.*\d[ab]?):(\d+)$/);
    let sec: CachedCompanionSection | null = null;
    let whole = false;
    let startSeg = 1;
    let endSeg = 1;

    if (segMatch) {
      const enclosingRef = segMatch[1]!;
      sec = await this.fetchCompanionSection(enclosingRef, corpus);
      if (sec) {
        startSeg = Number(segMatch[2]);
        if (endStr === null) endSeg = startSeg;
        else if (/^\d+$/.test(endStr)) endSeg = Number(endStr);
        else endSeg = Number.POSITIVE_INFINITY; // cross-section range: cap at end of first section (D-014)
      }
    }
    if (!sec) {
      sec = await this.fetchCompanionSection(startStr, corpus);
      if (!sec) return null;
      whole = true;
    }

    let lines: RawLine[];
    let prev: RawLine | null = null;
    let next: RawLine | null = null;
    let resolvedRef = trimmed;

    if (whole || sec.ref === startStr) {
      lines = Array.isArray(sec.heText)
        ? flattenLines(sec.heText, sec.enText, sec.ref)
        : [{ ref: sec.ref, he: sec.heText, en: sec.enText }];
    } else if (Array.isArray(sec.heText)) {
      const enArr = Array.isArray(sec.enText) ? sec.enText : [];
      const len = sec.heText.length;
      if (len === 0) return null;
      if (startSeg < 1 || startSeg > len) {
        // Sefaria's link graph occasionally holds a stale segment number after a work is re-segmented
        // (e.g. Sifrei Devarim 41:25 where Sifrei Devarim 41 now has 20 segments). When the source
        // span's Hebrew anchor is available, snap to the best-matching segment; else show the section.
        const matchedSeg = findBestMatchingSegmentIndex(sec.heText, opts?.anchorHe);
        if (matchedSeg !== null) {
          resolvedRef = `${sec.ref}:${matchedSeg}`;
          lines = flattenLines(sec.heText[matchedSeg - 1], enArr[matchedSeg - 1], resolvedRef);
          if (matchedSeg > 1) prev = flattenLines(sec.heText[matchedSeg - 2], enArr[matchedSeg - 2], `${sec.ref}:${matchedSeg - 1}`).at(-1) ?? null;
          if (matchedSeg < len) next = flattenLines(sec.heText[matchedSeg], enArr[matchedSeg], `${sec.ref}:${matchedSeg + 1}`)[0] ?? null;
        } else {
          resolvedRef = sec.ref;
          lines = flattenLines(sec.heText, sec.enText, sec.ref);
        }
      } else {
        const cappedEnd = Math.min(endSeg, len);
        lines = [];
        for (let i = startSeg; i <= cappedEnd; i++) {
          lines.push(...flattenLines(sec.heText[i - 1], enArr[i - 1], `${sec.ref}:${i}`));
        }
        if (startSeg > 1) prev = flattenLines(sec.heText[startSeg - 2], enArr[startSeg - 2], `${sec.ref}:${startSeg - 1}`).at(-1) ?? null;
        if (cappedEnd < len) next = flattenLines(sec.heText[cappedEnd], enArr[cappedEnd], `${sec.ref}:${cappedEnd + 1}`)[0] ?? null;
      }
    } else {
      lines = [{ ref: sec.ref, he: sec.heText, en: sec.enText }];
    }

    const toSeg = (l: RawLine): SnippetSegment => {
      const en = cleanText(l.en);
      return { index: lastNumber(l.ref), ref: l.ref, he: cleanHebrewText(l.he), en: en || null };
    };

    let segments = lines.map(toSeg).filter((s) => !isBlank(s.he));
    if (segments.length === 0) return null;

    const prevSeg = prev ? toSeg(prev) : null;
    const nextSeg = next ? toSeg(next) : null;
    const totalSegments = segments.length;
    const truncated = corpus !== 'bavli-other' && corpus !== 'yerushalmi-other' && totalSegments > SNIPPET_MAX_SEGMENTS;
    if (truncated) segments = segments.slice(0, SNIPPET_TRUNCATE_TO);

    return {
      snippetId: trimmed,
      displayTitle: resolvedRef,
      corpus,
      collection: sec.collection,
      sefariaUrl: sefariaUrlForRef(resolvedRef),
      prevContext: prevSeg && !isBlank(prevSeg.he) ? prevSeg : null,
      segments,
      nextContext: truncated ? null : nextSeg && !isBlank(nextSeg.he) ? nextSeg : null,
      truncated,
      totalSegments,
      editions: sec.editions,
    };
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
