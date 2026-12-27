// Guggenheimer on live tractates (D-087): the method of D-081 for a tractate that is not Berakhot.
//
// Input: raw/guggenheimer/<tractate>-pairs.json, one file for each tractate, about links between its Bavli and its
// Yerushalmi. The file holds references only (D-081):
//   - reanchored, dropped, added: as in berakhot-pairs.json (reviewedPairs.ts). A re-anchored link stays Sefaria's.
//   - attested: a pair that Sefaria does not have, from Yefeh Einayim, Tosefta Kifshutah or Mareh HaPanim (D-093), that
//     Guggenheimer also cites.
//     He is added as its second witness, never on a link that Sefaria has, which may come from him.
//   - rejected: a page that he cites and that made no pair, with the reason. Not used by the build.

import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import { type TractateId, isCuratedTractate } from '../../src/app/tractates';
import type { ParallelEntry } from '../../src/core/types';
import type { LiveTractateBundle } from '../build-live-tractate-parallels';
import { sefariaUrl } from '../refs';
import type { BuildNotes } from '../strategies/strategy.interface';
import { attachAttestation } from './provenanceAttestations';
import { DROP_CODES, type ReviewedPairs, ReviewedPairError, applyPairLists, reviewedPairKeys } from './reviewedPairs';

/** background: cited for a general subject, a definition or a commentator. The other codes are as in DROP_CODES. */
export const LIVE_REJECT_CODES = [...DROP_CODES, 'background'] as const;

/** `citedAs` is the page that the note prints, where the passage is on another one. */
type Cited = { bavli: string; yerushalmi: string; citedAs?: string };

export interface LiveReviewedPairs extends Omit<ReviewedPairs, 'added'> {
  tractate: TractateId;
  added: Cited[];
  attested: Cited[];
  rejected: { yerushalmi: string; cited: string; code: (typeof LIVE_REJECT_CODES)[number]; reason: string }[];
}

const LIVE_PAIRS_FILE = /^(?!berakhot-)([a-z]+(?:-[a-z]+)*)-pairs\.json$/;
const credit = (yerushalmi: string) => ({ ref: `Guggenheimer on ${yerushalmi}`, url: sefariaUrl(yerushalmi) });

export function readLiveReviewedPairs(rawDir: string): { file: string; pairs: LiveReviewedPairs }[] {
  const dir = join(rawDir, 'guggenheimer');
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => LIVE_PAIRS_FILE.test(f))
    .sort()
    .map((name) => {
      const file = join('guggenheimer', name);
      const pairs = JSON.parse(readFileSync(join(rawDir, file), 'utf8')) as LiveReviewedPairs & { status: string };
      if (pairs.status !== 'approved') throw new ReviewedPairError(`${file}: status is "${pairs.status}", expected "approved"`);
      if (pairs.tractate !== name.match(LIVE_PAIRS_FILE)![1] || isCuratedTractate(pairs.tractate)) {
        throw new ReviewedPairError(`${file}: tractate "${pairs.tractate}" does not match the file name or is curated`);
      }
      for (const d of [...pairs.dropped, ...pairs.rejected]) {
        if (!(LIVE_REJECT_CODES as readonly string[]).includes(d.code) || !d.reason?.trim()) throw new ReviewedPairError(`${file}: a row on ${d.yerushalmi} needs a code and a reason`);
      }
      return { file, pairs };
    });
}

/** Refs of every live pair whose lines were set by hand, for the strict limits of the audit gate. */
export function liveReviewedPairKeys(rawDir: string): Set<string> {
  return new Set(readLiveReviewedPairs(rawDir).flatMap(({ pairs }) => [...reviewedPairKeys(pairs)]));
}

/** Runs after span expansion, so `from` is the ref a reader saw, and before the final merge. */
export function applyLiveReviewedPairs(liveEntries: ParallelEntry[], bundles: Map<TractateId, LiveTractateBundle>, rawDir: string, notes: BuildNotes): ParallelEntry[] {
  return readLiveReviewedPairs(rawDir).reduce((entries, { file, pairs }) => {
    const bundle = bundles.get(pairs.tractate);
    if (!bundle) throw new ReviewedPairError(`${file}: no live snapshot for ${pairs.tractate}`);
    return applyPairLists(entries, bundle, pairs, notes, { file, provenance: 'guggenheimer', credit: (a) => credit(a.yerushalmi), count: 'liveReviewedPairs' });
  }, liveEntries);
}

/** The commentaries whose own pairs he can confirm. A link that Sefaria has is never among them. */
const ATTESTABLE: ReadonlySet<string> = new Set(['yefeh-einayim', 'tosefta-kifshutah', 'mareh-hapanim']);

/** Adds Guggenheimer as the second witness of the attested pairs, on both sides; runs after the final merge. */
export function attachLiveGuggenheimerAttestations(liveEntries: ParallelEntry[], rawDir: string, notes: BuildNotes): void {
  for (const { file, pairs } of readLiveReviewedPairs(rawDir)) {
    for (const p of pairs.attested) {
      const found = liveEntries.filter((e) => {
        const [b, y] = e.sourceRef.corpus === 'yerushalmi' ? [e.targetRef, e.sourceRef] : [e.sourceRef, e.targetRef];
        return y.canonicalRef === p.yerushalmi && b.canonicalRef === p.bavli;
      });
      if (found.length !== 2 || found.some((e) => !ATTESTABLE.has(e.provenance ?? 'sefaria'))) {
        throw new ReviewedPairError(`${file}: ${p.bavli} <> ${p.yerushalmi} is not a pair of another commentary in both directions`);
      }
      for (const e of found) attachAttestation(e, { source: 'guggenheimer', ...credit(p.yerushalmi) });
      notes.count('liveReviewedPairs.attested');
    }
  }
}
