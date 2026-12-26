// ParallelService: everything the reader UI needs about parallels, built on TextRepository.
//   - margin rail spans (one icon per category, count when a category has 2+ distinct targets) — D-006
//   - grouped parallel lists for the companion pane, in display order — D-003
//   - hydrated target passages: Talmud lines + 1 muted context line each side (same section), or a
//     Tosefta/Midrash snippet — SPEC Flow B
//   - the reverse entry for the pivot flow — SPEC Flow C
//   - a provenance switch-off (empty since D-027: every source is shown) — D-026

import { type TractateId, tractateIdForBookTitle } from '../app/tractates';
import type { TextRepository } from './repositories/repository.interface';
import { type ParsedRef, rangesOverlap } from './refRange';
import {
  CATEGORY_ORDER,
  type ExternalSnippet,
  type ParallelCategory,
  type ParallelEntry,
  type Provenance,
  type RefRange,
  type Segment,
  type Talmud,
} from './types';

export interface MarginIcon {
  category: ParallelCategory;
  /** Number of distinct target passages in this category for the span (UI shows a superscript when >= 2). */
  count: number;
}

export interface MarginSpan {
  /** Stable key for the span (its canonical source ref). */
  key: string;
  sourceRef: RefRange;
  icons: MarginIcon[];
  entries: ParallelEntry[];
}

export interface ParallelGroup {
  category: ParallelCategory;
  entries: ParallelEntry[];
}

export interface TalmudPassage {
  kind: 'talmud';
  talmud: Talmud;
  sectionId: string;
  displayTitle: string;
  hebrewTitle: string;
  segments: Segment[];
  /** Muted context lines; null at a section edge (no cross-section fetch in v1). */
  prevContext: Segment | null;
  nextContext: Segment | null;
}

export interface CompanionPassage {
  kind: 'companion';
  snippet: ExternalSnippet;
}

export interface ResolvedParallel {
  entry: ParallelEntry;
  /** null if the target could not be loaded (should not happen with validated data). */
  passage: TalmudPassage | CompanionPassage | null;
}

const isTalmud = (c: RefRange['corpus']): c is Talmud => c === 'bavli' || c === 'yerushalmi';
const byCategory = (a: ParallelCategory, b: ParallelCategory) => CATEGORY_ORDER.indexOf(a) - CATEGORY_ORDER.indexOf(b);

/**
 * Sources kept out of the reader. Empty since D-027: Mesoret HaShas and Yefeh Einayim entries are live.
 * Adding a provenance here hides all of its entries again (a quick switch-off, D-026).
 */
export const HIDDEN_PROVENANCE: readonly Provenance[] = [];

export interface ParallelServiceOptions {
  /** Defaults to HIDDEN_PROVENANCE; pass a list to hide those sources. */
  hiddenProvenance?: readonly Provenance[];
}

export class ParallelService {
  private readonly hidden: ReadonlySet<Provenance>;

  constructor(
    private readonly repo: TextRepository,
    opts: ParallelServiceOptions = {},
  ) {
    this.hidden = new Set(opts.hiddenProvenance ?? HIDDEN_PROVENANCE);
  }

  /** Every visible parallel anchored in a section (the one place the gate is applied). */
  private async entriesFor(talmud: Talmud, sectionId: string, tractate: TractateId = 'berakhot'): Promise<ParallelEntry[]> {
    const all = await this.repo.getParallelsForSection(talmud, sectionId, tractate);
    if (!this.hidden.size) return all;
    return all.filter((e) => !this.hidden.has(e.provenance ?? 'sefaria'));
  }

  /** Spans with parallels in a section, in reading order, for the margin rail. */
  async getMarginSpans(talmud: Talmud, sectionId: string, tractate: TractateId = 'berakhot'): Promise<MarginSpan[]> {
    const entries = await this.entriesFor(talmud, sectionId, tractate);
    const spans = new Map<string, MarginSpan>();
    for (const e of entries) {
      const key = e.sourceRef.canonicalRef;
      let span = spans.get(key);
      if (!span) spans.set(key, (span = { key, sourceRef: e.sourceRef, icons: [], entries: [] }));
      span.entries.push(e);
    }
    for (const span of spans.values()) {
      const targets = new Map<ParallelCategory, Set<string>>();
      for (const e of span.entries) {
        const set = targets.get(e.category) ?? new Set<string>();
        set.add(e.targetRef.canonicalRef);
        targets.set(e.category, set);
      }
      span.icons = [...targets.entries()]
        .map(([category, set]) => ({ category, count: set.size }))
        .sort((a, b) => byCategory(a.category, b.category));
    }
    return [...spans.values()].sort(
      (a, b) =>
        (a.sourceRef.startSegment ?? 0) - (b.sourceRef.startSegment ?? 0) ||
        (a.sourceRef.endSegment ?? 0) - (b.sourceRef.endSegment ?? 0),
    );
  }

  /** Every parallel whose source range overlaps the given lines of a section. */
  async getParallelsCovering(
    talmud: Talmud,
    sectionId: string,
    startSegment?: number,
    endSegment?: number,
    tractate: TractateId = 'berakhot',
  ): Promise<ParallelEntry[]> {
    const entries = await this.entriesFor(talmud, sectionId, tractate);
    const probe: ParsedRef = { corpus: talmud, sectionId, startSegment, endSegment: endSegment ?? startSegment };
    return entries.filter((e) => rangesOverlap(e.sourceRef, probe));
  }

  /** Parallels for one span (or lines), grouped in companion-pane display order. */
  async getGroupedParallels(
    talmud: Talmud,
    sectionId: string,
    startSegment?: number,
    endSegment?: number,
    tractate: TractateId = 'berakhot',
  ): Promise<ParallelGroup[]> {
    const entries = await this.getParallelsCovering(talmud, sectionId, startSegment, endSegment, tractate);
    const groups = new Map<ParallelCategory, ParallelEntry[]>();
    for (const e of entries) groups.set(e.category, [...(groups.get(e.category) ?? []), e]);
    return [...groups.entries()]
      .sort(([a], [b]) => byCategory(a, b))
      .map(([category, list]) => ({ category, entries: list }));
  }

  /** Looks up an entry by id within its source section (the section is known from the URL). */
  async getEntry(talmud: Talmud, sectionId: string, id: string, tractate: TractateId = 'berakhot'): Promise<ParallelEntry | null> {
    return (await this.entriesFor(talmud, sectionId, tractate)).find((e) => e.id === id) ?? null;
  }

  /** Loads the target passage for display in the companion pane. */
  async resolve(entry: ParallelEntry): Promise<ResolvedParallel> {
    const t = entry.targetRef;
    if (isTalmud(t.corpus)) {
      const targetTractate = tractateIdForBookTitle(t.book) ?? 'berakhot';
      const section = await this.repo.getSection(t.corpus, t.sectionId, targetTractate);
      if (!section) return { entry, passage: null };
      const start = t.startSegment ?? 1;
      const end = t.endSegment ?? section.segments.length;
      return {
        entry,
        passage: {
          kind: 'talmud',
          talmud: t.corpus,
          sectionId: section.sectionId,
          displayTitle: section.displayTitle,
          hebrewTitle: section.hebrewTitle,
          segments: section.segments.slice(start - 1, end),
          prevContext: section.segments[start - 2] ?? null,
          nextContext: section.segments[end] ?? null,
        },
      };
    }
    let anchorHe: string | undefined;
    if (entry.snippetId && isTalmud(entry.sourceRef.corpus)) {
      const srcTractate = tractateIdForBookTitle(entry.sourceRef.book) ?? 'berakhot';
      try {
        const srcSec = await this.repo.getSection(entry.sourceRef.corpus, entry.sourceRef.sectionId, srcTractate);
        if (srcSec) {
          const s = entry.sourceRef.startSegment ?? 1;
          const e = entry.sourceRef.endSegment ?? srcSec.segments.length;
          anchorHe = srcSec.segments
            .slice(s - 1, e)
            .map((seg) => seg.he)
            .join(' ');
        }
      } catch {
        // Anchor lookup is best-effort only; snippet resolution proceeds without it.
      }
    }
    const snippet = entry.snippetId ? await this.repo.getSnippet(entry.snippetId, anchorHe ? { anchorHe } : undefined) : null;
    return { entry, passage: snippet ? { kind: 'companion', snippet } : null };
  }

  /** The entry pointing back from a Talmud target (including pivotable live-catalog snippets of another tractate, D-029, D-088). */
  async getReverse(entry: ParallelEntry): Promise<ParallelEntry | null> {
    const t = entry.targetRef;
    if (!entry.reverseId) return null;
    if (isTalmud(t.corpus)) {
      const targetTractate = tractateIdForBookTitle(t.book) ?? 'berakhot';
      return this.getEntry(t.corpus, t.sectionId, entry.reverseId, targetTractate);
    }
    if (t.corpus === 'bavli-other' || t.corpus === 'yerushalmi-other') {
      const targetTractate = tractateIdForBookTitle(t.book);
      const targetSectionId = t.sectionId.split(' ').at(-1);
      if (!targetTractate || !targetSectionId) return null;
      return this.getEntry(t.corpus === 'bavli-other' ? 'bavli' : 'yerushalmi', targetSectionId, entry.reverseId, targetTractate);
    }
    return null;
  }
}
