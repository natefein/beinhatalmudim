// Mesorat HaShas links of one line to one line, and links to a whole page whose line was found (D-103; Seder Kodashim).
//
// The clusters of D-026 (mesoratClusters.ts) keep a link only when it covers two lines or more, and drop every link without
// a line number. These lists bring back the ones that a comparison of the two texts bears out. The comparison itself needs
// texts that the build does not have, so it is done beforehand, and the build reads its result.
//
// Input: raw/mesorat-hashas/<group>-pairs.json, with references only (D-081):
//   - pairs: the Sefaria link (`link` is its id), the exact lines of both sides, and how they were settled:
//       'word-match' — the lines are Sefaria's, and they pass the word test of D-026: `phrase` >= 0.15 and `words` >= 6;
//       'line-found' — Sefaria names only the page on one side, and the line there was found by its words;
//       'read'       — both texts were read: the line is short and its numbers are low, or it links to five tractates or more.
//   - leftOut ('self': a line with itself or the next one; 'stock-phrase': a line that links to five tractates or more and holds a formula or a general rule): every other link of the group, with a code. Not used by the build.

import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import { type TractateId, tractateIdForBookTitle } from '../../src/app/tractates';
import type { ParallelEntry, RefRange } from '../../src/core/types';
import type { LiveTractateBundle } from '../build-live-tractate-parallels';
import { parseTalmudRef, splitIntoPieces } from '../refs';
import type { BuildNotes } from '../strategies/strategy.interface';
import { pairEntries } from '../strategies/talmudPairs';

/** The word test of the D-026 audit (score-mesorat-hashas.ts) for a line whose links reach fewer than five tractates. */
export const WORD_TEST = { phrase: 0.15, words: 6 } as const;
export const MESORAT_LINE_CODES = ['stock-phrase', 'formula', 'weak-match', 'no-line', 'covered', 'berakhot', 'whole-chapter', 'no-text', 'self'] as const;

export interface MesoratLinePairs {
  schemaVersion: string;
  status: string;
  group: string;
  tractates: string[];
  pairs: { link: string; from: string; to: string; by: 'word-match' | 'line-found' | 'read'; phrase: number; words: number }[];
  leftOut: { link: string; from: string; to: string; code: (typeof MESORAT_LINE_CODES)[number] }[];
}

export class MesoratLineError extends Error {}

export function readMesoratLinePairs(rawDir: string): { file: string; lists: MesoratLinePairs }[] {
  const dir = join(rawDir, 'mesorat-hashas');
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => /^[a-z-]+-pairs\.json$/.test(f))
    .sort()
    .map((name) => {
      const file = join('mesorat-hashas', name);
      const lists = JSON.parse(readFileSync(join(rawDir, file), 'utf8')) as MesoratLinePairs;
      if (lists.status !== 'approved') throw new MesoratLineError(`${file}: status is "${lists.status}", expected "approved"`);
      if (name !== `${lists.group}-pairs.json`) throw new MesoratLineError(`${file}: group "${lists.group}" does not match the file name`);
      for (const p of lists.pairs) {
        if (p.by === 'word-match' && (p.phrase < WORD_TEST.phrase || p.words < WORD_TEST.words)) throw new MesoratLineError(`${file}: ${p.from} <> ${p.to} does not pass the word test`);
      }
      for (const l of lists.leftOut) if (!MESORAT_LINE_CODES.includes(l.code)) throw new MesoratLineError(`${file}: ${l.link} has the unknown code "${l.code}"`);
      return { file, lists };
    });
}

const pageOf = (ref: string) => ref.replace(/:.*$/, '');
const bookOf = (ref: string) => ref.replace(/ \d+[ab](:.*)?$/, '');

/** Both directions of every pair, with the link type that Sefaria gives. The credit follows from it at the end of the build (mesoratCredit.ts). */
export function buildMesoratLinePairs(bundles: Map<TractateId, LiveTractateBundle>, rawDir: string, notes: BuildNotes): ParallelEntry[] {
  return readMesoratLinePairs(rawDir).flatMap(({ file, lists }) =>
    lists.pairs.flatMap((p) => {
      const side = (ref: string): RefRange => {
        const bundle = bundles.get(tractateIdForBookTitle(bookOf(ref)) as TractateId);
        const span = bundle && parseTalmudRef(bundle.bavli, ref);
        const pieces = span ? splitIntoPieces(bundle.bavli, span) : [];
        if (pieces.length !== 1 || pieces[0]!.canonicalRef !== ref) throw new MesoratLineError(`${file}: ${ref} is not a line or a range of one live Bavli page`);
        return pieces[0]!;
      };
      const [from, to] = [side(p.from), side(p.to)];
      // The link must be in the snapshot, between these two pages, so nothing here can be a pair that Sefaria does not have.
      const link = [p.from, p.to]
        .flatMap((ref) => bundles.get(tractateIdForBookTitle(bookOf(ref)) as TractateId)!.links.bavli)
        .find((l) => l._id === p.link);
      const pages = link ? [link.anchorRef, link.ref].map(pageOf).sort() : [];
      if (!link || pages.join() !== [p.from, p.to].map(pageOf).sort().join()) throw new MesoratLineError(`${file}: Sefaria has no link ${p.link} between ${pageOf(p.from)} and ${pageOf(p.to)}`);
      notes.count(`liveBaseline.mesoratLines.${p.by}`);
      return pairEntries('direct-talmud', { pieces: [from], cap: from }, { pieces: [to], cap: to }, { linkTypes: [link.type], note: null, provenance: 'mesorat-hashas' });
    }),
  );
}
