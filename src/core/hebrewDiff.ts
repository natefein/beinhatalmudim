// Hebrew-aware word-level diff (D-020, refined in D-039). Pure and offline: no DOM, no network.
//
// Pipeline scoring helpers (`normalizeHebrewWord`, `foldMatres`, `lcsMatch`) remain intact for
// offline citation/alignment scoring. Reader diffing (`diffHebrewLines`) uses `normalizeDiffWord`
// + `diffTokensMatch` (exact stems + leading conjunction ו- only, preserving orthographic/spelling
// variants) and `alignDiffTokens` (contiguity-weighted phrase-anchored DP + orphan function/title
// guard + ±4 local clause transposition), pointing back at the ORIGINAL vocalized characters.

/**
 * Default verbal-overlap share below which a pair is treated as sharing too few words to compare.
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

/**
 * Reader-diff word normalizer (D-039): strips cantillation, niqqud, punctuation, and bracketed
 * editorial markers, and folds final letters (ךםןףץ → כמנפצ), WITHOUT folding internal matres
 * lectionis. Genuine orthographic/spelling variants (לעוזיהו vs לעוזיה, ספירו vs ספרו, חייא vs
 * חיא, plene vs defective) stay distinct so the reader highlights them.
 */
export function normalizeDiffWord(word: string): string {
  if (BRACKETED_MARKER.test(word)) return '';
  return word
    .normalize('NFC')
    .replace(MARKS, '')
    .replace(PUNCT, '')
    .replace(/[ךםןףץ]/g, (c) => FINALS[c]!)
    .toLowerCase();
}

/**
 * Reader-diff token equivalence (D-039): exact match OR leading conjunction ו- on an otherwise
 * identical stem of length ≥ 2 (including double-waw before a waw-initial stem such as וורבי ↔
 * ורבי / וותיקין ↔ ותיקין). Does NOT fold spelling/orthographic variants or strip other prefixes
 * (ש-, ד-, ה-, ב-, ל-, מ-, כ-).
 */
export function diffTokensMatch(a: string, b: string): boolean {
  if (!a || !b) return false;
  if (a === b) return true;
  if (a.length === b.length + 1 && a[0] === 'ו' && b.length >= 2 && a.slice(1) === b) return true;
  if (b.length === a.length + 1 && b[0] === 'ו' && a.length >= 2 && b.slice(1) === a) return true;
  return false;
}

const DIFF_STOP_RAW = [
  'רבי',
  'רב',
  'רבן',
  'אמר',
  'אומרים',
  'אומר',
  'בן',
  'בר',
  'ברבי',
  'לו',
  'לה',
  'לא',
  'על',
  'של',
  'את',
  'כל',
] as const;

const DIFF_STOP_SET = new Set<string>(DIFF_STOP_RAW.map(normalizeDiffWord));

/** True if a normalized diff token is a high-frequency title/function stop-word (or its ו- form). */
export function isDiffStopToken(norm: string): boolean {
  if (!norm) return false;
  if (DIFF_STOP_SET.has(norm)) return true;
  if (norm.length >= 3 && norm[0] === 'ו' && DIFF_STOP_SET.has(norm.slice(1))) return true;
  return false;
}

const CONTIGUITY_BONUS = 0.65;
const PROXIMITY_WEIGHT = 0.02;
const ORPHAN_GAP = 6;
const TRANSPOSITION_WINDOW = 4;

/**
 * Phrase-anchored, contiguity-weighted word alignment for reader diffing (D-039):
 *  1. Two-state DP over counting tokens (`match` vs `skip`) rewarding contiguous diagonal runs
 *     (+0.65 per consecutive matched token) and subtle positional proximity (~0.02), so common
 *     words like רבי or אמר stay anchored inside contiguous phrases (אמר רבי חייא) instead of
 *     being stolen across distant clauses.
 *  2. Orphan function/title guard: unmatches isolated singleton stop-words (`runLength === 1`)
 *     separated by ≥ 6 unmatched tokens from nearest aligned neighbors when neither adjacent
 *     token aligns.
 *  3. Local clause transposition pass (±4 tokens): pairs unique 1-to-1 unmatched content words
 *     (length ≥ 3, non-stop) sitting within ±4 counting tokens of a shared aligned anchor
 *     (e.g. "יותם לא היה לו" vs "שלא היה לו יותם").
 */
export function alignDiffTokens(
  a: string[],
  b: string[],
): {
  aMatched: boolean[];
  bMatched: boolean[];
  common: number;
  /** Strictly monotonic aligned pairs in original token coordinates (used by `phraseWords`). */
  pairs: [number, number][];
  /** Locally transposed 1-to-1 content-word pairs in original token coordinates. */
  transposed: [number, number][];
} {
  const aOrigIdx: number[] = [];
  const aC: string[] = [];
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== '') {
      aOrigIdx.push(i);
      aC.push(a[i]!);
    }
  }
  const bOrigIdx: number[] = [];
  const bC: string[] = [];
  for (let j = 0; j < b.length; j++) {
    if (b[j] !== '') {
      bOrigIdx.push(j);
      bC.push(b[j]!);
    }
  }

  const N = aC.length;
  const M = bC.length;
  const aMatched = new Array<boolean>(a.length).fill(false);
  const bMatched = new Array<boolean>(b.length).fill(false);
  if (N === 0 || M === 0) {
    return { aMatched, bMatched, common: 0, pairs: [], transposed: [] };
  }

  // 1. Contiguity-weighted 2-state DP (rolling rows + compact backpointer tables).
  const stride = M + 1;
  const NEG_INF = -1e12;
  let prevBest = new Float64Array(stride);
  let currBest = new Float64Array(stride);
  let prevDiag = new Float64Array(stride).fill(NEG_INF);
  let currDiag = new Float64Array(stride).fill(NEG_INF);

  const bestChoice = new Uint8Array((N + 1) * stride); // 0 = match, 1 = skipA, 2 = skipB
  const diagExtends = new Uint8Array((N + 1) * stride); // 1 = extends prevDiag, 0 = starts from prevBest

  for (let i = 1; i <= N; i++) {
    const rowOff = i * stride;
    const posA = (i - 0.5) / N;
    currBest[0] = 0;
    currDiag[0] = NEG_INF;
    bestChoice[rowOff] = 1;

    for (let j = 1; j <= M; j++) {
      const idx = rowOff + j;
      let matchScore = NEG_INF;
      if (diffTokensMatch(aC[i - 1]!, bC[j - 1]!)) {
        const posB = (j - 0.5) / M;
        const prox = PROXIMITY_WEIGHT * (1 - Math.abs(posA - posB));
        const fromBest = prevBest[j - 1]! + 1.0 + prox;
        const fromDiag = prevDiag[j - 1]! > NEG_INF / 2 ? prevDiag[j - 1]! + 1.0 + CONTIGUITY_BONUS + prox : NEG_INF;
        if (fromDiag >= fromBest) {
          matchScore = fromDiag;
          diagExtends[idx] = 1;
        } else {
          matchScore = fromBest;
          diagExtends[idx] = 0;
        }
      }
      currDiag[j] = matchScore;

      const skipA = prevBest[j]!;
      const skipB = currBest[j - 1]!;
      if (matchScore >= skipA && matchScore >= skipB) {
        currBest[j] = matchScore;
        bestChoice[idx] = 0;
      } else if (skipA >= skipB) {
        currBest[j] = skipA;
        bestChoice[idx] = 1;
      } else {
        currBest[j] = skipB;
        bestChoice[idx] = 2;
      }
    }

    const tmpBest = prevBest;
    prevBest = currBest;
    currBest = tmpBest;
    const tmpDiag = prevDiag;
    prevDiag = currDiag;
    currDiag = tmpDiag;
  }

  // Backtrack from (N, M).
  let compactPairs: [number, number][] = [];
  let bi = N;
  let bj = M;
  let inDiag = false;
  while (bi > 0 && bj > 0) {
    const idx = bi * stride + bj;
    if (inDiag) {
      compactPairs.push([bi - 1, bj - 1]);
      inDiag = diagExtends[idx] === 1;
      bi--;
      bj--;
    } else {
      const choice = bestChoice[idx];
      if (choice === 0) {
        inDiag = true;
      } else if (choice === 1) {
        bi--;
      } else {
        bj--;
      }
    }
  }
  compactPairs.reverse();

  // 2. Orphan function/title guard: unmatch isolated singleton stop-words across large gaps (≥ 6).
  for (let pass = 0; pass < 8 && compactPairs.length > 0; pass++) {
    const len = compactPairs.length;
    const kept: [number, number][] = [];
    for (let k = 0; k < len; k++) {
      const [ci, cj] = compactPairs[k]!;
      const prev = k > 0 ? compactPairs[k - 1]! : null;
      const next = k + 1 < len ? compactPairs[k + 1]! : null;

      const inRun =
        (prev !== null && ci === prev[0] + 1 && cj === prev[1] + 1) ||
        (next !== null && next[0] === ci + 1 && next[1] === cj + 1);
      if (inRun || (!isDiffStopToken(aC[ci]!) && !isDiffStopToken(bC[cj]!))) {
        kept.push([ci, cj]);
        continue;
      }

      const adjAligned =
        (prev !== null && (ci - prev[0] === 1 || cj - prev[1] === 1)) ||
        (next !== null && (next[0] - ci === 1 || next[1] - cj === 1));
      if (adjAligned) {
        kept.push([ci, cj]);
        continue;
      }

      let isOrphan = false;
      if (len === 1) {
        isOrphan = Math.max(N - 1, M - 1) >= ORPHAN_GAP;
      } else if (prev === null) {
        const rightGap = Math.max(next![0] - ci - 1, next![1] - cj - 1);
        isOrphan = rightGap >= ORPHAN_GAP;
      } else if (next === null) {
        const leftGap = Math.max(ci - prev[0] - 1, cj - prev[1] - 1);
        isOrphan = leftGap >= ORPHAN_GAP;
      } else {
        const leftGap = Math.max(ci - prev[0] - 1, cj - prev[1] - 1);
        const rightGap = Math.max(next[0] - ci - 1, next[1] - cj - 1);
        isOrphan = Math.min(leftGap, rightGap) >= ORPHAN_GAP;
      }

      if (!isOrphan) kept.push([ci, cj]);
    }
    if (kept.length === len) break;
    compactPairs = kept;
  }

  // 3. Local clause transposition pass (±4 counting tokens around a shared aligned anchor).
  const aUsed = new Uint8Array(N);
  const bUsed = new Uint8Array(M);
  for (const [ci, cj] of compactPairs) {
    aUsed[ci] = 1;
    bUsed[cj] = 1;
  }

  const candA: number[] = [];
  for (let i = 0; i < N; i++) {
    if (!aUsed[i] && aC[i]!.length >= 3 && !isDiffStopToken(aC[i]!)) candA.push(i);
  }
  const candB: number[] = [];
  for (let j = 0; j < M; j++) {
    if (!bUsed[j] && bC[j]!.length >= 3 && !isDiffStopToken(bC[j]!)) candB.push(j);
  }

  const edgesA = new Map<number, number[]>();
  const edgesB = new Map<number, number[]>();
  if (candA.length > 0 && candB.length > 0 && compactPairs.length > 0) {
    for (const ci of candA) {
      for (const cj of candB) {
        if (!diffTokensMatch(aC[ci]!, bC[cj]!)) continue;
        let sharesLocalAnchor = false;
        for (const [ai, aj] of compactPairs) {
          if (Math.abs(ci - ai) <= TRANSPOSITION_WINDOW && Math.abs(cj - aj) <= TRANSPOSITION_WINDOW) {
            sharesLocalAnchor = true;
            break;
          }
        }
        if (!sharesLocalAnchor) continue;
        const listA = edgesA.get(ci);
        if (listA) listA.push(cj);
        else edgesA.set(ci, [cj]);
        const listB = edgesB.get(cj);
        if (listB) listB.push(ci);
        else edgesB.set(cj, [ci]);
      }
    }
  }

  const transposed: [number, number][] = [];
  for (const [ci, js] of edgesA) {
    if (js.length !== 1) continue;
    const cj = js[0]!;
    if ((edgesB.get(cj)?.length ?? 0) !== 1) continue;
    transposed.push([aOrigIdx[ci]!, bOrigIdx[cj]!]);
    aMatched[aOrigIdx[ci]!] = true;
    bMatched[bOrigIdx[cj]!] = true;
  }

  const pairs: [number, number][] = compactPairs.map(([ci, cj]) => {
    const oi = aOrigIdx[ci]!;
    const oj = bOrigIdx[cj]!;
    aMatched[oi] = true;
    bMatched[oj] = true;
    return [oi, oj];
  });

  return {
    aMatched,
    bMatched,
    common: pairs.length + transposed.length,
    pairs,
    transposed,
  };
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
  /** Overlap below the threshold: show the "few words in common" line instead of highlights. */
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
  const aNorms = flatA.map((t) => normalizeDiffWord(t.raw));
  const bNorms = flatB.map((t) => normalizeDiffWord(t.raw));
  const { aMatched, bMatched, common, pairs } = alignDiffTokens(aNorms, bNorms);
  const aCounts = aNorms.map((n) => n !== '');
  const bCounts = bNorms.map((n) => n !== '');
  const wordsA = aCounts.filter(Boolean).length;
  const wordsB = bCounts.filter(Boolean).length;
  const phrase = phraseWords(pairs, aCounts, bCounts);
  const shorter = Math.min(wordsA, wordsB);
  const overlap = shorter === 0 ? 0 : (shorter < 3 ? common : phrase) / shorter;
  const lowOverlap = overlap < threshold;

  const split = (lines: WordToken[][], norms: string[], matched: boolean[]): LineMarks[] => {
    let k = 0;
    return lines.map((tokens) => ({
      tokens,
      unique: tokens.map(() => {
        const isUnique = !lowOverlap && norms[k] !== '' && !matched[k];
        k++;
        return isUnique;
      }),
    }));
  };
  return { a: split(aTok, aNorms, aMatched), b: split(bTok, bNorms, bMatched), wordsA, wordsB, common, phrase, overlap, lowOverlap };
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
