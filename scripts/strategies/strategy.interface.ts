// Build-time Strategy Pattern (ARCHITECTURE §3A). Each parallel source is one strategy that reads
// the raw snapshot and emits ParallelEntry records (+ snippets for Tosefta/Midrash). The build script
// merges, validates, and writes them. Phase 2's YefehEinayimStrategy plugs in here unchanged.

import type { ExternalSnippet, ParallelEntry } from '../../src/core/types';
import type { RawSnapshotManifest, RawStore } from '../rawStore';
import type { TalmudCorpus } from '../refs';

export interface BuildNotes {
  /** Increment a named counter (reported in the build summary and manifest). */
  count(key: string, n?: number): void;
  /** Record a data anomaly worth a human look (printed at the end of the build). */
  flag(message: string): void;
}

export interface BuildContext {
  raw: RawStore;
  bavli: TalmudCorpus;
  yerushalmi: TalmudCorpus;
  /** Segment refs of the Yerushalmi lines inside each halakha's "משנה:" block (D-016). */
  yerushalmiMishnahBlockLines: ReadonlySet<string>;
  companionEditions: RawSnapshotManifest['companionEditions'];
  notes: BuildNotes;
}

export interface StrategyOutput {
  entries: ParallelEntry[];
  /** Reverse parallels anchored on live catalog tractates (D-029), written to parallels/live-*.json. */
  liveEntries: ParallelEntry[];
  snippets: ExternalSnippet[];
  /** Segment refs this strategy identifies as Mishnah text (only SharedMishnahStrategy sets these). */
  mishnahSegments: Set<string>;
}

export interface BuildStrategy {
  /** Strategy name for logs. Not a category: Phase 2 strategies emit into the four categories (D-026). */
  readonly id: string;
  run(ctx: BuildContext): StrategyOutput;
}

export const emptyOutput = (): StrategyOutput => ({ entries: [], liveEntries: [], snippets: [], mishnahSegments: new Set() });
