// The UI's only door to data (CLAUDE.md §5): one HybridTextRepository + one ParallelService.
// Components use the hooks below; they never fetch files or API endpoints themselves.

import { type ReactNode, createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { ParallelService } from '../core/parallelService';
import { HybridTextRepository } from '../core/repositories/hybridTextRepository';
import type { TextRepository } from '../core/repositories/repository.interface';
import { StaticJsonRepository, fetchLoader } from '../core/repositories/staticJsonRepository';
import type { ConnectionsGraph, CoverageReport, SectionSummary, Talmud } from '../core/types';
import { SefariaLiveClient } from '../lib/sefariaLiveClient';
import { type TractateId, getTractateSectionSummaries } from './tractates';

interface DataContextValue {
  repo: TextRepository;
  service: ParallelService;
}

const DataContext = createContext<DataContextValue | null>(null);

export function DataProvider({ repo, children }: { repo?: TextRepository; children: ReactNode }) {
  const value = useMemo(() => {
    const r =
      repo ??
      new HybridTextRepository(
        new StaticJsonRepository(fetchLoader(`${import.meta.env.BASE_URL}data`)),
        new SefariaLiveClient(),
      );
    return { repo: r, service: new ParallelService(r) };
  }, [repo]);
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData(): DataContextValue {
  const v = useContext(DataContext);
  if (!v) throw new Error('useData must be used inside <DataProvider>');
  return v;
}

export interface AsyncState<T> {
  data: T | undefined;
  error: Error | undefined;
  loading: boolean;
  /** Runs the loader again, for the "Try again" button (D-103). */
  retry: () => void;
}

/** Runs an async loader whenever `key` changes; ignores stale results. */
export function useAsync<T>(key: string | null, load: () => Promise<T>): AsyncState<T> {
  const [state, setState] = useState<Omit<AsyncState<T>, 'retry'> & { key: string | null }>({ data: undefined, error: undefined, loading: key !== null, key });
  const [attempt, setAttempt] = useState(0);
  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  useEffect(() => {
    if (key === null) {
      setState({ data: undefined, error: undefined, loading: false, key });
      return;
    }
    let live = true;
    setState((s) => ({ data: s.key === key ? s.data : undefined, error: undefined, loading: true, key }));
    load().then(
      (data) => live && setState({ data, error: undefined, loading: false, key }),
      (error: unknown) => live && setState({ data: undefined, error: error as Error, loading: false, key }),
    );
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `key` captures every input of `load`
  }, [key, attempt]);
  return useMemo(() => (state.key === key ? { ...state, retry } : { data: undefined, error: undefined, loading: key !== null, retry }), [state, key, retry]);
}

export function useManifest(enabled = true) {
  const { repo } = useData();
  return useAsync(enabled ? 'manifest' : null, () => repo.getManifest());
}

export function useCoverage(enabled = true): AsyncState<CoverageReport | null> {
  const { repo } = useData();
  return useAsync(enabled ? 'coverage' : null, () => (repo.getCoverage ? repo.getCoverage() : Promise.resolve(null)));
}

export function useConnections(enabled = true): AsyncState<ConnectionsGraph | null> {
  const { repo } = useData();
  return useAsync(enabled ? 'connections' : null, () => (repo.getConnections ? repo.getConnections() : Promise.resolve(null)));
}

export function useSection(talmud: Talmud, sectionId: string, tractate: TractateId = 'berakhot') {
  const { repo } = useData();
  return useAsync(`section|${tractate}|${talmud}|${sectionId}`, () => repo.getSection(talmud, sectionId, tractate));
}

export function useMarginSpans(talmud: Talmud, sectionId: string, tractate: TractateId = 'berakhot') {
  const { service } = useData();
  return useAsync(`spans|${tractate}|${talmud}|${sectionId}`, () => service.getMarginSpans(talmud, sectionId, tractate));
}

export function useTractateSections(talmud: Talmud, tractate: TractateId): AsyncState<SectionSummary[]> {
  const { repo } = useData();
  return useAsync(`sections|${tractate}|${talmud}`, () =>
    repo.getSectionsForTractate
      ? repo.getSectionsForTractate(talmud, tractate)
      : tractate === 'berakhot'
        ? repo.getManifest().then((m) => m.sections[talmud] ?? [])
        : Promise.resolve(getTractateSectionSummaries(talmud, tractate)),
  );
}
