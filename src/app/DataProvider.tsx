// The UI's only door to data (CLAUDE.md §5): one StaticJsonRepository + one ParallelService.
// Components use the hooks below; they never fetch files or Sefaria URLs themselves.

import { type ReactNode, createContext, useContext, useEffect, useMemo, useState } from 'react';

import { ParallelService } from '../core/parallelService';
import type { TextRepository } from '../core/repositories/repository.interface';
import { StaticJsonRepository, fetchLoader } from '../core/repositories/staticJsonRepository';
import type { Talmud } from '../core/types';

interface DataContextValue {
  repo: TextRepository;
  service: ParallelService;
}

const DataContext = createContext<DataContextValue | null>(null);

export function DataProvider({ repo, children }: { repo?: TextRepository; children: ReactNode }) {
  const value = useMemo(() => {
    const r = repo ?? new StaticJsonRepository(fetchLoader(`${import.meta.env.BASE_URL}data`));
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
}

/** Runs an async loader whenever `key` changes; ignores stale results. */
export function useAsync<T>(key: string | null, load: () => Promise<T>): AsyncState<T> {
  const [state, setState] = useState<AsyncState<T> & { key: string | null }>({ data: undefined, error: undefined, loading: key !== null, key });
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
  }, [key]);
  return state.key === key ? state : { data: undefined, error: undefined, loading: key !== null };
}

export function useManifest() {
  const { repo } = useData();
  return useAsync('manifest', () => repo.getManifest());
}

export function useSection(talmud: Talmud, sectionId: string) {
  const { repo } = useData();
  return useAsync(`section|${talmud}|${sectionId}`, () => repo.getSection(talmud, sectionId));
}

export function useMarginSpans(talmud: Talmud, sectionId: string) {
  const { service } = useData();
  return useAsync(`spans|${talmud}|${sectionId}`, () => service.getMarginSpans(talmud, sectionId));
}
