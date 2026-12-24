// Yefeh Einayim on live catalog tractates (D-048), generalizing the curated Berakhot pipeline (D-026, D-041).
//
// Input: human-approved batch files raw/<tractate>-<pages>.approved.json (any tractate except Berakhot, whose
// batches YefehEinayimStrategy reads), each produced from a transcribed seed raw/<tractate>-<pages>.yefeh-einayim.json
// and reviewed against local text (raw/<tractate>-<pages>.review.md). A batch carries:
//   - entries:        net-new parallels. Talmud targets (any Yerushalmi tractate, incl. curated Yerushalmi Berakhot,
//                     or another Bavli tractate) become bidirectional pairs with matching reverseId; Midrash targets
//                     become index-only companion entries (hydrated live, like the baseline Midrash of D-030).
//                     Every entry carries provenance 'yefeh-einayim' and keeps its dibbur hamatchil (sourceAnchor).
//   - corroborations: existing parallels Yefeh Einayim also cites, named by their exact entry id. They are never
//                     duplicated: 'yefeh-einayim' is attached through alsoAttestedBy, and
//                     symmetrizeCorroboratingAttestations() mirrors it onto the reverse entry (D-041).
// Zero network calls; every reference is checked against the corpora at build time.

import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import { type TractateId, isCuratedTractate, tractateIdForBookTitle } from '../../src/app/tractates';
import type { CorroboratingAttestation, ExternalSnippet, ParallelEntry, RefRange } from '../../src/core/types';
import type { LiveTractateBundle } from '../build-live-tractate-parallels';
import { type TalmudCorpus, capToFirstSection, parallelId, parseTalmudRef, sefariaUrl, splitIntoPieces } from '../refs';
import { CompanionResolver } from '../strategies/companionCommon';
import { OTHER_BAVLI_EDITIONS } from '../strategies/mesoratHashasStrategy';
import type { BuildContext, BuildNotes } from '../strategies/strategy.interface';
import { pairEntries } from '../strategies/talmudPairs';
import { attachAttestation } from './provenanceAttestations';

/** raw/<tractate>-<pages>.approved.json for every tractate but Berakhot (e.g. shabbat-2a-11b.approved.json). */
export const LIVE_APPROVED_FILE = /^(?!berakhot-)([a-z]+(?:-[a-z]+)*)-\d+[ab]-\d+[ab]\.approved\.json$/;

export interface LiveYeEntry {
  id: string;
  sourceRef: { work: string; section: string; startSegment: number; endSegment: number; canonicalRef: string };
  sourceAnchor: string;
  category: 'yefeh-einayim';
  targetCategory: 'direct-talmud' | 'midrash';
  targetRef: { sefariaRef: string; work: string; section: string; startSegment: number; endSegment: number; heRef?: string };
  rawCitation: string;
  /** Always null: the catalog holds references, never prose (D-081). */
  note: null;
}

export interface LiveYeCorroboration {
  sourceAnchor: string;
  anchorLine: string;
  existingId: string;
}

export interface LiveYeBatch {
  schemaVersion: string;
  tractate: TractateId;
  sourcePages: string;
  status: string;
  entries: LiveYeEntry[];
  corroborations: LiveYeCorroboration[];
}

export class LiveYefehEinayimError extends Error {}

export function readLiveYefehEinayimBatches(rawDir: string): { file: string; batch: LiveYeBatch }[] {
  if (!existsSync(rawDir)) return [];
  return readdirSync(rawDir)
    .filter((f) => LIVE_APPROVED_FILE.test(f))
    .sort()
    .map((file) => {
      const batch = JSON.parse(readFileSync(join(rawDir, file), 'utf8')) as LiveYeBatch;
      if (batch.status !== 'approved') throw new LiveYefehEinayimError(`raw/${file}: status is "${batch.status}", expected "approved"`);
      const prefix = file.match(LIVE_APPROVED_FILE)![1]!;
      if (batch.tractate !== prefix || isCuratedTractate(batch.tractate)) {
        throw new LiveYefehEinayimError(`raw/${file}: tractate "${batch.tractate}" does not match the file name or is curated`);
      }
      return { file, batch };
    });
}

/**
 * A curated entry may only point at another tractate's Bavli as 'bavli-other' with a static snippet (validate()). Returns the
 * entry with that target, and its snippet built from raw/mh-cache/ in the William Davidson editions.
 */
export function curatedBavliTarget(ctx: BuildContext): (e: ParallelEntry, file: string) => { entry: ParallelEntry; snippet: ExternalSnippet } {
  const otherBavli = new CompanionResolver(ctx, 'bavli-other', {
    editions: [OTHER_BAVLI_EDITIONS.he, OTHER_BAVLI_EDITIONS.en],
    heTitle: OTHER_BAVLI_EDITIONS.he.versionTitle,
    enTitle: OTHER_BAVLI_EDITIONS.en.versionTitle,
    truncate: false, // the whole range, as when it is loaded live
  });
  return (e, file) => {
    const t = e.targetRef;
    if (t.corpus !== 'bavli') throw new LiveYefehEinayimError(`raw/${file}: curated reverse ${e.id} must point at a Bavli line`);
    const r = otherBavli.resolve(t.canonicalRef, t.book);
    if (!r.ok) throw new LiveYefehEinayimError(`raw/${file}: no local text for ${t.canonicalRef} (${r.reason}); add raw/mh-cache/${t.book.replace(/ /g, '_')}-${t.sectionId}.json`);
    if (r.target.canonicalRef !== t.canonicalRef) throw new LiveYefehEinayimError(`raw/${file}: snippet for ${t.canonicalRef} resolved to ${r.target.canonicalRef}`);
    return { entry: { ...e, targetRef: r.target, snippetId: r.snippet.snippetId, sefariaUrl: r.snippet.sefariaUrl }, snippet: r.snippet };
  };
}

/**
 * Net-new Yefeh Einayim parallels for live tractates. Returns live entries (sources in live tractates) and curated
 * entries (reverse entries whose source is Yerushalmi Berakhot, pointing at the live Bavli as 'bavli-other' with a
 * static snippet, exactly like the curated Mesoret HaShas entries of D-029).
 */
export function buildLiveYefehEinayimEntries(opts: {
  rawDir: string;
  ctx: BuildContext;
  bundles: Map<TractateId, LiveTractateBundle>;
  notes: BuildNotes;
}): { entries: ParallelEntry[]; liveEntries: ParallelEntry[]; snippets: ExternalSnippet[] } {
  const { rawDir, ctx, bundles, notes } = opts;
  const out = { entries: [] as ParallelEntry[], liveEntries: [] as ParallelEntry[], snippets: [] as ExternalSnippet[] };
  const batches = readLiveYefehEinayimBatches(rawDir);
  if (batches.length === 0) return out;

  const resolveCurated = curatedBavliTarget(ctx);
  const snippets = new Map<string, ExternalSnippet>();

  const corpusFor = (talmud: 'bavli' | 'yerushalmi', book: string): TalmudCorpus | null => {
    const tractate = tractateIdForBookTitle(book);
    if (!tractate) return null;
    if (isCuratedTractate(tractate)) return ctx[talmud];
    return bundles.get(tractate)?.[talmud] ?? null;
  };

  const toCurated = (e: ParallelEntry, file: string): ParallelEntry => {
    const { entry, snippet } = resolveCurated(e, file);
    snippets.set(snippet.snippetId, snippet);
    return entry;
  };

  for (const { file, batch } of batches) {
    const bundle = bundles.get(batch.tractate);
    if (!bundle) throw new LiveYefehEinayimError(`raw/${file}: no live snapshot for ${batch.tractate}`);
    for (const a of batch.entries) {
      if (a.category !== 'yefeh-einayim' || a.sourceRef.work !== bundle.bavli.book) {
        throw new LiveYefehEinayimError(`raw/${file}: entry ${a.id} is not a Bavli ${bundle.bavli.book} Yefeh Einayim entry`);
      }
      const srcSpan = parseTalmudRef(bundle.bavli, a.sourceRef.canonicalRef);
      if (!srcSpan) throw new LiveYefehEinayimError(`raw/${file}: entry ${a.id} source ${a.sourceRef.canonicalRef} is out of bounds`);
      if (a.note !== null) throw new LiveYefehEinayimError(`raw/${file}: entry ${a.id} has a prose note; the catalog holds references only (D-081)`);
      const bavliSide = { pieces: splitIntoPieces(bundle.bavli, srcSpan), cap: capToFirstSection(bundle.bavli, srcSpan) };

      if (a.targetCategory === 'direct-talmud') {
        const talmud = a.targetRef.work.startsWith('Jerusalem Talmud ') ? 'yerushalmi' : 'bavli';
        const corpus = corpusFor(talmud, a.targetRef.work);
        if (!corpus) throw new LiveYefehEinayimError(`raw/${file}: entry ${a.id} target work ${a.targetRef.work} is not in the catalog`);
        const tgtSpan = parseTalmudRef(corpus, a.targetRef.sefariaRef);
        if (!tgtSpan) throw new LiveYefehEinayimError(`raw/${file}: entry ${a.id} target ${a.targetRef.sefariaRef} is out of bounds`);
        const otherSide = { pieces: splitIntoPieces(corpus, tgtSpan), cap: capToFirstSection(corpus, tgtSpan) };
        for (const e of pairEntries('direct-talmud', bavliSide, otherSide, { linkTypes: [], note: null, provenance: 'yefeh-einayim' })) {
          // The dibbur hamatchil quotes the Bavli line, so only the direction anchored there carries it.
          if (e.sourceRef.book === bundle.bavli.book && e.sourceRef.corpus === 'bavli') e.sourceAnchor = a.sourceAnchor;
          const srcTractate = tractateIdForBookTitle(e.sourceRef.book)!;
          if (isCuratedTractate(srcTractate)) out.entries.push(toCurated(e, file));
          else out.liveEntries.push(e);
        }
        notes.count('yefehEinayim.live.talmudPairs');
        continue;
      }

      // Midrash: index-only companion entry, hydrated live by SefariaLiveClient.getSnippet() (D-030).
      const tr = a.targetRef;
      if (!tr.heRef) throw new LiveYefehEinayimError(`raw/${file}: Midrash entry ${a.id} needs Sefaria's Hebrew reference (heRef)`);
      const target: RefRange = {
        corpus: 'midrash',
        // A complex Sefaria title ("Midrash Tanchuma, Beha'alotcha") files under its book ("Midrash Tanchuma"), as the
        // baseline Midrash entries do; the section id keeps the full node name (D-051).
        book: tr.work.split(', ')[0]!,
        sectionId: `${tr.work} ${tr.section}`,
        startSegment: tr.startSegment,
        endSegment: tr.endSegment,
        canonicalRef: tr.sefariaRef,
        heRef: tr.heRef,
      };
      for (const source of bavliSide.pieces) {
        out.liveEntries.push({
          id: parallelId(source, target),
          sourceRef: source,
          targetRef: target,
          category: 'midrash',
          sources: ['midrash'],
          linkTypes: [],
          note: null,
          sourceAnchor: a.sourceAnchor,
          sefariaUrl: sefariaUrl(target.canonicalRef),
          reverseId: null,
          snippetId: target.canonicalRef,
          provenance: 'yefeh-einayim',
        });
      }
      notes.count('yefehEinayim.live.midrashEntries');
    }
  }
  out.snippets.push(...snippets.values());
  return out;
}

/**
 * Attaches 'yefeh-einayim' to every existing parallel a live batch corroborates (by exact entry id), after merging and
 * validation; run symmetrizeCorroboratingAttestations() afterwards so the reverse entry carries it too (D-041).
 */
export function attachLiveYefehEinayimCorroborations(allEntries: ParallelEntry[], rawDir: string, notes: BuildNotes): void {
  const batches = readLiveYefehEinayimBatches(rawDir);
  if (batches.length === 0) return;
  const byId = new Map(allEntries.map((e) => [e.id, e]));
  for (const { file, batch } of batches) {
    for (const c of batch.corroborations ?? []) {
      const entry = byId.get(c.existingId);
      if (!entry) throw new LiveYefehEinayimError(`raw/${file}: corroborated entry ${c.existingId} (${c.anchorLine}) no longer exists — re-review`);
      const att: CorroboratingAttestation = { source: 'yefeh-einayim', note: c.sourceAnchor.trim() };
      if (attachAttestation(entry, att)) notes.count('provenance.corroborated.yefehEinayim.live');
      else notes.count('provenance.corroborated.yefehEinayim.liveAlreadyPresent');
    }
  }
}
