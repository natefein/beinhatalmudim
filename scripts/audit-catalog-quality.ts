// Offline, read-only cross-catalog data quality & segment-alignment audit (D-034 Pass 1).
// Audits all parallel entries across the 8 live catalog tractates with ZERO network calls
// (reads strictly from public/data/ and raw/ local caches) and writes:
//   - raw/audits/catalog-quality.json
//   - raw/audits/catalog-quality.md
//
// Usage:
//   npx tsx scripts/audit-catalog-quality.ts

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  TRACTATES,
  TRACTATE_META,
  type TractateId,
  isCuratedTractate,
  isTractateId,
  tractateIdForBookTitle,
} from '../src/app/tractates';
import { lcsMatch, phraseWords, tokenizeWords } from '../src/core/hebrewDiff';
import { liveParallelsFile, parallelsFile, sectionFile, snippetFile } from '../src/core/paths';
import type {
  ExternalSnippet,
  ParallelCategory,
  ParallelEntry,
  RefRange,
  Section,
  Talmud,
} from '../src/core/types';
import { cleanHebrewText, cleanText, isBlank, plainText } from '../src/lib/sanitizeSefariaText';
import { contentSequence, contentWords } from './lib/hebrewScoring';
import { jtCrossPairKeys } from './lib/jtCrossPairs';
import { liveReviewedPairKeys } from './lib/liveReviewedPairs';
import { liveMhpPairKeys, readMhpReviewed } from './lib/marehHapanimReviewed';
import { readReviewedPairs, reviewedPairKeys } from './lib/reviewedPairs';
import { liveTkPairKeys, readTkReviewed } from './lib/toseftaKifshutahReviewed';
import { type FlaggedEntry, auditGateViolations, isGated, readAuditGate } from './lib/yefehEinayimGate';
import { parseToseftaRef } from './strategies/toseftaStrategy';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC_DATA = join(ROOT, 'public', 'data');
const PARALLELS_DIR = join(PUBLIC_DATA, 'parallels');
const RAW_DIR = join(ROOT, 'raw');
const AUDIT_DIR = join(RAW_DIR, 'audits');
/** Midrash sections in raw/jt-cache/, for the audit only. */
export const AUDIT_ONLY_MIDRASH = 'midrash-sections.json';
/** Hebrew lines in raw/jt-cache/ that the build never reads (D-088, D-089, D-092). A test holds that every such file is here (D-106). */
export const AUDIT_ONLY_TEXTS = [
  'bavli-pages.json',
  'bavli-shabbat-amudim.json',
  'yerushalmi-shabbat-halakhot.json',
  'bavli-pesachim-amudim.json',
  'yerushalmi-pesachim-halakhot.json',
  'bavli-eruvin-amudim.json',
  'yerushalmi-eruvin-halakhot.json',
  'bavli-yoma-amudim.json',
  'yerushalmi-yoma-halakhot.json',
  'bavli-sukkah-amudim.json',
  'yerushalmi-sukkah-halakhot.json',
  'bavli-beitzah-amudim.json',
  'yerushalmi-beitzah-halakhot.json',
  'bavli-rosh-hashanah-amudim.json',
  'yerushalmi-rosh-hashanah-halakhot.json',
  'bavli-taanit-amudim.json',
  'yerushalmi-taanit-halakhot.json',
  'bavli-megillah-amudim.json',
  'yerushalmi-megillah-halakhot.json',
  'bavli-moed-katan-amudim.json',
  'yerushalmi-moed-katan-halakhot.json',
  'bavli-chagigah-amudim.json',
  'yerushalmi-chagigah-halakhot.json',
  'yerushalmi-shekalim-halakhot.json',
  'bavli-yevamot-amudim.json',
  'yerushalmi-yevamot-halakhot.json',
  'bavli-ketubot-amudim.json',
  'yerushalmi-ketubot-halakhot.json',
  'bavli-nedarim-amudim.json',
  'yerushalmi-nedarim-halakhot.json',
  'bavli-nazir-amudim.json',
  'yerushalmi-nazir-halakhot.json',
  'bavli-sotah-amudim.json',
  'yerushalmi-sotah-halakhot.json',
  'bavli-gittin-amudim.json',
  'yerushalmi-gittin-halakhot.json',
  'bavli-kiddushin-amudim.json',
  'yerushalmi-kiddushin-halakhot.json',
  'bavli-bava-kamma-amudim.json',
  'yerushalmi-bava-kamma-halakhot.json',
  'bavli-bava-metzia-amudim.json',
  'yerushalmi-bava-metzia-halakhot.json',
  'yerushalmi-other-halakhot.json',
];

type AuditProvenance = 'baseline' | 'mesorat-hashas' | 'tosefta-kifshutah' | 'yefeh-einayim' | 'mareh-hapanim' | 'guggenheimer' | 'text-comparison';
const ALL_CATEGORIES: readonly ParallelCategory[] = [
  'shared-mishnah',
  'direct-talmud',
  'tosefta',
  'midrash',
];
const ALL_PROVENANCES: readonly AuditProvenance[] = [
  'baseline',
  'mesorat-hashas',
  'tosefta-kifshutah',
  'yefeh-einayim',
  'mareh-hapanim',
  'guggenheimer',
  'text-comparison',
];

function normProvenance(p: ParallelEntry['provenance']): AuditProvenance {
  if (!p || p === 'sefaria') return 'baseline';
  return p;
}

interface LoadedEntry {
  file: string;
  tractate: TractateId;
  talmud: Talmud;
  sectionId: string;
  provenance: AuditProvenance;
  entry: ParallelEntry;
}

interface RawV3Text {
  ref?: string;
  heRef?: string;
  versions?: Array<{
    language?: string;
    actualLanguage?: string;
    versionTitle?: string;
    text?: unknown;
  }>;
}

interface LiveShape {
  tractate: TractateId;
  bavliBook: string;
  yerushalmiBook: string;
  bavliLengths: Record<string, number>;
  yerushalmiLengths: Record<string, number>;
}

interface ScoreResult {
  sharedContentTokens: number;
  jaccard: number;
  lcsCommon: number;
  phraseWords: number;
  phraseOverlap: number;
  compositeScore: number;
}

function readJson<T>(file: string): T | null {
  if (!existsSync(file)) return null;
  try {
    return JSON.parse(readFileSync(file, 'utf8')) as T;
  } catch {
    return null;
  }
}

function flattenStrings(val: unknown): string[] {
  if (typeof val === 'string') return [val];
  if (Array.isArray(val)) return val.flatMap((x) => flattenStrings(x));
  return [];
}

function extractV3HebrewSegments(raw: RawV3Text | null): string[] | null {
  if (!raw?.versions) return null;
  const heVer =
    raw.versions.find(
      (v) => v.language === 'he' && v.versionTitle === 'William Davidson Edition - Vocalized Aramaic',
    ) ??
    raw.versions.find(
      (v) =>
        v.language === 'he' &&
        v.versionTitle === 'The Jerusalem Talmud, edition by Heinrich W. Guggenheimer. Berlin, De Gruyter, 1999-2015',
    ) ??
    raw.versions.find((v) => v.language === 'he');
  if (!heVer || heVer.text === undefined || heVer.text === null) return null;
  const txt = heVer.text;
  if (typeof txt === 'string') return [plainText(cleanHebrewText(txt))];
  if (Array.isArray(txt)) {
    return txt.map((seg) =>
      plainText(cleanHebrewText(Array.isArray(seg) ? flattenStrings(seg).join(' ') : String(seg ?? ''))),
    );
  }
  return null;
}

/** Exact scoring formula from scripts/mine-tosefta-kifshutah.ts for direct comparability. */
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

function scorePair(aText: string, bText: string): ScoreResult {
  const cleanA = aText.trim();
  const cleanB = bText.trim();
  if (!cleanA || !cleanB) {
    return { sharedContentTokens: 0, jaccard: 0, lcsCommon: 0, phraseWords: 0, phraseOverlap: 0, compositeScore: 0 };
  }
  const cwA = cachedContentWords(cleanA);
  const cwB = cachedContentWords(cleanB);
  let shared = 0;
  for (const w of cwA) if (cwB.has(w)) shared++;
  const union = cwA.size + cwB.size - shared;
  const jaccard = union > 0 ? shared / union : 0;

  const seqA = cachedContentSequence(cleanA);
  const seqB = cachedContentSequence(cleanB);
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
  const compositeScore = Math.min(
    100,
    Math.round(phraseOv * 50 + Math.min(pw, 12) * 3.5 + Math.min(shared, 10) * 1.5),
  );
  return {
    sharedContentTokens: shared,
    jaccard: Number(jaccard.toFixed(3)),
    lcsCommon,
    phraseWords: pw,
    phraseOverlap: Number(phraseOv.toFixed(3)),
    compositeScore,
  };
}

function shortSnippet(he: string, maxWords = 10): string {
  const words = he.trim().split(/\s+/).filter(Boolean);
  if (words.length <= maxWords) return words.join(' ');
  return `${words.slice(0, maxWords).join(' ')}…`;
}

/** Map a Yerushalmi book title like "Jerusalem Talmud Shabbat" -> TractateId | null. */
function tractateIdForYerushalmiBook(book: string): TractateId | null {
  for (const id of TRACTATES) {
    if (TRACTATE_META[id].yerushalmiBook === book) return id;
  }
  return null;
}

/** Determine if a ParallelEntry's targetRef points into one of the 8 catalog tractates. */
function resolveCatalogTarget(entry: ParallelEntry): {
  tractate: TractateId;
  talmud: Talmud;
  sectionId: string;
  viaBavliOther: boolean;
} | null {
  const t = entry.targetRef;
  if (t.corpus === 'bavli') {
    const tid = tractateIdForBookTitle(t.book);
    if (tid) return { tractate: tid, talmud: 'bavli', sectionId: t.sectionId, viaBavliOther: false };
  } else if (t.corpus === 'yerushalmi') {
    const tid = tractateIdForYerushalmiBook(t.book);
    if (tid) return { tractate: tid, talmud: 'yerushalmi', sectionId: t.sectionId, viaBavliOther: false };
  } else if (t.corpus === 'bavli-other') {
    const tid = tractateIdForBookTitle(t.book);
    if (tid) {
      const m = t.sectionId.match(/ (\d+[ab])$/);
      return { tractate: tid, talmud: 'bavli', sectionId: m ? m[1]! : t.sectionId, viaBavliOther: true };
    }
  } else if (t.corpus === 'yerushalmi-other') {
    // "Jerusalem Talmud Shabbat 1:2" (D-088)
    const tid = tractateIdForYerushalmiBook(t.book);
    if (tid) return { tractate: tid, talmud: 'yerushalmi', sectionId: t.sectionId.split(' ').at(-1)!, viaBavliOther: false };
  }
  return null;
}

/** Unified offline text & shape cache (0 network calls). */
class OfflineTextStore {
  private readonly liveShapes = new Map<TractateId, LiveShape>();
  private readonly talmudSegCache = new Map<string, string[] | null>();
  private readonly otherBavliSegCache = new Map<string, string[] | null>();
  private readonly companionRefToFile = new Map<string, string>();
  private readonly companionSegCache = new Map<string, string[] | null>();
  private readonly snippetCache = new Map<string, ExternalSnippet | null>();
  private readonly berakhotSectionCache = new Map<string, Section | null>();
  private auditOnlyTexts: Record<string, string[]> | null = null;
  private midrashTexts: Record<string, string[]> | null = null;

  constructor() {
    // 1. Load live tractate shapes (gives 100% section lengths for live 7 tractates).
    for (const id of TRACTATES) {
      if (isCuratedTractate(id)) continue;
      const shape = readJson<LiveShape>(join(RAW_DIR, 'live-tractates', id, 'shape.json'));
      if (shape) this.liveShapes.set(id, shape);
    }

    // 2. Index raw companion text files by Sefaria `ref` (tosefta, midrash, ye-cache, tk-cache/tosefta-chapters).
    const indexDir = (dir: string) => {
      if (!existsSync(dir)) return;
      for (const f of readdirSync(dir)) {
        if (!f.endsWith('.json') || f.endsWith('.error.json')) continue;
        const full = join(dir, f);
        const raw = readJson<RawV3Text>(full);
        if (raw?.ref && !this.companionRefToFile.has(raw.ref)) {
          this.companionRefToFile.set(raw.ref, full);
        }
      }
    };
    indexDir(join(RAW_DIR, 'texts', 'tosefta'));
    indexDir(join(RAW_DIR, 'texts', 'midrash'));
    indexDir(join(RAW_DIR, 'ye-cache', 'texts'));
    indexDir(join(RAW_DIR, 'ye-cache'));
    for (const id of TRACTATES) {
      indexDir(join(RAW_DIR, 'tk-cache', id, 'tosefta-chapters'));
    }
  }

  getBerakhotSection(talmud: Talmud, sectionId: string): Section | null {
    const key = `${talmud}|${sectionId}`;
    if (this.berakhotSectionCache.has(key)) return this.berakhotSectionCache.get(key)!;
    const sec = readJson<Section>(join(PUBLIC_DATA, sectionFile(talmud, sectionId)));
    this.berakhotSectionCache.set(key, sec);
    return sec;
  }

  getSectionLength(tractate: TractateId, talmud: Talmud, sectionId: string): number | null {
    if (isCuratedTractate(tractate)) {
      const sec = this.getBerakhotSection(talmud, sectionId);
      return sec ? sec.segments.length : null;
    }
    const shape = this.liveShapes.get(tractate);
    if (!shape) return null;
    const len = talmud === 'bavli' ? shape.bavliLengths[sectionId] : shape.yerushalmiLengths[sectionId];
    return typeof len === 'number' ? len : null;
  }

  /** Returns 0-based array of plain Hebrew segment texts for an in-catalog Talmud section, if cached locally. */
  getTalmudSegments(tractate: TractateId, talmud: Talmud, sectionId: string): string[] | null {
    const key = `${tractate}|${talmud}|${sectionId}`;
    if (this.talmudSegCache.has(key)) return this.talmudSegCache.get(key)!;

    let segs: string[] | null = null;
    if (isCuratedTractate(tractate)) {
      const sec = this.getBerakhotSection(talmud, sectionId);
      if (sec) segs = sec.segments.map((s) => plainText(cleanHebrewText(s.he)));
    } else {
      const slug = sectionId.replace(/:/g, '-');
      // Try tk-cache/<tractate>/talmud-texts/<talmud>-<slug>.json
      const tkFile = join(RAW_DIR, 'tk-cache', tractate, 'talmud-texts', `${talmud}-${slug}.json`);
      if (existsSync(tkFile)) {
        segs = extractV3HebrewSegments(readJson<RawV3Text>(tkFile));
      }
      // Fallback for Bavli: raw/mh-cache/<BavliBook>-<amud>.json
      if (!segs && talmud === 'bavli') {
        const book = TRACTATE_META[tractate].bavliBook.replace(/ /g, '_');
        const mhFile = join(RAW_DIR, 'mh-cache', `${book}-${sectionId}.json`);
        if (existsSync(mhFile)) {
          segs = extractV3HebrewSegments(readJson<RawV3Text>(mhFile));
        }
      }
      // Fallback for texts that only this audit needs, in Hebrew lines without vowels: other Bavli tractates (D-088) and the
      // amudim and halakhot of Shabbat (D-089) and Pesachim (D-092) that raw/tk-cache/ and raw/mh-cache/ lack. The build
      // never reads these files.
      if (!segs) {
        this.auditOnlyTexts ??= Object.assign(
          {},
          ...AUDIT_ONLY_TEXTS.map((f) => readJson<{ pages: Record<string, string[]> }>(join(RAW_DIR, 'jt-cache', f))?.pages ?? {}),
        ) as Record<string, string[]>;
        const book = talmud === 'bavli' ? TRACTATE_META[tractate].bavliBook : TRACTATE_META[tractate].yerushalmiBook;
        segs = this.auditOnlyTexts[`${book} ${sectionId}`]?.map((s) => plainText(cleanHebrewText(s))) ?? null;
      }
    }
    this.talmudSegCache.set(key, segs);
    return segs;
  }

  /** Returns 0-based array of plain Hebrew segment texts for a non-catalog Bavli amud from raw/mh-cache/. */
  getOtherBavliSegments(book: string, amud: string): string[] | null {
    const key = `${book}|${amud}`;
    if (this.otherBavliSegCache.has(key)) return this.otherBavliSegCache.get(key)!;
    const mhFile = join(RAW_DIR, 'mh-cache', `${book.replace(/ /g, '_')}-${amud}.json`);
    const segs = existsSync(mhFile) ? extractV3HebrewSegments(readJson<RawV3Text>(mhFile)) : null;
    this.otherBavliSegCache.set(key, segs);
    return segs;
  }

  /** Returns 0-based array of plain Hebrew segment texts for a companion section ref (e.g. "Tosefta Pesachim (Lieberman) 1"). */
  getCompanionSectionSegments(sectionRef: string): string[] | null {
    if (this.companionSegCache.has(sectionRef)) return this.companionSegCache.get(sectionRef)!;
    const full = this.companionRefToFile.get(sectionRef);
    const segs = full ? extractV3HebrewSegments(readJson<RawV3Text>(full)) : this.sectionOfWholeChapter(sectionRef) ?? this.auditOnlyMidrash(sectionRef);
    this.companionSegCache.set(sectionRef, segs);
    return segs;
  }

  /** A section inside a longer text that is cached whole: "Kohelet Rabbah 4:9" in the file of "Kohelet Rabbah 4". */
  private sectionOfWholeChapter(sectionRef: string): string[] | null {
    const path: number[] = [];
    let ref = sectionRef;
    for (let m = ref.match(/^(.+)[ :](\d+)$/); m && !this.companionRefToFile.has(ref); m = ref.match(/^(.+)[ :](\d+)$/)) {
      path.unshift(Number(m[2]));
      ref = m[1]!;
    }
    const full = this.companionRefToFile.get(ref);
    if (!full) return null;
    let node: unknown = readJson<RawV3Text>(full)?.versions?.find((v) => v.language === 'he')?.text;
    for (const n of path) node = Array.isArray(node) ? node[n - 1] : undefined;
    return Array.isArray(node) && node.every((x) => typeof x === 'string') ? node.map((x) => plainText(cleanHebrewText(x as string))) : null;
  }

  /** Midrash sections that only this audit needs, for the reviewed pairs of Yefeh Einayim (D-110). */
  private auditOnlyMidrash(sectionRef: string): string[] | null {
    this.midrashTexts ??= readJson<{ pages: Record<string, string[]> }>(join(RAW_DIR, 'jt-cache', AUDIT_ONLY_MIDRASH))?.pages ?? {};
    return this.midrashTexts[sectionRef] ?? null;
  }

  getStaticSnippet(snippetId: string): ExternalSnippet | null {
    if (this.snippetCache.has(snippetId)) return this.snippetCache.get(snippetId)!;
    const full = join(PUBLIC_DATA, snippetFile(snippetId));
    const snip = readJson<ExternalSnippet>(full);
    this.snippetCache.set(snippetId, snip);
    return snip;
  }

  /**
   * Resolve target text + optional ±1 / ±2 neighbors for a ParallelEntry without touching the network.
   * Returns null if target text is not cached locally.
   */
  resolveTargetText(entry: ParallelEntry): {
    text: string;
    neighbors: Array<{ delta: number; segIndex: number; text: string; ref: string }>;
  } | null {
    const t = entry.targetRef;

    // 1. In-catalog Talmud target
    const cat = resolveCatalogTarget(entry);
    if (cat && t.startSegment != null) {
      const segs = this.getTalmudSegments(cat.tractate, cat.talmud, cat.sectionId);
      if (segs && segs.length > 0) {
        const s = t.startSegment;
        const e = t.endSegment ?? s;
        if (s >= 1 && s <= segs.length) {
          const text = segs.slice(s - 1, Math.min(e, segs.length)).join(' ').trim();
          const neighbors: Array<{ delta: number; segIndex: number; text: string; ref: string }> = [];
          if (s === e) {
            for (const d of [-2, -1, 1, 2]) {
              const ni = s + d;
              if (ni >= 1 && ni <= segs.length && segs[ni - 1]?.trim()) {
                neighbors.push({
                  delta: d,
                  segIndex: ni,
                  text: segs[ni - 1]!,
                  ref: `${t.book} ${cat.sectionId}:${ni}`,
                });
              }
            }
          }
          if (text) return { text, neighbors };
        }
      }
    }

    // 2. Non-catalog Bavli via raw/mh-cache
    if (t.corpus === 'bavli-other' && t.startSegment != null) {
      const m = t.sectionId.match(/ (\d+[ab])$/);
      const amud = m ? m[1]! : null;
      if (amud) {
        const segs = this.getOtherBavliSegments(t.book, amud);
        if (segs && segs.length > 0) {
          const s = t.startSegment;
          const e = t.endSegment ?? s;
          if (s >= 1 && s <= segs.length) {
            const text = segs.slice(s - 1, Math.min(e, segs.length)).join(' ').trim();
            const neighbors: Array<{ delta: number; segIndex: number; text: string; ref: string }> = [];
            if (s === e) {
              for (const d of [-2, -1, 1, 2]) {
                const ni = s + d;
                if (ni >= 1 && ni <= segs.length && segs[ni - 1]?.trim()) {
                  neighbors.push({
                    delta: d,
                    segIndex: ni,
                    text: segs[ni - 1]!,
                    ref: `${t.book} ${amud}:${ni}`,
                  });
                }
              }
            }
            if (text) return { text, neighbors };
          }
        }
      }
    }

    // 3. Companion section cached in raw/texts, raw/ye-cache, or raw/tk-cache/tosefta-chapters
    if ((t.corpus === 'tosefta' || t.corpus === 'midrash') && t.startSegment != null) {
      const segs = this.getCompanionSectionSegments(t.sectionId);
      if (segs && segs.length > 0) {
        const s = t.startSegment;
        const e = t.endSegment ?? s;
        if (s >= 1 && s <= segs.length) {
          const text = segs.slice(s - 1, Math.min(e, segs.length)).join(' ').trim();
          const neighbors: Array<{ delta: number; segIndex: number; text: string; ref: string }> = [];
          if (s === e) {
            for (const d of [-2, -1, 1, 2]) {
              const ni = s + d;
              if (ni >= 1 && ni <= segs.length && segs[ni - 1]?.trim()) {
                neighbors.push({
                  delta: d,
                  segIndex: ni,
                  text: segs[ni - 1]!,
                  ref: `${t.sectionId}:${ni}`,
                });
              }
            }
          }
          if (text) return { text, neighbors };
        }
      }
    } else if ((t.corpus === 'tosefta' || t.corpus === 'midrash') && t.startSegment == null) {
      const segs = this.getCompanionSectionSegments(t.sectionId);
      if (segs && segs.length > 0) {
        const text = segs.slice(0, 5).join(' ').trim();
        if (text) return { text, neighbors: [] };
      }
    }

    // 4. Static snippet fallback (public/data/snippets/<id>.json — Berakhot curated snippets!)
    if (entry.snippetId) {
      const snip = this.getStaticSnippet(entry.snippetId);
      if (snip && snip.segments.length > 0) {
        const text = snip.segments.map((s) => plainText(cleanHebrewText(s.he))).join(' ').trim();
        const neighbors: Array<{ delta: number; segIndex: number; text: string; ref: string }> = [];
        if (snip.segments.length === 1) {
          if (snip.prevContext && !isBlank(snip.prevContext.he)) {
            neighbors.push({
              delta: -1,
              segIndex: snip.prevContext.index,
              text: plainText(cleanHebrewText(snip.prevContext.he)),
              ref: snip.prevContext.ref,
            });
          }
          if (snip.nextContext && !isBlank(snip.nextContext.he)) {
            neighbors.push({
              delta: 1,
              segIndex: snip.nextContext.index,
              text: plainText(cleanHebrewText(snip.nextContext.he)),
              ref: snip.nextContext.ref,
            });
          }
        }
        if (text) return { text, neighbors };
      }
    }

    return null;
  }
}

/** Parse a parallel filename into { tractate, talmud, sectionId }. */
function parseParallelFilename(file: string): { tractate: TractateId; talmud: Talmud; sectionId: string } | null {
  const liveM = file.match(/^live-([a-z-]+)-(bavli|yerushalmi)-(.+)\.json$/);
  if (liveM) {
    const tid = liveM[1]!;
    if (!isTractateId(tid)) return null;
    const talmud = liveM[2] as Talmud;
    const sectionId = talmud === 'yerushalmi' ? liveM[3]!.replace(/-/g, ':') : liveM[3]!;
    return { tractate: tid, talmud, sectionId };
  }
  const curM = file.match(/^(bavli|yerushalmi)-(.+)\.json$/);
  if (curM) {
    const talmud = curM[1] as Talmud;
    const sectionId = talmud === 'yerushalmi' ? curM[2]!.replace(/-/g, ':') : curM[2]!;
    return { tractate: 'berakhot', talmud, sectionId };
  }
  return null;
}

/** Parse Tosefta chapter + halakhah (if present) for exact & ±1 collision checks. */
function parseToseftaDetail(ref: string): { tractate: string; lieberman: boolean; chapter: number; halakha: number | null } | null {
  const base = parseToseftaRef(ref);
  if (!base) return null;
  const hm = ref.match(/^Tosefta .+? (?:\(Lieberman\) )?\d+:(\d+)/);
  return { ...base, halakha: hm ? Number(hm[1]) : null };
}

/** Validate a live snippetId / ref against SefariaLiveClient's parsing expectations. */
function validateLiveSnippetRef(snippetId: string): string | null {
  const trimmed = snippetId.trim();
  if (!trimmed) return 'empty snippetId';
  if (trimmed !== snippetId) return 'leading/trailing whitespace';
  if (/[<>]/.test(trimmed)) return 'contains HTML angle brackets';
  const rm = trimmed.match(/^(.*?)(?:-([\d:]+[ab]?))?$/);
  if (!rm || !rm[1]) return 'fails SefariaLiveClient base range regex';
  const startStr = rm[1];
  const endStr = rm[2] ?? null;
  // Must end with a numeric or amud reference component (e.g., "10a", "10a:1", "41:25", "1:2:3")
  if (!/\s\d+(?:[ab])?(?::\d+)*$/.test(startStr)) {
    return `unusual start ref format: "${startStr}"`;
  }
  const segMatch = startStr.match(/^(.*\d[ab]?):(\d+)$/);
  if (segMatch && endStr && /^\d+$/.test(endStr)) {
    const s = Number(segMatch[2]);
    const e = Number(endStr);
    if (e < s) return `reversed segment range (${s}-${e})`;
  }
  if (endStr && endStr.includes(':')) {
    // Cross-section range (e.g., 41:25-42:1) — legal in Sefaria (D-014 caps at first section), note only if malformed
    if (!/^\d+(?:[ab]|:\d+)+$/.test(endStr)) return `malformed cross-section end range: "${endStr}"`;
  }
  return null;
}

const BOILERPLATE_PATTERNS: readonly RegExp[] = [
  /^(מתני׳?|משנה|גמ׳?|פיסקא|תנו רבנן|ת״ר|תניא|תני|תנן|איתמר|אמר מר|גופא|תא שמע|ת״ש|מאי טעמא|מאי|כיצד|מנא הני מילי|מנה״מ|אלא|והתניא|והתנן|בעי|איבעיא להו)[\s.:?!׳״"]*$/,
];

function isFormulaicBoilerplate(he: string): boolean {
  const stripped = he.replace(/[\u0591-\u05C7]/g, '').replace(/[.,:;?!()\[\]—–-]/g, '').trim();
  return BOILERPLATE_PATTERNS.some((re) => re.test(stripped));
}

/** Runs the whole audit and returns the violations of the Yefeh Einayim gate (D-061, D-078). */
export function runCatalogAudit(opts: { report: boolean }): {
  lowOverlap: string[];
  misaligned: string[];
  violations: string[];
} {
  const t0 = Date.now();
  const store = new OfflineTextStore();

  // --- Load all parallel files across all 8 tractates ---
  const files = readdirSync(PARALLELS_DIR)
    .filter((f) => f.endsWith('.json'))
    .sort();

  const allEntries: LoadedEntry[] = [];
  const entriesByFile = new Map<string, ParallelEntry[]>();
  const entryByFileAndId = new Map<string, Map<string, ParallelEntry>>();

  for (const f of files) {
    const parsed = parseParallelFilename(f);
    if (!parsed) continue;
    const list = readJson<ParallelEntry[]>(join(PARALLELS_DIR, f)) ?? [];
    entriesByFile.set(f, list);
    const idMap = new Map<string, ParallelEntry>();
    for (const entry of list) {
      idMap.set(entry.id, entry);
      allEntries.push({
        file: f,
        tractate: parsed.tractate,
        talmud: parsed.talmud,
        sectionId: parsed.sectionId,
        provenance: normProvenance(entry.provenance),
        entry,
      });
    }
    entryByFileAndId.set(f, idMap);
  }

  // Per-tractate stats accumulator
  const tractateSummary: Record<
    TractateId,
    {
      total: number;
      byCategory: Record<ParallelCategory, number>;
      byProvenance: Record<AuditProvenance, number>;
      bothCachedCount: number;
      sourceCachedCount: number;
      structuralIssues: number;
      symmetryIssues: number;
      toseftaExactCollisions: number;
      toseftaAdjacentCollisions: number;
      adjacentSameTargetFrag: number;
      categoryOverlaps: number;
      ultraShortHazards: number;
      lowOverlapCount: number;
      lowOverlapBoilerplate: number;
      lowOverlapSubstantive: number;
      strongMisalign1Count: number;
      strongMisalign1Source: number;
      strongMisalign1Target: number;
      strongMisalign2Count: number;
    }
  > = Object.fromEntries(
    TRACTATES.map((id) => [
      id,
      {
        total: 0,
        byCategory: { 'shared-mishnah': 0, 'direct-talmud': 0, tosefta: 0, midrash: 0 },
        byProvenance: { baseline: 0, 'mesorat-hashas': 0, 'tosefta-kifshutah': 0, 'yefeh-einayim': 0, 'mareh-hapanim': 0, guggenheimer: 0, 'text-comparison': 0 },
        bothCachedCount: 0,
        sourceCachedCount: 0,
        structuralIssues: 0,
        symmetryIssues: 0,
        toseftaExactCollisions: 0,
        toseftaAdjacentCollisions: 0,
        adjacentSameTargetFrag: 0,
        categoryOverlaps: 0,
        ultraShortHazards: 0,
        lowOverlapCount: 0,
        lowOverlapBoilerplate: 0,
        lowOverlapSubstantive: 0,
        strongMisalign1Count: 0,
        strongMisalign1Source: 0,
        strongMisalign1Target: 0,
        strongMisalign2Count: 0,
      },
    ]),
  ) as never;

  // =========================================================================
  // CHECK 1: Structural, Graph & Symmetry Integrity (100% Coverage)
  // =========================================================================
  const duplicateIds: Array<{ file: string; tractate: TractateId; id: string }> = [];
  const duplicateTuples: Array<{ file: string; tractate: TractateId; sourceRef: string; targetRef: string; category: string }> = [];
  const schemaErrors: Array<{ file: string; tractate: TractateId; id: string; reason: string }> = [];
  const spanBoundsIssues: Array<{
    file: string;
    tractate: TractateId;
    provenance: AuditProvenance;
    category: ParallelCategory;
    id: string;
    sourceRef: string;
    sectionLen: number | null;
    reason: string;
  }> = [];
  const symmetryMissingReverseId: Array<{
    file: string;
    tractate: TractateId;
    provenance: AuditProvenance;
    category: ParallelCategory;
    id: string;
    sourceRef: string;
    targetRef: string;
    viaBavliOther: boolean;
  }> = [];
  const symmetryBrokenReverseTarget: Array<{
    file: string;
    tractate: TractateId;
    provenance: AuditProvenance;
    category: ParallelCategory;
    id: string;
    reverseId: string;
    targetFile: string;
    reason: string;
  }> = [];
  let intentionalMultiSectionCapCount = 0;

  const missingStaticSnippets: Array<{ file: string; id: string; snippetId: string; reason: string }> = [];
  const malformedLiveRefs: Array<{
    file: string;
    tractate: TractateId;
    provenance: AuditProvenance;
    category: ParallelCategory;
    id: string;
    snippetId: string;
    reason: string;
  }> = [];
  const crossSectionRangeLiveRefs: Array<{
    file: string;
    tractate: TractateId;
    category: ParallelCategory;
    snippetId: string;
  }> = [];

  for (const [file, list] of entriesByFile) {
    const parsed = parseParallelFilename(file)!;
    const seenIds = new Set<string>();
    const seenTuples = new Set<string>();

    for (const entry of list) {
      const prov = normProvenance(entry.provenance);
      const ts = tractateSummary[parsed.tractate];
      ts.total++;
      ts.byCategory[entry.category]++;
      ts.byProvenance[prov]++;

      // Schema & ID uniqueness
      if (seenIds.has(entry.id)) {
        duplicateIds.push({ file, tractate: parsed.tractate, id: entry.id });
        ts.structuralIssues++;
      }
      seenIds.add(entry.id);

      const tupleKey = `${entry.sourceRef.canonicalRef}|${entry.snippetId ?? entry.targetRef.canonicalRef}|${entry.category}`;
      if (seenTuples.has(tupleKey)) {
        duplicateTuples.push({
          file,
          tractate: parsed.tractate,
          sourceRef: entry.sourceRef.canonicalRef,
          targetRef: entry.snippetId ?? entry.targetRef.canonicalRef,
          category: entry.category,
        });
        ts.structuralIssues++;
      }
      seenTuples.add(tupleKey);

      if (!entry.id || !entry.sourceRef?.canonicalRef || !entry.targetRef?.canonicalRef || !entry.sefariaUrl) {
        schemaErrors.push({ file, tractate: parsed.tractate, id: entry.id ?? '(missing)', reason: 'missing required field' });
        ts.structuralIssues++;
      }

      // Source span bounds
      const secLen = store.getSectionLength(parsed.tractate, parsed.talmud, parsed.sectionId);
      const s = entry.sourceRef.startSegment;
      const e = entry.sourceRef.endSegment ?? s;
      if (s != null) {
        if (s < 1 || (e != null && e < s) || (secLen != null && (s > secLen || (e != null && e > secLen)))) {
          spanBoundsIssues.push({
            file,
            tractate: parsed.tractate,
            provenance: prov,
            category: entry.category,
            id: entry.id,
            sourceRef: entry.sourceRef.canonicalRef,
            sectionLen: secLen,
            reason: `span ${s}-${e} out of bounds for section length ${secLen}`,
          });
          ts.structuralIssues++;
        } else {
          const segs = store.getTalmudSegments(parsed.tractate, parsed.talmud, parsed.sectionId);
          if (segs) {
            const sliceText = segs.slice(s - 1, Math.min(e ?? s, segs.length)).join(' ').trim();
            if (!sliceText) {
              spanBoundsIssues.push({
                file,
                tractate: parsed.tractate,
                provenance: prov,
                category: entry.category,
                id: entry.id,
                sourceRef: entry.sourceRef.canonicalRef,
                sectionLen: secLen,
                reason: `empty Hebrew text at span ${s}-${e}`,
              });
              ts.structuralIssues++;
            }
          }
        }
      }

      // Bidirectional reverseId symmetry for in-catalog targets
      if (entry.category === 'direct-talmud' || entry.category === 'shared-mishnah') {
        const catTarget = resolveCatalogTarget(entry);
        if (catTarget) {
          if (!entry.reverseId) {
            symmetryMissingReverseId.push({
              file,
              tractate: parsed.tractate,
              provenance: prov,
              category: entry.category,
              id: entry.id,
              sourceRef: entry.sourceRef.canonicalRef,
              targetRef: entry.targetRef.canonicalRef,
              viaBavliOther: catTarget.viaBavliOther,
            });
            ts.symmetryIssues++;
          } else {
            const tgtRel = isCuratedTractate(catTarget.tractate)
              ? parallelsFile(catTarget.talmud, catTarget.sectionId)
              : liveParallelsFile(catTarget.tractate, catTarget.talmud, catTarget.sectionId);
            const tgtBasename = tgtRel.replace(/^parallels\//, '');
            const tgtMap = entryByFileAndId.get(tgtBasename);
            const revEntry = tgtMap?.get(entry.reverseId);
            if (!revEntry) {
              symmetryBrokenReverseTarget.push({
                file,
                tractate: parsed.tractate,
                provenance: prov,
                category: entry.category,
                id: entry.id,
                reverseId: entry.reverseId,
                targetFile: tgtBasename,
                reason: tgtMap ? 'reverseId not found in target file' : 'target parallel file missing',
              });
              ts.symmetryIssues++;
            } else if (revEntry.reverseId !== entry.id) {
              // Check if intentional multi-section cap (revEntry points back to first section of same source pair)
              // A 'bavli-other' target spells its section "Eruvin 47a"; resolveCatalogTarget() gives the amud alone.
              const backSection = resolveCatalogTarget(revEntry)?.sectionId ?? revEntry.targetRef.sectionId;
              const revBack = revEntry.reverseId ? entryByFileAndId.get(
                (isCuratedTractate(parsed.tractate)
                  ? parallelsFile(parsed.talmud, backSection)
                  : liveParallelsFile(parsed.tractate, parsed.talmud, backSection)
                ).replace(/^parallels\//, ''),
              )?.get(revEntry.reverseId) : null;
              if (revBack && revBack.targetRef.canonicalRef === entry.targetRef.canonicalRef) {
                intentionalMultiSectionCapCount++;
              } else {
                symmetryBrokenReverseTarget.push({
                  file,
                  tractate: parsed.tractate,
                  provenance: prov,
                  category: entry.category,
                  id: entry.id,
                  reverseId: entry.reverseId,
                  targetFile: tgtBasename,
                  reason: `reverse entry points to ${revEntry.reverseId} instead of ${entry.id}`,
                });
                ts.symmetryIssues++;
              }
            }
          }
        }
      }

      // Static & live companion target resolution
      if (entry.snippetId !== null) {
        if (isCuratedTractate(parsed.tractate)) {
          const snip = store.getStaticSnippet(entry.snippetId);
          if (!snip) {
            missingStaticSnippets.push({ file, id: entry.id, snippetId: entry.snippetId, reason: 'snippet JSON missing' });
            ts.structuralIssues++;
          } else if (!snip.segments || snip.segments.length === 0 || snip.segments.every((seg) => isBlank(seg.he))) {
            missingStaticSnippets.push({ file, id: entry.id, snippetId: entry.snippetId, reason: 'snippet has 0 non-blank target segments' });
            ts.structuralIssues++;
          }
        } else {
          const err = validateLiveSnippetRef(entry.snippetId);
          if (err) {
            malformedLiveRefs.push({
              file,
              tractate: parsed.tractate,
              provenance: prov,
              category: entry.category,
              id: entry.id,
              snippetId: entry.snippetId,
              reason: err,
            });
            ts.structuralIssues++;
          } else if (/-\d+:\d+/.test(entry.snippetId)) {
            crossSectionRangeLiveRefs.push({
              file,
              tractate: parsed.tractate,
              category: entry.category,
              snippetId: entry.snippetId,
            });
          }
        }
      }
    }
  }

  // =========================================================================
  // CHECK 2: Edition & Near-Duplicate Collisions
  // =========================================================================
  const toseftaExactCollisions: Array<{
    file: string;
    tractate: TractateId;
    sourceRef: string;
    toseftaBook: string;
    chapter: number;
    standardRefs: string[];
    liebermanRefs: string[];
    provenances: string[];
  }> = [];
  const toseftaAdjacentCollisions: Array<{
    file: string;
    tractate: TractateId;
    segA: number;
    refA: string;
    provA: AuditProvenance;
    segB: number;
    refB: string;
    provB: AuditProvenance;
  }> = [];
  const adjacentSameTargetFrag: Array<{
    file: string;
    tractate: TractateId;
    category: ParallelCategory;
    provenances: string[];
    segA: number;
    segB: number;
    targetRef: string;
  }> = [];
  const categoryOverlaps: Array<{
    file: string;
    tractate: TractateId;
    sourceRef: string;
    targetRef: string;
    categories: ParallelCategory[];
  }> = [];

  for (const [file, list] of entriesByFile) {
    const parsed = parseParallelFilename(file)!;
    const ts = tractateSummary[parsed.tractate];

    // 2a. Tosefta exact same-span standard vs Lieberman collisions
    const tosGroups = new Map<
      string,
      Array<{ entry: ParallelEntry; detail: NonNullable<ReturnType<typeof parseToseftaDetail>>; prov: AuditProvenance }>
    >();
    const tosEntries: Array<{
      entry: ParallelEntry;
      detail: NonNullable<ReturnType<typeof parseToseftaDetail>>;
      prov: AuditProvenance;
      seg: number;
    }> = [];

    for (const entry of list) {
      if (entry.category !== 'tosefta') continue;
      const detail = parseToseftaDetail(entry.targetRef.canonicalRef);
      if (!detail) continue;
      const prov = normProvenance(entry.provenance);
      const s = entry.sourceRef.startSegment ?? 0;
      const e = entry.sourceRef.endSegment ?? s;
      const key = `${s}-${e}|${detail.tractate}|${detail.chapter}`;
      const arr = tosGroups.get(key) ?? [];
      arr.push({ entry, detail, prov });
      tosGroups.set(key, arr);
      if (entry.sourceRef.startSegment != null) {
        tosEntries.push({ entry, detail, prov, seg: entry.sourceRef.startSegment });
      }
    }

    for (const members of tosGroups.values()) {
      const std = members.filter((m) => !m.detail.lieberman);
      const lieb = members.filter((m) => m.detail.lieberman);
      if (std.length > 0 && lieb.length > 0) {
        toseftaExactCollisions.push({
          file,
          tractate: parsed.tractate,
          sourceRef: members[0]!.entry.sourceRef.canonicalRef,
          toseftaBook: members[0]!.detail.tractate,
          chapter: members[0]!.detail.chapter,
          standardRefs: std.map((m) => m.entry.targetRef.canonicalRef),
          liebermanRefs: lieb.map((m) => m.entry.targetRef.canonicalRef),
          provenances: [...new Set(members.map((m) => m.prov))],
        });
        ts.toseftaExactCollisions++;
      }
    }

    // 2b. Tosefta adjacent ±1 segment standard vs Lieberman pointing to same (tractate, chapter, halakha)
    const seenAdjTos = new Set<string>();
    for (let i = 0; i < tosEntries.length; i++) {
      for (let j = i + 1; j < tosEntries.length; j++) {
        const a = tosEntries[i]!;
        const b = tosEntries[j]!;
        if (Math.abs(a.seg - b.seg) !== 1) continue;
        if (a.detail.lieberman === b.detail.lieberman) continue;
        if (a.detail.tractate !== b.detail.tractate || a.detail.chapter !== b.detail.chapter) continue;
        if (a.detail.halakha == null || b.detail.halakha == null || a.detail.halakha !== b.detail.halakha) continue;
        const k = `${Math.min(a.seg, b.seg)}|${a.detail.tractate}|${a.detail.chapter}|${a.detail.halakha}`;
        if (seenAdjTos.has(k)) continue;
        seenAdjTos.add(k);
        toseftaAdjacentCollisions.push({
          file,
          tractate: parsed.tractate,
          segA: a.seg,
          refA: a.entry.targetRef.canonicalRef,
          provA: a.prov,
          segB: b.seg,
          refB: b.entry.targetRef.canonicalRef,
          provB: b.prov,
        });
        ts.toseftaAdjacentCollisions++;
      }
    }

    // 2c. Same-target fragmentation on adjacent segments (N and N+1) in same category
    const byCatTarget = new Map<string, Array<{ seg: number; prov: AuditProvenance; cat: ParallelCategory; targetRef: string }>>();
    for (const entry of list) {
      if (entry.sourceRef.startSegment == null) continue;
      // Only check single-segment or start-of-span anchors
      const key = `${entry.category}|${entry.targetRef.canonicalRef}`;
      const arr = byCatTarget.get(key) ?? [];
      arr.push({
        seg: entry.sourceRef.startSegment,
        prov: normProvenance(entry.provenance),
        cat: entry.category,
        targetRef: entry.targetRef.canonicalRef,
      });
      byCatTarget.set(key, arr);
    }
    for (const items of byCatTarget.values()) {
      if (items.length < 2) continue;
      items.sort((a, b) => a.seg - b.seg);
      for (let i = 0; i < items.length - 1; i++) {
        const cur = items[i]!;
        const nxt = items[i + 1]!;
        if (nxt.seg === cur.seg + 1) {
          adjacentSameTargetFrag.push({
            file,
            tractate: parsed.tractate,
            category: cur.cat,
            provenances: [...new Set([cur.prov, nxt.prov])],
            segA: cur.seg,
            segB: nxt.seg,
            targetRef: cur.targetRef,
          });
          ts.adjacentSameTargetFrag++;
        }
      }
    }

    // 2d. Category overlap (same sourceSpan + targetRef across two categories, e.g., shared-mishnah & direct-talmud)
    const bySpanTarget = new Map<string, { sourceRef: string; targetRef: string; cats: Set<ParallelCategory> }>();
    for (const entry of list) {
      const key = `${entry.sourceRef.canonicalRef}|${entry.targetRef.canonicalRef}`;
      const rec = bySpanTarget.get(key) ?? {
        sourceRef: entry.sourceRef.canonicalRef,
        targetRef: entry.targetRef.canonicalRef,
        cats: new Set<ParallelCategory>(),
      };
      rec.cats.add(entry.category);
      bySpanTarget.set(key, rec);
    }
    for (const rec of bySpanTarget.values()) {
      if (rec.cats.size > 1) {
        categoryOverlaps.push({
          file,
          tractate: parsed.tractate,
          sourceRef: rec.sourceRef,
          targetRef: rec.targetRef,
          categories: [...rec.cats],
        });
        ts.categoryOverlaps++;
      }
    }
  }

  // =========================================================================
  // CHECK 3 & 4: Short-Segment / Low-Overlap & ±1/±2 Segment Misalignment Scan
  // =========================================================================
  interface UltraShortItem {
    tractate: TractateId;
    category: ParallelCategory;
    provenance: AuditProvenance;
    sourceRef: string;
    targetRef: string;
    sourceCW: number;
    targetCW: number;
    boilerplate: boolean;
    compositeScore: number;
    sharedContentTokens: number;
    sourceHe: string;
    targetHe: string;
  }

  interface LowOverlapItem {
    tractate: TractateId;
    category: ParallelCategory;
    provenance: AuditProvenance;
    sourceRef: string;
    targetRef: string;
    sourceCW: number;
    targetCW: number;
    isShortOrBoilerplate: boolean;
    compositeScore: number;
    sharedContentTokens: number;
    phraseWords: number;
    sourceHe: string;
    targetHe: string;
  }

  interface MisalignItem {
    tractate: TractateId;
    category: ParallelCategory;
    provenance: AuditProvenance;
    side: 'source' | 'target';
    delta: number;
    wideSpan: boolean;
    sourceRef: string;
    targetRef: string;
    suggestedRef: string;
    exactScore: number;
    bestScore: number;
    jump: number;
    bestPhraseWords: number;
    bestSharedTokens: number;
    wouldCollideWithExisting: boolean;
    exactSourceHe: string;
    exactTargetHe: string;
    suggestedHe: string;
  }

  const ultraShortItems: UltraShortItem[] = [];
  const lowOverlapItems: LowOverlapItem[] = [];
  const strongMisalign1Narrow: MisalignItem[] = [];
  const strongMisalign1Wide: MisalignItem[] = [];
  const strongMisalign2Narrow: MisalignItem[] = [];
  const gateLow: FlaggedEntry[] = [];
  const gateMisaligned: FlaggedEntry[] = [];
  /** Reviewed pairs that stay outside every check, because one side has no text here (D-110: none may). */
  const gateUnmeasured = new Map<string, ParallelEntry>();
  const reviewed = new Set([...reviewedPairKeys(readReviewedPairs(RAW_DIR)), ...liveReviewedPairKeys(RAW_DIR), ...jtCrossPairKeys(RAW_DIR), ...liveMhpPairKeys(RAW_DIR), ...liveTkPairKeys(RAW_DIR), ...reviewedPairKeys({ added: [], reanchored: [...readTkReviewed(RAW_DIR).reanchored, ...readMhpReviewed(RAW_DIR).reanchored] })]);

  const coverageByCategory: Record<ParallelCategory, { total: number; bothCached: number }> = {
    'shared-mishnah': { total: 0, bothCached: 0 },
    'direct-talmud': { total: 0, bothCached: 0 },
    tosefta: { total: 0, bothCached: 0 },
    midrash: { total: 0, bothCached: 0 },
  };
  const coverageByProvenance: Record<AuditProvenance, { total: number; bothCached: number }> = {
    baseline: { total: 0, bothCached: 0 },
    'mesorat-hashas': { total: 0, bothCached: 0 },
    'tosefta-kifshutah': { total: 0, bothCached: 0 },
    'yefeh-einayim': { total: 0, bothCached: 0 },
    'mareh-hapanim': { total: 0, bothCached: 0 },
    guggenheimer: { total: 0, bothCached: 0 },
    'text-comparison': { total: 0, bothCached: 0 },
  };

  // Pre-build lookup of existing (file, seg, targetRef) to check whether snapping collides with an existing parallel.
  const existingSegTargets = new Set<string>();
  for (const item of allEntries) {
    if (item.entry.sourceRef.startSegment != null) {
      existingSegTargets.add(`${item.file}|${item.entry.sourceRef.startSegment}|${item.entry.targetRef.canonicalRef}`);
    }
  }

  // Yerushalmi segment -> every Bavli range that a built pair links it to (D-089).
  const bavliByYerushalmi = new Map<string, RefRange[]>();
  for (const { entry: { sourceRef: b, targetRef: y } } of allEntries) {
    if (b.corpus !== 'bavli' || (y.corpus !== 'yerushalmi' && y.corpus !== 'yerushalmi-other')) continue;
    bavliByYerushalmi.set(y.canonicalRef, [...(bavliByYerushalmi.get(y.canonicalRef) ?? []), b]);
  }
  const linksToSameBavli = (entry: ParallelEntry, neighbour: string): boolean => {
    const b = entry.sourceRef.corpus === 'bavli' ? entry.sourceRef : entry.targetRef;
    return (bavliByYerushalmi.get(neighbour) ?? []).some(
      (x) => x.book === b.book && x.sectionId === b.sectionId && x.startSegment! <= b.startSegment! && x.endSegment! >= b.endSegment!,
    );
  };

  for (const item of allEntries) {
    const { file, tractate, talmud, sectionId, provenance, entry } = item;
    const ts = tractateSummary[tractate];
    coverageByCategory[entry.category].total++;
    coverageByProvenance[provenance].total++;

    const gated = isGated(entry, reviewed);
    if (gated) gateUnmeasured.set(entry.id, entry);
    const srcSegs = store.getTalmudSegments(tractate, talmud, sectionId);
    if (!srcSegs || entry.sourceRef.startSegment == null) continue;
    const s = entry.sourceRef.startSegment;
    const e = entry.sourceRef.endSegment ?? s;
    if (s < 1 || s > srcSegs.length) continue;

    const srcText = srcSegs.slice(s - 1, Math.min(e, srcSegs.length)).join(' ').trim();
    if (!srcText) continue;
    ts.sourceCachedCount++;

    const targetResolved = store.resolveTargetText(entry);
    if (!targetResolved) continue;
    const tgtText = targetResolved.text;
    if (!tgtText) continue;

    ts.bothCachedCount++;
    gateUnmeasured.delete(entry.id);
    coverageByCategory[entry.category].bothCached++;
    coverageByProvenance[provenance].bothCached++;

    const srcCW = cachedContentWords(srcText).size;
    const tgtCW = cachedContentWords(tgtText).size;
    const score = scorePair(srcText, tgtText);
    const boilerplate = isFormulaicBoilerplate(srcText) || isFormulaicBoilerplate(tgtText);

    // 3a. Ultra-short source or target segments (<= 2 content words)
    if (srcCW <= 2 || tgtCW <= 2) {
      ts.ultraShortHazards++;
      ultraShortItems.push({
        tractate,
        category: entry.category,
        provenance,
        sourceRef: entry.sourceRef.canonicalRef,
        targetRef: entry.targetRef.canonicalRef,
        sourceCW: srcCW,
        targetCW: tgtCW,
        boilerplate,
        compositeScore: score.compositeScore,
        sharedContentTokens: score.sharedContentTokens,
        sourceHe: shortSnippet(srcText, 12),
        targetHe: shortSnippet(tgtText, 12),
      });
    }

    // 3b. Zero / near-zero lexical overlap (compositeScore < 15 && sharedContentTokens <= 1)
    if (score.compositeScore < 15 && score.sharedContentTokens <= 1) {
      const isShortOrBp = srcCW <= 2 || tgtCW <= 2 || boilerplate;
      ts.lowOverlapCount++;
      if (isShortOrBp) ts.lowOverlapBoilerplate++;
      else ts.lowOverlapSubstantive++;
      if (gated) gateLow.push({ entry, sourceText: srcText, targetText: tgtText });
      lowOverlapItems.push({
        tractate,
        category: entry.category,
        provenance,
        sourceRef: entry.sourceRef.canonicalRef,
        targetRef: entry.targetRef.canonicalRef,
        sourceCW: srcCW,
        targetCW: tgtCW,
        isShortOrBoilerplate: isShortOrBp,
        compositeScore: score.compositeScore,
        sharedContentTokens: score.sharedContentTokens,
        phraseWords: score.phraseWords,
        sourceHe: shortSnippet(srcText, 12),
        targetHe: shortSnippet(tgtText, 12),
      });
    }

    // 4. ±1 / ±2 Segment Misalignment ("Snap Rescue") Scan
    // Run whenever exactScore < 20 and source is single-segment (or target has neighbors).
    if (score.compositeScore < 20) {
      const srcSpanLen = e - s + 1;
      const tgtSpanLen =
        entry.targetRef.startSegment != null
          ? (entry.targetRef.endSegment ?? entry.targetRef.startSegment) - entry.targetRef.startSegment + 1
          : 5;
      const wideSpan = srcSpanLen > 3 || tgtSpanLen > 3;

      let best1: MisalignItem | null = null;
      let best2: MisalignItem | null = null;

      // Test source-side ±1 / ±2 when source is a single segment
      if (s === e) {
        for (const d of [-2, -1, 1, 2]) {
          const ns = s + d;
          if (ns < 1 || ns > srcSegs.length) continue;
          const neighborSrc = srcSegs[ns - 1]!.trim();
          if (!neighborSrc) continue;
          const nScore = scorePair(neighborSrc, tgtText);
          const jump = nScore.compositeScore - score.compositeScore;
          if (
            jump >= 20 &&
            nScore.compositeScore >= 35 &&
            nScore.phraseWords >= 2 &&
            nScore.sharedContentTokens >= 2
          ) {
            const cand: MisalignItem = {
              tractate,
              category: entry.category,
              provenance,
              side: 'source',
              delta: d,
              wideSpan,
              sourceRef: entry.sourceRef.canonicalRef,
              targetRef: entry.targetRef.canonicalRef,
              suggestedRef: `${entry.sourceRef.book} ${sectionId}:${ns}`,
              exactScore: score.compositeScore,
              bestScore: nScore.compositeScore,
              jump,
              bestPhraseWords: nScore.phraseWords,
              bestSharedTokens: nScore.sharedContentTokens,
              wouldCollideWithExisting: existingSegTargets.has(`${file}|${ns}|${entry.targetRef.canonicalRef}`),
              exactSourceHe: shortSnippet(srcText, 10),
              exactTargetHe: shortSnippet(tgtText, 10),
              suggestedHe: shortSnippet(neighborSrc, 10),
            };
            if (Math.abs(d) === 1) {
              if (!best1 || cand.bestScore > best1.bestScore) best1 = cand;
            } else {
              if (!best2 || cand.bestScore > best2.bestScore) best2 = cand;
            }
          }
        }
      }

      // Test target-side ±1 / ±2 when target neighbors exist
      for (const nb of targetResolved.neighbors) {
        const nScore = scorePair(srcText, nb.text);
        const jump = nScore.compositeScore - score.compositeScore;
        if (
          jump >= 20 &&
          nScore.compositeScore >= 35 &&
          nScore.phraseWords >= 2 &&
          nScore.sharedContentTokens >= 2
        ) {
          const cand: MisalignItem = {
            tractate,
            category: entry.category,
            provenance,
            side: 'target',
            delta: nb.delta,
            wideSpan,
            sourceRef: entry.sourceRef.canonicalRef,
            targetRef: entry.targetRef.canonicalRef,
            suggestedRef: nb.ref,
            exactScore: score.compositeScore,
            bestScore: nScore.compositeScore,
            jump,
            bestPhraseWords: nScore.phraseWords,
            bestSharedTokens: nScore.sharedContentTokens,
            wouldCollideWithExisting: existingSegTargets.has(`${file}|${s}|${nb.ref}`),
            exactSourceHe: shortSnippet(srcText, 10),
            exactTargetHe: shortSnippet(tgtText, 10),
            suggestedHe: shortSnippet(nb.text, 10),
          };
          if (Math.abs(nb.delta) === 1) {
            if (!best1 || cand.bestScore > best1.bestScore) best1 = cand;
          } else {
            if (!best2 || cand.bestScore > best2.bestScore) best2 = cand;
          }
        }
      }

      if (best1) {
        if (wideSpan) {
          strongMisalign1Wide.push(best1);
        } else {
          strongMisalign1Narrow.push(best1);
          if (gated) {
            gateMisaligned.push({ entry, sourceText: srcText, targetText: tgtText, betterRef: best1.suggestedRef, betterIsLinked: linksToSameBavli(entry, best1.suggestedRef) });
          }
          ts.strongMisalign1Count++;
          if (best1.side === 'source') ts.strongMisalign1Source++;
          else ts.strongMisalign1Target++;
        }
      } else if (best2 && !wideSpan) {
        strongMisalign2Narrow.push(best2);
        ts.strongMisalign2Count++;
      }
    }
  }

  // =========================================================================
  // CHECK 5: Provenance & Text Hygiene Check
  // =========================================================================
  const provenanceHygieneIssues: Array<{ file: string; id: string; field: string; value: string; reason: string }> = [];
  const metaFieldIssues: Array<{ file: string; id: string; field: string; value: string; reason: string }> = [];

  const HTML_TAG_RE = /<[^>]+>/;
  const ENTITY_RE = /&(?:amp|lt|gt|quot|nbsp|#\d+|#x[0-9a-fA-F]+);/;
  const EXTRA_WS_RE = /(^\s|\s$|\s{2,})/;

  for (const { file, entry, provenance } of allEntries) {
    if (provenance === 'tosefta-kifshutah') {
      if (!entry.provenanceRef || !entry.provenanceRef.startsWith('Tosefta Kifshutah on ')) {
        provenanceHygieneIssues.push({
          file,
          id: entry.id,
          field: 'provenanceRef',
          value: String(entry.provenanceRef),
          reason: 'missing or unexpected TK provenanceRef',
        });
      }
      if (!entry.provenanceUrl || !entry.provenanceUrl.startsWith('https://www.sefaria.org/Tosefta_Kifshutah_on_')) {
        provenanceHygieneIssues.push({
          file,
          id: entry.id,
          field: 'provenanceUrl',
          value: String(entry.provenanceUrl),
          reason: 'missing or unexpected TK provenanceUrl',
        });
      }
    }
    if (entry.provenanceUrl && !entry.provenanceUrl.startsWith('https://www.sefaria.org/')) {
      provenanceHygieneIssues.push({
        file,
        id: entry.id,
        field: 'provenanceUrl',
        value: entry.provenanceUrl,
        reason: 'non-Sefaria provenanceUrl',
      });
    }
    for (const field of ['note', 'sourceAnchor', 'provenanceRef'] as const) {
      const val = entry[field];
      if (!val) continue;
      if (HTML_TAG_RE.test(val)) {
        metaFieldIssues.push({ file, id: entry.id, field, value: val.slice(0, 80), reason: 'contains HTML tag' });
      } else if (ENTITY_RE.test(val)) {
        metaFieldIssues.push({ file, id: entry.id, field, value: val.slice(0, 80), reason: 'contains HTML entity' });
      } else if (EXTRA_WS_RE.test(val)) {
        metaFieldIssues.push({ file, id: entry.id, field, value: val.slice(0, 80), reason: 'stray whitespace' });
      }
    }
    if (entry.alsoAttestedBy) {
      const primary = entry.provenance ?? 'sefaria';
      const seenAtt = new Set<string>();
      for (const att of entry.alsoAttestedBy) {
        if (att.source === primary || seenAtt.has(att.source)) {
          provenanceHygieneIssues.push({
            file,
            id: entry.id,
            field: 'alsoAttestedBy',
            value: att.source,
            reason: att.source === primary ? 'duplicates primary provenance' : 'duplicate corroborating source',
          });
        }
        seenAtt.add(att.source);
        if (att.source === 'tosefta-kifshutah') {
          if (!att.ref || !att.ref.startsWith('Tosefta Kifshutah on ')) {
            provenanceHygieneIssues.push({
              file,
              id: entry.id,
              field: 'alsoAttestedBy.ref',
              value: String(att.ref),
              reason: 'missing or unexpected TK corroborating ref',
            });
          }
          if (!att.url || !att.url.startsWith('https://www.sefaria.org/Tosefta_Kifshutah_on_')) {
            provenanceHygieneIssues.push({
              file,
              id: entry.id,
              field: 'alsoAttestedBy.url',
              value: String(att.url),
              reason: 'missing or unexpected TK corroborating url',
            });
          }
        }
        if (att.url && !att.url.startsWith('https://www.sefaria.org/')) {
          provenanceHygieneIssues.push({
            file,
            id: entry.id,
            field: 'alsoAttestedBy.url',
            value: att.url,
            reason: 'non-Sefaria corroborating url',
          });
        }
        for (const f of ['ref', 'note'] as const) {
          const val = att[f];
          if (!val) continue;
          if (HTML_TAG_RE.test(val)) {
            metaFieldIssues.push({ file, id: entry.id, field: `alsoAttestedBy.${f}`, value: val.slice(0, 80), reason: 'contains HTML tag' });
          } else if (ENTITY_RE.test(val)) {
            metaFieldIssues.push({ file, id: entry.id, field: `alsoAttestedBy.${f}`, value: val.slice(0, 80), reason: 'contains HTML entity' });
          } else if (EXTRA_WS_RE.test(val)) {
            metaFieldIssues.push({ file, id: entry.id, field: `alsoAttestedBy.${f}`, value: val.slice(0, 80), reason: 'stray whitespace' });
          }
        }
      }
    }
  }

  // Scan static Berakhot sections & snippets + cached live texts for residual tags/entities
  const DISALLOWED_HE_TAG_RE = /<(?!\/?(?:b|strong|i|em|br)\b)[^>]+>/i;
  const BOLD_HE_TAG_RE = /<(?:b|strong)\b/i;
  const DISALLOWED_EN_TAG_RE = /<(?!\/?(?:b|strong|i|em|br)\b)[^>]+>/i;

  const textHygiene = {
    staticSectionsScanned: 0,
    staticSectionSegmentsScanned: 0,
    staticSectionHeBoldSegs: 0,
    staticSectionHeDisallowedTagSegs: 0,
    staticSectionHeEntitySegs: 0,
    staticSectionHeEmptySegs: 0,
    staticSectionEnDisallowedTagSegs: 0,
    staticSectionEnEntitySegs: 0,
    staticSnippetsScanned: 0,
    staticSnippetSegmentsScanned: 0,
    staticSnippetHeBoldSegs: 0,
    staticSnippetHeDisallowedTagSegs: 0,
    staticSnippetHeEntitySegs: 0,
    staticSnippetHeEmptySegs: 0,
    staticSnippetEnDisallowedTagSegs: 0,
    staticSnippetEnEntitySegs: 0,
    liveCachedSectionsScanned: 0,
    liveCachedHeDisallowedAfterSanitize: 0,
    liveCachedHeBoldAfterSanitize: 0,
    liveCachedHeEntityAfterSanitize: 0,
    sampleIssues: [] as Array<{ location: string; issue: string; sample: string }>,
  };

  for (const talmud of ['bavli', 'yerushalmi'] as const) {
    const dir = join(PUBLIC_DATA, talmud);
    if (!existsSync(dir)) continue;
    for (const f of readdirSync(dir).filter((x) => x.endsWith('.json')).sort()) {
      const sec = readJson<Section>(join(dir, f));
      if (!sec) continue;
      textHygiene.staticSectionsScanned++;
      for (const seg of sec.segments) {
        textHygiene.staticSectionSegmentsScanned++;
        if (isBlank(seg.he)) {
          textHygiene.staticSectionHeEmptySegs++;
          if (textHygiene.sampleIssues.length < 15) {
            textHygiene.sampleIssues.push({ location: `${talmud}/${f}#${seg.index}`, issue: 'empty static section he', sample: seg.he });
          }
        }
        if (BOLD_HE_TAG_RE.test(seg.he)) textHygiene.staticSectionHeBoldSegs++;
        if (DISALLOWED_HE_TAG_RE.test(seg.he)) {
          textHygiene.staticSectionHeDisallowedTagSegs++;
          if (textHygiene.sampleIssues.length < 15) {
            textHygiene.sampleIssues.push({ location: `${talmud}/${f}#${seg.index}`, issue: 'disallowed tag in static he', sample: seg.he.slice(0, 80) });
          }
        }
        if (ENTITY_RE.test(seg.he)) {
          textHygiene.staticSectionHeEntitySegs++;
          if (textHygiene.sampleIssues.length < 15) {
            textHygiene.sampleIssues.push({ location: `${talmud}/${f}#${seg.index}`, issue: 'HTML entity in static he', sample: seg.he.slice(0, 80) });
          }
        }
        if (seg.en && DISALLOWED_EN_TAG_RE.test(seg.en)) {
          textHygiene.staticSectionEnDisallowedTagSegs++;
          if (textHygiene.sampleIssues.length < 15) {
            textHygiene.sampleIssues.push({ location: `${talmud}/${f}#${seg.index}`, issue: 'disallowed tag in static en', sample: seg.en.slice(0, 80) });
          }
        }
        if (seg.en && ENTITY_RE.test(seg.en)) {
          textHygiene.staticSectionEnEntitySegs++;
          if (textHygiene.sampleIssues.length < 15) {
            textHygiene.sampleIssues.push({ location: `${talmud}/${f}#${seg.index}`, issue: 'HTML entity in static en', sample: seg.en.slice(0, 80) });
          }
        }
      }
    }
  }

  const snippetsDir = join(PUBLIC_DATA, 'snippets');
  if (existsSync(snippetsDir)) {
    for (const f of readdirSync(snippetsDir).filter((x) => x.endsWith('.json')).sort()) {
      const snip = readJson<ExternalSnippet>(join(snippetsDir, f));
      if (!snip) continue;
      textHygiene.staticSnippetsScanned++;
      const allSegs = [
        ...(snip.prevContext ? [snip.prevContext] : []),
        ...snip.segments,
        ...(snip.nextContext ? [snip.nextContext] : []),
      ];
      for (const seg of allSegs) {
        textHygiene.staticSnippetSegmentsScanned++;
        if (isBlank(seg.he)) textHygiene.staticSnippetHeEmptySegs++;
        if (BOLD_HE_TAG_RE.test(seg.he)) textHygiene.staticSnippetHeBoldSegs++;
        if (DISALLOWED_HE_TAG_RE.test(seg.he)) {
          textHygiene.staticSnippetHeDisallowedTagSegs++;
          if (textHygiene.sampleIssues.length < 15) {
            textHygiene.sampleIssues.push({ location: `snippets/${f}#${seg.ref}`, issue: 'disallowed tag in static snippet he', sample: seg.he.slice(0, 80) });
          }
        }
        if (ENTITY_RE.test(seg.he)) {
          textHygiene.staticSnippetHeEntitySegs++;
          if (textHygiene.sampleIssues.length < 15) {
            const match = seg.he.match(ENTITY_RE)?.[0] ?? '';
            textHygiene.sampleIssues.push({ location: `snippets/${f}#${seg.ref}`, issue: `HTML entity (${match}) in static snippet he`, sample: seg.he.slice(0, 80) });
          }
        }
        if (seg.en && DISALLOWED_EN_TAG_RE.test(seg.en)) {
          textHygiene.staticSnippetEnDisallowedTagSegs++;
        }
        if (seg.en && ENTITY_RE.test(seg.en)) {
          textHygiene.staticSnippetEnEntitySegs++;
          if (textHygiene.sampleIssues.length < 15) {
            const match = seg.en.match(ENTITY_RE)?.[0] ?? '';
            textHygiene.sampleIssues.push({ location: `snippets/${f}#${seg.ref}`, issue: `HTML entity (${match}) in static snippet en`, sample: seg.en.slice(0, 80) });
          }
        }
      }
    }
  }

  // Spot-check all cached live Talmud sections in raw/tk-cache/*/talmud-texts/ through cleanHebrewText
  for (const id of TRACTATES) {
    const dir = join(RAW_DIR, 'tk-cache', id, 'talmud-texts');
    if (!existsSync(dir)) continue;
    for (const f of readdirSync(dir).filter((x) => x.endsWith('.json') && !x.endsWith('.error.json'))) {
      const raw = readJson<RawV3Text>(join(dir, f));
      const heVer = raw?.versions?.find((v) => v.language === 'he');
      if (!heVer) continue;
      textHygiene.liveCachedSectionsScanned++;
      for (const s of flattenStrings(heVer.text)) {
        const cleaned = cleanHebrewText(s);
        if (BOLD_HE_TAG_RE.test(cleaned)) textHygiene.liveCachedHeBoldAfterSanitize++;
        if (DISALLOWED_HE_TAG_RE.test(cleaned)) textHygiene.liveCachedHeDisallowedAfterSanitize++;
        if (ENTITY_RE.test(cleaned)) {
          textHygiene.liveCachedHeEntityAfterSanitize++;
          if (textHygiene.sampleIssues.length < 15) {
            const match = cleaned.match(ENTITY_RE)?.[0] ?? '';
            textHygiene.sampleIssues.push({ location: `tk-cache/${id}/${f}`, issue: `HTML entity (${match}) after cleanHebrewText`, sample: cleaned.slice(0, 80) });
          }
        }
      }
    }
  }

  // =========================================================================
  // Aggregations & Sorting for Report
  // =========================================================================
  const totalParallels = allEntries.length;
  const totalBothCached = Object.values(tractateSummary).reduce((a, b) => a + b.bothCachedCount, 0);
  const totalSourceCached = Object.values(tractateSummary).reduce((a, b) => a + b.sourceCachedCount, 0);

  const countBy = <T, K extends string>(arr: T[], fn: (x: T) => K): Record<string, number> => {
    const m: Record<string, number> = {};
    for (const x of arr) {
      const k = fn(x);
      m[k] = (m[k] ?? 0) + 1;
    }
    return m;
  };

  ultraShortItems.sort((a, b) => a.compositeScore - b.compositeScore || a.sourceCW - b.sourceCW);
  lowOverlapItems.sort((a, b) => a.compositeScore - b.compositeScore || a.sharedContentTokens - b.sharedContentTokens);
  strongMisalign1Narrow.sort((a, b) => b.jump - a.jump || b.bestScore - a.bestScore);
  strongMisalign1Wide.sort((a, b) => b.jump - a.jump || b.bestScore - a.bestScore);
  strongMisalign2Narrow.sort((a, b) => b.jump - a.jump || b.bestScore - a.bestScore);

  const gate = readAuditGate(RAW_DIR);
  const gateResult = {
    lowOverlap: gateLow.map((f) => f.entry.id),
    misaligned: gateMisaligned.map((f) => f.entry.id),
    violations: auditGateViolations(gate, gateLow, gateMisaligned, [...gateUnmeasured.keys()]),
  };
  if (!opts.report) return gateResult;

  const elapsedMs = Date.now() - t0;

  const jsonReport = {
    generatedInMs: elapsedMs,
    totals: {
      parallelFiles: files.length,
      totalParallels,
      sourceCachedCount: totalSourceCached,
      sourceCachedPct: Number(((totalSourceCached / totalParallels) * 100).toFixed(1)),
      bothCachedCount: totalBothCached,
      bothCachedPct: Number(((totalBothCached / totalParallels) * 100).toFixed(1)),
      structuralIssues: duplicateIds.length + duplicateTuples.length + schemaErrors.length + spanBoundsIssues.length + missingStaticSnippets.length + malformedLiveRefs.length,
      symmetryIssues: symmetryMissingReverseId.length + symmetryBrokenReverseTarget.length,
      intentionalMultiSectionCapCount,
      toseftaExactCollisions: toseftaExactCollisions.length,
      toseftaAdjacentCollisions: toseftaAdjacentCollisions.length,
      adjacentSameTargetFrag: adjacentSameTargetFrag.length,
      categoryOverlaps: categoryOverlaps.length,
      ultraShortHazards: ultraShortItems.length,
      lowOverlapTotal: lowOverlapItems.length,
      lowOverlapBoilerplate: lowOverlapItems.filter((x) => x.isShortOrBoilerplate).length,
      lowOverlapSubstantive: lowOverlapItems.filter((x) => !x.isShortOrBoilerplate).length,
      strongMisalign1NarrowTotal: strongMisalign1Narrow.length,
      strongMisalign1NarrowSource: strongMisalign1Narrow.filter((x) => x.side === 'source').length,
      strongMisalign1NarrowTarget: strongMisalign1Narrow.filter((x) => x.side === 'target').length,
      strongMisalign1NarrowNoCollision: strongMisalign1Narrow.filter((x) => !x.wouldCollideWithExisting).length,
      strongMisalign1WideTotal: strongMisalign1Wide.length,
      strongMisalign2NarrowTotal: strongMisalign2Narrow.length,
      provenanceHygieneIssues: provenanceHygieneIssues.length,
      metaFieldIssues: metaFieldIssues.length,
    },
    coverageByCategory,
    coverageByProvenance,
    tractateSummary,
    check1Structural: {
      duplicateIds,
      duplicateTuples,
      schemaErrors,
      spanBoundsIssues,
      symmetryMissingReverseIdByProv: countBy(symmetryMissingReverseId, (x) => `${x.tractate}|${x.category}|${x.provenance}`),
      symmetryMissingReverseIdCount: symmetryMissingReverseId.length,
      symmetryMissingReverseIdSample: symmetryMissingReverseId.slice(0, 30),
      symmetryBrokenReverseTarget,
      missingStaticSnippets,
      malformedLiveRefs,
      crossSectionRangeLiveRefsCount: crossSectionRangeLiveRefs.length,
      crossSectionRangeLiveRefsSample: crossSectionRangeLiveRefs.slice(0, 15),
    },
    check2Collisions: {
      toseftaExactCollisions,
      toseftaAdjacentCollisions,
      adjacentSameTargetFragByProv: countBy(adjacentSameTargetFrag, (x) => `${x.category}|${x.provenances.join('+')}`),
      adjacentSameTargetFragCount: adjacentSameTargetFrag.length,
      adjacentSameTargetFragSample: adjacentSameTargetFrag.slice(0, 30),
      categoryOverlaps,
    },
    check3ShortAndLowOverlap: {
      ultraShortByProvenance: countBy(ultraShortItems, (x) => x.provenance),
      ultraShortByCategory: countBy(ultraShortItems, (x) => x.category),
      ultraShortBoilerplateCount: ultraShortItems.filter((x) => x.boilerplate).length,
      ultraShortTopSamples: ultraShortItems.slice(0, 25),
      lowOverlapByProvenance: countBy(lowOverlapItems, (x) => x.provenance),
      lowOverlapByCategory: countBy(lowOverlapItems, (x) => x.category),
      lowOverlapBoilerplateSamples: lowOverlapItems.filter((x) => x.isShortOrBoilerplate).slice(0, 20),
      lowOverlapSubstantiveSamples: lowOverlapItems.filter((x) => !x.isShortOrBoilerplate).slice(0, 20),
    },
    check4Misalignment: {
      narrowBySide: countBy(strongMisalign1Narrow, (x) => x.side),
      narrowByProvenance: countBy(strongMisalign1Narrow, (x) => `${x.provenance}|${x.side}`),
      narrowByCategory: countBy(strongMisalign1Narrow, (x) => `${x.category}|${x.side}`),
      narrowByTractate: countBy(strongMisalign1Narrow, (x) => `${x.tractate}|${x.side}`),
      wideSpanArtifactCount: strongMisalign1Wide.length,
      topSamples1Narrow: strongMisalign1Narrow.slice(0, 40),
      topSamples1NarrowNoCollision: strongMisalign1Narrow.filter((x) => !x.wouldCollideWithExisting).slice(0, 30),
      topSamples1Wide: strongMisalign1Wide.slice(0, 10),
      topSamples2Narrow: strongMisalign2Narrow.slice(0, 20),
    },
    check5Hygiene: {
      provenanceHygieneIssues,
      metaFieldIssues,
      textHygiene,
    },
  };

  // =========================================================================
  // Build Concise Human-Readable Markdown Report
  // =========================================================================
  const md: string[] = [];
  md.push('# Cross-Catalog Data Quality & Segment-Alignment Audit (D-034 Pass 1)');
  md.push('');
  md.push(
    `Offline audit across all **${totalParallels.toLocaleString()}** parallel entries in **${files.length.toLocaleString()}** files across all **${TRACTATES.length}** live tractates (zero network calls; completed in **${(elapsedMs / 1000).toFixed(2)}s**).`,
  );
  md.push('');

  // 1. Executive Summary Table
  md.push('## 1. Executive Summary Table');
  md.push('');
  md.push(
    '| Tractate | Parallels | Text-Pair Coverage | Struct / Symm | Tosefta Ed. Collisions (Exact / ±1) | Adj. Same-Target | Ultra-Short (≤2 CW) | Low-Overlap (BP / Subst.) | Strong ±1 Misalign (Src / Tgt) |',
  );
  md.push('|---|---:|---:|---:|---:|---:|---:|---:|---:|');
  for (const id of TRACTATES) {
    const s = tractateSummary[id];
    const covPct = s.total > 0 ? ((s.bothCachedCount / s.total) * 100).toFixed(1) : '0.0';
    md.push(
      `| \`${id}\` | ${s.total.toLocaleString()} | ${s.bothCachedCount.toLocaleString()} (${covPct}%) | ${s.structuralIssues} / ${s.symmetryIssues} | ${s.toseftaExactCollisions} / ${s.toseftaAdjacentCollisions} | ${s.adjacentSameTargetFrag} | ${s.ultraShortHazards} | ${s.lowOverlapCount} (${s.lowOverlapBoilerplate} / ${s.lowOverlapSubstantive}) | ${s.strongMisalign1Count} (${s.strongMisalign1Source} / ${s.strongMisalign1Target}) |`,
    );
  }
  const t = jsonReport.totals;
  md.push(
    `| **TOTAL** | **${t.totalParallels.toLocaleString()}** | **${t.bothCachedCount.toLocaleString()} (${t.bothCachedPct}%)** | **${t.structuralIssues} / ${t.symmetryIssues}** | **${t.toseftaExactCollisions} / ${t.toseftaAdjacentCollisions}** | **${t.adjacentSameTargetFrag}** | **${t.ultraShortHazards}** | **${t.lowOverlapTotal} (${t.lowOverlapBoilerplate} / ${t.lowOverlapSubstantive})** | **${t.strongMisalign1NarrowTotal} (${t.strongMisalign1NarrowSource} / ${t.strongMisalign1NarrowTarget})** |`,
  );
  md.push('');

  // Offline coverage breakdown
  md.push('### Offline Text-Pair Coverage Breakdown');
  md.push('');
  md.push('| Dimension | Total Entries | Both Sides Cached Offline | Coverage % |');
  md.push('|---|---:|---:|---:|');
  for (const cat of ALL_CATEGORIES) {
    const c = coverageByCategory[cat];
    md.push(`| Category: \`${cat}\` | ${c.total.toLocaleString()} | ${c.bothCached.toLocaleString()} | ${((c.bothCached / Math.max(1, c.total)) * 100).toFixed(1)}% |`);
  }
  for (const prov of ALL_PROVENANCES) {
    const p = coverageByProvenance[prov];
    md.push(`| Provenance: \`${prov}\` | ${p.total.toLocaleString()} | ${p.bothCached.toLocaleString()} | ${((p.bothCached / Math.max(1, p.total)) * 100).toFixed(1)}% |`);
  }
  md.push('');

  // 2. Structural & Symmetry Integrity
  md.push('## 2. Structural, Graph & Symmetry Integrity (100% Coverage)');
  md.push('');
  md.push(`- **Duplicate entry IDs:** ${duplicateIds.length}`);
  md.push(`- **Duplicate (sourceSpan, target, category) tuples:** ${duplicateTuples.length}`);
  md.push(`- **Schema errors:** ${schemaErrors.length}`);
  md.push(`- **Source span out-of-bounds / empty-text issues:** ${spanBoundsIssues.length}`);
  md.push(`- **Missing static Berakhot snippets / empty snippet segments:** ${missingStaticSnippets.length}`);
  md.push(`- **Malformed live snippet refs:** ${malformedLiveRefs.length} (cross-section ranges capped per D-014: ${crossSectionRangeLiveRefs.length})`);
  md.push(`- **Asymmetric in-catalog links (missing \`reverseId\`):** ${symmetryMissingReverseId.length}`);
  md.push(`- **Broken \`reverseId\` targets:** ${symmetryBrokenReverseTarget.length} (intentional multi-section D-016 cap pointers verified: ${intentionalMultiSectionCapCount})`);
  md.push('');

  if (spanBoundsIssues.length > 0) {
    md.push('### Sample Source Span Bounds Issues (up to 10)');
    md.push('');
    for (const x of spanBoundsIssues.slice(0, 10)) {
      md.push(`- \`${x.file}\` (\`${x.provenance}\`, \`${x.category}\`): \`${x.sourceRef}\` — ${x.reason}`);
    }
    md.push('');
  }

  if (symmetryMissingReverseId.length > 0) {
    md.push('### Sample Asymmetric In-Catalog Links (Missing `reverseId`, up to 15)');
    md.push('');
    md.push('Breakdown by `tractate|category|provenance`: ' + JSON.stringify(jsonReport.check1Structural.symmetryMissingReverseIdByProv));
    md.push('');
    for (const x of symmetryMissingReverseId.slice(0, 15)) {
      md.push(`- \`${x.sourceRef}\` → \`${x.targetRef}\` (\`${x.category}\`, \`${x.provenance}\`, viaBavliOther=${x.viaBavliOther})`);
    }
    md.push('');
  }

  if (symmetryBrokenReverseTarget.length > 0) {
    md.push('### Sample Broken `reverseId` Targets (up to 15)');
    md.push('');
    for (const x of symmetryBrokenReverseTarget.slice(0, 15)) {
      md.push(`- \`${x.file}\` \`${x.id}\` → \`${x.reverseId}\` in \`${x.targetFile}\`: ${x.reason}`);
    }
    md.push('');
  }

  if (malformedLiveRefs.length > 0) {
    md.push('### Sample Malformed Live Snippet Refs (up to 15)');
    md.push('');
    for (const x of malformedLiveRefs.slice(0, 15)) {
      md.push(`- \`${x.file}\` (\`${x.category}\`, \`${x.provenance}\`): \`${x.snippetId}\` — ${x.reason}`);
    }
    md.push('');
  }

  // 3. Edition & Near-Duplicate Collisions
  md.push('## 3. Edition & Near-Duplicate Collisions');
  md.push('');
  md.push(`- **Tosefta exact-segment multi-edition collisions (Standard + Lieberman, same chapter):** ${toseftaExactCollisions.length}`);
  md.push(`- **Tosefta adjacent ±1 multi-edition collisions (same chapter & halakhah):** ${toseftaAdjacentCollisions.length}`);
  md.push(`- **Adjacent-segment same-target fragmentation (N & N+1 → exact same targetRef):** ${adjacentSameTargetFrag.length}`);
  md.push(`  - Breakdown: \`${JSON.stringify(jsonReport.check2Collisions.adjacentSameTargetFragByProv)}\``);
  md.push(`- **Cross-category exact-pair overlaps:** ${categoryOverlaps.length}`);
  md.push('');

  if (toseftaExactCollisions.length > 0) {
    md.push('### Tosefta Exact-Segment Multi-Edition Collisions (up to 15)');
    md.push('');
    for (const c of toseftaExactCollisions.slice(0, 15)) {
      md.push(
        `- \`${c.sourceRef}\` (ch ${c.chapter}, prov: ${c.provenances.join(', ')}): std=[${c.standardRefs.join(', ')}] vs lieb=[${c.liebermanRefs.join(', ')}]`,
      );
    }
    md.push('');
  }

  if (toseftaAdjacentCollisions.length > 0) {
    md.push('### Tosefta Adjacent ±1 Multi-Edition Collisions (up to 15)');
    md.push('');
    for (const c of toseftaAdjacentCollisions.slice(0, 15)) {
      md.push(
        `- \`${c.file}\` seg ${c.segA} (\`${c.refA}\`, ${c.provA}) vs seg ${c.segB} (\`${c.refB}\`, ${c.provB})`,
      );
    }
    md.push('');
  }

  if (adjacentSameTargetFrag.length > 0) {
    md.push('### Sample Adjacent-Segment Same-Target Fragmentation (up to 15)');
    md.push('');
    for (const f of adjacentSameTargetFrag.slice(0, 15)) {
      md.push(
        `- \`${f.file}\` segs ${f.segA} & ${f.segB} → \`${f.targetRef}\` (\`${f.category}\`, ${f.provenances.join('+')})`,
      );
    }
    md.push('');
  }

  if (categoryOverlaps.length > 0) {
    md.push('### Cross-Category Overlaps (up to 15)');
    md.push('');
    for (const c of categoryOverlaps.slice(0, 15)) {
      md.push(`- \`${c.sourceRef}\` → \`${c.targetRef}\`: ${c.categories.join(' + ')}`);
    }
    md.push('');
  }

  // 4. Short-Segment & Low-Overlap False-Positive Scan
  md.push('## 4. Short-Segment & Low-Overlap False-Positive Scan');
  md.push('');
  md.push(`- **Ultra-short segments (≤2 content words on either side):** ${ultraShortItems.length} (formulaic boilerplate: ${jsonReport.check3ShortAndLowOverlap.ultraShortBoilerplateCount})`);
  md.push(`  - By provenance: \`${JSON.stringify(jsonReport.check3ShortAndLowOverlap.ultraShortByProvenance)}\``);
  md.push(`  - By category: \`${JSON.stringify(jsonReport.check3ShortAndLowOverlap.ultraShortByCategory)}\``);
  md.push(`- **Low lexical overlap (\`compositeScore < 15 && sharedContentTokens <= 1\`):** ${lowOverlapItems.length} total (${t.lowOverlapBoilerplate} short/boilerplate vs. ${t.lowOverlapSubstantive} substantive-length)`);
  md.push(`  - By provenance: \`${JSON.stringify(jsonReport.check3ShortAndLowOverlap.lowOverlapByProvenance)}\``);
  md.push(`  - By category: \`${JSON.stringify(jsonReport.check3ShortAndLowOverlap.lowOverlapByCategory)}\``);
  md.push('');

  md.push('### Top 15 Ultra-Short / Boilerplate Hazards (Lowest Score First)');
  md.push('');
  md.push('| Source | Target | Cat / Prov | CW (S/T) | Score | Source He | Target He |');
  md.push('|---|---|---|---:|---:|---|---|');
  for (const x of ultraShortItems.slice(0, 15)) {
    md.push(
      `| \`${x.sourceRef}\` | \`${x.targetRef}\` | ${x.category} / ${x.provenance} | ${x.sourceCW}/${x.targetCW} | ${x.compositeScore} | ${x.sourceHe.replace(/\|/g, '/')} | ${x.targetHe.replace(/\|/g, '/')} |`,
    );
  }
  md.push('');

  md.push('### Top 15 Low-Overlap Substantive-Length Pairs (Conceptual vs. Noise Check)');
  md.push('');
  md.push('| Source | Target | Cat / Prov | CW (S/T) | Score | Source He | Target He |');
  md.push('|---|---|---|---:|---:|---|---|');
  for (const x of lowOverlapItems.filter((i) => !i.isShortOrBoilerplate).slice(0, 15)) {
    md.push(
      `| \`${x.sourceRef}\` | \`${x.targetRef}\` | ${x.category} / ${x.provenance} | ${x.sourceCW}/${x.targetCW} | ${x.compositeScore} | ${x.sourceHe.replace(/\|/g, '/')} | ${x.targetHe.replace(/\|/g, '/')} |`,
    );
  }
  md.push('');

  // 5. ±1 / ±2 Segment Misalignment Scan
  md.push('## 5. ±1 / ±2 Segment Misalignment ("Snap Rescue") Scan');
  md.push('');
  md.push(`Criteria: \`exactScore < 20\` AND adjacent segment jumps \`>= +20\` to \`>= 35\` with \`phraseWords >= 2 && sharedContentTokens >= 2\`.`);
  md.push(`Narrow-span pairs (\`<= 3\` segments on both sides) are separated from wide-span/whole-amud links (\`>= 4\` segments, mostly whole-amud Bavli ↔ JT \`:2\` Halakhah openers whose \`:1\` neighbor is the Mishnah).`);
  md.push('');
  md.push(`- **Narrow-span strong ±1 misalignment candidates:** **${t.strongMisalign1NarrowTotal}** (source-side: **${t.strongMisalign1NarrowSource}**, target-side: **${t.strongMisalign1NarrowTarget}**; non-colliding with existing parallel: **${t.strongMisalign1NarrowNoCollision}**)`);
  md.push(`  - By provenance & side: \`${JSON.stringify(jsonReport.check4Misalignment.narrowByProvenance)}\``);
  md.push(`  - By category & side: \`${JSON.stringify(jsonReport.check4Misalignment.narrowByCategory)}\``);
  md.push(`- **Wide-span/whole-amud ±1 hits (whole Bavli amud ↔ JT \`:2\` → \`:1\` Mishnah):** **${t.strongMisalign1WideTotal}**`);
  md.push(`- **Narrow-span strong ±2 misalignment candidates (no ±1 hit):** **${t.strongMisalign2NarrowTotal}**`);
  md.push('');

  md.push('### Top 15 Narrow-Span Strong ±1 Misalignment Candidates (Non-Colliding First)');
  md.push('');
  md.push('| Side / Δ | Current Pair | Suggested Anchor | Cat / Prov | Score (Now→Snap) | Current Anchor He | Suggested Neighbor He | Other Side He |');
  md.push('|---|---|---|---|---:|---|---|---|');
  const misalignDisplay = [
    ...strongMisalign1Narrow.filter((x) => !x.wouldCollideWithExisting),
    ...strongMisalign1Narrow.filter((x) => x.wouldCollideWithExisting),
  ].slice(0, 15);
  for (const m of misalignDisplay) {
    const curHe = m.side === 'source' ? m.exactSourceHe : m.exactTargetHe;
    const otherHe = m.side === 'source' ? m.exactTargetHe : m.exactSourceHe;
    const colTag = m.wouldCollideWithExisting ? ' [dup]' : '';
    md.push(
      `| ${m.side} ${m.delta > 0 ? `+${m.delta}` : m.delta}${colTag} | \`${m.sourceRef}\` → \`${m.targetRef}\` | \`${m.suggestedRef}\` | ${m.category} / ${m.provenance} | ${m.exactScore}→**${m.bestScore}** | ${curHe.replace(/\|/g, '/')} | ${m.suggestedHe.replace(/\|/g, '/')} | ${otherHe.replace(/\|/g, '/')} |`,
    );
  }
  md.push('');

  // 6. Provenance & Text Hygiene
  md.push('## 6. Provenance & Text Hygiene Check');
  md.push('');
  md.push(`- **Provenance field issues (\`provenanceRef\` / \`provenanceUrl\`):** ${provenanceHygieneIssues.length}`);
  md.push(`- **Metadata field issues (\`note\` / \`sourceAnchor\` / \`provenanceRef\` tags/entities/ws):** ${metaFieldIssues.length}`);
  md.push(
    `- **Static Berakhot sections (${textHygiene.staticSectionsScanned} files, ${textHygiene.staticSectionSegmentsScanned} segs):** ` +
      `He disallowed tags=${textHygiene.staticSectionHeDisallowedTagSegs}, He bold tags (masked by CSS)=${textHygiene.staticSectionHeBoldSegs}, ` +
      `He entities=${textHygiene.staticSectionHeEntitySegs}, He empty=${textHygiene.staticSectionHeEmptySegs}, ` +
      `En disallowed tags=${textHygiene.staticSectionEnDisallowedTagSegs}, En entities=${textHygiene.staticSectionEnEntitySegs}`,
  );
  md.push(
    `- **Static Berakhot snippets (${textHygiene.staticSnippetsScanned} files, ${textHygiene.staticSnippetSegmentsScanned} segs):** ` +
      `He disallowed tags=${textHygiene.staticSnippetHeDisallowedTagSegs}, He bold tags (masked by CSS)=${textHygiene.staticSnippetHeBoldSegs}, ` +
      `He entities=${textHygiene.staticSnippetHeEntitySegs}, He empty=${textHygiene.staticSnippetHeEmptySegs}, ` +
      `En disallowed tags=${textHygiene.staticSnippetEnDisallowedTagSegs}, En entities=${textHygiene.staticSnippetEnEntitySegs}`,
  );
  md.push(
    `- **Cached live sections via \`cleanHebrewText\` (${textHygiene.liveCachedSectionsScanned} files):** ` +
      `He bold=${textHygiene.liveCachedHeBoldAfterSanitize}, He disallowed tags=${textHygiene.liveCachedHeDisallowedAfterSanitize}, He entities=${textHygiene.liveCachedHeEntityAfterSanitize}`,
  );
  md.push('');
  if (metaFieldIssues.length > 0) {
    md.push('### Sample Metadata Field Issues (up to 10)');
    md.push('');
    for (const x of metaFieldIssues.slice(0, 10)) {
      md.push(`- \`${x.file}\` \`${x.id}\` \`${x.field}\`: ${x.reason} — \`${x.value}\``);
    }
    md.push('');
  }

  if (textHygiene.sampleIssues.length > 0) {
    md.push('### Sample Text Hygiene Findings (up to 15)');
    md.push('');
    md.push('_Note: `&lt;` / `&gt;` in static snippets are intentional HTML escaping of literal `<Variant reading: ...>` brackets produced by `cleanText`, not broken markup._');
    md.push('');
    for (const x of textHygiene.sampleIssues.slice(0, 15)) {
      md.push(`- \`${x.location}\` — ${x.issue}: \`${x.sample.replace(/\n/g, ' ')}\``);
    }
    md.push('');
  }

  // 7. Prioritized Pass 2 Recommendations
  md.push('## 7. Prioritized Pass 2 Recommendations');
  md.push('');
  md.push('### Tier 1 — High-Confidence, Zero-Risk Build-Time Wins');
  md.push('');
  md.push(
    `1. **Fix the 1 \`reverseId\` merge collision (\`Eruvin 51b ↔ JT Eruvin 4:8:3\`):** When \`mergeEntries\` deduplicates two \`direct-talmud\` entries with identical \`id\` (e.g. a multi-amud span \`51a–51b\` piece colliding with a direct \`51b\` link), prefer the exact symmetric \`reverseId\` pointing back to \`51b\` so pivoting round-trips cleanly (**100% symmetry across all 14,091 entries**).`,
  );
  md.push(
    `2. **Eliminate the ${t.toseftaAdjacentCollisions} adjacent \`±1\` Tosefta multi-edition collisions (D-016 extension):** When a Lieberman Tosefta entry (especially from *Tosefta Kifshutah* or baseline) lands on segment \`N\` and a standard-edition entry for the **exact same \`(tractate, chapter, halakhah)\`** already sits at \`N±1\`, deduplicate against \`N±1\` (or prefer the higher-overlap anchor) so the user never sees duplicate Standard + Lieberman badges one line apart.`,
  );
  md.push(
    `3. **Fix/filter the ${malformedLiveRefs.length} chapterless whole-book Midrash refs (\`Sifra, Baraita DeRabbi Yishmael\`):** Both entries in \`live-pesachim-yerushalmi-7-9.json\` and \`live-yoma-yerushalmi-5-4.json\` have no section/segment number; verify whether Sefaria v3 serves \`Sifra, Baraita DeRabbi Yishmael\` as a single section or filter chapterless book-level Midrash refs in \`buildIndexOnlyCompanions\`.`,
  );
  md.push(
    `4. **Fix ultra-short intro-word anchors (\`Sukkah 45b:13\` \`"מֵיתִיבִי:"\`):** Extend *Mesoret HaShas* Option-1 anchor hygiene (or a targeted \`±1\` baraita-opener check) so a 1-word intro segment like \`"מֵיתִיבִי:"\` expands/snaps to include the baraita at \`N+1\` (\`Sukkah 45b:14\`).`,
  );
  md.push('');
  md.push('### Tier 2 — High-Impact Segment-Alignment Improvement (Gated & Audited)');
  md.push('');
  md.push(
    `5. **Conservative \`±1\` snap-rescue pass for narrow-span baseline links (${t.strongMisalign1NarrowNoCollision} non-colliding candidates across ${t.strongMisalign1NarrowTotal} narrow-span hits):** Apply a strict build-time snapper (e.g., \`exactScore < 10\`, \`±1\` jump \`>= +40\` to \`>= 55\`, \`phraseWords >= 4\`, non-colliding, and excluding \`JT :2 → :1\` Mishnah links already covered by \`shared-mishnah\`) on offline-cached pairs—immediately fixing glaring Sefaria off-by-one links such as \`Taanit 23a:6 ↔ JT Taanit 3:9:5→6\` (5→84), \`Sukkah 51b:6 ↔ JT Sukkah 5:1:3→4\` (2→71), \`JT Berakhot 8:8:7 → Bereshit Rabbah 66:5→6\` (5→88), \`JT Berakhot 8:3:1-2 → Tosefta Berakhot (Lieberman) 5:28→27\` (5→76), and \`JT Eruvin 5:7:3 → Tosefta Eruvin (Lieberman) 5:1→2\` (5→76). Keep curated Berakhot static files untouched unless explicitly approved in Pass 2.`,
  );
  md.push('');
  md.push('### Tier 3 — Leave Untouched (Intentional / Scholarly Signal, Not Bugs)');
  md.push('');
  md.push(
    `- **Substantive-length low-overlap pairs (${t.lowOverlapSubstantive} entries):** Spot-checking confirms many are legitimate conceptual or Aramaic-vs-Hebrew parallels (e.g., \`Berakhot 28b:20\` *"הני תמני סרי? תשסרי הוויין!"* ↔ \`JT 4:3:3\`, \`Berakhot 29b:1\` Yefeh Einayim). Never auto-drop substantive-length baseline or curated parallels by lexical overlap alone.`,
  );
  md.push(
    `- **Wide-span / whole-amud Bavli ↔ JT \`:2\` links (${t.strongMisalign1WideTotal} hits):** Sefaria links whole Bavli amudim to JT Halakhah openers (\`:2\`), where \`:1\` is the Mishnah already linked via \`shared-mishnah\`. Do not snap \`:2 → :1\` on wide spans.`,
  );
  md.push(
    `- **Adjacent-segment same-target continuations (${t.adjacentSameTargetFrag} pairs):** Mostly genuine multi-line sugyot referencing the same halakhah/baraita; keep as-is unless explicitly collapsing contiguous spans into ranges in a future pass.`,
  );
  md.push(
    `- **Static Berakhot \`<b>\` tags (${textHygiene.staticSectionHeBoldSegs + textHygiene.staticSnippetHeBoldSegs} segs) & escaped \`&lt;\`/\`&gt;\` entities:** Already neutralized cleanly by Hebrew CSS (\`font-weight: inherit\`) and valid HTML entity escaping of literal angle brackets; zero user-facing defect.`,
  );
  md.push('');

  mkdirSync(AUDIT_DIR, { recursive: true });
  const jsonPath = join(AUDIT_DIR, 'catalog-quality.json');
  const mdPath = join(AUDIT_DIR, 'catalog-quality.md');
  writeFileSync(jsonPath, JSON.stringify(jsonReport, null, 2) + '\n', 'utf8');
  writeFileSync(mdPath, md.join('\n') + '\n', 'utf8');

  // Concise console summary
  console.log(`\n[audit-catalog-quality] Audited ${totalParallels.toLocaleString()} entries across ${files.length} files in ${(elapsedMs / 1000).toFixed(2)}s`);
  console.log(`  Offline text-pair coverage: ${t.bothCachedCount.toLocaleString()} / ${totalParallels.toLocaleString()} (${t.bothCachedPct}%) [source cached: ${t.sourceCachedPct}%]`);
  console.log(`  Structural issues: ${t.structuralIssues} | Symmetry issues: ${t.symmetryIssues} (multi-section caps OK: ${t.intentionalMultiSectionCapCount})`);
  console.log(`  Tosefta collisions: ${t.toseftaExactCollisions} exact, ${t.toseftaAdjacentCollisions} ±1 | Adj same-target frag: ${t.adjacentSameTargetFrag} | Category overlaps: ${t.categoryOverlaps}`);
  console.log(`  Ultra-short (≤2 CW): ${t.ultraShortHazards} | Low-overlap: ${t.lowOverlapTotal} (${t.lowOverlapBoilerplate} short/BP, ${t.lowOverlapSubstantive} substantive)`);
  console.log(`  Strong ±1 narrow misalign: ${t.strongMisalign1NarrowTotal} (source=${t.strongMisalign1NarrowSource}, target=${t.strongMisalign1NarrowTarget}, non-colliding=${t.strongMisalign1NarrowNoCollision}) | wide-span: ${t.strongMisalign1WideTotal} | ±2 narrow: ${t.strongMisalign2NarrowTotal}`);
  console.log(`  Hygiene: provenance=${t.provenanceHygieneIssues}, meta=${t.metaFieldIssues}, staticHeDisallowed=${textHygiene.staticSectionHeDisallowedTagSegs + textHygiene.staticSnippetHeDisallowedTagSegs}, liveHeBoldAfterSanitize=${textHygiene.liveCachedHeBoldAfterSanitize}`);
  const exceptions = gate.verifiedCounterparts.length;
  console.log(
    `  Commentary gate: ${gate.pinned.lowOverlap.length} low / ${gate.pinned.misaligned.length} misaligned pinned, ${exceptions} verified counterpart${exceptions === 1 ? '' : 's'}, ${gateResult.violations.length} violations`,
  );
  for (const v of gateResult.violations) console.error(`    ✗ ${v}`);
  console.log(`  Wrote: ${jsonPath}`);
  console.log(`  Wrote: ${mdPath}\n`);
  return gateResult;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (runCatalogAudit({ report: true }).violations.length > 0) process.exitCode = 1;
}
