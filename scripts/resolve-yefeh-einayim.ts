// Read-only resolver: proposes exact Sefaria segment refs for the net-new Yefeh Einayim entries on Berakhot 2a-5b
// (Tosefta + Midrash, plus the one net-new Yerushalmi entry). Nothing in public/data/ or the UI is touched.
//
//   npx tsx scripts/resolve-yefeh-einayim.ts [--md raw/berakhot-2a-5b.review.md] [--offline]
//
// Inputs:  raw/berakhot-2a-5b.yefeh-einayim.json (via scripts/audit-yefeh-einayim.ts for anchors and status)
// Cache:   raw/ye-cache/<slug>.json, one Sefaria v3 response per chapter/section. Lookup order:
//          cache → existing snapshot (raw/texts/{midrash,tosefta}, copied into the cache) → network (300 ms apart).
//          Sefaria errors (404 / unknown title) are cached too, as <slug>.error.json, so a warm cache means zero
//          network calls; --refetch-errors retries them, and --offline never touches the network.
// Output:  raw/berakhot-2a-5b.resolved-candidates.json (status "pending" for review) and a terminal summary.
//
// Scoring per candidate (each segment and each 2-segment window of the chapter), against a ~40-word Bavli window
// that starts at the matched sourceAnchor (5 words before it through 35 after, within that line and the next), so
// long multi-topic lines don't match an earlier attribution or verse on the same line. With no anchor position,
// the anchored line(s) ±1 are used instead.
//   phraseOverlap = shared-phrase overlap (lcsMatch + phraseWords from src/core/hebrewDiff.ts) computed with
//                   attribution chains removed from both sides ("אמר רבי שמעון בן לקיש", "רבי X אומר",
//                   "תנו רבנן"), so a shared attribution alone can't count as a shared phrase; names in narrative
//                   still count. phraseOverlapRaw keeps the plain diffHebrewLines overlap for comparison
//   sharedWords   = distinct normalized content words in common (stop words removed)
//   cue           = +0.10 when a phrase quoted in rawCitation / note appears in the segment
// Tiers for the #1 candidate: high (phrase ≥ 0.20, or ≥ 0.15 with 5+ shared words), medium (phrase ≥ 0.08 or
// 4+ shared words), low otherwise.

import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { diffHebrewLines, tokenizeWords } from '../src/core/hebrewDiff';
import type { Section } from '../src/core/types';
import { type Row, type YeEntry, auditRows, matchAnchor, plain, sections, stream, ye } from './audit-yefeh-einayim';
import { contentPhraseOverlap, contentSequence, contentWords, snippet } from './lib/hebrewScoring';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const MD_OUT = args.includes('--md') ? args[args.indexOf('--md') + 1] : null;
const OFFLINE = args.includes('--offline');
const REFETCH_ERRORS = args.includes('--refetch-errors');
const API = process.env.SEFARIA_API ?? 'https://www.sefaria.org/api'; // override only for testing
const DELAY_MS = 300;
const CACHE = join(ROOT, 'raw', 'ye-cache');
const OUT_JSON = join(ROOT, 'raw', 'berakhot-2a-5b.resolved-candidates.json');

// ---------------------------------------------------------------- scope
/** Reviewed anchor resolutions for the three anchors the audit flagged (amud|anchor → Bavli lines). */
const ANCHOR_OVERRIDES: Record<string, [number, number]> = {
  [`3b|ור' נתן מ"ט`]: [11, 11],
  ['3b|ארבע משמרות']: [10, 14],
  ['4a|שמא יגרום החטא']: [15, 16],
};

const rows = auditRows().filter((r) => r.status === 'net-new' && r.cat !== 'yalkut-shimoni');
const entryById = new Map(ye.entries.map((e) => [e.id, e]));

// ---------------------------------------------------------------- what to fetch
type Plan =
  | { kind: 'local-yerushalmi'; sectionId: string }
  | { kind: 'sefaria'; ref: string }
  | { kind: 'manual'; reason: string; hint?: string };

/** Decide how to get candidate text for an entry (no whole multi-chapter books). */
function planFor(e: YeEntry, r: Row): Plan {
  const ref = e.targetRef.sefariaRef;
  if (r.cat === 'direct-talmud') return { kind: 'local-yerushalmi', sectionId: e.targetRef.section ?? ref.replace(/^Jerusalem Talmud Berakhot /, '') };
  if (/\d/.test(ref)) return { kind: 'sefaria', ref };
  // Unnumbered: only a single Tanchuma parasha maps cleanly to one Sefaria section.
  const tanchuma = ref.match(/^Midrash Tanchuma, (.+)$/);
  if (tanchuma && e.targetRef.section && !/[\d,;]/.test(e.targetRef.section)) return { kind: 'sefaria', ref };
  const hints: Record<string, string> = {
    'Sifra, Vayikra Dibbura deChovah': `Sifra chapters ${e.targetRef.section ?? '?'} of Vayikra Dibbura deChovah`,
    'Sifra, Kedoshim': `likely "Sifra, Kedoshim, Section 2" (ת"כ קדושים פרשה ב')`,
    'Sifrei Devarim': 'a piska in Ki Teitzei',
    "Mekhilta d'Rabbi Yishmael": `Mekhilta tractate/chapter: ${e.targetRef.section ?? '?'}`,
    'Pirkei DeRabbi Eliezer': 'chapter not printed in Yefeh Einayim',
    'Kohelet Rabbah': e.note ? `per note: ${e.note}` : 'chapter not given',
  };
  return { kind: 'manual', reason: 'unnumbered ref spans several Sefaria sections', hint: hints[ref] };
}

// ---------------------------------------------------------------- Sefaria fetch + cache
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const slug = (s: string) => s.replace(/[^\p{L}\p{N}._-]+/gu, '_');
let networkCalls = 0;
let lastCall = 0;
const fetchLog: { ref: string; source: 'cache' | 'snapshot' | 'network'; status: string }[] = [];

interface V3 {
  ref?: string;
  indexTitle?: string;
  book?: string;
  versions?: { language?: string; actualLanguage?: string; versionTitle?: string; text: unknown }[];
  error?: string;
}

async function getChapter(ref: string): Promise<{ data?: V3; error?: string; source: 'cache' | 'snapshot' | 'network' }> {
  mkdirSync(CACHE, { recursive: true });
  const file = join(CACHE, `${slug(ref)}.json`);
  const errFile = join(CACHE, `${slug(ref)}.error.json`);
  if (existsSync(file)) return { data: JSON.parse(readFileSync(file, 'utf8')) as V3, source: 'cache' };
  if (existsSync(errFile) && !REFETCH_ERRORS) return { error: `${(JSON.parse(readFileSync(errFile, 'utf8')) as { error: string }).error} (cached)`, source: 'cache' };
  for (const kind of ['midrash', 'tosefta']) {
    const snap = join(ROOT, 'raw', 'texts', kind, `${slug(ref)}.json`);
    if (existsSync(snap)) {
      copyFileSync(snap, file);
      return { data: JSON.parse(readFileSync(file, 'utf8')) as V3, source: 'snapshot' };
    }
  }
  if (OFFLINE) return { error: 'not cached (--offline)', source: 'network' };
  const url = `${API}/v3/texts/${encodeURIComponent(ref)}?version=hebrew`;
  for (let attempt = 1; attempt <= 4; attempt++) {
    // At least DELAY_MS between the end of one response and the start of the next request.
    const wait = lastCall + DELAY_MS - Date.now();
    if (wait > 0) await sleep(wait);
    networkCalls++;
    let res: Response;
    try {
      res = await fetch(url, { headers: { 'User-Agent': 'bein-hatalmudim-ye-resolver/1.0' } });
    } catch (err) {
      lastCall = Date.now();
      return { error: `network error: ${(err as Error).message}`, source: 'network' };
    }
    if (res.status === 429 || res.status >= 500) {
      lastCall = Date.now();
      await sleep(2000 * attempt);
      continue;
    }
    const body = (await res.json().catch(() => ({}))) as V3;
    lastCall = Date.now();
    if (!res.ok || body.error) {
      const error = `HTTP ${res.status}${body.error ? `: ${body.error}` : ''}`;
      writeFileSync(errFile, JSON.stringify({ ref, error, at: new Date().toISOString() }));
      return { error, source: 'network' };
    }
    writeFileSync(file, JSON.stringify(body));
    return { data: body, source: 'network' };
  }
  return { error: 'gave up after retries (429/5xx)', source: 'network' };
}

interface Seg {
  ref: string;
  he: string;
}
/** Flatten a v3 response's Hebrew text into segments with exact Sefaria refs. */
function flatten(data: V3): { segs: Seg[]; problem?: string } {
  const base = data.ref ?? '';
  const he = (data.versions ?? []).find((v) => (v.actualLanguage ?? v.language) === 'he') ?? data.versions?.[0];
  if (!he) return { segs: [], problem: 'no Hebrew version in response' };
  const segs: Seg[] = [];
  const join_ = (path: number[]) => {
    if (!path.length) return base;
    const tail = path.join(':');
    return /\d$/.test(base) ? `${base}:${tail}` : `${base} ${tail}`;
  };
  const walk = (node: unknown, path: number[]) => {
    if (typeof node === 'string') {
      if (plain(node).trim()) segs.push({ ref: join_(path), he: node });
    } else if (Array.isArray(node)) node.forEach((c, i) => walk(c, [...path, i + 1]));
  };
  walk(he.text, []);
  return { segs, problem: segs.length ? undefined : 'empty Hebrew text' };
}

// ---------------------------------------------------------------- scoring
// Scoring helpers (stop words, attribution damping, snippets) live in scripts/lib/hebrewScoring.ts.
/** Phrases quoted in rawCitation / note: after ע"פ or פסוק, or inside quotes. */
function cuesFor(e: YeEntry): string[] {
  const out: string[] = [];
  const add = (s?: string) => {
    const c = (s ?? '').replace(/[()]/g, '').trim();
    if (c && /[א-ת]/.test(c) && tokenizeWords(c).length >= 2) out.push(c);
  };
  for (const m of e.rawCitation.matchAll(/(?:ע["״]פ|פסוק)\s+([^,;]+)/g)) add(m[1]);
  for (const m of e.note.matchAll(/['‘"“]([^'’"”]*[א-ת][^'’"”]*)['’"”]/g)) add(m[1]);
  return [...new Set(out)];
}
/** Cue found if its words appear in order within a short span, ignoring a leading ו and allowing one missing word
 *  in cues of 3+ words ("אם מעט ואם הרבה יאכל" matches the Yerushalmi's "אם מעט אם הרבה יאכל"). */
const noVav = (w: string) => (w.length > 2 && w.startsWith('ו') ? w.slice(1) : w);
const hasCue = (normWords: string[], cue: string) => {
  const c = tokenizeWords(cue).map((t) => noVav(t.norm)).filter(Boolean);
  const words = normWords.map(noVav);
  const need = c.length >= 3 ? c.length - 1 : c.length;
  for (let i = 0; i < words.length; i++) {
    if (words[i] !== c[0] && (need === c.length || words[i] !== c[1])) continue;
    let ci = words[i] === c[0] ? 0 : 1;
    let hit = 0;
    for (let k = i; k < Math.min(words.length, i + c.length + 2) && ci < c.length; k++)
      if (words[k] === c[ci]) {
        hit++;
        ci++;
      } else if (words[k + 1] === c[ci + 1]) ci++; // tolerate one differing/missing word
    if (hit >= need) return true;
  }
  return false;
};

interface Candidate {
  sefariaRef: string;
  /** Shared-phrase overlap with attribution boilerplate removed (used for ranking and tiers). */
  phraseOverlap: number;
  /** Plain diffHebrewLines overlap, for comparison. */
  phraseOverlapRaw: number;
  sharedWords: number;
  /** Length-normalized word similarity: shared / sqrt(|Bavli words| × |candidate words|). */
  wordCosine: number;
  cue?: string;
  score: number;
  heSnippet: string;
  segIdx: [number, number];
}
function rangeRef(a: string, b: string): string {
  if (a === b) return a;
  const pa = a.split(':');
  const pb = b.split(':');
  if (pa.length === pb.length && pa.slice(0, -1).join(':') === pb.slice(0, -1).join(':')) return `${a}-${pb.at(-1)}`;
  const addr = b.match(/(\d+(?::\d+)*)$/)?.[1] ?? b;
  return `${a}-${addr}`;
}

function rank(bavliLines: string[], segs: Seg[], cues: string[]): Candidate[] {
  const bWords = contentWords(bavliLines.join(' '));
  const bSeq = contentSequence(bavliLines.join(' '));
  const cands: Candidate[] = [];
  for (let i = 0; i < segs.length; i++)
    for (const w of [1, 2]) {
      if (i + w > segs.length) continue;
      const lines = segs.slice(i, i + w).map((s) => plain(s.he));
      const d = diffHebrewLines(bavliLines, lines);
      const phrase = contentPhraseOverlap(bSeq, contentSequence(lines.join(' ')));
      const cw = contentWords(lines.join(' '));
      const shared = [...cw].filter((x) => bWords.has(x)).length;
      const norm = lines.flatMap((l) => tokenizeWords(l).map((t) => t.norm));
      const cue = cues.find((c) => hasCue(norm, c));
      cands.push({
        sefariaRef: rangeRef(segs[i]!.ref, segs[i + w - 1]!.ref),
        phraseOverlap: round(phrase),
        phraseOverlapRaw: round(d.overlap),
        sharedWords: shared,
        wordCosine: round(shared / Math.sqrt(Math.max(1, bWords.size * cw.size))),
        cue,
        // Raw shared-word counts favour long passages; rank on the length-normalized similarity instead.
        score: phrase + 0.5 * (shared / Math.sqrt(Math.max(1, bWords.size * cw.size))) + (cue ? 0.1 : 0),
        heSnippet: snippet(d.b),
        segIdx: [i, i + w - 1],
      });
    }
  cands.sort((a, b) => b.score - a.score || a.segIdx[1] - a.segIdx[0] - (b.segIdx[1] - b.segIdx[0]));
  const first = cands[0];
  if (!first) return [];
  // #2 must not overlap #1, so it is a genuinely different place in the chapter.
  const second = cands.find((c) => c.segIdx[1] < first.segIdx[0] || c.segIdx[0] > first.segIdx[1]);
  return second ? [first, second] : [first];
}
const round = (x: number) => Math.round(x * 1000) / 1000;

/** ~40 Bavli words: up to 5 before the anchor (same line) through 35 after it (that line and the next). */
function anchorWindow(ws: { line: number; raw: string }[], start: number) {
  const line = ws[start]!.line;
  let from = start;
  while (from > 0 && start - from < 5 && ws[from - 1]!.line === line) from--;
  let to = start;
  while (to + 1 < ws.length && to - start < 34 && ws[to + 1]!.line <= line + 1) to++;
  return { text: ws.slice(from, to + 1).map((w) => w.raw).join(' '), from: ws[from]!.line, to: ws[to]!.line, words: to - from + 1 };
}

type Tier = 'high' | 'medium' | 'low' | 'needs-manual-ref' | 'fetch-error';
/** Which rule placed the #1 candidate in its tier (so word-count-only "medium" results are visible). */
function basisOf(c: Candidate | undefined): string {
  if (!c) return '';
  if (c.phraseOverlap >= 0.2) return 'phrase ≥ 0.20';
  if (c.phraseOverlap >= 0.15 && c.sharedWords >= 5) return 'phrase ≥ 0.15 + 5 words';
  if (c.phraseOverlap >= 0.08) return 'phrase ≥ 0.08';
  if (c.sharedWords >= 4) return 'shared words only';
  return 'below thresholds';
}
function tierOf(c: Candidate | undefined): Tier {
  if (!c) return 'low';
  if (c.phraseOverlap >= 0.2 || (c.phraseOverlap >= 0.15 && c.sharedWords >= 5)) return 'high';
  if (c.phraseOverlap >= 0.08 || c.sharedWords >= 4) return 'medium';
  return 'low';
}

// ---------------------------------------------------------------- run
interface Result {
  id: string;
  targetCategory: string;
  bavliRef: string;
  sourceAnchor: string;
  rawCitation: string;
  targetRef: string;
  confidence: Tier;
  confidenceBasis?: string;
  resolutionStatus: 'candidates' | 'needs-manual-ref' | 'fetch-error';
  status: 'pending';
  anchorSource: 'override' | 'audit' | 'whole-amud';
  bavliWindow: string;
  textSource?: 'local' | 'cache' | 'snapshot' | 'network';
  fetchedRef?: string;
  titleNote?: string;
  error?: string;
  hint?: string;
  cues?: string[];
  bavliSnippet: string;
  candidates: Omit<Candidate, 'score' | 'segIdx'>[];
}

async function main() {
  const results: Result[] = [];
  const chapterCache = new Map<string, Awaited<ReturnType<typeof getChapter>>>();
  for (const r of rows) {
    const e = entryById.get(r.id)!;
    const amud = r.amud;
    const override = ANCHOR_OVERRIDES[`${amud}|${e.sourceAnchor}`];
    const span: [number, number] | null = override ?? (r.spans.length === 1 ? r.spans[0]! : null);
    const sect = sections.get(amud)!;
    const anchorSource: Result['anchorSource'] = override ? 'override' : span ? 'audit' : 'whole-amud';
    const [lo, hi] = span ?? [1, sect.segments.length];
    // Anchor position: the matched sourceAnchor (inside the override range when there is one), else the start of
    // the override's first line; with neither, fall back to the anchored line(s) ±1.
    const ws = stream.get(amud)!;
    const onAmud = matchAnchor(e.sourceAnchor, amud).matches.filter((m) => m.amud === amud);
    const m = override ? onAmud.find((x) => x.startLine >= lo && x.startLine <= hi) : span ? onAmud[0] : undefined;
    const startWord = m?.startWord ?? (override ? ws.findIndex((w) => w.line === lo) : -1);
    const win = startWord >= 0 ? anchorWindow(ws, startWord) : null;
    const bavliLines = win ? [win.text] : sect.segments.filter((s) => s.index >= lo - 1 && s.index <= hi + 1).map((s) => plain(s.he));
    const base: Omit<Result, 'confidence' | 'resolutionStatus' | 'candidates'> = {
      id: e.id,
      targetCategory: r.cat,
      bavliRef: `Berakhot ${amud}:${lo}${hi !== lo ? `-${hi}` : ''}`,
      bavliWindow: win ? `Berakhot ${amud}:${win.from}${win.to !== win.from ? `-${win.to}` : ''} (${win.words} words from the anchor)` : `Berakhot ${amud}:${Math.max(1, lo - 1)}-${hi + 1} (lines ±1, no anchor position)`,
      sourceAnchor: e.sourceAnchor,
      rawCitation: e.rawCitation,
      targetRef: e.targetRef.sefariaRef,
      status: 'pending',
      anchorSource,
      bavliSnippet: '',
    };
    const plan = planFor(e, r);
    if (plan.kind === 'manual') {
      results.push({ ...base, confidence: 'needs-manual-ref', resolutionStatus: 'needs-manual-ref', hint: plan.hint, error: plan.reason, candidates: [] });
      continue;
    }
    let segs: Seg[] = [];
    if (plan.kind === 'local-yerushalmi') {
      const jt = JSON.parse(readFileSync(join(ROOT, 'public', 'data', 'yerushalmi', `${plan.sectionId.replace(':', '-')}.json`), 'utf8')) as Section;
      segs = jt.segments.map((s) => ({ ref: s.id, he: s.he }));
      base.textSource = 'local';
      base.fetchedRef = `Jerusalem Talmud Berakhot ${plan.sectionId} (app data, pinned Guggenheimer edition)`;
    } else {
      if (!chapterCache.has(plan.ref)) chapterCache.set(plan.ref, await getChapter(plan.ref));
      const got = chapterCache.get(plan.ref)!;
      fetchLog.push({ ref: plan.ref, source: got.source, status: got.error ?? 'ok' });
      base.textSource = got.source;
      if (!got.data) {
        results.push({ ...base, confidence: 'fetch-error', resolutionStatus: 'fetch-error', error: got.error, candidates: [] });
        continue;
      }
      base.fetchedRef = got.data.ref;
      const canon = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (got.data.ref && canon(got.data.ref) !== canon(plan.ref)) base.titleNote = `requested "${plan.ref}", Sefaria returned "${got.data.ref}"`;
      const f = flatten(got.data);
      if (f.problem) {
        results.push({ ...base, confidence: 'fetch-error', resolutionStatus: 'fetch-error', error: f.problem, candidates: [] });
        continue;
      }
      segs = f.segs;
    }
    const cues = cuesFor(e);
    const top = rank(bavliLines, segs, cues);
    // Bavli snippet: around the words shared with the #1 candidate.
    const best = top[0];
    if (best) {
      const bLines = segs.slice(best.segIdx[0], best.segIdx[1] + 1).map((s) => plain(s.he));
      base.bavliSnippet = snippet(diffHebrewLines(bavliLines, bLines).a);
    }
    results.push({
      ...base,
      cues: cues.length ? cues : undefined,
      confidence: tierOf(best),
      confidenceBasis: basisOf(best),
      resolutionStatus: 'candidates',
      candidates: top.map(({ score: _s, segIdx: _i, ...c }) => c),
    });
  }

  // ---------------------------------------------------------------- outputs
  writeFileSync(OUT_JSON, JSON.stringify({ generated: new Date().toISOString(), source: 'raw/berakhot-2a-5b.yefeh-einayim.json', anchorOverrides: ANCHOR_OVERRIDES, results }, null, 2));

  const TIERS: Tier[] = ['high', 'medium', 'low', 'needs-manual-ref', 'fetch-error'];
  const count = (t: Tier) => results.filter((x) => x.confidence === t).length;
  const out: string[] = [];
  const md: string[] = ['# Yefeh Einayim resolution candidates: Berakhot 2a–5b', '', `Generated ${new Date().toISOString().slice(0, 16)} · status: pending review`, ''];
  out.push(`YEFEH EINAYIM RESOLUTION — ${results.length} net-new entries (Tosefta ${results.filter((x) => x.targetCategory === 'tosefta').length}, Midrash ${results.filter((x) => x.targetCategory === 'midrash').length}, Yerushalmi ${results.filter((x) => x.targetCategory === 'direct-talmud').length})`);
  const wordOnly = results.filter((x) => x.confidence === 'medium' && x.confidenceBasis === 'shared words only').length;
  out.push(`   high ${count('high')} · medium ${count('medium')} (${wordOnly} on shared-word count alone) · low ${count('low')} · needs-manual-ref ${count('needs-manual-ref')} · fetch errors ${count('fetch-error')}`);
  const byRef = new Map(fetchLog.map((f) => [f.ref, f])); // one row per unique chapter
  const src = (s: string) => [...byRef.values()].filter((f) => f.source === s && (s !== 'network' || f.status === 'ok')).length;
  const notFetched = [...byRef.values()].filter((f) => f.status.includes('--offline')).length;
  out.push(`   Sefaria chapters: ${chapterCache.size} unique · from cache ${src('cache')} · seeded from snapshot ${src('snapshot')} · downloaded ${src('network')}${notFetched ? ` · not fetched (--offline) ${notFetched}` : ''} · network calls ${networkCalls}`);
  const notes = results.filter((x) => x.titleNote);
  for (const t of TIERS) {
    const score = (x: Result) => (x.candidates[0] ? x.candidates[0].phraseOverlap + 0.5 * x.candidates[0].wordCosine + (x.candidates[0].cue ? 0.1 : 0) : 0);
    const rs = results.filter((x) => x.confidence === t).sort((a, b) => score(b) - score(a));
    if (!rs.length) continue;
    out.push('', `── ${t.toUpperCase()} (${rs.length}) ${'─'.repeat(60)}`);
    md.push(`## ${t} (${rs.length})`, '');
    for (const x of rs) {
      const c = x.candidates[0];
      out.push(`${x.id}  ${x.bavliRef}  "${x.sourceAnchor}"  →  ${x.targetRef}`);
      md.push(`### ${x.id} · ${x.bavliRef} → ${x.targetRef}`, '', `Anchor: **${x.sourceAnchor}** · citation: ${x.rawCitation}${x.anchorSource === 'override' ? ' · anchor override' : ''}`, '');
      if (c) {
        out.push(`   #1 ${c.sefariaRef}  phrase ${c.phraseOverlap.toFixed(2)} (raw ${c.phraseOverlapRaw.toFixed(2)}) · shared ${c.sharedWords} · cos ${c.wordCosine.toFixed(2)}${c.cue ? ` · cue "${c.cue}"` : ''}  [${x.confidenceBasis}]`);
        out.push(`      Bavli: ${x.bavliSnippet}`);
        out.push(`      Match: ${c.heSnippet}`);
        const c2 = x.candidates[1];
        if (c2) out.push(`   #2 ${c2.sefariaRef}  phrase ${c2.phraseOverlap.toFixed(2)} · shared ${c2.sharedWords} · cos ${c2.wordCosine.toFixed(2)}${c2.cue ? ` · cue "${c2.cue}"` : ''}`);
        md.push(`Tier basis: ${x.confidenceBasis} · Bavli window: ${x.bavliWindow}`, '', '| | Ref | Phrase | Shared | Cos | Hebrew |', '|---|---|---|---|---|---|', `| Bavli | ${x.bavliRef} | | | | ${x.bavliSnippet} |`);
        x.candidates.forEach((cc, i) => md.push(`| #${i + 1} | ${cc.sefariaRef} | ${cc.phraseOverlap.toFixed(2)} | ${cc.sharedWords} | ${cc.wordCosine.toFixed(2)}${cc.cue ? ` · cue “${cc.cue}”` : ''} | ${cc.heSnippet} |`));
        md.push('');
      } else {
        out.push(`   ${x.error ?? ''}${x.hint ? ` · hint: ${x.hint}` : ''}`);
        md.push(`${x.error ?? ''}${x.hint ? ` · hint: ${x.hint}` : ''}`, '');
      }
    }
  }
  if (notes.length) {
    out.push('', 'TITLE NOTES (Sefaria resolved a different spelling):');
    for (const x of notes) out.push(`   ${x.id}: ${x.titleNote}`);
  }
  out.push('', `Wrote ${OUT_JSON.replace(`${ROOT}/`, '')}${MD_OUT ? ` and ${MD_OUT}` : ''}`);
  console.log(out.join('\n'));
  if (MD_OUT) writeFileSync(resolve(ROOT, MD_OUT), md.join('\n'));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
