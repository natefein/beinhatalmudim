// Yerushalmi Shabbat and the other Bavli tractates (D-088): the method of D-087 for links that cross tractates.
//
// Input: raw/guggenheimer/jt-shabbat-other-tractates.json. References only (D-081):
//   - reanchored, dropped, added: as in the live lists (liveReviewedPairs.ts). Each row names its own Bavli tractate. A
//     re-anchored link stays Sefaria's, and Guggenheimer is never a second witness of it.
//   - berakhot: Sefaria links from Yerushalmi Shabbat to Bavli Berakhot, which the live build leaves out. Each is built in
//     both directions with exact lines: the live halakha points at Bavli Berakhot, and Bavli Berakhot (curated) points back
//     as 'yerushalmi-other' through a static snippet, the mirror of the 'bavli-other' snippets of D-083.
//   - rejected: a page that he cites and that made no pair, with the reason. Not used by the build.

import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { TRACTATE_META, type TractateId, tractateIdForBookTitle } from '../../src/app/tractates';
import type { Edition, ExternalSnippet, ParallelEntry } from '../../src/core/types';
import type { LiveTractateBundle } from '../build-live-tractate-parallels';
import { capToFirstSection, parseTalmudRef, sefariaUrl, splitIntoPieces } from '../refs';
import { CompanionResolver } from '../strategies/companionCommon';
import type { BuildContext, BuildNotes } from '../strategies/strategy.interface';
import { pairEntries } from '../strategies/talmudPairs';
import { LIVE_REJECT_CODES } from './liveReviewedPairs';
import { type PairCredit, type ReviewedPairs, ReviewedPairError, applyPairLists, reviewedPairKeys } from './reviewedPairs';

export const JT_SHABBAT_CROSS_FILE = join('guggenheimer', 'jt-shabbat-other-tractates.json');

/** The Guggenheimer edition and translation, as pinned for Yerushalmi Berakhot (PINNED_EDITIONS). */
const YERUSHALMI_EDITIONS: { he: Edition; en: Edition } = {
  he: { versionTitle: 'The Jerusalem Talmud, edition by Heinrich W. Guggenheimer. Berlin, De Gruyter, 1999-2015', license: 'CC-BY' },
  en: { versionTitle: 'The Jerusalem Talmud, translation and commentary by Heinrich W. Guggenheimer. Berlin, De Gruyter, 1999-2015', license: 'CC-BY' },
};

export interface JtCrossPairs extends Omit<ReviewedPairs, 'added'> {
  tractate: TractateId;
  /** `citedAs` is the page that the note prints, where the passage is on another one. */
  added: { bavli: string; yerushalmi: string; citedAs?: string }[];
  /** `from` is the ref of Sefaria's link; `to` names the lines. */
  berakhot: { yerushalmi: string; from: string; to: string }[];
  rejected: { yerushalmi: string; cited: string; code: (typeof LIVE_REJECT_CODES)[number]; reason: string }[];
}

export function readJtCrossPairs(rawDir: string): JtCrossPairs | null {
  const path = join(rawDir, JT_SHABBAT_CROSS_FILE);
  if (!existsSync(path)) return null;
  const doc = JSON.parse(readFileSync(path, 'utf8')) as JtCrossPairs & { status: string };
  if (doc.status !== 'approved') throw new ReviewedPairError(`${JT_SHABBAT_CROSS_FILE}: status is "${doc.status}", expected "approved"`);
  for (const d of [...doc.dropped, ...doc.rejected]) {
    if (!(LIVE_REJECT_CODES as readonly string[]).includes(d.code) || !d.reason?.trim()) {
      throw new ReviewedPairError(`${JT_SHABBAT_CROSS_FILE}: a row on ${d.yerushalmi} needs a code and a reason`);
    }
  }
  return doc;
}

/** Refs of every pair whose lines were set by hand, for the strict limits of the audit gate. */
export function jtCrossPairKeys(rawDir: string): Set<string> {
  const pairs = readJtCrossPairs(rawDir);
  return pairs ? reviewedPairKeys({ reanchored: [...pairs.reanchored, ...pairs.berakhot], added: pairs.added }) : new Set();
}

const bookOf = (bavliRef: string) => bavliRef.replace(/ \d+[ab](:.*)?$/, '');

/** Applies the lists to the pairs of one live Yerushalmi, one Bavli tractate at a time. */
export function applyPairListsByBook<A extends { bavli: string; yerushalmi: string }>(
  liveEntries: ParallelEntry[],
  bundles: Map<TractateId, LiveTractateBundle>,
  tractate: TractateId,
  pairs: Pick<ReviewedPairs, 'reanchored' | 'dropped'> & { added: A[] },
  notes: BuildNotes,
  source: PairCredit<A>,
): ParallelEntry[] {
  const yerushalmi = bundles.get(tractate)?.yerushalmi;
  if (!yerushalmi) throw new ReviewedPairError(`${source.file}: no live snapshot for ${tractate}`);
  const books = new Set([...pairs.reanchored.map((r) => r.from), ...pairs.dropped.map((d) => d.bavli), ...pairs.added.map((a) => a.bavli)].map(bookOf));
  return [...books].sort().reduce((entries, book) => {
    const id = tractateIdForBookTitle(book);
    const bavli = id ? bundles.get(id)?.bavli : undefined;
    if (!bavli) throw new ReviewedPairError(`${source.file}: ${book} is not a live Bavli tractate`);
    const rows = {
      reanchored: pairs.reanchored.filter((r) => bookOf(r.from) === book),
      dropped: pairs.dropped.filter((d) => bookOf(d.bavli) === book),
      added: pairs.added.filter((a) => bookOf(a.bavli) === book),
    };
    return applyPairLists(entries, { bavli, yerushalmi }, rows, notes, source);
  }, liveEntries);
}

/** Runs after span expansion, so `from` is the ref a reader saw, and before the final merge. */
export function applyJtCrossPairs(liveEntries: ParallelEntry[], bundles: Map<TractateId, LiveTractateBundle>, rawDir: string, notes: BuildNotes): ParallelEntry[] {
  const pairs = readJtCrossPairs(rawDir);
  if (!pairs) return liveEntries;
  const own = [...pairs.reanchored.map((r) => r.from), ...pairs.dropped.map((d) => d.bavli), ...pairs.added.map((a) => a.bavli)].find((ref) => tractateIdForBookTitle(bookOf(ref)) === pairs.tractate);
  if (own) throw new ReviewedPairError(`${JT_SHABBAT_CROSS_FILE}: ${own} is not in another tractate`);
  return applyPairListsByBook(liveEntries, bundles, pairs.tractate, pairs, notes, {
    file: JT_SHABBAT_CROSS_FILE,
    provenance: 'guggenheimer',
    credit: (a) => ({ ref: `Guggenheimer on ${a.yerushalmi}`, url: sefariaUrl(a.yerushalmi) }),
    count: 'jtCrossPairs',
  });
}

/** Sefaria's links from Yerushalmi Shabbat to Bavli Berakhot, both ways. */
export function buildJtBerakhotPairs(opts: {
  rawDir: string;
  ctx: BuildContext;
  bundles: Map<TractateId, LiveTractateBundle>;
  notes: BuildNotes;
}): { entries: ParallelEntry[]; liveEntries: ParallelEntry[]; snippets: ExternalSnippet[] } {
  const { rawDir, ctx, bundles, notes } = opts;
  const out = { entries: [] as ParallelEntry[], liveEntries: [] as ParallelEntry[], snippets: [] as ExternalSnippet[] };
  const pairs = readJtCrossPairs(rawDir);
  if (!pairs) return out;
  const bundle = bundles.get(pairs.tractate);
  if (!bundle) throw new ReviewedPairError(`${JT_SHABBAT_CROSS_FILE}: no live snapshot for ${pairs.tractate}`);
  const resolver = new CompanionResolver(ctx, 'yerushalmi-other', {
    editions: [YERUSHALMI_EDITIONS.he, YERUSHALMI_EDITIONS.en],
    heTitle: YERUSHALMI_EDITIONS.he.versionTitle,
    enTitle: YERUSHALMI_EDITIONS.en.versionTitle,
    truncate: false, // the whole range, as when it is loaded live
  });
  const snippets = new Map<string, ExternalSnippet>();
  for (const p of pairs.berakhot) {
    const link = bundle.links.yerushalmi.find((l) => l.category === 'Talmud' && l.anchorRef === p.yerushalmi && l.ref === p.from);
    if (!link) throw new ReviewedPairError(`${JT_SHABBAT_CROSS_FILE}: Sefaria has no link ${p.yerushalmi} -> ${p.from}`);
    const anchor = (corpus: BuildContext['bavli'], ref: string) => {
      const span = parseTalmudRef(corpus, ref);
      const pieces = span ? splitIntoPieces(corpus, span) : [];
      if (!span || pieces.length !== 1) throw new ReviewedPairError(`${JT_SHABBAT_CROSS_FILE}: ${ref} is not a range inside one section`);
      return { pieces, cap: capToFirstSection(corpus, span) };
    };
    for (const e of pairEntries('direct-talmud', anchor(ctx.bavli, p.to), anchor(bundle.yerushalmi, p.yerushalmi), { linkTypes: [link.type], note: null })) {
      if (e.sourceRef.corpus === 'yerushalmi') {
        out.liveEntries.push(e);
        continue;
      }
      const r = resolver.resolve(e.targetRef.canonicalRef, TRACTATE_META[pairs.tractate].yerushalmiBook);
      if (!r.ok || r.target.canonicalRef !== e.targetRef.canonicalRef) {
        throw new ReviewedPairError(`${JT_SHABBAT_CROSS_FILE}: no local text for ${e.targetRef.canonicalRef}; add its halakha to raw/jt-cache/`);
      }
      out.entries.push({ ...e, targetRef: r.target, snippetId: r.snippet.snippetId, sefariaUrl: r.snippet.sefariaUrl });
      snippets.set(r.snippet.snippetId, r.snippet);
    }
    notes.count('jtCrossPairs.berakhot');
  }
  out.snippets.push(...snippets.values());
  return out;
}
