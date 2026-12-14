// Fetches the Sefaria texts the Phase 2 strategies need and are not yet in raw/ (D-026). This is the only
// Phase 2 step that touches the network; the build itself still reads raw/ alone (CLAUDE.md §4).
//
//   npx tsx scripts/fetch-phase2-texts.ts [--offline] [--refetch-errors]
//
// What it fetches (each once; anything already cached is skipped, so a re-run makes zero network calls):
//   1. Mesoret HaShas — William Davidson English for every other-tractate amud an Option 1 cluster points to
//      -> raw/mh-cache/<Tractate>-<amud>.en.json  (Hebrew is normally cached already by score-mesorat-hashas.ts;
//         any missing Hebrew amud is fetched too -> raw/mh-cache/<Tractate>-<amud>.json)
//   2. Yefeh Einayim — Hebrew + English for approved Midrash targets whose section is missing from the snapshot
//      -> raw/ye-cache/texts/<Section_ref>.json  (same request as check-berakhot.mjs: version=primary&version=english)
//
// Requests are ≥ 300 ms apart, retried with back-off on 429/5xx; failures are cached as <file>.error.json
// (retry them with --refetch-errors). --offline only reports what is missing.
// Raw text is saved exactly as Sefaria sends it: footnotes and markup are stripped at build time by
// scripts/cleanText.ts (D-012), the same as every other snapshot file.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { RawStore, MH_CACHE_DIR, YE_TEXTS_DIR, mhCacheStem } from './rawStore';
import { clusterBavliLinks, type MesoratRawLink } from './lib/mesoratClusters';
import { isShippable, OTHER_BAVLI_EDITIONS } from './strategies/mesoratHashasStrategy';
import { APPROVED_FILE, type ApprovedBatch } from './strategies/yefehEinayimStrategy';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const RAW = join(ROOT, 'raw');
const args = process.argv.slice(2);
const OFFLINE = args.includes('--offline');
const REFETCH_ERRORS = args.includes('--refetch-errors');
const API = process.env.SEFARIA_API ?? 'https://www.sefaria.org/api'; // override only for testing
const DELAY_MS = 300;
const enc = encodeURIComponent;

interface Job {
  label: string;
  /** Absolute path of the cache file (without .json). */
  base: string;
  url: string;
  /** Returns an error message if the response lacks what the build needs. */
  check: (body: SefariaBody) => string | null;
}
interface SefariaBody {
  ref?: string;
  error?: string;
  versions?: { language?: string; versionTitle?: string; text?: unknown }[];
}

const hasText = (t: unknown): boolean => (Array.isArray(t) ? t.some(hasText) : typeof t === 'string' && t.trim() !== '');
const hasVersion = (body: SefariaBody, lang: 'he' | 'en', title?: string) =>
  (body.versions ?? []).some((v) => v.language === lang && (!title || v.versionTitle === title) && hasText(v.text));

// ---------------------------------------------------------------- what is needed

export function phase2Jobs(rawDir: string): Job[] {
  const raw = new RawStore(rawDir);
  const jobs: Job[] = [];

  // 1. Other-tractate amudim used by shipped Mesoret HaShas clusters.
  const amudim = new Map<string, { tractate: string; amud: string }>();
  for (const c of clusterBavliLinks(raw.links('bavli') as unknown as MesoratRawLink[]).clusters) {
    if (c.within || !isShippable(c)) continue;
    amudim.set(`${c.tgtTractate} ${c.tgtAmud}`, { tractate: c.tgtTractate, amud: c.tgtAmud });
  }
  for (const [ref, { tractate, amud }] of [...amudim].sort(([a], [b]) => a.localeCompare(b, 'en'))) {
    const stem = join(rawDir, MH_CACHE_DIR, mhCacheStem(tractate, amud));
    const { he, en } = OTHER_BAVLI_EDITIONS;
    jobs.push({
      label: `${ref} (Hebrew)`,
      base: stem,
      url: `${API}/v3/texts/${enc(ref)}?version=${enc(`hebrew|${he.versionTitle}`)}`,
      check: (b) => (hasVersion(b, 'he', he.versionTitle) ? null : 'no William Davidson Hebrew in response'),
    });
    jobs.push({
      label: `${ref} (English)`,
      base: `${stem}.en`,
      url: `${API}/v3/texts/${enc(ref)}?version=${enc(`english|${en.versionTitle}`)}`,
      check: (b) => (hasVersion(b, 'en', en.versionTitle) ? null : 'no William Davidson English in response'),
    });
  }

  // 2. Approved Yefeh Einayim Midrash targets whose section the snapshot lacks (same section rule as the resolver).
  const sections = new Set<string>();
  for (const file of raw.list('.').filter((f) => APPROVED_FILE.test(f))) {
    for (const a of raw.json<ApprovedBatch>(file).entries) {
      if (a.targetCategory !== 'midrash') continue;
      const start = a.targetRef.sefariaRef.replace(/-[\d:]+$/, '');
      const section = start.match(/^(.*\d):(\d+)$/)?.[1] ?? start;
      if (!raw.textByRef('midrash', section) && !raw.textByRef('midrash', start)) sections.add(section);
    }
  }
  for (const section of [...sections].sort()) {
    jobs.push({
      label: `${section} (Hebrew + English)`,
      base: join(rawDir, YE_TEXTS_DIR, section.replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '')),
      url: `${API}/v3/texts/${enc(section)}?version=primary&version=english`,
      check: (b) =>
        !hasVersion(b, 'he')
          ? 'no Hebrew text in response'
          : b.ref !== section
            ? `Sefaria answered with ref "${b.ref}" instead of "${section}"`
            : null,
    });
  }
  return jobs;
}

// ---------------------------------------------------------------- fetching

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
let lastCall = 0;
let networkCalls = 0;

type Outcome = 'cached' | 'fetched' | 'error-cached' | 'error' | 'missing-offline';

async function run(job: Job): Promise<{ outcome: Outcome; detail?: string }> {
  if (existsSync(`${job.base}.json`)) return { outcome: 'cached' };
  if (existsSync(`${job.base}.error.json`) && !REFETCH_ERRORS) {
    return { outcome: 'error-cached', detail: (JSON.parse(readFileSync(`${job.base}.error.json`, 'utf8')) as { error: string }).error };
  }
  if (OFFLINE) return { outcome: 'missing-offline' };
  mkdirSync(dirname(job.base), { recursive: true });
  const fail = (error: string) => {
    writeFileSync(`${job.base}.error.json`, JSON.stringify({ url: job.url, error, at: new Date().toISOString() }));
    return { outcome: 'error' as const, detail: error };
  };
  for (let attempt = 1; attempt <= 4; attempt++) {
    const wait = lastCall + DELAY_MS - Date.now();
    if (wait > 0) await sleep(wait);
    networkCalls++;
    let res: Response;
    try {
      res = await fetch(job.url, { headers: { 'User-Agent': 'bein-hatalmudim-phase2-fetch/1.0' } });
    } catch (err) {
      lastCall = Date.now();
      return { outcome: 'error', detail: `network error: ${(err as Error).message}` }; // not cached: retry next run
    }
    if (res.status === 429 || res.status >= 500) {
      lastCall = Date.now();
      await sleep(2000 * attempt);
      continue;
    }
    const body = (await res.json().catch(() => ({}))) as SefariaBody;
    lastCall = Date.now(); // spacing is measured from the end of each response
    if (!res.ok || body.error) return fail(`HTTP ${res.status}${body.error ? `: ${body.error}` : ''}`);
    const problem = job.check(body);
    if (problem) return fail(problem);
    writeFileSync(`${job.base}.json`, JSON.stringify(body));
    return { outcome: 'fetched' };
  }
  return { outcome: 'error', detail: 'gave up after retries (429/5xx)' };
}

async function main() {
  const jobs = phase2Jobs(RAW);
  const tally: Record<Outcome, number> = { cached: 0, fetched: 0, 'error-cached': 0, error: 0, 'missing-offline': 0 };
  const problems: string[] = [];
  let i = 0;
  for (const job of jobs) {
    const r = await run(job);
    tally[r.outcome]++;
    i++;
    if (r.outcome === 'fetched' && i % 25 === 0) console.log(`  … ${i}/${jobs.length}`);
    if (r.outcome === 'error' || r.outcome === 'error-cached') problems.push(`${job.label}: ${r.detail}`);
    if (r.outcome === 'missing-offline') problems.push(`${job.label}: not cached (--offline)`);
  }
  console.log(`\nPhase 2 texts (${jobs.length} needed)`);
  console.log(`  already cached ${tally.cached} · downloaded ${tally.fetched} · errors ${tally.error + tally['error-cached']}` +
    (OFFLINE ? ` · missing ${tally['missing-offline']}` : '') + ` · network calls ${networkCalls}`);
  if (problems.length) {
    console.log(`\nNeeds attention (${problems.length}):`);
    for (const p of problems) console.log(`  - ${p}`);
    if (tally['error-cached']) console.log('\n  Cached errors are not retried; run again with --refetch-errors to retry them.');
  }
  console.log('');
  if (tally.error || tally['error-cached'] || tally['missing-offline']) process.exitCode = 1;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
