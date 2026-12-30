// Interface language (D-022): every user-facing UI string in English and Hebrew, plus Hebrew
// formatting of Talmud locations. The interface language is independent of the text display mode
// (Bilingual / Hebrew-only). The outer frame stays LTR in both languages; Hebrew chrome is marked
// lang="he" (inherited from the reader root) and multi-word Hebrew blocks get dir="rtl".
//
// Prose marks the name of a book with *asterisks*; AboutPage.tsx turns them into emphasis.

import { createContext, useContext } from 'react';

import { hebrewNumeral } from '../core/hebrewNumerals';
import type { ConnectionCorpus, ParallelCategory, ParallelEntry, Provenance, Talmud } from '../core/types';
import { targetTalmud } from './categories';
import { type TractateId, tractateIdForBookTitle } from './tractates';

export type UiLang = 'en' | 'he';
export type CuratedProvenance = Exclude<Provenance, 'sefaria'>;

/** Sefaria link types we name in the source line (D-046). Empty types and our own 'tosefta kifshutah' marker get no qualifier. */
export const SEFARIA_LINK_TYPES = [
  'mesorat hashas',
  'related passage',
  'related',
  'mishnah in talmud',
  'reference',
  'quotation',
  'commentary',
  'midrash',
  'ein mishpat',
] as const;
export type SefariaLinkType = (typeof SEFARIA_LINK_TYPES)[number];
/** linkTypes values that are not Sefaria link types to name: untyped links and the D-032 Tosefta Kifshutah marker. */
export const UNNAMED_LINK_TYPES = ['', 'tosefta kifshutah'] as const;
type Unit = 'amud' | 'halakha';

export interface Messages {
  // home screen (D-031) & updates roadmap (D-033)
  goHome: string;
  homeOpenForm: string;
  chooseTalmud: string;
  homeSectionLabel: Record<Talmud, string>;
  homeOpen: string;
  homeHeadline: string;
  homeLead: string;
  /** The header shared by Home, /connections, /updates and /about. */
  siteNavLabel: string;
  navConnections: string;
  navUpdates: string;
  homePreviewAria: (ref: string) => string;
  /** Name of the tab list that switches the four passages (D-082). */
  homePreviewPassages: string;
  /** "line 5" / "lines 21-22" */
  homePreviewLines: (first: number, last: number) => string;
  homePreviewParallelGroup: string;
  homePreviewShowParallel: (name: string) => string;
  homePreviewOnAmud: string;
  homePreviewSource: string;
  homeStartTitle: string;
  // connections explorer (D-037)
  connectionsTitle: string;
  connectionsSubtitle: string;
  connectionsLoading: string;
  connectionsStatVisible: string;
  connectionsStatBooks: string;
  connectionsStatWithin: string;
  connectionsStatCross: string;
  connectionsFilterCategory: string;
  connectionsFilterProvenance: string;
  connectionsFilterScope: string;
  connectionsFilterBook: string;
  connectionsAll: string;
  connectionsAllBooks: string;
  connectionsScopeWithin: string;
  connectionsScopeCross: string;
  connectionsProvBaseline: string;
  connectionsProvMesorat: string;
  connectionsProvTk: string;
  connectionsProvYe: string;
  connectionsProvMarehHapanim: string;
  connectionsProvGuggenheimer: string;
  connectionsProvTextComparison: string;
  connectionsReset: string;
  connectionsCorpusName: Record<ConnectionCorpus, string>;
  connectionsRingAria: string;
  connectionsTopHeading: string;
  connectionsPartnersHeading: string;
  connectionsWithinBadge: string;
  connectionsSelfLoopLabel: string;
  connectionsOpenReader: string;
  connectionsSample: string;
  connectionsClearSelection: string;
  connectionsNoMatches: string;
  connectionsVisibleCount: (count: string) => string;
  connectionsCrossShasNote: (bavliCount: string, yerushalmiCount: string, omitted: string) => string;
  connectionsMultiSourceNote: string;
  updatesTitle: string;
  updatesSubtitle: string;
  updatesLoading: string;
  updatesStatTractates: string;
  updatesStatOfShas: (live: number, total: number) => string;
  updatesStatParallels: string;
  updatesStatCategories: string;
  updatesStatTk: string;
  updatesStatYe: string;
  updatesEntriesCount: (count: string) => string;
  updatesSectionLive: string;
  updatesSectionNext: string;
  updatesLiveCategories: string;
  updatesLiveIndices: string;
  updatesCategoryName: Record<ParallelCategory, string>;
  updatesSectionCommentaries: string;
  updatesSectionCommentariesNote: string;
  updatesColGuggenheimer: string;
  updatesColMareh: string;
  updatesNextCommentaries: string;
  updatesNextYe: (active: number, total: number) => string;
  /** Seder table note for a tractate whose Yefeh Einayim ingestion is under way (D-048), e.g. "in progress · 2a–11b". */
  updatesYeInProgress: (pages: string) => string;
  updatesNextMidrash: string;
  updatesNextIndices: string;
  updatesSectionCoverage: string;
  updatesSectionCoverageNote: string;
  updatesExpandAll: string;
  updatesCollapseAll: string;
  updatesColTractate: string;
  updatesColBaseline: string;
  updatesColMesorat: string;
  updatesColTk: string;
  updatesColYe: string;
  updatesColTotal: string;
  updatesTalmudOnly: Record<Talmud, string>;
  // top bar
  back: string;
  brand: string;
  brandSubtitle: string;
  talmudGroup: string;
  talmudName: Record<Talmud, string>;
  previousSection: string;
  nextSection: string;
  location: string;
  tractate: string;
  tractateName: Record<TractateId, string>;
  talmudUnavailable: (talmud: string, tractate: string) => string;
  comingSoon: (name: string) => string;
  /** Accessible name / tooltip of the section picker: amud (Bavli) or halakha (Yerushalmi). */
  sectionPicker: Record<Talmud, string>;
  showParallels: string;
  filterToggle: (on: boolean, label: string) => string;
  about: string;
  aboutTitle: string;
  displayMode: string;
  bilingual: string;
  hebrewOnly: string;
  uiLanguage: string;
  english: string;
  hebrew: string;
  // categories
  categoryLabel: Record<ParallelCategory, string>;
  categoryShort: Record<ParallelCategory, string>;
  directParallelIn: Record<Talmud, string>;
  /** Tooltip for one direct-talmud icon covering targets in both Talmuds. */
  directParallelInBoth: string;
  /** Companion subtitle label for a direct-talmud parallel, by the target's Talmud (D-027). */
  talmudParallel: Record<Talmud, string>;
  /** Quiet credit for curated sources (D-026, D-027). */
  viaSource: Record<CuratedProvenance, string>;
  /** Short source labels for multi-source provenance badges (D-041). */
  sourceName: Record<Provenance, string>;
  /** "Source: …" line shown on every parallel (D-046). */
  sourcePrefix: (label: string) => string;
  /** Sefaria's link graph, the source of every baseline parallel (D-046). */
  sefariaLinkIndex: string;
  /** Shared-Mishnah pairs come from Sefaria's "mishnah in talmud" mapping (D-046). */
  sharedMishnahMapping: string;
  /** Readable names for Sefaria's own link types, surfaced after the Sefaria source (D-046). */
  sefariaLinkType: Record<SefariaLinkType, string>;
  /** "s.v." before a Yefeh Einayim dibbur hamatchil. */
  dibburHamatchil: string;
  sameMishnahIn: Record<Talmud, string>;
  // reader
  primaryText: string;
  sectionNavigation: (position: 'top' | 'bottom') => string;
  previous: string;
  next: string;
  corpusKicker: Record<Talmud, string>;
  notInBerakhot: string;
  notInTractate: (tractateName: string) => string;
  goToStart: string;
  goToSection: (label: string) => string;
  loadError: string;
  loading: string;
  mishnah: string;
  endOfChapter: string;
  translationUnavailable: string;
  railIcon: (hint: string, count: number, lines: string) => string;
  noParallels: (unit: Unit) => string;
  wholeSectionTitle: (label: string, unit: Unit) => string;
  /** Companion citation of a parallel that applies to the whole amud / halakha (D-046). */
  wholeSectionRef: (ref: string, unit: Unit) => string;
  allFiltered: (unit: Unit) => string;
  // companion pane
  parallelPassage: string;
  expandPanel: string;
  collapsePanel: string;
  closeParallel: string;
  diff: string;
  diffTitle: string;
  lowOverlap: string;
  fromSource: (label: string, source: string) => string;
  allParallels: (n: number, source: string) => string;
  parallelUnavailable: string;
  parallelsFor: (source: string) => string;
  passageCount: (n: number) => string;
  openAsPrimary: string;
  viewOnSefaria: string;
  continueOnSefaria: string;
  showingFirst: (shown: number, total: number) => string;
  hebrewEdition: string;
  englishEdition: string;
  passageUnavailable: string;
  tryAgain: string;
  // footer
  sourcesAndLicenses: string;
  courtesyOf: string;
  sefaria: string;
  sefariaBadgeAlt: string;
  independentProject: string;
  linksModifiedNotice: string;
  sefariaUsagePolicy: string;
  nonCommercial: string;
  companionEditions: (n: number) => string;
  snapshotExported: (date: string) => string;
  /** Corpus labels in the license table of /about (D-047). */
  licenseTalmud: Record<Talmud, string>;
  // About page (/about)
  aboutPage: {
    subtitle: string;
    whatTitle: string;
    features: readonly { title: string; text: string }[];
    categoryNote: Record<ParallelCategory, string>;
    referencesTitle: string;
    references: string;
    coverageTitle: string;
    coverageOpen: (live: number, total: number) => string;
    /** The text before, between and after the links to /updates and /connections. */
    coverageSee: readonly [string, string, string];
    howTitle: string;
    startTitle: string;
    start: string;
    indicesTitle: string;
    indices: string;
    colIndex: string;
    colAuthor: string;
    colRead: string;
    yellin: string;
    lieberman: string;
    margolies: string;
    guggenheimer: string;
    guggenheimerNotes: string;
    readBavli: (read: number, of: number) => string;
    readPublished: (read: number, of: number) => string;
    readTractates: (n: number) => string;
    readNames: (names: readonly string[]) => string;
    alignTitle: string;
    align: string;
    aheadTitle: string;
    ahead: string;
    roadmapLink: string;
    mapLink: string;
    colText: string;
    colEdition: string;
    colLicense: string;
    publicDomain: string;
    commentariesNote: string;
  };
  contactTitle: string;
  /** Text before the email address (the address itself is CONTACT_EMAIL, always LTR). */
  contactLead: string;
}

const en: Messages = {
  goHome: 'Go to Bein haTalmudim home',
  homeOpenForm: 'Choose a passage to read',
  chooseTalmud: 'Choose Talmud',
  homeSectionLabel: { bavli: 'Daf', yerushalmi: 'Chapter & Halakhah' },
  homeOpen: 'Open',
  homeHeadline: 'Read the Bavli and the Yerushalmi together.',
  homeLead:
    'All 48 tractates, each line opened beside its parallels in the Mishnah, the other Talmud, the Tosefta and the Midrash, with the words that differ highlighted.',
  siteNavLabel: 'Site',
  navConnections: 'Connections',
  navUpdates: 'Updates',
  homePreviewAria: (ref) => `A preview of the reader: ${ref} beside its parallels`,
  homePreviewPassages: 'Passages',
  homePreviewLines: (a, b) => (a === b ? `line ${a}` : `lines ${a}-${b}`),
  homePreviewParallelGroup: 'Parallel shown',
  homePreviewShowParallel: (name) => `Show the ${name} parallel`,
  homePreviewOnAmud: 'On this amud',
  homePreviewSource: 'Source',
  homeStartTitle: 'Start with a famous passage',
  connectionsTitle: 'Connections Across the Rabbinic Corpus',
  connectionsSubtitle:
    'Macro book-level map of deduplicated parallel connections across Talmud Bavli, Talmud Yerushalmi, Tosefta, and Midrash—including within-tractate links and self-parallels.',
  connectionsLoading: 'Loading connections map…',
  connectionsStatVisible: 'Visible connections',
  connectionsStatBooks: 'Active books',
  connectionsStatWithin: 'Within masechet',
  connectionsStatCross: 'Cross-book bridges',
  connectionsFilterCategory: 'Category',
  connectionsFilterProvenance: 'Source',
  connectionsFilterScope: 'Scope',
  connectionsFilterBook: 'Book',
  connectionsAll: 'All',
  connectionsAllBooks: 'All books',
  connectionsScopeWithin: 'Within masechet',
  connectionsScopeCross: 'Across books',
  connectionsProvBaseline: 'Baseline',
  connectionsProvMesorat: 'Mesoret HaShas',
  connectionsProvTk: 'Tosefta Kifshutah',
  connectionsProvYe: 'Yefeh Einayim',
  connectionsProvMarehHapanim: 'Mareh HaPanim',
  connectionsProvGuggenheimer: 'Guggenheimer',
  connectionsProvTextComparison: 'Text comparison',
  connectionsReset: 'Reset filters',
  connectionsCorpusName: {
    bavli: 'Bavli',
    yerushalmi: 'Yerushalmi',
    tosefta: 'Tosefta',
    midrash: 'Midrash',
  },
  connectionsRingAria: 'Macro book-level connections ring across Bavli, Yerushalmi, Tosefta, and Midrash',
  connectionsTopHeading: 'Top connected pairs',
  connectionsPartnersHeading: 'Connected books',
  connectionsWithinBadge: 'Within masechet',
  connectionsSelfLoopLabel: 'Within-book self-parallels',
  connectionsOpenReader: 'Open in Reader',
  connectionsSample: 'Sample',
  connectionsClearSelection: 'Clear selection',
  connectionsNoMatches: 'No connections match the active filters.',
  connectionsVisibleCount: (count) => `${count} connections`,
  connectionsCrossShasNote: (bavliCount, yerushalmiCount, omitted) =>
    `Shows all ${bavliCount} live Bavli books, all ${yerushalmiCount} live Yerushalmi books, and every cited Tosefta and Midrash work (${omitted} one-way links to tractates not yet in the catalog are excluded until those Sedarim go live).`,
  connectionsMultiSourceNote:
    'A single connection may be attested by multiple independent sources, so source filter totals can overlap.',
  updatesTitle: 'Updates & Roadmap',
  updatesSubtitle: 'What is live in Bein haTalmudim today, and what is coming next.',
  updatesLoading: 'Loading live coverage counts…',
  updatesStatTractates: 'Tractates live',
  updatesStatOfShas: (live, total) => (live >= total ? 'Shas complete' : `${total - live} still to come`),
  updatesStatParallels: 'Indexed parallels',
  updatesStatCategories: 'across 4 categories',
  updatesStatTk: 'Tosefta Kifshutah',
  updatesStatYe: 'Yefeh Einayim',
  updatesEntriesCount: (count) => `${count} parallels`,
  updatesSectionLive: 'What’s live',
  updatesSectionNext: 'Coming next',
  updatesLiveCategories: 'Parallel categories',
  updatesLiveIndices: 'Classical indices',
  updatesCategoryName: { 'shared-mishnah': 'Shared Mishnah', 'direct-talmud': 'Talmud', tosefta: 'Tosefta', midrash: 'Midrash' },
  updatesSectionCommentaries: 'Commentaries read in full',
  updatesSectionCommentariesNote: 'These tractates have been checked against all three commentaries. The numbers are the parallels credited to each.',
  updatesColGuggenheimer: 'Guggenheimer',
  updatesColMareh: 'Mareh HaPanim',
  updatesNextCommentaries: 'Guggenheimer, Mareh HaPanim and Tosefta Kifshutah on the tractates after Seder Moed',
  updatesNextYe: (active, total) => `Expanding Yefeh Einayim beyond Berakhot and Shabbat (${active}/${total} → full Shas)`,
  updatesYeInProgress: (pages) => `in progress · ${amudRangeLabel(pages, 'en')}`,
  updatesNextMidrash: 'Deeper Midrash Halakhah and Aggadah parallel mining',
  updatesNextIndices: 'Additional classical indices (Masoret HaTosefta, Gilyon HaShas)',
  updatesSectionCoverage: 'Coverage by Seder',
  updatesSectionCoverageNote: 'Open a Seder to see each tractate’s parallels by source. Tractate names open the reader.',
  updatesExpandAll: 'Expand all',
  updatesCollapseAll: 'Collapse all',
  updatesColTractate: 'Tractate',
  updatesColBaseline: 'Baseline',
  updatesColMesorat: 'Mesoret HaShas',
  updatesColTk: 'Tosefta Kifshutah',
  updatesColYe: 'Yefeh Einayim',
  updatesColTotal: 'Total',
  updatesTalmudOnly: { bavli: 'Bavli only', yerushalmi: 'Yerushalmi only' },
  back: 'Back',
  brand: 'Bein haTalmudim',
  brandSubtitle: 'Bavli · Yerushalmi Parallels',
  talmudGroup: 'Talmud',
  talmudName: { bavli: 'Bavli', yerushalmi: 'Yerushalmi' },
  previousSection: 'Previous section',
  nextSection: 'Next section',
  location: 'Location',
  tractate: 'Tractate',
  tractateName: {
    berakhot: 'Berakhot',
    peah: 'Peah',
    demai: 'Demai',
    kilayim: 'Kilayim',
    sheviit: "Shevi'it",
    terumot: 'Terumot',
    maasrot: "Ma'asrot",
    'maaser-sheni': "Ma'aser Sheni",
    challah: 'Challah',
    orlah: 'Orlah',
    bikkurim: 'Bikkurim',
    shabbat: 'Shabbat',
    eruvin: 'Eruvin',
    pesachim: 'Pesachim',
    shekalim: 'Shekalim',
    yoma: 'Yoma',
    sukkah: 'Sukkah',
    beitzah: 'Beitzah',
    'rosh-hashanah': 'Rosh Hashanah',
    taanit: "Ta'anit",
    megillah: 'Megillah',
    'moed-katan': 'Moed Katan',
    chagigah: 'Chagigah',
    yevamot: 'Yevamot',
    ketubot: 'Ketubot',
    nedarim: 'Nedarim',
    nazir: 'Nazir',
    sotah: 'Sotah',
    gittin: 'Gittin',
    kiddushin: 'Kiddushin',
    'bava-kamma': 'Bava Kamma',
    'bava-metzia': 'Bava Metzia',
    'bava-batra': 'Bava Batra',
    sanhedrin: 'Sanhedrin',
    makkot: 'Makkot',
    shevuot: 'Shevuot',
    'avodah-zarah': 'Avodah Zarah',
    horayot: 'Horayot',
    zevachim: 'Zevachim',
    menachot: 'Menachot',
    chullin: 'Chullin',
    bekhorot: 'Bekhorot',
    arakhin: 'Arakhin',
    temurah: 'Temurah',
    keritot: 'Keritot',
    meilah: "Me'ilah",
    tamid: 'Tamid',
    niddah: 'Niddah',
  },
  talmudUnavailable: (talmud, tractate) => `No ${talmud} Gemara for ${tractate}`,
  comingSoon: (name) => `${name} (Coming soon)`,
  sectionPicker: { bavli: 'Go to daf and amud', yerushalmi: 'Go to chapter and halakha' },
  showParallels: 'Show parallels',
  filterToggle: (on, label) => `${on ? 'Hide' : 'Show'} ${label}`,
  about: 'About',
  aboutTitle: 'About Bein haTalmudim',
  displayMode: 'Display mode',
  bilingual: 'Bilingual',
  hebrewOnly: 'עברית',
  uiLanguage: 'Interface language',
  english: 'English',
  hebrew: 'Hebrew',
  categoryLabel: {
    'shared-mishnah': 'Shared Mishnah',
    'direct-talmud': 'Direct Talmud parallel',
    tosefta: 'Tosefta',
    midrash: 'Midrash',
  },
  categoryShort: { 'shared-mishnah': 'Mishnah', 'direct-talmud': 'Talmud', tosefta: 'Tosefta', midrash: 'Midrash' },
  directParallelIn: { bavli: 'Direct parallel in the Bavli', yerushalmi: 'Direct parallel in the Yerushalmi' },
  directParallelInBoth: 'Direct parallels in the Yerushalmi and the Bavli',
  talmudParallel: { bavli: 'Bavli parallel', yerushalmi: 'Yerushalmi parallel' },
  viaSource: {
    'mesorat-hashas': 'via Mesoret HaShas',
    'yefeh-einayim': 'via Yefeh Einayim',
    'tosefta-kifshutah': 'via Tosefta Kifshutah',
    'mareh-hapanim': 'via Mareh HaPanim',
    guggenheimer: 'via Guggenheimer',
    'text-comparison': 'via text comparison',
  },
  sourceName: {
    sefaria: 'Baseline',
    'mesorat-hashas': 'Mesoret HaShas',
    'yefeh-einayim': 'Yefeh Einayim',
    'tosefta-kifshutah': 'Tosefta Kifshutah',
    'mareh-hapanim': 'Mareh HaPanim',
    guggenheimer: 'Guggenheimer',
    'text-comparison': 'Text comparison',
  },
  sourcePrefix: (label) => `Source: ${label}`,
  sefariaLinkIndex: 'Sefaria link index',
  sharedMishnahMapping: 'Shared Mishnah mapping',
  sefariaLinkType: {
    'mesorat hashas': 'Mesorat HaShas link',
    'related passage': 'related passage',
    related: 'related',
    'mishnah in talmud': 'Mishnah in Talmud',
    reference: 'reference',
    quotation: 'quotation',
    commentary: 'via a commentary',
    midrash: 'midrash link',
    'ein mishpat': 'Ein Mishpat',
  },
  dibburHamatchil: 's.v.',
  sameMishnahIn: { bavli: 'Same Mishnah in the Bavli', yerushalmi: 'Same Mishnah in the Yerushalmi' },
  primaryText: 'Primary text',
  sectionNavigation: (p) => `Section navigation (${p})`,
  previous: 'Previous',
  next: 'Next',
  corpusKicker: { bavli: 'Talmud Bavli · Berakhot', yerushalmi: 'Talmud Yerushalmi · Berakhot' },
  notInBerakhot: 'That section isn’t in Berakhot.',
  notInTractate: (name) => `That section isn’t in ${name}.`,
  goToStart: 'Go to Berakhot 2a',
  goToSection: (label) => `Go to ${label}`,
  loadError: 'Couldn’t load this section.',
  loading: 'Loading…',
  mishnah: 'Mishnah',
  endOfChapter: 'End of chapter',
  translationUnavailable: 'Translation unavailable for this segment',
  railIcon: (hint, count, lines) => `${hint}${count > 1 ? ` (${count} passages)` : ''} for ${lines}`,
  noParallels: (u) => `No mapped parallels on this ${u}`,
  wholeSectionTitle: (label, u) => `${label} for the whole ${u}`,
  wholeSectionRef: (ref, u) => `${ref} (whole ${u})`,
  allFiltered: (u) => `All parallels on this ${u} are hidden by your filters`,
  parallelPassage: 'Parallel passage',
  expandPanel: 'Expand panel',
  collapsePanel: 'Collapse panel',
  closeParallel: 'Close parallel',
  diff: 'Diff',
  diffTitle: 'Highlight words that differ between the two Hebrew/Aramaic passages',
  lowOverlap: 'Few words in common, so differences are not highlighted',
  fromSource: (label, source) => `${label} · from ${source}`,
  allParallels: (n, source) => `← All ${n} parallels for ${source}`,
  parallelUnavailable: 'This parallel is not available.',
  parallelsFor: (source) => `Parallels · ${source}`,
  passageCount: (n) => `${n} passage${n === 1 ? '' : 's'}`,
  openAsPrimary: 'Open as Primary',
  viewOnSefaria: 'View on Sefaria',
  continueOnSefaria: 'Continue on Sefaria',
  showingFirst: (shown, total) => `Showing the first ${shown} of ${total} lines.`,
  hebrewEdition: 'Hebrew',
  englishEdition: 'English',
  passageUnavailable: 'This passage could not be loaded.',
  tryAgain: 'Try again',
  sourcesAndLicenses: 'Sources and licenses',
  courtesyOf: 'Texts and links courtesy of',
  sefaria: 'Sefaria',
  sefariaBadgeAlt: 'Powered by Sefaria',
  independentProject:
    'Bein haTalmudim is an independent project powered by Sefaria data and APIs. It is not built by, endorsed by, or affiliated with Sefaria.',
  linksModifiedNotice:
    'Sefaria’s CC-BY links data has been modified in this catalog (deduplication, normalization, Mesoret HaShas, Tosefta Kifshutah, and build-time span expansion).',
  sefariaUsagePolicy: 'Sefaria Name & Logo Usage Guidelines',
  nonCommercial: 'Non-commercial use only',
  companionEditions: (n) => `Tosefta & Midrash editions (${n})`,
  snapshotExported: (d) => `Snapshot exported ${d}.`,
  licenseTalmud: { bavli: 'Talmud Bavli', yerushalmi: 'Talmud Yerushalmi' },
  aboutPage: {
    subtitle: 'A reference index of parallel passages across the Bavli, the Yerushalmi, the Mishnah, the Tosefta and the Midrashim, read side by side.',
    whatTitle: 'What it does',
    features: [
      { title: 'Side by side', text: 'Each line sits beside its parallels, marked in a margin rail in the style of *Mesoret HaShas*.' },
      { title: 'Hebrew or bilingual', text: 'Read the Hebrew on its own, or with the English under it.' },
      { title: 'Diff', text: 'Highlights the Hebrew words that differ between two passages.' },
    ],
    categoryNote: {
      'shared-mishnah': 'The same mishnah in both Talmuds',
      'direct-talmud': 'Passages in the Bavli and the Yerushalmi',
      tosefta: 'Passages in the Tosefta',
      midrash: 'Midrash Halakhah and Midrash Aggadah',
    },
    referencesTitle: 'References only',
    references: 'Every parallel gives its exact lines and names its source. We write no commentary: what a similarity or a difference means is left to you.',
    coverageTitle: 'Coverage',
    coverageOpen: (live, total) => (live >= total ? `All ${total} tractates of Shas are open.` : `${live} of the ${total} tractates of Shas are open.`),
    coverageSee: ['See ', ' for progress by Seder and source, and ', ' for how the books link to each other.'],
    howTitle: 'How we find parallels',
    startTitle: 'Start from Sefaria’s open links',
    start:
      'We take Sefaria’s links for shared Mishnah, Bavli to Yerushalmi, Tosefta and Midrash. We leave out later commentaries and halakhic codes, and merge overlapping Tosefta editions such as Lieberman and Vilna.',
    indicesTitle: 'Add the classical indices',
    indices: 'Traditional cross-references record parallels that automated links miss.',
    colIndex: 'Index',
    colAuthor: 'Author',
    colRead: 'Read so far',
    yellin: 'R’ Aryeh Leib Yellin',
    lieberman: 'R’ Saul Lieberman',
    margolies: 'R’ Moshe Margolies, author of *Pnei Moshe*',
    guggenheimer: 'Heinrich Guggenheimer',
    guggenheimerNotes: 'Notes on the Yerushalmi',
    readBavli: (read, of) => (read >= of ? `All ${of} Bavli tractates` : `${read} of ${of} Bavli tractates`),
    readPublished: (read, of) => (read >= of ? `All ${of} published tractates` : `${read} of ${of} published tractates`),
    readTractates: (n) => (n === 1 ? '1 tractate' : `${n} tractates`),
    readNames: (names) => (names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : (names[0] ?? '—')),
    alignTitle: 'Align and review',
    align:
      'Each parallel is anchored to its exact passage, not a whole chapter. Hebrew overlap is scored without regard to *nikud* or *ktiv malei / chaser* spelling. References mined from scholarly works are reviewed by hand.',
    aheadTitle: 'Where we are heading',
    ahead:
      'The goal is every parallel between the Bavli and the Yerushalmi, and from both to the Tosefta and the Midrashim, tractate by tractate. We also plan to let you open any two Sefaria texts side by side.',
    roadmapLink: 'See the full roadmap',
    mapLink: 'Explore the connections map',
    colText: 'Text',
    colEdition: 'Edition',
    colLicense: 'License',
    publicDomain: 'Public domain',
    commentariesNote:
      'From the commentaries we use only their references to parallel passages, and reproduce none of their commentary. Live tractates request these same Talmud editions from the Sefaria API. Individual editions carry their own licenses (such as CC-BY, public domain, or unverified/restricted), and every parallel lists its own in the parallel panel.',
  },
  contactTitle: 'Contact',
  contactLead: 'Questions, feedback, or corrections? Email',
};

const heUnit = (u: Unit) => (u === 'amud' ? 'בעמוד זה' : 'בהלכה זו');

const he: Messages = {
  goHome: 'חזרה לעמוד הבית של בין התלמודים',
  homeOpenForm: 'בחירת קטע לקריאה',
  chooseTalmud: 'בחירת תלמוד',
  homeSectionLabel: { bavli: 'דף', yerushalmi: 'פרק והלכה' },
  homeOpen: 'פתח',
  homeHeadline: 'הבבלי והירושלמי, זה לצד זה',
  homeLead: 'כל 48 המסכתות, וכל שורה נפתחת לצד מקבילותיה במשנה, בתלמוד השני, בתוספתא ובמדרש, עם הדגשת המילים השונות.',
  siteNavLabel: 'ניווט באתר',
  navConnections: 'קשרים',
  navUpdates: 'עדכונים',
  homePreviewAria: (ref) => `תצוגה מקדימה של הקורא: ${ref} לצד מקבילותיו`,
  homePreviewPassages: 'קטעים',
  homePreviewLines: (a, b) => (a === b ? `שורה ${a}` : `שורות ${a}–${b}`),
  homePreviewParallelGroup: 'המקבילה המוצגת',
  homePreviewShowParallel: (name) => `הצגת המקבילה מן ה${name}`,
  homePreviewOnAmud: 'בעמוד זה',
  homePreviewSource: 'מקור',
  homeStartTitle: 'התחילו בסוגיה מפורסמת',
  connectionsTitle: 'מפת הקשרים בין ספרי חז״ל',
  connectionsSubtitle:
    'מבט־על ברמת הספר של הקשרים הממופים (ללא ספירה כפולה) בין תלמוד בבלי, תלמוד ירושלמי, תוספתא ומדרש — כולל קשרים בתוך המסכת ומקבילות פנימיות.',
  connectionsLoading: 'טוען את מפת הקשרים…',
  connectionsStatVisible: 'קשרים מוצגים',
  connectionsStatBooks: 'ספרים פעילים',
  connectionsStatWithin: 'בתוך המסכת',
  connectionsStatCross: 'גשרים בין ספרים',
  connectionsFilterCategory: 'קטגוריה',
  connectionsFilterProvenance: 'מקור',
  connectionsFilterScope: 'היקף',
  connectionsFilterBook: 'ספר',
  connectionsAll: 'הכול',
  connectionsAllBooks: 'כל הספרים',
  connectionsScopeWithin: 'בתוך המסכת',
  connectionsScopeCross: 'בין ספרים שונים',
  connectionsProvBaseline: 'בסיס',
  connectionsProvMesorat: 'מסורת הש״ס',
  connectionsProvTk: 'תוספתא כפשוטה',
  connectionsProvYe: 'יפה עיניים',
  connectionsProvMarehHapanim: 'מראה הפנים',
  connectionsProvGuggenheimer: 'גוגנהיימר',
  connectionsProvTextComparison: 'השוואת הטקסטים',
  connectionsReset: 'איפוס מסננים',
  connectionsCorpusName: {
    bavli: 'בבלי',
    yerushalmi: 'ירושלמי',
    tosefta: 'תוספתא',
    midrash: 'מדרש',
  },
  connectionsRingAria: 'מעגל קשרים ברמת הספר בין בבלי, ירושלמי, תוספתא ומדרש',
  connectionsTopHeading: 'הזוגות המקושרים ביותר',
  connectionsPartnersHeading: 'ספרים מקושרים',
  connectionsWithinBadge: 'בתוך המסכת',
  connectionsSelfLoopLabel: 'מקבילות פנימיות בתוך המסכת',
  connectionsOpenReader: 'פתח בקורא',
  connectionsSample: 'דוגמה',
  connectionsClearSelection: 'נקה בחירה',
  connectionsNoMatches: 'אין קשרים התואמים את המסננים שנבחרו.',
  connectionsVisibleCount: (count) => `${count} קשרים`,
  connectionsCrossShasNote: (bavliCount, yerushalmiCount, omitted) =>
    `מציג את כל ${bavliCount} מסכתות הבבלי ו־${yerushalmiCount} מסכתות הירושלמי הזמינות, יחד עם כל ספרי התוספתא והמדרש המקושרים (${omitted} הפניות חד־כיווניות למסכתות שטרם נוספו לקטלוג יופיעו עם הרחבת הסדרים).`,
  connectionsMultiSourceNote:
    'קשר אחד עשוי להיות מאושש על ידי כמה מקורות בלתי תלויים, ולכן סיכומי המסננים לפי מקור עשויים לחפוף.',
  updatesTitle: 'עדכונים ומפת דרכים',
  updatesSubtitle: 'מה כבר זמין בבין התלמודים, ומה צפוי בקרוב.',
  updatesLoading: 'טוען נתוני כיסוי עדכניים…',
  updatesStatTractates: 'מסכתות זמינות',
  updatesStatOfShas: (live, total) => (live >= total ? 'הש״ס הושלם' : `עוד ${total - live} בדרך`),
  updatesStatParallels: 'מקבילות ממופות',
  updatesStatCategories: 'ב־4 קטגוריות',
  updatesStatTk: 'תוספתא כפשוטה',
  updatesStatYe: 'יפה עיניים',
  updatesEntriesCount: (count) => `${count} מקבילות`,
  updatesSectionLive: 'מה כבר זמין',
  updatesSectionNext: 'בקרוב',
  updatesLiveCategories: 'קטגוריות מקבילות',
  updatesLiveIndices: 'מפתחות קלאסיים',
  updatesCategoryName: { 'shared-mishnah': 'משנה משותפת', 'direct-talmud': 'תלמוד', tosefta: 'תוספתא', midrash: 'מדרש' },
  updatesSectionCommentaries: 'פירושים שנקראו במלואם',
  updatesSectionCommentariesNote: 'מסכתות אלה נבדקו מול שלושת הפירושים. המספרים הם המקבילות המיוחסות לכל פירוש.',
  updatesColGuggenheimer: 'גוגנהיימר',
  updatesColMareh: 'מראה הפנים',
  updatesNextCommentaries: 'גוגנהיימר, מראה הפנים ותוספתא כפשוטה על המסכתות שאחרי סדר מועד',
  updatesNextYe: (active, total) => `הרחבת יפה עיניים מעבר למסכתות ברכות ושבת (${active}/${total} ← כל הש״ס)`,
  updatesYeInProgress: (pages) => `בתהליך · ${amudRangeLabel(pages, 'he')}`,
  updatesNextMidrash: 'כריית מקבילות מעמיקה יותר במדרשי ההלכה והאגדה',
  updatesNextIndices: 'מפתחות קלאסיים נוספים (מסורת התוספתא, גיליון הש״ס)',
  updatesSectionCoverage: 'כיסוי לפי סדר',
  updatesSectionCoverageNote: 'פתחו סדר כדי לראות את מקבילות כל מסכת לפי מקור. לחיצה על שם מסכת פותחת אותה בקורא.',
  updatesExpandAll: 'פתח הכול',
  updatesCollapseAll: 'סגור הכול',
  updatesColTractate: 'מסכת',
  updatesColBaseline: 'בסיס',
  updatesColMesorat: 'מסורת הש״ס',
  updatesColTk: 'תוספתא כפשוטה',
  updatesColYe: 'יפה עיניים',
  updatesColTotal: 'סה״כ',
  updatesTalmudOnly: { bavli: 'בבלי בלבד', yerushalmi: 'ירושלמי בלבד' },
  back: 'חזרה',
  brand: 'בין התלמודים',
  brandSubtitle: 'מקבילות בבלי · ירושלמי',
  talmudGroup: 'תלמוד',
  talmudName: { bavli: 'בבלי', yerushalmi: 'ירושלמי' },
  previousSection: 'הקטע הקודם',
  nextSection: 'הקטע הבא',
  location: 'מיקום',
  tractate: 'מסכת',
  tractateName: {
    berakhot: 'ברכות',
    peah: 'פאה',
    demai: 'דמאי',
    kilayim: 'כלאים',
    sheviit: 'שביעית',
    terumot: 'תרומות',
    maasrot: 'מעשרות',
    'maaser-sheni': 'מעשר שני',
    challah: 'חלה',
    orlah: 'ערלה',
    bikkurim: 'ביכורים',
    shabbat: 'שבת',
    eruvin: 'עירובין',
    pesachim: 'פסחים',
    shekalim: 'שקלים',
    yoma: 'יומא',
    sukkah: 'סוכה',
    beitzah: 'ביצה',
    'rosh-hashanah': 'ראש השנה',
    taanit: 'תענית',
    megillah: 'מגילה',
    'moed-katan': 'מועד קטן',
    chagigah: 'חגיגה',
    yevamot: 'יבמות',
    ketubot: 'כתובות',
    nedarim: 'נדרים',
    nazir: 'נזיר',
    sotah: 'סוטה',
    gittin: 'גיטין',
    kiddushin: 'קידושין',
    'bava-kamma': 'בבא קמא',
    'bava-metzia': 'בבא מציעא',
    'bava-batra': 'בבא בתרא',
    sanhedrin: 'סנהדרין',
    makkot: 'מכות',
    shevuot: 'שבועות',
    'avodah-zarah': 'עבודה זרה',
    horayot: 'הוריות',
    zevachim: 'זבחים',
    menachot: 'מנחות',
    chullin: 'חולין',
    bekhorot: 'בכורות',
    arakhin: 'ערכין',
    temurah: 'תמורה',
    keritot: 'כריתות',
    meilah: 'מעילה',
    tamid: 'תמיד',
    niddah: 'נידה',
  },
  talmudUnavailable: (talmud, tractate) => `אין גמרא ${talmud} למסכת ${tractate}`,
  comingSoon: (name) => `${name} (בקרוב)`,
  sectionPicker: { bavli: 'מעבר לדף ולעמוד', yerushalmi: 'מעבר לפרק ולהלכה' },
  showParallels: 'הצגת מקבילות',
  filterToggle: (on, label) => `${on ? 'הסתרת' : 'הצגת'} ${label}`,
  about: 'אודות',
  aboutTitle: 'אודות בין התלמודים',
  displayMode: 'מצב תצוגה',
  bilingual: 'דו-לשוני',
  hebrewOnly: 'עברית בלבד',
  uiLanguage: 'שפת הממשק',
  english: 'אנגלית',
  hebrew: 'עברית',
  categoryLabel: {
    'shared-mishnah': 'משנה משותפת',
    'direct-talmud': 'מקבילה תלמודית',
    tosefta: 'תוספתא',
    midrash: 'מדרש',
  },
  categoryShort: { 'shared-mishnah': 'משנה', 'direct-talmud': 'תלמוד', tosefta: 'תוספתא', midrash: 'מדרש' },
  directParallelIn: { bavli: 'מקבילה ישירה בבבלי', yerushalmi: 'מקבילה ישירה בירושלמי' },
  directParallelInBoth: 'מקבילות ישירות בירושלמי ובבבלי',
  talmudParallel: { bavli: 'מקבילה בבבלי', yerushalmi: 'מקבילה בירושלמי' },
  viaSource: {
    'mesorat-hashas': 'עפ״י מסורת הש״ס',
    'yefeh-einayim': 'עפ״י יפה עיניים',
    'tosefta-kifshutah': 'עפ״י תוספתא כפשוטה',
    'mareh-hapanim': 'עפ״י מראה הפנים',
    guggenheimer: 'עפ״י גוגנהיימר',
    'text-comparison': 'עפ״י השוואת הטקסטים',
  },
  sourceName: {
    sefaria: 'בסיס',
    'mesorat-hashas': 'מסורת הש״ס',
    'yefeh-einayim': 'יפה עיניים',
    'tosefta-kifshutah': 'תוספתא כפשוטה',
    'mareh-hapanim': 'מראה הפנים',
    guggenheimer: 'גוגנהיימר',
    'text-comparison': 'השוואת הטקסטים',
  },
  sourcePrefix: (label) => `מקור: ${label}`,
  sefariaLinkIndex: 'מפתח הקישורים של ספריא',
  sharedMishnahMapping: 'התאמת משנה משותפת',
  sefariaLinkType: {
    'mesorat hashas': 'קישור מסורת הש״ס',
    'related passage': 'קטע קשור',
    related: 'קשור',
    'mishnah in talmud': 'משנה בתלמוד',
    reference: 'הפניה',
    quotation: 'ציטוט',
    commentary: 'דרך פרשן',
    midrash: 'קישור מדרש',
    'ein mishpat': 'עין משפט',
  },
  dibburHamatchil: 'ד״ה',
  sameMishnahIn: { bavli: 'אותה משנה בבבלי', yerushalmi: 'אותה משנה בירושלמי' },
  primaryText: 'הטקסט הראשי',
  sectionNavigation: (p) => `ניווט בין קטעים (${p === 'top' ? 'למעלה' : 'למטה'})`,
  previous: 'הקודם',
  next: 'הבא',
  corpusKicker: { bavli: 'תלמוד בבלי · מסכת ברכות', yerushalmi: 'תלמוד ירושלמי · מסכת ברכות' },
  notInBerakhot: 'קטע זה אינו במסכת ברכות.',
  notInTractate: (name) => `קטע זה אינו במסכת ${name}.`,
  goToStart: 'מעבר לברכות דף ב׳ ע״א',
  goToSection: (label) => `מעבר אל ${label}`,
  loadError: 'לא הצלחנו לטעון את הקטע.',
  loading: 'טוען…',
  mishnah: 'משנה',
  endOfChapter: 'סוף הפרק',
  translationUnavailable: 'אין תרגום לקטע זה',
  railIcon: (hint, count, lines) => `${hint}${count > 1 ? ` (${count} קטעים)` : ''} ל־${lines}`,
  noParallels: (u) => `אין מקבילות ממופות ${heUnit(u)}`,
  wholeSectionTitle: (label, u) => `${label} ${u === 'amud' ? 'לכל העמוד' : 'לכל ההלכה'}`,
  wholeSectionRef: (ref, u) => `${ref} (${u === 'amud' ? 'כל העמוד' : 'כל ההלכה'})`,
  allFiltered: (u) => `כל המקבילות ${heUnit(u)} מוסתרות על ידי המסננים`,
  parallelPassage: 'קטע מקביל',
  expandPanel: 'הרחבת החלונית',
  collapsePanel: 'כיווץ החלונית',
  closeParallel: 'סגירת המקבילה',
  diff: 'השוואה',
  diffTitle: 'הדגשת המילים השונות בין שני הקטעים בעברית ובארמית',
  lowOverlap: 'מעט מילים משותפות, ולכן ההבדלים אינם מודגשים',
  fromSource: (label, source) => `${label} · מתוך ${source}`,
  // In right-to-left text "back" points right.
  allParallels: (n, source) => `→ כל ${n} המקבילות ל${source}`,
  parallelUnavailable: 'מקבילה זו אינה זמינה.',
  parallelsFor: (source) => `מקבילות · ${source}`,
  passageCount: (n) => (n === 1 ? 'קטע אחד' : `${n} קטעים`),
  openAsPrimary: 'פתח כטקסט ראשי',
  viewOnSefaria: 'צפייה בספריא',
  continueOnSefaria: 'המשך בספריא',
  showingFirst: (shown, total) => `מוצגות ${shown} השורות הראשונות מתוך ${total}.`,
  hebrewEdition: 'עברית',
  englishEdition: 'אנגלית',
  passageUnavailable: 'לא ניתן לטעון קטע זה.',
  tryAgain: 'נסו שוב',
  sourcesAndLicenses: 'מקורות ורישיונות',
  courtesyOf: 'הטקסטים והקישורים באדיבות',
  sefaria: 'ספריא (Sefaria)',
  sefariaBadgeAlt: 'מופעל באמצעות ספריא',
  independentProject:
    'בין התלמודים הוא מיזם עצמאי המופעל באמצעות נתוני ספריא וממשקיה. הוא לא נבנה על ידי ספריא, אינו מאושר על ידה ואינו משויך אליה.',
  linksModifiedNotice:
    'נתוני הקישורים של ספריא ברישיון ייחוס פתוח עברו התאמות בקטלוג זה (ניפוי כפילויות, נרמול, שילוב מסורת הש״ס ותוספתא כפשוטה, והרחבת טווחים בזמן הבנייה).',
  sefariaUsagePolicy: 'הנחיות השימוש בשם ובסמליל של ספריא',
  nonCommercial: 'לשימוש לא מסחרי בלבד',
  companionEditions: (n) => `מהדורות התוספתא והמדרש (${n})`,
  snapshotExported: (d) => `הנתונים נלקחו מספריא בתאריך ${d}.`,
  licenseTalmud: { bavli: 'תלמוד בבלי', yerushalmi: 'תלמוד ירושלמי' },
  aboutPage: {
    subtitle: 'מפתח לקטעים מקבילים בבבלי, בירושלמי, במשנה, בתוספתא ובמדרשים, לקריאה זה לצד זה.',
    whatTitle: 'מה יש באתר',
    features: [
      { title: 'זה לצד זה', text: 'כל שורה מוצגת לצד המקבילות שלה, המסומנות בפס שוליים בסגנון מסורת הש״ס.' },
      { title: 'עברית בלבד או דו־לשוני', text: 'אפשר לקרוא את המקור לבדו, או עם התרגום לאנגלית מתחתיו.' },
      { title: 'השוואה', text: 'הדגשת המילים העבריות השונות בין שני קטעים.' },
    ],
    categoryNote: {
      'shared-mishnah': 'אותה משנה בשני התלמודים',
      'direct-talmud': 'קטעים בבבלי ובירושלמי',
      tosefta: 'קטעים בתוספתא',
      midrash: 'מדרשי הלכה ומדרשי אגדה',
    },
    referencesTitle: 'הפניות בלבד',
    references: 'כל מקבילה מציינת את שורותיה המדויקות ואת מקורה. איננו כותבים פירוש: משמעות הדמיון או ההבדל נתונה בידי הלומד.',
    coverageTitle: 'היקף הכיסוי',
    coverageOpen: (live, total) => (live >= total ? `כל ${total} מסכתות הש״ס פתוחות לקריאה.` : `${live} מתוך ${total} מסכתות הש״ס פתוחות לקריאה.`),
    coverageSee: ['ההתקדמות לפי סדר ומקור מופיעה בעמוד ', ', והקשרים בין הספרים מוצגים בעמוד ', '.'],
    howTitle: 'איך אנו מאתרים מקבילות',
    startTitle: 'מתחילים מן הקישורים הפתוחים של ספריא',
    start:
      'אנו נעזרים בקישורים של ספריא למשנה המשותפת, בין הבבלי לירושלמי, לתוספתא ולמדרש. איננו כוללים פרשנים מאוחרים וספרי הלכה, ואנו מאחדים מהדורות חופפות של התוספתא, כגון ליברמן ווילנה.',
    indicesTitle: 'מוסיפים את המפתחות הקלאסיים',
    indices: 'ספרי ההפניות המסורתיים רושמים מקבילות שאינן מופיעות בקישורים האוטומטיים.',
    colIndex: 'מפתח',
    colAuthor: 'מחבר',
    colRead: 'נקרא עד כה',
    yellin: 'רבי אריה לייב ילין',
    lieberman: 'רבי שאול ליברמן',
    margolies: 'רבי משה מרגלית, בעל ״פני משה״',
    guggenheimer: 'היינריך גוגנהיימר',
    guggenheimerNotes: 'הערות על הירושלמי',
    readBavli: (read, of) => (read >= of ? `כל ${of} מסכתות הבבלי` : `${read} מתוך ${of} מסכתות הבבלי`),
    readPublished: (read, of) => (read >= of ? `כל ${of} המסכתות שיצאו לאור` : `${read} מתוך ${of} המסכתות שיצאו לאור`),
    readTractates: (n) => (n === 1 ? 'מסכת אחת' : `${n} מסכתות`),
    readNames: (names) => (names.length > 1 ? `${names.slice(0, -1).join(', ')} ו${names.at(-1)}` : (names[0] ?? '—')),
    alignTitle: 'מיישרים ובודקים',
    align:
      'כל מקבילה מכוונת לקטע המדויק ולא לפרק שלם. החפיפה בין הנוסחים נמדדת בלי להתחשב בניקוד ובכתיב מלא או חסר. הפניות שנאספו מספרי פרשנות ומחקר נבדקות ידנית.',
    aheadTitle: 'לאן אנו שואפים להגיע',
    ahead:
      'היעד הוא כל המקבילות בין הבבלי לירושלמי, ומשניהם לתוספתא ולמדרשים, מסכת אחר מסכת. בכוונתנו גם לאפשר פתיחה של כל שני טקסטים מספריא זה לצד זה.',
    roadmapLink: 'למפת הדרכים המלאה',
    mapLink: 'למפת הקשרים',
    colText: 'טקסט',
    colEdition: 'מהדורה',
    colLicense: 'רישיון',
    publicDomain: 'נחלת הכלל',
    commentariesNote:
      'מן הפירושים אנו נוטלים רק את ההפניות לקטעים מקבילים, ואיננו מביאים מדברי הפירוש עצמו. המסכתות החיות טוענות את אותן מהדורות תלמוד מממשק ספריא. למהדורות השונות רישיונות משלהן (כגון רישיון ייחוס פתוח, נחלת הכלל, או מהדורות מוגבלות או שרישיונן טרם אומת), וכל מקבילה מפרטת את רישיונותיה בחלונית המקבילה.',
  },
  contactTitle: 'יצירת קשר',
  contactLead: 'שאלות, הערות או תיקונים? כתבו ל־',
};

/** Contact address shown on /about (D-021). */
export const CONTACT_EMAIL = 'natefein@gmail.com';

export const MESSAGES: Record<UiLang, Messages> = { en, he };

/** "2a-11b" -> "2a–11b" / "ב׳ ע״א–י״א ע״ב" (D-048). */
export function amudRangeLabel(pages: string, lang: UiLang): string {
  const amud = (a: string) => {
    const m = a.match(/^(\d+)([ab])$/);
    if (!m) return a;
    return lang === 'he' ? `${hebrewNumeral(Number(m[1]))} ${m[2] === 'a' ? 'ע״א' : 'ע״ב'}` : a;
  };
  return pages.split('-').map(amud).join('–');
}

export const isUiLang = (v: unknown): v is UiLang => v === 'en' || v === 'he';

/** Provided once by the reader root; components default to English when rendered on their own. */
export const UiLangContext = createContext<UiLang>('en');

export function useI18n() {
  const lang = useContext(UiLangContext);
  return { lang, t: MESSAGES[lang], dir: (lang === 'he' ? 'rtl' : 'ltr') as 'rtl' | 'ltr' };
}

/** "he" when a string contains Hebrew letters (used to mark data-derived labels such as citations). */
export const langOf = (s: string): UiLang => (/[א-ת]/.test(s) ? 'he' : 'en');

export const formatNumber = (n: number, lang: UiLang) => n.toLocaleString(lang === 'he' ? 'he-IL' : 'en-US');

// ---------------------------------------------------------------- Talmud locations

/** "2a" → "ב׳ ע״א"; "1:2" → "א׳:ב׳". */
export function hebrewSectionShort(talmud: Talmud, sectionId: string): string {
  if (talmud === 'bavli') {
    const m = sectionId.match(/^(\d+)([ab])$/);
    return m ? `${hebrewNumeral(Number(m[1]))} ${m[2] === 'a' ? 'ע״א' : 'ע״ב'}` : sectionId;
  }
  return sectionId
    .split(':')
    .map((x) => hebrewNumeral(Number(x)))
    .join(':');
}

/** Short label for Previous/Next buttons: "2b" / "ב׳ ע״ב". */
export function sectionShort(talmud: Talmud, sectionId: string, lang: UiLang): string {
  return lang === 'he' ? hebrewSectionShort(talmud, sectionId) : sectionId;
}

/** Option text in the location picker: "Daf 2a" / "דף ב׳ ע״א", "Ch. 1 · Hal. 1" / "פרק א׳ · הלכה א׳". */
export function sectionPickerLabel(talmud: Talmud, sectionId: string, lang: UiLang): string {
  if (talmud === 'bavli') return lang === 'he' ? `דף ${hebrewSectionShort(talmud, sectionId)}` : `Daf ${sectionId}`;
  const [ch, hal] = sectionId.split(':').map(Number);
  return lang === 'he' ? `פרק ${hebrewNumeral(ch!)} · הלכה ${hebrewNumeral(hal!)}` : `Ch. ${ch} · Hal. ${hal}`;
}

/** Corpus kicker above the section title, e.g. "Talmud Bavli · Shabbat" / "תלמוד בבלי · מסכת שבת". */
export function corpusKickerFor(talmud: Talmud, tractate: TractateId, lang: UiLang): string {
  const name = MESSAGES[lang].tractateName[tractate];
  if (lang === 'he') return talmud === 'bavli' ? `תלמוד בבלי · מסכת ${name}` : `תלמוד ירושלמי · מסכת ${name}`;
  return talmud === 'bavli' ? `Talmud Bavli · ${name}` : `Talmud Yerushalmi · ${name}`;
}

/** Hebrew page title: "ברכות דף ב׳ ע״א" / "ירושלמי ברכות פרק א׳ הלכה א׳". */
export function hebrewSectionTitle(talmud: Talmud, sectionId: string, tractate: TractateId = 'berakhot'): string {
  const book = MESSAGES.he.tractateName[tractate];
  if (talmud === 'bavli') return `${book} דף ${hebrewSectionShort(talmud, sectionId)}`;
  const [ch, hal] = sectionId.split(':').map(Number);
  return `ירושלמי ${book} פרק ${hebrewNumeral(ch!)} הלכה ${hebrewNumeral(hal!)}`;
}

/** A Talmud location with optional line span: "Berakhot 2a:1-5" / "ברכות ב׳ ע״א:א׳–ה׳". */
export function talmudRefLabel(
  talmud: Talmud,
  sectionId: string,
  span: readonly [number, number] | null,
  lang: UiLang,
  tractate: TractateId = 'berakhot',
): string {
  if (lang === 'en') {
    const name = MESSAGES.en.tractateName[tractate];
    const book = talmud === 'bavli' ? name : `Yerushalmi ${name}`;
    if (!span) return `${book} ${sectionId}`;
    return `${book} ${sectionId}:${span[0]}${span[1] !== span[0] ? `-${span[1]}` : ''}`;
  }
  const name = MESSAGES.he.tractateName[tractate];
  const book = talmud === 'bavli' ? name : `ירושלמי ${name}`;
  const where = `${book} ${hebrewSectionShort(talmud, sectionId)}`;
  if (!span) return where;
  return `${where}:${hebrewNumeral(span[0])}${span[1] !== span[0] ? `–${hebrewNumeral(span[1])}` : ''}`;
}

/** Lines label for margin-rail tooltips, from a span's canonical source ref. */
export function spanLinesLabel(entry: ParallelEntry | undefined, fallback: string, lang: UiLang): string {
  const s = entry?.sourceRef;
  if (lang === 'en' || !s || (s.corpus !== 'bavli' && s.corpus !== 'yerushalmi')) return fallback;
  const span = s.startSegment ? ([s.startSegment, s.endSegment ?? s.startSegment] as const) : null;
  return talmudRefLabel(s.corpus, s.sectionId, span, lang, tractateIdForBookTitle(s.book) ?? 'berakhot');
}

/** Citation of a parallel's target. Hebrew uses Talmud formatting or Sefaria's heRef (D-022). */
export function citationLabel(entry: ParallelEntry, lang: UiLang): string {
  const t = entry.targetRef;
  if (t.corpus === 'bavli' || t.corpus === 'yerushalmi') {
    if (lang === 'en') return t.corpus === 'yerushalmi' ? t.canonicalRef.replace('Jerusalem Talmud', 'Yerushalmi') : t.canonicalRef;
    const span = t.startSegment ? ([t.startSegment, t.endSegment ?? t.startSegment] as const) : null;
    return talmudRefLabel(t.corpus, t.sectionId, span, 'he', tractateIdForBookTitle(t.book) ?? 'berakhot');
  }
  if (t.corpus === 'yerushalmi-other') {
    // Its section is spelled "Jerusalem Talmud Shabbat 1:2" (D-088).
    const span = t.startSegment ? ([t.startSegment, t.endSegment ?? t.startSegment] as const) : null;
    return talmudRefLabel('yerushalmi', t.sectionId.split(' ').at(-1)!, span, lang, tractateIdForBookTitle(t.book) ?? 'berakhot');
  }
  return lang === 'he' && t.heRef ? t.heRef : t.canonicalRef;
}

/** Short hint for badge tooltips, e.g. "Direct parallel in the Yerushalmi". */
export function categoryHint(category: ParallelCategory, entries: ParallelEntry[], lang: UiLang): string {
  const t = MESSAGES[lang];
  const sides = new Set(entries.map(targetTalmud));
  const corpus: Talmud = sides.size === 1 && sides.has('bavli') ? 'bavli' : 'yerushalmi';
  if (category === 'direct-talmud') return sides.size > 1 ? t.directParallelInBoth : t.directParallelIn[corpus];
  if (category === 'shared-mishnah') return t.sameMishnahIn[corpus];
  return t.categoryLabel[category];
}

/** Group label of one parallel, naming the target's Talmud for direct-talmud ("Bavli parallel", D-027). */
export function parallelLabel(entry: ParallelEntry, lang: UiLang): string {
  const t = MESSAGES[lang];
  return entry.category === 'direct-talmud' ? t.talmudParallel[targetTalmud(entry)] : t.categoryLabel[entry.category];
}

/** The curated source to credit, or null for entries from Sefaria's link graph. */
export const curatedProvenance = (entry: ParallelEntry): CuratedProvenance | null =>
  entry.provenance && entry.provenance !== 'sefaria' ? entry.provenance : null;

/** Append localized chapter:halakha suffix when a provenance ref carries one (D-032). */
function appendProvenanceLocation(base: string, ref: string | null | undefined, lang: UiLang): string {
  if (!ref) return base;
  const m = ref.match(/(\d+):(\d+)(?::\d+)*$/);
  if (!m) return base;
  const loc = lang === 'he' ? `${hebrewNumeral(Number(m[1]))}:${hebrewNumeral(Number(m[2]))}` : `${m[1]}:${m[2]}`;
  return `${base} ${loc}`;
}

/** Localized provenance credit, appending chapter:halakha when provenanceRef carries one (D-032). */
export function provenanceCreditLabel(entry: ParallelEntry, lang: UiLang): string | null {
  const prov = curatedProvenance(entry);
  if (!prov) return null;
  return appendProvenanceLocation(MESSAGES[lang].viaSource[prov], entry.provenanceRef, lang);
}

/**
 * The honest source of a parallel from Sefaria's link graph (D-046): "Shared Mishnah mapping" for shared-Mishnah pairs,
 * otherwise "Sefaria link index", qualified by Sefaria's own link type(s) when the record has one.
 */
export function sefariaSourceLabel(entry: ParallelEntry, lang: UiLang): string {
  const t = MESSAGES[lang];
  if (entry.category === 'shared-mishnah') return t.sharedMishnahMapping;
  const types = [...new Set(entry.linkTypes ?? [])]
    .filter((x): x is SefariaLinkType => (SEFARIA_LINK_TYPES as readonly string[]).includes(x))
    .map((x) => t.sefariaLinkType[x]);
  return types.length ? `${t.sefariaLinkIndex} (${types.join(', ')})` : t.sefariaLinkIndex;
}

export interface DisplayAttestation {
  source: Provenance;
  /** Short badge label (used when multiple sources attest the same parallel, D-041). */
  shortLabel: string;
  /** Full "via …" credit label (used when a single curated source attests the parallel). */
  viaLabel: string | null;
  ref?: string;
  url?: string;
  note?: string;
  isPrimary: boolean;
}

/**
 * Returns every attesting source to display for an entry (D-041):
 *   - Plain Sefaria-only entries (no curated primary and no corroborating attestations) -> [] (unadorned).
 *   - Single curated source -> [primary] (renders identically to D-027 / D-032).
 *   - Multi-source corroborated entry -> [primary, ...alsoAttestedBy].
 */
export function entryAttestations(entry: ParallelEntry, lang: UiLang): DisplayAttestation[] {
  const primary: Provenance = entry.provenance ?? 'sefaria';
  const extras = entry.alsoAttestedBy ?? [];
  if (primary === 'sefaria' && extras.length === 0) return [];

  const msgs = MESSAGES[lang];
  const out: DisplayAttestation[] = [
    {
      source: primary,
      shortLabel: primary === 'sefaria' ? sefariaSourceLabel(entry, lang) : appendProvenanceLocation(msgs.sourceName[primary], entry.provenanceRef, lang),
      viaLabel: primary === 'sefaria' ? null : appendProvenanceLocation(msgs.viaSource[primary], entry.provenanceRef, lang),
      ...(entry.provenanceRef ? { ref: entry.provenanceRef } : {}),
      ...(entry.provenanceUrl ? { url: entry.provenanceUrl } : {}),
      isPrimary: true,
    },
  ];
  for (const att of extras) {
    out.push({
      source: att.source,
      shortLabel: att.source === 'sefaria' ? sefariaSourceLabel(entry, lang) : appendProvenanceLocation(msgs.sourceName[att.source], att.ref, lang),
      viaLabel: att.source === 'sefaria' ? null : appendProvenanceLocation(msgs.viaSource[att.source], att.ref, lang),
      ...(att.ref ? { ref: att.ref } : {}),
      ...(att.url ? { url: att.url } : {}),
      ...(att.note ? { note: att.note } : {}),
      isPrimary: false,
    });
  }
  return out;
}

/**
 * Every source to show for an entry, never empty (D-046): the curated / corroborating attestations of
 * entryAttestations(), or — for a plain Sefaria-graph parallel — the Sefaria source itself.
 */
export function entrySources(entry: ParallelEntry, lang: UiLang): DisplayAttestation[] {
  const list = entryAttestations(entry, lang);
  if (list.length) return list;
  return [{ source: 'sefaria', shortLabel: sefariaSourceLabel(entry, lang), viaLabel: null, isPrimary: true }];
}
