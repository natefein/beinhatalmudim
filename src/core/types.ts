// Shared data contracts between the build pipeline (scripts/) and the app (src/).
// Every file in public/data/ conforms to one of these shapes.

export type Talmud = 'bavli' | 'yerushalmi';
/**
 * 'bavli-other': a passage in another Bavli tractate, shown as a companion snippet (Mesoret HaShas, D-026).
 * 'yerushalmi-other': the same for another Yerushalmi tractate, from a page of Bavli Berakhot (D-088).
 */
export type CompanionCorpus = 'tosefta' | 'midrash' | 'bavli-other' | 'yerushalmi-other';
export type Corpus = Talmud | CompanionCorpus;

export type ParallelCategory =
  | 'shared-mishnah'
  | 'direct-talmud'
  | 'tosefta'
  | 'midrash';

/**
 * How a parallel was found (D-026) — tracked separately from its category, so curated sources slot into
 * the four existing groups instead of adding new ones. Omitted on an entry = 'sefaria' (Sefaria's link graph).
 * 'text-comparison': no source names it; it was found by reading the two Talmuds side by side, and approved by name (D-099).
 */
export type Provenance = 'sefaria' | 'mesorat-hashas' | 'yefeh-einayim' | 'tosefta-kifshutah' | 'mareh-hapanim' | 'guggenheimer' | 'text-comparison';

/**
 * Additional independent source that corroborates an already-emitted canonical parallel (D-041).
 * Never duplicates the entry's primary `provenance` and never carries commentary prose.
 */
export interface CorroboratingAttestation {
  source: Provenance;
  /** Exact source comment ref when available (e.g. "Tosefta Kifshutah on Berakhot 1:1:2"). */
  ref?: string;
  /** Direct Sefaria URL to the corroborating comment when available. */
  url?: string;
  /** Yefeh Einayim's dibbur hamatchil: the words of the Bavli he comments on. Never prose (D-081). */
  note?: string;
}

/** Display order of the companion-pane groups (D-003). */
export const CATEGORY_ORDER: readonly ParallelCategory[] = [
  'direct-talmud',
  'shared-mishnah',
  'tosefta',
  'midrash',
];

/**
 * When two strategies point the same source span at the exact same target,
 * the merged card is placed in the highest-priority group (ARCHITECTURE §3C).
 */
export const MERGE_PRIORITY: readonly ParallelCategory[] = [
  'direct-talmud',
  'shared-mishnah',
];

/** A single line, a multi-line span, or a whole section (D-008). */
export interface RefRange {
  corpus: Corpus;
  /** e.g. "Berakhot", "Jerusalem Talmud Berakhot", "Tosefta Berakhot", "Bereshit Rabbah" */
  book: string;
  /** Talmud: "2a" / "1:1". Tosefta & Midrash: the full Sefaria section ref, e.g. "Bereshit Rabbah 10". */
  sectionId: string;
  /** Omitted when pointing to an entire section. */
  startSegment?: number;
  /** Equals startSegment for a single line. */
  endSegment?: number;
  /** e.g. "Berakhot 2a:1-5" or "Jerusalem Talmud Berakhot 1:1:1" */
  canonicalRef: string;
  /** Tosefta & Midrash targets: Hebrew citation from Sefaria's heRef, e.g. "בראשית רבה מ״ו:ג׳" (D-022).
   *  Talmud refs are formatted in Hebrew by the UI instead. */
  heRef?: string;
}

export interface Edition {
  versionTitle: string;
  license: string;
}

/** 'hadran' marks the Hebrew-only chapter-closing formula (D-015). */
export type SegmentKind = 'text' | 'hadran';

export interface Segment {
  /** Sefaria segment ref, e.g. "Berakhot 2a:1" */
  id: string;
  /** 1-based position within the section (matches Sefaria numbering). */
  index: number;
  isMishnah: boolean;
  kind: SegmentKind;
  /** Cleaned HTML (only b, i, em, strong, br). */
  he: string;
  /** Cleaned HTML, or null when no translation exists (UI shows the fallback label). */
  en: string | null;
}

export interface Section {
  talmud: Talmud;
  tractate: string;
  sectionId: string;
  displayTitle: string;
  hebrewTitle: string;
  prevSectionId: string | null;
  nextSectionId: string | null;
  editions: { he: Edition; en: Edition | null };
  segments: Segment[];
  /** True for sections fetched live from Sefaria v3 (omitted on static JSON files, D-028). */
  isLive?: boolean;
}

export interface ParallelEntry {
  /** Deterministic id derived from source + target canonical refs (used in URLs). */
  id: string;
  sourceRef: RefRange;
  targetRef: RefRange;
  /** Display group (highest-priority source when merged). */
  category: ParallelCategory;
  /** Every strategy that produced this exact source/target pair. */
  sources: ParallelCategory[];
  /** Sefaria link types seen for this pair (informational). */
  linkTypes: string[];
  /** A bare Mishnah reference on shared-Mishnah pairs, e.g. "Mishnah Berakhot 1:1"; otherwise null. Never prose (D-081). */
  note: string | null;
  /** Yefeh Einayim dibbur hamatchil, on the entry anchored in the Bavli line it quotes (D-026). */
  sourceAnchor: string | null;
  /** How the link was found (D-026, D-032). Omitted = 'sefaria'; set only for curated/mined sources. */
  provenance?: Provenance;
  /** Exact source comment ref for provenance attribution (e.g. "Tosefta Kifshutah on Pesachim 1:1:2", D-032). */
  provenanceRef?: string | null;
  /** Direct Sefaria URL to the provenance comment (D-032). */
  provenanceUrl?: string | null;
  /** Additional independent sources that also attest this exact parallel (D-041). Omitted when empty. */
  alsoAttestedBy?: CorroboratingAttestation[];
  sefariaUrl: string;
  /** Berakhot Talmud targets only: id of the entry pointing back from the target (pivot flow). */
  reverseId: string | null;
  /** Companion targets only (Tosefta, Midrash, other Bavli tractates): key for TextRepository.getSnippet(). */
  snippetId: string | null;
}

export interface SnippetSegment {
  index: number;
  /** Sefaria ref of this line, e.g. "Kohelet Rabbah 1:4:5" */
  ref: string;
  he: string;
  en: string | null;
}

export interface ExternalSnippet {
  snippetId: string;
  displayTitle: string;
  corpus: CompanionCorpus;
  collection: string;
  sefariaUrl: string;
  prevContext: SnippetSegment | null;
  segments: SnippetSegment[];
  nextContext: SnippetSegment | null;
  /** True when a long whole-section target was shortened (D-016). */
  truncated: boolean;
  /** Number of lines in the full target before any truncation. */
  totalSegments: number;
  editions: { he: Edition | null; en: Edition | null };
}

export interface SectionSummary {
  sectionId: string;
  displayTitle: string;
  hebrewTitle: string;
  segmentCount: number;
}

export interface CompanionEditionInfo {
  kind: CompanionCorpus;
  hebrewEditions: Edition[];
  englishEditions: Edition[];
}

export interface DataManifest {
  schemaVersion: 1;
  tractate: 'Berakhot';
  snapshot: {
    auditScriptVersion: string;
    exportedAt: string;
    api: string;
  };
  editions: {
    bavli: { he: Edition; en: Edition };
    yerushalmi: { he: Edition; en: Edition };
  };
  /** Every Tosefta/Midrash edition received in the snapshot, copied from raw/snapshot-manifest.json (D-014). */
  companionEditions: Record<string, CompanionEditionInfo>;
  /** Only the editions actually used by kept snippets — what the attribution footer shows (D-018). */
  usedCompanionEditions: Record<string, CompanionEditionInfo>;
  sections: { bavli: SectionSummary[]; yerushalmi: SectionSummary[] };
  rules: {
    midrashBlocklist: string[];
    ignoredEnglishVersions: string[];
    snippetMaxSegments: number;
    snippetTruncateTo: number;
  };
  counts: Record<string, number>;
}

export interface CoverageSourceStat {
  active: boolean;
  count: number;
  /** Yefeh Einayim only (D-048): ingestion progress for tractates with reviewed batches, from raw/yefeh-einayim/progress.json. */
  progress?: { status: 'complete' | 'in-progress'; pages: string };
}

export interface TractateCoverage {
  id: string;
  mode: 'curated' | 'live';
  totalParallels: number;
  categories: {
    sharedMishnah: number;
    directTalmud: number;
    tosefta: number;
    midrash: number;
  };
  sources: {
    baseline: CoverageSourceStat;
    mesoratHashas: CoverageSourceStat;
    toseftaKifshutah: CoverageSourceStat;
    yefehEinayim: CoverageSourceStat;
    /** Parallels that only Mareh HaPanim points out (D-085); omitted when there are none. */
    marehHapanim?: CoverageSourceStat;
    /** Parallels that only Guggenheimer points out (D-081); omitted when there are none. */
    guggenheimer?: CoverageSourceStat;
    /** Parallels that no source names, found by reading the two texts (D-099); omitted when there are none. */
    textComparison?: CoverageSourceStat;
  };
}

export interface CoverageTotalsSource {
  tractates: number;
  entries: number;
  /** Number of live catalog tractates to which this source applies (e.g. Bavli-bearing for MH, Lieberman-published for TK; D-040). */
  applicable?: number;
  /** Yefeh Einayim only (D-048): tractates whose ingestion is under way; `tractates` then counts completed tractates only. */
  inProgress?: number;
}

/** Auto-generated coverage report across all catalog tractates, emitted by build:data (D-033). */
export interface CoverageReport {
  schemaVersion: 1;
  tractates: TractateCoverage[];
  totals: {
    tractatesLive: number;
    totalParallels: number;
    byCategory: {
      sharedMishnah: number;
      directTalmud: number;
      tosefta: number;
      midrash: number;
    };
    bySource: {
      baseline: CoverageTotalsSource;
      mesoratHashas: CoverageTotalsSource;
      toseftaKifshutah: CoverageTotalsSource;
      yefehEinayim: CoverageTotalsSource;
    };
  };
}

export type ConnectionCorpus = 'bavli' | 'yerushalmi' | 'tosefta' | 'midrash';
export type ConnectionProvenanceKey = 'baseline' | 'mesoratHashas' | 'toseftaKifshutah' | 'yefehEinayim' | 'marehHapanim' | 'guggenheimer' | 'textComparison';
export type ConnectionCategoryKey = 'sharedMishnah' | 'directTalmud' | 'tosefta' | 'midrash';

export interface ConnectionBookNode {
  /** Canonical node ID, e.g. "bavli:berakhot", "yerushalmi:sheviit", "tosefta:shabbat", "midrash:sifra". */
  id: string;
  corpus: ConnectionCorpus;
  /** Matching catalog TractateId for in-catalog Bavli/Yerushalmi and matching Tosefta tractates; null otherwise. */
  tractateId: string | null;
  titleEn: string;
  /** Pure Hebrew book title (zero Latin characters). */
  titleHe: string;
  /** Default reader route for in-catalog Bavli/Yerushalmi books (e.g. "/bavli/shabbat/2a"); null for companion books. */
  readerPath: string | null;
}

export interface ConnectionBookEdge {
  /** Deterministic sorted edge key "<nodeA>--<nodeB>" (supports source === target for within-book self-parallels). */
  id: string;
  source: string;
  target: string;
  /** True for internal self-loops, same-tractate Bavli <-> JT, and same-tractate Talmud -> Tosefta. */
  sameTractate: boolean;
  /** Deduplicated unique parallel count (bidirectional pairs counted once). */
  total: number;
  byCategory: Record<ConnectionCategoryKey, number>;
  /** `marehHapanim`, `guggenheimer` and `textComparison` are present only on an edge that has such a parallel (D-081, D-085, D-099). */
  byProvenance: Record<Exclude<ConnectionProvenanceKey, 'marehHapanim' | 'guggenheimer' | 'textComparison'>, number> & { marehHapanim?: number; guggenheimer?: number; textComparison?: number };
  /** Exact sparse counts keyed by "<categoryKey>:<provenanceKey>", present only when an edge spans multiple categories and provenances. */
  byCell?: Partial<Record<`${ConnectionCategoryKey}:${ConnectionProvenanceKey}`, number>>;
  /** Deep link into the comparative reader opening a representative parallel on this edge. */
  sampleReaderPath: string;
}

/** Precomputed macro book-level connections graph across all 4 corpora (D-037). */
export interface ConnectionsGraph {
  schemaVersion: 1;
  nodes: ConnectionBookNode[];
  edges: ConnectionBookEdge[];
  totals: {
    books: number;
    connections: number;
    withinMasechet: number;
    crossBook: number;
    omittedOutOfCatalogTalmud: number;
  };
}
