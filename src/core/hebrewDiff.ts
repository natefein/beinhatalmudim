// Hebrew-aware word-level diff (D-020). Pure and offline: no DOM, no network.
//
// Words are compared on a normalized form (no nikud/cantillation, punctuation, quotation or dash
// marks; final letters folded; plene/defective spelling folded), but every result points back at the ORIGINAL characters, so the
// UI keeps nikud and punctuation exactly as printed.

/**
 * Default verbal-overlap share below which a pair is treated as a thematic parallel.
 * Verbal overlap counts only words shared inside runs of 2+ consecutive words (see `phraseWords`):
 * on the Berakhot data, word-order-shuffled pairs (pure chance) stay under ~15% on this measure,
 * while plain LCS overlap of shuffled pairs is 16–28% at the median (D-020).
 */
export const LOW_OVERLAP_THRESHOLD = 0.15;

export interface WordToken {
  /** Character offsets of the word in the source text (end exclusive). */
  start: number;
  end: number;
  raw: string;
  /** Comparison form; '' for tokens that never count (punctuation, dashes, bracketed markers). */
  norm: string;
}

// Nikud, cantillation, meteg, maqaf, paseq, sof pasuq, upper/lower dots, qamats qatan (U+0591–U+05C7).
const MARKS = /[֑-ׇ]/g;
// Separators between words. Maqaf (U+05BE) joins words visually but they are compared separately.
const SEPARATOR = /[\s־]/;
// Punctuation, quotation and dash marks (ASCII and typographic), Hebrew geresh/gershayim.
const PUNCT = /[.,;:!?'"`()[\]{}<>«»‹›‐-―‘-‟…׳״·\-–—/\\|*~^]/g;
// A standalone bracketed marker such as "[ח]", "(ב)" or "[*]": editorial, never compared.
const BRACKETED_MARKER = /^[[(][^\])\s]{1,4}[\])][.,:;]?$/;
const FINALS: Record<string, string> = { ך: 'כ', ם: 'מ', ן: 'נ', ף: 'פ', ץ: 'צ' };

/** Base letters only at or above this length lose their internal matres lectionis. */
export const MATRES_MIN_LETTERS = 4;

/**
 * Folds ktiv malei / ktiv chaser (plene vs defective spelling) so "הָאַשְׁמֹרֶת" matches "האשמורת":
 * doubled internal וו/יי collapse to one letter, and on words of 4+ letters every internal ו/י
 * (not the first or last letter) is dropped. First and last letters are never touched, so a
 * prefix ו- or a suffix -י/-ו is still a real difference, and short words (לו/לא) stay exact.
 */
export function foldMatres(letters: string): string {
  if (letters.length < 3) return letters;
  const first = letters[0]!;
  const last = letters[letters.length - 1]!;
  let inner = letters.slice(1, -1).replace(/וו/g, 'ו').replace(/יי/g, 'י');
  if (inner.length + 2 >= MATRES_MIN_LETTERS) inner = inner.replace(/[וי]/g, '');
  return first + inner + last;
}

export function normalizeHebrewWord(word: string): string {
  if (BRACKETED_MARKER.test(word)) return '';
  const letters = word
    .normalize('NFC')
    .replace(MARKS, '')
    .replace(PUNCT, '')
    .replace(/[ךםןףץ]/g, (c) => FINALS[c]!)
    .toLowerCase();
  return /^[\u05D0-\u05EA]+$/.test(letters) ? foldMatres(letters) : letters;
}

/** Splits plain text into word tokens with their character offsets. */
export function tokenizeWords(text: string): WordToken[] {
  const tokens: WordToken[] = [];
  let i = 0;
  while (i < text.length) {
    while (i < text.length && SEPARATOR.test(text[i]!)) i++;
    if (i >= text.length) break;
    const start = i;
    while (i < text.length && !SEPARATOR.test(text[i]!)) i++;
    const raw = text.slice(start, i);
    tokens.push({ start, end: i, raw, norm: normalizeHebrewWord(raw) });
  }
  return tokens;
}

/**
 * Longest common subsequence over two lists of normalized words. Returns, for each side, which
 * positions are part of the common subsequence. Empty strings never match (and are never counted).
 */
export function lcsMatch(a: string[], b: string[]): { aMatched: boolean[]; bMatched: boolean[]; common: number; pairs: [number, number][] } {
  const n = a.length;
  const m = b.length;
  // Rolling DP table stored as rows of Uint16 (passages are a few hundred words at most).
  const dp: Uint16Array[] = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) {
    const row = dp[i]!;
    const next = dp[i + 1]!;
    for (let j = m - 1; j >= 0; j--) {
      row[j] = a[i] !== '' && a[i] === b[j] ? next[j + 1]! + 1 : Math.max(next[j]!, row[j + 1]!);
    }
  }
  const aMatched = new Array<boolean>(n).fill(false);
  const bMatched = new Array<boolean>(m).fill(false);
  const pairs: [number, number][] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] !== '' && a[i] === b[j]) {
      aMatched[i] = true;
      bMatched[j] = true;
      pairs.push([i, j]);
      i++;
      j++;
    } else if (dp[i + 1]![j]! >= dp[i]![j + 1]!) i++;
    else j++;
  }
  return { aMatched, bMatched, common: dp[0]![0]!, pairs };
}

/**
 * Matched words that belong to a shared phrase: a run of 2+ matches adjacent in BOTH sequences
 * (ignoring tokens that never count, such as punctuation or bracketed markers, between them).
 */
export function phraseWords(pairs: [number, number][], aCounts: boolean[], bCounts: boolean[]): number {
  // Position of each counting token among counting tokens only, so "word , word" stays adjacent.
  const rank = (counts: boolean[]) => {
    const r = new Int32Array(counts.length);
    let k = 0;
    counts.forEach((c, i) => (r[i] = c ? k++ : -1));
    return r;
  };
  const ra = rank(aCounts);
  const rb = rank(bCounts);
  const adjacent = (p: [number, number], q: [number, number]) => ra[q[0]]! - ra[p[0]]! === 1 && rb[q[1]]! - rb[p[1]]! === 1;
  let n = 0;
  pairs.forEach((p, k) => {
    const prev = k > 0 && adjacent(pairs[k - 1]!, p);
    const next = k + 1 < pairs.length && adjacent(p, pairs[k + 1]!);
    if (prev || next) n++;
  });
  return n;
}

export interface LineMarks {
  /** Tokens of this line, in order. */
  tokens: WordToken[];
  /** Same length as tokens: true = word is unique to this side (highlight it). */
  unique: boolean[];
}

export interface HebrewDiffResult {
  a: LineMarks[];
  b: LineMarks[];
  /** Words that count on each side (punctuation-only tokens and markers excluded). */
  wordsA: number;
  wordsB: number;
  /** Words in the longest common subsequence. */
  common: number;
  /** Common words that sit inside shared phrases (runs of 2+ consecutive matched words). */
  phrase: number;
  /**
   * Verbal overlap: phrase / min(wordsA, wordsB) — how much of the shorter passage is shared as
   * running text. (When the shorter side has fewer than 3 words, common / min is used instead.)
   */
  overlap: number;
  /** Overlap below the threshold: show the "mostly thematic" note instead of highlights. */
  lowOverlap: boolean;
}

/**
 * Compares two passages, each given as plain-text lines (several Talmud lines or snippet lines).
 * Words are matched across line boundaries; marks come back per line.
 */
export function diffHebrewLines(aLines: string[], bLines: string[], threshold = LOW_OVERLAP_THRESHOLD): HebrewDiffResult {
  const aTok = aLines.map(tokenizeWords);
  const bTok = bLines.map(tokenizeWords);
  const flatA = aTok.flat();
  const flatB = bTok.flat();
  const { aMatched, bMatched, common, pairs } = lcsMatch(
    flatA.map((t) => t.norm),
    flatB.map((t) => t.norm),
  );
  const aCounts = flatA.map((t) => t.norm !== '');
  const bCounts = flatB.map((t) => t.norm !== '');
  const wordsA = aCounts.filter(Boolean).length;
  const wordsB = bCounts.filter(Boolean).length;
  const phrase = phraseWords(pairs, aCounts, bCounts);
  const shorter = Math.min(wordsA, wordsB);
  const overlap = shorter === 0 ? 0 : (shorter < 3 ? common : phrase) / shorter;
  const lowOverlap = overlap < threshold;

  const split = (lines: WordToken[][], matched: boolean[]): LineMarks[] => {
    let k = 0;
    return lines.map((tokens) => ({
      tokens,
      unique: tokens.map((t) => {
        const isUnique = !lowOverlap && t.norm !== '' && !matched[k];
        k++;
        return isUnique;
      }),
    }));
  };
  return { a: split(aTok, aMatched), b: split(bTok, bMatched), wordsA, wordsB, common, phrase, overlap, lowOverlap };
}

/**
 * For rendering: one entry per character of `text`, giving the index of the word token the
 * character belongs to, or -1 for separators. Lets the UI wrap word fragments that are split
 * across <b>/<i> tags without re-tokenizing differently from the diff.
 */
export function wordIndexByChar(text: string, tokens: WordToken[]): Int32Array {
  const map = new Int32Array(text.length).fill(-1);
  tokens.forEach((t, w) => map.fill(w, t.start, t.end));
  return map;
}
