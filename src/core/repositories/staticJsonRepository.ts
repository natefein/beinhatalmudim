// MVP / curated TextRepository: loads one pre-built JSON file at a time from public/data/ (D-005).
// The loader is injected so the same code runs in the browser (fetch) and in tests (in-memory files).

import type { TractateId } from '../../app/tractates';
import { CONNECTIONS_FILE, COVERAGE_FILE, MANIFEST_FILE, liveParallelsFile, parallelsFile, sectionFile, snippetFile } from '../paths';
import type { ConnectionsGraph, CoverageReport, DataManifest, ExternalSnippet, ParallelEntry, Section, SectionSummary, Talmud } from '../types';
import type { TextRepository } from './repository.interface';

/** Returns the parsed JSON at a path relative to public/data/, or null when the file does not exist. */
export type DataLoader = (path: string) => Promise<unknown | null>;

/** Browser loader: GET `${baseUrl}/${path}`; 404 -> null, other HTTP errors reject.
 *  Static hosts with SPA fallback (vercel.json, public/_redirects, D-023) can answer a missing file
 *  with index.html and status 200; an HTML response therefore also counts as "not found". */
export function fetchLoader(baseUrl = '/data'): DataLoader {
  return async (path) => {
    const res = await fetch(`${baseUrl.replace(/\/$/, '')}/${path}`);
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`Failed to load ${path}: HTTP ${res.status}`);
    const contentType = (res.headers.get('content-type') ?? '').toLowerCase();
    if (contentType.includes('text/html')) return null;
    const text = await res.text();
    if (text.trimStart().startsWith('<')) return null;
    try {
      return JSON.parse(text);
    } catch {
      return null;
    }
  };
}

export class StaticJsonRepository implements TextRepository {
  /** One in-flight or settled promise per file, so each file is requested at most once. */
  private readonly cache = new Map<string, Promise<unknown | null>>();

  constructor(private readonly loader: DataLoader) {}

  private load<T>(path: string): Promise<T | null> {
    let p = this.cache.get(path);
    if (!p) {
      p = this.loader(path).catch((err: unknown) => {
        this.cache.delete(path); // never cache a failure — the next call retries
        throw err;
      });
      this.cache.set(path, p);
    }
    return p as Promise<T | null>;
  }

  async getManifest(): Promise<DataManifest> {
    const m = await this.load<DataManifest>(MANIFEST_FILE);
    if (!m) throw new Error('Data manifest not found — run "npm run build:data"');
    return m;
  }

  /** Only section ids listed in the manifest are ever requested (no arbitrary paths). */
  private async knownSection(talmud: Talmud, sectionId: string): Promise<boolean> {
    const m = await this.getManifest();
    return m.sections[talmud]?.some((s) => s.sectionId === sectionId) ?? false;
  }

  async getSection(talmud: Talmud, sectionId: string, tractate: TractateId = 'berakhot'): Promise<Section | null> {
    if (tractate !== 'berakhot') return null;
    if (!(await this.knownSection(talmud, sectionId))) return null;
    return this.load<Section>(sectionFile(talmud, sectionId));
  }

  async getParallelsForSection(talmud: Talmud, sectionId: string, tractate: TractateId = 'berakhot'): Promise<ParallelEntry[]> {
    if (tractate !== 'berakhot') {
      return (await this.load<ParallelEntry[]>(liveParallelsFile(tractate, talmud, sectionId))) ?? [];
    }
    if (!(await this.knownSection(talmud, sectionId))) return [];
    return (await this.load<ParallelEntry[]>(parallelsFile(talmud, sectionId))) ?? [];
  }

  async getSnippet(snippetId: string): Promise<ExternalSnippet | null> {
    return this.load<ExternalSnippet>(snippetFile(snippetId));
  }

  async getSectionsForTractate(talmud: Talmud, tractate: TractateId = 'berakhot'): Promise<SectionSummary[]> {
    if (tractate !== 'berakhot') return [];
    return (await this.getManifest()).sections[talmud] ?? [];
  }

  async getCoverage(): Promise<CoverageReport | null> {
    return this.load<CoverageReport>(COVERAGE_FILE);
  }

  async getConnections(): Promise<ConnectionsGraph | null> {
    return this.load<ConnectionsGraph>(CONNECTIONS_FILE);
  }
}
