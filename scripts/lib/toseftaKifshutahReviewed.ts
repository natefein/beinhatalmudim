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
import { sefariaUrl } from '../refs';
import type { BuildContext, BuildNotes } from '../strategies/strategy.interface';
import { type CrossEntries, buildCrossEntries } from './guggenheimerCross';
import { attachAttestation } from './provenanceAttestations';
import { applyPairLists } from './reviewedPairs';

export const TK_REVIEWED_FILE = join('tosefta-kifshutah', 'berakhot-pairs.json');

/**
 * one-side:         he says that the passage is in one Talmud only, or a Talmud is named only in passing.
 * text-only:        a variant reading or an explanation of the Tosefta; the two Talmuds are not set side by side.
 * outside-berakhot: the Yerushalmi passage is in another tractate.
 * not-a-parallel:   both passages are named, but they answer different questions or only quote the same Mishnah.
 * already-credited: the pair already names him.
 */
export const TK_REJECT_CODES = ['one-side', 'text-only', 'outside-berakhot', 'not-a-parallel', 'already-credited'] as const;

export interface TkPair {
  bavli: string;
  yerushalmi: string;
  comments: string[];
}
export interface TkReviewed {
  pairs: TkPair[];
  reanchored: { yerushalmi: string; from: string; to: string; comments: string[] }[];
  corroborated: TkPair[];
  corroboratedTosefta: { talmud: string; tosefta: string; comments: string[] }[];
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

/** The comment that is linked, as a reference and a Sefaria address. */
export function tkCredit(row: { comments: string[] }): { ref: string; url: string } {
  const ref = `Tosefta Kifshutah on Berakhot ${row.comments[0]}`;
  return { ref, url: sefariaUrl(ref) };
}

const inBerakhot = (p: { bavli: string }) => p.bavli.startsWith('Berakhot ');

/** His pairs inside Berakhot, and the links whose lines he fixes. Runs after Guggenheimer's reviewed pairs. */
export function applyTkReviewedPairs(entries: ParallelEntry[], ctx: BuildContext, rawDir: string, notes: BuildNotes): ParallelEntry[] {
  const { pairs, reanchored } = readTkReviewed(rawDir);
  return applyPairLists(entries, ctx, { reanchored, dropped: [], added: pairs.filter(inBerakhot) }, notes, {
    file: TK_REVIEWED_FILE,
    provenance: 'tosefta-kifshutah',
    credit: tkCredit,
  });
}

/** His pairs from Yerushalmi Berakhot to another Bavli tractate. */
export function buildTkCrossEntries(opts: { rawDir: string; ctx: BuildContext; bundles: Map<TractateId, LiveTractateBundle>; notes: BuildNotes }): CrossEntries {
  const pairs = readTkReviewed(opts.rawDir)
    .pairs.filter((p) => !inBerakhot(p))
    .map((p) => ({ yerushalmi: p.yerushalmi, bavli: p.bavli, provenance: 'tosefta-kifshutah' as const, credit: tkCredit(p) }));
  return buildCrossEntries({ ...opts, pairs, file: TK_REVIEWED_FILE, count: 'toseftaKifshutah.crossPairs' });
}

/** Adds him as a witness of the pairs in `corroborated` and `corroboratedTosefta`, on every entry of each pair. */
export function attachTkAttestations(allEntries: ParallelEntry[], rawDir: string, notes: BuildNotes): void {
  const { corroborated, corroboratedTosefta } = readTkReviewed(rawDir);
  const bySource = new Map<string, ParallelEntry[]>();
  const byReverse = new Map<string, ParallelEntry[]>();
  const push = (map: Map<string, ParallelEntry[]>, key: string, e: ParallelEntry) => map.set(key, [...(map.get(key) ?? []), e]);
  for (const e of allEntries) {
    push(bySource, e.sourceRef.canonicalRef, e);
    if (e.reverseId) push(byReverse, e.reverseId, e);
  }
  const mark = (found: ParallelEntry[], row: { comments: string[] }, name: string) => {
    if (found.length === 0) throw new TkReviewedError(`${TK_REVIEWED_FILE}: ${name} is not a built pair`);
    for (const e of found) {
      if (e.provenance === 'tosefta-kifshutah' || e.alsoAttestedBy?.some((a) => a.source === 'tosefta-kifshutah')) throw new TkReviewedError(`${TK_REVIEWED_FILE}: ${name} already names him`);
    }
    for (const e of found) attachAttestation(e, { source: 'tosefta-kifshutah', ...tkCredit(row) });
  };
  for (const p of corroborated) {
    // A range that crosses the page is opened at its first amud, so match its start and let the reverse ids find the rest.
    const [, book, amud, start, cross] = p.bavli.match(/^(.+) (\d+[ab]):(\d+)(?:-(\d+[ab]):\d+)?/)!;
    const forward = (bySource.get(p.yerushalmi) ?? []).filter((e) => {
      const t = e.targetRef;
      if (t.book !== book || t.corpus === 'yerushalmi') return false;
      return cross ? t.canonicalRef.startsWith(`${book} ${amud}:`) && t.startSegment === Number(start) : t.canonicalRef === p.bavli;
    });
    if (forward.length !== 1) throw new TkReviewedError(`${TK_REVIEWED_FILE}: ${p.bavli} <> ${p.yerushalmi} matches ${forward.length} pairs`);
    const back = byReverse.get(forward[0]!.id) ?? [];
    if (back.length === 0) throw new TkReviewedError(`${TK_REVIEWED_FILE}: ${p.bavli} <> ${p.yerushalmi} has no reverse entry`);
    mark([...forward, ...back], p, `${p.bavli} <> ${p.yerushalmi}`);
    notes.count('toseftaKifshutah.corroboratedPairs');
  }
  for (const p of corroboratedTosefta) {
    mark((bySource.get(p.talmud) ?? []).filter((e) => e.targetRef.canonicalRef === p.tosefta), p, `${p.talmud} -> ${p.tosefta}`);
    notes.count('toseftaKifshutah.corroboratedTosefta');
  }
}
