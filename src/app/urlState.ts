// URL is the single source of truth for navigation (D-009, D-028, D-031, D-033):
//   Home:      /
//   Updates:   /updates, and likewise /connections and /about
//   Canonical: /bavli/<tractate>/<sectionId>   e.g. /bavli/berakhot/2a, /yerushalmi/shabbat/1:1
//   Legacy:    /bavli/2a, /yerushalmi/1:1      (resolved to berakhot and normalized via replaceState)
//   Query:     ?span=1-5&parallel=<id>&cat=tosefta&highlight=3-4&compare=<sefariaRef>

import { useCallback, useEffect, useState } from 'react';

import { CATEGORY_ORDER, type ParallelCategory, type Talmud } from '../core/types';
import { ACTIVE_TRACTATE, type TractateId, amudOrdinal, defaultSectionForTractate, firstSectionId, hasTalmud, isTractateId } from './tractates';

export type LineRange = [number, number];

export interface ReaderLocation {
  talmud: Talmud;
  tractate: TractateId;
  sectionId: string;
  /** Source span whose parallels are open in the companion window. */
  span: LineRange | null;
  /** The parallel currently shown (entry id within the source section). */
  parallel: string | null;
  /** Category the companion list was opened from (scrolls/marks that group). */
  cat: ParallelCategory | null;
  /** Lines to highlight on arrival (after a pivot). */
  highlight: LineRange | null;
  /** Reserved for arbitrary companion comparison (?compare=<sefariaRef>, D-028). */
  compare: string | null;
}

export const DEFAULT_LOCATION: ReaderLocation = {
  talmud: 'bavli',
  tractate: ACTIVE_TRACTATE,
  sectionId: '2a',
  span: null,
  parallel: null,
  cat: null,
  highlight: null,
  compare: null,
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

const isLegacyBerakhotPath = (pathname: string): boolean => /^\/(bavli|yerushalmi)\/[^/]+\/?$/.test(pathname);

export const isHomePath = (pathname: string): boolean => pathname === '/' || pathname === '';

export const isUpdatesPath = (pathname: string): boolean => /^\/updates\/?$/.test(pathname);

export const isConnectionsPath = (pathname: string): boolean => /^\/connections\/?$/.test(pathname);

export const isAboutPath = (pathname: string): boolean => /^\/about\/?$/.test(pathname);

/** The pages around the reader. They share one header, one footer and one frame. */
export type SitePage = 'home' | 'connections' | 'updates' | 'about';

export const SITE_PATH: Record<SitePage, string> = { home: '/', connections: '/connections', updates: '/updates', about: '/about' };

export type AppRoute =
  | { view: 'home' }
  | { view: 'updates' }
  | { view: 'connections' }
  | { view: 'about' }
  | { view: 'reader'; loc: ReaderLocation };

export function parseRoute(pathname: string, search: string): AppRoute | null {
  if (isHomePath(pathname)) return { view: 'home' };
  if (isUpdatesPath(pathname)) return { view: 'updates' };
  if (isConnectionsPath(pathname)) return { view: 'connections' };
  if (isAboutPath(pathname)) return { view: 'about' };
  const loc = parseLocation(pathname, search);
  return loc ? { view: 'reader', loc } : null;
}

export function parseLocation(pathname: string, search: string): ReaderLocation | null {
  let talmud: Talmud;
  let tractate: TractateId;
  let rawSection: string;

  const canonical = pathname.match(/^\/(bavli|yerushalmi)\/([a-z-]+)\/([^/]+)\/?$/);
  if (canonical) {
    if (!isTractateId(canonical[2]!)) return null;
    talmud = canonical[1] as Talmud;
    tractate = canonical[2];
    rawSection = canonical[3]!;
    // Single-Talmud tractate normalization (e.g. /bavli/shekalim/2a -> /yerushalmi/shekalim/1:1, D-035)
    if (!hasTalmud(tractate, talmud)) {
      const def = defaultSectionForTractate(tractate);
      return {
        talmud: def.talmud,
        tractate,
        sectionId: def.sectionId,
        span: null,
        parallel: null,
        cat: null,
        highlight: null,
        compare: null,
      };
    }
  } else {
    const legacy = pathname.match(/^\/(bavli|yerushalmi)\/([^/]+)\/?$/);
    if (!legacy) return null;
    talmud = legacy[1] as Talmud;
    tractate = 'berakhot';
    rawSection = legacy[2]!;
  }

  const sectionId = decodeURIComponent(rawSection);
  const valid = talmud === 'bavli' ? /^\d+[ab]$/.test(sectionId) : /^\d+:\d+$/.test(sectionId);
  if (!valid) return null;

  // Tractates whose Bavli opens after 2a (Tamid 25b, D-043): earlier amudim normalize to the first amud.
  if (talmud === 'bavli') {
    const first = firstSectionId('bavli', tractate);
    if (amudOrdinal(sectionId) < amudOrdinal(first)) {
      return { talmud, tractate, sectionId: first, span: null, parallel: null, cat: null, highlight: null, compare: null };
    }
  }

  const q = new URLSearchParams(search);
  const cat = q.get('cat');
  return {
    talmud,
    tractate,
    sectionId,
    span: parseRange(q.get('span')),
    parallel: q.get('parallel') || null,
    cat: cat && (CATEGORY_ORDER as readonly string[]).includes(cat) ? (cat as ParallelCategory) : null,
    highlight: parseRange(q.get('highlight')),
    compare: q.get('compare')?.trim() || null,
  };
}

export function formatLocation(loc: ReaderLocation): string {
  const q = new URLSearchParams();
  if (loc.span) q.set('span', formatRange(loc.span));
  if (loc.parallel) q.set('parallel', loc.parallel);
  if (loc.cat) q.set('cat', loc.cat);
  if (loc.highlight) q.set('highlight', formatRange(loc.highlight));
  if (loc.compare) q.set('compare', loc.compare);
  const qs = q.toString();
  return `/${loc.talmud}/${loc.tractate}/${loc.sectionId}${qs ? `?${qs}` : ''}`;
}

export interface NavigateOptions {
  /** Replace the current history entry instead of pushing a new one. */
  replace?: boolean;
  /** Mark the entry as "companion opened here", so closing can simply go back. */
  companion?: boolean;
}

/** Reads the current route from the URL and keeps it in sync with back/forward navigation. */
export function useReaderLocation() {
  const read = (): AppRoute => parseRoute(window.location.pathname, window.location.search) ?? { view: 'home' };
  const [route, setRoute] = useState<AppRoute>(read);

  useEffect(() => {
    // Normalize legacy 2-segment Berakhot URLs (/bavli/2a -> /bavli/berakhot/2a), trailing slash on /updates/,
    // and malformed non-root paths (/unknown/foo -> /) without pushing extra history entries (D-028, D-031, D-033).
    const normalizeUrl = () => {
      const path = window.location.pathname;
      if (isHomePath(path)) return;
      if (isUpdatesPath(path)) {
        if (path !== '/updates') window.history.replaceState(window.history.state, '', '/updates');
        return;
      }
      if (isConnectionsPath(path)) {
        if (path !== '/connections') window.history.replaceState(window.history.state, '', '/connections');
        return;
      }
      if (isAboutPath(path)) {
        if (path !== '/about') window.history.replaceState(window.history.state, '', '/about');
        return;
      }
      const parsed = parseLocation(path, window.location.search);
      if (parsed) {
        const canonicalPath = `/${parsed.talmud}/${parsed.tractate}/${parsed.sectionId}`;
        if (isLegacyBerakhotPath(path) || path.replace(/\/$/, '') !== canonicalPath) {
          window.history.replaceState(window.history.state, '', formatLocation(parsed));
        }
        return;
      }
      window.history.replaceState(null, '', '/');
    };
    normalizeUrl();
    const onPop = () => {
      normalizeUrl();
      setRoute(read());
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = useCallback((next: ReaderLocation, opts: NavigateOptions = {}) => {
    const url = formatLocation(next);
    const state = { companion: Boolean(opts.companion) };
    if (opts.replace) window.history.replaceState(state, '', url);
    else window.history.pushState(state, '', url);
    setRoute({ view: 'reader', loc: next });
  }, []);

  /** Opens Home, /connections, /updates or /about at its top. A link to the page already open adds no history entry. */
  const navigatePage = useCallback((page: SitePage) => {
    const path = SITE_PATH[page];
    if (window.location.pathname !== path) window.history.pushState(null, '', path);
    window.scrollTo(0, 0);
    setRoute({ view: page });
  }, []);

  const navigateReaderPath = useCallback((readerUrl: string) => {
    const u = new URL(readerUrl, 'https://beinhatalmudim.local');
    const parsed = parseLocation(u.pathname, u.search);
    if (!parsed) return;
    navigate(parsed);
  }, [navigate]);

  const loc = route.view === 'reader' ? route.loc : null;
  return {
    route,
    loc,
    isHome: route.view === 'home',
    isUpdates: route.view === 'updates',
    isConnections: route.view === 'connections',
    isAbout: route.view === 'about',
    navigate,
    navigatePage,
    navigateReaderPath,
  };
}

/** True when the current history entry was pushed by opening the companion window. */
export const openedCompanionHere = (): boolean =>
  Boolean((window.history.state as { companion?: boolean } | null)?.companion);
