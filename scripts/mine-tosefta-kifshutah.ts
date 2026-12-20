// Offline candidate miner, precision auditor & build-time generator for Tosefta Kifshutah (D-032).
// Reads strictly from raw/tk-cache/<tractate>/ and baseline ParallelEntry[] (zero network calls).
//
// Locked D-032 thresholds:
//   - ±1 segment snapping: if an adjacent segment within the same section scores >= exactScore + 12,
//     snap the anchor to that adjacent segment before baseline deduplication.
//   - Talmud -> Tosefta (Lieberman): accept net-new candidates with compositeScore >= 28.
//   - Two-hop Bavli <-> Yerushalmi (co-cited on the same TK DH): accept net-new pairs meeting the
//     High threshold (compositeScore >= 38 || (phraseWords >= 6 && phraseOverlap >= 0.20)).
//   - Zero TK commentary text is ever emitted; only provenanceRef + provenanceUrl are stored.
//
// CLI usage:
//   npx tsx scripts/mine-tosefta-kifshutah.ts [--tractate pesachim]

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { TRACTATES, TRACTATE_META, type TractateId, hasTalmud, isCuratedTractate, isTractateId } from '../src/app/tractates';
import { diffHebrewLines, lcsMatch, phraseWords, tokenizeWords } from '../src/core/hebrewDiff';
import { hebrewNumeral } from '../src/core/hebrewNumerals';
import type { ExternalSnippet, ParallelEntry, RefRange, SnippetSegment, Talmud } from '../src/core/types';
import { cleanHebrewText, cleanText, isBlank, plainText } from '../src/lib/sanitizeSefariaText';
import type { CachedV3Text, TkLinkRecord, TkShape } from './fetch-tosefta-kifshutah';
import { contentSequence, contentWords } from './lib/hebrewScoring';
import { detectParallelMarkers, extractProseYerushalmiRefs } from './lib/tkProseRefs';
import { attachAttestation } from './lib/provenanceAttestations';
import { type TalmudCorpus, parallelId, sefariaUrl, talmudCanonical } from './refs';
import type { BuildNotes } from './strategies/strategy.interface';
import { pairEntries } from './strategies/talmudPairs';
import { parseToseftaRef } from './strategies/toseftaStrategy';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PARALLELS_DIR = join(ROOT, 'public', 'data', 'parallels');

/** Locked D-032 thresholds. */
export const TK_SNAP_MARGIN = 12;
export const TK_TOSEFTA_MIN_SCORE = 28;
export const TK_TWO_HOP_MIN_SCORE = 38;
export const TK_TWO_HOP_ALT_PHRASE_WORDS = 6;
export const TK_TWO_HOP_ALT_PHRASE_OVERLAP = 0.2;

/** Lieberman's 33 published tractates only; post-Lieberman Nezikin tractates have no entry (D-042). */
export const TK_BOOK_TITLE: Partial<Record<TractateId, { tk: string; tosefta: string }>> = {
  berakhot: { tk: 'Tosefta Kifshutah on Berakhot', tosefta: 'Tosefta Berakhot (Lieberman)' },
  peah: { tk: 'Tosefta Kifshutah on Peah', tosefta: 'Tosefta Peah (Lieberman)' },
  demai: { tk: 'Tosefta Kifshutah on Demai', tosefta: 'Tosefta Demai (Lieberman)' },
  kilayim: { tk: 'Tosefta Kifshutah on Kilayim', tosefta: 'Tosefta Kilayim (Lieberman)' },
  sheviit: { tk: 'Tosefta Kifshutah on Sheviit', tosefta: 'Tosefta Sheviit (Lieberman)' },
  terumot: { tk: 'Tosefta Kifshutah on Terumot', tosefta: 'Tosefta Terumot (Lieberman)' },
  maasrot: { tk: 'Tosefta Kifshutah on Maasrot', tosefta: 'Tosefta Maasrot (Lieberman)' },
  'maaser-sheni': { tk: 'Tosefta Kifshutah on Maaser Sheni', tosefta: 'Tosefta Maaser Sheni (Lieberman)' },
  challah: { tk: 'Tosefta Kifshutah on Challah', tosefta: 'Tosefta Challah (Lieberman)' },
  orlah: { tk: 'Tosefta Kifshutah on Orlah', tosefta: 'Tosefta Orlah (Lieberman)' },
  bikkurim: { tk: 'Tosefta Kifshutah on Bikkurim', tosefta: 'Tosefta Bikkurim (Lieberman)' },
  shabbat: { tk: 'Tosefta Kifshutah on Shabbat', tosefta: 'Tosefta Shabbat (Lieberman)' },
  eruvin: { tk: 'Tosefta Kifshutah on Eruvin', tosefta: 'Tosefta Eruvin (Lieberman)' },
  pesachim: { tk: 'Tosefta Kifshutah on Pesachim', tosefta: 'Tosefta Pesachim (Lieberman)' },
  shekalim: { tk: 'Tosefta Kifshutah on Shekalim', tosefta: 'Tosefta Shekalim (Lieberman)' },
  yoma: { tk: 'Tosefta Kifshutah on Yoma', tosefta: 'Tosefta Yoma (Lieberman)' },
  sukkah: { tk: 'Tosefta Kifshutah on Sukkah', tosefta: 'Tosefta Sukkah (Lieberman)' },
  beitzah: { tk: 'Tosefta Kifshutah on Beitzah', tosefta: 'Tosefta Beitzah (Lieberman)' },
  'rosh-hashanah': { tk: 'Tosefta Kifshutah on Rosh Hashanah', tosefta: 'Tosefta Rosh Hashanah (Lieberman)' },
  taanit: { tk: 'Tosefta Kifshutah on Taanit', tosefta: 'Tosefta Taanit (Lieberman)' },
  megillah: { tk: 'Tosefta Kifshutah on Megillah', tosefta: 'Tosefta Megillah (Lieberman)' },
  'moed-katan': { tk: 'Tosefta Kifshutah on Moed Katan', tosefta: 'Tosefta Moed Katan (Lieberman)' },
  chagigah: { tk: 'Tosefta Kifshutah on Chagigah', tosefta: 'Tosefta Chagigah (Lieberman)' },
  yevamot: { tk: 'Tosefta Kifshutah on Yevamot', tosefta: 'Tosefta Yevamot (Lieberman)' },
  ketubot: { tk: 'Tosefta Kifshutah on Ketubot', tosefta: 'Tosefta Ketubot (Lieberman)' },
  nedarim: { tk: 'Tosefta Kifshutah on Nedarim', tosefta: 'Tosefta Nedarim (Lieberman)' },
  nazir: { tk: 'Tosefta Kifshutah on Nazir', tosefta: 'Tosefta Nazir (Lieberman)' },
  sotah: { tk: 'Tosefta Kifshutah on Sotah', tosefta: 'Tosefta Sotah (Lieberman)' },
  gittin: { tk: 'Tosefta Kifshutah on Gittin', tosefta: 'Tosefta Gittin (Lieberman)' },
  kiddushin: { tk: 'Tosefta Kifshutah on Kiddushin', tosefta: 'Tosefta Kiddushin (Lieberman)' },
  'bava-kamma': { tk: 'Tosefta Kifshutah on Bava Kamma', tosefta: 'Tosefta Bava Kamma (Lieberman)' },
  'bava-metzia': { tk: 'Tosefta Kifshutah on Bava Metzia', tosefta: 'Tosefta Bava Metzia (Lieberman)' },
  'bava-batra': { tk: 'Tosefta Kifshutah on Bava Batra', tosefta: 'Tosefta Bava Batra (Lieberman)' },
};

type BaselineMatchKind = 'none' | 'exact' | 'same-chapter';
type CandidateBucket = 'high' | 'medium' | 'low';

export interface OverlapMetrics {
  sharedContentTokens: number;
  jaccard: number;
  lcsCommon: number;
  phraseWords: number;
  phraseOverlap: number;
  rawDiffOverlap: number;
  compositeScore: number;
  talmudSnippet: string;
  toseftaSnippet: string;
}

export interface CandidateRecord {
  key: string;
  talmud: Talmud;
  talmudRef: string;
  sectionId: string;
  startSeg: number;
  endSeg: number;
  refGranularity: 'segment' | 'section';
  snappedFrom: number | null;
  snappedDelta: number | null;
  preSnapScore: number;
  toseftaRef: string;
  toseftaHeRef: string;
  toseftaChapter: number;
  toseftaHalakha: number;
  primaryTkRef: string;
  tkRefs: string[];
  sources: ('tk-links' | 'prose-yerushalmi')[];
  proseMatches: string[];
  parallelMarkers: string[];
  alreadyInBaseline: boolean;
  baselineMatch: BaselineMatchKind;
  baselineRefs: string[];
  baselineProvenances: string[];
  metrics: OverlapMetrics;
  accepted: boolean;
  bucket: CandidateBucket;
}

export interface TwoHopRecord {
  key: string;
  bavliRef: string;
  bavliSectionId: string;
  bavliStart: number;
  bavliEnd: number;
  yerushalmiRef: string;
  yerushalmiSectionId: string;
  yerushalmiStart: number;
  yerushalmiEnd: number;
  toseftaRef: string;
  primaryTkRef: string;
  tkRefs: string[];
  alreadyInBaseline: boolean;
  baselineCategories: string[];
  baselineProvenances: string[];
  metrics: OverlapMetrics;
  accepted: boolean;
  bucket: CandidateBucket;
}

export interface TkMineResult {
  summary: {
    tractate: TractateId;
    tkBook: string;
    toseftaBook: string;
    totalDhComments: number;
    rawLinks: {
      sameTractateBavli: number;
      sameTractateYerushalmi: number;
      proseYerushalmiTotal: number;
      proseYerushalmiNewBeyondLinks: number;
      crossCatalogBavli: number;
      crossCatalogYerushalmi: number;
      crossCatalogBreakdown: Record<string, number>;
      nonCatalogTalmud: number;
    };
    baselineContext: {
      existingToseftaEntries: number;
      existingBavliJtEntries: number;
    };
    deduplicatedCandidates: {
      total: number;
      alreadyInBaseline: number;
      alreadyInBaselineSefaria: number;
      alreadyInBaselineYefehEinayim: number;
      alreadyInBaselineExact: number;
      alreadyInBaselineSameChapter: number;
      netNew: number;
      netNewBavli: number;
      netNewYerushalmi: number;
      netNewProseYerushalmiOnly: number;
      acceptedTosefta: number;
      acceptedBavli: number;
      acceptedYerushalmi: number;
      acceptedSnapped: number;
      acceptedSnappedRescued: number;
    };
    netNewBuckets: {
      high: number;
      medium: number;
      low: number;
      withParallelMarkers: number;
    };
    twoHopBavliYerushalmi: {
      total: number;
      alreadyInBaseline: number;
      alreadyInBaselineSefaria: number;
      alreadyInBaselineYefehEinayim: number;
      netNew: number;
      netNewHigh: number;
      netNewMedium: number;
      netNewLow: number;
      acceptedPairs: number;
    };
    toseftaLiebermanEnglish: {
      totalHalakhot: number;
      englishHalakhot: number;
      coveragePct: number;
      heEditions: string[];
      enEditions: string[];
      availableEnVersions: string[];
    };
  };
  candidates: CandidateRecord[];
  twoHop: TwoHopRecord[];
}

function readJson<T>(file: string): T | null {
  if (!existsSync(file)) return null;
  return JSON.parse(readFileSync(file, 'utf8')) as T;
}

function flattenStrings(val: unknown): string[] {
  if (typeof val === 'string') return [val];
  if (Array.isArray(val)) return val.flatMap((x) => flattenStrings(x));
  return [];
}

function extractSectionSegments(cached: CachedV3Text | null): string[] {
  if (!cached) return [];
  const heVer = cached.versions.find((v) => v.language === 'he');
  if (!heVer) return [];
  const txt = heVer.text;
  if (!Array.isArray(txt)) return typeof txt === 'string' ? [plainText(cleanHebrewText(txt))] : [];
  return txt.map((seg) => plainText(cleanHebrewText(Array.isArray(seg) ? flattenStrings(seg).join(' ') : String(seg ?? ''))));
}

function extractToseftaHalakhot(cached: CachedV3Text | null): {
  he: string[];
  en: string[];
  heChapterRef?: string;
  heVer?: { versionTitle?: string; license?: string };
  enVer?: { versionTitle?: string; license?: string };
} {
  if (!cached) return { he: [], en: [] };
  const heVer = cached.versions.find((v) => v.language === 'he');
  const enVer = cached.versions.find(
    (v) =>
      v.language === 'en' &&
      (!v.actualLanguage || v.actualLanguage === 'en') &&
      v.versionTitle !== 'Google Translate',
  );
  const toArr = (v: { text?: unknown } | undefined) => {
    if (!v) return [];
    if (Array.isArray(v.text)) {
      return v.text.map((x) => (Array.isArray(x) ? flattenStrings(x).join(' ') : String(x ?? '')));
    }
    return typeof v.text === 'string' ? [v.text] : [];
  };
  return {
    he: toArr(heVer).map((s) => plainText(cleanHebrewText(s))),
    en: toArr(enVer).map((s) => plainText(String(s ?? ''))),
    heChapterRef: cached.heRef,
    heVer: heVer ? { versionTitle: heVer.versionTitle, license: heVer.license } : undefined,
    enVer: enVer ? { versionTitle: enVer.versionTitle, license: enVer.license } : undefined,
  };
}

/** Extract a clean 5-8 word matching Hebrew snippet from both texts centered on matched tokens. */
function matchingSnippets(aText: string, bText: string, windowWords = 7): { a: string; b: string } {
  const aToks = tokenizeWords(aText).filter((t) => t.raw.trim().length > 0);
  const bToks = tokenizeWords(bText).filter((t) => t.raw.trim().length > 0);
  if (aToks.length === 0 || bToks.length === 0) {
    return {
      a: aToks.slice(0, windowWords).map((t) => t.raw).join(' '),
      b: bToks.slice(0, windowWords).map((t) => t.raw).join(' '),
    };
  }
  const { pairs } = lcsMatch(
    aToks.map((t) => t.norm),
    bToks.map((t) => t.norm),
  );

  let bestA = 0;
  let bestB = 0;
  let bestRun = 0;
  let curRun = 0;
  for (let k = 0; k < pairs.length; k++) {
    const [ai, bi] = pairs[k]!;
    const prev = k > 0 ? pairs[k - 1]! : null;
    if (prev && ai - prev[0] <= 2 && bi - prev[1] <= 2) {
      curRun++;
    } else {
      curRun = 1;
    }
    if (curRun > bestRun) {
      bestRun = curRun;
      bestA = pairs[k - curRun + 1]![0];
      bestB = pairs[k - curRun + 1]![1];
    }
  }
  if (bestRun === 0 && pairs.length > 0) {
    bestA = pairs[0]![0];
    bestB = pairs[0]![1];
  }

  const sliceAround = (toks: { raw: string }[], idx: number) => {
    const from = Math.max(0, idx - 1);
    const to = Math.min(toks.length, from + windowWords);
    const text = toks.slice(from, to).map((t) => t.raw).join(' ');
    return `${from > 0 ? '…' : ''}${text}${to < toks.length ? '…' : ''}`;
  };

  return {
    a: sliceAround(aToks, bestA),
    b: sliceAround(bToks, bestB),
  };
}

const cwCache = new Map<string, Set<string>>();
const seqCache = new Map<string, string[]>();

function cachedContentWords(s: string): Set<string> {
  let v = cwCache.get(s);
  if (!v) {
    v = contentWords(s);
    cwCache.set(s, v);
  }
  return v;
}

function cachedContentSequence(s: string): string[] {
  let v = seqCache.get(s);
  if (!v) {
    v = contentSequence(s);
    seqCache.set(s, v);
  }
  return v;
}

function scorePair(aText: string, bText: string, includeAuditFields = true): OverlapMetrics {
  const cleanA = aText.trim();
  const cleanB = bText.trim();
  if (!cleanA || !cleanB) {
    return {
      sharedContentTokens: 0,
      jaccard: 0,
      lcsCommon: 0,
      phraseWords: 0,
      phraseOverlap: 0,
      rawDiffOverlap: 0,
      compositeScore: 0,
      talmudSnippet: '',
      toseftaSnippet: '',
    };
  }

  const cwA = cachedContentWords(cleanA);
  const cwB = cachedContentWords(cleanB);
  let shared = 0;
  for (const w of cwA) if (cwB.has(w)) shared++;
  const union = cwA.size + cwB.size - shared;
  const jaccard = union > 0 ? shared / union : 0;

  const seqA = cachedContentSequence(cleanA);
  const seqB = cachedContentSequence(cleanB);
  // Fast zero-overlap check before O(n*m) LCS DP: if seqA and seqB share zero tokens, LCS is strictly 0.
  const bSeqSet = new Set(seqB);
  const anySeqOverlap = seqA.some((w) => bSeqSet.has(w));
  let lcsCommon = 0;
  let pw = 0;
  let phraseOv = 0;
  if (anySeqOverlap) {
    const { common, pairs } = lcsMatch(seqA, seqB);
    lcsCommon = common;
    pw = phraseWords(pairs, seqA.map(() => true), seqB.map(() => true));
    const shorter = Math.min(seqA.length, seqB.length);
    phraseOv = shorter === 0 ? 0 : (shorter < 3 ? common : pw) / shorter;
  }
  const rawDiffOverlap = includeAuditFields ? diffHebrewLines([cleanA], [cleanB]).overlap : 0;

  const compositeScore = Math.min(
    100,
    Math.round(phraseOv * 50 + Math.min(pw, 12) * 3.5 + Math.min(shared, 10) * 1.5),
  );

  const snips = includeAuditFields ? matchingSnippets(cleanA, cleanB, 7) : { a: '', b: '' };
  return {
    sharedContentTokens: shared,
    jaccard: Number(jaccard.toFixed(3)),
    lcsCommon,
    phraseWords: pw,
    phraseOverlap: Number(phraseOv.toFixed(3)),
    rawDiffOverlap: Number(rawDiffOverlap.toFixed(3)),
    compositeScore,
    talmudSnippet: snips.a,
    toseftaSnippet: snips.b,
  };
}

function isAcceptedTosefta(m: OverlapMetrics): boolean {
  return m.compositeScore >= TK_TOSEFTA_MIN_SCORE && m.phraseWords >= 2 && m.sharedContentTokens >= 2;
}

function isHighMatch(m: OverlapMetrics): boolean {
  return (
    m.phraseWords >= 2 &&
    m.sharedContentTokens >= 2 &&
    (m.compositeScore >= TK_TWO_HOP_MIN_SCORE ||
      (m.phraseWords >= TK_TWO_HOP_ALT_PHRASE_WORDS && m.phraseOverlap >= TK_TWO_HOP_ALT_PHRASE_OVERLAP))
  );
}

function classifyBucket(m: OverlapMetrics): CandidateBucket {
  if (isHighMatch(m)) return 'high';
  if (m.compositeScore >= 18 || m.phraseWords >= 2) return 'medium';
  return 'low';
}

interface ParsedTalmudLink {
  talmud: Talmud;
  sectionId: string;
  startSeg: number | null;
  endSeg: number | null;
}

function parseTargetTalmudLink(ref: string, bavliBook: string | null, jtBook: string): ParsedTalmudLink | null {
  if (bavliBook && ref.startsWith(`${bavliBook} `)) {
    const rest = ref.slice(bavliBook.length + 1).trim();
    const [startStr, endStr] = rest.split('-');
    if (!startStr) return null;
    const m = startStr.match(/^(\d+[ab])(?::(\d+))?$/);
    if (!m) {
      const daf = startStr.match(/^(\d+)$/);
      if (daf) return { talmud: 'bavli', sectionId: `${daf[1]}a`, startSeg: null, endSeg: null };
      return null;
    }
    const sectionId = m[1]!;
    const startSeg = m[2] ? Number(m[2]) : null;
    let endSeg = startSeg;
    if (endStr && startSeg !== null) {
      const eNum = endStr.match(/^(\d+)$/);
      const eSame = endStr.match(/^(\d+[ab]):(\d+)$/);
      if (eNum) endSeg = Math.max(startSeg, Number(eNum[1]));
      else if (eSame && eSame[1] === sectionId) endSeg = Math.max(startSeg, Number(eSame[2]));
    }
    return { talmud: 'bavli', sectionId, startSeg, endSeg };
  }
  if (ref.startsWith(`${jtBook} `)) {
    const rest = ref.slice(jtBook.length + 1).trim();
    const [startStr, endStr] = rest.split('-');
    if (!startStr) return null;
    const m = startStr.match(/^(\d+):(\d+)(?::(\d+))?$/);
    if (!m) return null;
    const sectionId = `${m[1]}:${m[2]}`;
    const startSeg = m[3] ? Number(m[3]) : null;
    let endSeg = startSeg;
    if (endStr && startSeg !== null) {
      const eNum = endStr.match(/^(\d+)$/);
      const eFull = endStr.match(/^(\d+):(\d+):(\d+)$/);
      if (eNum) endSeg = Math.max(startSeg, Number(eNum[1]));
      else if (eFull && `${eFull[1]}:${eFull[2]}` === sectionId) endSeg = Math.max(startSeg, Number(eFull[3]));
    }
    return { talmud: 'yerushalmi', sectionId, startSeg, endSeg };
  }
  return null;
}

function detectCrossCatalogTractate(ref: string, selfTractate: TractateId): { tractate: TractateId; talmud: Talmud } | null {
  for (const tid of TRACTATES) {
    if (tid === selfTractate) continue;
    const m = TRACTATE_META[tid];
    if (hasTalmud(tid, 'bavli') && ref.startsWith(`${m.bavliBook} `)) return { tractate: tid, talmud: 'bavli' };
    if (hasTalmud(tid, 'yerushalmi') && ref.startsWith(`${m.yerushalmiBook} `)) return { tractate: tid, talmud: 'yerushalmi' };
  }
  return null;
}

function parseTkAnchor(anchorRef: string, tkBook: string): { ch: number; hal: number; dh: number } | null {
  const prefix = `${tkBook} `;
  if (!anchorRef.startsWith(prefix)) return null;
  const m = anchorRef.slice(prefix.length).match(/^(\d+):(\d+):(\d+)$/);
  if (!m) return null;
  return { ch: Number(m[1]), hal: Number(m[2]), dh: Number(m[3]) };
}

function parseToseftaChHal(ref: string): { ch: number; hal: number } | null {
  const m = ref.match(/^Tosefta .+? (\d+):(\d+)/);
  if (!m) return null;
  return { ch: Number(m[1]), hal: Number(m[2]) };
}

function rangesOverlap(aStart: number, aEnd: number, bStart: number, bEnd: number): boolean {
  return aStart <= bEnd && bStart <= aEnd;
}

interface BaselineIndex {
  toseftaBySection: Map<string, ParallelEntry[]>;
  bavliToJtBySection: Map<string, ParallelEntry[]>;
  totalBaselineToseftaEntries: number;
  totalBaselineBavliJtEntries: number;
}

function indexBaselineEntries(entries: readonly ParallelEntry[], bavliBook: string | null, jtBook: string): BaselineIndex {
  const toseftaBySection = new Map<string, ParallelEntry[]>();
  const bavliToJtBySection = new Map<string, ParallelEntry[]>();
  let totalBaselineToseftaEntries = 0;
  let totalBaselineBavliJtEntries = 0;

  for (const e of entries) {
    if (e.provenance === 'tosefta-kifshutah') continue;
    const matchesBavli = bavliBook !== null && e.sourceRef.book === bavliBook;
    if (!matchesBavli && e.sourceRef.book !== jtBook) continue;
    const sKey = `${e.sourceRef.corpus}|${e.sourceRef.sectionId}`;
    if (e.category === 'tosefta') {
      totalBaselineToseftaEntries++;
      const list = toseftaBySection.get(sKey) ?? [];
      list.push(e);
      toseftaBySection.set(sKey, list);
    } else if (
      bavliBook !== null &&
      e.sourceRef.corpus === 'bavli' &&
      e.sourceRef.book === bavliBook &&
      e.targetRef.corpus === 'yerushalmi' &&
      e.targetRef.book === jtBook &&
      (e.category === 'shared-mishnah' || e.category === 'direct-talmud')
    ) {
      totalBaselineBavliJtEntries++;
      const list = bavliToJtBySection.get(sKey) ?? [];
      list.push(e);
      bavliToJtBySection.set(sKey, list);
    }
  }

  return { toseftaBySection, bavliToJtBySection, totalBaselineToseftaEntries, totalBaselineBavliJtEntries };
}

function loadBaselineEntriesFromDisk(tractate: TractateId): ParallelEntry[] {
  if (!existsSync(PARALLELS_DIR)) return [];
  const prefixes = isCuratedTractate(tractate)
    ? ['bavli-', 'yerushalmi-']
    : [`live-${tractate}-bavli-`, `live-${tractate}-yerushalmi-`];
  const out: ParallelEntry[] = [];
  for (const file of readdirSync(PARALLELS_DIR).filter((f) => f.endsWith('.json') && prefixes.some((p) => f.startsWith(p)))) {
    const entries = readJson<ParallelEntry[]>(join(PARALLELS_DIR, file)) ?? [];
    for (const e of entries) {
      if (e.provenance !== 'tosefta-kifshutah') out.push(e);
    }
  }
  return out;
}

function checkBaselineTosefta(
  baseline: BaselineIndex,
  tractateKey: string,
  talmud: Talmud,
  sectionId: string,
  startSeg: number,
  endSeg: number,
  toseftaCh: number,
  toseftaHal: number,
): { match: BaselineMatchKind; refs: string[]; provenances: string[] } {
  const entries = baseline.toseftaBySection.get(`${talmud}|${sectionId}`) ?? [];
  const exactRefs: string[] = [];
  const chapRefs: string[] = [];
  const exactProvs = new Set<string>();
  const chapProvs = new Set<string>();
  for (const e of entries) {
    const s = e.sourceRef.startSegment ?? 1;
    const en = e.sourceRef.endSegment ?? s;
    if (!rangesOverlap(startSeg, endSeg, s, en)) continue;
    const parsed = parseToseftaRef(e.targetRef.canonicalRef);
    if (!parsed || parsed.tractate !== tractateKey || parsed.chapter !== toseftaCh) continue;
    const prov = e.provenance ?? 'sefaria';
    const chHal = parseToseftaChHal(e.targetRef.canonicalRef);
    if (chHal && chHal.hal === toseftaHal) {
      exactRefs.push(e.targetRef.canonicalRef);
      exactProvs.add(prov);
    } else {
      chapRefs.push(e.targetRef.canonicalRef);
      chapProvs.add(prov);
    }
  }
  if (exactRefs.length > 0) return { match: 'exact', refs: [...new Set(exactRefs)], provenances: [...exactProvs].sort() };
  if (chapRefs.length > 0) return { match: 'same-chapter', refs: [...new Set(chapRefs)], provenances: [...chapProvs].sort() };
  return { match: 'none', refs: [], provenances: [] };
}

function checkBaselineTwoHop(
  baseline: BaselineIndex,
  bavliSectionId: string,
  bavliStart: number,
  bavliEnd: number,
  jtSectionId: string,
  jtStart: number,
  jtEnd: number,
): { matched: boolean; categories: string[]; provenances: string[] } {
  const entries = baseline.bavliToJtBySection.get(`bavli|${bavliSectionId}`) ?? [];
  const cats = new Set<string>();
  const provs = new Set<string>();
  for (const e of entries) {
    if (e.targetRef.sectionId !== jtSectionId) continue;
    const bs = e.sourceRef.startSegment ?? 1;
    const be = e.sourceRef.endSegment ?? bs;
    const js = e.targetRef.startSegment ?? 1;
    const je = e.targetRef.endSegment ?? js;
    if (rangesOverlap(bavliStart, bavliEnd, bs, be) && rangesOverlap(jtStart, jtEnd, js, je)) {
      cats.add(e.category);
      provs.add(e.provenance ?? 'sefaria');
    }
  }
  return { matched: cats.size > 0, categories: [...cats], provenances: [...provs].sort() };
}

function makeToseftaHeRef(heChapterRef: string | undefined, heBook: string, ch: number, hal: number): string {
  const base =
    heChapterRef && /^[א-ת]/.test(heChapterRef) && !/[A-Za-z]/.test(heChapterRef)
      ? heChapterRef.trim()
      : `תוספתא ${heBook} (ליברמן) ${hebrewNumeral(ch)}`;
  return `${base}:${hebrewNumeral(hal)}`;
}

/**
 * Pure offline Tosefta Kifshutah miner for a single tractate.
 * Returns null if `raw/tk-cache/<tractate>/tk-shape.json` does not exist.
 */
export function mineToseftaKifshutah(
  tractate: TractateId,
  opts: { rawDir: string; baselineEntries: readonly ParallelEntry[]; includeAuditFields?: boolean },
): TkMineResult | null {
  const includeAuditFields = opts.includeAuditFields ?? true;
  const meta = TRACTATE_META[tractate];
  const titles = TK_BOOK_TITLE[tractate];
  if (!titles) return null;
  const dir = join(opts.rawDir, 'tk-cache', tractate);
  const shapeArr = readJson<TkShape[]>(join(dir, 'tk-shape.json'));
  const shape = Array.isArray(shapeArr) ? shapeArr[0] : null;
  if (!shape) return null;

  const selfBavliBook = hasTalmud(tractate, 'bavli') ? meta.bavliBook : null;
  const baseline = indexBaselineEntries(opts.baselineEntries, selfBavliBook, meta.yerushalmiBook);
  const tractateKey = meta.bavliBook.toLowerCase().replace(/[^a-z]/g, '');

  const curated = isCuratedTractate(tractate);
  const curatedJtChapterCache = new Map<number, string[][]>();
  const getCuratedJtChapter = (ch: number): string[][] => {
    let parsed = curatedJtChapterCache.get(ch);
    if (!parsed) {
      const rawCh = readJson<CachedV3Text>(join(opts.rawDir, 'texts', 'yerushalmi', `${ch}.json`));
      const heVer =
        rawCh?.versions.find(
          (v) =>
            v.language === 'he' &&
            v.versionTitle === 'The Jerusalem Talmud, edition by Heinrich W. Guggenheimer. Berlin, De Gruyter, 1999-2015',
        ) ?? rawCh?.versions.find((v) => v.language === 'he');
      const arr = Array.isArray(heVer?.text) ? (heVer.text as unknown[]) : [];
      parsed = arr.map((hal) =>
        Array.isArray(hal)
          ? hal.map((seg) => plainText(cleanHebrewText(Array.isArray(seg) ? flattenStrings(seg).join(' ') : String(seg ?? ''))))
          : [],
      );
      curatedJtChapterCache.set(ch, parsed);
    }
    return parsed;
  };

  const talmudSegCache = new Map<string, string[]>();
  const getTalmudSegments = (talmud: Talmud, sectionId: string): string[] => {
    const key = `${talmud}|${sectionId}`;
    let segs = talmudSegCache.get(key);
    if (!segs) {
      if (curated) {
        if (talmud === 'bavli') {
          const rawAmud = readJson<CachedV3Text>(join(opts.rawDir, 'texts', 'bavli', `${sectionId}.json`));
          const heVer =
            rawAmud?.versions.find(
              (v) => v.language === 'he' && v.versionTitle === 'William Davidson Edition - Vocalized Aramaic',
            ) ?? rawAmud?.versions.find((v) => v.language === 'he');
          const txt = heVer?.text;
          segs = Array.isArray(txt)
            ? txt.map((seg) => plainText(cleanHebrewText(Array.isArray(seg) ? flattenStrings(seg).join(' ') : String(seg ?? ''))))
            : [];
        } else {
          const [chStr, halStr] = sectionId.split(':');
          const chNum = Number(chStr);
          const halNum = Number(halStr);
          segs = chNum >= 1 && halNum >= 1 ? (getCuratedJtChapter(chNum)[halNum - 1] ?? []) : [];
        }
      } else {
        const slug = talmud === 'bavli' ? `bavli-${sectionId}.json` : `yerushalmi-${sectionId.replace(/:/g, '-')}.json`;
        segs = extractSectionSegments(readJson<CachedV3Text>(join(dir, 'talmud-texts', slug)));
      }
      talmudSegCache.set(key, segs);
    }
    return segs;
  };

  let totalDhComments = 0;
  let totalRawBavliLinks = 0;
  let totalRawYerushalmiLinks = 0;
  let totalProseYerushalmiHits = 0;
  let proseYerushalmiNewBeyondLinks = 0;
  let crossCatalogBavliLinks = 0;
  let crossCatalogYerushalmiLinks = 0;
  const crossCatalogBreakdown = new Map<string, number>();
  let nonCatalogTalmudLinks = 0;

  let toseftaTotalHalakhot = 0;
  let toseftaEnglishHalakhot = 0;
  const toseftaHeEditions = new Set<string>();
  const toseftaEnEditions = new Set<string>();
  const toseftaAvailableEn = new Set<string>();

  interface CandidateRank {
    rec: CandidateRecord;
    isSnapped: boolean;
    isLink: boolean;
    dhOrder: string;
  }
  const candidateMap = new Map<string, CandidateRank>();
  const twoHopMap = new Map<string, TwoHopRecord>();

  const numChapters = shape.chapters.length;
  for (let ch = 1; ch <= numChapters; ch++) {
    const tkText = readJson<CachedV3Text>(join(dir, 'tk-chapters', `${ch}.json`));
    const tkLinks = readJson<TkLinkRecord[]>(join(dir, 'tk-links', `${ch}.json`)) ?? [];
    const toseftaRaw = readJson<CachedV3Text>(join(dir, 'tosefta-chapters', `${ch}.json`));
    const tosefta = extractToseftaHalakhot(toseftaRaw);

    if (tosefta.heVer?.versionTitle) {
      toseftaHeEditions.add(`${tosefta.heVer.versionTitle} (${tosefta.heVer.license ?? 'unknown license'})`);
    }
    if (tosefta.enVer?.versionTitle) {
      toseftaEnEditions.add(`${tosefta.enVer.versionTitle} (${tosefta.enVer.license ?? 'unknown license'})`);
    }
    for (const av of toseftaRaw?.available_versions ?? []) {
      if (av.language === 'en' && (!av.actualLanguage || av.actualLanguage === 'en') && av.versionTitle !== 'Google Translate') {
        toseftaAvailableEn.add(`${av.versionTitle ?? 'untitled'} (${av.license ?? 'unknown license'})`);
      }
    }
    for (let i = 0; i < tosefta.he.length; i++) {
      if (tosefta.he[i]!.trim().length > 0) {
        toseftaTotalHalakhot++;
        if ((tosefta.en[i] ?? '').trim().length > 0) toseftaEnglishHalakhot++;
      }
    }

    const dhTextByKey = new Map<string, string>();
    const heVer = tkText?.versions.find((v) => v.language === 'he');
    const halArr = Array.isArray(heVer?.text) ? (heVer.text as unknown[]) : [];
    for (let hi = 0; hi < halArr.length; hi++) {
      const hal = halArr[hi];
      const dhs = Array.isArray(hal) ? hal : typeof hal === 'string' ? [hal] : [];
      for (let di = 0; di < dhs.length; di++) {
        const rawDh = typeof dhs[di] === 'string' ? dhs[di]! : '';
        if (!rawDh.trim()) continue;
        totalDhComments++;
        dhTextByKey.set(`${hi + 1}:${di + 1}`, rawDh);
      }
    }

    const linksByDh = new Map<string, TkLinkRecord[]>();
    for (const l of tkLinks) {
      const anchor = parseTkAnchor(l.anchorRef, titles.tk);
      if (!anchor || anchor.ch !== ch) continue;
      const k = `${anchor.hal}:${anchor.dh}`;
      const list = linksByDh.get(k) ?? [];
      list.push(l);
      linksByDh.set(k, list);
    }

    const allDhKeys = new Set([...dhTextByKey.keys(), ...linksByDh.keys()]);
    for (const dhKey of [...allDhKeys].sort((a, b) => {
      const [ah, ad] = a.split(':').map(Number) as [number, number];
      const [bh, bd] = b.split(':').map(Number) as [number, number];
      return ah - bh || ad - bd;
    })) {
      const [halNum, dhNum] = dhKey.split(':').map(Number) as [number, number];
      const dhRef = `${titles.tk} ${ch}:${halNum}:${dhNum}`;
      const dhOrder = `${String(ch).padStart(3, '0')}:${String(halNum).padStart(3, '0')}:${String(dhNum).padStart(3, '0')}`;
      const dhLinks = linksByDh.get(dhKey) ?? [];
      const dhRawHe = dhTextByKey.get(dhKey) ?? '';
      const parallelMarkers = detectParallelMarkers(dhRawHe);

      const commLink = dhLinks.find((l) => l.type === 'commentary' && l.ref.startsWith(`${titles.tosefta} `));
      const commChHal = commLink ? parseToseftaChHal(commLink.ref) : null;
      const toseftaCh = commChHal?.ch ?? ch;
      const toseftaHal = commChHal?.hal ?? halNum;
      const toseftaRef = `${titles.tosefta} ${toseftaCh}:${toseftaHal}`;
      const toseftaHeRef = makeToseftaHeRef(toseftaCh === ch ? tosefta.heChapterRef : undefined, meta.heBook, toseftaCh, toseftaHal);
      const toseftaHe = toseftaCh === ch ? (tosefta.he[toseftaHal - 1] ?? '') : '';

      const dhBavliResolved: { sectionId: string; startSeg: number; endSeg: number; canonicalRef: string; text: string }[] = [];
      const dhJtResolved: { sectionId: string; startSeg: number; endSeg: number; canonicalRef: string; text: string }[] = [];
      const dhLinkJtSections = new Set<string>();

      const addCandidate = (
        talmud: Talmud,
        sectionId: string,
        rawStart: number | null,
        rawEnd: number | null,
        source: 'tk-links' | 'prose-yerushalmi',
        proseMatch?: string,
      ) => {
        const segs = getTalmudSegments(talmud, sectionId);
        if (segs.length === 0 || !toseftaHe.trim()) return;

        let startSeg: number;
        let endSeg: number;
        let refGranularity: 'segment' | 'section';
        let metrics: OverlapMetrics;
        let preSnapScore: number;
        let snappedFrom: number | null = null;
        let snappedDelta: number | null = null;

        if (rawStart !== null && rawStart >= 1 && rawStart <= segs.length) {
          refGranularity = 'segment';
          startSeg = rawStart;
          endSeg = Math.min(segs.length, Math.max(startSeg, rawEnd ?? startSeg));
          const exactText = segs.slice(startSeg - 1, endSeg).join(' ');
          const exactMetrics = scorePair(exactText, toseftaHe, includeAuditFields);
          preSnapScore = exactMetrics.compositeScore;
          metrics = exactMetrics;

          // D-032 ±1 segment snapping: check adjacent segments (startSeg - 1 and endSeg + 1)
          const adjOptions: { idx: number; delta: number }[] = [];
          if (startSeg - 1 >= 1) adjOptions.push({ idx: startSeg - 1, delta: -1 });
          if (endSeg + 1 <= segs.length) adjOptions.push({ idx: endSeg + 1, delta: 1 });

          let bestAdj: { idx: number; delta: number; m: OverlapMetrics } | null = null;
          for (const opt of adjOptions) {
            const m = scorePair(segs[opt.idx - 1]!, toseftaHe, includeAuditFields);
            if (!bestAdj || m.compositeScore > bestAdj.m.compositeScore) {
              bestAdj = { idx: opt.idx, delta: opt.delta, m };
            }
          }
          if (bestAdj && bestAdj.m.compositeScore >= exactMetrics.compositeScore + TK_SNAP_MARGIN) {
            snappedFrom = startSeg;
            snappedDelta = bestAdj.delta;
            startSeg = bestAdj.idx;
            endSeg = bestAdj.idx;
            metrics = bestAdj.m;
          }
        } else {
          refGranularity = 'section';
          let bestIdx = 1;
          let bestM = scorePair(segs[0]!, toseftaHe, includeAuditFields);
          for (let i = 1; i < segs.length; i++) {
            const m = scorePair(segs[i]!, toseftaHe, includeAuditFields);
            if (m.compositeScore > bestM.compositeScore || (m.compositeScore === bestM.compositeScore && m.phraseWords > bestM.phraseWords)) {
              bestM = m;
              bestIdx = i + 1;
            }
          }
          startSeg = bestIdx;
          endSeg = bestIdx;
          metrics = bestM;
          preSnapScore = bestM.compositeScore;
        }

        const book = talmud === 'bavli' ? meta.bavliBook : meta.yerushalmiBook;
        const talmudRef = `${book} ${sectionId}:${startSeg}${endSeg !== startSeg ? `-${endSeg}` : ''}`;
        const talmudText = segs.slice(startSeg - 1, endSeg).join(' ');

        if (talmud === 'bavli') {
          dhBavliResolved.push({ sectionId, startSeg, endSeg, canonicalRef: talmudRef, text: talmudText });
        } else {
          dhJtResolved.push({ sectionId, startSeg, endSeg, canonicalRef: talmudRef, text: talmudText });
        }

        const key = `${talmud}|${sectionId}|${startSeg}-${endSeg}|${toseftaCh}:${toseftaHal}`;
        const isSnapped = snappedFrom !== null;
        const isLink = source === 'tk-links';
        const existing = candidateMap.get(key);
        if (existing) {
          if (!existing.rec.tkRefs.includes(dhRef)) existing.rec.tkRefs.push(dhRef);
          if (!existing.rec.sources.includes(source)) existing.rec.sources.push(source);
          if (proseMatch && !existing.rec.proseMatches.includes(proseMatch)) existing.rec.proseMatches.push(proseMatch);
          for (const pm of parallelMarkers) {
            if (!existing.rec.parallelMarkers.includes(pm)) existing.rec.parallelMarkers.push(pm);
          }
          // Prefer higher score, then non-snapped over snapped, then tk-links over prose, then earlier DH
          const better =
            metrics.compositeScore > existing.rec.metrics.compositeScore ||
            (metrics.compositeScore === existing.rec.metrics.compositeScore &&
              ((!isSnapped && existing.isSnapped) ||
                (isSnapped === existing.isSnapped &&
                  ((isLink && !existing.isLink) ||
                    (isLink === existing.isLink && dhOrder < existing.dhOrder)))));
          if (better) {
            existing.rec.primaryTkRef = dhRef;
            existing.rec.metrics = metrics;
            existing.rec.snappedFrom = snappedFrom;
            existing.rec.snappedDelta = snappedDelta;
            existing.rec.preSnapScore = preSnapScore;
            existing.isSnapped = isSnapped;
            existing.isLink = isLink;
            existing.dhOrder = dhOrder;
            existing.rec.bucket = classifyBucket(metrics);
            existing.rec.accepted = !existing.rec.alreadyInBaseline && isAcceptedTosefta(metrics);
          }
          return;
        }

        // Baseline dedup runs AFTER ±1 snapping so snapped anchors never duplicate existing baseline links
        const base = checkBaselineTosefta(baseline, tractateKey, talmud, sectionId, startSeg, endSeg, toseftaCh, toseftaHal);
        const alreadyInBaseline = base.match !== 'none';
        const rec: CandidateRecord = {
          key,
          talmud,
          talmudRef,
          sectionId,
          startSeg,
          endSeg,
          refGranularity,
          snappedFrom,
          snappedDelta,
          preSnapScore,
          toseftaRef,
          toseftaHeRef,
          toseftaChapter: toseftaCh,
          toseftaHalakha: toseftaHal,
          primaryTkRef: dhRef,
          tkRefs: [dhRef],
          sources: [source],
          proseMatches: proseMatch ? [proseMatch] : [],
          parallelMarkers: [...parallelMarkers],
          alreadyInBaseline,
          baselineMatch: base.match,
          baselineRefs: base.refs,
          baselineProvenances: base.provenances,
          metrics,
          accepted: !alreadyInBaseline && isAcceptedTosefta(metrics),
          bucket: classifyBucket(metrics),
        };
        candidateMap.set(key, { rec, isSnapped, isLink, dhOrder });
      };

      // Source A: Sefaria /api/links/
      for (const l of dhLinks) {
        if (l.category !== 'Talmud') continue;
        const parsed = parseTargetTalmudLink(l.ref, selfBavliBook, meta.yerushalmiBook);
        if (parsed) {
          if (parsed.talmud === 'bavli') totalRawBavliLinks++;
          else {
            totalRawYerushalmiLinks++;
            dhLinkJtSections.add(parsed.sectionId);
          }
          addCandidate(parsed.talmud, parsed.sectionId, parsed.startSeg, parsed.endSeg, 'tk-links');
          continue;
        }
        const cross = detectCrossCatalogTractate(l.ref, tractate);
        if (cross) {
          if (cross.talmud === 'bavli') crossCatalogBavliLinks++;
          else crossCatalogYerushalmiLinks++;
          const ck = `${cross.talmud}:${cross.tractate}`;
          crossCatalogBreakdown.set(ck, (crossCatalogBreakdown.get(ck) ?? 0) + 1);
        } else {
          nonCatalogTalmudLinks++;
        }
      }

      // Source B: Prose Yerushalmi citation parser
      if (dhRawHe) {
        const proseHits = extractProseYerushalmiRefs(dhRawHe, tractate, ch);
        totalProseYerushalmiHits += proseHits.length;
        for (const hit of proseHits) {
          if (dhLinkJtSections.has(hit.sectionId)) continue;
          proseYerushalmiNewBeyondLinks++;
          addCandidate('yerushalmi', hit.sectionId, null, null, 'prose-yerushalmi', hit.matchedText);
        }
      }

      // Two-hop Bavli <-> Yerushalmi pairs co-cited on the SAME DH (using post-snap refs)
      if (dhBavliResolved.length > 0 && dhJtResolved.length > 0) {
        for (const b of dhBavliResolved) {
          for (const y of dhJtResolved) {
            const pairKey = `${b.canonicalRef} <> ${y.canonicalRef}`;
            const existing = twoHopMap.get(pairKey);
            if (existing) {
              if (!existing.tkRefs.includes(dhRef)) existing.tkRefs.push(dhRef);
              continue;
            }
            const base = checkBaselineTwoHop(baseline, b.sectionId, b.startSeg, b.endSeg, y.sectionId, y.startSeg, y.endSeg);
            const m = scorePair(b.text, y.text, includeAuditFields);
            const accepted = !base.matched && isHighMatch(m);
            twoHopMap.set(pairKey, {
              key: pairKey,
              bavliRef: b.canonicalRef,
              bavliSectionId: b.sectionId,
              bavliStart: b.startSeg,
              bavliEnd: b.endSeg,
              yerushalmiRef: y.canonicalRef,
              yerushalmiSectionId: y.sectionId,
              yerushalmiStart: y.startSeg,
              yerushalmiEnd: y.endSeg,
              toseftaRef,
              primaryTkRef: dhRef,
              tkRefs: [dhRef],
              alreadyInBaseline: base.matched,
              baselineCategories: base.categories,
              baselineProvenances: base.provenances,
              metrics: m,
              accepted,
              bucket: classifyBucket(m),
            });
          }
        }
      }
    }
  }

  const allCandidates = [...candidateMap.values()]
    .map((x) => x.rec)
    .sort((a, b) => b.metrics.compositeScore - a.metrics.compositeScore || b.metrics.phraseWords - a.metrics.phraseWords || a.key.localeCompare(b.key));
  const netNew = allCandidates.filter((c) => !c.alreadyInBaseline);
  const inBaseline = allCandidates.filter((c) => c.alreadyInBaseline);
  const accepted = allCandidates.filter((c) => c.accepted);

  const allTwoHop = [...twoHopMap.values()].sort(
    (a, b) => b.metrics.compositeScore - a.metrics.compositeScore || a.key.localeCompare(b.key),
  );
  const netNewTwoHop = allTwoHop.filter((t) => !t.alreadyInBaseline);
  const acceptedTwoHop = allTwoHop.filter((t) => t.accepted);

  const englishPct = toseftaTotalHalakhot > 0 ? ((toseftaEnglishHalakhot / toseftaTotalHalakhot) * 100).toFixed(1) : '0.0';

  const summary: TkMineResult['summary'] = {
    tractate,
    tkBook: titles.tk,
    toseftaBook: titles.tosefta,
    totalDhComments,
    rawLinks: {
      sameTractateBavli: totalRawBavliLinks,
      sameTractateYerushalmi: totalRawYerushalmiLinks,
      proseYerushalmiTotal: totalProseYerushalmiHits,
      proseYerushalmiNewBeyondLinks,
      crossCatalogBavli: crossCatalogBavliLinks,
      crossCatalogYerushalmi: crossCatalogYerushalmiLinks,
      crossCatalogBreakdown: Object.fromEntries([...crossCatalogBreakdown.entries()].sort()),
      nonCatalogTalmud: nonCatalogTalmudLinks,
    },
    baselineContext: {
      existingToseftaEntries: baseline.totalBaselineToseftaEntries,
      existingBavliJtEntries: baseline.totalBaselineBavliJtEntries,
    },
    deduplicatedCandidates: {
      total: allCandidates.length,
      alreadyInBaseline: inBaseline.length,
      alreadyInBaselineSefaria: inBaseline.filter((c) => c.baselineProvenances.includes('sefaria')).length,
      alreadyInBaselineYefehEinayim: inBaseline.filter((c) => c.baselineProvenances.includes('yefeh-einayim')).length,
      alreadyInBaselineExact: inBaseline.filter((c) => c.baselineMatch === 'exact').length,
      alreadyInBaselineSameChapter: inBaseline.filter((c) => c.baselineMatch === 'same-chapter').length,
      netNew: netNew.length,
      netNewBavli: netNew.filter((c) => c.talmud === 'bavli').length,
      netNewYerushalmi: netNew.filter((c) => c.talmud === 'yerushalmi').length,
      netNewProseYerushalmiOnly: netNew.filter((c) => c.sources.includes('prose-yerushalmi') && !c.sources.includes('tk-links')).length,
      acceptedTosefta: accepted.length,
      acceptedBavli: accepted.filter((c) => c.talmud === 'bavli').length,
      acceptedYerushalmi: accepted.filter((c) => c.talmud === 'yerushalmi').length,
      acceptedSnapped: accepted.filter((c) => c.snappedFrom !== null).length,
      acceptedSnappedRescued: accepted.filter((c) => c.snappedFrom !== null && c.preSnapScore < TK_TOSEFTA_MIN_SCORE).length,
    },
    netNewBuckets: {
      high: netNew.filter((c) => c.bucket === 'high').length,
      medium: netNew.filter((c) => c.bucket === 'medium').length,
      low: netNew.filter((c) => c.bucket === 'low').length,
      withParallelMarkers: netNew.filter((c) => c.parallelMarkers.length > 0).length,
    },
    twoHopBavliYerushalmi: {
      total: allTwoHop.length,
      alreadyInBaseline: allTwoHop.length - netNewTwoHop.length,
      alreadyInBaselineSefaria: allTwoHop.filter((t) => t.alreadyInBaseline && t.baselineProvenances.includes('sefaria')).length,
      alreadyInBaselineYefehEinayim: allTwoHop.filter((t) => t.alreadyInBaseline && t.baselineProvenances.includes('yefeh-einayim')).length,
      netNew: netNewTwoHop.length,
      netNewHigh: netNewTwoHop.filter((t) => t.bucket === 'high').length,
      netNewMedium: netNewTwoHop.filter((t) => t.bucket === 'medium').length,
      netNewLow: netNewTwoHop.filter((t) => t.bucket === 'low').length,
      acceptedPairs: acceptedTwoHop.length,
    },
    toseftaLiebermanEnglish: {
      totalHalakhot: toseftaTotalHalakhot,
      englishHalakhot: toseftaEnglishHalakhot,
      coveragePct: Number(englishPct),
      heEditions: [...toseftaHeEditions],
      enEditions: [...toseftaEnEditions],
      availableEnVersions: [...toseftaAvailableEn],
    },
  };

  return { summary, candidates: allCandidates, twoHop: allTwoHop };
}

/**
 * Emits accepted Tosefta Kifshutah ParallelEntry[] for a live catalog tractate during `build:data`.
 * Emits zero commentary text — only structured provenanceRef + provenanceUrl metadata (D-032).
 */
export function buildToseftaKifshutahEntries(
  tractate: TractateId,
  opts: {
    rawDir: string;
    bavli: TalmudCorpus;
    yerushalmi: TalmudCorpus;
    hadranLines: ReadonlySet<string>;
    baselineEntries: readonly ParallelEntry[];
    notes: BuildNotes;
  },
): ParallelEntry[] {
  const mined = mineToseftaKifshutah(tractate, {
    rawDir: opts.rawDir,
    baselineEntries: opts.baselineEntries,
    includeAuditFields: false,
  });
  if (!mined) return [];

  const titles = TK_BOOK_TITLE[tractate];
  if (!titles) return [];
  const out: ParallelEntry[] = [];

  const inBounds = (corpus: TalmudCorpus, sectionId: string, start: number, end: number): boolean => {
    const len = corpus.lengths.get(sectionId) ?? 0;
    if (start < 1 || end < start || end > len) return false;
    for (let i = start; i <= end; i++) {
      if (!opts.hadranLines.has(`${corpus.book} ${sectionId}:${i}`)) return true;
    }
    return false;
  };

  let toseftaEmitted = 0;
  let bavliToseftaEmitted = 0;
  let jtToseftaEmitted = 0;
  let snappedAccepted = 0;
  let snappedRescued = 0;

  // D-041: Index mutable baseline entries so accepted TK citations that deduplicate against Baseline
  // attach clickable `tosefta-kifshutah` corroborating attestations instead of being silently dropped.
  const meta = TRACTATE_META[tractate];
  const tractateKey = meta.bavliBook.toLowerCase().replace(/[^a-z]/g, '');
  const selfBavliBook = hasTalmud(tractate, 'bavli') ? meta.bavliBook : null;
  const baselineTosBySec = new Map<string, ParallelEntry[]>();
  const baselinePairByBavli = new Map<string, ParallelEntry[]>();
  const baselinePairByJt = new Map<string, ParallelEntry[]>();
  for (const e of opts.baselineEntries) {
    if (e.provenance === 'tosefta-kifshutah') continue;
    const isSelf =
      (e.sourceRef.corpus === 'bavli' && selfBavliBook !== null && e.sourceRef.book === selfBavliBook) ||
      (e.sourceRef.corpus === 'yerushalmi' && e.sourceRef.book === meta.yerushalmiBook);
    if (!isSelf) continue;
    if (e.category === 'tosefta') {
      const k = `${e.sourceRef.corpus}|${e.sourceRef.sectionId}`;
      const arr = baselineTosBySec.get(k) ?? [];
      arr.push(e);
      baselineTosBySec.set(k, arr);
    } else if (e.category === 'direct-talmud' || e.category === 'shared-mishnah') {
      if (selfBavliBook && e.sourceRef.corpus === 'bavli' && e.targetRef.corpus === 'yerushalmi' && e.targetRef.book === meta.yerushalmiBook) {
        const arr = baselinePairByBavli.get(e.sourceRef.sectionId) ?? [];
        arr.push(e);
        baselinePairByBavli.set(e.sourceRef.sectionId, arr);
      } else if (selfBavliBook && e.sourceRef.corpus === 'yerushalmi' && e.targetRef.corpus === 'bavli' && e.targetRef.book === selfBavliBook) {
        const arr = baselinePairByJt.get(e.sourceRef.sectionId) ?? [];
        arr.push(e);
        baselinePairByJt.set(e.sourceRef.sectionId, arr);
      }
    }
  }

  for (const c of mined.candidates) {
    if (!c.accepted) {
      if (c.alreadyInBaseline && isAcceptedTosefta(c.metrics)) {
        const secEntries = baselineTosBySec.get(`${c.talmud}|${c.sectionId}`) ?? [];
        const exactMatches: ParallelEntry[] = [];
        const nearMatches: ParallelEntry[] = [];
        for (const e of secEntries) {
          const es = e.sourceRef.startSegment ?? 1;
          const ee = e.sourceRef.endSegment ?? es;
          if (!rangesOverlap(c.startSeg, c.endSeg, es, ee)) continue;
          const parsed = parseToseftaRef(e.targetRef.canonicalRef);
          if (!parsed || parsed.tractate !== tractateKey || parsed.chapter !== c.toseftaChapter) continue;
          const chHal = parseToseftaChHal(e.targetRef.canonicalRef);
          if (chHal && chHal.hal === c.toseftaHalakha) exactMatches.push(e);
          else if (chHal && Math.abs(chHal.hal - c.toseftaHalakha) <= 2) nearMatches.push(e);
        }
        const targets = exactMatches.length > 0 ? exactMatches : nearMatches;
        for (const match of targets) {
          if (
            attachAttestation(match, {
              source: 'tosefta-kifshutah',
              ref: c.primaryTkRef,
              url: sefariaUrl(c.primaryTkRef),
            })
          ) {
            opts.notes.count('provenance.corroborated.toseftaKifshutah.tosefta');
          }
        }
      }
      continue;
    }
    const corpus = c.talmud === 'bavli' ? opts.bavli : opts.yerushalmi;
    if (!inBounds(corpus, c.sectionId, c.startSeg, c.endSeg)) continue;

    const source: RefRange = {
      corpus: c.talmud,
      book: corpus.book,
      sectionId: c.sectionId,
      startSegment: c.startSeg,
      endSegment: c.endSeg,
      canonicalRef: talmudCanonical(corpus, c.sectionId, c.startSeg, c.endSeg),
    };
    const target: RefRange = {
      corpus: 'tosefta',
      book: titles.tosefta,
      sectionId: `${titles.tosefta} ${c.toseftaChapter}`,
      startSegment: c.toseftaHalakha,
      endSegment: c.toseftaHalakha,
      canonicalRef: c.toseftaRef,
      heRef: c.toseftaHeRef,
    };
    out.push({
      id: parallelId(source, target),
      sourceRef: source,
      targetRef: target,
      category: 'tosefta',
      sources: ['tosefta'],
      linkTypes: ['tosefta kifshutah'],
      note: null,
      sourceAnchor: null,
      sefariaUrl: sefariaUrl(target.canonicalRef),
      reverseId: null,
      snippetId: target.canonicalRef,
      provenance: 'tosefta-kifshutah',
      provenanceRef: c.primaryTkRef,
      provenanceUrl: sefariaUrl(c.primaryTkRef),
    });
    toseftaEmitted++;
    if (c.talmud === 'bavli') bavliToseftaEmitted++;
    else jtToseftaEmitted++;
    if (c.snappedFrom !== null) {
      snappedAccepted++;
      if (c.preSnapScore < TK_TOSEFTA_MIN_SCORE) snappedRescued++;
    }
  }

  let twoHopPairs = 0;
  for (const t of mined.twoHop) {
    if (!t.accepted) {
      if (t.alreadyInBaseline && isHighMatch(t.metrics)) {
        const att = {
          source: 'tosefta-kifshutah' as const,
          ref: t.primaryTkRef,
          url: sefariaUrl(t.primaryTkRef),
        };
        for (const e of baselinePairByBavli.get(t.bavliSectionId) ?? []) {
          if (e.targetRef.sectionId !== t.yerushalmiSectionId) continue;
          const bs = e.sourceRef.startSegment ?? 1;
          const be = e.sourceRef.endSegment ?? bs;
          const js = e.targetRef.startSegment ?? 1;
          const je = e.targetRef.endSegment ?? js;
          if (rangesOverlap(t.bavliStart, t.bavliEnd, bs, be) && rangesOverlap(t.yerushalmiStart, t.yerushalmiEnd, js, je)) {
            if (attachAttestation(e, att)) opts.notes.count('provenance.corroborated.toseftaKifshutah.directTalmud');
          }
        }
        for (const e of baselinePairByJt.get(t.yerushalmiSectionId) ?? []) {
          if (e.targetRef.sectionId !== t.bavliSectionId) continue;
          const js = e.sourceRef.startSegment ?? 1;
          const je = e.sourceRef.endSegment ?? js;
          const bs = e.targetRef.startSegment ?? 1;
          const be = e.targetRef.endSegment ?? bs;
          if (rangesOverlap(t.yerushalmiStart, t.yerushalmiEnd, js, je) && rangesOverlap(t.bavliStart, t.bavliEnd, bs, be)) {
            if (attachAttestation(e, att)) opts.notes.count('provenance.corroborated.toseftaKifshutah.directTalmud');
          }
        }
      }
      continue;
    }
    if (!inBounds(opts.bavli, t.bavliSectionId, t.bavliStart, t.bavliEnd)) continue;
    if (!inBounds(opts.yerushalmi, t.yerushalmiSectionId, t.yerushalmiStart, t.yerushalmiEnd)) continue;

    const bRef: RefRange = {
      corpus: 'bavli',
      book: opts.bavli.book,
      sectionId: t.bavliSectionId,
      startSegment: t.bavliStart,
      endSegment: t.bavliEnd,
      canonicalRef: talmudCanonical(opts.bavli, t.bavliSectionId, t.bavliStart, t.bavliEnd),
    };
    const yRef: RefRange = {
      corpus: 'yerushalmi',
      book: opts.yerushalmi.book,
      sectionId: t.yerushalmiSectionId,
      startSegment: t.yerushalmiStart,
      endSegment: t.yerushalmiEnd,
      canonicalRef: talmudCanonical(opts.yerushalmi, t.yerushalmiSectionId, t.yerushalmiStart, t.yerushalmiEnd),
    };
    out.push(
      ...pairEntries(
        'direct-talmud',
        { pieces: [bRef], cap: bRef },
        { pieces: [yRef], cap: yRef },
        {
          linkTypes: ['tosefta kifshutah'],
          note: null,
          provenance: 'tosefta-kifshutah',
          provenanceRef: t.primaryTkRef,
          provenanceUrl: sefariaUrl(t.primaryTkRef),
        },
      ),
    );
    twoHopPairs++;
  }

  opts.notes.count('toseftaKifshutah.toseftaEntries', toseftaEmitted);
  opts.notes.count('toseftaKifshutah.toseftaBavliEntries', bavliToseftaEmitted);
  opts.notes.count('toseftaKifshutah.toseftaYerushalmiEntries', jtToseftaEmitted);
  opts.notes.count('toseftaKifshutah.twoHopPairs', twoHopPairs);
  opts.notes.count('toseftaKifshutah.twoHopEntries', twoHopPairs * 2);
  opts.notes.count('toseftaKifshutah.snappedAccepted', snappedAccepted);
  opts.notes.count('toseftaKifshutah.snappedRescued', snappedRescued);

  return out;
}

/**
 * Synthesizes a static ExternalSnippet for a Lieberman Tosefta halakha directly from
 * raw/tk-cache/<tractate>/tosefta-chapters/<ch>.json (used by curated Berakhot so all Berakhot
 * companion snippets stay 100% static/offline without altering existing snippet files, D-032).
 */
export function buildStaticToseftaSnippet(
  rawDir: string,
  tractate: TractateId,
  ch: number,
  hal: number,
): ExternalSnippet | null {
  const titles = TK_BOOK_TITLE[tractate];
  if (!titles) return null;
  const raw = readJson<CachedV3Text>(join(rawDir, 'tk-cache', tractate, 'tosefta-chapters', `${ch}.json`));
  if (!raw) return null;

  const heVer = raw.versions.find((v) => v.language === 'he');
  const enVer = raw.versions.find(
    (v) =>
      v.language === 'en' &&
      (!v.actualLanguage || v.actualLanguage === 'en') &&
      v.versionTitle !== 'Google Translate',
  );
  if (!heVer) return null;

  const toRawLines = (v: { text?: unknown } | undefined): unknown[] => {
    if (!v) return [];
    if (Array.isArray(v.text)) return v.text;
    return typeof v.text === 'string' ? [v.text] : [];
  };
  const heArr = toRawLines(heVer);
  const enArr = toRawLines(enVer);
  if (hal < 1 || hal > heArr.length) return null;

  const toSeg = (idx: number): SnippetSegment | null => {
    if (idx < 1 || idx > heArr.length) return null;
    const rawHe = heArr[idx - 1];
    const rawEn = enArr[idx - 1];
    const he = cleanText(Array.isArray(rawHe) ? flattenStrings(rawHe).join(' ') : rawHe);
    if (isBlank(he)) return null;
    const en = cleanText(Array.isArray(rawEn) ? flattenStrings(rawEn).join(' ') : rawEn);
    return {
      index: idx,
      ref: `${titles.tosefta} ${ch}:${idx}`,
      he,
      en: en || null,
    };
  };

  const targetSeg = toSeg(hal);
  if (!targetSeg) return null;
  const prevContext = toSeg(hal - 1);
  const nextContext = toSeg(hal + 1);

  const hasAnyEn = Boolean(targetSeg.en || prevContext?.en || nextContext?.en);
  const snippetId = `${titles.tosefta} ${ch}:${hal}`;
  return {
    snippetId,
    displayTitle: snippetId,
    corpus: 'tosefta',
    collection: titles.tosefta,
    sefariaUrl: sefariaUrl(snippetId),
    prevContext,
    segments: [targetSeg],
    nextContext,
    truncated: false,
    totalSegments: 1,
    editions: {
      he: heVer.versionTitle ? { versionTitle: heVer.versionTitle, license: heVer.license || 'unknown' } : null,
      en: hasAnyEn && enVer?.versionTitle ? { versionTitle: enVer.versionTitle, license: enVer.license || 'unknown' } : null,
    },
  };
}

function mdEscape(s: string): string {
  return s.replace(/\|/g, '\\|').replace(/\n+/g, ' ').trim();
}

function runCli() {
  const args = process.argv.slice(2);
  const tractateArgIdx = args.indexOf('--tractate');
  const tractateArg = tractateArgIdx >= 0 ? args[tractateArgIdx + 1] : 'pesachim';
  if (!tractateArg || !isTractateId(tractateArg)) {
    console.error(`Unknown --tractate: ${tractateArg}`);
    process.exit(1);
  }
  const tractate: TractateId = tractateArg;
  const meta = TRACTATE_META[tractate];
  const titles = TK_BOOK_TITLE[tractate];
  if (!titles) {
    console.error(`No Tosefta Kifshutah for ${tractate}: Lieberman's published corpus ends at Bava Batra (D-040, D-042).`);
    process.exit(1);
  }
  const rawDir = join(ROOT, 'raw');
  const baselineEntries = loadBaselineEntriesFromDisk(tractate);
  const mined = mineToseftaKifshutah(tractate, { rawDir, baselineEntries });
  if (!mined) {
    console.error(`Missing raw/tk-cache/${tractate}/tk-shape.json. Run fetch-tosefta-kifshutah.ts first.`);
    process.exit(1);
  }

  const { summary, candidates, twoHop } = mined;
  const dir = join(rawDir, 'tk-cache', tractate);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'candidates.json'), `${JSON.stringify(mined, null, 2)}\n`, 'utf8');

  const netNew = candidates.filter((c) => !c.alreadyInBaseline);
  const netNewAccepted = candidates.filter((c) => c.accepted);
  const netNewLow = netNew.filter((c) => c.bucket === 'low');
  const netNewTwoHop = twoHop.filter((t) => !t.alreadyInBaseline);
  const acceptedTwoHop = twoHop.filter((t) => t.accepted);

  const sampleHigh = netNewAccepted.slice(0, 10);
  const midBand = netNew.filter((c) => c.metrics.compositeScore >= 18 && c.metrics.compositeScore < 38);
  const midStart = Math.max(0, Math.floor((midBand.length - 10) / 2));
  const sampleBorderline = midBand.slice(midStart, midStart + 10);
  const lowBand = netNewLow.filter((c) => c.metrics.compositeScore >= 2 && c.metrics.compositeScore <= 9);
  const lowMid = Math.max(0, Math.floor((lowBand.length - 5) / 2));
  const sampleLow = lowBand.length >= 5 ? lowBand.slice(lowMid, lowMid + 5) : netNewLow.slice(0, 5);

  const formatTable = (rows: CandidateRecord[]) => {
    const lines = [
      '| # | Talmud Ref | Tosefta (Lieberman) | TK Ref | Source | Score (pw / ov / sh) | Snap | Talmud Hebrew | Tosefta Hebrew |',
      '|---|---|---|---|---|---|---|---|---|',
    ];
    rows.forEach((c, i) => {
      const srcTag = c.sources.includes('prose-yerushalmi') && !c.sources.includes('tk-links')
        ? `prose (${c.proseMatches[0] ?? ''})`
        : c.refGranularity === 'section' ? 'link (sec)' : 'link';
      const tkShort = c.primaryTkRef.replace(`${titles.tk} `, 'TK ') + (c.tkRefs.length > 1 ? ` (+${c.tkRefs.length - 1})` : '');
      const tosShort = c.toseftaRef.replace(/^Tosefta /, 'Tos. ');
      const scoreCell = `**${c.metrics.compositeScore}** (${c.metrics.phraseWords}w / ${(c.metrics.phraseOverlap * 100).toFixed(0)}% / ${c.metrics.sharedContentTokens}t)`;
      const snapCell = c.snappedFrom !== null ? `${c.snappedDelta! > 0 ? '+1' : '-1'} (${c.preSnapScore}→${c.metrics.compositeScore})` : '—';
      lines.push(
        `| ${i + 1} | ${mdEscape(c.talmudRef)} | ${mdEscape(tosShort)} | ${mdEscape(tkShort)} | ${mdEscape(srcTag)} | ${scoreCell} | ${snapCell} | ${mdEscape(c.metrics.talmudSnippet)} | ${mdEscape(c.metrics.toseftaSnippet)} |`,
      );
    });
    return lines.join('\n');
  };

  const md = [
    `# Tosefta Kifshutah Precision Audit — ${meta.bavliBook} (D-032)`,
    '',
    '## 1. Corpus & Extraction Summary',
    `- **TK Book:** ${titles.tk} (**${summary.totalDhComments}** non-empty DH comments)`,
    `- **Raw Sefaria \`/api/links/\` (same tractate):** **${summary.rawLinks.sameTractateBavli}** Bavli · **${summary.rawLinks.sameTractateYerushalmi}** Yerushalmi`,
    `- **Prose-recovered Yerushalmi citations:** **${summary.rawLinks.proseYerushalmiTotal}** total (**${summary.rawLinks.proseYerushalmiNewBeyondLinks}** new beyond \`/api/links/\` on the same DH)`,
    `- **Cross-tractate catalog links (audit only):** **${summary.rawLinks.crossCatalogBavli}** Bavli · **${summary.rawLinks.crossCatalogYerushalmi}** Yerushalmi`,
    `- **Non-catalog Talmud links (audit only):** **${summary.rawLinks.nonCatalogTalmud}**`,
    '',
    '## 2. D-032 Locked Acceptance Results (Post-`±1` Snapping)',
    `- **Deduplicated Talmud → Tosefta (Lieberman) candidates:** **${summary.deduplicatedCandidates.total}** (already in baseline: **${summary.deduplicatedCandidates.alreadyInBaseline}** [Sefaria: **${summary.deduplicatedCandidates.alreadyInBaselineSefaria}**, Yefeh Einayim: **${summary.deduplicatedCandidates.alreadyInBaselineYefehEinayim}**]; net-new: **${summary.deduplicatedCandidates.netNew}**)`,
    `- **Accepted Talmud → Tosefta (\`score >= ${TK_TOSEFTA_MIN_SCORE}\`):** **${summary.deduplicatedCandidates.acceptedTosefta}** (**${summary.deduplicatedCandidates.acceptedBavli}** Bavli · **${summary.deduplicatedCandidates.acceptedYerushalmi}** Yerushalmi)`,
    `  - \`±1\` snapped among accepted: **${summary.deduplicatedCandidates.acceptedSnapped}** (**${summary.deduplicatedCandidates.acceptedSnappedRescued}** rescued from \`< ${TK_TOSEFTA_MIN_SCORE}\`)`,
    `- **Accepted Two-Hop Bavli ↔ Yerushalmi (High):** **${summary.twoHopBavliYerushalmi.acceptedPairs}** pairs (**${summary.twoHopBavliYerushalmi.acceptedPairs * 2}** bidirectional entries; out of **${summary.twoHopBavliYerushalmi.netNew}** net-new / **${summary.twoHopBavliYerushalmi.total}** total co-cited pairs; already in baseline: **${summary.twoHopBavliYerushalmi.alreadyInBaseline}** [Sefaria: **${summary.twoHopBavliYerushalmi.alreadyInBaselineSefaria}**, Yefeh Einayim: **${summary.twoHopBavliYerushalmi.alreadyInBaselineYefehEinayim}**])`,
    '',
    '## 3. Accepted Two-Hop Bavli ↔ Yerushalmi Pairs',
    '| # | Bavli Ref | Yerushalmi Ref | Via TK | Score (pw / ov / sh) | Bavli Hebrew | Yerushalmi Hebrew |',
    '|---|---|---|---|---|---|---|',
    ...acceptedTwoHop.map((t, i) =>
      `| ${i + 1} | ${mdEscape(t.bavliRef)} | ${mdEscape(t.yerushalmiRef)} | ${mdEscape(t.primaryTkRef.replace(`${titles.tk} `, 'TK '))} | **${t.metrics.compositeScore}** (${t.metrics.phraseWords}w / ${(t.metrics.phraseOverlap * 100).toFixed(0)}% / ${t.metrics.sharedContentTokens}t) | ${mdEscape(t.metrics.talmudSnippet)} | ${mdEscape(t.metrics.toseftaSnippet)} |`,
    ),
    '',
    `## 4. \`${titles.tosefta}\` English Coverage & License`,
    `- Non-empty Hebrew halakhot: **${summary.toseftaLiebermanEnglish.totalHalakhot}** · English: **${summary.toseftaLiebermanEnglish.englishHalakhot}** (**${summary.toseftaLiebermanEnglish.coveragePct}%**)`,
    `- Hebrew edition: ${summary.toseftaLiebermanEnglish.heEditions.join('; ') || 'none'}`,
    '',
    '## 5. Sample — Top 10 Accepted Talmud → Tosefta Candidates',
    formatTable(sampleHigh),
    '',
    '## 6. Sample — 10 Borderline Candidates',
    formatTable(sampleBorderline),
    '',
    '## 7. Sample — 5 Low-Scoring Rejected Candidates',
    formatTable(sampleLow),
    '',
  ];

  writeFileSync(join(dir, 'audit.md'), md.join('\n'), 'utf8');
  console.log(`\n=== Tosefta Kifshutah Audit (${tractate}, D-032) ===`);
  console.log(JSON.stringify(summary, null, 2));
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href;
if (isMain) runCli();
