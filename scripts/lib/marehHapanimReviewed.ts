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
//
// raw/mareh-hapanim/<tractate>-pairs.json is the same for a live tractate (D-090: Shabbat, 328 comments; D-092:
// Pesachim, 145). Its pairs go to the live files, and a pair with Bavli Berakhot goes to both sides; one file holds the pairs to its own Bavli and to the other live tractates.

import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import { TRACTATE_META, type TractateId, isCuratedTractate } from '../../src/app/tractates';
import type { ParallelEntry } from '../../src/core/types';
import type { LiveTractateBundle } from '../build-live-tractate-parallels';
import type { BuildContext, BuildNotes } from '../strategies/strategy.interface';
import { type CommentaryLists, type CommentarySource, applyCommentaryPairs, attachCommentaryWitness, buildCommentaryCross, commentaryCredit, inBerakhot } from './commentaryPairs';
import type { CrossEntries } from './guggenheimerCross';
import { type JtBerakhotEntries, applyPairListsByBook, buildBerakhotRows } from './jtCrossPairs';
import { reviewedPairKeys } from './reviewedPairs';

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

function readFile<D extends MhpReviewed>(rawDir: string, file: string): D {
  const doc = JSON.parse(readFileSync(join(rawDir, file), 'utf8')) as D & { status: string };
  if (doc.status !== 'approved') throw new MhpReviewedError(`${file}: status is "${doc.status}", expected "approved"`);
  for (const r of doc.rejected) {
    if (!MHP_REJECT_CODES.includes(r.code) || (!MHP_PLAIN_CODES.has(r.code) && !r.reason?.trim())) {
      throw new MhpReviewedError(`${file}: comment ${r.comment} needs a code and a reason`);
    }
  }
  return doc;
}

export function readMhpReviewed(rawDir: string): MhpReviewed {
  return existsSync(join(rawDir, MHP_REVIEWED_FILE)) ? readFile(rawDir, MHP_REVIEWED_FILE) : EMPTY;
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

export interface LiveMhpReviewed extends MhpReviewed {
  tractate: TractateId;
}

const LIVE_FILE = /^(?!berakhot-)([a-z]+(?:-[a-z]+)*)-pairs\.json$/;

/** The files of the live tractates, each with the source that its marks name. */
export function readLiveMhpReviewed(rawDir: string): { source: CommentarySource; lists: LiveMhpReviewed }[] {
  const dir = join(rawDir, 'mareh-hapanim');
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => LIVE_FILE.test(f))
    .sort()
    .map((name) => {
      const file = join('mareh-hapanim', name);
      const lists = readFile<LiveMhpReviewed>(rawDir, file);
      if (lists.tractate !== name.match(LIVE_FILE)![1] || isCuratedTractate(lists.tractate)) {
        throw new MhpReviewedError(`${file}: tractate "${lists.tractate}" does not match the file name or is curated`);
      }
      return { source: { ...SOURCE, file, title: `Mareh HaPanim on ${TRACTATE_META[lists.tractate].yerushalmiBook}`, counter: 'liveMarehHapanim' }, lists };
    });
}

/** Refs of the live links whose lines he fixes, for the strict limits of the audit gate. His own pairs are gated by their source. */
export function liveMhpPairKeys(rawDir: string): Set<string> {
  return new Set(readLiveMhpReviewed(rawDir).flatMap(({ lists }) => [...reviewedPairKeys({ added: [], reanchored: lists.reanchored })]));
}

/** His pairs from a live Yerushalmi to its own Bavli and to the other live tractates. Runs after the pairs of Guggenheimer. */
export function applyLiveMhpPairs(liveEntries: ParallelEntry[], bundles: Map<TractateId, LiveTractateBundle>, rawDir: string, notes: BuildNotes): ParallelEntry[] {
  return readLiveMhpReviewed(rawDir).reduce(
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
export function buildLiveMhpBerakhotPairs(opts: { rawDir: string; ctx: BuildContext; bundles: Map<TractateId, LiveTractateBundle>; notes: BuildNotes }): JtBerakhotEntries[] {
  return readLiveMhpReviewed(opts.rawDir).map(({ source, lists }) => {
    const rows = lists.pairs.filter(inBerakhot).map((p) => {
      const credit = commentaryCredit(source, p);
      return { ...p, options: { linkTypes: [], note: null, provenance: source.provenance, provenanceRef: credit.ref, provenanceUrl: credit.url } };
    });
    return buildBerakhotRows(opts, lists.tractate, rows, { file: source.file, count: `${source.counter}.berakhot` });
  });
}

/** Adds him as a witness on both sides of the live pairs that he sets side by side; runs after the final merge. */
export function attachLiveMhpAttestations(liveEntries: ParallelEntry[], rawDir: string, notes: BuildNotes): void {
  for (const { source, lists } of readLiveMhpReviewed(rawDir)) attachCommentaryWitness(liveEntries, lists, source, notes);
}
