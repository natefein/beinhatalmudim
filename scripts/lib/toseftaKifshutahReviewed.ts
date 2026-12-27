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
//
// raw/tosefta-kifshutah/<tractate>-pairs.json is the same for a live tractate (D-091: Shabbat, 530 comments; D-092:
// Pesachim, 296). Its pairs go to the live files; a pair with Bavli Berakhot lies partly in the curated files, so his marks run over both.

import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import { TRACTATE_META, type TractateId, isCuratedTractate } from '../../src/app/tractates';
import type { ParallelEntry } from '../../src/core/types';
import type { LiveTractateBundle } from '../build-live-tractate-parallels';
import type { BuildContext, BuildNotes } from '../strategies/strategy.interface';
import { type CommentaryLists, type CommentaryPair, type CommentarySource, applyCommentaryPairs, attachCommentaryWitness, buildCommentaryCross, commentaryCredit, inBerakhot } from './commentaryPairs';
import type { CrossEntries } from './guggenheimerCross';
import { type JtBerakhotEntries, applyPairListsByBook, buildBerakhotRows } from './jtCrossPairs';
import { reviewedPairKeys } from './reviewedPairs';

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
 * outside-berakhot: the Yerushalmi passage is in another tractate (on Berakhot).
 * outside-tractate: the same, on a live tractate.
 * not-a-parallel:   both passages are named, but they answer different questions or only quote the same Mishnah.
 * already-credited: the pair already names him.
 */
export const TK_REJECT_CODES = ['one-side', 'text-only', 'outside-berakhot', 'outside-tractate', 'not-a-parallel', 'already-credited'] as const;

export type TkPair = CommentaryPair;
export interface TkReviewed extends CommentaryLists {
  rejected: { comment: string; code: (typeof TK_REJECT_CODES)[number]; reason: string }[];
  deferred: { comment: string; yerushalmi: string; cited: string; needs: string[]; reason: string }[];
}

export class TkReviewedError extends Error {}

const EMPTY: TkReviewed = { pairs: [], reanchored: [], corroborated: [], corroboratedTosefta: [], rejected: [], deferred: [] };

function readFile<D extends TkReviewed>(rawDir: string, file: string): D {
  const doc = JSON.parse(readFileSync(join(rawDir, file), 'utf8')) as D & { status: string };
  if (doc.status !== 'approved') throw new TkReviewedError(`${file}: status is "${doc.status}", expected "approved"`);
  for (const r of doc.rejected) {
    if (!TK_REJECT_CODES.includes(r.code) || !r.reason?.trim()) throw new TkReviewedError(`${file}: comment ${r.comment} needs a code and a reason`);
  }
  return doc;
}

export function readTkReviewed(rawDir: string): TkReviewed {
  return existsSync(join(rawDir, TK_REVIEWED_FILE)) ? readFile(rawDir, TK_REVIEWED_FILE) : EMPTY;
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

export interface LiveTkReviewed extends TkReviewed {
  tractate: TractateId;
}

const LIVE_FILE = /^(?!berakhot-)([a-z]+(?:-[a-z]+)*)-pairs\.json$/;

/** The files of the live tractates, each with the source that its marks name. */
export function readLiveTkReviewed(rawDir: string): { source: CommentarySource; lists: LiveTkReviewed }[] {
  const dir = join(rawDir, 'tosefta-kifshutah');
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => LIVE_FILE.test(f))
    .sort()
    .map((name) => {
      const file = join('tosefta-kifshutah', name);
      const lists = readFile<LiveTkReviewed>(rawDir, file);
      if (lists.tractate !== name.match(LIVE_FILE)![1] || isCuratedTractate(lists.tractate)) {
        throw new TkReviewedError(`${file}: tractate "${lists.tractate}" does not match the file name or is curated`);
      }
      return { source: { ...SOURCE, file, title: `Tosefta Kifshutah on ${TRACTATE_META[lists.tractate].bavliBook}`, counter: 'liveToseftaKifshutah' }, lists };
    });
}

/** Refs of the live links whose lines he fixes, for the strict limits of the audit gate. His own pairs are gated by their source. */
export function liveTkPairKeys(rawDir: string): Set<string> {
  return new Set(readLiveTkReviewed(rawDir).flatMap(({ lists }) => [...reviewedPairKeys({ added: [], reanchored: lists.reanchored })]));
}

/** His pairs from a live Yerushalmi to its own Bavli and to the other live tractates. Runs after the pairs of Mareh HaPanim. */
export function applyLiveTkPairs(liveEntries: ParallelEntry[], bundles: Map<TractateId, LiveTractateBundle>, rawDir: string, notes: BuildNotes): ParallelEntry[] {
  return readLiveTkReviewed(rawDir).reduce(
    (entries, { source, lists }) =>
      applyPairListsByBook(entries, bundles, lists.tractate, { reanchored: lists.reanchored, dropped: [], added: lists.pairs.filter((p) => !inBerakhot(p)) }, notes, {
        file: source.file,
        provenance: source.provenance,
        credit: (row) => commentaryCredit(source, row),
        count: source.counter,
      }),
    liveEntries,
  );
}

/** His pairs from a live Yerushalmi to Bavli Berakhot, with a static snippet on the way back (D-092). */
export function buildLiveTkBerakhotPairs(opts: { rawDir: string; ctx: BuildContext; bundles: Map<TractateId, LiveTractateBundle>; notes: BuildNotes }): JtBerakhotEntries[] {
  return readLiveTkReviewed(opts.rawDir).map(({ source, lists }) => {
    const rows = lists.pairs.filter(inBerakhot).map((p) => {
      const credit = commentaryCredit(source, p);
      return { ...p, options: { linkTypes: [], note: null, provenance: source.provenance, provenanceRef: credit.ref, provenanceUrl: credit.url } };
    });
    return buildBerakhotRows(opts, lists.tractate, rows, { file: source.file, count: `${source.counter}.berakhot` });
  });
}

/** Adds him as a witness on both sides of the live pairs that he sets side by side; runs after the final merge. */
export function attachLiveTkAttestations(allEntries: ParallelEntry[], rawDir: string, notes: BuildNotes): void {
  for (const { source, lists } of readLiveTkReviewed(rawDir)) attachCommentaryWitness(allEntries, lists, source, notes);
}
