// Tosefta Kifshutah on Berakhot, read comment by comment against both Talmuds (D-084).
// Input: raw/tosefta-kifshutah/berakhot-pairs.json. It covers every comment that names both Talmuds (245), with no word
// filter, and holds:
//   - pairs:               a Bavli-Yerushalmi parallel that no other source has. It is credited to him.
//   - reanchored:          an existing link whose Bavli lines were wrong or too wide; it now names the exact lines.
//   - corroborated:        an existing Bavli-Yerushalmi pair that he sets side by side. He is added to `alsoAttestedBy`.
//   - corroboratedTosefta: an existing link from either Talmud to the halakhah he is explaining. Same mark. New Tosefta
//                          targets are not added (D-052).
//   - rejected:            comments that give no parallel, with a code and a reason (see TK_REJECT_CODES).
//   - deferred:            a page or a translation is not cached yet.
// `comments` names his comments (chapter:halakhah:comment); the first is the one that is linked. References only, no
// prose (D-081).

import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import type { TractateId } from '../../src/app/tractates';
import type { ParallelEntry } from '../../src/core/types';
import type { LiveTractateBundle } from '../build-live-tractate-parallels';
import type { BuildContext, BuildNotes } from '../strategies/strategy.interface';
import { type CommentaryLists, type CommentaryPair, type CommentarySource, applyCommentaryPairs, attachCommentaryWitness, buildCommentaryCross, commentaryCredit } from './commentaryPairs';
import type { CrossEntries } from './guggenheimerCross';

export const TK_REVIEWED_FILE = join('tosefta-kifshutah', 'berakhot-pairs.json');

const SOURCE: CommentarySource = {
  file: TK_REVIEWED_FILE,
  provenance: 'tosefta-kifshutah',
  title: 'Tosefta Kifshutah on Berakhot',
  counter: 'toseftaKifshutah',
};

/**
 * one-side:         he says that the passage is in one Talmud only, or a Talmud is named only in passing.
 * text-only:        a variant reading or an explanation of the Tosefta; the two Talmuds are not set side by side.
 * outside-berakhot: the Yerushalmi passage is in another tractate.
 * not-a-parallel:   both passages are named, but they answer different questions or only quote the same Mishnah.
 * already-credited: the pair already names him.
 */
export const TK_REJECT_CODES = ['one-side', 'text-only', 'outside-berakhot', 'not-a-parallel', 'already-credited'] as const;

export type TkPair = CommentaryPair;
export interface TkReviewed extends CommentaryLists {
  rejected: { comment: string; code: (typeof TK_REJECT_CODES)[number]; reason: string }[];
  deferred: { comment: string; yerushalmi: string; cited: string; needs: string[]; reason: string }[];
}

export class TkReviewedError extends Error {}

const EMPTY: TkReviewed = { pairs: [], reanchored: [], corroborated: [], corroboratedTosefta: [], rejected: [], deferred: [] };

export function readTkReviewed(rawDir: string): TkReviewed {
  const path = join(rawDir, TK_REVIEWED_FILE);
  if (!existsSync(path)) return EMPTY;
  const doc = JSON.parse(readFileSync(path, 'utf8')) as TkReviewed & { status: string };
  if (doc.status !== 'approved') throw new TkReviewedError(`${TK_REVIEWED_FILE}: status is "${doc.status}", expected "approved"`);
  for (const r of doc.rejected) {
    if (!TK_REJECT_CODES.includes(r.code) || !r.reason?.trim()) throw new TkReviewedError(`${TK_REVIEWED_FILE}: comment ${r.comment} needs a code and a reason`);
  }
  return doc;
}

export const tkCredit = (row: { comments: string[] }) => commentaryCredit(SOURCE, row);

/** His pairs inside Berakhot, and the links whose lines he fixes. Runs after Guggenheimer's reviewed pairs. */
export function applyTkReviewedPairs(entries: ParallelEntry[], ctx: BuildContext, rawDir: string, notes: BuildNotes): ParallelEntry[] {
  return applyCommentaryPairs(entries, ctx, readTkReviewed(rawDir), SOURCE, notes);
}

/** His pairs from Yerushalmi Berakhot to another Bavli tractate. */
export function buildTkCrossEntries(opts: { rawDir: string; ctx: BuildContext; bundles: Map<TractateId, LiveTractateBundle>; notes: BuildNotes }): CrossEntries {
  return buildCommentaryCross(opts, readTkReviewed(opts.rawDir), SOURCE);
}

/** Adds him as a witness of the pairs in `corroborated` and `corroboratedTosefta`, on every entry of each pair. */
export function attachTkAttestations(allEntries: ParallelEntry[], rawDir: string, notes: BuildNotes): void {
  attachCommentaryWitness(allEntries, readTkReviewed(rawDir), SOURCE, notes);
}
