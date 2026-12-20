// Interface language (D-022): every user-facing UI string in English and Hebrew, plus Hebrew
// formatting of Talmud locations. The interface language is independent of the text display mode
// (Bilingual / Hebrew-only). The outer frame stays LTR in both languages; Hebrew chrome is marked
// lang="he" (inherited from the reader root) and multi-word Hebrew blocks get dir="rtl".
//
// Long-form About prose lives in AboutDialog.tsx (one block per language) because it carries inline
// emphasis; its headings and every short string are here.

import { createContext, useContext } from 'react';

import { hebrewNumeral } from '../core/hebrewNumerals';
import type { ConnectionCorpus, ParallelCategory, ParallelEntry, Provenance, Talmud } from '../core/types';
import { targetTalmud } from './categories';
import { type TractateId, tractateIdForBookTitle } from './tractates';

export type UiLang = 'en' | 'he';
export type CuratedProvenance = Exclude<Provenance, 'sefaria'>;
type Unit = 'amud' | 'halakha';

export interface Messages {
  // home screen (D-031) & updates roadmap (D-033)
  goHome: string;
  homeOpenForm: string;
  chooseTalmud: string;
  homeSectionLabel: Record<Talmud, string>;
  homeOpen: string;
  homeConnectionsCta: string;
  homeHeadline: string;
  homeLead: string;
  homeNavUpdates: string;
  homeNavLabel: string;
  homePreviewAria: string;
  homePreviewParallelGroup: string;
  homePreviewShowParallel: (name: string) => string;
  homePreviewOnAmud: string;
  homePreviewOpenIn: (ref: string) => string;
  homeStartTitle: string;
  updatesLink: string;
  connectionsLink: string;
  aboutUpdatesLink: string;
  aboutConnectionsLink: string;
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
  updatesOfLive: (active: number, total: number) => string;
  updatesEntriesCount: (count: string) => string;
  updatesSectionSources: string;
  updatesSectionMatrix: string;
  updatesSectionShas: string;
  updatesSectionShasNote: (total: number) => string;
  updatesSectionFeatures: string;
  updatesStatusDone: string;
  updatesStatusInProgress: string;
  updatesStatusPlanned: string;
  updatesColTractate: string;
  updatesColBaseline: string;
  updatesColMesorat: string;
  updatesColTk: string;
  updatesColYe: string;
  updatesColTotal: string;
  updatesModeCurated: string;
  updatesModeLive: string;
  updatesTalmudOnly: Record<Talmud, string>;
  updatesSourceMishnahTitle: string;
  updatesSourceMishnahDesc: (count: string, tractates: number) => string;
  updatesSourceDirectTitle: string;
  updatesSourceDirectDesc: (count: string, tractates: number) => string;
  updatesSourceToseftaTitle: string;
  updatesSourceToseftaDesc: (count: string, tractates: number) => string;
  updatesSourceMidrashTitle: string;
  updatesSourceMidrashDesc: (count: string, tractates: number) => string;
  updatesSourceMesoratTitle: string;
  updatesSourceMesoratDesc: (count: string, tractates: number) => string;
  updatesSourceTkTitle: string;
  updatesSourceTkDesc: (count: string, active: number, total: number) => string;
  updatesSourceYeTitle: string;
  updatesSourceYeDesc: (count: string, active: number, total: number) => string;
  updatesSourceClassicalTitle: string;
  updatesSourceClassicalDesc: string;
  updatesFeatureSideBySide: string;
  updatesFeatureDiff: string;
  updatesFeatureFilters: string;
  updatesFeaturePivot: string;
  updatesFeatureProvenance: string;
  updatesFeatureBilingualUi: string;
  updatesFeatureSearch: string;
  updatesFeatureAudit: string;
  updatesFeaturePolish: string;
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
  wholeSectionParallel: string;
  wholeSectionTitle: (label: string, unit: Unit) => string;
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
  // footer
  sourcesAndLicenses: string;
  courtesyOf: string;
  sefaria: string;
  sefariaBadgeAlt: string;
  independentProject: string;
  linksModifiedNotice: string;
  sefariaUsagePolicy: string;
  editionLicensesNote: string;
  nonCommercial: string;
  companionEditions: (n: number) => string;
  snapshotExported: (date: string) => string;
  liveFetchedFromSefaria: string;
  aboutLink: string;
  // About dialog
  closeAbout: string;
  aboutSubtitle: string;
  aboutBuilt: string;
  aboutWhy: string;
  aboutLeft: string;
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
  homeConnectionsCta: 'Connections Map',
  homeHeadline: 'Read the Bavli and the Yerushalmi together.',
  homeLead:
    'All 48 tractates, each line opened beside its parallels in the Mishnah, the other Talmud, the Tosefta and the Midrash, with the differences marked.',
  homeNavUpdates: 'What’s new',
  homeNavLabel: 'Site',
  homePreviewAria: 'A preview of the reader: Kiddushin 29a beside its parallels',
  homePreviewParallelGroup: 'Parallel shown',
  homePreviewShowParallel: (name) => `Show the ${name} parallel`,
  homePreviewOnAmud: 'On this amud',
  homePreviewOpenIn: (ref) => `Open ${ref} with this parallel`,
  homeStartTitle: 'Start with a famous passage',
  updatesLink: 'Updates',
  connectionsLink: 'Connections',
  aboutUpdatesLink: 'View full progress checklist & roadmap',
  aboutConnectionsLink: 'Explore the book-level Connections Map',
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
  updatesSubtitle:
    'Everything already live in Bein haTalmudim, and our checklist toward mapping every parallel across Bavli, Yerushalmi, Mishnah, Tosefta, and the Midrashim.',
  updatesLoading: 'Loading live coverage counts…',
  updatesStatTractates: 'Tractates live',
  updatesStatOfShas: (live, total) => (live >= total ? `of ${total} · Shas complete` : `of ${total} across Shas`),
  updatesStatParallels: 'Indexed parallels',
  updatesStatCategories: 'across 4 categories',
  updatesStatTk: 'Tosefta Kifshutah',
  updatesStatYe: 'Yefeh Einayim',
  updatesOfLive: (active, total) => `${active} / ${total} live tractates`,
  updatesEntriesCount: (count) => `${count} parallels`,
  updatesSectionSources: 'Parallel Corpora & Classical Sources',
  updatesSectionMatrix: 'Live Tractate Coverage',
  updatesSectionShas: 'Full Shas Checklist',
  updatesSectionShasNote: (total) =>
    `All ${total} tractates with Bavli or Yerushalmi Gemara across the six Sedarim. Checked tractates open straight into the reader.`,
  updatesSectionFeatures: 'Reader Features',
  updatesStatusDone: 'Live',
  updatesStatusInProgress: 'In progress',
  updatesStatusPlanned: 'Upcoming',
  updatesColTractate: 'Tractate',
  updatesColBaseline: 'Baseline',
  updatesColMesorat: 'Mesoret HaShas',
  updatesColTk: 'Tosefta Kifshutah',
  updatesColYe: 'Yefeh Einayim',
  updatesColTotal: 'Total',
  updatesModeCurated: 'Curated',
  updatesModeLive: 'Live',
  updatesTalmudOnly: { bavli: 'Bavli only', yerushalmi: 'Yerushalmi only' },
  updatesSourceMishnahTitle: 'Mishnah Parallels',
  updatesSourceMishnahDesc: (count, tractates) =>
    `${count} shared-Mishnah links live across all ${tractates} catalog tractates, anchored precisely to Mishnah blocks.`,
  updatesSourceDirectTitle: 'Direct Talmud Parallels',
  updatesSourceDirectDesc: (count, tractates) =>
    `${count} bidirectional Bavli ↔ Yerushalmi and Bavli ↔ Bavli Talmud parallels live across all ${tractates} catalog tractates with one-click pivoting.`,
  updatesSourceToseftaTitle: 'Tosefta Parallels',
  updatesSourceToseftaDesc: (count, tractates) =>
    `${count} Tosefta parallels live across all ${tractates} catalog tractates with edition deduplication.`,
  updatesSourceMidrashTitle: 'Midrash Parallels (Halakhah & Aggadah)',
  updatesSourceMidrashDesc: (count, tractates) =>
    `${count} baseline Midrash parallels live across all ${tractates} catalog tractates; deeper Midrash Halakhah and Aggadah mining planned.`,
  updatesSourceMesoratTitle: 'Mesoret HaShas',
  updatesSourceMesoratDesc: (count, tractates) =>
    `${count} within-tractate and cross-tractate Bavli parallels live across all ${tractates} Bavli catalog tractates.`,
  updatesSourceTkTitle: 'Tosefta Kifshutah',
  updatesSourceTkDesc: (count, active, total) =>
    active >= total && total > 0
      ? `Complete across all ${total} published Lieberman tractates (${count} parallels) with clickable Sefaria provenance and two-hop Bavli ↔ Yerushalmi links.`
      : `Live on ${active} of ${total} published Lieberman tractates (${count} parallels) with clickable Sefaria provenance and two-hop Bavli ↔ Yerushalmi links; remaining tractates underway.`,
  updatesSourceYeTitle: 'Yefeh Einayim',
  updatesSourceYeDesc: (count, active, total) =>
    `Complete across Berakhot 2a–64a (${active} of ${total} catalog tractates, ${count} reviewed parallels); scanning and extracting additional tractates upcoming.`,
  updatesSourceClassicalTitle: 'Additional Classical Indices',
  updatesSourceClassicalDesc:
    'Masoret HaTosefta and Yerushalmi-side cross-reference traditions such as Mareh HaPanim and Gilyon HaShas.',
  updatesFeatureSideBySide: 'Side-by-side Bavli & Yerushalmi comparative reader with bilingual English/Hebrew toggle',
  updatesFeatureDiff: 'Word-level Hebrew diffing between parallel passages',
  updatesFeatureFilters: 'Four-category parallel filtering (Mishnah, Talmud, Tosefta, Midrash)',
  updatesFeaturePivot: 'One-click “Open as Primary” pivoting between Talmuds and tractates',
  updatesFeatureProvenance: 'Transparent scholarly provenance (Yefeh Einayim, Mesoret HaShas, and clickable Tosefta Kifshutah citations)',
  updatesFeatureBilingualUi: 'Full English & Hebrew interface toggle',
  updatesFeatureSearch: 'Full-text & quick-jump reference search',
  updatesFeatureAudit: 'Cross-catalog data quality & alignment audit',
  updatesFeaturePolish: 'Mobile & tablet refinements, custom share previews, and Home Screen polish',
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
  },
  sourceName: {
    sefaria: 'Baseline',
    'mesorat-hashas': 'Mesoret HaShas',
    'yefeh-einayim': 'Yefeh Einayim',
    'tosefta-kifshutah': 'Tosefta Kifshutah',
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
  loadError: 'Couldn’t load this section. Please try again.',
  loading: 'Loading…',
  mishnah: 'Mishnah',
  endOfChapter: 'End of chapter',
  translationUnavailable: 'Translation unavailable for this segment',
  railIcon: (hint, count, lines) => `${hint}${count > 1 ? ` (${count} passages)` : ''} for ${lines}`,
  noParallels: (u) => `No mapped parallels on this ${u}`,
  wholeSectionParallel: 'Whole-section parallel',
  wholeSectionTitle: (label, u) => `${label} for the whole ${u}`,
  allFiltered: (u) => `All parallels on this ${u} are hidden by your filters`,
  parallelPassage: 'Parallel passage',
  expandPanel: 'Expand panel',
  collapsePanel: 'Collapse panel',
  closeParallel: 'Close parallel',
  diff: 'Diff',
  diffTitle: 'Highlight words that differ between the two Hebrew/Aramaic passages',
  lowOverlap: 'Low verbal overlap, mostly thematic parallel',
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
  sourcesAndLicenses: 'Sources and licenses',
  courtesyOf: 'Texts and links courtesy of',
  sefaria: 'Sefaria',
  sefariaBadgeAlt: 'Powered by Sefaria',
  independentProject:
    'Bein haTalmudim is an independent project powered by Sefaria data and APIs; it is not built by, endorsed by, or affiliated with Sefaria.',
  linksModifiedNotice:
    'Sefaria’s CC-BY links data has been modified in this catalog (deduplication, normalization, Mesoret HaShas, Tosefta Kifshutah, and build-time span expansion).',
  sefariaUsagePolicy: 'Sefaria Name & Logo Usage Guidelines',
  editionLicensesNote:
    'Individual text editions carry their own licenses (such as CC-BY on Lieberman Tosefta editions, public domain, or unverified/restricted editions).',
  nonCommercial: 'Non-commercial use only.',
  companionEditions: (n) => `Tosefta & Midrash editions (${n})`,
  snapshotExported: (d) => `Snapshot exported ${d}.`,
  liveFetchedFromSefaria: 'Fetched live from the Sefaria API.',
  aboutLink: 'About Bein haTalmudim',
  closeAbout: 'Close About',
  aboutSubtitle: 'Bavli & Yerushalmi parallels across Talmud, Tosefta, and Midrash',
  aboutBuilt: 'What is Bein haTalmudim',
  aboutWhy: 'How we find and verify parallels',
  aboutLeft: 'Where we are heading',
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
  homeConnectionsCta: 'מפת הקשרים',
  homeHeadline: 'הבבלי והירושלמי, זה לצד זה',
  homeLead: 'כל 48 המסכתות, וכל שורה נפתחת לצד מקבילותיה במשנה, בתלמוד השני, בתוספתא ובמדרש, עם סימון ההבדלים.',
  homeNavUpdates: 'מה חדש',
  homeNavLabel: 'ניווט באתר',
  homePreviewAria: 'תצוגה מקדימה של הקורא: קידושין כ״ט ע״א לצד מקבילותיו',
  homePreviewParallelGroup: 'המקבילה המוצגת',
  homePreviewShowParallel: (name) => `הצגת המקבילה מן ה${name}`,
  homePreviewOnAmud: 'בעמוד זה',
  homePreviewOpenIn: (ref) => `פתיחת ${ref} עם מקבילה זו`,
  homeStartTitle: 'התחילו בסוגיה מפורסמת',
  updatesLink: 'עדכונים',
  connectionsLink: 'מפת הקשרים',
  aboutUpdatesLink: 'לרשימת ההתקדמות ומפת הדרכים המלאה',
  aboutConnectionsLink: 'למפת הקשרים בין ספרי חז״ל',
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
  updatesSubtitle:
    'כל מה שכבר פועל בבין התלמודים, ורשימת היעדים למיפוי כל המקבילות בין הבבלי, הירושלמי, המשנה, התוספתא והמדרשים.',
  updatesLoading: 'טוען נתוני כיסוי עדכניים…',
  updatesStatTractates: 'מסכתות זמינות',
  updatesStatOfShas: (live, total) => (live >= total ? `מתוך ${total} · הש״ס הושלם` : `מתוך ${total} בש״ס`),
  updatesStatParallels: 'מקבילות ממופות',
  updatesStatCategories: 'ב־4 קטגוריות',
  updatesStatTk: 'תוספתא כפשוטה',
  updatesStatYe: 'יפה עיניים',
  updatesOfLive: (active, total) => `${active} מתוך ${total} מסכתות זמינות`,
  updatesEntriesCount: (count) => `${count} מקבילות`,
  updatesSectionSources: 'מאגרי מקבילות ומקורות קלאסיים',
  updatesSectionMatrix: 'כיסוי המסכתות הזמינות',
  updatesSectionShas: 'רשימת מסכתות הש״ס המלאה',
  updatesSectionShasNote: (total) =>
    `כל ${total} המסכתות שבהן גמרא בבבלי או בירושלמי על פני ששת הסדרים. לחיצה על מסכת מסומנת פותחת אותה ישירות בקורא.`,
  updatesSectionFeatures: 'יכולות הקורא',
  updatesStatusDone: 'פעיל',
  updatesStatusInProgress: 'בתהליך',
  updatesStatusPlanned: 'בתכנון',
  updatesColTractate: 'מסכת',
  updatesColBaseline: 'בסיס',
  updatesColMesorat: 'מסורת הש״ס',
  updatesColTk: 'תוספתא כפשוטה',
  updatesColYe: 'יפה עיניים',
  updatesColTotal: 'סה״כ',
  updatesModeCurated: 'מובחר',
  updatesModeLive: 'חי',
  updatesTalmudOnly: { bavli: 'בבלי בלבד', yerushalmi: 'ירושלמי בלבד' },
  updatesSourceMishnahTitle: 'מקבילות במשנה',
  updatesSourceMishnahDesc: (count, tractates) =>
    `${count} קישורי משנה משותפת פעילים בכל ${tractates} מסכתות הקטלוג, ממוקדים במדויק בקטעי המשנה.`,
  updatesSourceDirectTitle: 'מקבילות תלמוד ישירות',
  updatesSourceDirectDesc: (count, tractates) =>
    `${count} מקבילות תלמוד דו־כיווניות בין בבלי לירושלמי ובין בבלי לבבלי פעילות בכל ${tractates} מסכתות הקטלוג עם מעבר בלחיצה אחת.`,
  updatesSourceToseftaTitle: 'מקבילות בתוספתא',
  updatesSourceToseftaDesc: (count, tractates) =>
    `${count} מקבילות תוספתא פעילות בכל ${tractates} מסכתות הקטלוג עם ניפוי כפילויות בין מהדורות.`,
  updatesSourceMidrashTitle: 'מקבילות במדרש (הלכה ואגדה)',
  updatesSourceMidrashDesc: (count, tractates) =>
    `${count} מקבילות מדרש בסיסיות פעילות בכל ${tractates} מסכתות הקטלוג; מיפוי עמוק יותר של מדרשי הלכה ואגדה בתכנון.`,
  updatesSourceMesoratTitle: 'מסורת הש״ס',
  updatesSourceMesoratDesc: (count, tractates) =>
    `${count} מקבילות בתוך מסכתות הבבלי וביניהן פעילות בכל ${tractates} מסכתות הבבלי שבקטלוג.`,
  updatesSourceTkTitle: 'תוספתא כפשוטה',
  updatesSourceTkDesc: (count, active, total) =>
    active >= total && total > 0
      ? `מושלם בכל ${total} מסכתות תוספתא כפשוטה שפרסם רבי שאול ליברמן (${count} מקבילות) עם קישורי מקור ישירים לספריא ומקבילות בבלי ↔ ירושלמי.`
      : `פעיל ב־${active} מתוך ${total} מסכתות תוספתא כפשוטה שפרסם רבי שאול ליברמן (${count} מקבילות) עם קישורי מקור ישירים לספריא ומקבילות בבלי ↔ ירושלמי; שאר המסכתות בעבודה.`,
  updatesSourceYeTitle: 'יפה עיניים',
  updatesSourceYeDesc: (count, active, total) =>
    `הושלם על פני ברכות ב׳ ע״א–ס״ד ע״א (${active} מתוך ${total} מסכתות הקטלוג, ${count} מקבילות מבוקרות); סריקה ומיפוי של מסכתות נוספות בתכנון.`,
  updatesSourceClassicalTitle: 'מפתחות קלאסיים נוספים',
  updatesSourceClassicalDesc: 'מסורת התוספתא ומסורות הפניה מצד הירושלמי כגון מראה הפנים וגיליון הש״ס.',
  updatesFeatureSideBySide: 'קורא השוואתי לבבלי ולירושלמי זה לצד זה עם מעבר בין דו־לשוני לעברית בלבד',
  updatesFeatureDiff: 'השוואת מילים בעברית בין קטעים מקבילים',
  updatesFeatureFilters: 'סינון מקבילות לפי ארבע קטגוריות (משנה, תלמוד, תוספתא, מדרש)',
  updatesFeaturePivot: 'מעבר בלחיצה אחת ("פתח כטקסט ראשי") בין התלמודים ובין המסכתות',
  updatesFeatureProvenance: 'ייחוס מחקרי שקוף למקורות המקבילה (יפה עיניים, מסורת הש״ס וקישורים ישירים לתוספתא כפשוטה)',
  updatesFeatureBilingualUi: 'ממשק מלא בעברית ובאנגלית',
  updatesFeatureSearch: 'חיפוש טקסט מלא וקפיצה מהירה למראי מקום',
  updatesFeatureAudit: 'בקרת איכות ויישור מקיפה על פני כל הקטלוג',
  updatesFeaturePolish: 'שיפורי מובייל וטאבלט, תצוגות שיתוף מותאמות וליטוש עמוד הבית',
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
  },
  sourceName: {
    sefaria: 'בסיס',
    'mesorat-hashas': 'מסורת הש״ס',
    'yefeh-einayim': 'יפה עיניים',
    'tosefta-kifshutah': 'תוספתא כפשוטה',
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
  loadError: 'לא הצלחנו לטעון את הקטע. נסו שוב.',
  loading: 'טוען…',
  mishnah: 'משנה',
  endOfChapter: 'סוף הפרק',
  translationUnavailable: 'אין תרגום לקטע זה',
  railIcon: (hint, count, lines) => `${hint}${count > 1 ? ` (${count} קטעים)` : ''} ל־${lines}`,
  noParallels: (u) => `אין מקבילות ממופות ${heUnit(u)}`,
  wholeSectionParallel: 'מקבילה לכל הקטע',
  wholeSectionTitle: (label, u) => `${label} ${u === 'amud' ? 'לכל העמוד' : 'לכל ההלכה'}`,
  allFiltered: (u) => `כל המקבילות ${heUnit(u)} מוסתרות על ידי המסננים`,
  parallelPassage: 'קטע מקביל',
  expandPanel: 'הרחבת החלונית',
  collapsePanel: 'כיווץ החלונית',
  closeParallel: 'סגירת המקבילה',
  diff: 'השוואה',
  diffTitle: 'הדגשת המילים השונות בין שני הקטעים בעברית ובארמית',
  lowOverlap: 'חפיפה מילולית נמוכה — מקבילה רעיונית בעיקר',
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
  sourcesAndLicenses: 'מקורות ורישיונות',
  courtesyOf: 'הטקסטים והקישורים באדיבות',
  sefaria: 'ספריא (Sefaria)',
  sefariaBadgeAlt: 'מופעל באמצעות ספריא',
  independentProject:
    'בין התלמודים הוא מיזם עצמאי המופעל באמצעות נתוני ספריא וממשקיה; הוא אינו נבנה על ידי ספריא, אינו מאושר על ידה ואינו משויך אליה.',
  linksModifiedNotice:
    'נתוני הקישורים של ספריא ברישיון ייחוס פתוח עברו התאמות בקטלוג זה (ניפוי כפילויות, נרמול, שילוב מסורת הש״ס ותוספתא כפשוטה, והרחבת טווחים בזמן הבנייה).',
  sefariaUsagePolicy: 'הנחיות השימוש בשם ובסמליל של ספריא',
  editionLicensesNote:
    'למהדורות הטקסט השונות רישיונות משלהן (כגון רישיון ייחוס פתוח במהדורת ליברמן לתוספתא, נחלת הכלל, או מהדורות בעלות תנאי שימוש מוגבלים או טרם מאומתים).',
  nonCommercial: 'לשימוש לא מסחרי בלבד.',
  companionEditions: (n) => `מהדורות התוספתא והמדרש (${n})`,
  snapshotExported: (d) => `הנתונים נלקחו מספריא בתאריך ${d}.`,
  liveFetchedFromSefaria: 'נטען ישירות מממשק ספריא.',
  aboutLink: 'אודות בין התלמודים',
  closeAbout: 'סגירת חלון האודות',
  aboutSubtitle: 'מקבילות בין הבבלי והירושלמי, התוספתא והמדרשים',
  aboutBuilt: 'מהו בין התלמודים',
  aboutWhy: 'איך אנו מאתרים ומאמתים מקבילות',
  aboutLeft: 'לאן אנו שואפים להגיע',
  contactTitle: 'יצירת קשר',
  contactLead: 'שאלות, הערות או תיקונים? כתבו ל־',
};

/** Contact address shown in the About dialog (D-021). */
export const CONTACT_EMAIL = 'natefein@gmail.com';

export const MESSAGES: Record<UiLang, Messages> = { en, he };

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
  const m = ref.match(/(\d+):(\d+)(?::\d+)?$/);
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
      shortLabel: appendProvenanceLocation(msgs.sourceName[primary], entry.provenanceRef, lang),
      viaLabel: primary === 'sefaria' ? null : appendProvenanceLocation(msgs.viaSource[primary], entry.provenanceRef, lang),
      ...(entry.provenanceRef ? { ref: entry.provenanceRef } : {}),
      ...(entry.provenanceUrl ? { url: entry.provenanceUrl } : {}),
      isPrimary: true,
    },
  ];
  for (const att of extras) {
    out.push({
      source: att.source,
      shortLabel: appendProvenanceLocation(msgs.sourceName[att.source], att.ref, lang),
      viaLabel: att.source === 'sefaria' ? null : appendProvenanceLocation(msgs.viaSource[att.source], att.ref, lang),
      ...(att.ref ? { ref: att.ref } : {}),
      ...(att.url ? { url: att.url } : {}),
      ...(att.note ? { note: att.note } : {}),
      isPrimary: false,
    });
  }
  return out;
}
