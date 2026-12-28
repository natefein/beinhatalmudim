// Reviewed Berakhot pairs (D-081): corrections to Bavli-Yerushalmi links after reading both passages against
// Guggenheimer's notes. Input: raw/guggenheimer/berakhot-pairs.json, with three lists:
//   - reanchored: the link is right but its Bavli side was a whole amud (or the wrong line); it now names the exact lines.
//                 `toYerushalmi` (D-100) also moves its Yerushalmi side, where Sefaria's range starts in an earlier halakha.
//   - dropped:    the link is wrong or repeats another one. Every row says why (see DROP_CODES).
//   - added:      a parallel that Guggenheimer points out and no other source has. It is credited to him.
// Runs after span expansion, so `from` is the ref a reader saw, and before the final merge, which joins two links that
// now name the same lines. The build fails on a row that matches no link, so the lists cannot go stale unnoticed.

import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import type { ParallelEntry, Provenance, RefRange } from '../../src/core/types';
import { type TalmudCorpus, capToFirstSection, parallelId, parseTalmudRef, sefariaUrl, splitIntoPieces } from '../refs';
import type { BuildContext, BuildNotes } from '../strategies/strategy.interface';
import { pairEntries } from '../strategies/talmudPairs';

export const REVIEWED_PAIRS_FILE = join('guggenheimer', 'berakhot-pairs.json');

/**
 * wrong-page:     the note means another page (or another tractate) than the one that was linked.
 * not-a-parallel: the page is cited for something else, or the note itself says that the texts are unrelated.
 * duplicate:      the exact passage is already linked by another pair.
 */
export const DROP_CODES = ['wrong-page', 'not-a-parallel', 'duplicate'] as const;
export type DropCode = (typeof DROP_CODES)[number];

export interface ReviewedPairs {
  reanchored: { yerushalmi: string; from: string; to: string; toYerushalmi?: string }[];
  dropped: { bavli: string; yerushalmi: string; code: DropCode; reason: string }[];
  added: { bavli: string; yerushalmi: string }[];
}

export class ReviewedPairError extends Error {}

export function readReviewedPairs(rawDir: string): ReviewedPairs {
  const path = join(rawDir, REVIEWED_PAIRS_FILE);
  if (!existsSync(path)) return { reanchored: [], dropped: [], added: [] };
  const doc = JSON.parse(readFileSync(path, 'utf8')) as ReviewedPairs & { status: string };
  if (doc.status !== 'approved') throw new ReviewedPairError(`${REVIEWED_PAIRS_FILE}: status is "${doc.status}", expected "approved"`);
  for (const d of doc.dropped) {
    if (!DROP_CODES.includes(d.code) || !d.reason?.trim()) throw new ReviewedPairError(`${REVIEWED_PAIRS_FILE}: ${d.bavli} <> ${d.yerushalmi} needs a code and a reason`);
  }
  return { reanchored: doc.reanchored, dropped: doc.dropped, added: doc.added };
}

/** Refs of every pair whose lines were read and set by hand; the audit gate holds these to its strict limits. */
export function reviewedPairKeys(pairs: Pick<ReviewedPairs, 'reanchored' | 'added'>): Set<string> {
  return new Set([...pairs.reanchored.map((r) => `${r.to}|${r.toYerushalmi ?? r.yerushalmi}`), ...pairs.added.map((a) => `${a.bavli}|${a.yerushalmi}`)]);
}

function oneSection(corpus: TalmudCorpus, ref: string, file: string): RefRange {
  const span = parseTalmudRef(corpus, ref);
  const pieces = span ? splitIntoPieces(corpus, span) : [];
  if (pieces.length !== 1) throw new ReviewedPairError(`${file}: ${ref} is not a range inside one section`);
  return pieces[0]!;
}

/** Who the added pairs are credited to, and the file that a failed row is reported from. */
export interface PairCredit<A extends { bavli: string; yerushalmi: string }> {
  file: string;
  provenance: Provenance;
  credit: (row: A) => { ref?: string; url?: string };
  /** Prefix of the build counts ("reviewedPairs" unless set). */
  count?: string;
}

export function applyReviewedPairs(entries: ParallelEntry[], ctx: BuildContext, rawDir: string, notes: BuildNotes): ParallelEntry[] {
  return applyPairLists(entries, ctx, readReviewedPairs(rawDir), notes, {
    file: REVIEWED_PAIRS_FILE,
    provenance: 'guggenheimer',
    credit: (a) => ({ ref: `Guggenheimer on ${a.yerushalmi}`, url: sefariaUrl(a.yerushalmi) }),
  });
}

/** Applies three lists of hand-read pairs to the Berakhot entries (D-081; also used for Tosefta Kifshutah, D-084, and live tractates, D-087). */
export function applyPairLists<A extends { bavli: string; yerushalmi: string }>(
  entries: ParallelEntry[],
  ctx: Pick<BuildContext, 'bavli' | 'yerushalmi'>,
  pairs: Pick<ReviewedPairs, 'reanchored' | 'dropped'> & { added: A[] },
  notes: BuildNotes,
  source: PairCredit<A>,
): ParallelEntry[] {
  const { file } = source;
  const count = source.count ?? 'reviewedPairs';
  if (pairs.reanchored.length + pairs.dropped.length + pairs.added.length === 0) return entries;
  const talmud = (e: ParallelEntry) => (e.targetRef.corpus === 'bavli' || e.targetRef.corpus === 'yerushalmi') && e.sourceRef.corpus !== e.targetRef.corpus;
  const bavliOf = (e: ParallelEntry) => (e.sourceRef.corpus === 'bavli' ? e.sourceRef : e.targetRef);
  const yerushalmiOf = (e: ParallelEntry) => (e.sourceRef.corpus === 'bavli' ? e.targetRef : e.sourceRef);
  const byPair = new Map<string, ParallelEntry[]>();
  for (const e of entries) {
    if (!talmud(e)) continue;
    const key = `${bavliOf(e).canonicalRef}|${yerushalmiOf(e).canonicalRef}`;
    byPair.set(key, [...(byPair.get(key) ?? []), e]);
  }
  const take = (bavli: string, yerushalmi: string): ParallelEntry[] => {
    const found = byPair.get(`${bavli}|${yerushalmi}`) ?? [];
    if (!found.some((e) => e.sourceRef.corpus === 'bavli') || !found.some((e) => e.sourceRef.corpus === 'yerushalmi')) {
      throw new ReviewedPairError(`${file}: ${bavli} <> ${yerushalmi} is not a built pair in both directions`);
    }
    return found;
  };

  // A link such as "11b-12a" also put a margin entry on the second amud. The exact lines replace the whole span, so that
  // entry goes with the old anchor.
  const idsNow = new Set(entries.map((e) => e.id));
  const tailsOf = (found: ParallelEntry[]): ParallelEntry[] => {
    const ids = new Set(found.map((e) => e.id));
    return entries.filter((e) => talmud(e) && !ids.has(e.id) && e.reverseId !== null && ids.has(e.reverseId) && !idsNow.has(parallelId(e.targetRef, e.sourceRef)));
  };

  const gone = new Set<ParallelEntry>();
  const dropTails = (found: ParallelEntry[]) => {
    for (const e of tailsOf(found)) {
      gone.add(e);
      notes.count(`${count}.secondAmudEntriesRemoved`);
    }
  };
  for (const d of pairs.dropped) {
    const found = take(d.bavli, d.yerushalmi);
    dropTails(found);
    for (const e of found) gone.add(e);
    notes.count(`${count}.dropped`);
  }
  const renamed = new Map<string, string>();
  for (const r of pairs.reanchored) {
    const found = take(r.from, r.yerushalmi);
    dropTails(found);
    const to = oneSection(ctx.bavli, r.to, file);
    const toYerushalmi = r.toYerushalmi ? oneSection(ctx.yerushalmi, r.toYerushalmi, file) : null;
    for (const e of found) {
      const before = e.id;
      if (e.sourceRef.corpus === 'bavli') {
        e.sourceRef = to;
        if (toYerushalmi) {
          e.targetRef = toYerushalmi;
          e.sefariaUrl = sefariaUrl(toYerushalmi.canonicalRef);
        }
      } else {
        if (toYerushalmi) e.sourceRef = toYerushalmi;
        e.targetRef = to;
        e.sefariaUrl = sefariaUrl(to.canonicalRef);
      }
      e.id = parallelId(e.sourceRef, e.targetRef);
      renamed.set(before, e.id);
    }
    notes.count(`${count}.reanchored`);
  }
  const kept = entries.filter((e) => !gone.has(e));
  for (const e of kept) if (e.reverseId) e.reverseId = renamed.get(e.reverseId) ?? e.reverseId;
  for (const a of pairs.added) {
    if (byPair.has(`${a.bavli}|${a.yerushalmi}`)) throw new ReviewedPairError(`${file}: ${a.bavli} <> ${a.yerushalmi} is already linked`);
    const anchor = (corpus: TalmudCorpus, ref: string) => {
      const span = parseTalmudRef(corpus, ref);
      if (!span) throw new ReviewedPairError(`${file}: ${ref} cannot be read`);
      return { pieces: splitIntoPieces(corpus, span), cap: capToFirstSection(corpus, span) };
    };
    kept.push(
      ...pairEntries('direct-talmud', anchor(ctx.bavli, a.bavli), anchor(ctx.yerushalmi, a.yerushalmi), {
        linkTypes: [],
        note: null,
        provenance: source.provenance,
        provenanceRef: source.credit(a).ref,
        provenanceUrl: source.credit(a).url,
      }),
    );
    notes.count(`${count}.added`);
  }
  return kept;
}
