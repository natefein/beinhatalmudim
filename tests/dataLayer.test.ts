// Milestone 2 contract tests for StaticJsonRepository and ParallelService (SPEC Flows A–C, D-005/D-006).

import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it, vi } from 'vitest';

import { COMMENTARY_TRACTATES } from '../src/app/shasCatalog';
import { TRACTATES, type TractateId, hasTalmud } from '../src/app/tractates';
import { ParallelService } from '../src/core/parallelService';
import { CONNECTIONS_FILE, COVERAGE_FILE } from '../src/core/paths';
import { parseRef, rangesOverlap } from '../src/core/refRange';
import { type DataLoader, StaticJsonRepository, fetchLoader } from '../src/core/repositories/staticJsonRepository';
import { CATEGORY_ORDER, type ConnectionsGraph, type CoverageReport, type DataManifest, type ParallelEntry } from '../src/core/types';
import { builtFiles, inMemoryLoader } from './helpers/inMemoryData';

let repo: StaticJsonRepository;
let service: ParallelService;
let manifest: DataManifest;

beforeAll(async () => {
  repo = new StaticJsonRepository(inMemoryLoader());
  service = new ParallelService(repo);
  manifest = await repo.getManifest();
});

describe('StaticJsonRepository', () => {
  it('loads the manifest, a section, its parallels, and a snippet', async () => {
    expect(manifest.sections.bavli[0]!.sectionId).toBe('2a');
    const section = await repo.getSection('bavli', '2a');
    expect(section!.segments[0]!.id).toBe('Berakhot 2a:1');
    expect((await repo.getParallelsForSection('bavli', '2a')).length).toBeGreaterThan(0);
    const snippet = await repo.getSnippet('Tosefta Berakhot 1:3');
    expect(snippet!.collection).toBe('Tosefta Berakhot');
  });

  it('returns null / [] for unknown sections and snippets instead of throwing', async () => {
    expect(await repo.getSection('bavli', '99a')).toBeNull();
    expect(await repo.getSection('yerushalmi', '../manifest')).toBeNull();
    expect(await repo.getParallelsForSection('yerushalmi', '12:1')).toEqual([]);
    expect(await repo.getSnippet('Tosefta Nonexistent 1:1')).toBeNull();
  });

  it('only requests files for section ids listed in the manifest', async () => {
    const loader = vi.fn(inMemoryLoader());
    const r = new StaticJsonRepository(loader);
    await r.getSection('bavli', '2a; rm -rf');
    expect(loader.mock.calls.map((c) => c[0])).toEqual(['manifest.json']);
  });

  it('requests each file at most once (cache)', async () => {
    const loader = vi.fn(inMemoryLoader());
    const r = new StaticJsonRepository(loader);
    await Promise.all([r.getSection('bavli', '2a'), r.getSection('bavli', '2a'), r.getParallelsForSection('bavli', '2a')]);
    await r.getSection('bavli', '2a');
    const counts = loader.mock.calls.reduce<Record<string, number>>((acc, [p]) => ({ ...acc, [p]: (acc[p] ?? 0) + 1 }), {});
    expect(counts).toEqual({ 'manifest.json': 1, 'bavli/2a.json': 1, 'parallels/bavli-2a.json': 1 });
  });

  it('does not cache failures: a failed load is retried on the next call', async () => {
    const good = inMemoryLoader();
    let failNext = true;
    const flaky: DataLoader = async (p) => {
      if (p === 'bavli/2b.json' && failNext) {
        failNext = false;
        throw new Error('network down');
      }
      return good(p);
    };
    const r = new StaticJsonRepository(flaky);
    await expect(r.getSection('bavli', '2b')).rejects.toThrow('network down');
    expect((await r.getSection('bavli', '2b'))!.sectionId).toBe('2b');
  });

  it('rejects with a clear message when the manifest is missing', async () => {
    const r = new StaticJsonRepository(async () => null);
    await expect(r.getManifest()).rejects.toThrow(/build:data/);
  });
});

describe('ParallelService — margin rail', () => {
  it('builds one span per source range, in reading order, with icons in display order', async () => {
    const spans = await service.getMarginSpans('bavli', '2a');
    expect(spans.length).toBeGreaterThan(0);
    for (let i = 1; i < spans.length; i++) {
      expect(spans[i]!.sourceRef.startSegment!).toBeGreaterThanOrEqual(spans[i - 1]!.sourceRef.startSegment!);
    }
    for (const span of spans) {
      const order = span.icons.map((i) => CATEGORY_ORDER.indexOf(i.category));
      expect(order).toEqual([...order].sort((a, b) => a - b));
      for (const icon of span.icons) {
        const distinct = new Set(span.entries.filter((e) => e.category === icon.category).map((e) => e.targetRef.canonicalRef));
        expect(icon.count).toBe(distinct.size);
      }
    }
  });

  it('shows the opening Mishnah span 2a:1-5 with a Shared Mishnah icon', async () => {
    const span = (await service.getMarginSpans('bavli', '2a')).find((s) => s.key === 'Berakhot 2a:1-5');
    expect(span?.icons.map((i) => i.category)).toContain('shared-mishnah');
  });

  it('never anchors parallels on Hadran lines', async () => {
    for (const s of manifest.sections.bavli) {
      const section = (await repo.getSection('bavli', s.sectionId))!;
      const hadran = section.segments.filter((g) => g.kind === 'hadran').map((g) => g.index);
      for (const span of await service.getMarginSpans('bavli', s.sectionId)) {
        const covered = (i: number) => i >= span.sourceRef.startSegment! && i <= span.sourceRef.endSegment!;
        const lines = Array.from({ length: span.sourceRef.endSegment! - span.sourceRef.startSegment! + 1 }, (_, k) => span.sourceRef.startSegment! + k);
        expect(lines.every((i) => hadran.includes(i)), `${span.key} is only Hadran`).toBe(false);
        expect(hadran.filter(covered).length === lines.length).toBe(false);
      }
    }
  });
});

describe('ParallelService — companion pane', () => {
  it('groups the parallels for a line in display order', async () => {
    const groups = await service.getGroupedParallels('bavli', '2b', 8);
    const order = groups.map((g) => CATEGORY_ORDER.indexOf(g.category));
    expect(order).toEqual([...order].sort((a, b) => a - b));
    expect(groups.map((g) => g.category)).toEqual(expect.arrayContaining(['direct-talmud', 'tosefta']));
  });

  it('hydrates a Talmud target with one muted context line on each side, inside the section', async () => {
    const entry = (await service.getParallelsCovering('bavli', '2b', 8)).find((e) => e.targetRef.canonicalRef === 'Jerusalem Talmud Berakhot 1:1:5')!;
    const { passage } = await service.resolve(entry);
    expect(passage?.kind).toBe('talmud');
    if (passage?.kind !== 'talmud') return;
    expect(passage.segments.map((s) => s.id)).toEqual(['Jerusalem Talmud Berakhot 1:1:5']);
    expect(passage.prevContext?.id).toBe('Jerusalem Talmud Berakhot 1:1:4');
    expect(passage.nextContext?.id).toBe('Jerusalem Talmud Berakhot 1:1:6');
  });

  it('returns no previous context at a section edge (no cross-section fetch in v1)', async () => {
    const entry = (await service.getParallelsCovering('bavli', '2a', 1)).find((e) => e.targetRef.canonicalRef === 'Jerusalem Talmud Berakhot 1:1:1')!;
    const { passage } = await service.resolve(entry);
    expect(passage?.kind === 'talmud' && passage.prevContext).toBeNull();
  });

  it('hydrates a Tosefta/Midrash target as a companion snippet', async () => {
    const entry = (await service.getParallelsCovering('bavli', '3b', 11)).find((e) => e.category === 'tosefta')!;
    const { passage } = await service.resolve(entry);
    expect(passage?.kind).toBe('companion');
    if (passage?.kind === 'companion') expect(passage.snippet.snippetId).toBe(entry.snippetId);
  });

  it('resolves every target in a sample of sections without failures', async () => {
    const sample = ['2a', '10b', '34b', '64a'];
    for (const id of sample) {
      for (const e of await repo.getParallelsForSection('bavli', id)) {
        expect((await service.resolve(e)).passage, e.id).not.toBeNull();
      }
    }
  });
});

describe('ParallelService — pivot', () => {
  it('finds an entry by id within its source section (URL ?parallel=)', async () => {
    const e = await service.getEntry('bavli', '2a', 'p-b-2a.1_5--y-1.1.1');
    expect(e?.targetRef.canonicalRef).toBe('Jerusalem Talmud Berakhot 1:1:1');
    expect(await service.getEntry('bavli', '2a', 'nope')).toBeNull();
  });

  it('returns the reverse entry pointing back to where the reader came from', async () => {
    const forward = (await service.getEntry('bavli', '2a', 'p-b-2a.1_5--y-1.1.1')) as ParallelEntry;
    const reverse = await service.getReverse(forward);
    expect(reverse?.sourceRef.canonicalRef).toBe('Jerusalem Talmud Berakhot 1:1:1');
    expect(rangesOverlap(reverse!.targetRef, parseRef('Berakhot 2a:1-5')!)).toBe(true);
  });

  it('every Talmud entry in the build has a reverse entry the service can load', async () => {
    // Ungated, so curated Berakhot pairs (D-026) are checked too; other-tractate snippets have no reverse.
    const ungated = new ParallelService(repo, { hiddenProvenance: [] });
    let checked = 0;
    for (const t of ['bavli', 'yerushalmi'] as const) {
      for (const s of manifest.sections[t]) {
        for (const e of await repo.getParallelsForSection(t, s.sectionId)) {
          if (e.category !== 'direct-talmud' && e.category !== 'shared-mishnah') continue;
          if (e.targetRef.corpus === 'bavli-other') continue;
          expect(await ungated.getReverse(e), e.id).not.toBeNull();
          checked++;
        }
      }
    }
    expect(checked).toBeGreaterThan(900);
  });

  it('has no reverse for Tosefta/Midrash entries', async () => {
    const e = (await service.getParallelsCovering('bavli', '3b', 11)).find((x) => x.category === 'tosefta')!;
    expect(await service.getReverse(e)).toBeNull();
  });
});

describe('refRange helpers', () => {
  it('parses Talmud, Tosefta and Midrash refs', () => {
    expect(parseRef('Berakhot 2a:1-5')).toEqual({ corpus: 'bavli', sectionId: '2a', startSegment: 1, endSegment: 5 });
    expect(parseRef('Jerusalem Talmud Berakhot 1:1')).toEqual({ corpus: 'yerushalmi', sectionId: '1:1' });
    expect(parseRef('Tosefta Shabbat (Lieberman) 12:12')).toEqual({ corpus: 'tosefta', sectionId: 'Tosefta Shabbat (Lieberman) 12', startSegment: 12, endSegment: 12 });
    expect(parseRef('Sifra, Emor, Chapter 4 8')).toEqual({ corpus: 'midrash', sectionId: 'Sifra, Emor, Chapter 4 8' });
    expect(parseRef('Berakhot 2a:x')).toBeNull();
  });

  it('treats a whole section as overlapping every line in it, and different sections as disjoint', () => {
    expect(rangesOverlap(parseRef('Jerusalem Talmud Berakhot 1:1')!, parseRef('Jerusalem Talmud Berakhot 1:1:33')!)).toBe(true);
    expect(rangesOverlap(parseRef('Berakhot 2a:1-5')!, parseRef('Berakhot 2a:5')!)).toBe(true);
    expect(rangesOverlap(parseRef('Berakhot 2a:1-5')!, parseRef('Berakhot 2a:6')!)).toBe(false);
    expect(rangesOverlap(parseRef('Berakhot 2a:1')!, parseRef('Berakhot 2b:1')!)).toBe(false);
  });

  it('serves every built file through the in-memory loader (sanity)', () => {
    // 1021 before Phase 2, + 154 Mesoret HaShas snippets + 10 new Yefeh Einayim Midrash snippets (D-026;
    // the 11th, Midrash Tehillim 4:11, was already a Midrash snippet).
    // Needs the texts from scripts/fetch-phase2-texts.ts in raw/.
    // + 17 new Midrash snippet files for the approved Yefeh Einayim 6a–10b batch,
    // + 24 for 11a–20b, 21a–30b and 31a–41a, + 17 for 41b–53a and 53b–64a.
    // + 63 precomputed reverse parallel files for the 7 live catalog tractates (D-029),
    // + 1,565 additional baseline parallel files across all 7 live catalog tractates (D-030; 1,628 live files total),
    // + 1 Pesachim section added by Tosefta Kifshutah pilot (D-032; 1,629 live files total),
    // + 1 coverage.json auto-generated coverage report (D-033),
    // + 8 pre-baked static Tosefta Berakhot (Lieberman) snippet files for Berakhot TK (D-032),
    // + 407 live parallel files for the 5 remaining Seder Moed tractates (shekalim, beitzah, rosh-hashanah, moed-katan, chagigah; D-035, incl. 1 section added by TK),
    // + 327 live parallel files for the 10 remaining Seder Zeraim tractates (peah..bikkurim, Yerushalmi-only; D-036, incl. 7 sections added by TK),
    // + 1 connections.json macro book-level connections graph (D-037),
    // + 722 live parallel files for Yevamot and Ketubot (Seder Nashim Batch 1; D-038),
    // + 614 live parallel files for Nedarim, Nazir, and Sotah (Seder Nashim Batch 2, incl. +2 sections added by TK; D-038),
    // + 459 live parallel files for Gittin and Kiddushin (Seder Nashim Batch 3; D-038),
    // + 1,017 live parallel files for Bava Kamma, Bava Metzia, and Bava Batra (Seder Nezikin Batch 1, incl. +4 sections added by TK; D-040),
    // + 789 live parallel files for Sanhedrin, Makkot, Shevuot, Avodah Zarah, and Horayot (Seder Nezikin Batch 2; D-042)
    //   + 6 newly populated cross-Seder sections on existing tractates (D-042),
    // + 1,207 live parallel files for Seder Kodashim (9 Bavli-only tractates) and Niddah, incl. newly populated
    //   cross-Seder sections on existing tractates (D-043),
    // + 1 newly populated section (Nedarim 7a) from the Shabbat 2a–11b Yefeh Einayim batch (D-048).
    // + 4 curated Shabbat snippets (3a, 9b.1, 9b.3, 11a.8) for Yerushalmi Berakhot reverses (D-049),
    // + 5 more (30a.7, 32b.8, 34b.3, 35b.2, 35b.3) from Batch 3 (D-051).
    // + 2 more (23b.5, 24a.3) from the D-071 wording pass.
    // + 1 newly populated section (Shabbat 154a) and 3 curated Shabbat snippets (146a.3, 150b.8, 150b.11) from Batch 12 (D-076).
    // + 15 more curated Bavli snippets for the pairs of D-084.
    // - 2 sections whose only link was dropped in D-087 (Shabbat 144a and 157b).
    // + 6 snippets of Yerushalmi Shabbat for Bavli Berakhot, + 1 section (Pesachim 106b) and - 7 whose only link was dropped (D-088).
    // + 2 snippets of Yerushalmi Pesachim for Bavli Berakhot (D-092), + 5 more (D-094).
    // - 1 section whose only link was dropped in D-095 (Eruvin 5b).
    // + 3 snippets of Yerushalmi Eruvin for Bavli Berakhot (D-096).
    // + 1 snippet of Yerushalmi Yoma for Bavli Berakhot, + 3 sections (Yoma 10b, 48b and 79a) and - 5 whose only link was a wrong
    //   page (D-098).
    // + 5 snippets of Yerushalmi Sukkah for Bavli Berakhot, + 1 section (Sukkah 55a) and - 1 whose only link was a wrong page (D-099).
    // + 2 snippets of Yerushalmi Beitzah for Bavli Berakhot (D-100).
    // + 4 snippets of Yerushalmi Rosh Hashanah for Bavli Berakhot (D-101).
    // + 27 snippets of Yerushalmi Taanit for Bavli Berakhot (D-102).
    // + 45 pages whose first parallels are Mesorat HaShas links of one line (D-103).
    // + 8 snippets of Yerushalmi Megillah for Bavli Berakhot (D-105).
    // + 6 snippets of Yerushalmi Moed Katan for Bavli Berakhot, and the list of Ketubot 4a (D-106).
    // + 3 snippets of Yerushalmi Shekalim for Bavli Berakhot 51b, 55a and 60a (D-108).
    // + 4 snippets of Yerushalmi Yevamot for Bavli Berakhot 10b, 33a, 47b, 63b and 64a, and - 1 section whose only link was dropped (Chullin 20a; D-110).
    // + 2 snippets of Yerushalmi Ketubot for Bavli Berakhot 47b and 63a, and the list of Ketubot 30b (D-111).
    // + 5 snippets of Yerushalmi Nedarim for Bavli Berakhot, - 3 empty sections after dropping whole-page links (Eruvin 62b, Nedarim 2a, Nedarim 67b) (D-112).
    // + 4 snippets of Yerushalmi Nazir for Bavli Berakhot (D-113),
    // + 4 snippets of Yerushalmi Sotah for Bavli Berakhot and + 1 live amud file (D-114).
    expect(builtFiles().size).toBe(8772);
  });
});

describe('CoverageReport (public/data/coverage.json, D-033)', () => {
  it('names on /updates each tractate whose commentary lists are in raw/, and no other (D-098); Shekalim has no Bavli, so it has no list of its own Bavli (D-108)', () => {
    const raw = resolve(__dirname, '..', 'raw');
    const lists = (id: TractateId) => [...(hasTalmud(id, 'bavli') ? [`guggenheimer/${id}-pairs.json`] : []), `guggenheimer/jt-${id}-other-tractates.json`, `mareh-hapanim/${id}-pairs.json`, `tosefta-kifshutah/${id}-pairs.json`];
    expect([...COMMENTARY_TRACTATES].sort()).toEqual(TRACTATES.filter((id) => lists(id).every((f) => existsSync(resolve(raw, f)))).sort());
  });

  it('exists on disk and in the in-memory build with exact totals matching all built parallel files', async () => {
    const diskPath = resolve(__dirname, '..', 'public', 'data', COVERAGE_FILE);
    expect(existsSync(diskPath)).toBe(true);
    const fromDisk = JSON.parse(readFileSync(diskPath, 'utf8')) as CoverageReport;
    const fromRepo = await repo.getCoverage();
    expect(fromRepo).toEqual(fromDisk);
    expect(fromRepo!.schemaVersion).toBe(1);
    expect(fromRepo!.tractates.map((tr) => tr.id)).toEqual([...TRACTATES]);

    const allBuiltParallels = [...builtFiles().entries()]
      .filter(([p]) => p.startsWith('parallels/') && p.endsWith('.json'))
      .flatMap(([, text]) => JSON.parse(text) as ParallelEntry[]);

    expect(fromRepo!.totals.tractatesLive).toBe(TRACTATES.length);
    expect(fromRepo!.totals.totalParallels).toBe(allBuiltParallels.length);
    expect(fromRepo!.totals.totalParallels).toBeGreaterThan(10000);

    for (const tr of fromRepo!.tractates) {
      expect(tr.totalParallels).toBeGreaterThan(0);
      const catSum = tr.categories.sharedMishnah + tr.categories.directTalmud + tr.categories.tosefta + tr.categories.midrash;
      const srcSum =
        tr.sources.baseline.count +
        tr.sources.mesoratHashas.count +
        tr.sources.toseftaKifshutah.count +
        tr.sources.yefehEinayim.count +
        (tr.sources.marehHapanim?.count ?? 0) +
        (tr.sources.guggenheimer?.count ?? 0) +
        (tr.sources.textComparison?.count ?? 0);
      expect(catSum).toBe(tr.totalParallels);
      expect(srcSum).toBe(tr.totalParallels);
      expect(tr.sources.baseline.active).toBe(true);
      expect(tr.sources.mesoratHashas.active).toBe(hasTalmud(tr.id as TractateId, 'bavli'));
    }

    // 48 / 48 Shas (D-043): every Bavli tractate carries Mesoret HaShas
    expect(fromRepo!.totals.tractatesLive).toBe(48);
    expect(fromRepo!.totals.bySource.mesoratHashas.tractates).toBe(37);
    expect(fromRepo!.totals.bySource.mesoratHashas.applicable).toBe(37);
    // Lieberman boundary preserved: post-Lieberman Nezikin, Kodashim & Niddah stay outside TK scope (D-042, D-043)
    expect(fromRepo!.totals.bySource.toseftaKifshutah.tractates).toBe(33);
    expect(fromRepo!.totals.bySource.toseftaKifshutah.applicable).toBe(33);
    expect(fromRepo!.totals.bySource.yefehEinayim.tractates).toBe(2);
    expect(fromRepo!.totals.bySource.yefehEinayim.entries).toBeGreaterThan(100);
  });
});

describe('ConnectionsGraph (public/data/connections.json, D-037)', () => {
  it('exists on disk and in-memory with all 4 corpora, pure Hebrew titles, deduplicated pairs, and within-masechet edges', async () => {
    const diskPath = resolve(__dirname, '..', 'public', 'data', CONNECTIONS_FILE);
    expect(existsSync(diskPath)).toBe(true);
    const fromDisk = JSON.parse(readFileSync(diskPath, 'utf8')) as ConnectionsGraph;
    const fromRepo = await repo.getConnections();
    expect(fromRepo).toEqual(fromDisk);
    expect(fromRepo!.schemaVersion).toBe(1);

    const byCorpus = {
      bavli: fromRepo!.nodes.filter((n) => n.corpus === 'bavli'),
      yerushalmi: fromRepo!.nodes.filter((n) => n.corpus === 'yerushalmi'),
      tosefta: fromRepo!.nodes.filter((n) => n.corpus === 'tosefta'),
      midrash: fromRepo!.nodes.filter((n) => n.corpus === 'midrash'),
    };
    expect(byCorpus.bavli).toHaveLength(37);
    expect(byCorpus.yerushalmi).toHaveLength(39);
    expect(byCorpus.tosefta.length).toBeGreaterThan(20);
    expect(byCorpus.midrash.length).toBeGreaterThan(20);

    // Normalized Tosefta: no duplicate Standard-vs-Lieberman nodes
    expect(byCorpus.tosefta.some((n) => /\(Lieberman\)/i.test(n.titleEn))).toBe(false);

    // Every book node carries non-empty English and pure-Hebrew titles
    for (const node of fromRepo!.nodes) {
      expect(node.titleEn.length).toBeGreaterThan(0);
      expect(node.titleHe, node.id).toMatch(/[א-ת]/);
      expect(node.titleHe, node.id).not.toMatch(/[A-Za-z]/);
    }

    // Deduplicated totals and within-masechet / cross-book accounting
    expect(fromRepo!.totals.books).toBe(fromRepo!.nodes.length);
    expect(fromRepo!.edges.length).toBeGreaterThan(1000);
    expect(fromRepo!.totals.connections).toBe(fromRepo!.totals.withinMasechet + fromRepo!.totals.crossBook);
    expect(fromRepo!.totals.withinMasechet).toBeGreaterThan(5000);
    expect(fromRepo!.totals.crossBook).toBeGreaterThan(4000);
    // 35 Bavli self-loops: Makkot and Horayot have no within-tractate Mesoret HaShas links (D-042, D-043); Me'ilah has them since D-103
    expect(fromRepo!.edges.filter((e) => e.source === e.target)).toHaveLength(35);
    expect(edgeIdsWithoutSelfLoop(fromRepo!)).toEqual(['bavli:horayot', 'bavli:makkot']);
    // With all 48 Shas tractates in the catalog, no Talmud reference falls outside it (D-043)
    expect(fromRepo!.totals.omittedOutOfCatalogTalmud).toBe(0);

    const edgeById = new Map(fromRepo!.edges.map((e) => [e.id, e]));
    // 1. Within-book self-loops (Bavli Shabbat <-> Bavli Shabbat, Bavli Yevamot <-> Bavli Yevamot)
    const shabbatSelf = edgeById.get('bavli:shabbat--bavli:shabbat');
    expect(shabbatSelf?.sameTractate).toBe(true);
    expect(shabbatSelf!.total).toBeGreaterThan(20);
    const yevamotSelf = edgeById.get('bavli:yevamot--bavli:yevamot');
    expect(yevamotSelf?.sameTractate).toBe(true);
    expect(yevamotSelf!.total).toBeGreaterThan(20);
    // 2. Same-tractate Bavli <-> Yerushalmi (Moed & Nashim)
    const shabbatBvJt = edgeById.get('bavli:shabbat--yerushalmi:shabbat');
    expect(shabbatBvJt?.sameTractate).toBe(true);
    expect(shabbatBvJt!.total).toBeGreaterThan(50);
    const yevamotBvJt = edgeById.get('bavli:yevamot--yerushalmi:yevamot');
    expect(yevamotBvJt?.sameTractate).toBe(true);
    expect(yevamotBvJt!.total).toBeGreaterThan(200);
    expect(yevamotBvJt!.byProvenance.toseftaKifshutah).toBeGreaterThan(0);
    const ketubotBvJt = edgeById.get('bavli:ketubot--yerushalmi:ketubot');
    expect(ketubotBvJt?.sameTractate).toBe(true);
    expect(ketubotBvJt!.byProvenance.toseftaKifshutah).toBeGreaterThan(0);
    expect(edgeById.get('bavli:yevamot--tosefta:yevamot')!.byProvenance.toseftaKifshutah).toBeGreaterThan(50);
    expect(edgeById.get('bavli:ketubot--tosefta:ketubot')!.byProvenance.toseftaKifshutah).toBeGreaterThan(40);
    expect(edgeById.get('bavli:nedarim--yerushalmi:nedarim')!.byProvenance.toseftaKifshutah).toBeGreaterThan(10);
    expect(edgeById.get('bavli:nazir--yerushalmi:nazir')!.byProvenance.toseftaKifshutah).toBeGreaterThan(10);
    expect(edgeById.get('bavli:sotah--yerushalmi:sotah')!.byProvenance.toseftaKifshutah).toBeGreaterThan(10);
    expect(edgeById.get('bavli:nedarim--tosefta:nedarim')!.byProvenance.toseftaKifshutah).toBeGreaterThan(25);
    expect(edgeById.get('bavli:nazir--tosefta:nazir')!.byProvenance.toseftaKifshutah).toBeGreaterThan(35);
    expect(edgeById.get('bavli:sotah--tosefta:sotah')!.byProvenance.toseftaKifshutah).toBeGreaterThan(25);
    expect(edgeById.get('bavli:gittin--yerushalmi:gittin')!.byProvenance.toseftaKifshutah).toBeGreaterThan(10);
    expect(edgeById.get('bavli:gittin--tosefta:gittin')!.byProvenance.toseftaKifshutah).toBeGreaterThan(50);
    expect(edgeById.get('tosefta:gittin--yerushalmi:gittin')!.byProvenance.toseftaKifshutah).toBeGreaterThan(20);
    expect(edgeById.get('bavli:kiddushin--yerushalmi:kiddushin')!.byProvenance.toseftaKifshutah).toBeGreaterThan(0);
    expect(edgeById.get('bavli:kiddushin--tosefta:kiddushin')!.byProvenance.toseftaKifshutah).toBeGreaterThan(20);
    expect(edgeById.get('tosefta:kiddushin--yerushalmi:kiddushin')!.byProvenance.toseftaKifshutah).toBeGreaterThan(10);
    expect(edgeById.get('bavli:bava-kamma--yerushalmi:bava-kamma')!.byProvenance.toseftaKifshutah).toBeGreaterThan(10);
    expect(edgeById.get('bavli:bava-kamma--tosefta:bava-kamma')!.byProvenance.toseftaKifshutah).toBeGreaterThan(70);
    expect(edgeById.get('tosefta:bava-kamma--yerushalmi:bava-kamma')!.byProvenance.toseftaKifshutah).toBeGreaterThan(15);
    expect(edgeById.get('bavli:bava-metzia--yerushalmi:bava-metzia')!.byProvenance.toseftaKifshutah).toBeGreaterThan(0);
    expect(edgeById.get('bavli:bava-metzia--tosefta:bava-metzia')!.byProvenance.toseftaKifshutah).toBeGreaterThan(60);
    expect(edgeById.get('tosefta:bava-metzia--yerushalmi:bava-metzia')!.byProvenance.toseftaKifshutah).toBeGreaterThan(10);
    expect(edgeById.get('bavli:bava-batra--yerushalmi:bava-batra')!.byProvenance.toseftaKifshutah).toBeGreaterThan(0);
    expect(edgeById.get('bavli:bava-batra--tosefta:bava-batra')!.byProvenance.toseftaKifshutah).toBeGreaterThan(40);
    expect(edgeById.get('tosefta:bava-batra--yerushalmi:bava-batra')!.byProvenance.toseftaKifshutah).toBeGreaterThan(10);
    // Lieberman wrote no volume on the tractates below. The only Tosefta Kifshutah credits there come from comments of his
    // on Berakhot (D-084), Shabbat (D-091), Pesachim (D-092), Eruvin (D-097), Yoma (D-098), Sukkah (D-099), Beitzah (D-100), Rosh Hashanah (D-101), Taanit (D-102), Megillah (D-105), Moed Katan (D-106), Chagigah (D-107), Shekalim (D-108), Yevamot (D-110) and Ketubot (D-111) that were read by hand, so they are listed one by one.
    const TK_FROM_BERAKHOT: Record<string, number> = {
      'bavli:avodah-zarah--yerushalmi:avodah-zarah': 1,
      'bavli:avodah-zarah--yerushalmi:berakhot': 1,
      'bavli:chullin--yerushalmi:berakhot': 2,
      'bavli:menachot--yerushalmi:berakhot': 3,
      'bavli:niddah--yerushalmi:berakhot': 1,
      'bavli:zevachim--yerushalmi:yoma': 4, // D-085, D-098
      'bavli:sanhedrin--yerushalmi:shabbat': 1, // D-091
      'bavli:keritot--yerushalmi:shabbat': 4, // D-091
      'bavli:chullin--yerushalmi:shabbat': 1, // D-091
      'bavli:zevachim--yerushalmi:shabbat': 1, // D-091
      'bavli:bekhorot--yerushalmi:shabbat': 1, // D-091
      'bavli:sanhedrin--yerushalmi:pesachim': 3, // D-092
      'bavli:zevachim--yerushalmi:pesachim': 4, // D-092
      'bavli:menachot--yerushalmi:pesachim': 2, // D-092, D-093
      'bavli:chullin--yerushalmi:pesachim': 1, // D-092
      'bavli:temurah--yerushalmi:pesachim': 1, // D-092
      'bavli:menachot--yerushalmi:eruvin': 1, // D-097
      'bavli:keritot--yerushalmi:yoma': 1, // D-098
      'bavli:meilah--yerushalmi:yoma': 1, // D-098
      'bavli:sanhedrin--yerushalmi:sukkah': 1, // D-099
      'bavli:arakhin--yerushalmi:sukkah': 1, // D-099
      'bavli:zevachim--yerushalmi:sukkah': 1, // D-099
      'bavli:chullin--yerushalmi:beitzah': 4, // D-100
      'bavli:bekhorot--yerushalmi:beitzah': 1, // D-100
      'bavli:menachot--yerushalmi:beitzah': 1, // D-100
      'bavli:bekhorot--yerushalmi:rosh-hashanah': 1, // D-101
      'bavli:menachot--yerushalmi:rosh-hashanah': 1, // D-101
      'bavli:bekhorot--yerushalmi:yevamot': 1, // D-110
      'bavli:chullin--yerushalmi:yevamot': 2, // D-110
      'bavli:makkot--yerushalmi:yevamot': 1, // D-110
      'bavli:chullin--yerushalmi:ketubot': 1, // D-111
      'bavli:makkot--yerushalmi:ketubot': 1, // D-111
      'bavli:sanhedrin--yerushalmi:nedarim': 1, // D-112
      'bavli:shevuot--yerushalmi:nedarim': 4, // D-112
      'bavli:chullin--yerushalmi:nedarim': 1, // D-112
      'bavli:meilah--yerushalmi:nedarim': 1, // D-112
      'bavli:sanhedrin--yerushalmi:nazir': 1, // D-113
      'bavli:menachot--yerushalmi:nazir': 2, // D-113
      'bavli:shevuot--yerushalmi:nazir': 1, // D-113
      'bavli:keritot--yerushalmi:nazir': 2, // D-113
      'bavli:niddah--yerushalmi:nazir': 3, // D-113
      'bavli:zevachim--yerushalmi:nazir': 2, // D-113
      'bavli:sanhedrin--yerushalmi:sotah': 2, // D-114
      'bavli:chullin--yerushalmi:sotah': 1, // D-114
      'bavli:avodah-zarah--yerushalmi:gittin': 2, // D-115
      'bavli:chullin--yerushalmi:gittin': 1, // D-115
      'bavli:arakhin--yerushalmi:shekalim': 1, // D-108
      'bavli:bava-batra--yerushalmi:shekalim': 1, // D-108
      'bavli:bava-metzia--yerushalmi:shekalim': 3, // D-108
      'bavli:bekhorot--yerushalmi:shekalim': 1, // D-108
      'bavli:chullin--yerushalmi:shekalim': 1, // D-108
      'bavli:horayot--yerushalmi:shekalim': 2, // D-108
      'bavli:keritot--yerushalmi:shekalim': 4, // D-108
      'bavli:menachot--yerushalmi:shekalim': 2, // D-108
      'bavli:sanhedrin--yerushalmi:shekalim': 1, // D-108
      'bavli:temurah--yerushalmi:shekalim': 3, // D-108
      'bavli:zevachim--yerushalmi:shekalim': 2, // D-108
      'bavli:sanhedrin--yerushalmi:chagigah': 1, // D-107
      'bavli:avodah-zarah--yerushalmi:moed-katan': 1, // D-106
      'bavli:arakhin--yerushalmi:megillah': 3, // D-105
      'bavli:bava-metzia--yerushalmi:megillah': 1, // D-105
      'bavli:horayot--yerushalmi:megillah': 1, // D-105
      'bavli:menachot--yerushalmi:megillah': 1, // D-105
      'bavli:sanhedrin--yerushalmi:megillah': 1, // D-105
      'bavli:shevuot--yerushalmi:megillah': 1, // D-105
      'bavli:zevachim--yerushalmi:megillah': 1, // D-105
      'bavli:arakhin--yerushalmi:taanit': 3, // D-102
      'bavli:sanhedrin--yerushalmi:taanit': 1, // D-102
    };
    // D-042: Seder Nezikin Batch 2 (post-Lieberman: baseline + Mesoret HaShas only, no TK of its own)
    for (const t of ['sanhedrin', 'makkot', 'shevuot', 'avodah-zarah', 'horayot']) {
      const bvJt = edgeById.get(`bavli:${t}--yerushalmi:${t}`);
      expect(bvJt?.sameTractate, t).toBe(true);
      expect(bvJt!.total, t).toBeGreaterThan(50);
      expect(bvJt!.byProvenance.toseftaKifshutah, t).toBe(TK_FROM_BERAKHOT[bvJt!.id] ?? 0);
    }
    expect(edgeById.get('bavli:sanhedrin--yerushalmi:sanhedrin')!.total).toBeGreaterThan(300);
    expect(edgeById.get('bavli:berakhot--bavli:sanhedrin')!.byProvenance.mesoratHashas).toBeGreaterThanOrEqual(10);
    for (const e of fromRepo!.edges) {
      if (/(sanhedrin|makkot|shevuot|avodah-zarah|horayot)/.test(e.id)) expect(e.byProvenance.toseftaKifshutah, e.id).toBe(TK_FROM_BERAKHOT[e.id] ?? 0);
    }
    // D-043: Seder Kodashim (Bavli-only) and Niddah (post-Lieberman: no TK of their own)
    for (const t of ['zevachim', 'menachot', 'chullin', 'bekhorot', 'arakhin', 'temurah', 'keritot', 'meilah', 'tamid']) {
      expect(fromRepo!.nodes.some((n) => n.id === `yerushalmi:${t}`), t).toBe(false);
      expect(fromRepo!.nodes.find((n) => n.id === `bavli:${t}`)?.readerPath, t).toBe(`/bavli/${t}/${t === 'tamid' ? '25b' : '2a'}`);
    }
    expect(edgeById.get('bavli:zevachim--bavli:zevachim')!.total).toBeGreaterThan(30);
    expect(edgeById.get('bavli:menachot--bavli:zevachim')!.byProvenance.mesoratHashas).toBeGreaterThan(50);
    expect(edgeById.get('bavli:niddah--yerushalmi:niddah')!.total).toBeGreaterThan(100);
    for (const e of fromRepo!.edges) {
      if (/(zevachim|menachot|chullin|bekhorot|arakhin|temurah|keritot|meilah|tamid|niddah)/.test(e.id)) expect(e.byProvenance.toseftaKifshutah, e.id).toBe(TK_FROM_BERAKHOT[e.id] ?? 0);
    }
    // 3. Same-tractate Yerushalmi <-> Tosefta (Zeraim; undirected edge id sorts alphabetically: tosefta < yerushalmi)
    const sheviitJtTos = edgeById.get('tosefta:sheviit--yerushalmi:sheviit');
    expect(sheviitJtTos?.sameTractate).toBe(true);
    expect(sheviitJtTos!.total).toBeGreaterThan(50);

    // 4. D-041 Multi-source provenance corroboration on Berakhot (including Yefeh Einayim Tosefta!)
    const berTos = edgeById.get('bavli:berakhot--tosefta:berakhot')!;
    expect(berTos.sameTractate).toBe(true);
    expect(berTos.byProvenance.yefehEinayim).toBeGreaterThanOrEqual(5);
    expect(berTos.byProvenance.toseftaKifshutah).toBeGreaterThanOrEqual(30);
    expect(
      berTos.byProvenance.baseline +
        berTos.byProvenance.mesoratHashas +
        berTos.byProvenance.toseftaKifshutah +
        berTos.byProvenance.yefehEinayim,
    ).toBeGreaterThan(berTos.total);

    // Every edge has valid category sums, overlapping provenance bounds (D-041), and a valid reader sample path
    for (const e of fromRepo!.edges) {
      expect(e.total).toBeGreaterThan(0);
      const catSum = e.byCategory.sharedMishnah + e.byCategory.directTalmud + e.byCategory.tosefta + e.byCategory.midrash;
      const provSum = e.byProvenance.baseline + e.byProvenance.mesoratHashas + e.byProvenance.toseftaKifshutah + e.byProvenance.yefehEinayim + (e.byProvenance.marehHapanim ?? 0) + (e.byProvenance.guggenheimer ?? 0) + (e.byProvenance.textComparison ?? 0);
      expect(catSum, e.id).toBe(e.total);
      expect(provSum, e.id).toBeGreaterThanOrEqual(e.total);
      expect(e.byProvenance.baseline, e.id).toBeLessThanOrEqual(e.total);
      expect(e.byProvenance.mesoratHashas, e.id).toBeLessThanOrEqual(e.total);
      expect(e.byProvenance.toseftaKifshutah, e.id).toBeLessThanOrEqual(e.total);
      expect(e.byProvenance.yefehEinayim, e.id).toBeLessThanOrEqual(e.total);
      expect(e.sampleReaderPath, e.id).toMatch(/^\/(bavli|yerushalmi)\/[a-z-]+\//);
    }
  });
});

// Static hosting with SPA fallback (D-023): a missing data file must still read as "not found".
describe('fetchLoader on a static host', () => {
  const respond = (body: string, status: number, type: string) =>
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(body, { status, headers: { 'content-type': type } }));

  it('parses JSON, maps 404 to null, and treats an index.html fallback (200 text/html) as missing', async () => {
    const load = fetchLoader('/data/');
    const spy = respond('{"ok":true}', 200, 'application/json');
    expect(await load('manifest.json')).toEqual({ ok: true });
    expect(spy).toHaveBeenCalledWith('/data/manifest.json');
    respond('Not found', 404, 'text/plain');
    expect(await load('bavli/99z.json')).toBeNull();
    respond('<!doctype html><div id="root"></div>', 200, 'text/html; charset=utf-8');
    expect(await load('bavli/99z.json')).toBeNull();
    respond('oops', 500, 'text/plain');
    await expect(load('bavli/2a.json')).rejects.toThrow(/HTTP 500/);
    vi.restoreAllMocks();
  });
});

function edgeIdsWithoutSelfLoop(graph: ConnectionsGraph): string[] {
  const loops = new Set(graph.edges.filter((e) => e.source === e.target).map((e) => e.source));
  return graph.nodes
    .filter((n) => n.corpus === 'bavli' && !loops.has(n.id))
    .map((n) => n.id)
    .sort();
}
