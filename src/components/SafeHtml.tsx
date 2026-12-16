// The ONLY place that turns stored HTML into DOM (enforced by tests/uiBoundary.test.ts).
// Text is already cleaned at build time (D-012); DOMPurify is the final safety net with a strict allow-list.
//
// SafeDiffHtml (D-020) renders the same sanitized markup as React elements instead of innerHTML, so it
// can wrap individual words in diff highlights while keeping <b>/<strong>/<i>/<em>/<br> intact.

import DOMPurify from 'dompurify';
import { type HTMLAttributes, type ReactNode, createElement } from 'react';

import { tokenizeWords, wordIndexByChar } from '../core/hebrewDiff';

export const ALLOWED_TAGS = ['b', 'i', 'em', 'strong', 'br'];
export const HEBREW_ALLOWED_TAGS = ['i', 'em', 'br'];

export function sanitize(html: string, stripBold = false): string {
  return DOMPurify.sanitize(html, { ALLOWED_TAGS: stripBold ? HEBREW_ALLOWED_TAGS : ALLOWED_TAGS, ALLOWED_ATTR: [] });
}

interface SafeHtmlProps extends Omit<HTMLAttributes<HTMLElement>, 'children' | 'dangerouslySetInnerHTML'> {
  html: string;
  as?: 'div' | 'p' | 'span';
  /** Unwrap <b>/<strong> tags (used for Hebrew text, where emphasis is reserved for Diff/arrival highlights). */
  stripBold?: boolean;
}

export function SafeHtml({ html, as = 'div', stripBold = false, ...rest }: SafeHtmlProps) {
  return createElement(as, { ...rest, dangerouslySetInnerHTML: { __html: sanitize(html, stripBold) } });
}

// ---------------------------------------------------------------- sanitized markup -> tree

type InlineTag = 'b' | 'i' | 'em' | 'strong';
type Piece = { kind: 'text'; text: string } | { kind: 'br' } | { kind: 'tag'; tag: InlineTag; children: Piece[] };

const ENTITY: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const decode = (t: string) =>
  t.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) => {
    if (e[0] === '#') {
      const code = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : m;
    }
    return ENTITY[e.toLowerCase()] ?? m;
  });

/**
 * Parses DOMPurify output. After sanitizing with ALLOWED_TAGS and no attributes, the only markup
 * left is these five bare tags; every other "<" in the text is escaped as &lt;.
 */
function parseSanitized(clean: string): Piece[] {
  const root: Piece[] = [];
  const stack: { tag: InlineTag; children: Piece[] }[] = [];
  const out = () => (stack.length ? stack[stack.length - 1]!.children : root);
  const re = /<(\/?)(b|i|em|strong|br)\s*\/?>/gi;
  let last = 0;
  for (let m = re.exec(clean); m; m = re.exec(clean)) {
    if (m.index > last) out().push({ kind: 'text', text: decode(clean.slice(last, m.index)) });
    last = re.lastIndex;
    const tag = m[2]!.toLowerCase();
    if (tag === 'br') out().push({ kind: 'br' });
    else if (!m[1]) {
      const node = { kind: 'tag' as const, tag: tag as InlineTag, children: [] as Piece[] };
      out().push(node);
      stack.push(node);
    } else {
      const at = stack.map((s) => s.tag).lastIndexOf(tag as InlineTag);
      if (at >= 0) stack.length = at;
    }
  }
  if (last < clean.length) out().push({ kind: 'text', text: decode(clean.slice(last)) });
  return root;
}

function walkText(pieces: Piece[], acc: string[]): void {
  for (const p of pieces) {
    if (p.kind === 'text') acc.push(p.text);
    else if (p.kind === 'br') acc.push('\n');
    else walkText(p.children, acc);
  }
}

/** Plain text of stored HTML exactly as SafeDiffHtml will lay it out (<br> = line break). */
export function plainTextOf(html: string): string {
  const acc: string[] = [];
  walkText(parseSanitized(sanitize(html)), acc);
  return acc.join('');
}

interface SafeDiffHtmlProps extends SafeHtmlProps {
  /** One flag per word token of plainTextOf(html): true = unique to this passage (highlight). */
  unique: readonly boolean[];
}

export function SafeDiffHtml({ html, unique, as = 'div', stripBold = false, ...rest }: SafeDiffHtmlProps) {
  const pieces = parseSanitized(sanitize(html));
  const acc: string[] = [];
  walkText(pieces, acc);
  const text = acc.join('');
  const tokens = tokenizeWords(text);
  const wordAt = wordIndexByChar(text, tokens);
  // A character is highlighted when its word is unique. The space between two highlighted words
  // is highlighted too, so a changed phrase reads as one calm run (never across a line break).
  const markedAt = new Uint8Array(text.length);
  for (let i = 0; i < text.length; i++) {
    const w = wordAt[i]!;
    if (w >= 0) markedAt[i] = unique[w] ? 1 : 0;
  }
  tokens.forEach((t, w) => {
    const next = tokens[w + 1];
    if (next && unique[w] && unique[w + 1] && !text.slice(t.end, next.start).includes('\n')) markedAt.fill(1, t.end, next.start);
  });
  let offset = 0;
  let key = 0;

  const renderText = (t: string): ReactNode[] => {
    const nodes: ReactNode[] = [];
    let runStart = 0;
    const flush = (end: number, marked: boolean) => {
      if (end <= runStart) return;
      const slice = t.slice(runStart, end);
      nodes.push(marked ? createElement('span', { key: key++, className: 'diff-word', 'data-diff': 'unique' }, slice) : slice);
      runStart = end;
    };
    let prevMarked: boolean | null = null;
    for (let i = 0; i < t.length; i++) {
      const marked = markedAt[offset + i] === 1;
      if (prevMarked !== null && marked !== prevMarked) flush(i, prevMarked);
      prevMarked = marked;
    }
    flush(t.length, prevMarked ?? false);
    offset += t.length;
    return nodes;
  };

  const render = (list: Piece[]): ReactNode[] =>
    list.flatMap((p): ReactNode[] => {
      if (p.kind === 'text') return renderText(p.text);
      if (p.kind === 'br') {
        offset += 1;
        return [createElement('br', { key: key++ })];
      }
      if (stripBold && (p.tag === 'b' || p.tag === 'strong')) return render(p.children);
      return [createElement(p.tag, { key: key++ }, ...render(p.children))];
    });

  return createElement(as, rest, ...render(pieces));
}
