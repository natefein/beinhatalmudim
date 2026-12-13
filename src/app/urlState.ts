// URL is the single source of truth for navigation (D-009):
//   /bavli/2a
//   /yerushalmi/1:1?span=1-5&parallel=<id>&cat=tosefta&highlight=3-4

import { useCallback, useEffect, useState } from 'react';

import { CATEGORY_ORDER, type ParallelCategory, type Talmud } from '../core/types';

export type LineRange = [number, number];

export interface ReaderLocation {
  talmud: Talmud;
  sectionId: string;
  /** Source span whose parallels are open in the companion window. */
  span: LineRange | null;
  /** The parallel currently shown (entry id within the source section). */
  parallel: string | null;
  /** Category the companion list was opened from (scrolls/marks that group). */
  cat: ParallelCategory | null;
  /** Lines to highlight on arrival (after a pivot). */
  highlight: LineRange | null;
}

export const DEFAULT_LOCATION: ReaderLocation = {
  talmud: 'bavli',
  sectionId: '2a',
  span: null,
  parallel: null,
  cat: null,
  highlight: null,
};

const parseRange = (v: string | null): LineRange | null => {
  if (!v) return null;
  const m = v.match(/^(\d+)(?:-(\d+))?$/);
  if (!m) return null;
  const s = Number(m[1]);
  const e = m[2] ? Number(m[2]) : s;
  return s >= 1 && e >= s ? [s, e] : null;
};
const formatRange = (r: LineRange) => (r[0] === r[1] ? String(r[0]) : `${r[0]}-${r[1]}`);

export function parseLocation(pathname: string, search: string): ReaderLocation | null {
  const m = pathname.match(/^\/(bavli|yerushalmi)\/([^/]+)\/?$/);
  if (!m) return null;
  const sectionId = decodeURIComponent(m[2]!);
  const talmud = m[1] as Talmud;
  const valid = talmud === 'bavli' ? /^\d+[ab]$/.test(sectionId) : /^\d+:\d+$/.test(sectionId);
  if (!valid) return null;
  const q = new URLSearchParams(search);
  const cat = q.get('cat');
  return {
    talmud,
    sectionId,
    span: parseRange(q.get('span')),
    parallel: q.get('parallel') || null,
    cat: cat && (CATEGORY_ORDER as readonly string[]).includes(cat) ? (cat as ParallelCategory) : null,
    highlight: parseRange(q.get('highlight')),
  };
}

export function formatLocation(loc: ReaderLocation): string {
  const q = new URLSearchParams();
  if (loc.span) q.set('span', formatRange(loc.span));
  if (loc.parallel) q.set('parallel', loc.parallel);
  if (loc.cat) q.set('cat', loc.cat);
  if (loc.highlight) q.set('highlight', formatRange(loc.highlight));
  const qs = q.toString();
  return `/${loc.talmud}/${loc.sectionId}${qs ? `?${qs}` : ''}`;
}

export interface NavigateOptions {
  /** Replace the current history entry instead of pushing a new one. */
  replace?: boolean;
  /** Mark the entry as "companion opened here", so closing can simply go back. */
  companion?: boolean;
}

/** Reads the location from the URL and keeps it in sync with back/forward navigation. */
export function useReaderLocation() {
  const read = () => parseLocation(window.location.pathname, window.location.search);
  const [loc, setLoc] = useState<ReaderLocation | null>(read);

  useEffect(() => {
    const onPop = () => setLoc(read());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = useCallback((next: ReaderLocation, opts: NavigateOptions = {}) => {
    const url = formatLocation(next);
    const state = { companion: Boolean(opts.companion) };
    if (opts.replace) window.history.replaceState(state, '', url);
    else window.history.pushState(state, '', url);
    setLoc(next);
  }, []);

  return { loc, navigate };
}

/** True when the current history entry was pushed by opening the companion window. */
export const openedCompanionHere = (): boolean =>
  Boolean((window.history.state as { companion?: boolean } | null)?.companion);
