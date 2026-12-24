// Guggenheimer on JT Berakhot: his references to other Bavli tractates, each read against both texts (D-083).
// Input: raw/guggenheimer/jt-berakhot-other-tractates.json, with four lists that together hold every reference:
//   - pairs:    a true parallel that no other source has, with exact lines on both sides. It is credited to him and built in
//               both directions: Yerushalmi Berakhot points at the Bavli through a static snippet, and the live Bavli amud
//               points back.
//   - attested: a pair that Yefeh Einayim already gives. Guggenheimer is added as its second witness. (He is never a second
//               witness on a pair that Sefaria links, because those links rest on his edition, D-080.)
//   - rejected: not a parallel, with a code and a reason (see REJECT_CODES).
//   - deferred: a page or a translation is not cached yet, or the case needs a decision.
// `citedAs` keeps the page that the note prints when the passage is on another one. References only, no prose (D-081).

import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { type TractateId, tractateIdForBookTitle } from '../../src/app/tractates';
import type { ExternalSnippet, ParallelEntry, Provenance } from '../../src/core/types';
import type { LiveTractateBundle } from '../build-live-tractate-parallels';
import { type TalmudCorpus, capToFirstSection, parseTalmudRef, sefariaUrl, splitIntoPieces } from '../refs';
import type { BuildContext, BuildNotes } from '../strategies/strategy.interface';
import { pairEntries } from '../strategies/talmudPairs';
import { curatedBavliTarget } from './liveYefehEinayim';
import { attachAttestation } from './provenanceAttestations';

export const GUGGENHEIMER_CROSS_FILE = join('guggenheimer', 'jt-berakhot-other-tractates.json');

/**
 * background:      cited for a definition, a rule, a biography or a contrast; the texts do not transmit the same tradition.
 * commentary-only: the page is cited for Rashi, Tosaphot or another commentator.
 * wrong-page:      the printed page does not have the passage, and the right page is already linked.
 * duplicate:       the passage is already paired with the line of the Yerushalmi that it belongs to.
 */
export const REJECT_CODES = ['background', 'commentary-only', 'wrong-page', 'duplicate'] as const;

export interface GuggenheimerPair {
  yerushalmi: string;
  bavli: string;
  /** The page as the note prints it, where the passage is on another one. */
  citedAs?: string;
}

export interface GuggenheimerCross {
  pairs: GuggenheimerPair[];
  attested: GuggenheimerPair[];
  rejected: { yerushalmi: string; cited: string; code: (typeof REJECT_CODES)[number]; reason: string }[];
  deferred: { yerushalmi: string; cited: string; needs: string[]; reason: string }[];
}

export class GuggenheimerCrossError extends Error {}

export function readGuggenheimerCross(rawDir: string): GuggenheimerCross {
  const path = join(rawDir, GUGGENHEIMER_CROSS_FILE);
  if (!existsSync(path)) return { pairs: [], attested: [], rejected: [], deferred: [] };
  const doc = JSON.parse(readFileSync(path, 'utf8')) as GuggenheimerCross & { status: string };
  if (doc.status !== 'approved') throw new GuggenheimerCrossError(`${GUGGENHEIMER_CROSS_FILE}: status is "${doc.status}", expected "approved"`);
  for (const r of doc.rejected) {
    if (!REJECT_CODES.includes(r.code) || !r.reason?.trim()) throw new GuggenheimerCrossError(`${GUGGENHEIMER_CROSS_FILE}: ${r.yerushalmi} -> ${r.cited} needs a code and a reason`);
  }
  return { pairs: doc.pairs, attested: doc.attested, rejected: doc.rejected, deferred: doc.deferred };
}

const credit = (yerushalmi: string) => ({ ref: `Guggenheimer on ${yerushalmi}`, url: sefariaUrl(yerushalmi) });

export interface CrossPair {
  yerushalmi: string;
  bavli: string;
  provenance: Provenance;
  /** The commentary passage that points at the pair, and its Sefaria link. */
  credit: { ref: string; url: string };
}
export interface CrossEntries {
  entries: ParallelEntry[];
  liveEntries: ParallelEntry[];
  snippets: ExternalSnippet[];
}

export function buildGuggenheimerCrossEntries(opts: {
  rawDir: string;
  ctx: BuildContext;
  bundles: Map<TractateId, LiveTractateBundle>;
  notes: BuildNotes;
}): CrossEntries {
  const pairs = readGuggenheimerCross(opts.rawDir).pairs.map((p): CrossPair => ({ ...p, provenance: 'guggenheimer', credit: credit(p.yerushalmi) }));
  return buildCrossEntries({ ...opts, pairs, file: GUGGENHEIMER_CROSS_FILE, count: 'guggenheimer.crossPairs' });
}

/** Pairs from Yerushalmi Berakhot to another Bavli tractate, both ways: a static snippet one way, a live entry back. */
export function buildCrossEntries(opts: {
  pairs: CrossPair[];
  file: string;
  count: string;
  ctx: BuildContext;
  bundles: Map<TractateId, LiveTractateBundle>;
  notes: BuildNotes;
}): CrossEntries {
  const { pairs, file, ctx, bundles, notes } = opts;
  const out: CrossEntries = { entries: [], liveEntries: [], snippets: [] };
  if (pairs.length === 0) return out;
  const toCurated = curatedBavliTarget(ctx);
  const snippets = new Map<string, ExternalSnippet>();

  const anchor = (corpus: TalmudCorpus | undefined, ref: string) => {
    const span = corpus && parseTalmudRef(corpus, ref);
    if (!span) throw new GuggenheimerCrossError(`${file}: ${ref} is not in the catalog or is out of bounds`);
    return { pieces: splitIntoPieces(corpus, span), cap: capToFirstSection(corpus, span) };
  };
  for (const p of pairs) {
    const book = p.bavli.replace(/ \d+[ab]:.*$/, '');
    const tractate = tractateIdForBookTitle(book);
    const built = pairEntries('direct-talmud', anchor(tractate ? bundles.get(tractate)?.bavli : undefined, p.bavli), anchor(ctx.yerushalmi, p.yerushalmi), {
      linkTypes: [],
      note: null,
      provenance: p.provenance,
      provenanceRef: p.credit.ref,
      provenanceUrl: p.credit.url,
    });
    for (const e of built) {
      if (e.sourceRef.corpus === 'bavli') {
        out.liveEntries.push(e);
        continue;
      }
      const curated = toCurated(e, file);
      out.entries.push(curated.entry);
      snippets.set(curated.snippet.snippetId, curated.snippet);
    }
    notes.count(opts.count);
  }
  out.snippets.push(...snippets.values());
  return out;
}

/** Adds Guggenheimer as the second witness of a pair that Yefeh Einayim gives, on both sides. */
export function attachGuggenheimerAttestations(allEntries: ParallelEntry[], rawDir: string, notes: BuildNotes): void {
  for (const p of readGuggenheimerCross(rawDir).attested) {
    const found = allEntries.filter((e) => {
      const [b, y] = e.sourceRef.corpus === 'yerushalmi' ? [e.targetRef, e.sourceRef] : [e.sourceRef, e.targetRef];
      return y.canonicalRef === p.yerushalmi && b.canonicalRef === p.bavli;
    });
    if (found.length !== 2 || found.some((e) => e.provenance !== 'yefeh-einayim')) {
      throw new GuggenheimerCrossError(`${GUGGENHEIMER_CROSS_FILE}: ${p.bavli} <> ${p.yerushalmi} is not a Yefeh Einayim pair in both directions`);
    }
    for (const e of found) attachAttestation(e, { source: 'guggenheimer', ...credit(p.yerushalmi) });
    notes.count('guggenheimer.attested');
  }
}
