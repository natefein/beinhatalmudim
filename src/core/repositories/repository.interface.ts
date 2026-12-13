// Async data-access contract (ARCHITECTURE §3B). The UI only ever talks to this interface, so the MVP's
// static JSON files can later be swapped for a live Sefaria text source without UI changes.
// Parallel indexes always come from precomputed files, even in Phase 2 (D-005).

import type { DataManifest, ExternalSnippet, ParallelEntry, Section, Talmud } from '../types';

export interface TextRepository {
  /** Section lists, editions, licenses, snapshot date. Rejects if the manifest cannot be loaded. */
  getManifest(): Promise<DataManifest>;
  /** One amud or halakha, or null if that section does not exist. */
  getSection(talmud: Talmud, sectionId: string): Promise<Section | null>;
  /** Precomputed parallels whose source lies in this section ([] for an unknown section). */
  getParallelsForSection(talmud: Talmud, sectionId: string): Promise<ParallelEntry[]>;
  /** A Tosefta/Midrash companion passage, or null if missing. */
  getSnippet(snippetId: string): Promise<ExternalSnippet | null>;
}
