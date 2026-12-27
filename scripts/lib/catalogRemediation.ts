// Offline, deterministic build-time quality & segment-alignment remediation (D-034).
// Reads strictly from in-memory built sections/snippets and raw/ disk caches — ZERO network calls.
//
// Implements:
//   - Tier 1.2: Adjacent ±1 Standard-vs-Lieberman Tosefta deduplication (D-016 extension)
//   - Tier 1.4: Mesoret HaShas 1-word intro-header anchor guard ("מֵיתִיבִי:", etc.)
//   - Tier 2:   Strictly gated ±1 baseline segment snap-rescue (atomic symmetry + static snippet synthesis)
//   - D-039:    Strictly gated ±1 baseline companion split-baraita span expansion
//   - D-086:    Reviewed ±1 baseline Tosefta corrections that the strict gate leaves alone

import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { TRACTATES, TRACTATE_META, type TractateId, isCuratedTractate, tractateIdForBookTitle } from '../../src/app/tractates';
import { lcsMatch, phraseWords, tokenizeWords } from '../../src/core/hebrewDiff';
import { hebrewNumeral } from '../../src/core/hebrewNumerals';
import type {
  ExternalSnippet,
  ParallelEntry,
  RefRange,
  Section,
  Talmud,
} from '../../src/core/types';
import { cleanHebrewText, isBlank, plainText } from '../../src/lib/sanitizeSefariaText';
import type { LiveTractateBundle } from '../build-live-tractate-parallels';
import { buildStaticToseftaSnippet } from '../mine-tosefta-kifshutah';
import type { RawStore } from '../rawStore';
import { type TalmudCorpus, parallelId, sefariaUrl, talmudCanonical } from '../refs';
import { CompanionResolver } from '../strategies/companionCommon';
import type { BuildContext, BuildNotes } from '../strategies/strategy.interface';
import { parseToseftaRef } from '../strategies/toseftaStrategy';
import { absorbDroppedProvenance } from './provenanceAttestations';
import { contentSequence, contentWords } from './hebrewScoring';

interface RawV3Text {
  ref?: string;
  heRef?: string;
  versions?: Array<{
    language?: string;
    versionTitle?: string;
    text?: unknown;
  }>;
}

export interface ScoreResult {
  sharedContentTokens: number;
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

function fastPlainHebrew(html: string): string {
  // Fast equivalent of plainText(cleanHebrewText(html)) for Hebrew token scoring:
  // strips footnote bodies + HTML tags + entities in a single regex pass (~5x faster across 12k+ segs).
  return html
    .replace(/<sup\b[^>]*>[\s\S]*?<\/sup>\s*<i\s+class=["']footnote["'][^>]*>[\s\S]*?<\/i>/gi, ' ')
    .replace(/<i\s+class=["']footnote["'][^>]*>[\s\S]*?<\/i>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ');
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
  if (typeof txt === 'string') return [fastPlainHebrew(txt).trim()];
  if (Array.isArray(txt)) {
    return txt.map((seg) =>
      fastPlainHebrew(Array.isArray(seg) ? flattenStrings(seg).join(' ') : String(seg ?? '')).trim(),
    );
  }
  return null;
}

/** Same composite scoring formula as mine-tosefta-kifshutah.ts & audit-catalog-quality.ts. */
const cwCache = new Map<string, Set<string>>();
const seqCache = new Map<string, string[]>();
const bigramCache = new Map<string, Set<string>>();
const normTokCache = new Map<string, string[]>();

function cachedNormTokens(s: string): string[] {
  let v = normTokCache.get(s);
  if (!v) {
    v = tokenizeWords(s)
      .map((t) => t.norm)
      .filter(Boolean);
    normTokCache.set(s, v);
  }
  return v;
}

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

function cachedBigrams(s: string, seq: string[]): Set<string> {
  let v = bigramCache.get(s);
  if (!v) {
    v = new Set<string>();
    for (let i = 0; i + 1 < seq.length; i++) v.add(`${seq[i]}\0${seq[i + 1]}`);
    bigramCache.set(s, v);
  }
  return v;
}

export function scorePair(
  aText: string,
  bText: string,
  opts?: { maxSharedEarlyExit?: number; minSharedEarlyExit?: number; skipIfAtLeast10?: boolean },
): ScoreResult {
  const cleanA = aText.trim();
  const cleanB = bText.trim();
  if (!cleanA || !cleanB) {
    return { sharedContentTokens: 0, phraseWords: 0, phraseOverlap: 0, compositeScore: 0 };
  }
  const cwA = cachedContentWords(cleanA);
  const cwB = cachedContentWords(cleanB);
  let shared = 0;
  for (const w of cwA) if (cwB.has(w)) shared++;

  if (opts?.maxSharedEarlyExit !== undefined && shared >= opts.maxSharedEarlyExit) {
    return { sharedContentTokens: shared, phraseWords: 0, phraseOverlap: 0, compositeScore: Math.round(Math.min(shared, 10) * 1.5) };
  }
  if (opts?.minSharedEarlyExit !== undefined && shared < opts.minSharedEarlyExit) {
    return { sharedContentTokens: shared, phraseWords: 0, phraseOverlap: 0, compositeScore: 0 };
  }

  const seqA = cachedContentSequence(cleanA);
  const seqB = cachedContentSequence(cleanB);

  // Mathematically exact O(n+m) fast-path for exactScore < 10 check:
  // if shared >= 2 and seqA & seqB share any consecutive bigram, then pw >= 2 -> 3.5*2 + 1.5*2 = 10 (>= 10).
  if (opts?.skipIfAtLeast10 && shared >= 2 && seqA.length >= 2 && seqB.length >= 2) {
    const bgB = cachedBigrams(cleanB, seqB);
    for (let i = 0; i + 1 < seqA.length; i++) {
      if (bgB.has(`${seqA[i]}\0${seqA[i + 1]}`)) {
        return { sharedContentTokens: shared, phraseWords: 2, phraseOverlap: 0.1, compositeScore: 15 };
      }
    }
  }
  const bSeqSet = new Set(seqB);
  const anySeqOverlap = seqA.some((w) => bSeqSet.has(w));
  let pw = 0;
  let phraseOv = 0;
  if (anySeqOverlap) {
    const { common, pairs } = lcsMatch(seqA, seqB);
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
    phraseWords: pw,
    phraseOverlap: Number(phraseOv.toFixed(3)),
    compositeScore,
  };
}

function tractateIdForYerushalmiBook(book: string): TractateId | null {
  for (const id of TRACTATES) {
    if (TRACTATE_META[id].yerushalmiBook === book) return id;
  }
  return null;
}

function tractateIdForRef(ref: RefRange): TractateId | null {
  if (ref.corpus === 'bavli') return tractateIdForBookTitle(ref.book);
  if (ref.corpus === 'yerushalmi') return tractateIdForYerushalmiBook(ref.book);
  return null;
}

const TK_BOOK_TO_TRACTATE = new Map<string, TractateId>(
  TRACTATES.map((id) => [`Tosefta ${TRACTATE_META[id].bavliBook} (Lieberman)`, id]),
);

/** Offline text cache used inside buildData() — lazy & zero-overhead, reads strictly from in-memory data and raw/. */
export class BuildOfflineTextLookup {
  private readonly talmudSegCache = new Map<string, string[] | null>();
  private readonly companionSegCache = new Map<string, { segs: string[]; heRef?: string } | null>();

  constructor(
    private readonly rawDir: string,
    private readonly rawStore?: RawStore,
    private readonly berakhotSections?: Record<Talmud, Map<string, Section>>,
    private readonly snippetMap?: Map<string, ExternalSnippet>,
  ) {}

  getTalmudSegments(tractate: TractateId, talmud: Talmud, sectionId: string): string[] | null {
    const key = `${tractate}|${talmud}|${sectionId}`;
    if (this.talmudSegCache.has(key)) return this.talmudSegCache.get(key)!;

    let segs: string[] | null = null;
    if (isCuratedTractate(tractate)) {
      const sec = this.berakhotSections?.[talmud].get(sectionId);
      if (sec) segs = sec.segments.map((s) => plainText(cleanHebrewText(s.he)));
    } else {
      const slug = sectionId.replace(/:/g, '-');
      const tkFile = join(this.rawDir, 'tk-cache', tractate, 'talmud-texts', `${talmud}-${slug}.json`);
      if (existsSync(tkFile)) {
        segs = extractV3HebrewSegments(readJson<RawV3Text>(tkFile));
      }
      if (!segs && talmud === 'bavli') {
        const book = TRACTATE_META[tractate].bavliBook.replace(/ /g, '_');
        const mhFile = join(this.rawDir, 'mh-cache', `${book}-${sectionId}.json`);
        if (existsSync(mhFile)) {
          segs = extractV3HebrewSegments(readJson<RawV3Text>(mhFile));
        }
      }
    }
    this.talmudSegCache.set(key, segs);
    return segs;
  }

  getCompanionSection(corpus: 'tosefta' | 'midrash', sectionRef: string): { segs: string[]; heRef?: string } | null {
    const key = `${corpus}|${sectionRef}`;
    if (this.companionSegCache.has(key)) return this.companionSegCache.get(key)!;

    let res: { segs: string[]; heRef?: string } | null = null;

    // 1. Direct O(1) path for Lieberman Tosefta chapters in raw/tk-cache/<tractate>/tosefta-chapters/<ch>.json
    if (corpus === 'tosefta') {
      const m = sectionRef.match(/^(Tosefta .+ \(Lieberman\)) (\d+)$/);
      const tid = m ? TK_BOOK_TO_TRACTATE.get(m[1]!) : undefined;
      if (tid && m) {
        const raw = readJson<RawV3Text>(join(this.rawDir, 'tk-cache', tid, 'tosefta-chapters', `${m[2]}.json`));
        const segs = extractV3HebrewSegments(raw);
        if (segs) res = { segs, heRef: raw?.heRef };
      }
    }

    // 2. Reuse RawStore's already-cached index (raw/texts/{tosefta,midrash} + raw/ye-cache/texts)
    if (!res && this.rawStore) {
      const raw = this.rawStore.textByRef(corpus, sectionRef);
      const segs = extractV3HebrewSegments(raw as RawV3Text | null);
      if (segs) res = { segs, heRef: raw?.heRef };
    }

    this.companionSegCache.set(key, res);
    return res;
  }

  getSpanText(ref: RefRange, snippetId?: string | null): string | null {
    if (ref.corpus === 'bavli' || ref.corpus === 'yerushalmi') {
      const tid = tractateIdForRef(ref);
      if (!tid || ref.startSegment == null) return null;
      const segs = this.getTalmudSegments(tid, ref.corpus, ref.sectionId);
      if (!segs || ref.startSegment < 1 || ref.startSegment > segs.length) return null;
      const e = Math.min(ref.endSegment ?? ref.startSegment, segs.length);
      return segs.slice(ref.startSegment - 1, e).join(' ').trim() || null;
    }
    if ((ref.corpus === 'tosefta' || ref.corpus === 'midrash') && ref.startSegment != null) {
      const comp = this.getCompanionSection(ref.corpus, ref.sectionId);
      if (comp && ref.startSegment >= 1 && ref.startSegment <= comp.segs.length) {
        const e = Math.min(ref.endSegment ?? ref.startSegment, comp.segs.length);
        const txt = comp.segs.slice(ref.startSegment - 1, e).join(' ').trim();
        if (txt) return txt;
      }
    }
    if (snippetId && this.snippetMap) {
      const snip = this.snippetMap.get(snippetId);
      if (snip && snip.segments.length > 0) {
        const txt = snip.segments.map((s) => plainText(cleanHebrewText(s.he))).join(' ').trim();
        if (txt) return txt;
      }
    }
    return null;
  }

  getCompanionNeighbors(
    ref: RefRange,
    snippetId?: string | null,
  ): Array<{ delta: -1 | 1; segIndex: number; text: string; canonicalRef: string; heRef?: string }> {
    if ((ref.corpus !== 'tosefta' && ref.corpus !== 'midrash') || ref.startSegment == null) return [];
    const s = ref.startSegment;
    const e = ref.endSegment ?? s;
    if (s !== e) return [];

    const comp = this.getCompanionSection(ref.corpus, ref.sectionId);
    if (comp) {
      const out: Array<{ delta: -1 | 1; segIndex: number; text: string; canonicalRef: string; heRef?: string }> = [];
      for (const delta of [-1, 1] as const) {
        const ni = s + delta;
        if (ni >= 1 && ni <= comp.segs.length) {
          const text = comp.segs[ni - 1]!.trim();
          if (text) {
            out.push({
              delta,
              segIndex: ni,
              text,
              canonicalRef: `${ref.sectionId}:${ni}`,
              heRef: comp.heRef ? `${comp.heRef}:${hebrewNumeral(ni)}` : undefined,
            });
          }
        }
      }
      return out;
    }

    if (snippetId && this.snippetMap) {
      const snip = this.snippetMap.get(snippetId);
      if (snip && snip.segments.length === 1) {
        const out: Array<{ delta: -1 | 1; segIndex: number; text: string; canonicalRef: string; heRef?: string }> = [];
        if (snip.prevContext && !isBlank(snip.prevContext.he)) {
          out.push({
            delta: -1,
            segIndex: snip.prevContext.index,
            text: plainText(cleanHebrewText(snip.prevContext.he)),
            canonicalRef: snip.prevContext.ref,
          });
        }
        if (snip.nextContext && !isBlank(snip.nextContext.he)) {
          out.push({
            delta: 1,
            segIndex: snip.nextContext.index,
            text: plainText(cleanHebrewText(snip.nextContext.he)),
            canonicalRef: snip.nextContext.ref,
          });
        }
        return out;
      }
    }
    return [];
  }
}

// =============================================================================
// TIER 1.4: Mesoret HaShas 1-Word Intro-Header Anchor Guard
// =============================================================================

/**
 * If a single-segment Bavli anchor lands on a 1-word intro stub (<= 1 content word, e.g. "מֵיתִיבִי:")
 * in locally cached text, snaps it forward to N+1 in the same amud (or nextAmud:1 if N is the last
 * segment of the amud, e.g. Sukkah 45b:13 -> Sukkah 46a:1) when that next segment has >= 3 content words.
 * Returns null if the stub cannot be rescued (caller drops the entry cleanly).
 */
export function guardMesoratIntroAnchor(
  corpus: TalmudCorpus,
  tractate: TractateId,
  anchor: RefRange,
  lookup: BuildOfflineTextLookup,
  notes: BuildNotes,
): RefRange | null {
  if (anchor.startSegment == null || anchor.startSegment !== anchor.endSegment) return anchor;
  const segs = lookup.getTalmudSegments(tractate, 'bavli', anchor.sectionId);
  if (!segs) return anchor;
  const s = anchor.startSegment;
  if (s < 1 || s > segs.length) return anchor;
  const curText = segs[s - 1]!.trim();
  if (cachedContentWords(curText).size > 1) return anchor;

  // Determine N+1 (same amud) or nextAmud:1 (amud boundary)
  let nextSecId = anchor.sectionId;
  let nextSeg = s + 1;
  let nextText: string | null = null;

  if (nextSeg <= segs.length) {
    nextText = segs[nextSeg - 1]!.trim();
  } else {
    const amudIdx = corpus.order.indexOf(anchor.sectionId);
    if (amudIdx >= 0 && amudIdx + 1 < corpus.order.length) {
      nextSecId = corpus.order[amudIdx + 1]!;
      nextSeg = 1;
      const nextAmudSegs = lookup.getTalmudSegments(tractate, 'bavli', nextSecId);
      if (nextAmudSegs && nextAmudSegs.length >= 1) {
        nextText = nextAmudSegs[0]!.trim();
      }
    }
  }

  if (nextText && cachedContentWords(nextText).size >= 3) {
    notes.count('remediation.mesoratIntroSnapped');
    return {
      ...anchor,
      sectionId: nextSecId,
      startSegment: nextSeg,
      endSegment: nextSeg,
      canonicalRef: talmudCanonical(corpus, nextSecId, nextSeg, nextSeg),
    };
  }

  notes.count('remediation.mesoratIntroDropped');
  return null;
}

// =============================================================================
// TIER 1.2: Adjacent ±1 Standard-vs-Lieberman Tosefta Deduplication (D-016)
// =============================================================================

function parseToseftaDetail(ref: string): { tractate: string; lieberman: boolean; chapter: number; halakha: number | null } | null {
  const base = parseToseftaRef(ref);
  if (!base) return null;
  const hm = ref.match(/^Tosefta .+? (?:\(Lieberman\) )?\d+:(\d+)/);
  return { ...base, halakha: hm ? Number(hm[1]) : null };
}

/**
 * Collapses adjacent (±1 segment) Standard-vs-Lieberman Tosefta entries in the same section
 * pointing to the exact same (tractate, chapter, halakhah):
 *   - Prefer 'tosefta-kifshutah' Lieberman when one side is TK;
 *   - When both sides are baseline, prefer higher lexical alignment score (Lieberman on a tie).
 */
export function deduplicateAdjacentToseftaEditions(
  entries: ParallelEntry[],
  lookup: BuildOfflineTextLookup,
  notes: BuildNotes,
): ParallelEntry[] {
  type Item = {
    idx: number;
    entry: ParallelEntry;
    detail: { tractate: string; lieberman: boolean; chapter: number; halakha: number };
    seg: number;
  };

  const groups = new Map<string, Item[]>();
  for (let idx = 0; idx < entries.length; idx++) {
    const entry = entries[idx]!;
    if (entry.category !== 'tosefta' || entry.sourceRef.startSegment == null) continue;
    const d = parseToseftaDetail(entry.targetRef.canonicalRef);
    if (!d || d.halakha == null) continue;
    const key = `${entry.sourceRef.corpus}|${entry.sourceRef.book}|${entry.sourceRef.sectionId}|${d.tractate}|${d.chapter}|${d.halakha}`;
    const arr = groups.get(key) ?? [];
    arr.push({ idx, entry, detail: { ...d, halakha: d.halakha }, seg: entry.sourceRef.startSegment });
    groups.set(key, arr);
  }

  const dropped = new Set<number>();

  for (const items of groups.values()) {
    if (items.length < 2) continue;
    // Sort deterministically by segment then canonicalRef
    items.sort((a, b) => a.seg - b.seg || a.entry.targetRef.canonicalRef.localeCompare(b.entry.targetRef.canonicalRef, 'en'));

    for (let i = 0; i < items.length; i++) {
      const a = items[i]!;
      if (dropped.has(a.idx)) continue;
      for (let j = i + 1; j < items.length; j++) {
        const b = items[j]!;
        if (dropped.has(b.idx)) continue;
        if (Math.abs(a.seg - b.seg) !== 1) continue;
        if (a.detail.lieberman === b.detail.lieberman) continue;

        const aIsTk = a.entry.provenance === 'tosefta-kifshutah';
        const bIsTk = b.entry.provenance === 'tosefta-kifshutah';
        let dropItem: Item;

        if (aIsTk && !bIsTk) {
          dropItem = b;
        } else if (bIsTk && !aIsTk) {
          dropItem = a;
        } else {
          const aSrc = lookup.getSpanText(a.entry.sourceRef);
          const aTgt = lookup.getSpanText(a.entry.targetRef, a.entry.snippetId);
          const bSrc = lookup.getSpanText(b.entry.sourceRef);
          const bTgt = lookup.getSpanText(b.entry.targetRef, b.entry.snippetId);
          const aScore = aSrc && aTgt ? scorePair(aSrc, aTgt).compositeScore : -1;
          const bScore = bSrc && bTgt ? scorePair(bSrc, bTgt).compositeScore : -1;
          if (aScore > bScore) {
            dropItem = b;
          } else if (bScore > aScore) {
            dropItem = a;
          } else {
            // Tie (or text uncached): prefer Lieberman per D-034 Step 1.2
            dropItem = a.detail.lieberman ? b : a;
          }
        }

        const keepItem = dropItem === a ? b : a;
        absorbDroppedProvenance(keepItem.entry, dropItem.entry);
        dropped.add(dropItem.idx);
        notes.count('remediation.toseftaAdjacentEditionDeduped');
      }
    }
  }

  return dropped.size === 0 ? entries : entries.filter((_, i) => !dropped.has(i));
}

// =============================================================================
// TIER 2: Strictly Gated ±1 Baseline Snap-Rescue Pass
// =============================================================================

const SNAP_MAX_EXACT_SCORE = 9; // exactScore < 10
const SNAP_MIN_JUMP = 40; // adjustedScore - exactScore >= 40
const SNAP_MIN_ADJUSTED_SCORE = 55; // adjustedScore >= 55
const SNAP_MIN_PHRASE_WORDS = 4; // phraseWords >= 4
const SNAP_MIN_SHARED_TOKENS = 3; // sharedContentTokens >= 3
const SNAP_MAX_SPAN_LEN = 3; // narrow-span <= 3 segments

export interface SnapRescueParams {
  berakhotEntries: ParallelEntry[];
  liveEntries: ParallelEntry[];
  ctx: BuildContext;
  berakhotHadran: ReadonlySet<string>;
  liveBundles: Map<TractateId, LiveTractateBundle>;
  snippetMap: Map<string, ExternalSnippet>;
  lookup: BuildOfflineTextLookup;
  notes: BuildNotes;
}

function isBaseline(e: ParallelEntry): boolean {
  return !e.provenance || e.provenance === 'sefaria';
}

function spanLen(r: RefRange): number {
  if (r.startSegment == null) return 999;
  return (r.endSegment ?? r.startSegment) - r.startSegment + 1;
}

/**
 * Strictly gated ±1 snap-rescue pass across all 8 catalog tractates (D-034 Step 2).
 * Mutates nothing in place — returns updated arrays & populates snippetMap for any newly
 * synthesized curated Berakhot companion snippets.
 */
export function applyGatedSnapRescue(params: SnapRescueParams): {
  berakhotEntries: ParallelEntry[];
  liveEntries: ParallelEntry[];
} {
  const {
    berakhotEntries,
    liveEntries,
    ctx,
    berakhotHadran,
    liveBundles,
    snippetMap,
    lookup,
    notes,
  } = params;

  // Clone arrays/entries so updates are clean and atomic.
  const all: Array<{ pool: 'berakhot' | 'live'; entry: ParallelEntry }> = [
    ...berakhotEntries.map((e) => ({
      pool: 'berakhot' as const,
      entry: { ...e, ...(e.alsoAttestedBy ? { alsoAttestedBy: e.alsoAttestedBy.map((x) => ({ ...x })) } : {}) },
    })),
    ...liveEntries.map((e) => ({
      pool: 'live' as const,
      entry: { ...e, ...(e.alsoAttestedBy ? { alsoAttestedBy: e.alsoAttestedBy.map((x) => ({ ...x })) } : {}) },
    })),
  ];

  // Index existing (sourceRef, targetRef, category) tuples for collision guard,
  // and Yerushalmi sections where :1 is covered by shared-mishnah (Mishnah-boundary guard).
  const existingKeys = new Set<string>();
  const jtMishnahCovered = new Set<string>(); // "Jerusalem Talmud <Book>|<sectionId>"
  const existingToseftaEditions = new Map<string, Set<boolean>>(); // "corpus|book|sectionId|seg|tosTract|ch" -> Set<lieberman>

  const keyOf = (srcRef: string, tgtRef: string, cat: string) => `${srcRef}|${tgtRef}|${cat}`;
  const tosKey = (e: ParallelEntry, seg: number, d: { tractate: string; chapter: number }) =>
    `${e.sourceRef.corpus}|${e.sourceRef.book}|${e.sourceRef.sectionId}|${seg}|${d.tractate}|${d.chapter}`;

  for (const { entry } of all) {
    existingKeys.add(keyOf(entry.sourceRef.canonicalRef, entry.targetRef.canonicalRef, entry.category));
    if (entry.category === 'shared-mishnah') {
      if (entry.sourceRef.corpus === 'yerushalmi' && (entry.sourceRef.startSegment ?? 99) <= 1) {
        jtMishnahCovered.add(`${entry.sourceRef.book}|${entry.sourceRef.sectionId}`);
      }
      if (entry.targetRef.corpus === 'yerushalmi' && (entry.targetRef.startSegment ?? 99) <= 1) {
        jtMishnahCovered.add(`${entry.targetRef.book}|${entry.targetRef.sectionId}`);
      }
    }
    if (entry.category === 'tosefta' && entry.sourceRef.startSegment != null) {
      const d = parseToseftaDetail(entry.targetRef.canonicalRef);
      if (d) {
        const k = tosKey(entry, entry.sourceRef.startSegment, d);
        const set = existingToseftaEditions.get(k) ?? new Set<boolean>();
        set.add(d.lieberman);
        existingToseftaEditions.set(k, set);
      }
    }
  }

  const byId = new Map<string, (typeof all)[number]>();
  for (const item of all) byId.set(item.entry.id, item);

  const isHadranSeg = (ref: RefRange, seg: number): boolean => {
    const tid = tractateIdForRef(ref);
    if (!tid) return false;
    const id = `${ref.book} ${ref.sectionId}:${seg}`;
    if (isCuratedTractate(tid)) return berakhotHadran.has(id);
    return liveBundles.get(tid)?.hadranLines.has(id) ?? false;
  };

  const corpusForRef = (ref: RefRange): TalmudCorpus | null => {
    if (ref.corpus !== 'bavli' && ref.corpus !== 'yerushalmi') return null;
    const tid = tractateIdForRef(ref);
    if (!tid) return null;
    if (isCuratedTractate(tid)) return ctx[ref.corpus];
    return liveBundles.get(tid)?.[ref.corpus] ?? null;
  };

  const toseftaResolver = new CompanionResolver(ctx, 'tosefta');
  const midrashResolver = new CompanionResolver(ctx, 'midrash');

  // Helper: check Mishnah-boundary gate (never snap a direct-talmud JT endpoint :2 -> :1 if shared-mishnah covers :1)
  const violatesMishnahBoundary = (cat: ParallelEntry['category'], ref: RefRange, newSeg: number): boolean => {
    if (cat !== 'direct-talmud') return false;
    if (ref.corpus !== 'yerushalmi') return false;
    return ref.startSegment === 2 && newSeg === 1 && jtMishnahCovered.has(`${ref.book}|${ref.sectionId}`);
  };

  const processedPairs = new Set<string>();

  for (const item of all) {
    const e = item.entry;
    if (!isBaseline(e)) continue;
    if (e.category === 'shared-mishnah') continue; // Mishnah spans are structured via Mishnah links, not snapped
    if (spanLen(e.sourceRef) > SNAP_MAX_SPAN_LEN) continue;

    // ---- Case A: Bidirectional direct-talmud pair (update both directions atomically!) ----
    if (e.category === 'direct-talmud' && e.reverseId) {
      const revItem = byId.get(e.reverseId);
      if (!revItem || revItem.entry.reverseId !== e.id || !isBaseline(revItem.entry)) continue;
      if (spanLen(e.targetRef) > SNAP_MAX_SPAN_LEN) continue;

      const pairKey = [e.id, revItem.entry.id].sort().join('<>');
      if (processedPairs.has(pairKey)) continue;
      processedPairs.add(pairKey);

      const fwd = e;
      const rev = revItem.entry;

      const aText = lookup.getSpanText(fwd.sourceRef);
      const bText = lookup.getSpanText(fwd.targetRef);
      if (!aText || !bText) continue;

      const exact = scorePair(aText, bText, { maxSharedEarlyExit: 7, skipIfAtLeast10: true });
      if (exact.compositeScore > SNAP_MAX_EXACT_SCORE) continue;

      type PairMove = {
        which: 'A' | 'B';
        newSeg: number;
        score: ScoreResult;
        newRef: RefRange;
      };
      let bestMove: PairMove | null = null;

      // Try snapping A (fwd.sourceRef) by ±1 if A is single-segment
      if (fwd.sourceRef.startSegment != null && fwd.sourceRef.startSegment === fwd.sourceRef.endSegment) {
        const tidA = tractateIdForRef(fwd.sourceRef);
        const corpA = corpusForRef(fwd.sourceRef);
        const segsA = tidA && (fwd.sourceRef.corpus === 'bavli' || fwd.sourceRef.corpus === 'yerushalmi')
          ? lookup.getTalmudSegments(tidA, fwd.sourceRef.corpus, fwd.sourceRef.sectionId)
          : null;
        if (corpA && segsA) {
          for (const d of [-1, 1] as const) {
            const ns = fwd.sourceRef.startSegment + d;
            if (ns < 1 || ns > segsA.length) continue;
            if (isHadranSeg(fwd.sourceRef, ns)) continue;
            if (violatesMishnahBoundary('direct-talmud', fwd.sourceRef, ns)) continue;
            const nText = segsA[ns - 1]!.trim();
            if (!nText) continue;
            const sc = scorePair(nText, bText, { minSharedEarlyExit: SNAP_MIN_SHARED_TOKENS });
            if (
              sc.compositeScore - exact.compositeScore >= SNAP_MIN_JUMP &&
              sc.compositeScore >= SNAP_MIN_ADJUSTED_SCORE &&
              sc.phraseWords >= SNAP_MIN_PHRASE_WORDS &&
              sc.sharedContentTokens >= SNAP_MIN_SHARED_TOKENS
            ) {
              const newRef: RefRange = {
                ...fwd.sourceRef,
                startSegment: ns,
                endSegment: ns,
                canonicalRef: talmudCanonical(corpA, fwd.sourceRef.sectionId, ns, ns),
              };
              const fwdCollides = existingKeys.has(keyOf(newRef.canonicalRef, fwd.targetRef.canonicalRef, 'direct-talmud'));
              const revCollides = existingKeys.has(keyOf(rev.sourceRef.canonicalRef, newRef.canonicalRef, 'direct-talmud'));
              if (!fwdCollides && !revCollides && (!bestMove || sc.compositeScore > bestMove.score.compositeScore)) {
                bestMove = { which: 'A', newSeg: ns, score: sc, newRef };
              }
            }
          }
        }
      }

      // Try snapping B (fwd.targetRef) by ±1 if B is single-segment
      if (fwd.targetRef.startSegment != null && fwd.targetRef.startSegment === fwd.targetRef.endSegment) {
        const tidB = tractateIdForRef(fwd.targetRef);
        const corpB = corpusForRef(fwd.targetRef);
        const segsB = tidB && (fwd.targetRef.corpus === 'bavli' || fwd.targetRef.corpus === 'yerushalmi')
          ? lookup.getTalmudSegments(tidB, fwd.targetRef.corpus, fwd.targetRef.sectionId)
          : null;
        if (corpB && segsB) {
          for (const d of [-1, 1] as const) {
            const ns = fwd.targetRef.startSegment + d;
            if (ns < 1 || ns > segsB.length) continue;
            if (isHadranSeg(fwd.targetRef, ns)) continue;
            if (violatesMishnahBoundary('direct-talmud', fwd.targetRef, ns)) continue;
            const nText = segsB[ns - 1]!.trim();
            if (!nText) continue;
            const sc = scorePair(aText, nText, { minSharedEarlyExit: SNAP_MIN_SHARED_TOKENS });
            if (
              sc.compositeScore - exact.compositeScore >= SNAP_MIN_JUMP &&
              sc.compositeScore >= SNAP_MIN_ADJUSTED_SCORE &&
              sc.phraseWords >= SNAP_MIN_PHRASE_WORDS &&
              sc.sharedContentTokens >= SNAP_MIN_SHARED_TOKENS
            ) {
              const newRef: RefRange = {
                ...fwd.targetRef,
                startSegment: ns,
                endSegment: ns,
                canonicalRef: talmudCanonical(corpB, fwd.targetRef.sectionId, ns, ns),
              };
              const fwdCollides = existingKeys.has(keyOf(fwd.sourceRef.canonicalRef, newRef.canonicalRef, 'direct-talmud'));
              const revCollides = existingKeys.has(keyOf(newRef.canonicalRef, rev.targetRef.canonicalRef, 'direct-talmud'));
              if (!fwdCollides && !revCollides && (!bestMove || sc.compositeScore > bestMove.score.compositeScore)) {
                bestMove = { which: 'B', newSeg: ns, score: sc, newRef };
              }
            }
          }
        }
      }

      if (bestMove) {
        // Also ensure no third entry in the whole catalog holds a dangling reverseId to old fwd.id or rev.id
        const oldFwdId = fwd.id;
        const oldRevId = rev.id;
        const hasExternalPointer = all.some(
          (x) =>
            x.entry !== fwd &&
            x.entry !== rev &&
            (x.entry.reverseId === oldFwdId || x.entry.reverseId === oldRevId),
        );
        if (hasExternalPointer) continue;

        existingKeys.delete(keyOf(fwd.sourceRef.canonicalRef, fwd.targetRef.canonicalRef, 'direct-talmud'));
        existingKeys.delete(keyOf(rev.sourceRef.canonicalRef, rev.targetRef.canonicalRef, 'direct-talmud'));

        const newA = bestMove.which === 'A' ? bestMove.newRef : fwd.sourceRef;
        const newB = bestMove.which === 'B' ? bestMove.newRef : fwd.targetRef;
        const newFwdId = parallelId(newA, newB);
        const newRevId = parallelId(newB, newA);

        fwd.sourceRef = newA;
        fwd.targetRef = newB;
        fwd.id = newFwdId;
        fwd.reverseId = newRevId;
        fwd.sefariaUrl = sefariaUrl(newB.canonicalRef);

        rev.sourceRef = newB;
        rev.targetRef = newA;
        rev.id = newRevId;
        rev.reverseId = newFwdId;
        rev.sefariaUrl = sefariaUrl(newA.canonicalRef);

        existingKeys.add(keyOf(fwd.sourceRef.canonicalRef, fwd.targetRef.canonicalRef, 'direct-talmud'));
        existingKeys.add(keyOf(rev.sourceRef.canonicalRef, rev.targetRef.canonicalRef, 'direct-talmud'));
        notes.count('remediation.snapRescueDirectTalmudPairs');
      }
      continue;
    }

    // ---- Case B: Companion entries (tosefta / midrash) ----
    if (e.category !== 'tosefta' && e.category !== 'midrash') continue;
    if (e.targetRef.startSegment != null && spanLen(e.targetRef) > SNAP_MAX_SPAN_LEN) continue;

    const srcText = lookup.getSpanText(e.sourceRef);
    const tgtText = lookup.getSpanText(e.targetRef, e.snippetId);
    if (!srcText || !tgtText) continue;

    const exact = scorePair(srcText, tgtText, { maxSharedEarlyExit: 7, skipIfAtLeast10: true });
    if (exact.compositeScore > SNAP_MAX_EXACT_SCORE) continue;

    type CompMove =
      | { side: 'source'; score: ScoreResult; newSrc: RefRange }
      | { side: 'target'; score: ScoreResult; newTgt: RefRange; newSnippet?: ExternalSnippet };
    let bestMove: CompMove | null = null;

    // Try source-side ±1 if source is single-segment
    if (e.sourceRef.startSegment != null && e.sourceRef.startSegment === e.sourceRef.endSegment) {
      const tid = tractateIdForRef(e.sourceRef);
      const corp = corpusForRef(e.sourceRef);
      const segs =
        tid && (e.sourceRef.corpus === 'bavli' || e.sourceRef.corpus === 'yerushalmi')
          ? lookup.getTalmudSegments(tid, e.sourceRef.corpus, e.sourceRef.sectionId)
          : null;
      if (corp && segs) {
        for (const d of [-1, 1] as const) {
          const ns = e.sourceRef.startSegment + d;
          if (ns < 1 || ns > segs.length) continue;
          if (isHadranSeg(e.sourceRef, ns)) continue;
          const nText = segs[ns - 1]!.trim();
          if (!nText) continue;
          const sc = scorePair(nText, tgtText, { minSharedEarlyExit: SNAP_MIN_SHARED_TOKENS });
          if (
            sc.compositeScore - exact.compositeScore >= SNAP_MIN_JUMP &&
            sc.compositeScore >= SNAP_MIN_ADJUSTED_SCORE &&
            sc.phraseWords >= SNAP_MIN_PHRASE_WORDS &&
            sc.sharedContentTokens >= SNAP_MIN_SHARED_TOKENS
          ) {
            const newSrc: RefRange = {
              ...e.sourceRef,
              startSegment: ns,
              endSegment: ns,
              canonicalRef: talmudCanonical(corp, e.sourceRef.sectionId, ns, ns),
            };
            if (existingKeys.has(keyOf(newSrc.canonicalRef, e.targetRef.canonicalRef, e.category))) continue;
            // D-016 guard: never snap a Tosefta entry onto a segment holding the OTHER edition for the same chapter
            if (e.category === 'tosefta') {
              const td = parseToseftaDetail(e.targetRef.canonicalRef);
              if (td) {
                const eds = existingToseftaEditions.get(tosKey(e, ns, td));
                if (eds && eds.has(!td.lieberman)) continue;
              }
            }
            if (!bestMove || sc.compositeScore > bestMove.score.compositeScore) {
              bestMove = { side: 'source', score: sc, newSrc };
            }
          }
        }
      }
    }

    // Try target-side ±1 if target is single-segment
    for (const nb of lookup.getCompanionNeighbors(e.targetRef, e.snippetId)) {
      const sc = scorePair(srcText, nb.text, { minSharedEarlyExit: SNAP_MIN_SHARED_TOKENS });
      if (
        sc.compositeScore - exact.compositeScore >= SNAP_MIN_JUMP &&
        sc.compositeScore >= SNAP_MIN_ADJUSTED_SCORE &&
        sc.phraseWords >= SNAP_MIN_PHRASE_WORDS &&
        sc.sharedContentTokens >= SNAP_MIN_SHARED_TOKENS
      ) {
        if (existingKeys.has(keyOf(e.sourceRef.canonicalRef, nb.canonicalRef, e.category))) continue;

        let updatedHeRef = nb.heRef;
        if (!updatedHeRef && e.targetRef.heRef) {
          const m = e.targetRef.heRef.match(/^(.*):[א-ת׳״]+$/);
          updatedHeRef = m ? `${m[1]}:${hebrewNumeral(nb.segIndex)}` : undefined;
        }
        let newTgt: RefRange = {
          ...e.targetRef,
          startSegment: nb.segIndex,
          endSegment: nb.segIndex,
          canonicalRef: nb.canonicalRef,
          ...(updatedHeRef ? { heRef: updatedHeRef } : { heRef: undefined }),
        };
        if (newTgt.heRef === undefined) delete newTgt.heRef;
        let newSnippet: ExternalSnippet | undefined;

        // Curated Berakhot invariant: target static snippet MUST exist or be deterministically synthesizable offline!
        if (item.pool === 'berakhot') {
          const existingSnip = snippetMap.get(nb.canonicalRef);
          if (existingSnip) {
            newSnippet = existingSnip;
          } else {
            const resolver = e.category === 'tosefta' ? toseftaResolver : midrashResolver;
            const resolved = resolver.resolve(nb.canonicalRef, e.targetRef.book);
            if (resolved.ok) {
              newSnippet = resolved.snippet;
              newTgt = resolved.target;
            } else if (e.category === 'tosefta' && nb.canonicalRef.startsWith('Tosefta Berakhot (Lieberman) ')) {
              const m = nb.canonicalRef.match(/ (\d+):(\d+)$/);
              const ch = m ? Number(m[1]) : 0;
              const hal = m ? Number(m[2]) : 0;
              const tkSnip = ch >= 1 && hal >= 1 ? buildStaticToseftaSnippet(ctx.raw.rawDir, 'berakhot', ch, hal) : null;
              if (tkSnip) {
                newSnippet = tkSnip;
              } else {
                continue; // cannot synthesize static snippet -> skip snap
              }
            } else {
              continue; // cannot synthesize static snippet -> skip snap
            }
          }
        }

        if (!bestMove || sc.compositeScore > bestMove.score.compositeScore) {
          bestMove = { side: 'target', score: sc, newTgt, newSnippet };
        }
      }
    }

    if (bestMove) {
      existingKeys.delete(keyOf(e.sourceRef.canonicalRef, e.targetRef.canonicalRef, e.category));
      if (bestMove.side === 'source') {
        e.sourceRef = bestMove.newSrc;
        e.id = parallelId(e.sourceRef, e.targetRef);
        notes.count('remediation.snapRescueCompanionSource');
      } else {
        e.targetRef = bestMove.newTgt;
        e.id = parallelId(e.sourceRef, e.targetRef);
        e.snippetId = bestMove.newTgt.canonicalRef;
        e.sefariaUrl = sefariaUrl(bestMove.newTgt.canonicalRef);
        if (bestMove.newSnippet) snippetMap.set(bestMove.newSnippet.snippetId, bestMove.newSnippet);
        notes.count('remediation.snapRescueCompanionTarget');
      }
      existingKeys.add(keyOf(e.sourceRef.canonicalRef, e.targetRef.canonicalRef, e.category));
    }
  }

  return {
    berakhotEntries: all.filter((x) => x.pool === 'berakhot').map((x) => x.entry),
    liveEntries: all.filter((x) => x.pool === 'live').map((x) => x.entry),
  };
}

// =============================================================================
// D-086, D-091: Reviewed ±1 Baseline Tosefta Corrections
// =============================================================================

/**
 * Off-by-one Sefaria links to the Tosefta that the strict gate above leaves alone, because the wrong halakhah shares a few
 * words with the passage. Each one was read against both halakhot. The link keeps its source, so this is a correction of a
 * baseline link and not a new Tosefta target (D-052).
 */
export interface ReviewedToseftaSnap {
  talmud: string;
  from: string;
  to: string;
  /**
   * The words of the case in each text, for a passage that is too long or too short for the score. They must be in the text,
   * and the words of the Tosefta must not be in the halakhah that the link leaves.
   */
  quote?: { talmud: string; tosefta: string };
}

export const REVIEWED_TOSEFTA_SNAPS: readonly ReviewedToseftaSnap[] = [
  {
    talmud: 'Jerusalem Talmud Berakhot 1:2:6',
    from: 'Tosefta Berakhot (Lieberman) 1:3',
    to: 'Tosefta Berakhot (Lieberman) 1:2',
  },
  // D-091: the half dried fig is 9:10, not 9:11 (the shears).
  {
    talmud: 'Jerusalem Talmud Shabbat 1:1:2',
    from: 'Tosefta Shabbat (Lieberman) 9:11',
    to: 'Tosefta Shabbat (Lieberman) 9:10',
    quote: { talmud: 'והוציא חצי גרוגרת חייב', tosefta: 'והוציא כחצי גרוגרת' },
  },
  {
    talmud: 'Jerusalem Talmud Shabbat 1:1:7',
    from: 'Tosefta Shabbat (Lieberman) 9:11',
    to: 'Tosefta Shabbat (Lieberman) 9:10',
    quote: { talmud: 'אם העבירו דרך עליה חייב ואם לאו פטור', tosefta: 'אם העבירן דרך עליו חייב ואם לאו פטור' },
  },
  {
    talmud: 'Jerusalem Talmud Shabbat 1:1:9',
    from: 'Tosefta Shabbat (Lieberman) 9:11',
    to: 'Tosefta Shabbat (Lieberman) 9:10',
    quote: { talmud: 'הוציא חצי גרוגרת והניחה וחזר והוציא חצי גרוגרת', tosefta: 'הוציא כחצי גרוגרת וחזר והוציא כחצי גרוגרת' },
  },
  // D-091: laundering and wringing are 9:17, not 9:18 (sorting and grinding).
  {
    talmud: 'Jerusalem Talmud Shabbat 7:2:44',
    from: 'Tosefta Shabbat (Lieberman) 9:18',
    to: 'Tosefta Shabbat (Lieberman) 9:17',
    quote: { talmud: 'והסוחט והמכבס מלאכה אחת היא', tosefta: 'המכבס והסוחט מלאכה אחת' },
  },
];

export class ReviewedSnapError extends Error {}

const letters = (s: string) => s.replace(/[^א-ת\s]/g, '').replace(/\s+/g, ' ').trim();
const hasWords = (text: string, quote: string) => ` ${letters(text)} `.includes(` ${letters(quote)} `);

/** Applies the rows of REVIEWED_TOSEFTA_SNAPS for the curated tractate (Berakhot) or for the live ones. The build fails if a row matches no link, or if the new halakhah does not fit clearly better. */
export function applyReviewedToseftaSnaps(
  entries: ParallelEntry[],
  opts: { ctx: BuildContext; snippetMap: Map<string, ExternalSnippet>; lookup: BuildOfflineTextLookup; notes: BuildNotes; curated: boolean },
): ParallelEntry[] {
  const { ctx, snippetMap, lookup, notes, curated } = opts;
  const resolver = new CompanionResolver(ctx, 'tosefta');
  const moved = new Map<ParallelEntry, ParallelEntry>();
  for (const { talmud, from, to, quote } of REVIEWED_TOSEFTA_SNAPS.filter((r) => /^(Jerusalem Talmud )?Berakhot /.test(r.talmud) === curated)) {
    const name = `${talmud} -> ${from}`;
    const at = (target: string) => entries.filter((e) => e.sourceRef.canonicalRef === talmud && e.targetRef.canonicalRef === target);
    const [entry, ...more] = at(from);
    if (!entry || more.length > 0 || !isBaseline(entry)) throw new ReviewedSnapError(`${name} is not one baseline link`);
    if (at(to).length > 0) throw new ReviewedSnapError(`${talmud} -> ${to} is already linked`);
    let target: RefRange;
    if (curated) {
      const resolved = resolver.resolve(to, entry.targetRef.book);
      if (!resolved.ok) throw new ReviewedSnapError(`${to} has no cached text`);
      target = resolved.target;
      if (!snippetMap.has(resolved.snippet.snippetId)) snippetMap.set(resolved.snippet.snippetId, resolved.snippet);
    } else {
      // A live link has no static snippet; the reader loads the halakhah when the link is opened.
      const next = lookup.getCompanionNeighbors(entry.targetRef).find((n) => n.canonicalRef === to);
      if (!next) throw new ReviewedSnapError(`${to} has no cached text`);
      target = { ...entry.targetRef, startSegment: next.segIndex, endSegment: next.segIndex, canonicalRef: to, heRef: next.heRef };
    }
    if (target.sectionId !== entry.targetRef.sectionId || Math.abs(target.startSegment! - entry.targetRef.startSegment!) !== 1) {
      throw new ReviewedSnapError(`${name}: ${to} is not the next halakhah`);
    }
    const text = lookup.getSpanText(entry.sourceRef)!;
    const before = scorePair(text, lookup.getSpanText(entry.targetRef, entry.snippetId)!);
    const after = scorePair(text, lookup.getSpanText(target, to)!);
    const quoted =
      !!quote &&
      hasWords(text, quote.talmud) &&
      hasWords(lookup.getSpanText(target, to)!, quote.tosefta) &&
      !hasWords(lookup.getSpanText(entry.targetRef, entry.snippetId)!, quote.tosefta) &&
      after.compositeScore > before.compositeScore;
    if (!quoted && (after.compositeScore < SNAP_MIN_ADJUSTED_SCORE || after.compositeScore - before.compositeScore < SNAP_MIN_JUMP || after.phraseWords < SNAP_MIN_PHRASE_WORDS)) {
      throw new ReviewedSnapError(`${name}: ${to} does not fit clearly better (${before.compositeScore} -> ${after.compositeScore})`);
    }
    moved.set(entry, {
      ...entry,
      id: parallelId(entry.sourceRef, target),
      targetRef: target,
      snippetId: to,
      sefariaUrl: sefariaUrl(target.canonicalRef),
    });
    notes.count('remediation.reviewedToseftaSnaps');
  }
  return entries.map((e) => moved.get(e) ?? e);
}

// =============================================================================
// D-039: Conservative Build-Time Split-Baraita ±1 Span Expansion
// =============================================================================

const EXPAND_MAX_SPAN_LEN = 2; // only narrow (<= 2 seg) baseline companion entries
const EXPAND_MIN_ADJ_CW = 4; // adjacent segment must be substantive (>= 4 content words)
const EXPAND_MIN_CUR_SHARED = 3; // current span must already match target (>= 3 CW)
const EXPAND_MIN_NEW_SHARED = 3; // adjacent segment must add >= 3 new CW from unmatched target portion
const EXPAND_MIN_NEW_PHRASE_CW = 2; // >= 2 new CW inside contiguous >=2-word phrase runs with target
const EXPAND_MIN_ADJ_PRECISION = 0.3; // adjacent segment cannot be mostly unrelated Gemara shakla v'tarya
const EXPAND_MIN_COVERAGE_GAIN = 0.08; // meaningful increase in target content-word coverage

export interface SpanExpansionEval {
  expand: boolean;
  newSharedCw: number;
  newPhraseCw: number;
  adjPrecision: number;
  coverageGain: number;
}

/**
 * Pure gating predicate for D-039 split-baraita ±1 span expansion.
 * Evaluates whether adding an adjacent primary segment `adjText` to an already-matching span
 * `curSrcText` captures a genuinely split portion of companion baraita `tgtText`.
 */
export function evaluateSpanExpansion(curSrcText: string, adjText: string, tgtText: string): SpanExpansionEval {
  const empty: SpanExpansionEval = { expand: false, newSharedCw: 0, newPhraseCw: 0, adjPrecision: 0, coverageGain: 0 };
  const curClean = curSrcText.trim();
  const adjClean = adjText.trim();
  const tgtClean = tgtText.trim();
  if (!curClean || !adjClean || !tgtClean) return empty;

  const curCw = cachedContentWords(curClean);
  const adjCw = cachedContentWords(adjClean);
  const tgtCw = cachedContentWords(tgtClean);
  if (adjCw.size < EXPAND_MIN_ADJ_CW || tgtCw.size < 4) return empty;

  let curShared = 0;
  for (const w of curCw) if (tgtCw.has(w)) curShared++;
  if (curShared < EXPAND_MIN_CUR_SHARED) return empty;

  const newSharedSet = new Set<string>();
  let adjSharedTotal = 0;
  for (const w of adjCw) {
    if (tgtCw.has(w)) {
      adjSharedTotal++;
      if (!curCw.has(w)) newSharedSet.add(w);
    }
  }
  const adjPrecision = adjSharedTotal / adjCw.size;
  const coverageGain = newSharedSet.size / tgtCw.size;
  if (
    newSharedSet.size < EXPAND_MIN_NEW_SHARED ||
    adjPrecision < EXPAND_MIN_ADJ_PRECISION ||
    coverageGain < EXPAND_MIN_COVERAGE_GAIN
  ) {
    return {
      expand: false,
      newSharedCw: newSharedSet.size,
      newPhraseCw: 0,
      adjPrecision: Number(adjPrecision.toFixed(3)),
      coverageGain: Number(coverageGain.toFixed(3)),
    };
  }

  // Contiguous phrase anchor check between adjText and tgtText (full normalized tokens so
  // tanna-attribution openings like "רבי יוסי ברבי יהודה אומר" count as real baraita phrases).
  const adjNorms = cachedNormTokens(adjClean);
  const tgtNorms = cachedNormTokens(tgtClean);
  const { pairs } = lcsMatch(adjNorms, tgtNorms);
  const newInContiguousRuns = new Set<string>();
  for (let k = 0; k < pairs.length; k++) {
    const [ai, bj] = pairs[k]!;
    const prevAdj = k > 0 && pairs[k - 1]![0] === ai - 1 && pairs[k - 1]![1] === bj - 1;
    const nextAdj = k + 1 < pairs.length && pairs[k + 1]![0] === ai + 1 && pairs[k + 1]![1] === bj + 1;
    if ((prevAdj || nextAdj) && newSharedSet.has(adjNorms[ai]!)) {
      newInContiguousRuns.add(adjNorms[ai]!);
    }
  }

  const expand = newInContiguousRuns.size >= EXPAND_MIN_NEW_PHRASE_CW;
  return {
    expand,
    newSharedCw: newSharedSet.size,
    newPhraseCw: newInContiguousRuns.size,
    adjPrecision: Number(adjPrecision.toFixed(3)),
    coverageGain: Number(coverageGain.toFixed(3)),
  };
}

export interface SpanExpansionParams {
  berakhotEntries: ParallelEntry[];
  liveEntries: ParallelEntry[];
  ctx: BuildContext;
  berakhotHadran: ReadonlySet<string>;
  berakhotMishnahLines: ReadonlySet<string>;
  liveBundles: Map<TractateId, LiveTractateBundle>;
  lookup: BuildOfflineTextLookup;
  notes: BuildNotes;
}

/**
 * Offline, zero-network ±1 span expansion for split multi-segment companion baraitot (D-039).
 * Expands narrow (<= 2 seg) baseline `tosefta`/`midrash` entries by 1 segment (`start - 1` or
 * `end + 1`) when both primary and companion texts are cached offline and `evaluateSpanExpansion`
 * passes all gates without colliding with Mishnah, Hadran, existing parallels, or D-016 editions.
 */
export function applyGatedSpanExpansion(params: SpanExpansionParams): {
  berakhotEntries: ParallelEntry[];
  liveEntries: ParallelEntry[];
  expandedDetails: Array<{ before: string; after: string; target: string; eval: SpanExpansionEval }>;
} {
  const {
    berakhotEntries,
    liveEntries,
    ctx,
    berakhotHadran,
    berakhotMishnahLines,
    liveBundles,
    lookup,
    notes,
  } = params;

  const all: Array<{ pool: 'berakhot' | 'live'; entry: ParallelEntry }> = [
    ...berakhotEntries.map((e) => ({
      pool: 'berakhot' as const,
      entry: { ...e, ...(e.alsoAttestedBy ? { alsoAttestedBy: e.alsoAttestedBy.map((x) => ({ ...x })) } : {}) },
    })),
    ...liveEntries.map((e) => ({
      pool: 'live' as const,
      entry: { ...e, ...(e.alsoAttestedBy ? { alsoAttestedBy: e.alsoAttestedBy.map((x) => ({ ...x })) } : {}) },
    })),
  ];

  const keyOf = (srcRef: string, tgtRef: string, cat: string) => `${srcRef}|${tgtRef}|${cat}`;
  const tosKey = (e: ParallelEntry, seg: number, d: { tractate: string; chapter: number }) =>
    `${e.sourceRef.corpus}|${e.sourceRef.book}|${e.sourceRef.sectionId}|${seg}|${d.tractate}|${d.chapter}`;
  const segTargetKey = (e: ParallelEntry, seg: number) =>
    `${e.sourceRef.corpus}|${e.sourceRef.book}|${e.sourceRef.sectionId}|${seg}|${e.targetRef.canonicalRef}|${e.category}`;

  const existingKeys = new Set<string>();
  const existingSegTargets = new Set<string>();
  const existingToseftaEditions = new Map<string, Set<boolean>>();
  const liveMishnahSegs = new Set<string>(); // "corpus|book|sectionId|seg"

  for (const { entry } of all) {
    existingKeys.add(keyOf(entry.sourceRef.canonicalRef, entry.targetRef.canonicalRef, entry.category));
    if (entry.sourceRef.startSegment != null) {
      const s = entry.sourceRef.startSegment;
      const eSeg = entry.sourceRef.endSegment ?? s;
      for (let k = s; k <= eSeg; k++) {
        existingSegTargets.add(segTargetKey(entry, k));
        if (entry.category === 'shared-mishnah') {
          liveMishnahSegs.add(`${entry.sourceRef.corpus}|${entry.sourceRef.book}|${entry.sourceRef.sectionId}|${k}`);
        }
        if (entry.category === 'tosefta') {
          const d = parseToseftaDetail(entry.targetRef.canonicalRef);
          if (d) {
            const tk = tosKey(entry, k, d);
            const set = existingToseftaEditions.get(tk) ?? new Set<boolean>();
            set.add(d.lieberman);
            existingToseftaEditions.set(tk, set);
          }
        }
      }
    }
  }

  const isHadranSeg = (ref: RefRange, seg: number): boolean => {
    const tid = tractateIdForRef(ref);
    if (!tid) return false;
    const id = `${ref.book} ${ref.sectionId}:${seg}`;
    if (isCuratedTractate(tid)) return berakhotHadran.has(id);
    return liveBundles.get(tid)?.hadranLines.has(id) ?? false;
  };

  const isMishnahSeg = (ref: RefRange, seg: number): boolean => {
    const tid = tractateIdForRef(ref);
    if (!tid) return false;
    if (isCuratedTractate(tid)) return berakhotMishnahLines.has(`${ref.book} ${ref.sectionId}:${seg}`);
    return liveMishnahSegs.has(`${ref.corpus}|${ref.book}|${ref.sectionId}|${seg}`);
  };

  const corpusForRef = (ref: RefRange): TalmudCorpus | null => {
    if (ref.corpus !== 'bavli' && ref.corpus !== 'yerushalmi') return null;
    const tid = tractateIdForRef(ref);
    if (!tid) return null;
    if (isCuratedTractate(tid)) return ctx[ref.corpus];
    return liveBundles.get(tid)?.[ref.corpus] ?? null;
  };

  const expandedDetails: Array<{ before: string; after: string; target: string; eval: SpanExpansionEval }> = [];

  for (const item of all) {
    const e = item.entry;
    if (!isBaseline(e)) continue;
    if (e.category !== 'tosefta' && e.category !== 'midrash') continue;
    if (e.sourceRef.startSegment == null || spanLen(e.sourceRef) > EXPAND_MAX_SPAN_LEN) continue;

    const tid = tractateIdForRef(e.sourceRef);
    const corp = corpusForRef(e.sourceRef);
    if (!tid || !corp || (e.sourceRef.corpus !== 'bavli' && e.sourceRef.corpus !== 'yerushalmi')) continue;

    const segs = lookup.getTalmudSegments(tid, e.sourceRef.corpus, e.sourceRef.sectionId);
    const tgtText = lookup.getSpanText(e.targetRef, e.snippetId);
    if (!segs || !tgtText) continue;

    const s = e.sourceRef.startSegment;
    const end = e.sourceRef.endSegment ?? s;
    if (s < 1 || end > segs.length) continue;
    const curSrcText = segs.slice(s - 1, end).join(' ').trim();
    if (!curSrcText) continue;

    let best: { newStart: number; newEnd: number; adjSeg: number; ev: SpanExpansionEval } | null = null;

    const candidates: Array<{ adjSeg: number; newStart: number; newEnd: number }> = [
      { adjSeg: s - 1, newStart: s - 1, newEnd: end },
      { adjSeg: end + 1, newStart: s, newEnd: end + 1 },
    ];

    for (const c of candidates) {
      if (c.adjSeg < 1 || c.adjSeg > segs.length) continue;
      if (isHadranSeg(e.sourceRef, c.adjSeg) || isMishnahSeg(e.sourceRef, c.adjSeg)) continue;
      if (existingSegTargets.has(segTargetKey(e, c.adjSeg))) continue;

      const newCanonical = talmudCanonical(corp, e.sourceRef.sectionId, c.newStart, c.newEnd);
      if (existingKeys.has(keyOf(newCanonical, e.targetRef.canonicalRef, e.category))) continue;

      // D-016 guard: never expand a Tosefta entry onto a segment holding the OTHER edition for the same chapter
      if (e.category === 'tosefta') {
        const td = parseToseftaDetail(e.targetRef.canonicalRef);
        if (td) {
          const eds = existingToseftaEditions.get(tosKey(e, c.adjSeg, td));
          if (eds && eds.has(!td.lieberman)) continue;
        }
      }

      const adjText = segs[c.adjSeg - 1]!.trim();
      const ev = evaluateSpanExpansion(curSrcText, adjText, tgtText);
      if (!ev.expand) continue;

      if (
        !best ||
        ev.newSharedCw > best.ev.newSharedCw ||
        (ev.newSharedCw === best.ev.newSharedCw && ev.adjPrecision > best.ev.adjPrecision)
      ) {
        best = { newStart: c.newStart, newEnd: c.newEnd, adjSeg: c.adjSeg, ev };
      }
    }

    if (best) {
      const before = e.sourceRef.canonicalRef;
      const newSrc: RefRange = {
        ...e.sourceRef,
        startSegment: best.newStart,
        endSegment: best.newEnd,
        canonicalRef: talmudCanonical(corp, e.sourceRef.sectionId, best.newStart, best.newEnd),
      };
      existingKeys.delete(keyOf(before, e.targetRef.canonicalRef, e.category));
      e.sourceRef = newSrc;
      e.id = parallelId(e.sourceRef, e.targetRef);
      existingKeys.add(keyOf(newSrc.canonicalRef, e.targetRef.canonicalRef, e.category));
      existingSegTargets.add(segTargetKey(e, best.adjSeg));
      if (e.category === 'tosefta') {
        const td = parseToseftaDetail(e.targetRef.canonicalRef);
        if (td) {
          const tk = tosKey(e, best.adjSeg, td);
          const set = existingToseftaEditions.get(tk) ?? new Set<boolean>();
          set.add(td.lieberman);
          existingToseftaEditions.set(tk, set);
        }
      }
      notes.count('remediation.spanExpandedCompanion');
      expandedDetails.push({ before, after: newSrc.canonicalRef, target: e.targetRef.canonicalRef, eval: best.ev });
    }
  }

  return {
    berakhotEntries: all.filter((x) => x.pool === 'berakhot').map((x) => x.entry),
    liveEntries: all.filter((x) => x.pool === 'live').map((x) => x.entry),
    expandedDetails,
  };
}
