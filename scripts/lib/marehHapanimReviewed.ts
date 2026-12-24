// Mareh HaPanim on Yerushalmi Berakhot (R' Moshe Margolies), read comment by comment against both Talmuds (D-085).
// Input: raw/mareh-hapanim/berakhot-pairs.json. It covers all 389 comments, with no word filter, and holds:
//   - pairs:               a Bavli-Yerushalmi parallel that no other source has. It is credited to him.
//   - reanchored:          an existing link to a whole amud; it now names the lines that he quotes.
//   - corroborated:        an existing Bavli-Yerushalmi pair that he sets side by side. He is added to `alsoAttestedBy`. He is
//                          an independent witness, so this holds for the pairs that Sefaria links too.
//   - corroboratedTosefta: an existing link from the Yerushalmi to a halakhah that he quotes. New Tosefta targets are not
//                          added (D-052).
//   - rejected:            comments that give no parallel, with a code (see MHP_REJECT_CODES).
//   - deferred:            a page or a translation is not cached yet.
// `comments` names his comments (chapter:halakhah:segment:comment); the first is the one that is linked. References only,
// no prose (D-081).

import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import type { TractateId } from '../../src/app/tractates';
import type { ParallelEntry } from '../../src/core/types';
import type { LiveTractateBundle } from '../build-live-tractate-parallels';
import type { BuildContext, BuildNotes } from '../strategies/strategy.interface';
import { type CommentaryLists, type CommentarySource, applyCommentaryPairs, attachCommentaryWitness, buildCommentaryCross, commentaryCredit } from './commentaryPairs';
import type { CrossEntries } from './guggenheimerCross';

export const MHP_REVIEWED_FILE = join('mareh-hapanim', 'berakhot-pairs.json');

const SOURCE: CommentarySource = {
  file: MHP_REVIEWED_FILE,
  provenance: 'mareh-hapanim',
  title: 'Mareh HaPanim on Jerusalem Talmud Berakhot',
  counter: 'marehHapanim',
};

/**
 * yerushalmi-only: he explains the Yerushalmi, its text or a ruling, and names no Bavli passage.
 * commentary-only: the Bavli or its commentators are cited for a ruling, a reading or background.
 * not-a-parallel:  a Bavli passage is named, but it answers another question.
 * new-tosefta:     only a Tosefta that the site does not link here (D-052).
 * appendix-only:   the comment only refers to his appendix (Kuntres Acharon), which is not on Sefaria.
 * no-text:         the closing line of a chapter.
 */
export const MHP_REJECT_CODES = ['yerushalmi-only', 'commentary-only', 'not-a-parallel', 'new-tosefta', 'appendix-only', 'no-text'] as const;
/** Codes that say everything; the others also need a reason. */
export const MHP_PLAIN_CODES: ReadonlySet<string> = new Set(['yerushalmi-only', 'appendix-only', 'no-text']);

export interface MhpReviewed extends CommentaryLists {
  rejected: { comment: string; code: (typeof MHP_REJECT_CODES)[number]; reason?: string }[];
  deferred: { comment: string; yerushalmi: string; cited: string; needs: string[]; reason: string }[];
}

export class MhpReviewedError extends Error {}

const EMPTY: MhpReviewed = { pairs: [], reanchored: [], corroborated: [], corroboratedTosefta: [], rejected: [], deferred: [] };

export function readMhpReviewed(rawDir: string): MhpReviewed {
  const path = join(rawDir, MHP_REVIEWED_FILE);
  if (!existsSync(path)) return EMPTY;
  const doc = JSON.parse(readFileSync(path, 'utf8')) as MhpReviewed & { status: string };
  if (doc.status !== 'approved') throw new MhpReviewedError(`${MHP_REVIEWED_FILE}: status is "${doc.status}", expected "approved"`);
  for (const r of doc.rejected) {
    if (!MHP_REJECT_CODES.includes(r.code) || (!MHP_PLAIN_CODES.has(r.code) && !r.reason?.trim())) {
      throw new MhpReviewedError(`${MHP_REVIEWED_FILE}: comment ${r.comment} needs a code and a reason`);
    }
  }
  return doc;
}

export const mhpCredit = (row: { comments: string[] }) => commentaryCredit(SOURCE, row);

/** His pairs inside Berakhot, and the links whose lines he fixes. Runs after Tosefta Kifshutah. */
export function applyMhpReviewedPairs(entries: ParallelEntry[], ctx: BuildContext, rawDir: string, notes: BuildNotes): ParallelEntry[] {
  return applyCommentaryPairs(entries, ctx, readMhpReviewed(rawDir), SOURCE, notes);
}

/** His pairs from Yerushalmi Berakhot to another Bavli tractate. */
export function buildMhpCrossEntries(opts: { rawDir: string; ctx: BuildContext; bundles: Map<TractateId, LiveTractateBundle>; notes: BuildNotes }): CrossEntries {
  return buildCommentaryCross(opts, readMhpReviewed(opts.rawDir), SOURCE);
}

/** Adds him as a witness of the pairs in `corroborated` and `corroboratedTosefta`, on every entry of each pair. */
export function attachMhpAttestations(allEntries: ParallelEntry[], rawDir: string, notes: BuildNotes): void {
  attachCommentaryWitness(allEntries, readMhpReviewed(rawDir), SOURCE, notes);
}
