// Polite Sefaria HTTP headers for offline build/fetch scripts.
// Reads optional SEFARIA_API_KEY from process.env or repo-root .env.local (never logged or committed).

import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
let cachedKey: string | null | undefined;

function readSefariaApiKey(): string | null {
  if (cachedKey !== undefined) return cachedKey;
  const fromEnv = process.env.SEFARIA_API_KEY?.trim();
  if (fromEnv) {
    cachedKey = fromEnv;
    return cachedKey;
  }
  const envLocal = join(ROOT, '.env.local');
  if (existsSync(envLocal)) {
    for (const rawLine of readFileSync(envLocal, 'utf8').split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;
      const eq = line.indexOf('=');
      if (eq < 0) continue;
      const key = line.slice(0, eq).trim();
      if (key !== 'SEFARIA_API_KEY') continue;
      const val = line.slice(eq + 1).trim().replace(/^['"]|['"]$/g, '');
      if (val) {
        cachedKey = val;
        return cachedKey;
      }
    }
  }
  cachedKey = null;
  return null;
}

export function sefariaFetchHeaders(userAgent: string): Record<string, string> {
  const headers: Record<string, string> = {
    'User-Agent': userAgent,
    Accept: 'application/json',
  };
  const apiKey = readSefariaApiKey();
  if (apiKey) headers['x-api-key'] = apiKey;
  return headers;
}
