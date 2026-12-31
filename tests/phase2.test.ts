// Phase 2 data sources (D-026): Mesoret HaShas (Option 1) and the approved Yefeh Einayim batches (2a–41a).
// Built from the real raw/ snapshot plus the caches written by scripts/fetch-phase2-texts.ts.

import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';

import { type BuildResult, buildData } from '../scripts/build-berakhot-data';
import { readReviewedPairs } from '../scripts/lib/reviewedPairs';
import { OTHER_BAVLI_EDITIONS } from '../scripts/strategies/mesoratHashasStrategy';
import { APPROVED_FILE, type ApprovedBatch } from '../scripts/strategies/yefehEinayimStrategy';
import { isCuratedTractate, tractateIdForBookTitle } from '../src/app/tractates';
import { HIDDEN_PROVENANCE, ParallelService } from '../src/core/parallelService';
import { liveParallelsFile } from '../src/core/paths';
import { HybridTextRepository } from '../src/core/repositories/hybridTextRepository';
import { StaticJsonRepository } from '../src/core/repositories/staticJsonRepository';
import type { ExternalSnippet, ParallelEntry, Provenance } from '../src/core/types';
import { MemoryLiveCache, SefariaLiveClient } from '../src/lib/sefariaLiveClient';
import { inMemoryLoader } from './helpers/inMemoryData';

const RAW = resolve(__dirname, '..', 'raw');
let result: BuildResult;
let byId: Map<string, ParallelEntry>;
let snippets: Map<string, ExternalSnippet>;
/** Every approved batch in raw/, exactly as the build reads them. */
const batches = readdirSync(RAW)
  .filter((f) => APPROVED_FILE.test(f))
  .sort()
  .map((f) => JSON.parse(readFileSync(resolve(RAW, f), 'utf8')) as ApprovedBatch & { sourcePages: string });
const approvedEntries = batches.flatMap((b) => b.entries);

beforeAll(() => {
  result = buildData({ rawDir: RAW });
  byId = new Map(result.entries.map((e) => [e.id, e]));
  snippets = new Map(result.snippets.map((s) => [s.snippetId, s]));
});

const fromSource = (p: Provenance) => result.entries.filter((e) => e.provenance === p);

describe('Mesoret HaShas, Option 1 (D-026)', () => {
  /** Every Bavli-to-Bavli link of the strategy. Four of them are credited to Sefaria's link index, which has another type for them, or none (D-103). */
  const bavliLinks = () => result.entries.filter((e) => e.category === 'direct-talmud' && (e.provenance === 'mesorat-hashas' || (!e.provenance && e.targetRef.corpus === 'bavli-other')));

  it('keeps only multi-line, low fan-out, non-broad clusters with known lines', () => {
    expect(result.counts['mesorat.clusters']).toBe(684);
    expect(result.counts['mesorat.option1Clusters']).toBe(185);
    // A single line pointing at a whole amud elsewhere has no span to show.
    expect(result.counts['mesorat.droppedWholeAmudClusters']).toBe(12);
    expect(result.counts['mesorat.withinPairs']).toBe(17);
    expect(result.counts['mesorat.crossEntries']).toBe(156);
    expect(bavliLinks()).toHaveLength(17 * 2 + 156);
    expect(bavliLinks().filter((e) => !e.provenance).map((e) => e.linkTypes.join()).sort()).toEqual(['', 'reference', 'reference', 'related']);
    expect(fromSource('mesorat-hashas')).toHaveLength(17 * 2 + 156 - 4);
  });

  it('files every entry under Direct Talmud, tagged by the source that Sefaria gives', () => {
    for (const e of bavliLinks()) {
      expect(e.category, e.id).toBe('direct-talmud');
      expect(e.sources).toEqual(['direct-talmud']);
      expect(e.sourceRef.corpus).toBe('bavli');
      expect(['bavli', 'bavli-other']).toContain(e.targetRef.corpus);
    }
  });

  it('turns within-Berakhot clusters into pivotable pairs that point back at each other', () => {
    const within = fromSource('mesorat-hashas').filter((e) => e.targetRef.corpus === 'bavli');
    expect(within).toHaveLength(34);
    for (const e of within) {
      expect(e.sourceRef.book).toBe('Berakhot');
      expect(e.targetRef.book).toBe('Berakhot');
      expect(e.snippetId).toBeNull();
      const back = byId.get(e.reverseId!);
      expect(back, e.id).toBeDefined();
      expect(back!.provenance).toBe('mesorat-hashas');
      expect(back!.sourceRef.canonicalRef).toBe(e.targetRef.canonicalRef);
      expect(back!.targetRef.canonicalRef).toBe(e.sourceRef.canonicalRef);
      expect(back!.reverseId).toBe(e.id);
    }
  });

  it('shows other tractates as whole William Davidson snippets with context and a Sefaria link, with bidirectional reverse entries for the 7 live catalog tractates (D-029)', () => {
    const cross = bavliLinks().filter((e) => e.targetRef.corpus === 'bavli-other');
    expect(cross).toHaveLength(156);
    const liveById = new Map(result.liveEntries.map((e) => [e.id, e]));
    let liveBidirectional = 0;
    let oneWayOther = 0;

    for (const e of cross) {
      expect(e.targetRef.book).not.toBe('Berakhot');
      const catalogTractate = tractateIdForBookTitle(e.targetRef.book);
      if (catalogTractate && !isCuratedTractate(catalogTractate)) {
        liveBidirectional++;
        expect(e.reverseId, e.id).toBeTruthy();
        const rev = liveById.get(e.reverseId!);
        expect(rev, e.id).toBeDefined();
        expect(rev!.sourceRef.corpus).toBe('bavli');
        expect(rev!.sourceRef.book).toBe(e.targetRef.book);
        expect(rev!.sourceRef.sectionId).toBe(e.targetRef.sectionId.split(' ').at(-1));
        expect(rev!.targetRef.corpus).toBe('bavli');
        expect(rev!.targetRef.book).toBe('Berakhot');
        expect(rev!.targetRef.canonicalRef).toBe(e.sourceRef.canonicalRef);
        expect(rev!.reverseId).toBe(e.id);
        expect(rev!.snippetId).toBeNull();
        expect(rev!.provenance).toBe(e.provenance);
        const liveFile = result.files.get(liveParallelsFile(catalogTractate, 'bavli', rev!.sourceRef.sectionId)) as ParallelEntry[] | undefined;
        expect(liveFile?.some((x) => x.id === rev!.id), rev!.id).toBe(true);
      } else {
        oneWayOther++;
        expect(e.reverseId, e.id).toBeNull();
      }

      const s = snippets.get(e.snippetId!)!;
      expect(s, e.id).toBeDefined();
      expect(s.corpus).toBe('bavli-other');
      expect(s.collection).toBe(e.targetRef.book);
      expect(s.truncated).toBe(false);
      expect(s.segments.map((g) => g.index)).toEqual(
        Array.from({ length: e.targetRef.endSegment! - e.targetRef.startSegment! + 1 }, (_, i) => e.targetRef.startSegment! + i),
      );
      if (s.prevContext) expect(s.prevContext.index).toBe(e.targetRef.startSegment! - 1);
      if (s.nextContext) expect(s.nextContext.index).toBe(e.targetRef.endSegment! + 1);
      expect(s.sefariaUrl).toMatch(/^https:\/\/www\.sefaria\.org\/[A-Za-z_]+\.\d+[ab]\.\d+(-\d+)?$/);
      expect(s.editions.he).toEqual(OTHER_BAVLI_EDITIONS.he);
      expect(s.editions.en).toEqual(OTHER_BAVLI_EDITIONS.en);
      expect(e.targetRef.heRef).toMatch(/^[א-ת]/);
    }

    expect(liveBidirectional).toBe(156);
    expect(oneWayOther).toBe(0);
    expect(
      result.liveEntries.filter((e) => e.category === 'direct-talmud' && (e.provenance === 'mesorat-hashas' || (!e.provenance && e.sourceRef.corpus === 'bavli')) && e.targetRef.corpus === 'bavli' && e.targetRef.book === 'Berakhot'),
    ).toHaveLength(156);
    expect(result.counts['mesorat.liveReverseEntries']).toBe(156);
    expect(result.counts['mesorat.liveReverseSections']).toBe(141);
  });

  it('resolves a bavli-other live-tractate entry and its reverse entry both ways through ParallelService + HybridTextRepository (D-029)', async () => {
    const hybrid = new HybridTextRepository(
      new StaticJsonRepository(inMemoryLoader()),
      new SefariaLiveClient({ cache: new MemoryLiveCache() }),
    );
    const service = new ParallelService(hybrid);
    const fwd = await service.getEntry('bavli', '25b', 'p-b-25b.11--shabbat-150a.8_9', 'berakhot');
    expect(fwd).not.toBeNull();
    const resolvedFwd = await service.resolve(fwd!);
    expect(resolvedFwd.passage?.kind).toBe('companion');

    const rev = await service.getReverse(fwd!);
    expect(rev).not.toBeNull();
    expect(rev!.id).toBe('p-shabbat-150a.8_9--b-25b.11');
    expect(rev!.sourceRef.book).toBe('Shabbat');
    expect(rev!.sourceRef.sectionId).toBe('150a');

    const resolvedRev = await service.resolve(rev!);
    expect(resolvedRev.passage?.kind).toBe('talmud');
    if (resolvedRev.passage?.kind === 'talmud') {
      expect(resolvedRev.passage.displayTitle).toBe('Berakhot 25b');
      expect(resolvedRev.passage.segments.map((s) => s.id)).toEqual(['Berakhot 25b:11']);
    }
    expect((await service.getReverse(rev!))?.id).toBe(fwd!.id);
  });

  it('has full English for every other-tractate snippet (fetched into raw/mh-cache/)', () => {
    expect(result.counts['mesorat.snippetsWithoutEnglish'] ?? 0).toBe(0);
    for (const s of result.snippets.filter((x) => x.corpus === 'bavli-other')) {
      for (const g of s.segments) expect(g.en, g.ref).toBeTruthy();
    }
  });
});

describe('Yefeh Einayim approved batches (D-026)', () => {
  it('reads every approved batch file', () => {
    expect(batches.map((b) => b.sourcePages)).toEqual(['11a-20b', '21a-30b', '2a-5b', '31a-41a', '41b-53a', '53b-64a', '6a-10b', '2a-64a']);
    expect(batches.map((b) => b.entries.length)).toEqual([21, 13, 13, 17, 17, 20, 24, 32]);
  });

  it('builds all 157 approved parallels, keeping the dibbur hamatchil', () => {
    expect(result.counts['yefehEinayim.approvedIn']).toBe(125 + 32);
    // 2a-5b + 6a-10b + 11a-20b + 21a-30b + 31a-41a + 41b-53a + 53b-64a
    expect(result.counts['yefehEinayim.midrashEntries']).toBe(12 + 22 + 18 + 7 + 11 + 5 + 20);
    expect(result.counts['yefehEinayim.talmudPairs']).toBe(1 + 2 + 3 + 6 + 6 + 12 + 0 + 32);
    expect(result.counts['yefehEinayim.dropped.missing-section']).toBeUndefined();
    const ye = fromSource('yefeh-einayim');
    // Three approved pairs are already in Sefaria's graph and merge as Sefaria entries, keeping the dibbur
    // hamatchil (D-026): Berakhot 10b:28 <-> JT 1:1:18, Berakhot 21a:13 <-> JT 1:1:4 (both directions) and
    // Berakhot 38a:14 -> Bereshit Rabbah 15:7. So 94 of 95 Midrash entries and 28 of 30 Yerushalmi pairs stay curated.
    // Plus curated reverse entries from the live Shabbat batches, each pointing at the live Bavli as 'bavli-other'
    // (tests/liveYefehEinayim.test.ts): 4 from Batch 1b (Yerushalmi Berakhot 1:2:8, 1:2:9, 2:6:3, 4:1:16) and 5 from
    // Batch 3 (D-051: 1:1:6, 1:1:7, 1:1:11, 4:3:9, 9:5:16) 1 from Batch 2b (D-052: 4:1:26) 2 from Batch 4 (D-054: 2:3:3, 3:4:8) 1 from Batch 7 (D-061: 9:2:5) and 2 from Batch 9 (D-065: 4:1:20, 6:8:3), plus 3 from the D-071 wording pass (Yerushalmi Berakhot 2:8:8, 7:4:3 and Bavli Berakhot 8b:4) 3 from Batch 11 (D-073: 1:1:33, 2:3:3, 9:3:5) and 3 from Batch 12 (D-076: 2:6:3, 3:1:5, 5:2:13).
    // D-081: Sefaria's whole-amud links for JT 6:1:21, 7:1:5 and 7:1:6 now name the same lines as three more of these pairs
    // (37a:15, 48b:2, 48b:7), so those merge as well: 25 of these 30 Yerushalmi pairs stay curated.
    // The D-081 batch adds 32 pairs: 18 stay curated in both directions, and 14 mark a pair that Sefaria already links.
    expect(ye).toHaveLength(94 + 50 + 4 + 11 + 3 + 3 + 3 + 36);
    expect(result.counts['entries.mergedAcrossProvenance']).toBe(5 + 6 + 28 + 2); // +2 from D-114 Sotah corroboration on Berakhot 50a:12 / 8b:7
    const moved = new Map(readReviewedPairs(RAW).reanchored.map((r) => [`${r.from}|${r.yerushalmi}`, r.to]));
    for (const a of approvedEntries) {
      const source = moved.get(`${a.sourceRef.canonicalRef}|${a.targetRef.sefariaRef}`) ?? a.sourceRef.canonicalRef;
      const e =
        ye.find((x) => x.sourceRef.canonicalRef === source && x.targetRef.canonicalRef === a.targetRef.sefariaRef) ??
        result.entries.find((x) => !x.provenance && x.sourceRef.canonicalRef === source && x.targetRef.canonicalRef === a.targetRef.sefariaRef);
      expect(e, a.id).toBeDefined();
      // Filed under what it points to, not under a category of its own.
      expect(e!.category).toBe(a.targetCategory);
      expect(e!.sourceAnchor).toBe(a.sourceAnchor);
      expect(e!.note).toBeNull(); // references only (D-081)
      if (a.targetCategory === 'midrash') {
        const s = snippets.get(e!.snippetId!);
        expect(s, a.id).toBeDefined();
        expect(s!.corpus).toBe('midrash');
        expect(s!.sefariaUrl).toMatch(/^https:\/\/www\.sefaria\.org\//);
        expect(s!.segments[0]!.he).not.toBe('');
      }
    }
  });

  it('makes the Yerushalmi parallel pivotable, with the anchor only on the Bavli side', () => {
    const fwd = result.entries.find((e) => e.sourceRef.canonicalRef === 'Berakhot 5b:14' && e.targetRef.canonicalRef === 'Jerusalem Talmud Berakhot 2:8:6-7')!;
    expect(fwd.category).toBe('direct-talmud');
    expect(fwd.provenance).toBe('yefeh-einayim');
    const back = byId.get(fwd.reverseId!)!;
    expect(back.sourceRef.canonicalRef).toBe('Jerusalem Talmud Berakhot 2:8:6-7');
    expect(back.targetRef.canonicalRef).toBe('Berakhot 5b:14');
    expect(back.reverseId).toBe(fwd.id);
    expect(back.sourceAnchor).toBeNull();
    expect(back.provenance).toBe('yefeh-einayim');
    expect(back.note).toBe(fwd.note);
  });

  it('leaves out the two rejected auto-resolve candidates', () => {
    const targets = new Set(fromSource('yefeh-einayim').map((e) => e.targetRef.canonicalRef));
    expect(targets.has('Midrash Tanchuma, Vayechi 2:5')).toBe(false);
    expect(targets.has('Bereshit Rabbah 9:3')).toBe(false);
  });
});

describe('provenance and visibility (D-026, D-027)', () => {
  it('keeps the four categories; existing Sefaria entries carry no provenance field', () => {
    expect(new Set(result.entries.map((e) => e.category))).toEqual(new Set(['shared-mishnah', 'direct-talmud', 'tosefta', 'midrash']));
    const provenances = new Set(result.entries.map((e) => e.provenance));
    expect(provenances).toEqual(new Set([undefined, 'mesorat-hashas', 'yefeh-einayim', 'tosefta-kifshutah', 'mareh-hapanim', 'guggenheimer', 'text-comparison']));
    expect(result.counts['provenance.mesorat-hashas.direct-talmud']).toBe(190 - 4); // 4 are Sefaria's link index (D-103)
    expect(result.counts['provenance.yefeh-einayim.direct-talmud']).toBe(50 + 4 + 11 + 3 + 3 + 3 + 36); // 36: 18 pairs on the exact lines of his comments (D-081). + Berakhot (either Talmud) -> Shabbat (D-049, D-051, D-052, D-054, D-061, D-065, D-071, D-073, D-076)
    expect(result.counts['provenance.yefeh-einayim.midrash']).toBe(94);
    expect(result.counts['provenance.tosefta-kifshutah.tosefta']).toBe(32);
    expect(result.counts['provenance.tosefta-kifshutah.direct-talmud']).toBe(2 + 12 + 10 + 1 + 1); // 6 pairs inside Berakhot, 10 from the Yerushalmi to other tractates (D-084, D-085), 47b:5 to Yerushalmi Pesachim (D-092) and 33a:4 to Yerushalmi Yevamot (D-110)
    expect(result.counts['provenance.mareh-hapanim.direct-talmud']).toBe(30 + 27 + 2 + 2); // 15 pairs inside Berakhot, 27 from the Yerushalmi to other tractates (D-085, D-086), 28b:17-22 to Yerushalmi Taanit (D-102), 15a:25 to Yerushalmi Megillah (D-105) and 19b:3-4, 19b:9-11 to Yerushalmi Nazir (D-113)
    expect(result.counts['provenance.guggenheimer.direct-talmud']).toBe(16 + 158 + 7 + 5 + 2); // 8 pairs inside Berakhot (D-081), 158 from the Yerushalmi to other tractates (D-083, D-084), 10b:6-8 to Yerushalmi Pesachim (D-094), 1 to Yerushalmi Beitzah (D-100), 2 to Yerushalmi Rosh Hashanah (D-101) 2 to Yerushalmi Taanit (D-102) 51b:22 to Yerushalmi Shekalim (D-108), 5 to Yerushalmi Yevamot (D-110) and 2 to Yerushalmi Ketubot (D-111). Ten that Sefaria has are its own since D-102
  });

  it('shows every Mesoret HaShas, Yefeh Einayim, Tosefta Kifshutah, Mareh HaPanim and Guggenheimer entry in the reader (D-027, D-032), with the switch-off still working', async () => {
    expect(HIDDEN_PROVENANCE).toEqual([]);
    const repo = new StaticJsonRepository(inMemoryLoader());
    const service = new ParallelService(repo);
    const off = new ParallelService(repo, { hiddenProvenance: ['mesorat-hashas', 'yefeh-einayim', 'tosefta-kifshutah', 'mareh-hapanim', 'guggenheimer', 'text-comparison'] });
    let curated = 0;
    for (const t of ['bavli', 'yerushalmi'] as const) {
      for (const s of (await repo.getManifest()).sections[t]) {
        const raw = await repo.getParallelsForSection(t, s.sectionId);
        const shown = (await service.getMarginSpans(t, s.sectionId)).flatMap((x) => x.entries);
        expect(shown, `${t} ${s.sectionId}`).toHaveLength(raw.length);
        curated += shown.filter((e) => e.provenance).length;
        const hidden = (await off.getMarginSpans(t, s.sectionId)).flatMap((x) => x.entries);
        expect(hidden.filter((e) => e.provenance)).toEqual([]);
      }
    }
    expect(curated).toBe(190 - 4 + 204 + 34 + 22 + 57 + 16 + 158 + 10 + 2 + 6 + 2 + 2); // 2 to Yerushalmi Pesachim (D-092, D-094), 1 to Yerushalmi Beitzah (D-100), 2 to Yerushalmi Rosh Hashanah (D-101) 3 to Yerushalmi Taanit (D-102) 1 to Yerushalmi Megillah (D-105) 1 to Yerushalmi Shekalim (D-108), 6 to Yerushalmi Yevamot (D-110), 2 to Yerushalmi Ketubot (D-111) and 2 to Yerushalmi Nazir (D-113). Two are text comparisons, 28a:9-12 (D-102) and 55a:6 (D-108). Tosefta Kifshutah: 34 + 22 (D-084, D-085). Mareh HaPanim: 57 (D-085, D-086). Guggenheimer: 16 (D-081) + 158 (D-083, D-084). Yefeh Einayim: 180 Berakhot + 24 Berakhot (either Talmud) -> Shabbat (D-049, D-051, D-052, D-054, D-061, D-065, D-071, D-073, D-076)
    const yer = await service.getParallelsCovering('yerushalmi', '2:8', 6, 7);
    expect(yer.some((e) => e.provenance === 'yefeh-einayim')).toBe(true);
  });
});
