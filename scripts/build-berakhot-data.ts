// Milestone 1 — Build-Time Data Pipeline.
// Reads ONLY the raw/ snapshot and writes public/data/:
//   manifest.json, bavli/<amud>.json, yerushalmi/<c-h>.json, parallels/<talmud>-<section>.json, snippets/*.json
//
// Usage: npm run build:data

import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { TRACTATES, type TractateId, getTractateSectionIds, hasTalmud, hasToseftaKifshutah, isCuratedTractate, tractateIdForBookTitle } from '../src/app/tractates';
import { CONNECTIONS_FILE, COVERAGE_FILE, MANIFEST_FILE, liveParallelsFile, parallelsFile, sectionFile, snippetFile } from '../src/core/paths';
import {
  CATEGORY_ORDER,
  MERGE_PRIORITY,
  type CoverageReport,
  type DataManifest,
  type Edition,
  type ExternalSnippet,
  type ParallelCategory,
  type ParallelEntry,
  type Section,
  type SectionSummary,
  type Segment,
  type Talmud,
  type TractateCoverage,
} from '../src/core/types';
import { type LiveTractateBundle, buildLiveBaselineParallels } from './build-live-tractate-parallels';
import { cleanText, isBlank, isHadran, plainText, stripNikud } from './cleanText';
import { buildStaticToseftaSnippet, buildToseftaKifshutahEntries } from './mine-tosefta-kifshutah';
import {
  BuildOfflineTextLookup,
  applyGatedSnapRescue,
  applyGatedSpanExpansion,
  applyReviewedToseftaSnaps,
  deduplicateAdjacentToseftaEditions,
} from './lib/catalogRemediation';
import { buildConnectionsGraph } from './lib/connectionsGraph';
import {
  attachYefehEinayimCorroborations,
  mergeEntryProvenance,
  symmetrizeCorroboratingAttestations,
} from './lib/provenanceAttestations';
import { creditUnmarkedLinksToSefaria } from './lib/mesoratCredit';
import { type RawTextResponse, RawStore, pickVersion } from './rawStore';
import { type TalmudCorpus, amudSortKey, parallelId, segmentRefs, yerushalmiHebrewTitle } from './refs';
import { IGNORED_ENGLISH_VERSIONS, SNIPPET_MAX_SEGMENTS, SNIPPET_TRUNCATE_TO } from './strategies/companionCommon';
import { DirectTalmudStrategy } from './strategies/directTalmudStrategy';
import { MesoratHashasStrategy } from './strategies/mesoratHashasStrategy';
import { MIDRASH_BLOCKLIST, MidrashStrategy } from './strategies/midrashStrategy';
import { SharedMishnahStrategy } from './strategies/sharedMishnahStrategy';
import type { BuildContext, BuildNotes, BuildStrategy } from './strategies/strategy.interface';
import { ToseftaStrategy } from './strategies/toseftaStrategy';
import { YefehEinayimStrategy } from './strategies/yefehEinayimStrategy';
import { applyReviewedPairs } from './lib/reviewedPairs';
import { attachGuggenheimerAttestations, buildGuggenheimerCrossEntries } from './lib/guggenheimerCross';
import { applyLiveMhpPairs, applyMhpReviewedPairs, attachLiveMhpAttestations, attachMhpAttestations, buildLiveMhpBerakhotPairs, buildMhpCrossEntries } from './lib/marehHapanimReviewed';
import { applyLiveTkPairs, applyTkReviewedPairs, attachLiveTkAttestations, attachTkAttestations, buildLiveTkBerakhotPairs, buildTkCrossEntries } from './lib/toseftaKifshutahReviewed';
import { applyJtCrossPairs, buildJtBerakhotPairs } from './lib/jtCrossPairs';
import { applyTextComparisonPairs, buildTextComparisonBerakhotPairs } from './lib/textComparisonPairs';
import { applyLiveReviewedPairs, attachLiveGuggenheimerAttestations } from './lib/liveReviewedPairs';
import { attachLiveYefehEinayimCorroborations, buildLiveYefehEinayimEntries } from './lib/liveYefehEinayim';

/** Pinned primary editions (D-010). */
export const PINNED_EDITIONS: DataManifest['editions'] = {
  bavli: {
    he: { versionTitle: 'William Davidson Edition - Vocalized Aramaic', license: 'CC-BY-NC' },
    en: { versionTitle: 'William Davidson Edition - English', license: 'CC-BY-NC' },
  },
  yerushalmi: {
    he: { versionTitle: 'The Jerusalem Talmud, edition by Heinrich W. Guggenheimer. Berlin, De Gruyter, 1999-2015', license: 'CC-BY' },
    en: { versionTitle: 'The Jerusalem Talmud, translation and commentary by Heinrich W. Guggenheimer. Berlin, De Gruyter, 1999-2015', license: 'CC-BY' },
  },
};

export const STRATEGIES: BuildStrategy[] = [
  new SharedMishnahStrategy(),
  new DirectTalmudStrategy(),
  new ToseftaStrategy(),
  new MidrashStrategy(),
  new MesoratHashasStrategy(),
  new YefehEinayimStrategy(),
];

export class BuildError extends Error {}

export interface BuildResult {
  /** Every output file, keyed by path relative to public/data/. */
  files: Map<string, unknown>;
  sections: { bavli: Section[]; yerushalmi: Section[] };
  entries: ParallelEntry[];
  /** Precomputed reverse parallels anchored on live catalog tractates (D-029). */
  liveEntries: ParallelEntry[];
  snippets: ExternalSnippet[];
  counts: Record<string, number>;
  flags: string[];
}

class Notes implements BuildNotes {
  readonly counts: Record<string, number> = {};
  readonly flags: string[] = [];
  count(key: string, n = 1) {
    this.counts[key] = (this.counts[key] ?? 0) + n;
  }
  flag(message: string) {
    this.flags.push(message);
  }
}

// ---------------------------------------------------------------- sections

function buildSegments(
  talmud: Talmud,
  book: string,
  sectionId: string,
  heRaw: unknown[],
  enRaw: unknown[],
  notes: Notes,
): Segment[] {
  const segments: Segment[] = heRaw.map((h, i) => {
    const he = cleanText(h);
    const en = cleanText(enRaw[i]);
    return {
      id: `${book} ${sectionId}:${i + 1}`,
      index: i + 1,
      isMishnah: false,
      kind: isHadran(he) ? 'hadran' : 'text',
      he,
      en: en || null,
    };
  });

  // Strict parity check (D-015): a Hebrew/English line-count difference is only allowed when every
  // extra Hebrew line is a Hadran line. Anything else means the editions are misaligned — fail the build.
  if (enRaw.length > heRaw.length) {
    throw new BuildError(`${book} ${sectionId}: English has more lines (${enRaw.length}) than Hebrew (${heRaw.length})`);
  }
  for (const s of segments.slice(enRaw.length)) {
    if (s.kind !== 'hadran') {
      throw new BuildError(`${s.id}: Hebrew line has no English counterpart and is not a Hadran line`);
    }
  }
  if (heRaw.length !== enRaw.length) notes.count(`${talmud}.hadranPaddedSections`);

  for (const s of segments) {
    if (isBlank(s.he)) throw new BuildError(`${s.id}: empty Hebrew text`);
    if (s.kind === 'hadran') {
      s.en = null; // never shown as "translation unavailable" — rendered as a chapter-end divider
      notes.count(`${talmud}.hadranLines`);
    } else if (s.en === null) {
      notes.count(`${talmud}.missingEnglishLines`);
    }
  }
  return segments;
}

function buildBavli(raw: RawStore, notes: Notes): Section[] {
  const amudim = raw
    .list('texts/bavli')
    .map((f) => f.replace(/\.json$/, ''))
    .sort((a, b) => amudSortKey(a) - amudSortKey(b));
  const { he: heEd, en: enEd } = PINNED_EDITIONS.bavli;
  return amudim.map((amud, i) => {
    const resp = raw.json<RawTextResponse>(`texts/bavli/${amud}.json`);
    const he = pickVersion(resp, 'he', { title: heEd.versionTitle });
    const en = pickVersion(resp, 'en', { title: enEd.versionTitle });
    if (!he || !en || !Array.isArray(he.text) || !Array.isArray(en.text)) {
      throw new BuildError(`Berakhot ${amud}: pinned editions missing from raw snapshot`);
    }
    return {
      talmud: 'bavli',
      tractate: 'Berakhot',
      sectionId: amud,
      displayTitle: `Berakhot ${amud}`,
      hebrewTitle: resp.heRef ?? `ברכות ${amud}`,
      prevSectionId: amudim[i - 1] ?? null,
      nextSectionId: amudim[i + 1] ?? null,
      editions: { he: heEd, en: enEd },
      segments: buildSegments('bavli', 'Berakhot', amud, he.text, en.text, notes),
    };
  });
}

function buildYerushalmi(raw: RawStore, notes: Notes): Section[] {
  const chapters = raw
    .list('texts/yerushalmi')
    .map((f) => Number(f.replace(/\.json$/, '')))
    .sort((a, b) => a - b);
  const { he: heEd, en: enEd } = PINNED_EDITIONS.yerushalmi;
  const out: Section[] = [];
  for (const ch of chapters) {
    const resp = raw.json<RawTextResponse>(`texts/yerushalmi/${ch}.json`);
    const he = pickVersion(resp, 'he', { title: heEd.versionTitle });
    const en = pickVersion(resp, 'en', { title: enEd.versionTitle });
    if (!he || !en || !Array.isArray(he.text) || !Array.isArray(en.text)) {
      throw new BuildError(`Jerusalem Talmud Berakhot ${ch}: pinned editions missing from raw snapshot`);
    }
    he.text.forEach((halakhaHe, h) => {
      const sectionId = `${ch}:${h + 1}`;
      const heArr = Array.isArray(halakhaHe) ? halakhaHe : [];
      const enArr = Array.isArray((en.text as unknown[])[h]) ? ((en.text as unknown[])[h] as unknown[]) : [];
      out.push({
        talmud: 'yerushalmi',
        tractate: 'Berakhot',
        sectionId,
        displayTitle: `Yerushalmi Berakhot ${sectionId}`,
        hebrewTitle: yerushalmiHebrewTitle(sectionId),
        prevSectionId: null,
        nextSectionId: null,
        editions: { he: heEd, en: enEd },
        segments: buildSegments('yerushalmi', 'Jerusalem Talmud Berakhot', sectionId, heArr, enArr, notes),
      });
    });
  }
  out.forEach((s, i) => {
    s.prevSectionId = out[i - 1]?.sectionId ?? null;
    s.nextSectionId = out[i + 1]?.sectionId ?? null;
  });
  return out;
}

const corpusOf = (talmud: Talmud, sections: Section[]): TalmudCorpus => ({
  talmud,
  book: talmud === 'bavli' ? 'Berakhot' : 'Jerusalem Talmud Berakhot',
  order: sections.map((s) => s.sectionId),
  lengths: new Map(sections.map((s) => [s.sectionId, s.segments.length])),
});

/** Lines inside each halakha's "משנה:" block (from the marker up to "הלכה:"). */
function mishnahBlockLines(sections: Section[]): Set<string> {
  const out = new Set<string>();
  for (const s of sections) {
    let inBlock = false;
    for (const seg of s.segments) {
      const t = stripNikud(plainText(seg.he));
      if (/^משנה(?=[:\s]|$)/.test(t)) inBlock = true;
      else if (/^הלכה(?=[:\s]|$)/.test(t)) inBlock = false;
      if (inBlock) out.add(seg.id);
    }
  }
  return out;
}

// ---------------------------------------------------------------- merge & validate

function mergeEntries(entries: ParallelEntry[], notes: Notes): ParallelEntry[] {
  const merged = new Map<string, ParallelEntry>();
  for (const e of entries) {
    const key = `${e.sourceRef.canonicalRef}|${e.targetRef.canonicalRef}`;
    const prev = merged.get(key);
    if (!prev) {
      merged.set(key, {
        ...e,
        sources: [...e.sources],
        linkTypes: [...e.linkTypes],
        ...(e.alsoAttestedBy ? { alsoAttestedBy: e.alsoAttestedBy.map((a) => ({ ...a })) } : {}),
      });
      continue;
    }
    if (prev.sources.some((s) => !e.sources.includes(s)) || e.sources.some((s) => !prev.sources.includes(s))) {
      notes.count('entries.mergedAcrossStrategies');
    }
    const sources = new Set<ParallelCategory>([...prev.sources, ...e.sources]);
    prev.sources = CATEGORY_ORDER.filter((c) => sources.has(c));
    prev.linkTypes = [...new Set([...prev.linkTypes, ...e.linkTypes])].sort();
    prev.category = MERGE_PRIORITY.find((c) => sources.has(c)) ?? prev.category;
    if (e.note && e.note !== prev.note) {
      prev.note = [...new Set([...(prev.note ? prev.note.split('; ') : []), e.note])].join('; ');
    }
    // D-034 Tier 1.1: prefer exact symmetric reverseId over a multi-amud cap's first-amud pointer
    // when two entries with the same (sourceRef, targetRef) merge (e.g. Eruvin 51b <-> JT 4:8:3).
    const exactRev = parallelId(prev.targetRef, prev.sourceRef);
    if (!prev.reverseId) {
      prev.reverseId = e.reverseId;
    } else if (e.reverseId === exactRev && prev.reverseId !== exactRev) {
      prev.reverseId = e.reverseId;
      notes.count('remediation.reverseIdExactSymmetryPreferred');
    }
    prev.sourceAnchor ??= e.sourceAnchor;
    // Provenance (D-026, D-032, D-041): preserve primary precedence ('sefaria' baseline stays primary
    // when present) while capturing every other attesting source in `alsoAttestedBy`.
    mergeEntryProvenance(prev, e, notes, key);
  }
  return [...merged.values()];
}

function validate(
  entries: ParallelEntry[],
  liveEntries: ParallelEntry[],
  liveBundles: Map<TractateId, LiveTractateBundle>,
  snippets: Map<string, ExternalSnippet>,
  sections: Record<Talmud, Map<string, Section>>,
  notes: Notes,
): { entries: ParallelEntry[]; liveEntries: ParallelEntry[] } {
  const ids = new Map<string, string>();
  const valid: ParallelEntry[] = [];
  const validLive: ParallelEntry[] = [];
  const inBounds = (talmud: Talmud, sectionId: string, s?: number, e?: number) => {
    const sec = sections[talmud].get(sectionId);
    if (!sec || s === undefined || e === undefined) return null;
    return s >= 1 && e >= s && e <= sec.segments.length ? sec : null;
  };
  const liveInBounds = (tractate: TractateId, talmud: Talmud, sectionId: string, s?: number, e?: number): boolean => {
    if (s === undefined || e === undefined || s < 1 || e < s) return false;
    if (!getTractateSectionIds(talmud, tractate).includes(sectionId)) return false;
    const bundle = liveBundles.get(tractate);
    if (!bundle) return true; // D-029 reverse entry when live snapshot for that tractate isn't present
    const len = bundle[talmud].lengths.get(sectionId) ?? 0;
    return e <= len;
  };

  /** D-015: a range made only of Hadran lines is a mis-anchored link (never a margin icon or pivot landing). */
  const onlyHadran = (sec: Section, s: number, e: number) => sec.segments.slice(s - 1, e).every((g) => g.kind === 'hadran');
  const onlyLiveHadran = (tractate: TractateId, book: string, sectionId: string, s: number, e: number) => {
    const hadran = liveBundles.get(tractate)?.hadranLines;
    if (!hadran || hadran.size === 0) return false;
    for (let i = s; i <= e; i++) {
      if (!hadran.has(`${book} ${sectionId}:${i}`)) return false;
    }
    return true;
  };

  for (const e of entries) {
    const src = e.sourceRef;
    const srcSec = (src.corpus === 'bavli' || src.corpus === 'yerushalmi') && inBounds(src.corpus, src.sectionId, src.startSegment, src.endSegment);
    if (!srcSec) {
      throw new BuildError(`Entry ${e.id}: source ${src.canonicalRef} is outside Berakhot or out of bounds`);
    }
    if (onlyHadran(srcSec, src.startSegment!, src.endSegment!)) {
      notes.count('entries.droppedHadranAnchored');
      notes.flag(`Dropped parallel anchored only on a Hadran line: ${src.canonicalRef} -> ${e.targetRef.canonicalRef}`);
      continue;
    }
    const t = e.targetRef;
    if (t.corpus === 'bavli' || t.corpus === 'yerushalmi') {
      const sec = inBounds(t.corpus, t.sectionId, t.startSegment, t.endSegment);
      if (!sec) throw new BuildError(`Entry ${e.id}: Talmud target ${t.canonicalRef} out of bounds`);
      const lines = sec.segments.slice(t.startSegment! - 1, t.endSegment);
      if (onlyHadran(sec, t.startSegment!, t.endSegment!)) {
        notes.count('entries.droppedHadranAnchored');
        notes.flag(`Dropped parallel whose target is only a Hadran line: ${src.canonicalRef} -> ${t.canonicalRef}`);
        continue;
      }
      if (lines.every((l) => isBlank(l.he))) {
        notes.count('entries.droppedEmptyTalmudTarget');
        continue;
      }
    } else if (!e.snippetId || !snippets.has(e.snippetId)) {
      throw new BuildError(`Entry ${e.id}: missing snippet ${e.snippetId}`);
    }
    const key = `${src.canonicalRef}|${t.canonicalRef}`;
    const seen = ids.get(e.id);
    if (seen && seen !== key) throw new BuildError(`Parallel id collision: ${e.id} (${seen} vs ${key})`);
    ids.set(e.id, key);
    valid.push(e);
  }

  for (const e of liveEntries) {
    const src = e.sourceRef;
    const tractate = tractateIdForBookTitle(src.book);
    if ((src.corpus !== 'bavli' && src.corpus !== 'yerushalmi') || !tractate || isCuratedTractate(tractate)) {
      throw new BuildError(`Live entry ${e.id}: invalid source tractate ${src.book}`);
    }
    if (!liveInBounds(tractate, src.corpus, src.sectionId, src.startSegment, src.endSegment)) continue;
    if (onlyLiveHadran(tractate, src.book, src.sectionId, src.startSegment!, src.endSegment!)) continue;

    const t = e.targetRef;
    if (t.corpus === 'bavli' || t.corpus === 'yerushalmi') {
      const tgtTractate = tractateIdForBookTitle(t.book);
      if (!tgtTractate) continue;
      if (isCuratedTractate(tgtTractate)) {
        const sec = inBounds(t.corpus, t.sectionId, t.startSegment, t.endSegment);
        if (!sec || onlyHadran(sec, t.startSegment!, t.endSegment!)) continue;
      } else {
        if (!liveInBounds(tgtTractate, t.corpus, t.sectionId, t.startSegment, t.endSegment)) continue;
        if (onlyLiveHadran(tgtTractate, t.book, t.sectionId, t.startSegment!, t.endSegment!)) continue;
      }
    } else if (!e.snippetId) {
      throw new BuildError(`Live entry ${e.id}: companion target missing snippetId`);
    }

    const key = `${src.canonicalRef}|${t.canonicalRef}`;
    const seen = ids.get(e.id);
    if (seen && seen !== key) throw new BuildError(`Parallel id collision: ${e.id} (${seen} vs ${key})`);
    ids.set(e.id, key);
    validLive.push(e);
  }

  for (const e of [...valid, ...validLive]) {
    if (e.reverseId && !ids.has(e.reverseId)) {
      notes.flag(`Entry ${e.id}: reverse entry ${e.reverseId} not found`);
      e.reverseId = null;
    }
  }
  return { entries: valid, liveEntries: validLive };
}

const entryOrder = (a: ParallelEntry, b: ParallelEntry) =>
  (a.sourceRef.startSegment ?? 0) - (b.sourceRef.startSegment ?? 0) ||
  (a.sourceRef.endSegment ?? 0) - (b.sourceRef.endSegment ?? 0) ||
  CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category) ||
  a.targetRef.canonicalRef.localeCompare(b.targetRef.canonicalRef, 'en');

// ---------------------------------------------------------------- build

export function buildData(opts: { rawDir: string }): BuildResult {
  const raw = new RawStore(opts.rawDir);
  const notes = new Notes();
  const snapshot = raw.manifest();

  const bavli = buildBavli(raw, notes);
  const yerushalmi = buildYerushalmi(raw, notes);
  const ctx: BuildContext = {
    raw,
    bavli: corpusOf('bavli', bavli),
    yerushalmi: corpusOf('yerushalmi', yerushalmi),
    yerushalmiMishnahBlockLines: mishnahBlockLines(yerushalmi),
    companionEditions: snapshot.companionEditions ?? {},
    notes,
  };

  const allEntries: ParallelEntry[] = [];
  const allLiveEntries: ParallelEntry[] = [];
  const snippetMap = new Map<string, ExternalSnippet>();
  const mishnahSegments = new Set<string>();
  for (const strategy of STRATEGIES) {
    const out = strategy.run(ctx);
    allEntries.push(...out.entries);
    allLiveEntries.push(...out.liveEntries);
    for (const s of out.snippets) snippetMap.set(s.snippetId, s);
    for (const r of out.mishnahSegments) mishnahSegments.add(r);
  }

  // Curated Berakhot Tosefta Kifshutah entries + static snippet pre-baking (D-032).
  // Reuses existing static snippets where present and synthesizes only missing Lieberman halakhot
  // from raw/tk-cache/berakhot/tosefta-chapters/, keeping Berakhot 100% static/offline.
  const berakhotHadran = new Set(
    [...bavli, ...yerushalmi].flatMap((s) => s.segments.filter((g) => g.kind === 'hadran').map((g) => g.id)),
  );
  const berakhotTkEntries = buildToseftaKifshutahEntries('berakhot', {
    rawDir: opts.rawDir,
    bavli: ctx.bavli,
    yerushalmi: ctx.yerushalmi,
    hadranLines: berakhotHadran,
    baselineEntries: allEntries,
    notes,
  });
  for (const e of berakhotTkEntries) {
    if (e.category === 'tosefta' && e.snippetId && !snippetMap.has(e.snippetId)) {
      const m = e.targetRef.canonicalRef.match(/ (\d+):(\d+)$/);
      const ch = m ? Number(m[1]) : 0;
      const hal = m ? Number(m[2]) : 0;
      const snip = ch >= 1 && hal >= 1 ? buildStaticToseftaSnippet(opts.rawDir, 'berakhot', ch, hal) : null;
      if (!snip) continue;
      snippetMap.set(snip.snippetId, snip);
    }
    allEntries.push(e);
  }

  const liveBaseline = buildLiveBaselineParallels(opts.rawDir, notes);
  allLiveEntries.push(...liveBaseline.entries);

  // D-048: reviewed Yefeh Einayim batches for live tractates (raw/<tractate>-<pages>.approved.json). Reverse entries
  // whose source is Yerushalmi Berakhot are curated entries pointing at the live Bavli through a static snippet.
  const liveYe = buildLiveYefehEinayimEntries({ rawDir: opts.rawDir, ctx, bundles: liveBaseline.bundles, notes });
  allEntries.push(...liveYe.entries);
  allLiveEntries.push(...liveYe.liveEntries);
  for (const s of liveYe.snippets) snippetMap.set(s.snippetId, s);

  // D-083 / D-084 / D-085: pairs from Yerushalmi Berakhot to other Bavli tractates, from Guggenheimer, Tosefta Kifshutah
  // and Mareh HaPanim.
  const crossOpts = { rawDir: opts.rawDir, ctx, bundles: liveBaseline.bundles, notes };
  for (const cross of [buildGuggenheimerCrossEntries(crossOpts), buildTkCrossEntries(crossOpts), buildMhpCrossEntries(crossOpts)]) {
    allEntries.push(...cross.entries);
    allLiveEntries.push(...cross.liveEntries);
    for (const s of cross.snippets) snippetMap.set(s.snippetId, s);
  }

  const sectionMaps: Record<Talmud, Map<string, Section>> = {
    bavli: new Map(bavli.map((s) => [s.sectionId, s])),
    yerushalmi: new Map(yerushalmi.map((s) => [s.sectionId, s])),
  };
  for (const s of [...bavli, ...yerushalmi]) {
    for (const seg of s.segments) seg.isMishnah = mishnahSegments.has(seg.id);
  }
  notes.count('isMishnah.bavli', bavli.flatMap((s) => s.segments).filter((g) => g.isMishnah).length);
  notes.count('isMishnah.yerushalmi', yerushalmi.flatMap((s) => s.segments).filter((g) => g.isMishnah).length);

  const mergedBerakhot = mergeEntries(allEntries, notes);
  const mergedLive = mergeEntries(allLiveEntries, notes);

  // D-034 / D-039 offline quality & alignment remediation (zero network calls):
  //   1. Tier 2 strictly gated ±1 baseline snap-rescue (atomic symmetry + static Berakhot snippet synthesis)
  //   2. D-039 strictly gated ±1 baseline split-baraita companion span expansion
  //   3. Tier 1.2 adjacent ±1 Standard-vs-Lieberman Tosefta deduplication (D-016 extension)
  const remediationLookup = new BuildOfflineTextLookup(opts.rawDir, raw, sectionMaps, snippetMap);
  const snapped = applyGatedSnapRescue({
    berakhotEntries: mergedBerakhot,
    liveEntries: mergedLive,
    ctx,
    berakhotHadran,
    liveBundles: liveBaseline.bundles,
    snippetMap,
    lookup: remediationLookup,
    notes,
  });
  const expanded = applyGatedSpanExpansion({
    berakhotEntries: snapped.berakhotEntries,
    liveEntries: snapped.liveEntries,
    ctx,
    berakhotHadran,
    berakhotMishnahLines: mishnahSegments,
    liveBundles: liveBaseline.bundles,
    lookup: remediationLookup,
    notes,
  });
  // D-086, D-091: off-by-one Tosefta links that the gate leaves alone, read by hand.
  const snapOpts = { ctx, snippetMap, lookup: remediationLookup, notes };
  const corrected = applyReviewedToseftaSnaps(expanded.berakhotEntries, { ...snapOpts, curated: true });
  const correctedLive = applyReviewedToseftaSnaps(expanded.liveEntries, { ...snapOpts, curated: false });
  // D-081: pairs whose Bavli lines were read and set by hand, dropped links with their reasons, and Guggenheimer's additions.
  // D-084: the same for the comments of Tosefta Kifshutah that name both Talmuds. D-085: and for Mareh HaPanim.
  const reviewed = [applyReviewedPairs, applyTkReviewedPairs, applyMhpReviewedPairs].reduce(
    (list, apply) => apply(list, ctx, opts.rawDir, notes),
    corrected,
  );
  // D-088, D-094: Sefaria's links from Yerushalmi Shabbat and Pesachim to Bavli Berakhot, with exact lines and a static snippet on the way back.
  const jtBerakhot = buildJtBerakhotPairs({ rawDir: opts.rawDir, ctx, bundles: liveBaseline.bundles, notes });
  // D-092: the pairs to Bavli Berakhot that the commentaries on another Yerushalmi tractate name.
  const berakhotOpts = { rawDir: opts.rawDir, ctx, bundles: liveBaseline.bundles, notes };
  const namedToBerakhot = [...jtBerakhot, ...buildLiveMhpBerakhotPairs(berakhotOpts), ...buildLiveTkBerakhotPairs(berakhotOpts)];
  // D-102: and the ones that no source names.
  const toBerakhot = [...namedToBerakhot, ...buildTextComparisonBerakhotPairs(berakhotOpts, namedToBerakhot)];
  for (const s of toBerakhot.flatMap((b) => b.snippets)) snippetMap.set(s.snippetId, s);
  const dedupedBerakhot = deduplicateAdjacentToseftaEditions([...reviewed, ...toBerakhot.flatMap((b) => b.entries)], remediationLookup, notes);
  // D-087: the same lists for live tractates, one file for each tractate.
  const reviewedLive = applyLiveReviewedPairs(correctedLive, liveBaseline.bundles, opts.rawDir, notes);
  // D-088, D-094: the same for the links from Yerushalmi Shabbat and Pesachim to the other Bavli tractates.
  const crossLive = [...applyJtCrossPairs(reviewedLive, liveBaseline.bundles, opts.rawDir, notes), ...toBerakhot.flatMap((b) => b.liveEntries)];
  // D-090, D-092: Mareh HaPanim on Yerushalmi Shabbat and Pesachim.
  const mhpLive = applyLiveMhpPairs(crossLive, liveBaseline.bundles, opts.rawDir, notes);
  // D-091, D-092: Tosefta Kifshutah on Shabbat and Pesachim.
  const tkLive = applyLiveTkPairs(mhpLive, liveBaseline.bundles, opts.rawDir, notes);
  // D-099: parallels that no commentary names, found by reading the two Talmuds side by side.
  const comparedLive = applyTextComparisonPairs(tkLive, liveBaseline.bundles, opts.rawDir, notes);
  const dedupedLive = deduplicateAdjacentToseftaEditions(comparedLive, remediationLookup, notes);

  const validated = validate(
    mergeEntries(dedupedBerakhot, notes),
    mergeEntries(dedupedLive, notes),
    liveBaseline.bundles,
    snippetMap,
    sectionMaps,
    notes,
  );
  const entries = validated.entries.sort(
    (a, b) =>
      a.sourceRef.corpus.localeCompare(b.sourceRef.corpus) ||
      ctxOrder(ctx, a) - ctxOrder(ctx, b) ||
      entryOrder(a, b),
  );
  const liveEntries = validated.liveEntries.sort(
    (a, b) =>
      a.sourceRef.corpus.localeCompare(b.sourceRef.corpus) ||
      a.sourceRef.book.localeCompare(b.sourceRef.book, 'en') ||
      a.sourceRef.sectionId.localeCompare(b.sourceRef.sectionId, 'en', { numeric: true }) ||
      entryOrder(a, b),
  );

  // D-041: Attach Yefeh Einayim corroborating attestations onto surviving canonical Berakhot entries
  // (including Tosefta, Yerushalmi, and Midrash citations previously deduplicated against Baseline / TK),
  // then symmetrize corroborating attestations across all bidirectional Talmud pairs.
  attachYefehEinayimCorroborations(entries, bavli, opts.rawDir, notes);
  // D-048: live-tractate Yefeh Einayim corroborations name the exact existing entry they credit.
  attachLiveYefehEinayimCorroborations([...entries, ...liveEntries], opts.rawDir, notes);
  attachGuggenheimerAttestations([...entries, ...liveEntries], opts.rawDir, notes);
  attachLiveGuggenheimerAttestations(liveEntries, opts.rawDir, notes);
  attachTkAttestations([...entries, ...liveEntries], opts.rawDir, notes);
  attachMhpAttestations([...entries, ...liveEntries], opts.rawDir, notes);
  attachLiveMhpAttestations([...entries, ...liveEntries], opts.rawDir, notes);
  attachLiveTkAttestations([...entries, ...liveEntries], opts.rawDir, notes);
  symmetrizeCorroboratingAttestations([...entries, ...liveEntries], notes);
  // Keep D-029 counter: distinct sections carrying a Berakhot Mesoret HaShas reverse entry.
  const d029ReverseSections = new Set(
    liveEntries
      .filter((e) => e.provenance === 'mesorat-hashas' && e.targetRef.book === 'Berakhot')
      .map((e) => `${e.sourceRef.book}|${e.sourceRef.sectionId}`),
  );
  // D-103: a link that Sefaria does not mark as Mesorat HaShas is credited to Sefaria's link index.
  creditUnmarkedLinksToSefaria([...entries, ...liveEntries], notes);

  // Only keep snippets that some entry still references.
  const usedSnippets = new Set(entries.map((e) => e.snippetId).filter((x): x is string => !!x));
  const snippets = [...snippetMap.values()]
    .filter((s) => usedSnippets.has(s.snippetId))
    .sort((a, b) => a.snippetId.localeCompare(b.snippetId, 'en'));

  for (const cat of CATEGORY_ORDER) {
    const list = entries.filter((e) => e.category === cat);
    notes.count(`entries.${cat}`, list.length);
    notes.count(`uniqueTargets.${cat}`, new Set(list.map((e) => e.targetRef.canonicalRef)).size);
  }
  for (const p of ['mesorat-hashas', 'yefeh-einayim', 'tosefta-kifshutah', 'mareh-hapanim', 'guggenheimer', 'text-comparison'] as const) {
    for (const cat of CATEGORY_ORDER) {
      const n = entries.filter((e) => e.provenance === p && e.category === cat).length;
      if (n) notes.count(`provenance.${p}.${cat}`, n);
    }
  }
  notes.count('entries.total', entries.length);
  notes.count('snippets.total', snippets.length);

  // ---- files
  const files = new Map<string, unknown>();
  const summaries = (secs: Section[]): SectionSummary[] =>
    secs.map((s) => ({ sectionId: s.sectionId, displayTitle: s.displayTitle, hebrewTitle: s.hebrewTitle, segmentCount: s.segments.length }));
  for (const s of [...bavli, ...yerushalmi]) {
    files.set(sectionFile(s.talmud, s.sectionId), s);
    files.set(
      parallelsFile(s.talmud, s.sectionId),
      entries.filter((e) => e.sourceRef.corpus === s.talmud && e.sourceRef.sectionId === s.sectionId).sort(entryOrder),
    );
  }
  // Precomputed parallels anchored on the 7 live non-Berakhot catalog tractates (D-029, D-030).
  const liveGroups = new Map<string, { tractate: TractateId; talmud: Talmud; sectionId: string; entries: ParallelEntry[] }>();
  for (const e of liveEntries) {
    const tractate = tractateIdForBookTitle(e.sourceRef.book)!;
    const talmud = e.sourceRef.corpus as Talmud;
    const key = `${tractate}|${talmud}|${e.sourceRef.sectionId}`;
    let group = liveGroups.get(key);
    if (!group) liveGroups.set(key, (group = { tractate, talmud, sectionId: e.sourceRef.sectionId, entries: [] }));
    group.entries.push(e);
  }
  for (const g of [...liveGroups.values()].sort((a, b) => liveParallelsFile(a.tractate, a.talmud, a.sectionId).localeCompare(liveParallelsFile(b.tractate, b.talmud, b.sectionId), 'en'))) {
    files.set(liveParallelsFile(g.tractate, g.talmud, g.sectionId), g.entries.sort(entryOrder));
  }
  notes.count('liveBaseline.totalEntries', liveEntries.length);
  notes.count('liveBaseline.totalSections', liveGroups.size);
  notes.count('mesorat.liveReverseSections', d029ReverseSections.size);
  const snippetPaths = new Map<string, string>();
  for (const s of snippets) {
    const path = snippetFile(s.snippetId);
    const clash = snippetPaths.get(path);
    if (clash) throw new BuildError(`Snippet file name collision: ${clash} vs ${s.snippetId} -> ${path}`);
    snippetPaths.set(path, s.snippetId);
    files.set(path, s);
  }

  const companionEditions: DataManifest['companionEditions'] = {};
  for (const [name, e] of Object.entries(snapshot.companionEditions ?? {}).sort(([a], [b]) => a.localeCompare(b, 'en'))) {
    const pick = (list: Edition[] | undefined) => (list ?? []).map((v) => ({ versionTitle: v.versionTitle, license: v.license || 'unknown' }));
    companionEditions[name] = { kind: e.kind, hebrewEditions: pick(e.hebrewEditions), englishEditions: pick(e.englishEditions) };
  }
  // Editions actually used by kept snippets (footer attribution; blocklisted works never appear).
  // Other tractates use the editions already credited for Berakhot (D-026, D-088).
  const usedCompanionEditions: DataManifest['usedCompanionEditions'] = {};
  for (const s of [...snippets].filter((x) => x.corpus !== 'bavli-other' && x.corpus !== 'yerushalmi-other').sort((a, b) => a.collection.localeCompare(b.collection, 'en'))) {
    const info = (usedCompanionEditions[s.collection] ??= { kind: s.corpus, hebrewEditions: [], englishEditions: [] });
    const add = (list: Edition[], e: Edition | null) => {
      if (e && !list.some((x) => x.versionTitle === e.versionTitle)) list.push({ ...e });
    };
    add(info.hebrewEditions, s.editions.he);
    add(info.englishEditions, s.editions.en);
  }
  for (const info of Object.values(usedCompanionEditions)) {
    info.hebrewEditions.sort((a, b) => a.versionTitle.localeCompare(b.versionTitle, 'en'));
    info.englishEditions.sort((a, b) => a.versionTitle.localeCompare(b.versionTitle, 'en'));
  }
  notes.count('editions.usedCompanionCollections', Object.keys(usedCompanionEditions).length);

  const counts = Object.fromEntries(Object.entries(notes.counts).sort(([a], [b]) => a.localeCompare(b, 'en')));
  const manifest: DataManifest = {
    schemaVersion: 1,
    tractate: 'Berakhot',
    snapshot: { auditScriptVersion: snapshot.scriptVersion, exportedAt: snapshot.finishedAt, api: snapshot.api },
    editions: PINNED_EDITIONS,
    companionEditions,
    usedCompanionEditions,
    sections: { bavli: summaries(bavli), yerushalmi: summaries(yerushalmi) },
    rules: {
      midrashBlocklist: [...MIDRASH_BLOCKLIST],
      ignoredEnglishVersions: [...IGNORED_ENGLISH_VERSIONS],
      snippetMaxSegments: SNIPPET_MAX_SEGMENTS,
      snippetTruncateTo: SNIPPET_TRUNCATE_TO,
    },
    counts,
  };
  files.set(MANIFEST_FILE, manifest);
  files.set(COVERAGE_FILE, buildCoverageReport(files, opts.rawDir));
  files.set(CONNECTIONS_FILE, buildConnectionsGraph(files));

  return { files, sections: { bavli, yerushalmi }, entries, liveEntries, snippets, counts, flags: notes.flags };
}

/** Auto-generates public/data/coverage.json by scanning the built parallel files (D-033). Deterministic (no timestamps). */
/** Yefeh Einayim ingestion progress per tractate (D-048): raw/yefeh-einayim/progress.json. */
function readYefehEinayimProgress(rawDir?: string): Map<string, { status: 'complete' | 'in-progress'; pages: string }> {
  const file = rawDir ? join(rawDir, 'yefeh-einayim', 'progress.json') : null;
  if (!file || !existsSync(file)) return new Map();
  const data = JSON.parse(readFileSync(file, 'utf8')) as { tractates: Record<string, { status: 'complete' | 'in-progress'; pages: string }> };
  return new Map(Object.entries(data.tractates).map(([id, p]) => [id, { status: p.status, pages: p.pages }]));
}

export function buildCoverageReport(files: Map<string, unknown>, rawDir?: string): CoverageReport {
  const yeProgress = readYefehEinayimProgress(rawDir);
  const byTractate = new Map<TractateId, ParallelEntry[]>(TRACTATES.map((id) => [id, []]));

  for (const [path, value] of files) {
    if (!path.startsWith('parallels/') || !path.endsWith('.json') || !Array.isArray(value)) continue;
    const entries = value as ParallelEntry[];
    if (path.startsWith('parallels/live-')) {
      const m = path.match(/^parallels\/live-([a-z-]+)-(?:bavli|yerushalmi)-/);
      const id = m?.[1] as TractateId | undefined;
      if (id && byTractate.has(id)) byTractate.get(id)!.push(...entries);
    } else if (path.startsWith('parallels/bavli-') || path.startsWith('parallels/yerushalmi-')) {
      byTractate.get('berakhot')!.push(...entries);
    }
  }

  const tractates: TractateCoverage[] = TRACTATES.map((id) => {
    const list = byTractate.get(id) ?? [];
    let sharedMishnah = 0;
    let directTalmud = 0;
    let tosefta = 0;
    let midrash = 0;
    let baseline = 0;
    let mesoratHashas = 0;
    let toseftaKifshutah = 0;
    let yefehEinayim = 0;
    let marehHapanim = 0;
    let guggenheimer = 0;
    let textComparison = 0;

    for (const e of list) {
      if (e.category === 'shared-mishnah') sharedMishnah++;
      else if (e.category === 'direct-talmud') directTalmud++;
      else if (e.category === 'tosefta') tosefta++;
      else if (e.category === 'midrash') midrash++;

      if (!e.provenance || e.provenance === 'sefaria') baseline++;
      else if (e.provenance === 'mesorat-hashas') mesoratHashas++;
      else if (e.provenance === 'tosefta-kifshutah') toseftaKifshutah++;
      else if (e.provenance === 'yefeh-einayim') yefehEinayim++;
      else if (e.provenance === 'mareh-hapanim') marehHapanim++;
      else if (e.provenance === 'guggenheimer') guggenheimer++;
      else if (e.provenance === 'text-comparison') textComparison++;
    }

    const tkMined = rawDir ? existsSync(join(rawDir, 'tk-cache', id, 'tk-shape.json')) : false;
    return {
      id,
      mode: isCuratedTractate(id) ? 'curated' : 'live',
      totalParallels: list.length,
      categories: { sharedMishnah, directTalmud, tosefta, midrash },
      sources: {
        baseline: { active: baseline > 0, count: baseline },
        mesoratHashas: { active: mesoratHashas > 0, count: mesoratHashas },
        toseftaKifshutah: { active: toseftaKifshutah > 0 || tkMined, count: toseftaKifshutah },
        yefehEinayim: {
          active: yefehEinayim > 0,
          count: yefehEinayim,
          ...(yeProgress.has(id) ? { progress: yeProgress.get(id)! } : {}),
        },
        ...(marehHapanim > 0 ? { marehHapanim: { active: true, count: marehHapanim } } : {}),
        ...(guggenheimer > 0 ? { guggenheimer: { active: true, count: guggenheimer } } : {}),
        ...(textComparison > 0 ? { textComparison: { active: true, count: textComparison } } : {}),
      },
    };
  });

  const sumSource = (key: 'baseline' | 'mesoratHashas' | 'toseftaKifshutah', applicable?: number) => ({
    // Out of 33 for Tosefta Kifshutah: his comments on Berakhot also credit a pair on Avodah Zarah and on Chullin, which
    // have no volume of his own (D-084).
    tractates: tractates.filter((t) => t.sources[key].active && (key !== 'toseftaKifshutah' || hasToseftaKifshutah(t.id as TractateId))).length,
    entries: tractates.reduce((acc, t) => acc + t.sources[key].count, 0),
    ...(applicable !== undefined ? { applicable } : {}),
  });

  const bavliApplicable = TRACTATES.filter((id) => hasTalmud(id, 'bavli')).length;
  const tkApplicable = TRACTATES.filter((id) => hasToseftaKifshutah(id)).length;

  return {
    schemaVersion: 1,
    tractates,
    totals: {
      tractatesLive: tractates.length,
      totalParallels: tractates.reduce((acc, t) => acc + t.totalParallels, 0),
      byCategory: {
        sharedMishnah: tractates.reduce((acc, t) => acc + t.categories.sharedMishnah, 0),
        directTalmud: tractates.reduce((acc, t) => acc + t.categories.directTalmud, 0),
        tosefta: tractates.reduce((acc, t) => acc + t.categories.tosefta, 0),
        midrash: tractates.reduce((acc, t) => acc + t.categories.midrash, 0),
      },
      bySource: {
        baseline: sumSource('baseline'),
        mesoratHashas: sumSource('mesoratHashas', bavliApplicable),
        toseftaKifshutah: sumSource('toseftaKifshutah', tkApplicable),
        // D-048: only tractates whose Yefeh Einayim ingestion is complete count toward the completed total.
        yefehEinayim: {
          tractates: tractates.filter((t) => t.sources.yefehEinayim.progress?.status === 'complete').length,
          entries: tractates.reduce((acc, t) => acc + t.sources.yefehEinayim.count, 0),
          inProgress: tractates.filter((t) => t.sources.yefehEinayim.progress?.status === 'in-progress').length,
        },
      },
    },
  };
}

function ctxOrder(ctx: BuildContext, e: ParallelEntry): number {
  const corpus = e.sourceRef.corpus === 'bavli' ? ctx.bavli : ctx.yerushalmi;
  return corpus.order.indexOf(e.sourceRef.sectionId);
}

/** Serializes every file exactly as written to disk (stable key order, 2-space indent, trailing newline). */
export const serialize = (data: unknown): string => `${JSON.stringify(data, null, 2)}\n`;

export function writeData(result: BuildResult, outDir: string): void {
  rmSync(outDir, { recursive: true, force: true });
  for (const [rel, data] of result.files) {
    const full = join(outDir, rel);
    mkdirSync(dirname(full), { recursive: true });
    writeFileSync(full, rel === CONNECTIONS_FILE ? `${JSON.stringify(data)}\n` : serialize(data));
  }
}

// ---------------------------------------------------------------- CLI

function printSummary(r: BuildResult, outDir: string): void {
  const c = r.counts;
  const n = (k: string) => String(c[k] ?? 0);
  const rows: [string, string][] = [
    ['Bavli amudim / lines', `${r.sections.bavli.length} / ${r.sections.bavli.reduce((a, s) => a + s.segments.length, 0)}`],
    ['Yerushalmi halakhot / lines', `${r.sections.yerushalmi.length} / ${r.sections.yerushalmi.reduce((a, s) => a + s.segments.length, 0)}`],
    ['Hadran lines (Bavli)', n('bavli.hadranLines')],
    ['Missing English (Bavli / Yerushalmi, excl. Hadran)', `${n('bavli.missingEnglishLines')} / ${n('yerushalmi.missingEnglishLines')}`],
    ['isMishnah lines (Bavli / Yerushalmi)', `${n('isMishnah.bavli')} / ${n('isMishnah.yerushalmi')}`],
    ['Mishnah coverage (Bavli / Yerushalmi / both)', `${n('sharedMishnah.withBavli')} / ${n('sharedMishnah.withYerushalmi')} / ${n('sharedMishnah.withBoth')} of ${n('sharedMishnah.mishnayot')}`],
    ['Direct Talmud pairs', n('direct.pairs')],
    ['Shared Mishnah pairs', n('sharedMishnah.pairs')],
    ['Tosefta links in / kept / Lieberman dups dropped', `${n('tosefta.linksIn')} / ${n('tosefta.linksKept')} / ${n('tosefta.droppedLiebermanDuplicates')}`],
    ['Midrash links in / kept / blocklisted', `${n('midrash.linksIn')} / ${n('midrash.linksKept')} / ${n('midrash.droppedBlocklist')}`],
    ['Margin entries: shared-mishnah / direct / tosefta / midrash', `${n('entries.shared-mishnah')} / ${n('entries.direct-talmud')} / ${n('entries.tosefta')} / ${n('entries.midrash')}`],
    ['Snippets (tosefta / midrash)', `${n('tosefta.snippets')} / ${n('midrash.snippets')}`],
    ['Mesoret HaShas: Option 1 clusters / within pairs / cross entries', `${n('mesorat.option1Clusters')} / ${n('mesorat.withinPairs')} / ${n('mesorat.crossEntries')}`],
    ['Mesoret HaShas snippets / without English', `${n('mesorat.snippets')} / ${n('mesorat.snippetsWithoutEnglish')}`],
    ['Mesoret HaShas live reverse entries / sections', `${n('mesorat.liveReverseEntries')} / ${n('mesorat.liveReverseSections')}`],
    ['Live tractate baseline entries / sections', `${n('liveBaseline.totalEntries')} / ${n('liveBaseline.totalSections')}`],
    ['Tosefta Kifshutah live entries (tosefta / two-hop pairs / ±1 snapped)', `${n('toseftaKifshutah.toseftaEntries')} / ${n('toseftaKifshutah.twoHopPairs')} / ${n('toseftaKifshutah.snappedAccepted')}`],
    ['Yefeh Einayim approved / midrash entries / Yerushalmi pairs', `${n('yefehEinayim.approvedIn')} / ${n('yefehEinayim.midrashEntries')} / ${n('yefehEinayim.talmudPairs')}`],
    ['Curated entries (hidden in UI): Mesoret HaShas direct-talmud / Yefeh Einayim direct-talmud + midrash', `${n('provenance.mesorat-hashas.direct-talmud')} / ${n('provenance.yefeh-einayim.direct-talmud')} + ${n('provenance.yefeh-einayim.midrash')}`],
    ['Files written', String(r.files.size)],
  ];
  const w = Math.max(...rows.map(([k]) => k.length));
  console.log(`\nBerakhot data build -> ${outDir}\n`);
  for (const [k, v] of rows) console.log(`  ${k.padEnd(w)}  ${v}`);
  if (r.flags.length) {
    console.log(`\nNotes for review (${r.flags.length}):`);
    for (const f of r.flags) console.log(`  - ${f}`);
  }
  console.log('');
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href;
if (isMain) {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const outDir = join(root, 'public', 'data');
  try {
    const result = buildData({ rawDir: join(root, 'raw') });
    writeData(result, outDir);
    printSummary(result, 'public/data');
  } catch (err) {
    console.error(`\nBuild failed: ${(err as Error).message}\n`);
    process.exit(1);
  }
}
