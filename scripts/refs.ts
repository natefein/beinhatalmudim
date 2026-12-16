// Reference parsing and range arithmetic for Bavli Berakhot and Yerushalmi Berakhot.
// Converts Sefaria refs (single lines, ranges, cross-section ranges, whole sections) into
// per-section RefRange pieces that the margin rail can anchor (D-008, D-016).

import type { RefRange, Talmud } from '../src/core/types';

export interface TalmudCorpus {
  talmud: Talmud;
  /** Sefaria book title used in segment refs (e.g. "Berakhot", "Shabbat", "Jerusalem Talmud Sukkah"). */
  book: string;
  /** Section ids in reading order ("2a", "2b", … / "1:1", "1:2", …). */
  order: string[];
  /** Number of segments in each section. */
  lengths: Map<string, number>;
}

interface Pos {
  section: string;
  seg: number | null;
}
export interface TalmudSpan {
  start: Pos;
  end: Pos;
}

const BAVLI_PREFIX = 'Berakhot ';
const YER_PREFIX = 'Jerusalem Talmud Berakhot ';

export function isBavliRef(ref: string, book = 'Berakhot'): boolean {
  const escaped = book.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`^${escaped} \\d+(?:[ab](?::|$|-)|$|-\\d+$)`).test(ref);
}
export function isYerushalmiRef(ref: string, book = 'Jerusalem Talmud Berakhot'): boolean {
  return ref.startsWith(`${book} `);
}

/** Parses a Talmud ref into start/end positions. Returns null for refs outside the corpus or malformed. */
export function parseTalmudRef(corpus: TalmudCorpus, ref: string): TalmudSpan | null {
  const span = corpus.talmud === 'bavli' ? parseBavli(corpus, ref) : parseYerushalmi(corpus, ref);
  if (!span) return null;
  for (const p of [span.start, span.end]) {
    const len = corpus.lengths.get(p.section);
    if (len === undefined) return null;
    if (p.seg !== null && (p.seg < 1 || p.seg > len)) return null;
  }
  if (corpus.order.indexOf(span.end.section) < corpus.order.indexOf(span.start.section)) return null;
  return span;
}

function parseBavli(corpus: TalmudCorpus, ref: string): TalmudSpan | null {
  const prefix = `${corpus.book} `;
  if (!ref.startsWith(prefix)) return null;
  const [startStr, endStr, extra] = ref.slice(prefix.length).split('-');
  if (extra !== undefined || !startStr) return null;
  // Whole daf ("Berakhot 30" = 30a-30b) or a range of whole dapim ("Berakhot 30-31").
  const daf = startStr.match(/^(\d+)$/);
  if (daf) {
    const endDaf = endStr === undefined ? daf[1] : endStr.match(/^(\d+)$/)?.[1];
    if (!endDaf) return null;
    return { start: { section: `${daf[1]}a`, seg: null }, end: { section: `${endDaf}b`, seg: null } };
  }
  const s = startStr.match(/^(\d+[ab])(?::(\d+))?$/);
  if (!s) return null;
  const start: Pos = { section: s[1]!, seg: s[2] ? Number(s[2]) : null };
  if (endStr === undefined) return { start, end: { ...start } };
  let m: RegExpMatchArray | null;
  if ((m = endStr.match(/^(\d+[ab]):(\d+)$/))) return { start, end: { section: m[1]!, seg: Number(m[2]) } };
  if ((m = endStr.match(/^(\d+)$/)) && start.seg !== null) return { start, end: { section: start.section, seg: Number(m[1]) } };
  if ((m = endStr.match(/^(\d+[ab])$/))) return { start, end: { section: m[1]!, seg: null } };
  return null;
}

function parseYerushalmi(corpus: TalmudCorpus, ref: string): TalmudSpan | null {
  const prefix = `${corpus.book} `;
  if (!ref.startsWith(prefix)) return null;
  const [startStr, endStr, extra] = ref.slice(prefix.length).split('-');
  if (extra !== undefined || !startStr) return null;
  let m: RegExpMatchArray | null;
  // Whole chapter: "Jerusalem Talmud Berakhot 3"
  if ((m = startStr.match(/^(\d+)$/)) && endStr === undefined) {
    const halakhot = corpus.order.filter((id) => id.startsWith(`${m![1]}:`));
    if (!halakhot.length) return null;
    return { start: { section: halakhot[0]!, seg: null }, end: { section: halakhot.at(-1)!, seg: null } };
  }
  const s = startStr.match(/^(\d+):(\d+)(?::(\d+))?$/);
  if (!s) return null;
  const ch = s[1]!;
  const start: Pos = { section: `${ch}:${s[2]}`, seg: s[3] ? Number(s[3]) : null };
  if (endStr === undefined) return { start, end: { ...start } };
  if (start.seg !== null) {
    if ((m = endStr.match(/^(\d+):(\d+):(\d+)$/))) return { start, end: { section: `${m[1]}:${m[2]}`, seg: Number(m[3]) } };
    if ((m = endStr.match(/^(\d+):(\d+)$/))) return { start, end: { section: `${ch}:${m[1]}`, seg: Number(m[2]) } };
    if ((m = endStr.match(/^(\d+)$/))) return { start, end: { section: start.section, seg: Number(m[1]) } };
  } else {
    if ((m = endStr.match(/^(\d+):(\d+)$/))) return { start, end: { section: `${m[1]}:${m[2]}`, seg: null } };
    if ((m = endStr.match(/^(\d+)$/))) return { start, end: { section: `${ch}:${m[1]}`, seg: null } };
  }
  return null;
}

export function talmudCanonical(corpus: TalmudCorpus, section: string, start: number, end: number): string {
  return `${corpus.book} ${section}:${start}${end !== start ? `-${end}` : ''}`;
}

function piece(corpus: TalmudCorpus, section: string, start: number, end: number): RefRange {
  return {
    corpus: corpus.talmud,
    book: corpus.book,
    sectionId: section,
    startSegment: start,
    endSegment: end,
    canonicalRef: talmudCanonical(corpus, section, start, end),
  };
}

/** Splits a span into one RefRange per section it touches (a cross-section range becomes several pieces). */
export function splitIntoPieces(corpus: TalmudCorpus, span: TalmudSpan): RefRange[] {
  const i0 = corpus.order.indexOf(span.start.section);
  const i1 = corpus.order.indexOf(span.end.section);
  const out: RefRange[] = [];
  for (let i = i0; i <= i1; i++) {
    const section = corpus.order[i]!;
    const len = corpus.lengths.get(section)!;
    const s = i === i0 ? (span.start.seg ?? 1) : 1;
    const e = i === i1 ? (span.end.seg ?? len) : len;
    out.push(piece(corpus, section, s, e));
  }
  return out;
}

/** The first section's piece only — used for link targets, which must live in one section (D-016). */
export function capToFirstSection(corpus: TalmudCorpus, span: TalmudSpan): RefRange {
  return splitIntoPieces(corpus, span)[0]!;
}

export function segmentRefs(r: RefRange): string[] {
  const out: string[] = [];
  for (let i = r.startSegment ?? 1; i <= (r.endSegment ?? r.startSegment ?? 1); i++) {
    out.push(`${r.book} ${r.sectionId}:${i}`);
  }
  return out;
}

/** "Berakhot 2a:1-5" -> https://www.sefaria.org/Berakhot.2a.1-5 ; "Sifra, Emor, Chapter 4 8" -> …/Sifra,_Emor,_Chapter_4.8 */
export function sefariaUrl(ref: string): string {
  const m = ref.match(/^(.*?) (\d+[ab]?(?::\d+)*(?:-\d+[ab]?(?::\d+)*)?)$/);
  const title = m ? m[1]! : ref;
  const address = m ? `.${m[2]!.replace(/:/g, '.')}` : '';
  const encTitle = encodeURIComponent(title.replace(/ /g, '_'))
    .replace(/%2C/g, ',')
    .replace(/%27/g, "'")
    .replace(/%3B/g, ';');
  return `https://www.sefaria.org/${encTitle}${address}`;
}

function shortRef(r: RefRange): string {
  const addr = (s: string) => s.replace(/:/g, '.').replace(/-/g, '_');
  if (r.corpus === 'bavli' && r.book === 'Berakhot') return `b-${addr(r.canonicalRef.slice(BAVLI_PREFIX.length))}`;
  if (r.corpus === 'yerushalmi' && r.book === 'Jerusalem Talmud Berakhot') return `y-${addr(r.canonicalRef.slice(YER_PREFIX.length))}`;
  return addr(r.canonicalRef.toLowerCase())
    .replace(/[^a-z0-9._]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Deterministic, URL-safe parallel id: "p-b-2a.1_5--y-1.1.1" */
export function parallelId(source: RefRange, target: RefRange): string {
  return `p-${shortRef(source)}--${shortRef(target)}`;
}

const hebNum = (n: number): string => {
  const ones = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט'];
  const tens = ['', 'י', 'כ', 'ל', 'מ', 'נ', 'ס', 'ע', 'פ', 'צ'];
  if (n === 15) return 'ט״ו';
  if (n === 16) return 'ט״ז';
  const letters = tens[Math.floor(n / 10)]! + ones[n % 10]!;
  return letters.length > 1 ? `${letters.slice(0, -1)}״${letters.slice(-1)}` : `${letters}׳`;
};

/** "1:2" -> "ירושלמי ברכות א׳:ב׳" */
export function yerushalmiHebrewTitle(sectionId: string): string {
  const [c, h] = sectionId.split(':').map(Number);
  return `ירושלמי ברכות ${hebNum(c!)}:${hebNum(h!)}`;
}

/** Sort key for Bavli amud ids: "2a" < "2b" < "10a". */
export const amudSortKey = (id: string): number =>
  Number(id.slice(0, -1)) * 2 + (id.endsWith('b') ? 1 : 0);
