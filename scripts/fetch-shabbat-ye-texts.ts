// Batch 1b fetch for Yefeh Einayim on Shabbat (D-048). Run once from a machine that can reach Sefaria; the build
// never reads what this writes except the two raw/mh-cache/ files noted below, so re-running it changes no output.
//
//   npx tsx scripts/fetch-shabbat-ye-texts.ts [--offline] [--refetch-errors] [--only bavli|targets|snippets]
//
// What it caches (each request once; cached files are skipped, so a re-run makes zero network calls):
//   1. bavli    — William Davidson Hebrew + English for every Bavli Shabbat amud (2a–157b), so no future Shabbat
//                 scan stalls on a missing amud -> raw/ye-sources/shabbat/bavli/<amud>.json and <amud>.en.json
//   2. targets  — the cited texts behind the 46 held-back Batch 1 rows (raw/shabbat-2a-11b.review.md):
//                 whole Yerushalmi chapters (Guggenheimer; Vilna halakha numbers often differ, D-004), other Bavli
//                 amudim, Midrash and Sifra sections, and Sefaria's Sifra index (exact Sifra section titles)
//                 -> raw/ye-sources/targets/<slug>.json
//   3. snippets — William Davidson Hebrew + English for Shabbat 9b and 11a in raw/mh-cache/, which the three deferred
//                 Shabbat <-> Yerushalmi Berakhot pairs need for their curated reverse snippet (D-026 invariant: every
//                 other-tractate snippet carries full English). Shabbat 9b/11a are already in raw/tk-cache/, which the
//                 build's text lookup reads first, so adding them here changes no other parallel.
//
// Requests are at least 400 ms apart and retried with back-off on 429 / 5xx; other failures are cached as
// <file>.error.json (retry with --refetch-errors). --offline only reports what is missing. Sefaria headers come from
// scripts/lib/sefariaHeaders.ts (the only reader of SEFARIA_API_KEY; the key is never printed).

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { getTractateSectionIds } from '../src/app/tractates';
import { sefariaFetchHeaders } from './lib/sefariaHeaders';
import { MH_CACHE_DIR, mhCacheStem } from './rawStore';
import { OTHER_BAVLI_EDITIONS } from './strategies/mesoratHashasStrategy';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const RAW = join(ROOT, 'raw');
const OUT = join(RAW, 'ye-sources');
const args = process.argv.slice(2);
const OFFLINE = args.includes('--offline');
const REFETCH_ERRORS = args.includes('--refetch-errors');
const ONLY = args.includes('--only') ? args[args.indexOf('--only') + 1] : null;
const API = process.env.SEFARIA_API ?? 'https://www.sefaria.org/api'; // override only for testing
const DELAY_MS = 400;
const USER_AGENT = 'bein-hatalmudim-ye-fetch/1.0';
const GUGGENHEIMER_HE = 'The Jerusalem Talmud, edition by Heinrich W. Guggenheimer. Berlin, De Gruyter, 1999-2015';
const GUGGENHEIMER_EN = 'The Jerusalem Talmud, translation and commentary by Heinrich W. Guggenheimer. Berlin, De Gruyter, 1999-2015';
const enc = encodeURIComponent;

interface SefariaBody {
  ref?: string;
  error?: string;
  versions?: { language?: string; versionTitle?: string; text?: unknown }[];
}
interface Job {
  group: 'bavli' | 'targets' | 'snippets';
  label: string;
  /** Absolute cache path without ".json". */
  base: string;
  url: string;
  check: (body: SefariaBody) => string | null;
}

const hasText = (t: unknown): boolean => (Array.isArray(t) ? t.some(hasText) : typeof t === 'string' && t.trim() !== '');
const hasVersion = (b: SefariaBody, lang: 'he' | 'en', title?: string) =>
  (b.versions ?? []).some((v) => v.language === lang && (!title || v.versionTitle === title) && hasText(v.text));
const slug = (ref: string) => ref.replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '');

const davidson = (group: Job['group'], ref: string, base: string): Job[] => {
  const { he, en } = OTHER_BAVLI_EDITIONS;
  return [
    {
      group,
      label: `${ref} (Hebrew)`,
      base,
      url: `${API}/v3/texts/${enc(ref)}?version=${enc(`hebrew|${he.versionTitle}`)}`,
      check: (b) => (hasVersion(b, 'he', he.versionTitle) ? null : 'no William Davidson Hebrew in response'),
    },
    {
      group,
      label: `${ref} (English)`,
      base: `${base}.en`,
      url: `${API}/v3/texts/${enc(ref)}?version=${enc(`english|${en.versionTitle}`)}`,
      check: (b) => (hasVersion(b, 'en', en.versionTitle) ? null : 'no William Davidson English in response'),
    },
  ];
};

// ---------------------------------------------------------------- what to fetch

/** Whole Yerushalmi chapters cited by held-back Batch 1 rows (see raw/shabbat-2a-11b.review.md). */
const YERUSHALMI_CHAPTERS = [
  'Shevuot 1', // 2a יציאות השבת
  'Gittin 8', // 5a לא מחייב ר'
  'Nedarim 8', // 11a לוה אדם תעניתו
  'Maasrot 4', // 11b מפני שהוא מחזיר (printed 4:3; Sefaria links 4:2)
  'Shabbat 11', // 6a ארבע רשויות, 8b אי אסקופה (11:2), 4b דבעי רבה
  'Eruvin 9', // 8b ובלבד שלא יחליפו (פ' כל גגות)
  'Eruvin 10', // 3b היתה ידו מלאה פירות (10:3), 7b באנו למחלוקת (10:6)
  'Orlah 3', // 3b בקנסו שוגג אטו מזיד (3:6)
  'Peah 1', // 3b בקנסו שוגג (פאה פ"א)
  'Peah 4', // 3b בקנסו שוגג (4:2)
  'Terumot 2', // 3b בקנסו שוגג (2:3)
  'Shabbat 1', // 5b, 9a, 3a/3b, 7a, 9b, 10a rows citing JT Shabbat 1:1–1:3
  'Shabbat 3', // 3b בקנסו שוגג (רפ"ג)
  'Shabbat 14', // 3a ומפיס מורסא (14:3)
];
/** Other Bavli amudim cited by held-back rows. */
const OTHER_BAVLI = ['Eruvin 67b', 'Eruvin 108b', 'Eruvin 100a', 'Gittin 53b', 'Chullin 30b', 'Pesachim 64a', 'Ketubot 72a', 'Ketubot 72b', 'Zevachim 15a', 'Nedarim 7a'];
/** Midrash sections cited by held-back rows (Sefaria titles). */
const MIDRASH_SECTIONS = ['Bereshit Rabbah 42', 'Bereshit Rabbah 48', 'Bereshit Rabbah 84', 'Bereshit Rabbah 10', 'Bereshit Rabbah 17', 'Vayikra Rabbah 1', 'Vayikra Rabbah 9', 'Eikhah Rabbah 1', 'Sifrei Bamidbar 42', 'Devarim Rabbah 10'];
/** Sifra sections (2b "מראות נגעים", 3a "בעשותה העושה"); confirm exact titles against the saved Sifra index. */
const SIFRA_SECTIONS = [
  'Sifra, Tazria, Parashat Negaim, Section 1',
  'Sifra, Tazria, Parashat Negaim, Section 2',
  'Sifra, Tazria, Parashat Negaim, Chapter 1',
  'Sifra, Tazria, Parashat Negaim, Chapter 2',
  'Sifra, Vayikra Dibbura DeChovah, Chapter 9',
  'Sifra, Vayikra Dibbura DeChovah, Section 9',
];

export function shabbatYeJobs(): Job[] {
  const jobs: Job[] = [];

  for (const amud of getTractateSectionIds('bavli', 'shabbat')) {
    jobs.push(...davidson('bavli', `Shabbat ${amud}`, join(OUT, 'shabbat', 'bavli', amud)));
  }

  for (const ch of YERUSHALMI_CHAPTERS) {
    const ref = `Jerusalem Talmud ${ch}`;
    jobs.push({
      group: 'targets',
      label: `${ref} (Guggenheimer Hebrew + English)`,
      base: join(OUT, 'targets', slug(ref)),
      url: `${API}/v3/texts/${enc(ref)}?version=${enc(`hebrew|${GUGGENHEIMER_HE}`)}&version=${enc(`english|${GUGGENHEIMER_EN}`)}`,
      check: (b) => (hasVersion(b, 'he', GUGGENHEIMER_HE) ? null : 'no Guggenheimer Hebrew in response'),
    });
  }
  for (const ref of OTHER_BAVLI) jobs.push(...davidson('targets', ref, join(OUT, 'targets', slug(ref))));
  for (const ref of [...MIDRASH_SECTIONS, ...SIFRA_SECTIONS]) {
    jobs.push({
      group: 'targets',
      label: `${ref} (Hebrew + English)`,
      base: join(OUT, 'targets', slug(ref)),
      url: `${API}/v3/texts/${enc(ref)}?version=primary&version=english`,
      check: (b) => (hasVersion(b, 'he') ? null : 'no Hebrew text in response'),
    });
  }
  jobs.push({
    group: 'targets',
    label: 'Sifra index (section titles)',
    base: join(OUT, 'targets', 'index_Sifra'),
    url: `${API}/v2/raw/index/Sifra`,
    check: (b) => (b && !b.error ? null : 'no index in response'),
  });

  for (const amud of ['9b', '11a']) {
    jobs.push(...davidson('snippets', `Shabbat ${amud}`, join(RAW, MH_CACHE_DIR, mhCacheStem('Shabbat', amud))));
  }
  return ONLY ? jobs.filter((j) => j.group === ONLY) : jobs;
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
      res = await fetch(job.url, { headers: sefariaFetchHeaders(USER_AGENT) });
    } catch (err) {
      lastCall = Date.now();
      return { outcome: 'error', detail: `network error: ${(err as Error).message}` }; // not cached: retried next run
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
  const jobs = shabbatYeJobs();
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
  console.log(`\nShabbat Yefeh Einayim texts (${jobs.length} requests${ONLY ? `, --only ${ONLY}` : ''})`);
  console.log(
    `  already cached ${tally.cached} · downloaded ${tally.fetched} · errors ${tally.error + tally['error-cached']}` +
      (OFFLINE ? ` · missing ${tally['missing-offline']}` : '') +
      ` · network calls ${networkCalls}`,
  );
  if (problems.length) {
    console.log(`\nNeeds attention (${problems.length}):`);
    for (const p of problems) console.log(`  - ${p}`);
    console.log('\n  Some Sifra titles are guesses to be confirmed against the saved Sifra index; a 404 there is expected.');
    if (tally['error-cached']) console.log('  Cached errors are not retried; run again with --refetch-errors to retry them.');
  }
  console.log('');
  if (tally.error) process.exitCode = 1;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
