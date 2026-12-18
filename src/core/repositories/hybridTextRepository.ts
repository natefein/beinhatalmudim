// Hybrid TextRepository (D-028):
//   - Curated tractates (Berakhot) serve static texts + precomputed parallel indexes from StaticJsonRepository.
//   - Live tractates (Shabbat, Eruvin, Pesachim, Yoma, Sukkah, Megillah, Ta'anit) serve texts from
//     SefariaLiveClient with IndexedDB caching and return [] for parallels with zero network calls (D-005).

import { type TractateId, getTractateSectionSummaries, isAvailableTractate, isCuratedTractate } from '../../app/tractates';
import type { SefariaLiveClient } from '../../lib/sefariaLiveClient';
import type { ConnectionsGraph, CoverageReport, DataManifest, ExternalSnippet, ParallelEntry, Section, SectionSummary, Talmud } from '../types';
import type { SnippetOptions, TextRepository } from './repository.interface';
import type { StaticJsonRepository } from './staticJsonRepository';

export class HybridTextRepository implements TextRepository {
  constructor(
    private readonly staticRepo: StaticJsonRepository,
    private readonly liveClient: SefariaLiveClient,
  ) {}

  getManifest(): Promise<DataManifest> {
    return this.staticRepo.getManifest();
  }

  getSection(talmud: Talmud, sectionId: string, tractate: TractateId = 'berakhot'): Promise<Section | null> {
    if (isCuratedTractate(tractate)) {
      return this.staticRepo.getSection(talmud, sectionId, tractate);
    }
    return this.liveClient.getSection(talmud, tractate, sectionId);
  }

  getParallelsForSection(talmud: Talmud, sectionId: string, tractate: TractateId = 'berakhot'): Promise<ParallelEntry[]> {
    if (isCuratedTractate(tractate)) {
      return this.staticRepo.getParallelsForSection(talmud, sectionId, 'berakhot');
    }
    if (isAvailableTractate(tractate)) {
      // Precomputed reverse back-links to Berakhot (D-029); zero Sefaria API calls (D-005).
      return this.staticRepo.getParallelsForSection(talmud, sectionId, tractate);
    }
    return Promise.resolve([]);
  }

  async getSnippet(snippetId: string, opts?: SnippetOptions): Promise<ExternalSnippet | null> {
    try {
      const staticSnippet = await this.staticRepo.getSnippet(snippetId);
      if (staticSnippet) return staticSnippet;
    } catch {
      // Fall through to live Sefaria hydration if the static asset lookup fails.
    }
    return this.liveClient.getSnippet(snippetId, opts);
  }

  async getSectionsForTractate(talmud: Talmud, tractate: TractateId = 'berakhot'): Promise<SectionSummary[]> {
    if (isCuratedTractate(tractate)) {
      return (await this.staticRepo.getManifest()).sections[talmud] ?? [];
    }
    return getTractateSectionSummaries(talmud, tractate);
  }

  getCoverage(): Promise<CoverageReport | null> {
    return this.staticRepo.getCoverage();
  }

  getConnections(): Promise<ConnectionsGraph | null> {
    return this.staticRepo.getConnections();
  }
}
