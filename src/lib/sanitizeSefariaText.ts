// Shared pure Hebrew + English Sefaria sanitizer (D-012, D-028).
// Used by both the build-time pipeline (scripts/cleanText.ts) and the browser live client
// (src/lib/sefariaLiveClient.ts). Zero Node or DOM/window dependencies.
//
// Sefaria markup handled:
//   - Footnotes: <sup class="footnote-marker">7</sup><i class="footnote">…</i>  (also <sup>*</sup><i class="footnote">)
//     Footnote bodies can contain nested <i>, <a class="refLink">, <small> — deleted together with their contents.
//   - Empty overlay markers: <i data-overlay="Vilna Pages" data-value="1a"></i> (Yerushalmi Hebrew),
//     <i data-commentator="Variants" …></i> (Lieberman Tosefta Hebrew) — deleted.
//   - Presentation wrappers: <big>, <small>, <span>, <a>, <u>, plain <sup> — unwrapped (text kept).
//   - Editorial angle brackets that are NOT tags, e.g. "<as it is written…>" in the Sefaria Midrash Rabbah —
//     kept as literal text (escaped), never parsed as tags.
//   - A Davidson typo "<strong>MISHNA:<strong>" — a repeated <strong>/<b> opener is treated as its closer.
//
// Output contains only <b>, <i>, <em>, <strong>, <br> (the UI's DOMPurify allow-list).

const KNOWN_TAGS = new Set([
  'a', 'b', 'big', 'br', 'div', 'em', 'font', 'i', 'p', 'small', 'span', 'strong', 'sub', 'sup', 'u',
]);
const KEPT_TAGS = new Set(['b', 'i', 'em', 'strong']);
const HEBREW_KEPT_TAGS = new Set(['i', 'em']);
const VOID_TAGS = new Set(['br']);
/** Tags where a repeated opener is a typo for the closer. */
const NON_NESTING = new Set(['b', 'strong']);

type Node = TextNode | ElementNode;
interface TextNode {
  type: 'text';
  value: string;
}
interface ElementNode {
  type: 'el';
  name: string;
  attrs: string;
  children: Node[];
}

const TAG_RE = /<(\/?)([a-zA-Z][a-zA-Z0-9]*)((?:\s[^<>]*)?)\s*(\/?)>/g;

/** Only accept real markup: known tag names with empty or attribute-shaped attribute strings. */
function isRealTag(name: string, attrs: string, closing: boolean): boolean {
  if (!KNOWN_TAGS.has(name)) return false;
  if (closing || attrs.trim() === '') return true;
  if (name === 'a') return /\b(href|class|data-[\w-]+)\s*=/.test(attrs);
  return /^\s+[\w-]+\s*=/.test(attrs);
}

function parse(html: string): ElementNode {
  const root: ElementNode = { type: 'el', name: '#root', attrs: '', children: [] };
  const stack: ElementNode[] = [root];
  const top = () => stack[stack.length - 1]!;
  let last = 0;
  const pushText = (value: string) => {
    if (value) top().children.push({ type: 'text', value });
  };

  for (const m of html.matchAll(TAG_RE)) {
    const [whole, slash, rawName, attrs = '', selfClose] = m;
    const name = rawName!.toLowerCase();
    const closing = slash === '/';
    if (!isRealTag(name, attrs, closing)) continue; // leave as literal text
    pushText(html.slice(last, m.index));
    last = m.index! + whole.length;

    if (closing) {
      const idx = stack.map((n) => n.name).lastIndexOf(name);
      if (idx > 0) stack.length = idx; // pop through the matching opener; stray closers are ignored
      continue;
    }
    if (NON_NESTING.has(name) && top().name === name && attrs.trim() === '') {
      stack.pop(); // "<strong>MISHNA:<strong>" typo
      continue;
    }
    const el: ElementNode = { type: 'el', name, attrs, children: [] };
    top().children.push(el);
    if (!VOID_TAGS.has(name) && selfClose !== '/') stack.push(el);
  }
  pushText(html.slice(last));
  return root;
}

const hasClass = (el: ElementNode, cls: string) =>
  new RegExp(`class\\s*=\\s*"[^"]*\\b${cls}\\b`).test(el.attrs);

const isFootnoteBody = (n: Node | undefined): boolean =>
  n?.type === 'el' && n.name === 'i' && hasClass(n, 'footnote');

/** Escape literal text: keep existing entities, escape bare & < >. */
function escapeText(s: string): string {
  return s
    .replace(/&(?!(?:[a-zA-Z][a-zA-Z0-9]*|#\d+|#x[0-9a-fA-F]+);)/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function serialize(nodes: Node[], stripBold = false): string {
  const kept = stripBold ? HEBREW_KEPT_TAGS : KEPT_TAGS;
  let out = '';
  nodes.forEach((n, i) => {
    if (n.type === 'text') {
      out += escapeText(n.value);
      return;
    }
    // Footnote body: delete with all of its contents.
    if (isFootnoteBody(n)) return;
    // Footnote marker: any <sup> immediately followed by a footnote body.
    if (n.name === 'sup' && isFootnoteBody(nodes[i + 1])) return;
    // Empty data markers (Vilna/Venice overlays, Lieberman variant anchors).
    if (/\bdata-(overlay|commentator)\s*=/.test(n.attrs)) return;
    if (n.name === 'br') {
      out += '<br>';
      return;
    }
    const inner = serialize(n.children, stripBold);
    if (kept.has(n.name)) {
      out += inner.trim() === '' ? inner : `<${n.name}>${inner}</${n.name}>`;
    } else {
      out += inner; // unwrap presentation wrappers
    }
  });
  return out;
}

function finalizeClean(s: string): string {
  s = s.replace(/[\u00a0\s]+/g, ' ');
  s = s.replace(/\s*<br>\s*/g, '<br>').replace(/(<br>){3,}/g, '<br><br>');
  s = s.replace(/^(\s|<br>)+|(\s|<br>)+$/g, '');
  // Drop empty formatting pairs left behind after deletions, e.g. "<i> </i>".
  s = s.replace(/<(b|i|em|strong)>\s*<\/\1>/g, ' ').replace(/ {2,}/g, ' ').trim();
  return s;
}

/** Clean one Sefaria HTML string (keeping <b>/<strong> for English Davidson literal emphasis). Returns '' for null/empty input. */
export function cleanText(html: unknown): string {
  if (typeof html !== 'string' || html.trim() === '') return '';
  return finalizeClean(serialize(parse(html).children, false));
}

/** Clean one Hebrew/Aramaic Sefaria HTML string, unwrapping <b>/<strong> so Hebrew never renders bold. */
export function cleanHebrewText(html: unknown): string {
  if (typeof html !== 'string' || html.trim() === '') return '';
  return finalizeClean(serialize(parse(html).children, true));
}

const ENTITY_MAP: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

/** Visible text only (tags removed, common entities decoded) — for emptiness and marker checks. */
export function plainText(cleaned: string): string {
  return cleaned
    .replace(/<[^>]+>/g, ' ')
    .replace(/&(#\d+|#x[0-9a-fA-F]+|[a-zA-Z]+);/g, (m, e: string) => {
      if (e.startsWith('#x')) return String.fromCodePoint(parseInt(e.slice(2), 16));
      if (e.startsWith('#')) return String.fromCodePoint(parseInt(e.slice(1), 10));
      return ENTITY_MAP[e] ?? m;
    })
    .replace(/\s+/g, ' ')
    .trim();
}

/** Hebrew text with nikud/cantillation removed, for marker detection ("הדרן", "משנה"). */
export function stripNikud(s: string): string {
  return s.replace(/[\u0591-\u05c7]/g, '');
}

export const isBlank = (cleaned: string | null | undefined): boolean =>
  !cleaned || plainText(cleaned) === '';

/** Detects Hebrew chapter-closing Hadran lines (D-015). */
export const isHadran = (cleanedHe: string): boolean =>
  /^הדרן\s+עלך/.test(stripNikud(plainText(cleanedHe)));

/**
 * Infers `isMishnah` display cues for live-fetched sections only (when link-graph data is absent, D-028).
 * Curated Berakhot continues to derive `isMishnah` strictly via SharedMishnahStrategy (D-011, D-016).
 */
export function inferLiveMishnahFlags(
  talmud: 'bavli' | 'yerushalmi',
  segments: readonly { he: string; en: string | null }[],
): boolean[] {
  let inBlock = false;
  return segments.map((seg) => {
    const he = stripNikud(plainText(seg.he));
    if (isHadran(seg.he)) {
      inBlock = false;
      return false;
    }
    if (talmud === 'yerushalmi') {
      if (/^משנה(?=[:\s]|$)/.test(he)) inBlock = true;
      else if (/^הלכה(?=[:\s]|$)/.test(he)) inBlock = false;
      return inBlock;
    }
    const en = plainText(seg.en ?? '');
    if (/^מתני[׳']/.test(he) || /^MISHNAH?:/i.test(en)) inBlock = true;
    else if (/^גמ[׳']/.test(he) || /^GEMARA:/i.test(en)) inBlock = false;
    return inBlock;
  });
}
