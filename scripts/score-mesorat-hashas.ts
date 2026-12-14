// Read-only: give every Bavli-to-Bavli cluster from Berakhot (scripts/audit-mesorat-hashas.ts) the same verbal
// check, then sort clusters into three buckets. Nothing in public/data/ or the UI is touched.
//
//   npx tsx scripts/score-mesorat-hashas.ts [--offline] [--refetch-errors]
//
// Text: Berakhot lines come from public/data/bavli; cross-tractate target amudim are fetched once from Sefaria's
// v3 Texts API (William Davidson vocalized Hebrew, the edition the app uses) and cached as
// raw/mh-cache/<Tractate>-<amud>.json (errors as .error.json), ≥ 300 ms apart with retries on 429/5xx. A warm cache
// means zero network calls; --offline never touches the network.
//
// Scores per cluster (all source lines vs all target lines):
//   phraseOverlap      shared-phrase overlap with attribution chains removed (scripts/lib/hebrewScoring.ts,
//                      the same damping as resolve-yefeh-einayim.ts); phraseOverlapRaw = plain diffHebrewLines
//   sharedContentWords distinct content words in common (attribution chains and stop words removed)
// Buckets:
//   A  multi-line parallel sugya: spans ≥ 2 lines on either side, and phraseOverlap ≥ 0.15 or fan-out < 5
//   B  substantive single-line parallel: phraseOverlap ≥ 0.15 and ≥ 6 shared content words
//      (fan-out ≥ 5: phraseOverlap ≥ 0.30 and ≥ 8 words)
//   C  idiom / passing citation / noise: everything else, plus broad cross-references
//   pending: cross-tractate cluster whose target text isn't cached yet (only when the bucket depends on it)
// Writes raw/mesorat-hashas.audit.md and raw/mesorat-hashas.audit.json.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { diffHebrewLines } from '../src/core/hebrewDiff';
import { AMUDIM, type Cluster, FANOUT_LIMIT, amudKey, clusters, linesOf } from './audit-mesorat-hashas';
import { STOP, contentPhraseOverlap, contentSequence, plain, snippet } from './lib/hebrewScoring';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const OFFLINE = args.includes('--offline');
const REFETCH_ERRORS = args.includes('--refetch-errors');
const API = process.env.SEFARIA_API ?? 'https://www.sefaria.org/api'; // override only for testing
const HE_VERSION = 'William Davidson Edition - Vocalized Aramaic';
const DELAY_MS = 300;
const CACHE = join(ROOT, 'raw', 'mh-cache');
const OUT_MD = join(ROOT, 'raw', 'mesorat-hashas.audit.md');
const OUT_JSON = join(ROOT, 'raw', 'mesorat-hashas.audit.json');

const PHRASE_MIN = 0.15;
const WORDS_MIN = 6;
const PHRASE_MIN_HIGH_FAN = 0.3;
const WORDS_MIN_HIGH_FAN = 8;

// ---------------------------------------------------------------- Sefaria cache
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const fileFor = (tractate: string, amud: string) => join(CACHE, `${tractate.replace(/ /g, '_')}-${amud}`);
let networkCalls = 0;
let lastCall = 0;
type Got = { lines: string[]; source: 'cache' | 'network' } | { error: string; source: 'cache' | 'network' | 'offline' };

async function getAmud(tractate: string, amud: string): Promise<Got> {
  mkdirSync(CACHE, { recursive: true });
  const base = fileFor(tractate, amud);
  const toLines = (body: { versions?: { text: unknown; versionTitle?: string; language?: string; actualLanguage?: string }[] }) => {
    const vs = body.versions ?? [];
    const v = vs.find((x) => x.versionTitle === HE_VERSION) ?? vs.find((x) => (x.actualLanguage ?? x.language) === 'he') ?? vs[0];
    const t = v?.text;
    return Array.isArray(t) ? t.map((x) => (typeof x === 'string' ? x : '')) : [];
  };
  if (existsSync(`${base}.json`)) return { lines: toLines(JSON.parse(readFileSync(`${base}.json`, 'utf8'))), source: 'cache' };
  if (existsSync(`${base}.error.json`) && !REFETCH_ERRORS)
    return { error: `${(JSON.parse(readFileSync(`${base}.error.json`, 'utf8')) as { error: string }).error} (cached)`, source: 'cache' };
  if (OFFLINE) return { error: 'not cached (--offline)', source: 'offline' };
  const ref = `${tractate} ${amud}`;
  const url = `${API}/v3/texts/${encodeURIComponent(ref)}?version=${encodeURIComponent(`hebrew|${HE_VERSION}`)}`;
  for (let attempt = 1; attempt <= 4; attempt++) {
    const wait = lastCall + DELAY_MS - Date.now();
    if (wait > 0) await sleep(wait);
    networkCalls++;
    let res: Response;
    try {
      res = await fetch(url, { headers: { 'User-Agent': 'bein-hatalmudim-mh-scorer/1.0' } });
    } catch (err) {
      lastCall = Date.now();
      return { error: `network error: ${(err as Error).message}`, source: 'network' };
    }
    if (res.status === 429 || res.status >= 500) {
      lastCall = Date.now();
      await sleep(2000 * attempt);
      continue;
    }
    const body = (await res.json().catch(() => ({}))) as { versions?: { text: unknown }[]; error?: string };
    lastCall = Date.now();
    const lines = toLines(body);
    if (!res.ok || body.error || !lines.length) {
      const error = !res.ok || body.error ? `HTTP ${res.status}${body.error ? `: ${body.error}` : ''}` : 'no Hebrew text in response';
      writeFileSync(`${base}.error.json`, JSON.stringify({ ref, error, at: new Date().toISOString() }));
      return { error, source: 'network' };
    }
    writeFileSync(`${base}.json`, JSON.stringify(body));
    return { lines, source: 'network' };
  }
  return { error: 'gave up after retries (429/5xx)', source: 'network' };
}

// ---------------------------------------------------------------- scoring
type Bucket = 'A' | 'B' | 'C' | 'pending';
interface Scored {
  c: Cluster;
  srcRef: string;
  tgtRef: string;
  linkCount: number;
  phraseOverlap: number | null;
  phraseOverlapRaw: number | null;
  sharedContentWords: number | null;
  bucket: Bucket;
  reason: string;
  srcSnippet: string;
  tgtSnippet: string;
  textNote?: string;
}
const round = (x: number) => Math.round(x * 1000) / 1000;
const span = (a: string, [x, y]: [number, number]) => `${a}:${x}${y !== x ? `-${y}` : ''}`;
const sharedWords = (a: string[], b: string[]) => {
  const keep = (xs: string[]) => new Set(xs.filter((w) => w.length >= 2 && !STOP.has(w)));
  const A = keep(a);
  return [...keep(b)].filter((w) => A.has(w)).length;
};

function bucketOf(c: Cluster, phrase: number | null, words: number | null): { bucket: Bucket; reason: string } {
  if (c.broad) return { bucket: 'C', reason: 'broad cross-reference (whole daf / chapter)' };
  if (c.multiLine) {
    if (c.lowFanout) return { bucket: 'A', reason: `multi-line, fan-out ${c.maxFanout}` };
    if (phrase == null) return { bucket: 'pending', reason: `multi-line, fan-out ${c.maxFanout}: needs target text` };
    return phrase >= PHRASE_MIN
      ? { bucket: 'A', reason: `multi-line, fan-out ${c.maxFanout}, phrase ≥ ${PHRASE_MIN}` }
      : { bucket: 'C', reason: `multi-line but fan-out ${c.maxFanout} and phrase < ${PHRASE_MIN}` };
  }
  if (phrase == null || words == null) return { bucket: 'pending', reason: 'single line: needs target text' };
  const high = c.maxFanout >= FANOUT_LIMIT;
  const [pMin, wMin] = high ? [PHRASE_MIN_HIGH_FAN, WORDS_MIN_HIGH_FAN] : [PHRASE_MIN, WORDS_MIN];
  if (phrase >= pMin && words >= wMin) return { bucket: 'B', reason: `single line${high ? `, fan-out ${c.maxFanout} (stricter bar)` : ''}` };
  const miss = [phrase < pMin ? `phrase ${phrase.toFixed(2)} < ${pMin}` : '', words < wMin ? `${words} words < ${wMin}` : ''].filter(Boolean).join(', ');
  return { bucket: 'C', reason: `single line: ${miss}${high ? ` (fan-out ${c.maxFanout})` : ''}` };
}

async function main() {
  // Unique cross-tractate target amudim (broad cross-references skipped).
  const targets = new Map<string, { tractate: string; amud: string }>();
  for (const c of clusters) if (!c.within && !c.broad) targets.set(`${c.tgtTractate}|${c.tgtAmud}`, { tractate: c.tgtTractate, amud: c.tgtAmud });
  const text = new Map<string, Got>();
  const src = { cache: 0, network: 0, offline: 0, error: 0 };
  for (const [k, t] of [...targets].sort()) {
    const g = await getAmud(t.tractate, t.amud);
    text.set(k, g);
    if ('lines' in g) src[g.source]++;
    else if (g.source === 'offline') src.offline++;
    else src.error++;
  }

  const scored: Scored[] = [];
  for (const c of clusters) {
    const A = linesOf(c.srcAmud, c.srcLines);
    let B: string[] | null = null;
    let textNote: string | undefined;
    if (!c.broad) {
      if (c.within) B = linesOf(c.tgtAmud, c.tgtLines);
      else {
        const g = text.get(`${c.tgtTractate}|${c.tgtAmud}`)!;
        if ('lines' in g) {
          B = [];
          for (let n = c.tgtLines[0]; n <= c.tgtLines[1]; n++) B.push(plain(g.lines[n - 1] ?? ''));
          if (!B.some((l) => l.trim())) {
            textNote = `line(s) ${c.tgtLines.join('-')} not in the fetched amud (${g.lines.length} lines)`;
            B = null;
          }
        } else textNote = g.error;
      }
    }
    let phrase: number | null = null;
    let raw: number | null = null;
    let words: number | null = null;
    let srcSnippet = snippet([{ tokens: A.join(' ').split(/\s+/).map((r) => ({ raw: r })), unique: [] }]);
    let tgtSnippet = '';
    if (B) {
      const sa = contentSequence(A.join(' '));
      const sb = contentSequence(B.join(' '));
      phrase = round(contentPhraseOverlap(sa, sb));
      words = sharedWords(sa, sb);
      const d = diffHebrewLines(A, B);
      raw = round(d.overlap);
      srcSnippet = snippet(d.a);
      tgtSnippet = snippet(d.b);
    }
    const { bucket, reason } = bucketOf(c, phrase, words);
    scored.push({
      c,
      srcRef: `Berakhot ${span(c.srcAmud, c.srcLines)}`,
      tgtRef: `${c.tgtTractate} ${span(c.tgtAmud, c.tgtLines)}`,
      linkCount: c.links.length,
      phraseOverlap: phrase,
      phraseOverlapRaw: raw,
      sharedContentWords: words,
      bucket,
      reason,
      srcSnippet,
      tgtSnippet,
      textNote,
    });
  }

  // ---------------------------------------------------------------- report
  const out: string[] = [];
  const p = (s = '') => out.push(s);
  const n = (xs: unknown[]) => xs.length;
  const pct = (a: number, b: number) => (b ? `${Math.round((100 * a) / b)}%` : '–');
  const sumLinks = (xs: Scored[]) => xs.reduce((k, s) => k + s.linkCount, 0);
  p('# Mesorat HaShas: verbal scoring of Bavli-to-Bavli clusters from Berakhot');
  p();
  p(`Generated ${new Date().toISOString().slice(0, 16)} · read-only · thresholds: B = phrase ≥ ${PHRASE_MIN} and ≥ ${WORDS_MIN} shared content words (fan-out ≥ ${FANOUT_LIMIT}: ≥ ${PHRASE_MIN_HIGH_FAN} and ≥ ${WORDS_MIN_HIGH_FAN})`);
  p();
  p('## Text coverage');
  p();
  p(`- Cross-tractate target amudim: ${targets.size} unique (broad cross-references skipped)`);
  p(`- From cache ${src.cache} · downloaded ${src.network} · not fetched (--offline) ${src.offline} · errors ${src.error} · network calls ${networkCalls}`);
  const errs = [...text].filter(([, g]) => 'error' in g && g.source !== 'offline');
  if (errs.length) p(`- Sefaria errors: ${errs.map(([k, g]) => `${k.replace('|', ' ')} (${'error' in g ? g.error : ''})`).join('; ')}`);
  const missingLines = scored.filter((s) => s.textNote?.startsWith('line('));
  if (missingLines.length) p(`- Target lines missing from a fetched amud: ${missingLines.map((s) => s.tgtRef).join(', ')}`);
  p();
  p('## Buckets');
  p();
  p('| | Clusters | A multi-line | B single-line parallel | C idiom / noise | pending text |');
  p('|---|---|---|---|---|---|');
  for (const [label, w] of [
    ['Within Berakhot', true],
    ['Cross-tractate', false],
    ['All', null],
  ] as const) {
    const xs = scored.filter((s) => w === null || s.c.within === w);
    const b = (k: Bucket) => xs.filter((s) => s.bucket === k);
    p(`| ${label} | ${n(xs)} | ${n(b('A'))} | ${n(b('B'))} | ${n(b('C'))} | ${n(b('pending'))} |`);
  }
  const A = scored.filter((s) => s.bucket === 'A');
  const AB = scored.filter((s) => s.bucket === 'A' || s.bucket === 'B');
  const amudimWith = (xs: Scored[]) => new Set(xs.flatMap((s) => [s.c.srcAmud, ...(s.c.within ? [s.c.tgtAmud] : [])])).size;
  p();
  p(`- Kept links per amud (${AMUDIM.length} amudim): A only ${(sumLinks(A) / AMUDIM.length).toFixed(1)} · A + B ${(sumLinks(AB) / AMUDIM.length).toFixed(1)} (all links before filtering: ${(sumLinks(scored) / AMUDIM.length).toFixed(1)})`);
  p(`- Amudim with at least one kept parallel: A only ${amudimWith(A)} · A + B ${amudimWith(AB)}`);
  p(`- Multi-line clusters kept on fan-out alone (no verbal check needed): ${n(A.filter((s) => s.c.lowFanout))}; kept despite high fan-out because phrase ≥ ${PHRASE_MIN}: ${n(A.filter((s) => !s.c.lowFanout))}`);
  const single = scored.filter((s) => !s.c.multiLine && !s.c.broad && s.phraseOverlap != null);
  const sB = single.filter((s) => s.bucket === 'B');
  p(`- Single-line clusters scored: ${n(single)} · B ${n(sB)} (${pct(n(sB), n(single))}) · within Berakhot ${n(sB.filter((s) => s.c.within))}/${n(single.filter((s) => s.c.within))} · cross-tractate ${n(sB.filter((s) => !s.c.within))}/${n(single.filter((s) => !s.c.within))}`);
  const reasonsC = scored
    .filter((s) => s.bucket === 'C')
    .reduce((m: Record<string, number>, s) => {
      const k = s.c.broad ? 'broad cross-reference' : s.c.multiLine ? 'multi-line, high fan-out, low phrase' : s.reason.includes('phrase') && s.reason.includes('words') ? 'single line: both below' : s.reason.includes('phrase') ? 'single line: phrase too low' : 'single line: too few shared words';
      m[k] = (m[k] ?? 0) + 1;
      return m;
    }, {});
  p(`- Why clusters land in C: ${Object.entries(reasonsC).map(([k, v]) => `${k} ${v}`).join(' · ')}`);

  const early = (s: Scored) => amudKey(s.c.srcAmud) <= amudKey('10b');
  const margin = (s: Scored) => {
    const high = s.c.maxFanout >= FANOUT_LIMIT;
    const [pm, wm] = high ? [PHRASE_MIN_HIGH_FAN, WORDS_MIN_HIGH_FAN] : [PHRASE_MIN, WORDS_MIN];
    return Math.min((s.phraseOverlap ?? 0) / pm - 1, (s.sharedContentWords ?? 0) / wm - 1);
  };
  const row = (s: Scored) => {
    p(`- **${s.srcRef} → ${s.tgtRef}** · phrase ${s.phraseOverlap?.toFixed(2)} (raw ${s.phraseOverlapRaw?.toFixed(2)}) · ${s.sharedContentWords} shared words · fan-out ${s.c.maxFanout} · ${s.reason}`);
    p(`  - Berakhot: ${s.srcSnippet}`);
    p(`  - ${s.c.tgtTractate}: ${s.tgtSnippet}`);
  };
  p();
  p('## Borderline Bucket B (Berakhot 2a–10b, closest to the cutoff first)');
  p();
  const bb = scored.filter((s) => early(s) && s.bucket === 'B').sort((a, b) => margin(a) - margin(b));
  bb.slice(0, 10).forEach(row);
  if (!bb.length) p('_None yet (target text pending)._');
  p();
  p('## Rejected as Bucket C (Berakhot 2a–10b, nearest misses first)');
  p();
  const cc = scored.filter((s) => early(s) && s.bucket === 'C' && !s.c.broad && s.phraseOverlap != null).sort((a, b) => margin(b) - margin(a));
  cc.slice(0, 10).forEach(row);
  if (!cc.length) p('_None yet (target text pending)._');

  const md = out.join('\n');
  writeFileSync(OUT_MD, `${md}\n`);
  writeFileSync(
    OUT_JSON,
    JSON.stringify(
      {
        generated: new Date().toISOString(),
        thresholds: { PHRASE_MIN, WORDS_MIN, PHRASE_MIN_HIGH_FAN, WORDS_MIN_HIGH_FAN, FANOUT_LIMIT },
        clusters: scored.map(({ c, ...s }) => ({
          ...s,
          within: c.within,
          multiLine: c.multiLine,
          broad: c.broad,
          maxFanout: c.maxFanout,
          links: c.links.map((l) => l.id),
        })),
      },
      null,
      2,
    ),
  );
  // Terminal: same content, Markdown kept readable.
  console.log(md.replace(/\*\*/g, ''));
  console.log(`\nWrote ${OUT_MD.replace(`${ROOT}/`, '')} and ${OUT_JSON.replace(`${ROOT}/`, '')}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
