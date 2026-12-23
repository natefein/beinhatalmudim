// Reader-visible contrast notes (D-078): how the two passages of a published pair differ.
//
// Input: raw/yefeh-einayim/contrast-notes.json. Each note names one parallel by its exact entry id and is written once,
// in neutral wording that names each source. attachContrastNotes() puts the same object on every entry of the pair
// (both directions, and the per-section pieces of a pair that crosses sections), so it reads the same from either side.
// The build fails on a note that names no built parallel, lacks a language, has Latin letters in Hebrew or is too long.

import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import type { ContrastKind, ContrastNote, ParallelEntry } from '../../src/core/types';
import type { BuildNotes } from '../strategies/strategy.interface';

export const CONTRAST_NOTES_FILE = join('yefeh-einayim', 'contrast-notes.json');
export const CONTRAST_KINDS: readonly ContrastKind[] = ['ruling', 'names', 'reason', 'details'];
export const CONTRAST_MAX_WORDS = 40;

export interface ApprovedContrastNote extends ContrastNote {
  /** Entry id of one direction of the pair (the Bavli side). */
  id: string;
  source: string;
  target: string;
}

export class ContrastNoteError extends Error {}

export const wordCount = (s: string): number => s.trim().split(/\s+/).filter(Boolean).length;

/** Problems with one note's own text; empty when it is fit to publish. */
export function contrastNoteProblems(n: ContrastNote): string[] {
  const out: string[] = [];
  if (!CONTRAST_KINDS.includes(n.kind)) out.push(`unknown kind "${n.kind}"`);
  for (const lang of ['en', 'he'] as const) {
    const text = n[lang];
    if (!text?.trim()) out.push(`${lang} text is missing`);
    else if (wordCount(text) > CONTRAST_MAX_WORDS) out.push(`${lang} text has ${wordCount(text)} words (max ${CONTRAST_MAX_WORDS})`);
  }
  if (/[A-Za-z]/.test(n.he ?? '')) out.push('Hebrew text has Latin letters');
  if (!/[\u05D0-\u05EA]/.test(n.he ?? '')) out.push('Hebrew text has no Hebrew letters');
  // The same text is read from both sides, so it may not point at "this" side.
  if (/\b(?:here|there)\b/i.test(n.en ?? '')) out.push('English text says "here" or "there"');
  return out;
}

export function readContrastNotes(rawDir: string): ApprovedContrastNote[] {
  const path = join(rawDir, CONTRAST_NOTES_FILE);
  if (!existsSync(path)) return [];
  const doc = JSON.parse(readFileSync(path, 'utf8')) as { status: string; notes: ApprovedContrastNote[] };
  if (doc.status !== 'approved') throw new ContrastNoteError(`${CONTRAST_NOTES_FILE}: status is "${doc.status}", expected "approved"`);
  const seen = new Set<string>();
  for (const n of doc.notes) {
    const problems = contrastNoteProblems(n);
    if (seen.has(n.id)) problems.push('listed twice');
    seen.add(n.id);
    if (problems.length > 0) throw new ContrastNoteError(`${CONTRAST_NOTES_FILE}: ${n.id}: ${problems.join('; ')}`);
  }
  return doc.notes;
}

/** Runs after merging and validation, when every entry id is final. */
export function attachContrastNotes(allEntries: ParallelEntry[], rawDir: string, notes: BuildNotes): void {
  const approved = readContrastNotes(rawDir);
  if (approved.length === 0) return;
  const byId = new Map(allEntries.map((e) => [e.id, e]));
  const pointingAt = new Map<string, ParallelEntry[]>();
  for (const e of allEntries) {
    if (e.reverseId) pointingAt.set(e.reverseId, [...(pointingAt.get(e.reverseId) ?? []), e]);
  }
  for (const n of approved) {
    const start = byId.get(n.id);
    if (!start) throw new ContrastNoteError(`${CONTRAST_NOTES_FILE}: ${n.id} is not a built parallel`);
    if (start.sourceRef.canonicalRef !== n.source || start.targetRef.canonicalRef !== n.target) {
      throw new ContrastNoteError(`${CONTRAST_NOTES_FILE}: ${n.id} is ${start.sourceRef.canonicalRef} -> ${start.targetRef.canonicalRef}, not ${n.source} -> ${n.target}`);
    }
    const contrast: ContrastNote = { kind: n.kind, en: n.en, he: n.he };
    const pair = new Set<ParallelEntry>([start]);
    for (const e of pair) {
      const reverse = e.reverseId ? byId.get(e.reverseId) : undefined;
      if (reverse) pair.add(reverse);
      for (const other of pointingAt.get(e.id) ?? []) pair.add(other);
    }
    for (const e of pair) {
      if (e.contrast) throw new ContrastNoteError(`${CONTRAST_NOTES_FILE}: ${e.id} would carry two contrast notes`);
      e.contrast = { ...contrast };
      notes.count('contrastNotes.entries');
    }
    notes.count('contrastNotes.pairs');
  }
}
