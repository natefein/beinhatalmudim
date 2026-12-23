// Shared helper for the two Talmud-to-Talmud strategies: turns one Bavli <-> Yerushalmi pair into
// entries in both directions, splitting cross-section sources into per-section pieces and capping
// targets to their first section (D-016), with reverse ids for the pivot flow.

import type { ParallelCategory, ParallelEntry, Provenance, RefRange } from '../../src/core/types';
import { parallelId, sefariaUrl } from '../refs';

export interface TalmudAnchor {
  /** Per-section pieces of the anchor (where margin icons appear). */
  pieces: RefRange[];
  /** First-section piece (what a link pointing at this anchor opens). */
  cap: RefRange;
}

export function pairEntries(
  category: ParallelCategory,
  bavli: TalmudAnchor,
  yerushalmi: TalmudAnchor,
  opts: {
    linkTypes: string[];
    note: string | null;
    noteHe?: string;
    provenance?: Provenance;
    provenanceRef?: string;
    provenanceUrl?: string;
  },
): ParallelEntry[] {
  const make = (source: RefRange, target: RefRange, reverseSource: RefRange, reverseTarget: RefRange): ParallelEntry => ({
    id: parallelId(source, target),
    sourceRef: source,
    targetRef: target,
    category,
    sources: [category],
    linkTypes: [...opts.linkTypes].sort(),
    note: opts.note,
    ...(opts.noteHe ? { noteHe: opts.noteHe } : {}),
    sourceAnchor: null,
    sefariaUrl: sefariaUrl(target.canonicalRef),
    reverseId: parallelId(reverseSource, reverseTarget),
    snippetId: null,
    ...(opts.provenance ? { provenance: opts.provenance } : {}),
    ...(opts.provenanceRef ? { provenanceRef: opts.provenanceRef } : {}),
    ...(opts.provenanceUrl ? { provenanceUrl: opts.provenanceUrl } : {}),
  });
  return [
    ...bavli.pieces.map((p) => make(p, yerushalmi.cap, yerushalmi.cap, bavli.cap)),
    ...yerushalmi.pieces.map((q) => make(q, bavli.cap, bavli.cap, yerushalmi.cap)),
  ];
}
