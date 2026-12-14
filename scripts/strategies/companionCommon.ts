// Shared logic for the Tosefta and Midrash strategies: gather links whose SOURCE end is in Berakhot,
// resolve each target inside the raw snapshot, and build the companion snippet
// (target passage + 1 line of context, staying inside its section).

import type {
  CompanionCorpus,
  Edition,
  ExternalSnippet,
  ParallelEntry,
  RefRange,
  SnippetSegment,
  Talmud,
} from '../../src/core/types';
import { cleanText, isBlank } from '../cleanText';
import { type RawTextResponse, pickVersion } from '../rawStore';
import { hebrewNumeral } from '../../src/core/hebrewNumerals';
import { parallelId, parseTalmudRef, sefariaUrl, splitIntoPieces } from '../refs';
import type { BuildContext, StrategyOutput } from './strategy.interface';

/** English versions never shown (D-014: machine translation on Tosefta Sanhedrin). */
export const IGNORED_ENGLISH_VERSIONS = ['Google Translate'] as const;
/** Long whole-section targets are shortened in the snippet (D-016). */
export const SNIPPET_MAX_SEGMENTS = 5;
export const SNIPPET_TRUNCATE_TO = 3;

export interface CompanionLink {
  origin: Talmud;
  anchorRef: string;
  ref: string;
  type: string;
  collection: string;
}

/** Chazal anthologies whose Sefaria titles look like "X on Y" but are not commentaries (D-014). */
export const CHAZAL_X_ON_Y = ['Yalkut Shimoni on Torah', 'Yalkut Shimoni on Nach', 'Midrash Tannaim on Deuteronomy'] as const;

export function gatherCompanionLinks(ctx: BuildContext, category: 'Tosefta' | 'Midrash'): CompanionLink[] {
  const out: CompanionLink[] = [];
  const reviewed = new Set<string>(CHAZAL_X_ON_Y);
  const flagged = new Set<string>();
  for (const origin of ['bavli', 'yerushalmi'] as const) {
    for (const l of ctx.raw.links(origin)) {
      if (l.category !== category) continue;
      out.push({
        origin,
        anchorRef: l.anchorRef,
        ref: l.ref,
        type: l.type ?? '',
        collection: l.index_title ?? l.ref.replace(/ [\d:]+.*$/, ''),
      });
      // Safety net: a new "X on Y" collection might be a commentary — surface it for human review.
      const c = out.at(-1)!.collection;
      if (/ on /.test(c) && !reviewed.has(c) && !flagged.has(c)) {
        flagged.add(c);
        ctx.notes.flag(`${category}: collection "${c}" is titled "X on Y" — confirm it is Chazal, or add it to the blocklist`);
      }
    }
  }
  return out;
}

type Resolved =
  | { ok: true; snippet: ExternalSnippet; target: RefRange; capped: boolean }
  | { ok: false; reason: 'missing-section' | 'out-of-range' | 'empty-hebrew' | 'unparseable' };

interface RawLine {
  ref: string;
  he: unknown;
  en: unknown;
}

function flatten(he: unknown, en: unknown, ref: string): RawLine[] {
  if (Array.isArray(he)) {
    const enArr = Array.isArray(en) ? en : [];
    return he.flatMap((h, k) => flatten(h, enArr[k], `${ref}:${k + 1}`));
  }
  return [{ ref, he, en }];
}

const lastNumber = (ref: string) => Number(ref.match(/(\d+)$/)?.[1] ?? 0);

export interface ResolverOptions {
  /** Shorten long targets to SNIPPET_TRUNCATE_TO lines (D-016). Default true. */
  truncate?: boolean;
  /** Pinned editions by versionTitle, for corpora the snapshot manifest does not list (other Bavli tractates). */
  editions?: readonly Edition[];
  /** Only these version titles may be shown (other Bavli tractates: the William Davidson pair). */
  heTitle?: string;
  enTitle?: string;
}

export class CompanionResolver {
  private readonly cache = new Map<string, Resolved>();

  constructor(
    private readonly ctx: BuildContext,
    private readonly kind: CompanionCorpus,
    private readonly opts: ResolverOptions = {},
  ) {}

  resolve(ref: string, collection: string): Resolved {
    const key = `${collection}|${ref}`;
    let r = this.cache.get(key);
    if (!r) this.cache.set(key, (r = this.compute(ref, collection)));
    return r;
  }

  private edition(collection: string, lang: 'hebrewEditions' | 'englishEditions', title: string | null): Edition | null {
    if (!title) return null;
    const pinned = this.opts.editions?.find((e) => e.versionTitle === title);
    if (pinned) return { ...pinned };
    const license = this.ctx.companionEditions[collection]?.[lang]?.find((e) => e.versionTitle === title)?.license;
    return { versionTitle: title, license: license || 'unknown' };
  }

  private compute(ref: string, collection: string): Resolved {
    const rm = ref.match(/^(.*?)(?:-([\d:]+[ab]?))?$/);
    if (!rm) return { ok: false, reason: 'unparseable' };
    const start = rm[1]!;
    const end = rm[2] ?? null;

    // Same section-finding rule check-berakhot.mjs used when saving the snapshot.
    // A Bavli amud ("Shabbat 30b:5") ends in a letter; Tosefta/Midrash sections end in a digit.
    const segMatch = start.match(/^(.*\d[ab]?):(\d+)$/);
    const candidates = segMatch ? [segMatch[1]!, start] : [start];
    let resp: RawTextResponse | null = null;
    for (const c of candidates) if ((resp = this.ctx.raw.textByRef(this.kind, c))) break;
    if (!resp) return { ok: false, reason: 'missing-section' };

    const heV = pickVersion(resp, 'he', { title: this.opts.heTitle });
    const enAny = pickVersion(resp, 'en');
    const enV = pickVersion(resp, 'en', { title: this.opts.enTitle, ignore: IGNORED_ENGLISH_VERSIONS });
    if (enAny && !enV) this.ctx.notes.count(`${this.kind}.ignoredEnglishVersions`);
    const heText = heV?.text;
    const enText = enV?.text;

    let lines: RawLine[];
    let prev: RawLine | null = null;
    let next: RawLine | null = null;
    let whole = false;
    let n = 1;
    let e = 1;
    let capped = false;

    if (resp.ref === start) {
      // Whole section (or a single segment fetched directly): no neighbours available.
      whole = true;
      lines = Array.isArray(heText)
        ? flatten(heText, enText, resp.ref)
        : [{ ref: resp.ref, he: heText, en: enText }];
    } else {
      const rem = start.slice(resp.ref.length).match(/^:(\d+)$/);
      if (!rem || !Array.isArray(heText)) return { ok: false, reason: 'unparseable' };
      const enArr = Array.isArray(enText) ? enText : [];
      const len = heText.length;
      n = Number(rem[1]);
      if (end === null) e = n;
      else if (/^\d+$/.test(end)) e = Number(end);
      else {
        e = len; // cross-section range: cap at the end of the first section (D-014)
        capped = true;
      }
      e = Math.min(e, len);
      if (n < 1) return { ok: false, reason: 'out-of-range' };
      // Sefaria links to lines past the end of the Hebrew text: the target resolves to empty Hebrew (D-014).
      if (n > len) return { ok: false, reason: 'empty-hebrew' };
      lines = [];
      for (let i = n; i <= e; i++) lines.push(...flatten(heText[i - 1], enArr[i - 1], `${resp.ref}:${i}`));
      if (n > 1) prev = flatten(heText[n - 2], enArr[n - 2], `${resp.ref}:${n - 1}`).at(-1) ?? null;
      if (e < len) next = flatten(heText[e], enArr[e], `${resp.ref}:${e + 1}`)[0] ?? null;
    }

    const toSeg = (l: RawLine): SnippetSegment => {
      const en = cleanText(l.en);
      return { index: lastNumber(l.ref), ref: l.ref, he: cleanText(l.he), en: en || null };
    };
    let segments = lines.map(toSeg).filter((s) => !isBlank(s.he));
    if (!segments.length) return { ok: false, reason: 'empty-hebrew' };
    const prevSeg = prev ? toSeg(prev) : null;
    const nextSeg = next ? toSeg(next) : null;

    const totalSegments = segments.length;
    const truncated = this.opts.truncate !== false && totalSegments > SNIPPET_MAX_SEGMENTS;
    if (truncated) segments = segments.slice(0, SNIPPET_TRUNCATE_TO);

    const snippetId = whole ? resp.ref : n === e ? `${resp.ref}:${n}` : `${resp.ref}:${n}-${e}`;
    const target: RefRange = {
      corpus: this.kind,
      book: collection,
      sectionId: resp.ref,
      ...(whole ? {} : { startSegment: n, endSegment: e }),
      canonicalRef: snippetId,
      // Hebrew citation for the Hebrew interface (D-022): Sefaria's own section heRef + Hebrew line numbers.
      ...(resp.heRef ? { heRef: whole ? resp.heRef : `${resp.heRef}:${hebrewNumeral(n)}${n === e ? '' : `-${hebrewNumeral(e)}`}` } : {}),
    };
    const snippet: ExternalSnippet = {
      snippetId,
      displayTitle: snippetId,
      corpus: this.kind,
      collection,
      sefariaUrl: sefariaUrl(snippetId),
      prevContext: prevSeg && !isBlank(prevSeg.he) ? prevSeg : null,
      segments,
      nextContext: truncated ? null : nextSeg && !isBlank(nextSeg.he) ? nextSeg : null,
      truncated,
      totalSegments,
      editions: {
        he: this.edition(collection, 'hebrewEditions', heV?.versionTitle ?? null),
        en: enV ? this.edition(collection, 'englishEditions', enV.versionTitle) : null,
      },
    };
    return { ok: true, snippet, target, capped };
  }
}

/** Turns filtered companion links into entries + snippets. */
export function buildCompanionOutput(
  ctx: BuildContext,
  kind: 'tosefta' | 'midrash',
  links: CompanionLink[],
  out: StrategyOutput,
): void {
  const resolver = new CompanionResolver(ctx, kind);
  const snippets = new Map<string, ExternalSnippet>();
  const cappedTargets = new Set<string>();
  const droppedEmpty = new Set<string>();

  for (const l of links) {
    const corpus = ctx[l.origin];
    const span = parseTalmudRef(corpus, l.anchorRef);
    if (!span) {
      ctx.notes.count(`${kind}.unparsedSourceAnchors`);
      ctx.notes.flag(`${kind}: unparseable source anchor ${l.anchorRef}`);
      continue;
    }
    const r = resolver.resolve(l.ref, l.collection);
    if (!r.ok) {
      if (r.reason === 'empty-hebrew') droppedEmpty.add(l.ref);
      else ctx.notes.flag(`${kind}: dropped ${l.ref} (${r.reason})`);
      ctx.notes.count(`${kind}.dropped.${r.reason}`);
      continue;
    }
    if (r.capped) cappedTargets.add(l.ref);
    snippets.set(r.snippet.snippetId, r.snippet);
    for (const source of splitIntoPieces(corpus, span)) {
      const entry: ParallelEntry = {
        id: parallelId(source, r.target),
        sourceRef: source,
        targetRef: r.target,
        category: kind,
        sources: [kind],
        linkTypes: [l.type],
        note: null,
        sourceAnchor: null,
        sefariaUrl: r.snippet.sefariaUrl,
        reverseId: null,
        snippetId: r.snippet.snippetId,
      };
      out.entries.push(entry);
    }
  }
  out.snippets.push(...snippets.values());
  ctx.notes.count(`${kind}.snippets`, snippets.size);
  ctx.notes.count(`${kind}.cappedCrossSectionTargets`, cappedTargets.size);
  ctx.notes.count(`${kind}.droppedEmptyHebrewTargets`, droppedEmpty.size);
  ctx.notes.count(`${kind}.truncatedSnippets`, [...snippets.values()].filter((s) => s.truncated).length);
  for (const ref of [...droppedEmpty].sort()) ctx.notes.flag(`${kind}: dropped empty-Hebrew target ${ref}`);
  for (const ref of [...cappedTargets].sort()) ctx.notes.flag(`${kind}: capped cross-section target ${ref}`);
}
