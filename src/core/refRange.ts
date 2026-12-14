// Runtime reference helpers shared by the app and tests: parse a Sefaria-style ref into the same
// shape the data uses (sectionId + optional segment range) and test whether two ranges overlap.
// No data needed — section lengths are only required at build time (scripts/refs.ts).

import type { Corpus, RefRange } from './types';

export interface ParsedRef {
  corpus: Corpus;
  /** Talmud: "2a" / "1:1". Tosefta & Midrash: the Sefaria section ref, e.g. "Tosefta Berakhot 1". */
  sectionId: string;
  /** Omitted for a whole section. */
  startSegment?: number;
  endSegment?: number;
}

/**
 * "Berakhot 2a:1-5"                 -> bavli 2a, 1–5
 * "Jerusalem Talmud Berakhot 1:1"   -> yerushalmi 1:1 (whole halakha)
 * "Tosefta Berakhot 1:2"            -> tosefta "Tosefta Berakhot 1", line 2
 * "Sifra, Emor, Chapter 4 8"        -> midrash "Sifra, Emor, Chapter 4 8" (whole)
 * Returns null for malformed Talmud refs. Cross-section ranges are not supported here.
 */
export function parseRef(ref: string): ParsedRef | null {
  let m: RegExpMatchArray | null;
  if (ref.startsWith('Jerusalem Talmud Berakhot ')) {
    m = ref.slice('Jerusalem Talmud Berakhot '.length).match(/^(\d+):(\d+)(?::(\d+)(?:-(\d+))?)?$/);
    if (!m) return null;
    return withRange('yerushalmi', `${m[1]}:${m[2]}`, m[3], m[4]);
  }
  if (/^Berakhot \d/.test(ref)) {
    m = ref.slice('Berakhot '.length).match(/^(\d+[ab])(?::(\d+)(?:-(\d+))?)?$/);
    if (!m) return null;
    return withRange('bavli', m[1]!, m[2], m[3]);
  }
  const corpus: Corpus = ref.startsWith('Tosefta ') ? 'tosefta' : 'midrash';
  m = ref.match(/^(.*\d):(\d+)(?:-(\d+))?$/);
  if (m) return withRange(corpus, m[1]!, m[2], m[3]);
  return { corpus, sectionId: ref };
}

function withRange(corpus: Corpus, sectionId: string, start?: string, end?: string): ParsedRef {
  if (start === undefined) return { corpus, sectionId };
  const s = Number(start);
  return { corpus, sectionId, startSegment: s, endSegment: end === undefined ? s : Number(end) };
}

const isTalmudCorpus = (c: Corpus) => c === 'bavli' || c === 'yerushalmi';

type Rangeish = Pick<RefRange, 'sectionId' | 'startSegment' | 'endSegment'> & { corpus: Corpus };

/** True when both refs are in the same section and their line ranges intersect (a whole section overlaps everything in it). */
export function rangesOverlap(a: Rangeish, b: Rangeish): boolean {
  const sameCorpus =
    a.corpus === b.corpus ||
    // Companion corpora are matched by section ref alone (the corpus label is inferred from the title).
    (!isTalmudCorpus(a.corpus) && !isTalmudCorpus(b.corpus));
  if (!sameCorpus || a.sectionId !== b.sectionId) return false;
  if (a.startSegment === undefined || b.startSegment === undefined) return true;
  const aEnd = a.endSegment ?? a.startSegment;
  const bEnd = b.endSegment ?? b.startSegment;
  return a.startSegment <= bEnd && b.startSegment <= aEnd;
}
