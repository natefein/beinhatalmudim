// The commentary audit gate (D-061, automated in D-078, widened in D-081). `npm run audit:quality` fails on any violation.
//
// It covers every entry that rests on a commentary (see isGated): Yefeh Einayim, Tosefta Kifshutah, Mareh HaPanim and
// Guggenheimer entries, and the Berakhot pairs whose lines were set by hand from a commentary.
//
// raw/yefeh-einayim/audit-gate.json holds three lists:
//   - pinned:               entries that were already flagged when the gate was set. Nothing is added.
//   - verifiedCounterparts: pairs allowed in although they share few words. All three conditions must hold:
//       1. a source links them, named in `citation`: a commentary, or Sefaria's index where no commentary names the pair, or
//          the comparison of the texts for a pair that the user approved by name (D-099, D-101); both passages address the
//          same question, named in `question`, and both are read locally and quoted;
//       2. the only flag is low overlap. A pair that is misaligned as well needs a verified alignment too, and only when the
//          neighbour that matches better is itself linked to the same Bavli line (D-089);
//       3. the pair was approved by name in the decision given in `decision`.
//   - verifiedAlignments:   pairs whose neighbouring line matches better only because the passage quotes it (a baraita that
//                           opens with the mishnah, linked to the discussion below it). The neighbour is named, so the
//                           exception ends if any other line starts to match better.
// Every gated entry must be measured: one whose text the audit does not have fails too (D-110).
// Any other flagged entry fails, and so does a pin or an exception that is no longer needed. `question` records why the
// pair was let in; it stays in raw/ and is never published.

import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import type { ParallelEntry, Provenance } from '../../src/core/types';

export const AUDIT_GATE_FILE = join('yefeh-einayim', 'audit-gate.json');

export interface VerifiedCounterpart {
  /** Entry id of the Bavli side; the exception covers both directions. */
  id: string;
  decision: string;
  /** The commentary that links the two passages. */
  citation: string;
  question: string;
  sourceQuote: string;
  targetQuote: string;
}

export interface VerifiedAlignment {
  id: string;
  decision: string;
  /** The one line that may match better, by its ref. */
  neighbour: string;
  reason: string;
}

export interface AuditGate {
  pinned: { lowOverlap: string[]; misaligned: string[] };
  verifiedCounterparts: VerifiedCounterpart[];
  verifiedAlignments?: VerifiedAlignment[];
}

export interface FlaggedEntry {
  entry: ParallelEntry;
  sourceText: string;
  targetText: string;
  /** On a misaligned entry: the neighbouring line that matches better. */
  betterRef?: string;
  /** On a misaligned entry: that line is itself linked to the Bavli line (or to all of the lines) of this entry (D-089). */
  betterIsLinked?: boolean;
}

export function readAuditGate(rawDir: string): AuditGate {
  const path = join(rawDir, AUDIT_GATE_FILE);
  if (!existsSync(path)) return { pinned: { lowOverlap: [], misaligned: [] }, verifiedCounterparts: [] };
  return JSON.parse(readFileSync(path, 'utf8')) as AuditGate;
}

const GATED: ReadonlySet<Provenance> = new Set(['yefeh-einayim', 'tosefta-kifshutah', 'mareh-hapanim', 'guggenheimer', 'text-comparison']);

/** True for an entry that the gate covers. `reviewed` holds "bavli ref|yerushalmi ref" keys (reviewedPairKeys). */
export function isGated(entry: ParallelEntry, reviewed: ReadonlySet<string>): boolean {
  if (entry.provenance && GATED.has(entry.provenance)) return true;
  const [bavli, yerushalmi] = entry.sourceRef.corpus === 'bavli' ? [entry.sourceRef, entry.targetRef] : [entry.targetRef, entry.sourceRef];
  return reviewed.has(`${bavli.canonicalRef}|${yerushalmi.canonicalRef}`);
}

/** Hebrew letters and single spaces only, so vowels and punctuation never decide whether a quote is there. */
const letters = (s: string) =>
  s
    .replace(/<[^>]+>/g, ' ')
    .replace(/[\u0591-\u05C7]/g, '')
    .replace(/[^\u05D0-\u05EA]+/g, ' ')
    .trim();

/** `unmeasured`: ids of gated entries that the audit skipped, because the text of one side is not in its cache (D-110). */
export function auditGateViolations(gate: AuditGate, low: FlaggedEntry[], misaligned: FlaggedEntry[], unmeasured: string[] = []): string[] {
  const out: string[] = unmeasured.map((id) => `reviewed pair is not measured, because one side has no text in the audit's cache: ${id}`);
  const lowIds = new Set(low.map((f) => f.entry.id));
  const misalignedIds = new Set(misaligned.map((f) => f.entry.id));
  const pinnedLow = new Set(gate.pinned.lowOverlap);
  const pinnedMisaligned = new Set(gate.pinned.misaligned);
  const exceptions = new Map(gate.verifiedCounterparts.map((v) => [v.id, v]));
  const exceptionFor = (e: ParallelEntry) => exceptions.get(e.id) ?? (e.reverseId ? exceptions.get(e.reverseId) : undefined);

  for (const { entry } of low) {
    if (!pinnedLow.has(entry.id) && !exceptionFor(entry)) out.push(`new low-overlap entry: ${entry.id}`);
  }
  const alignments = new Map((gate.verifiedAlignments ?? []).map((v) => [v.id, v]));
  for (const { entry, betterRef, betterIsLinked } of misaligned) {
    const verified = alignments.get(entry.id);
    if (verified && verified.neighbour === betterRef && /^D-\d{3}$/.test(verified.decision) && verified.reason.trim()) {
      // D-089: a pair with few shared words may be misaligned as well only when the better neighbour has its own link to the line.
      if (exceptionFor(entry) && !betterIsLinked) out.push(`verified counterpart is misaligned, and the better neighbour is not linked to the same Bavli line: ${entry.id}`);
      continue;
    }
    if (!pinnedMisaligned.has(entry.id)) out.push(`new misaligned entry: ${entry.id}`);
  }
  for (const id of pinnedLow) if (!lowIds.has(id)) out.push(`pinned low-overlap entry is no longer flagged; remove it: ${id}`);
  for (const id of pinnedMisaligned) if (!misalignedIds.has(id)) out.push(`pinned misaligned entry is no longer flagged; remove it: ${id}`);

  for (const id of alignments.keys()) if (!misalignedIds.has(id)) out.push(`verified alignment is not flagged; remove it: ${id}`);

  for (const v of gate.verifiedCounterparts) {
    const flagged = low.find((f) => f.entry.id === v.id);
    if (!flagged) {
      out.push(`verified counterpart is not flagged; remove it: ${v.id}`);
      continue;
    }
    if (!/^D-\d{3}$/.test(v.decision) || !v.citation.trim() || !v.question.trim()) out.push(`verified counterpart needs its decision, citation and question: ${v.id}`);
    for (const [quote, text, side] of [
      [v.sourceQuote, flagged.sourceText, 'source'],
      [v.targetQuote, flagged.targetText, 'target'],
    ] as const) {
      if (!letters(quote) || !letters(text).includes(letters(quote))) out.push(`verified counterpart: the ${side} quote is not in the text: ${v.id}`);
    }
  }
  return out;
}
