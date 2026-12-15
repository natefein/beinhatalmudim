// Phase 2 data sources (D-026): Mesoret HaShas (Option 1) and the approved Yefeh Einayim batches (2a–41a).
// Built from the real raw/ snapshot plus the caches written by scripts/fetch-phase2-texts.ts.

import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';

import { type BuildResult, buildData } from '../scripts/build-berakhot-data';
import { OTHER_BAVLI_EDITIONS } from '../scripts/strategies/mesoratHashasStrategy';
import { APPROVED_FILE, type ApprovedBatch } from '../scripts/strategies/yefehEinayimStrategy';
import { HIDDEN_PROVENANCE, ParallelService } from '../src/core/parallelService';
import { StaticJsonRepository } from '../src/core/repositories/staticJsonRepository';
import type { ExternalSnippet, ParallelEntry, Provenance } from '../src/core/types';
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
  it('keeps only multi-line, low fan-out, non-broad clusters with known lines', () => {
    expect(result.counts['mesorat.clusters']).toBe(684);
    expect(result.counts['mesorat.option1Clusters']).toBe(185);
    // A single line pointing at a whole amud elsewhere has no span to show.
    expect(result.counts['mesorat.droppedWholeAmudClusters']).toBe(12);
    expect(result.counts['mesorat.withinPairs']).toBe(17);
    expect(result.counts['mesorat.crossEntries']).toBe(156);
    expect(fromSource('mesorat-hashas')).toHaveLength(17 * 2 + 156);
  });

  it('files every entry under Direct Talmud, tagged as found by Mesoret HaShas', () => {
    for (const e of fromSource('mesorat-hashas')) {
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

  it('shows other tractates as whole William Davidson snippets with context and a Sefaria link', () => {
    const cross = fromSource('mesorat-hashas').filter((e) => e.targetRef.corpus === 'bavli-other');
    expect(cross).toHaveLength(156);
    for (const e of cross) {
      expect(e.reverseId).toBeNull();
      expect(e.targetRef.book).not.toBe('Berakhot');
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
    expect(batches.map((b) => b.sourcePages)).toEqual(['11a-20b', '21a-30b', '2a-5b', '31a-41a', '41b-53a', '53b-64a', '6a-10b']);
    expect(batches.map((b) => b.entries.length)).toEqual([21, 13, 13, 17, 17, 20, 24]);
  });

  it('builds all 125 approved parallels, keeping the dibbur hamatchil and note', () => {
    expect(result.counts['yefehEinayim.approvedIn']).toBe(125);
    // 2a-5b + 6a-10b + 11a-20b + 21a-30b + 31a-41a + 41b-53a + 53b-64a
    expect(result.counts['yefehEinayim.midrashEntries']).toBe(12 + 22 + 18 + 7 + 11 + 5 + 20);
    expect(result.counts['yefehEinayim.talmudPairs']).toBe(1 + 2 + 3 + 6 + 6 + 12 + 0);
    expect(result.counts['yefehEinayim.dropped.missing-section']).toBeUndefined();
    const ye = fromSource('yefeh-einayim');
    // Three approved pairs are already in Sefaria's graph and merge as Sefaria entries, keeping the dibbur
    // hamatchil (D-026): Berakhot 10b:28 <-> JT 1:1:18, Berakhot 21a:13 <-> JT 1:1:4 (both directions) and
    // Berakhot 38a:14 -> Bereshit Rabbah 15:7. So 94 of 95 Midrash entries and 28 of 30 Yerushalmi pairs stay curated.
    expect(ye).toHaveLength(94 + 56);
    expect(result.counts['entries.mergedAcrossProvenance']).toBe(5);
    for (const a of approvedEntries) {
      const e =
        ye.find((x) => x.sourceRef.canonicalRef === a.sourceRef.canonicalRef && x.targetRef.canonicalRef === a.targetRef.sefariaRef) ??
        result.entries.find((x) => !x.provenance && x.sourceRef.canonicalRef === a.sourceRef.canonicalRef && x.targetRef.canonicalRef === a.targetRef.sefariaRef);
      expect(e, a.id).toBeDefined();
      // Filed under what it points to, not under a category of its own.
      expect(e!.category).toBe(a.targetCategory);
      expect(e!.sourceAnchor).toBe(a.sourceAnchor);
      if (e!.provenance) expect(e!.note).toBe(a.note);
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
    expect(provenances).toEqual(new Set([undefined, 'mesorat-hashas', 'yefeh-einayim']));
    expect(result.counts['provenance.mesorat-hashas.direct-talmud']).toBe(190);
    expect(result.counts['provenance.yefeh-einayim.direct-talmud']).toBe(56);
    expect(result.counts['provenance.yefeh-einayim.midrash']).toBe(94);
  });

  it('shows every Mesoret HaShas and Yefeh Einayim entry in the reader (D-027), with the switch-off still working', async () => {
    expect(HIDDEN_PROVENANCE).toEqual([]);
    const repo = new StaticJsonRepository(inMemoryLoader());
    const service = new ParallelService(repo);
    const off = new ParallelService(repo, { hiddenProvenance: ['mesorat-hashas', 'yefeh-einayim'] });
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
    expect(curated).toBe(190 + 150);
    const yer = await service.getParallelsCovering('yerushalmi', '2:8', 6, 7);
    expect(yer.some((e) => e.provenance === 'yefeh-einayim')).toBe(true);
  });
});
