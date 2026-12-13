// Per-viewer preferences in localStorage (D-018): display mode and hidden categories.
// Storage can be unavailable (private mode, blocked site data), so every access is guarded.

import { useCallback, useEffect, useState } from 'react';

import type { ParallelCategory } from '../core/types';

export type DisplayMode = 'bilingual' | 'hebrew';

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable — keep the in-memory value only */
  }
}

function useStoredState<T>(key: string, fallback: T, isValid: (v: unknown) => v is T) {
  const [value, setValue] = useState<T>(() => {
    const v = readJson<unknown>(key, fallback);
    return isValid(v) ? v : fallback;
  });
  useEffect(() => writeJson(key, value), [key, value]);
  return [value, setValue] as const;
}

const isMode = (v: unknown): v is DisplayMode => v === 'bilingual' || v === 'hebrew';
const isCategoryList = (v: unknown): v is ParallelCategory[] => Array.isArray(v) && v.every((x) => typeof x === 'string');

export const STORAGE_KEYS = { displayMode: 'ye:displayMode', hidden: 'ye:hiddenCategories' } as const;

export function useDisplayMode() {
  return useStoredState<DisplayMode>(STORAGE_KEYS.displayMode, 'bilingual', isMode);
}

export function useHiddenCategories() {
  const [hidden, setHidden] = useStoredState<ParallelCategory[]>(STORAGE_KEYS.hidden, [], isCategoryList);
  const toggle = useCallback(
    (c: ParallelCategory) => setHidden((h) => (h.includes(c) ? h.filter((x) => x !== c) : [...h, c])),
    [setHidden],
  );
  return [hidden, toggle] as const;
}
