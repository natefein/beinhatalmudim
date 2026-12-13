// "Highlight differences" (D-020): diff the Hebrew/Aramaic of the open primary span against the open
// companion passage. Context lines and English are never compared.

import { useMemo } from 'react';

import { plainTextOf } from '../components/SafeHtml';
import { diffHebrewLines } from '../core/hebrewDiff';
import type { ResolvedParallel } from '../core/parallelService';
import type { Section } from '../core/types';
import type { LineRange } from './urlState';

export interface ParallelDiff {
  /** Primary-pane marks by segment index (only lines inside the open span). */
  primary: Map<number, boolean[]>;
  /** Companion-pane marks by segment id / snippet line ref (target lines only, no context). */
  companion: Map<string, boolean[]>;
  overlap: number;
  lowOverlap: boolean;
}

export interface DiffLine {
  key: string;
  he: string;
}

/** Target lines of a resolved parallel, without the muted context lines. */
export function companionLines(resolved: ResolvedParallel | null | undefined): DiffLine[] {
  const p = resolved?.passage;
  if (!p) return [];
  if (p.kind === 'talmud') return p.segments.filter((s) => s.kind === 'text').map((s) => ({ key: s.id, he: s.he }));
  return p.snippet.segments.map((s) => ({ key: s.ref, he: s.he }));
}

export function computeParallelDiff(primary: { index: number; he: string }[], companion: DiffLine[]): ParallelDiff {
  const result = diffHebrewLines(
    primary.map((s) => plainTextOf(s.he)),
    companion.map((s) => plainTextOf(s.he)),
  );
  return {
    primary: new Map(primary.map((s, i) => [s.index, result.a[i]!.unique])),
    companion: new Map(companion.map((s, i) => [s.key, result.b[i]!.unique])),
    overlap: result.overlap,
    lowOverlap: result.lowOverlap,
  };
}

/** Computes the diff only while the toggle is on and both sides are loaded. */
export function useParallelDiff(
  enabled: boolean,
  section: Section | null | undefined,
  span: LineRange | null,
  resolved: ResolvedParallel | null | undefined,
): ParallelDiff | null {
  return useMemo(() => {
    if (!enabled || !section || !span || !resolved?.passage) return null;
    const lines = section.segments.filter((s) => s.kind === 'text' && s.index >= span[0] && s.index <= span[1]);
    const target = companionLines(resolved);
    if (!lines.length || !target.length) return null;
    return computeParallelDiff(lines, target);
  }, [enabled, section, span?.[0], span?.[1], resolved]); // eslint-disable-line react-hooks/exhaustive-deps
}
