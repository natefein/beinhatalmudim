// Shared Hebrew scoring helpers for the read-only audit scripts (resolve-yefeh-einayim, score-mesorat-hashas).
// Built on src/core/hebrewDiff.ts; nothing here is used by the app.

import { lcsMatch, normalizeHebrewWord, phraseWords, tokenizeWords } from '../../src/core/hebrewDiff';

/** Strip tags, keep line breaks. */
export const plain = (html: string) => html.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '');

export const STOP = new Set(
  ['אמר', 'רבי', 'רב', 'בן', 'בר', 'את', 'על', 'אל', 'לא', 'כי', 'הוא', 'זה', 'כל', 'מה', 'מי', 'של', 'אם', 'או', 'גם'].map(normalizeHebrewWord),
);
export const contentWords = (text: string) => new Set(tokenizeWords(plain(text)).map((t) => t.norm).filter((w) => w.length >= 2 && !STOP.has(w)));

/** Attribution boilerplate never counts toward phraseOverlap: a chain that opens with an attribution verb
 *  (אמר / ואמר / דאמר / משום / בשם / תניא …) together with the titled names that follow it, as in
 *  "אמר רבי שמעון בן לקיש" or "אמר רבי זריקא אמר רבי אמי", plus "רבי X אומר" and "תנו רבנן".
 *  Names in narrative ("רבי יוחנן חלש", "סלק רבי חנינא") are kept: there they are the content. */
const ATTRIB_VERBS = new Set(['אמר', 'ואמר', 'דאמר', 'אמרי', 'ואמרי', 'משום', 'בשם', 'תניא', 'דתניא', 'תנא', 'איתמר'].map(normalizeHebrewWord));
const TITLES = new Set(['רבי', 'ורבי', 'דרבי', 'רב', 'ורב', 'דרב', 'רבן', 'בן', 'בר'].map(normalizeHebrewWord));
const SAYS = normalizeHebrewWord('אומר');
const TANU = [normalizeHebrewWord('תנו'), normalizeHebrewWord('רבנן')] as const;
export function contentSequence(text: string): string[] {
  const n = tokenizeWords(plain(text)).map((t) => t.norm).filter(Boolean);
  const drop = new Array<boolean>(n.length).fill(false);
  /** Mark a run of title + name pairs starting at i; returns the index after it. */
  const titled = (i: number) => {
    let k = i;
    while (k + 1 < n.length && TITLES.has(n[k]!)) {
      drop[k] = drop[k + 1] = true;
      k += 2;
    }
    return k;
  };
  for (let i = 0; i < n.length; i++) {
    if (ATTRIB_VERBS.has(n[i]!)) {
      drop[i] = true;
      titled(i + 1);
    } else if (n[i] === TANU[0] && n[i + 1] === TANU[1]) {
      drop[i] = drop[i + 1] = true;
    } else if (TITLES.has(n[i]!)) {
      const after = (() => {
        let k = i;
        while (k + 1 < n.length && TITLES.has(n[k]!)) k += 2;
        return k;
      })();
      if (n[after] === SAYS) {
        titled(i);
        drop[after] = true;
      }
    }
  }
  return n.filter((_, i) => !drop[i]);
}
/** diffHebrewLines' overlap measure (phrase words ÷ shorter side), on boilerplate-free sequences. */
export function contentPhraseOverlap(a: string[], b: string[]): number {
  const { common, pairs } = lcsMatch(a, b);
  const phrase = phraseWords(pairs, a.map(() => true), b.map(() => true));
  const shorter = Math.min(a.length, b.length);
  return shorter === 0 ? 0 : (shorter < 3 ? common : phrase) / shorter;
}


/** ~24 words around the first run of 2+ matched words (falls back to the start). */
export function snippet(lines: { tokens: { raw: string }[]; unique: boolean[] }[]): string {
  const toks = lines.flatMap((l) => l.tokens.map((t, i) => ({ raw: t.raw, matched: !l.unique[i] })));
  let at = toks.findIndex((t, i) => t.matched && toks[i + 1]?.matched);
  if (at < 0) at = 0;
  const from = Math.max(0, at - 6);
  const s = toks.slice(from, from + 24).map((t) => t.raw).join(' ');
  return `${from > 0 ? '… ' : ''}${s}${from + 24 < toks.length ? ' …' : ''}`;
}

