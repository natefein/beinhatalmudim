// Async data-access contract (ARCHITECTURE §3B). The UI only ever talks to this interface, so static
// curated JSON and live Sefaria v3 text loading compose cleanly behind HybridTextRepository (D-028).
// Parallel indexes always come from precomputed files (D-005).

import type { TractateId } from '../../app/tractates';
import type { DataManifest, ExternalSnippet, ParallelEntry, Section, SectionSummary, Talmud } from '../types';

export interface TextRepository {
  /** Section lists, editions, licenses, snapshot date. Rejects if the manifest cannot be loaded. */
  getManifest(): Promise<DataManifest>;
  /** One amud or halakha, or null if that section does not exist. */
  getSection(talmud: Talmud, sectionId: string, tractate?: TractateId): Promise<Section | null>;
  /** Precomputed parallels whose source lies in this section ([] for unknown or live-only tractates). */
  getParallelsForSection(talmud: Talmud, sectionId: string, tractate?: TractateId): Promise<ParallelEntry[]>;
  /** A Tosefta/Midrash/other-Bavli companion passage, or null if missing. */
  getSnippet(snippetId: string): Promise<ExternalSnippet | null>;
  /** Ordered section summaries for a tractate's location picker (D-028). */
  getSectionsForTractate?(talmud: Talmud, tractate: TractateId): Promise<SectionSummary[]>;
}
