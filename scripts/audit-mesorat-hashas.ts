// Read-only audit: how many of Berakhot's Bavli-to-Bavli links (Sefaria "mesorat hashas") look like real
// parallel sugyot, and how many are recurring idioms or passing phrases?
//
//   npx tsx scripts/audit-mesorat-hashas.ts [--json out.json]
//
// Reads raw/links/bavli/*.json (all 125 amudim) and public/data/bavli/*.json. Zero network calls; writes nothing
// unless --json is given.
//
// 1. Inventory: Bavli-to-Bavli links by Sefaria type, within-Berakhot vs cross-tractate, per-amud average.
// 2. Clusters: links from nearby lines of one Berakhot amud (gap ≤ 2) to nearby lines of one target amud
//    (gap ≤ 3) merge into one candidate. Signals:
//      multi-line  — the cluster covers ≥ 2 lines on either side (or a link is already a range); refs spanning
//                    more than two amudim ("Berakhot 2a:1-13a:15", "Berakhot 4a-10a") or a whole daf ("Berakhot 11")
//                    are cross-references, not ranges
//      low fan-out — no source line links to ≥ 5 different Bavli tractates (stock phrases fan out widely)
//    Likely parallel sugya = multi-line AND low fan-out. Within Berakhot, single-line links whose two lines share
//    ≥ 15% phrase overlap and ≥ 12 content words (diffHebrewLines) also count, as "verbal" parallels.
// 3. Report: totals and 10 + 10 samples from Berakhot 2a–10b.

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { diffHebrewLines, normalizeHebrewWord, tokenizeWords } from '../src/core/hebrewDiff';
import type { Section } from '../src/core/types';
import { type Cluster, FANOUT_LIMIT, type Link, type MesoratRawLink, amudKey, clusterBavliLinks } from './lib/mesoratClusters';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const JSON_OUT = args.includes('--json') ? args[args.indexOf('--json') + 1] : null;
const readJson = <T>(p: string): T => JSON.parse(readFileSync(join(ROOT, p), 'utf8')) as T;

export { BAVLI, FANOUT_LIMIT, amudKey, parseRef } from './lib/mesoratClusters';
export type { Cluster, Link, Loc } from './lib/mesoratClusters';
const VERBAL_PHRASE = 0.15;
const VERBAL_WORDS = 12;

// ---------------------------------------------------------------- load
const manifest = readJson<{ sections: { bavli: { sectionId: string }[] } }>('public/data/manifest.json');
export const AMUDIM = manifest.sections.bavli.map((s) => s.sectionId);
export const sections = new Map<string, Section>(AMUDIM.map((a) => [a, readJson<Section>(`public/data/bavli/${a}.json`)]));
export const plain = (html: string) => html.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '');
export const lineText = (amud: string, line: number) => plain(sections.get(amud)?.segments.find((s) => s.index === line)?.he ?? '');

const allRecords: (MesoratRawLink & { file: string })[] = [];
for (const a of AMUDIM) for (const l of readJson<MesoratRawLink[]>(`raw/links/bavli/${a}.json`)) allRecords.push({ ...l, file: a });
const result = clusterBavliLinks(allRecords);
export const { links, clusters, fanOf } = result;
const { fanout, rawRecords, unparsedBavli, talmudOther } = result;

// ---------------------------------------------------------------- verbal overlap (within Berakhot)
const STOP = new Set(
  ['אמר', 'רבי', 'רב', 'בן', 'בר', 'את', 'על', 'אל', 'לא', 'כי', 'הוא', 'זה', 'כל', 'מה', 'מי', 'של', 'אם', 'או', 'גם'].map(normalizeHebrewWord),
);
const contentWords = (t: string) => new Set(tokenizeWords(t).map((w) => w.norm).filter((w) => w.length >= 2 && !STOP.has(w)));
export const linesOf = (amud: string, [a, b]: [number, number]) => {
  const out: string[] = [];
  for (let n = a; n <= b; n++) out.push(lineText(amud, n));
  return out;
};
for (const c of clusters) {
  if (c.within) {
    const A = linesOf(c.srcAmud, c.srcLines);
    const B = linesOf(c.tgtAmud, c.tgtLines);
    const d = diffHebrewLines(A, B);
    const wa = contentWords(A.join(' '));
    const shared = [...contentWords(B.join(' '))].filter((w) => wa.has(w)).length;
    c.verbal = { phrase: Math.round(d.overlap * 1000) / 1000, sharedWords: shared };
  }
  if (c.multiLine && c.lowFanout) c.verdict = 'parallel';
  else if (!c.multiLine && c.verbal && c.verbal.phrase >= VERBAL_PHRASE && c.verbal.sharedWords >= VERBAL_WORDS) c.verdict = 'verbal';
}

// ---------------------------------------------------------------- report
function main() {
const out: string[] = [];
const p = (s = '') => out.push(s);
const n = (xs: unknown[]) => xs.length;
const pct = (a: number, b: number) => (b ? `${Math.round((100 * a) / b)}%` : '–');
const within = links.filter((l) => l.within);
const cross = links.filter((l) => !l.within);
const byType = (ls: Link[]) =>
  Object.entries(ls.reduce((m: Record<string, number>, l) => ((m[l.type] = (m[l.type] ?? 0) + 1), m), {}))
    .map(([k, v]) => `${k} ${v}`)
    .join(' · ');

p('MESORAT HASHAS AUDIT — Bavli-to-Bavli links from Berakhot (read-only)');
p();
p('1. INVENTORY');
p(`   Link records in raw/links/bavli (Bavli targets only): ${rawRecords} (within-Berakhot links are stored on both amudim)`);
p(`   Unique links: ${links.length}  ·  within Berakhot ${n(within)}  ·  cross-tractate Bavli ${n(cross)}`);
p(`   By Sefaria type: within — ${byType(within)};  cross — ${byType(cross)}`);
p(`   Per amud (125): ${(links.length / AMUDIM.length).toFixed(1)} unique links on average · ${(rawRecords / AMUDIM.length).toFixed(1)} records`);
const perAmud = AMUDIM.map((a) => links.filter((l) => l.src.amud === a || (l.within && l.tgt.amud === a)).length);
p(`   Amudim with none: ${perAmud.filter((x) => x === 0).length} · median ${[...perAmud].sort((a, b) => a - b)[62]} · max ${Math.max(...perAmud)} (${AMUDIM[perAmud.indexOf(Math.max(...perAmud))]})`);
const topCross = Object.entries(cross.reduce((m: Record<string, number>, l) => ((m[l.tgt.tractate] = (m[l.tgt.tractate] ?? 0) + 1), m), {}))
  .sort((a, b) => b[1] - a[1])
  .slice(0, 6);
p(`   Busiest cross-tractate targets: ${topCross.map(([t, v]) => `${t} ${v}`).join(' · ')}`);
if (unparsedBavli.length) p(`   ⚠ Bavli refs that could not be parsed (left out): ${unparsedBavli.join(', ')}`);
p(`   Excluded non-Bavli "Talmud" targets: ${[...talmudOther].map(([t, v]) => `${t} ${v}`).join(' · ')}`);
p();
p('2. CLUSTERS AND SIGNALS');
for (const [label, cs] of [
  ['within Berakhot', clusters.filter((c) => c.within)],
  ['cross-tractate', clusters.filter((c) => !c.within)],
] as const) {
  const ml = cs.filter((c) => c.multiLine);
  const lf = cs.filter((c) => c.lowFanout);
  p(`   ${label.padEnd(16)} ${String(cs.length).padStart(4)} clusters · multi-line ${n(ml)} · low fan-out ${n(lf)} · both ${n(cs.filter((c) => c.multiLine && c.lowFanout))}`);
}
p(`   Broad cross-references (a whole daf, or more than two amudim, e.g. a chapter): ${n(clusters.filter((c) => c.broad))} clusters, never counted as parallels`);
const highFanLines = [...fanout].filter(([, s]) => s.size >= FANOUT_LIMIT);
p(`   High fan-out lines (≥ ${FANOUT_LIMIT} tractates): ${highFanLines.length} lines, e.g. ${highFanLines
  .sort((a, b) => b[1].size - a[1].size)
  .slice(0, 5)
  .map(([k, s]) => `${k} (${s.size})`)
  .join(', ')}`);
const singleWithin = clusters.filter((c) => c.within && !c.multiLine);
const verbalHits = singleWithin.filter((c) => c.verdict === 'verbal');
p(
  `   Within-Berakhot single-line clusters: ${n(singleWithin)} · with ≥ ${VERBAL_PHRASE * 100}% phrase overlap and ≥ ${VERBAL_WORDS} shared content words: ${n(verbalHits)} (${pct(n(verbalHits), n(singleWithin))})`,
);
const phr = singleWithin.map((c) => c.verbal!.phrase).sort((a, b) => a - b);
p(
  `     with phrase overlap ≥ ${VERBAL_PHRASE * 100}% alone (no word minimum; many Bavli lines are under 20 words): ${phr.filter((x) => x >= VERBAL_PHRASE).length} of ${n(singleWithin)}`,
);
if (phr.length) p(`     phrase overlap of those links: median ${phr[Math.floor(phr.length / 2)]} · 75th pct ${phr[Math.floor(phr.length * 0.75)]}`);
p();
p('3. TOTALS');
p('                     raw links   clusters   likely parallel sugyot');
for (const [label, w] of [
  ['within Berakhot', true],
  ['cross-tractate', false],
] as const) {
  const cs = clusters.filter((c) => c.within === w);
  const par = cs.filter((c) => c.verdict !== 'noise');
  p(`   ${label.padEnd(16)} ${String(links.filter((l) => l.within === w).length).padStart(9)} ${String(cs.length).padStart(10)} ${String(par.length).padStart(8)} (${pct(par.length, cs.length)} of clusters; ${par.filter((c) => c.verdict === 'verbal').length} via verbal overlap)`);
}
const parAll = clusters.filter((c) => c.verdict !== 'noise');
p(`   ${'all'.padEnd(16)} ${String(links.length).padStart(9)} ${String(clusters.length).padStart(10)} ${String(parAll.length).padStart(8)} (${pct(parAll.length, clusters.length)})`);

// samples from 2a–10b, spread across the range
const early = (c: Cluster) => amudKey(c.srcAmud) <= amudKey('10b');
const spread = <T>(xs: T[], k: number) => (xs.length <= k ? xs : Array.from({ length: k }, (_, i) => xs[Math.floor((i * xs.length) / k)]!));
const sortC = (cs: Cluster[]) => cs.sort((a, b) => amudKey(a.srcAmud) - amudKey(b.srcAmud) || a.srcLines[0] - b.srcLines[0]);
const words = (t: string, k: number) => {
  const w = t.replace(/\s+/g, ' ').trim().split(' ');
  return w.slice(0, k).join(' ') + (w.length > k ? ' …' : '');
};
const span = (a: string, [x, y]: [number, number]) => `${a}:${x}${y !== x ? `-${y}` : ''}`;
const show = (c: Cluster) => {
  const why = [
    c.broad ? 'broad cross-reference' : c.multiLine ? (c.anyRange ? 'range' : 'multi-line') : 'single line',
    `fan-out ${c.maxFanout}`,
    c.verbal ? `phrase ${c.verbal.phrase.toFixed(2)} / ${c.verbal.sharedWords} words` : '',
    c.links.length > 1 ? `${c.links.length} links` : '',
  ]
    .filter(Boolean)
    .join(' · ');
  p(`   Berakhot ${span(c.srcAmud, c.srcLines)} → ${c.tgtTractate} ${span(c.tgtAmud, c.tgtLines)}   [${why}]`);
  p(`      ${words(linesOf(c.srcAmud, c.srcLines).join(' '), 18)}`);
  if (c.within) p(`      ⇄ ${words(linesOf(c.tgtAmud, c.tgtLines).join(' '), 18)}`);
};
p();
p('4. SAMPLE: likely parallel sugyot (Berakhot 2a–10b)');
spread(sortC(clusters.filter((c) => early(c) && c.verdict !== 'noise')), 10).forEach(show);
p();
p('5. SAMPLE: filtered out as idiom / noise (Berakhot 2a–10b)');
spread(sortC(clusters.filter((c) => early(c) && c.verdict === 'noise')), 10).forEach(show);

console.log(out.join('\n'));
if (JSON_OUT)
  writeFileSync(
    JSON_OUT,
    JSON.stringify({ generated: new Date().toISOString(), clusters: clusters.map(({ links: ls, ...c }) => ({ ...c, links: ls.map((l) => l.id) })) }, null, 2),
  );
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
