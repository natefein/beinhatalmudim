// Builds public/data in memory from raw/ and exposes it through a DataLoader, so data-layer tests
// never depend on whatever happens to be on disk in public/data/.

import { resolve } from 'node:path';

import { buildData, serialize } from '../../scripts/build-berakhot-data';
import type { DataLoader } from '../../src/core/repositories/staticJsonRepository';

let files: Map<string, string> | null = null;

/** JSON text of every built file (built once per test file). */
export function builtFiles(): Map<string, string> {
  if (!files) {
    const result = buildData({ rawDir: resolve(__dirname, '..', '..', 'raw') });
    files = new Map([...result.files].map(([path, data]) => [path, serialize(data)]));
  }
  return files;
}

/** Loader that returns a fresh parse of each file (like fetch().json()), or null if absent. */
export function inMemoryLoader(): DataLoader {
  const all = builtFiles();
  return async (path) => {
    const text = all.get(path);
    return text === undefined ? null : JSON.parse(text);
  };
}
