// The Yefeh Einayim audit gate (D-061, automated in D-078). `npm run audit:quality` fails on any violation.
//
// raw/yefeh-einayim/audit-gate.json holds two lists:
//   - pinned:               the Yefeh Einayim entries that were already flagged when the gate was set. Nothing is added.
//   - verifiedCounterparts: pairs allowed in although they share few words. All four conditions must hold:
//       1. both passages address the same question, named in `question`, and both are read locally and quoted;
//       2. the only flag is low overlap, never misalignment;
//       3. the pair carries a published contrast note;
//       4. the pair was approved by name in the decision given in `decision`.
// Any other flagged Yefeh Einayim entry fails, and so does a pin or an exception that is no longer needed.

import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import type { ParallelEntry } from '../../src/core/types';

export const AUDIT_GATE_FILE = join('yefeh-einayim', 'audit-gate.json');

export interface VerifiedCounterpart {
  /** Entry id of the Bavli side; the exception covers both directions. */
  id: string;
  decision: string;
  question: string;
  sourceQuote: string;
  targetQuote: string;
}

export interface AuditGate {
  pinned: { lowOverlap: string[]; misaligned: string[] };
  verifiedCounterparts: VerifiedCounterpart[];
}

export interface FlaggedEntry {
  entry: ParallelEntry;
  sourceText: string;
  targetText: string;
}

export function readAuditGate(rawDir: string): AuditGate {
  const path = join(rawDir, AUDIT_GATE_FILE);
  if (!existsSync(path)) return { pinned: { lowOverlap: [], misaligned: [] }, verifiedCounterparts: [] };
  return JSON.parse(readFileSync(path, 'utf8')) as AuditGate;
}

/** Hebrew letters and single spaces only, so vowels and punctuation never decide whether a quote is there. */
const letters = (s: string) =>
  s
    .replace(/<[^>]+>/g, ' ')
    .replace(/[\u0591-\u05C7]/g, '')
    .replace(/[^\u05D0-\u05EA]+/g, ' ')
    .trim();

export function auditGateViolations(gate: AuditGate, low: FlaggedEntry[], misaligned: FlaggedEntry[]): string[] {
  const out: string[] = [];
  const lowIds = new Set(low.map((f) => f.entry.id));
  const misalignedIds = new Set(misaligned.map((f) => f.entry.id));
  const pinnedLow = new Set(gate.pinned.lowOverlap);
  const pinnedMisaligned = new Set(gate.pinned.misaligned);
  const exceptions = new Map(gate.verifiedCounterparts.map((v) => [v.id, v]));
  const exceptionFor = (e: ParallelEntry) => exceptions.get(e.id) ?? (e.reverseId ? exceptions.get(e.reverseId) : undefined);

  for (const { entry } of low) {
    if (!pinnedLow.has(entry.id) && !exceptionFor(entry)) out.push(`new low-overlap entry: ${entry.id}`);
  }
  for (const { entry } of misaligned) {
    if (!pinnedMisaligned.has(entry.id)) out.push(`new misaligned entry: ${entry.id}`);
  }
  for (const id of pinnedLow) if (!lowIds.has(id)) out.push(`pinned low-overlap entry is no longer flagged; remove it: ${id}`);
  for (const id of pinnedMisaligned) if (!misalignedIds.has(id)) out.push(`pinned misaligned entry is no longer flagged; remove it: ${id}`);

  for (const v of gate.verifiedCounterparts) {
    const flagged = low.find((f) => f.entry.id === v.id);
    if (!flagged) {
      out.push(`verified counterpart is not flagged; remove it: ${v.id}`);
      continue;
    }
    if (!flagged.entry.contrast) out.push(`verified counterpart has no contrast note: ${v.id}`);
    if (!/^D-\d{3}$/.test(v.decision) || !v.question.trim()) out.push(`verified counterpart needs its decision and question: ${v.id}`);
    for (const [quote, text, side] of [
      [v.sourceQuote, flagged.sourceText, 'source'],
      [v.targetQuote, flagged.targetText, 'target'],
    ] as const) {
      if (!letters(quote) || !letters(text).includes(letters(quote))) out.push(`verified counterpart: the ${side} quote is not in the text: ${v.id}`);
    }
  }
  return out;
}
