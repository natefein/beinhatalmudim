// The hand-read pairs of one commentary, applied to the build (D-084, shared since D-085). Tosefta Kifshutah and Mareh
// HaPanim each have a file of lists under raw/ and a small module that reads it; the build steps are the same for both:
//   - applyCommentaryPairs:      new pairs inside Berakhot, and links whose lines the commentary fixes;
//   - buildCommentaryCross:      new pairs from Yerushalmi Berakhot to another Bavli tractate;
//   - attachCommentaryWitness:   the mark on every pair, and every existing Tosefta link, that he confirms.
// The build fails on a row that matches nothing, so the lists cannot go stale unnoticed. References only (D-081).

import type { TractateId } from '../../src/app/tractates';
import type { ParallelEntry, Provenance } from '../../src/core/types';
import type { LiveTractateBundle } from '../build-live-tractate-parallels';
import { sefariaUrl } from '../refs';
import type { BuildContext, BuildNotes } from '../strategies/strategy.interface';
import { type CrossEntries, buildCrossEntries } from './guggenheimerCross';
import { attachAttestation } from './provenanceAttestations';
import { applyPairLists } from './reviewedPairs';

export interface CommentaryPair {
  bavli: string;
  yerushalmi: string;
  comments: string[];
}

export interface CommentaryLists {
  pairs: CommentaryPair[];
  reanchored: { yerushalmi: string; from: string; to: string; comments: string[] }[];
  corroborated: CommentaryPair[];
  corroboratedTosefta: { talmud: string; tosefta: string; comments: string[] }[];
}

export interface CommentarySource {
  /** The raw file, for messages. */
  file: string;
  provenance: Provenance;
  /** Sefaria's title of the commentary; a comment number follows it. */
  title: string;
  /** Prefix of the counters in the build notes. */
  counter: string;
}

export class CommentaryPairError extends Error {}

/** The comment that is linked (the first in the row), as a reference and a Sefaria address. */
export function commentaryCredit(source: CommentarySource, row: { comments: string[] }): { ref: string; url: string } {
  const ref = `${source.title} ${row.comments[0]}`;
  return { ref, url: sefariaUrl(ref) };
}

export const inBerakhot = (p: { bavli: string }) => p.bavli.startsWith('Berakhot ');

export function applyCommentaryPairs(entries: ParallelEntry[], ctx: BuildContext, lists: CommentaryLists, source: CommentarySource, notes: BuildNotes): ParallelEntry[] {
  return applyPairLists(entries, ctx, { reanchored: lists.reanchored, dropped: [], added: lists.pairs.filter(inBerakhot) }, notes, {
    file: source.file,
    provenance: source.provenance,
    credit: (row) => commentaryCredit(source, row),
  });
}

export function buildCommentaryCross(
  opts: { ctx: BuildContext; bundles: Map<TractateId, LiveTractateBundle>; notes: BuildNotes },
  lists: CommentaryLists,
  source: CommentarySource,
): CrossEntries {
  const pairs = lists.pairs
    .filter((p) => !inBerakhot(p))
    .map((p) => ({ yerushalmi: p.yerushalmi, bavli: p.bavli, provenance: source.provenance, credit: commentaryCredit(source, p) }));
  return buildCrossEntries({ ...opts, pairs, file: source.file, count: `${source.counter}.crossPairs` });
}

export function attachCommentaryWitness(allEntries: ParallelEntry[], lists: CommentaryLists, source: CommentarySource, notes: BuildNotes): void {
  const { file, provenance } = source;
  const bySource = new Map<string, ParallelEntry[]>();
  const byReverse = new Map<string, ParallelEntry[]>();
  const push = (map: Map<string, ParallelEntry[]>, key: string, e: ParallelEntry) => map.set(key, [...(map.get(key) ?? []), e]);
  for (const e of allEntries) {
    push(bySource, e.sourceRef.canonicalRef, e);
    if (e.reverseId) push(byReverse, e.reverseId, e);
  }
  const mark = (found: ParallelEntry[], row: { comments: string[] }, name: string) => {
    if (found.length === 0) throw new CommentaryPairError(`${file}: ${name} is not a built pair`);
    for (const e of found) {
      if (e.provenance === provenance || e.alsoAttestedBy?.some((a) => a.source === provenance)) throw new CommentaryPairError(`${file}: ${name} already names him`);
    }
    for (const e of found) attachAttestation(e, { source: provenance, ...commentaryCredit(source, row) });
  };
  for (const p of lists.corroborated) {
    // A range that crosses the page is opened at its first amud, so match its start and let the reverse ids find the rest.
    const [, book, amud, start, cross] = p.bavli.match(/^(.+) (\d+[ab]):(\d+)(?:-(\d+[ab]):\d+)?/)!;
    const forward = (bySource.get(p.yerushalmi) ?? []).filter((e) => {
      const t = e.targetRef;
      if (t.book !== book || t.corpus === 'yerushalmi') return false;
      return cross ? t.canonicalRef.startsWith(`${book} ${amud}:`) && t.startSegment === Number(start) : t.canonicalRef === p.bavli;
    });
    if (forward.length !== 1) throw new CommentaryPairError(`${file}: ${p.bavli} <> ${p.yerushalmi} matches ${forward.length} pairs`);
    const back = byReverse.get(forward[0]!.id) ?? [];
    if (back.length === 0) throw new CommentaryPairError(`${file}: ${p.bavli} <> ${p.yerushalmi} has no reverse entry`);
    mark([...forward, ...back], p, `${p.bavli} <> ${p.yerushalmi}`);
    notes.count(`${source.counter}.corroboratedPairs`);
  }
  for (const p of lists.corroboratedTosefta) {
    mark((bySource.get(p.talmud) ?? []).filter((e) => e.targetRef.canonicalRef === p.tosefta), p, `${p.talmud} -> ${p.tosefta}`);
    notes.count(`${source.counter}.corroboratedTosefta`);
  }
}
