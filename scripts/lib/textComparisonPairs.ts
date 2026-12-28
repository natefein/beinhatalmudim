// Parallels that no commentary names (D-099). They were found by reading the two Talmuds side by side, and each one was
// approved by name. They get a provenance of their own, 'text-comparison', so that they are never credited to Sefaria or
// to a commentary that does not give them.
//
// Input: raw/text-comparison/<tractate>-pairs.json, with references only (D-081): the lines of both sides and the decision
// that approved the pair. The file is named for the Yerushalmi; the Bavli side may be another tractate (D-100), or
// Berakhot, with a static snippet on the way back (D-102).

import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import { type TractateId, isCuratedTractate } from '../../src/app/tractates';
import type { ParallelEntry } from '../../src/core/types';
import type { LiveTractateBundle } from '../build-live-tractate-parallels';
import type { BuildContext, BuildNotes } from '../strategies/strategy.interface';
import { inBerakhot } from './commentaryPairs';
import { type JtBerakhotEntries, applyPairListsByBook, buildBerakhotRows } from './jtCrossPairs';
import { ReviewedPairError } from './reviewedPairs';

export interface TextComparisonPairs {
  tractate: TractateId;
  added: { bavli: string; yerushalmi: string; decision: string }[];
}

const FILE = /^([a-z]+(?:-[a-z]+)*)-pairs\.json$/;

export function readTextComparisonPairs(rawDir: string): { file: string; pairs: TextComparisonPairs }[] {
  const dir = join(rawDir, 'text-comparison');
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => FILE.test(f))
    .sort()
    .map((name) => {
      const file = join('text-comparison', name);
      const pairs = JSON.parse(readFileSync(join(rawDir, file), 'utf8')) as TextComparisonPairs & { status: string };
      if (pairs.status !== 'approved') throw new ReviewedPairError(`${file}: status is "${pairs.status}", expected "approved"`);
      if (pairs.tractate !== name.match(FILE)![1] || isCuratedTractate(pairs.tractate)) {
        throw new ReviewedPairError(`${file}: tractate "${pairs.tractate}" does not match the file name or is curated`);
      }
      for (const a of pairs.added) if (!/^D-\d{3}$/.test(a.decision)) throw new ReviewedPairError(`${file}: ${a.bavli} <> ${a.yerushalmi} needs the decision that approved it`);
      return { file, pairs };
    });
}

/** Runs after the lists of the commentaries, so a pair that one of them gives fails here and stays with its source. */
export function applyTextComparisonPairs(liveEntries: ParallelEntry[], bundles: Map<TractateId, LiveTractateBundle>, rawDir: string, notes: BuildNotes): ParallelEntry[] {
  return readTextComparisonPairs(rawDir).reduce((entries, { file, pairs }) => {
    return applyPairListsByBook(entries, bundles, pairs.tractate, { reanchored: [], dropped: [], added: pairs.added.filter((a) => !inBerakhot(a)) }, notes, {
      file,
      provenance: 'text-comparison',
      credit: () => ({}),
      count: 'textComparison',
    });
  }, liveEntries);
}

/** The same for the pairs with Bavli Berakhot (D-102). A pair that Sefaria or a commentary gives (`taken`) fails here too. */
export function buildTextComparisonBerakhotPairs(
  opts: { rawDir: string; ctx: BuildContext; bundles: Map<TractateId, LiveTractateBundle>; notes: BuildNotes },
  taken: JtBerakhotEntries[],
): JtBerakhotEntries[] {
  const ids = new Set(taken.flatMap((t) => t.entries.map((e) => e.id)));
  return readTextComparisonPairs(opts.rawDir).map(({ file, pairs }) => {
    const rows = pairs.added.filter(inBerakhot).map((a) => ({ ...a, options: { linkTypes: [], note: null, provenance: 'text-comparison' as const } }));
    const built = buildBerakhotRows(opts, pairs.tractate, rows, { file, count: 'textComparison.berakhot' });
    const known = built.entries.find((e) => ids.has(e.id));
    if (known) throw new ReviewedPairError(`${file}: ${known.id} already has a source`);
    return built;
  });
}
