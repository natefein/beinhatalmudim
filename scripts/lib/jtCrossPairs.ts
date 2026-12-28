// A live Yerushalmi and the other Bavli tractates (Shabbat, D-088; Pesachim, D-094): the method of D-087 for links that
// cross tractates.
//
// Input: raw/guggenheimer/jt-<tractate>-other-tractates.json. References only (D-081):
//   - reanchored, dropped, added: as in the live lists (liveReviewedPairs.ts). Each row names its own Bavli tractate. A
//     re-anchored link stays Sefaria's, and Guggenheimer is never a second witness of it.
//     A pair in `added` may be with Bavli Berakhot (D-094). It is built like the rows of `berakhot`, credited to him.
//   - berakhot: Sefaria links from that Yerushalmi to Bavli Berakhot, which the live build leaves out. Each is built in
//     both directions with exact lines: the live halakha points at Bavli Berakhot, and Bavli Berakhot (curated) points back
//     as 'yerushalmi-other' through a static snippet, the mirror of the 'bavli-other' snippets of D-083.
//   - rejected: a page that he cites and that made no pair, with the reason. Not used by the build.

import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import { TRACTATE_META, type TractateId, isCuratedTractate, tractateIdForBookTitle } from '../../src/app/tractates';
import type { Edition, ExternalSnippet, ParallelEntry } from '../../src/core/types';
import type { LiveTractateBundle } from '../build-live-tractate-parallels';
import { capToFirstSection, parseTalmudRef, sefariaUrl, splitIntoPieces } from '../refs';
import { CompanionResolver } from '../strategies/companionCommon';
import type { BuildContext, BuildNotes } from '../strategies/strategy.interface';
import { pairEntries } from '../strategies/talmudPairs';
import { inBerakhot } from './commentaryPairs';
import { LIVE_REJECT_CODES } from './liveReviewedPairs';
import { type PairCredit, type ReviewedPairs, ReviewedPairError, applyPairLists, reviewedPairKeys } from './reviewedPairs';

/** Yerushalmi Berakhot is curated, and its list is read by guggenheimerCross.ts (D-083). */
const CROSS_FILE = /^jt-(?!berakhot-)([a-z]+(?:-[a-z]+)*)-other-tractates\.json$/;

/** The Guggenheimer edition and translation, as pinned for Yerushalmi Berakhot (PINNED_EDITIONS). */
const YERUSHALMI_EDITIONS: { he: Edition; en: Edition } = {
  he: { versionTitle: 'The Jerusalem Talmud, edition by Heinrich W. Guggenheimer. Berlin, De Gruyter, 1999-2015', license: 'CC-BY' },
  en: { versionTitle: 'The Jerusalem Talmud, translation and commentary by Heinrich W. Guggenheimer. Berlin, De Gruyter, 1999-2015', license: 'CC-BY' },
};

export interface JtCrossPairs extends Omit<ReviewedPairs, 'added'> {
  tractate: TractateId;
  /** `citedAs` is the page that the note prints, where the passage is on another one. */
  added: { bavli: string; yerushalmi: string; citedAs?: string }[];
  /** `from` is the ref of Sefaria's link; `to` names the lines, and `toYerushalmi` the segment where its range is wider (D-102). */
  berakhot: { yerushalmi: string; from: string; to: string; toYerushalmi?: string }[];
  rejected: { yerushalmi: string; cited: string; code: (typeof LIVE_REJECT_CODES)[number]; reason: string }[];
}

/** The files of the live tractates, one for each Yerushalmi. */
export function readJtCrossPairs(rawDir: string): { file: string; pairs: JtCrossPairs }[] {
  const dir = join(rawDir, 'guggenheimer');
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => CROSS_FILE.test(f))
    .sort()
    .map((name) => {
      const file = join('guggenheimer', name);
      const pairs = JSON.parse(readFileSync(join(rawDir, file), 'utf8')) as JtCrossPairs & { status: string };
      if (pairs.status !== 'approved') throw new ReviewedPairError(`${file}: status is "${pairs.status}", expected "approved"`);
      if (pairs.tractate !== name.match(CROSS_FILE)![1] || isCuratedTractate(pairs.tractate)) {
        throw new ReviewedPairError(`${file}: tractate "${pairs.tractate}" does not match the file name or is curated`);
      }
      for (const d of [...pairs.dropped, ...pairs.rejected]) {
        if (!(LIVE_REJECT_CODES as readonly string[]).includes(d.code) || !d.reason?.trim()) {
          throw new ReviewedPairError(`${file}: a row on ${d.yerushalmi} needs a code and a reason`);
        }
      }
      return { file, pairs };
    });
}

/** Refs of every pair whose lines were set by hand, for the strict limits of the audit gate. */
export function jtCrossPairKeys(rawDir: string): Set<string> {
  return new Set(
    readJtCrossPairs(rawDir).flatMap(({ pairs }) => [...reviewedPairKeys({ reanchored: [...pairs.reanchored, ...pairs.berakhot], added: pairs.added })]),
  );
}

const credit = (a: { yerushalmi: string }) => ({ ref: `Guggenheimer on ${a.yerushalmi}`, url: sefariaUrl(a.yerushalmi) });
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
  return readJtCrossPairs(rawDir).reduce((entries, { file, pairs }) => {
    const own = [...pairs.reanchored.map((r) => r.from), ...pairs.dropped.map((d) => d.bavli), ...pairs.added.map((a) => a.bavli)].find((ref) => tractateIdForBookTitle(bookOf(ref)) === pairs.tractate);
    if (own) throw new ReviewedPairError(`${file}: ${own} is not in another tractate`);
    const lists = { reanchored: pairs.reanchored, dropped: pairs.dropped, added: pairs.added.filter((a) => !inBerakhot(a)) };
    return applyPairListsByBook(entries, bundles, pairs.tractate, lists, notes, { file, provenance: 'guggenheimer', credit, count: 'jtCrossPairs' });
  }, liveEntries);
}

export interface JtBerakhotEntries {
  entries: ParallelEntry[];
  liveEntries: ParallelEntry[];
  snippets: ExternalSnippet[];
}

/** One pair between a live Yerushalmi and Bavli Berakhot, with exact lines on both sides. */
export interface JtBerakhotRow {
  bavli: string;
  yerushalmi: string;
  options: Parameters<typeof pairEntries>[3];
}

/**
 * Builds the rows of one live Yerushalmi in both directions: the live halakha points at Bavli Berakhot, and Bavli Berakhot
 * points back as 'yerushalmi-other' through a static snippet from raw/jt-cache/ (D-088; also for the commentaries, D-092).
 */
export function buildBerakhotRows(
  opts: { ctx: BuildContext; bundles: Map<TractateId, LiveTractateBundle>; notes: BuildNotes },
  tractate: TractateId,
  rows: JtBerakhotRow[],
  source: { file: string; count: string },
): JtBerakhotEntries {
  const { ctx, bundles, notes } = opts;
  const { file } = source;
  const out: JtBerakhotEntries = { entries: [], liveEntries: [], snippets: [] };
  if (rows.length === 0) return out;
  const bundle = bundles.get(tractate);
  if (!bundle) throw new ReviewedPairError(`${file}: no live snapshot for ${tractate}`);
  const resolver = new CompanionResolver(ctx, 'yerushalmi-other', {
    editions: [YERUSHALMI_EDITIONS.he, YERUSHALMI_EDITIONS.en],
    heTitle: YERUSHALMI_EDITIONS.he.versionTitle,
    enTitle: YERUSHALMI_EDITIONS.en.versionTitle,
    truncate: false, // the whole range, as when it is loaded live
  });
  const snippets = new Map<string, ExternalSnippet>();
  const anchor = (corpus: BuildContext['bavli'], ref: string) => {
    const span = parseTalmudRef(corpus, ref);
    const pieces = span ? splitIntoPieces(corpus, span) : [];
    if (!span || pieces.length !== 1) throw new ReviewedPairError(`${file}: ${ref} is not a range inside one section`);
    return { pieces, cap: capToFirstSection(corpus, span) };
  };
  for (const p of rows) {
    for (const e of pairEntries('direct-talmud', anchor(ctx.bavli, p.bavli), anchor(bundle.yerushalmi, p.yerushalmi), p.options)) {
      if (e.sourceRef.corpus === 'yerushalmi') {
        out.liveEntries.push(e);
        continue;
      }
      const r = resolver.resolve(e.targetRef.canonicalRef, TRACTATE_META[tractate].yerushalmiBook);
      if (!r.ok || r.target.canonicalRef !== e.targetRef.canonicalRef) {
        throw new ReviewedPairError(`${file}: no local text for ${e.targetRef.canonicalRef}; add its halakha to raw/jt-cache/`);
      }
      out.entries.push({ ...e, targetRef: r.target, snippetId: r.snippet.snippetId, sefariaUrl: r.snippet.sefariaUrl });
      snippets.set(r.snippet.snippetId, r.snippet);
    }
    notes.count(source.count);
  }
  out.snippets.push(...snippets.values());
  return out;
}

/** Sefaria's links from these Yerushalmi tractates to Bavli Berakhot, and his own pairs with it, both ways. */
export function buildJtBerakhotPairs(opts: { rawDir: string; ctx: BuildContext; bundles: Map<TractateId, LiveTractateBundle>; notes: BuildNotes }): JtBerakhotEntries[] {
  return readJtCrossPairs(opts.rawDir).map(({ file, pairs }) => {
    const rows: JtBerakhotRow[] = pairs.berakhot.map((p) => {
      const link = opts.bundles.get(pairs.tractate)?.links.yerushalmi.find((l) => l.category === 'Talmud' && l.anchorRef === p.yerushalmi && l.ref === p.from);
      if (!link) throw new ReviewedPairError(`${file}: Sefaria has no link ${p.yerushalmi} -> ${p.from}`);
      return { bavli: p.to, yerushalmi: p.toYerushalmi ?? p.yerushalmi, options: { linkTypes: [link.type], note: null } };
    });
    for (const a of pairs.added.filter(inBerakhot)) {
      const { ref, url } = credit(a);
      rows.push({ bavli: a.bavli, yerushalmi: a.yerushalmi, options: { linkTypes: [], note: null, provenance: 'guggenheimer', provenanceRef: ref, provenanceUrl: url } });
    }
    return buildBerakhotRows(opts, pairs.tractate, rows, { file, count: 'jtCrossPairs.berakhot' });
  });
}
