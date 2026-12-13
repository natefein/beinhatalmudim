// Read-only access to the Milestone 0 snapshot in raw/. Never touches the network:
// Milestone 1 must be deterministic and offline-repeatable (CLAUDE.md §4).

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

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
   * Used for Tosefta/Midrash, whose file names are lossy.
   */
  textByRef(kind: 'tosefta' | 'midrash', ref: string): RawTextResponse | null {
    if (!this.refIndex) this.refIndex = new Map();
    let index = this.refIndex.get(kind);
    if (!index) {
      index = new Map();
      for (const f of this.list(`texts/${kind}`)) {
        const data = this.json<RawTextResponse>(`texts/${kind}/${f}`);
        index.set(data.ref, `texts/${kind}/${f}`);
      }
      this.refIndex.set(kind, index);
    }
    const path = index.get(ref);
    return path ? this.json<RawTextResponse>(path) : null;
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
