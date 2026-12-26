// Read-only access to the Milestone 0 snapshot in raw/. Never touches the network:
// Milestone 1 must be deterministic and offline-repeatable (CLAUDE.md §4).

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import type { CompanionCorpus } from '../src/core/types';

/** Phase 2 caches (D-026), written by scripts/fetch-phase2-texts.ts and read here exactly like the snapshot. */
export const MH_CACHE_DIR = 'mh-cache';
export const YE_TEXTS_DIR = 'ye-cache/texts';
/** "Avodah Zarah", "5a" -> "Avodah_Zarah-5a" (Hebrew in <stem>.json, English in <stem>.en.json). */
export const mhCacheStem = (tractate: string, amud: string): string => `${tractate.replace(/ /g, '_')}-${amud}`;

/** A link object exactly as saved by check-berakhot.mjs (Sefaria /api/links). */
export interface RawLink {
  anchorRef: string;
  anchorRefExpanded?: string[];
  ref: string;
  type: string;
  category: string;
  index_title?: string;
  [key: string]: unknown;
}

export interface RawVersion {
  versionTitle: string;
  language: string;
  text: unknown;
  [key: string]: unknown;
}

export interface RawTextResponse {
  ref: string;
  heRef?: string;
  sectionRef?: string;
  versions: RawVersion[];
  [key: string]: unknown;
}

export interface RawSnapshotManifest {
  scriptVersion: string;
  startedAt: string;
  finishedAt: string;
  api: string;
  pinnedEditions: Record<string, string>;
  companionEditions: Record<
    string,
    {
      kind: 'tosefta' | 'midrash';
      hebrewEditions: { versionTitle: string; license: string }[];
      englishEditions: { versionTitle: string; license: string }[];
      [key: string]: unknown;
    }
  >;
  [key: string]: unknown;
}

export class RawDataError extends Error {}

export class RawStore {
  private readonly cache = new Map<string, unknown>();
  private refIndex: Map<string, Map<string, string>> | null = null;

  constructor(readonly rawDir: string) {
    if (!existsSync(rawDir)) {
      throw new RawDataError(
        `raw/ snapshot not found at ${rawDir}. Run "npm run audit" (Milestone 0) first.`,
      );
    }
  }

  /** Reads and caches a JSON file relative to raw/. Throws a clear error if it is missing. */
  json<T>(relPath: string): T {
    const cached = this.cache.get(relPath);
    if (cached !== undefined) return cached as T;
    const full = join(this.rawDir, relPath);
    if (!existsSync(full)) throw new RawDataError(`Missing raw snapshot file: raw/${relPath}`);
    const data = JSON.parse(readFileSync(full, 'utf8')) as T;
    this.cache.set(relPath, data);
    return data;
  }

  list(relDir: string): string[] {
    const full = join(this.rawDir, relDir);
    if (!existsSync(full)) return [];
    return readdirSync(full)
      .filter((f) => f.endsWith('.json'))
      .sort();
  }

  manifest(): RawSnapshotManifest {
    return this.json<RawSnapshotManifest>('snapshot-manifest.json');
  }

  /** All Talmud/Mishnah/Tosefta/Midrash links saved for one side, tagged with the file they came from. */
  links(talmud: 'bavli' | 'yerushalmi'): RawLink[] {
    const out: RawLink[] = [];
    for (const f of this.list(`links/${talmud}`)) {
      out.push(...this.json<RawLink[]>(`links/${talmud}/${f}`));
    }
    return out;
  }

  /**
   * Finds a saved text response by the ref Sefaria echoed back (e.g. "Kohelet Rabbah 1:4").
   * Tosefta/Midrash file names are lossy, so they are indexed by that ref. Midrash sections fetched for
   * Yefeh Einayim live in raw/ye-cache/texts/ (the Milestone 0 snapshot wins if both have one).
   * 'bavli-other' amudim ("Shabbat 30b") come from raw/mh-cache/, Hebrew and English merged (D-026).
   * 'yerushalmi-other' halakhot ("Jerusalem Talmud Shabbat 1:2") come from raw/jt-cache/ (D-088).
   */
  textByRef(kind: CompanionCorpus, ref: string): RawTextResponse | null {
    if (kind === 'bavli-other') return this.otherBavliAmud(ref);
    if (kind === 'yerushalmi-other') return this.otherYerushalmiHalakha(ref);
    if (!this.refIndex) this.refIndex = new Map();
    let index = this.refIndex.get(kind);
    if (!index) {
      index = new Map();
      const dirs = kind === 'midrash' ? [`texts/${kind}`, YE_TEXTS_DIR] : [`texts/${kind}`];
      for (const dir of dirs) {
        for (const f of this.list(dir)) {
          const data = this.json<RawTextResponse>(`${dir}/${f}`);
          if (!index.has(data.ref)) index.set(data.ref, `${dir}/${f}`);
        }
      }
      this.refIndex.set(kind, index);
    }
    const path = index.get(ref);
    return path ? this.json<RawTextResponse>(path) : null;
  }

  private otherYerushalmiHalakha(ref: string): RawTextResponse | null {
    const m = ref.match(/^(Jerusalem Talmud .+) (\d+):(\d+)$/);
    const path = m && `jt-cache/${m[1]!.replace(/ /g, '_')}-${m[2]}.${m[3]}.json`;
    return path && existsSync(join(this.rawDir, path)) ? this.json<RawTextResponse>(path) : null;
  }

  private otherBavliAmud(ref: string): RawTextResponse | null {
    const m = ref.match(/^(.+) (\d+[ab])$/);
    if (!m) return null;
    const stem = `${MH_CACHE_DIR}/${mhCacheStem(m[1]!, m[2]!)}`;
    if (!existsSync(join(this.rawDir, `${stem}.json`))) return null;
    const he = this.json<RawTextResponse>(`${stem}.json`);
    const en = existsSync(join(this.rawDir, `${stem}.en.json`)) ? this.json<RawTextResponse>(`${stem}.en.json`) : null;
    return { ...he, versions: [...he.versions, ...(en?.versions ?? [])] };
  }
}

/** Returns the text of the first version in `language`, skipping any titles in `ignore`. */
export function pickVersion(
  resp: RawTextResponse,
  language: 'he' | 'en',
  opts: { title?: string; ignore?: readonly string[] } = {},
): RawVersion | null {
  return (
    resp.versions.find(
      (v) =>
        v.language === language &&
        (opts.title === undefined || v.versionTitle === opts.title) &&
        !(opts.ignore ?? []).includes(v.versionTitle),
    ) ?? null
  );
}
