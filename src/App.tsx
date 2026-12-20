// URL-driven layout (D-009) with the double-window companion (D-007).

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

import { CATEGORY_META } from './app/categories';
import { useConnections, useCoverage, useManifest, useMarginSpans, useSection, useTractateSections } from './app/DataProvider';
import { MESSAGES, type UiLang, UiLangContext, talmudRefLabel } from './app/i18n';
import { useParallelDiff } from './app/parallelDiff';
import { type DisplayMode, useDisplayMode, useHiddenCategories, useUiLang } from './app/preferences';
import { type ScrollAnchor, captureAnchor, restoreAnchor } from './app/scrollAnchor';
import { type TractateId, defaultSectionForTractate, firstSectionId, getTractateSectionSummaries, isCuratedTractate, tractateIdForBookTitle } from './app/tractates';
import { DESKTOP_QUERY, useMediaQuery } from './app/useMediaQuery';
import { type ReaderLocation, openedCompanionHere, useReaderLocation } from './app/urlState';
import { AboutDialog } from './components/AboutDialog';
import { AttributionFooter } from './components/AttributionFooter';
import { CompanionPane, useSelectedEntry } from './components/CompanionPane';
import { ConnectionsPage } from './components/ConnectionsPage';
import { HomeScreen } from './components/HomeScreen';
import { useResolved } from './components/ParallelCard';
import { ReaderPane } from './components/ReaderPane';
import { TopBar } from './components/TopBar';
import { UpdatesPage } from './components/UpdatesPage';
import type { MarginSpan } from './core/parallelService';
import type { DataManifest, ParallelCategory, ParallelEntry, Talmud } from './core/types';

const cleared = (loc: ReaderLocation): ReaderLocation => ({
  ...loc,
  span: null,
  parallel: null,
  cat: null,
  highlight: null,
  compare: null,
});

export function App() {
  const { route, navigate, navigateHome, navigateUpdates, navigateConnections, navigateReaderPath } = useReaderLocation();
  const [uiLang, setUiLang] = useUiLang();
  const [aboutOpen, setAboutOpen] = useState(false);
  const openAbout = useCallback(() => setAboutOpen(true), []);
  const closeAbout = useCallback(() => setAboutOpen(false), []);
  // Keep `/` at zero network requests: load manifest only in reader/About, coverage.json only on `/updates`,
  // and connections.json only on `/connections` (D-031, D-033, D-037).
  const manifest = useManifest(route.view === 'reader' || aboutOpen);
  const coverage = useCoverage(route.view === 'updates');
  const connections = useConnections(route.view === 'connections');

  useEffect(() => {
    document.documentElement.lang = uiLang;
  }, [uiLang]);

  const openSection = useCallback(
    (talmud: Talmud, tractate: TractateId, sectionId: string) =>
      navigate({ talmud, tractate, sectionId, span: null, parallel: null, cat: null, highlight: null, compare: null }),
    [navigate],
  );

  return (
    <UiLangContext.Provider value={uiLang}>
      {route.view === 'reader' ? (
        <Reader
          loc={route.loc}
          manifest={manifest.data}
          uiLang={uiLang}
          setUiLang={setUiLang}
          onOpenAbout={openAbout}
          onOpenUpdates={() => navigateUpdates()}
          onOpenConnections={() => navigateConnections()}
          onGoHome={() => navigateHome()}
          navigate={navigate}
        />
      ) : route.view === 'updates' ? (
        <UpdatesPage
          coverage={coverage.data}
          loading={coverage.loading}
          onGoHome={() => navigateHome()}
          onOpenConnections={() => navigateConnections()}
          onOpenTractate={openSection}
          onOpenAbout={openAbout}
          onSetUiLang={setUiLang}
        />
      ) : route.view === 'connections' ? (
        <ConnectionsPage
          graph={connections.data}
          loading={connections.loading}
          onGoHome={() => navigateHome()}
          onOpenUpdates={() => navigateUpdates()}
          onOpenReaderPath={navigateReaderPath}
          onOpenAbout={openAbout}
          onSetUiLang={setUiLang}
        />
      ) : (
        <HomeScreen
          onOpenSection={openSection}
          onOpenReaderPath={navigateReaderPath}
          onOpenAbout={openAbout}
          onOpenUpdates={() => navigateUpdates()}
          onOpenConnections={() => navigateConnections()}
          onSetUiLang={setUiLang}
        />
      )}
      <AboutDialog
        open={aboutOpen}
        onClose={closeAbout}
        manifest={manifest.data}
        onOpenUpdates={() => navigateUpdates()}
        onOpenConnections={() => navigateConnections()}
      />
    </UiLangContext.Provider>
  );
}

function Reader({
  loc,
  manifest,
  uiLang,
  setUiLang,
  onOpenAbout,
  onOpenUpdates,
  onOpenConnections,
  onGoHome,
  navigate,
}: {
  loc: ReaderLocation;
  manifest: DataManifest | undefined;
  uiLang: UiLang;
  setUiLang: (l: UiLang) => void;
  onOpenAbout: () => void;
  onOpenUpdates: () => void;
  onOpenConnections: () => void;
  onGoHome: () => void;
  navigate: ReturnType<typeof useReaderLocation>['navigate'];
}) {
  const desktop = useMediaQuery(DESKTOP_QUERY);
  const [mode, setMode] = useDisplayMode();
  const [hidden, toggleHidden] = useHiddenCategories();
  const t = MESSAGES[uiLang];
  const section = useSection(loc.talmud, loc.sectionId, loc.tractate);
  const spans = useMarginSpans(loc.talmud, loc.sectionId, loc.tractate);
  const tractateSections = useTractateSections(loc.talmud, loc.tractate);
  const pickerSections =
    tractateSections.data ??
    (isCuratedTractate(loc.tractate)
      ? (manifest?.sections[loc.talmud] ?? [])
      : getTractateSectionSummaries(loc.talmud, loc.tractate));
  const primaryRef = useRef<HTMLElement>(null);
  const companionRef = useRef<HTMLDivElement>(null);
  const pendingAnchors = useRef<{ primary: ScrollAnchor | null; companion: ScrollAnchor | null } | null>(null);
  const companionOpen = Boolean(loc.span || loc.parallel);

  // ---- open parallel + "Highlight differences" (D-020): toggle is local state, off by default.
  const selected = useSelectedEntry(loc);
  const resolved = useResolved(loc.parallel ? (selected.data ?? null) : null);
  const [diffOn, setDiffOn] = useState(false);
  const diff = useParallelDiff(diffOn && Boolean(loc.parallel), section.data, loc.span, resolved.data);
  const toggleDiff = useCallback(() => setDiffOn((d) => !d), []);

  // ---- spans: apply category filters; whole-section spans go to the top of the margin rail, never above the text (D-046)
  const { railSpans, wholeKeys, hasParallels, allFiltered } = useMemo(() => {
    const all = spans.data ?? [];
    const len = section.data?.segments.length ?? 0;
    const visible = (s: MarginSpan): MarginSpan | null => {
      const icons = s.icons.filter((i) => !hidden.includes(i.category));
      return icons.length ? { ...s, icons } : null;
    };
    const whole = all.filter((s) => s.sourceRef.startSegment === 1 && s.sourceRef.endSegment === len);
    const rest = all.filter((s) => !whole.includes(s));
    const railSpans = [...whole, ...rest].map(visible).filter((s): s is MarginSpan => !!s);
    return {
      railSpans,
      wholeKeys: new Set(whole.map((s) => s.key)) as ReadonlySet<string>,
      hasParallels: all.length > 0 || spans.loading,
      allFiltered: all.length > 0 && railSpans.length === 0,
    };
  }, [spans.data, spans.loading, section.data, hidden]);

  // ---- navigation actions
  const navigateSection = useCallback(
    (sectionId: string, talmud: Talmud = loc.talmud, tractate: TractateId = loc.tractate) =>
      navigate({ ...cleared(loc), talmud, tractate, sectionId }),
    [loc, navigate],
  );

  const openSpan = useCallback(
    (span: MarginSpan, category: ParallelCategory) => {
      const inCategory = span.entries.filter((e) => e.category === category);
      const targets = new Set(inCategory.map((e) => e.targetRef.canonicalRef));
      const single = span.entries.length === 1 || targets.size === 1 ? inCategory[0]! : null;
      navigate(
        {
          ...loc,
          span: [span.sourceRef.startSegment!, span.sourceRef.endSegment!],
          parallel: single?.id ?? null,
          cat: category,
          highlight: null,
        },
        // First open pushes a history entry (so Back closes it); switching spans while open replaces.
        companionOpen ? { replace: true, companion: openedCompanionHere() } : { companion: true },
      );
    },
    [loc, navigate, companionOpen],
  );

  const selectEntry = useCallback(
    (e: ParallelEntry) => navigate({ ...loc, parallel: e.id, cat: e.category }, { replace: true, companion: openedCompanionHere() }),
    [loc, navigate],
  );
  const showList = useCallback(() => navigate({ ...loc, parallel: null }, { replace: true, companion: openedCompanionHere() }), [loc, navigate]);

  const close = useCallback(() => {
    if (openedCompanionHere()) window.history.back();
    else navigate({ ...loc, span: null, parallel: null, cat: null }, { replace: true });
  }, [loc, navigate]);

  const pivot = useCallback(
    (entry: ParallelEntry) => {
      const t = entry.targetRef;
      if (t.corpus !== 'bavli' && t.corpus !== 'yerushalmi' && !(t.corpus === 'bavli-other' && entry.reverseId)) return;
      const targetTalmud: Talmud = t.corpus === 'bavli-other' ? 'bavli' : t.corpus;
      const targetTractate: TractateId = tractateIdForBookTitle(t.book) ?? loc.tractate;
      const targetSectionId = t.corpus === 'bavli-other' ? (t.sectionId.split(' ').at(-1) ?? t.sectionId) : t.sectionId;
      const range: [number, number] = [t.startSegment ?? 1, t.endSegment ?? t.startSegment ?? 1];
      navigate({
        talmud: targetTalmud,
        tractate: targetTractate,
        sectionId: targetSectionId,
        highlight: range,
        // Desktop: the companion shows the reverse parallel back to where the reader came from.
        span: desktop && entry.reverseId ? range : null,
        parallel: desktop ? entry.reverseId : null,
        cat: desktop && entry.reverseId ? entry.category : null,
        compare: null,
      });
    },
    [navigate, desktop, loc.tractate],
  );

  // ---- display toggle keeps the visible line anchored in both panes
  const changeMode = useCallback(
    (m: DisplayMode) => {
      if (m === mode) return;
      pendingAnchors.current = { primary: captureAnchor(primaryRef.current), companion: captureAnchor(companionRef.current) };
      setMode(m);
    },
    [mode, setMode],
  );
  // Switching the interface language (D-022) re-wraps chrome text, so it keeps the reading position too.
  const changeUiLang = useCallback(
    (l: UiLang) => {
      if (l === uiLang) return;
      pendingAnchors.current = { primary: captureAnchor(primaryRef.current), companion: captureAnchor(companionRef.current) };
      setUiLang(l);
    },
    [uiLang, setUiLang],
  );
  useLayoutEffect(() => {
    const p = pendingAnchors.current;
    if (!p) return;
    pendingAnchors.current = null;
    restoreAnchor(primaryRef.current, p.primary);
    restoreAnchor(companionRef.current, p.companion);
  }, [mode, uiLang]);

  // ---- new section starts at the top (unless arriving at highlighted lines)
  useEffect(() => {
    if (!loc.highlight && primaryRef.current) primaryRef.current.scrollTop = 0;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loc.tractate, loc.talmud, loc.sectionId]);

  // ---- mobile: keep the source span visible above the half-height drawer
  useEffect(() => {
    if (desktop || !loc.span || !primaryRef.current) return;
    const row = primaryRef.current.querySelector<HTMLElement>(`[data-segment="${loc.span[0]}"]`);
    if (row) primaryRef.current.scrollTo({ top: Math.max(row.offsetTop - 12, 0), behavior: 'smooth' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [desktop, loc.span?.[0], section.data]);

  // ---- highlight: the open source span, or arrival lines after a pivot
  const activeSpanKey = useMemo(() => {
    if (!loc.span) return null;
    const all = spans.data ?? [];
    return all.find((s) => s.sourceRef.startSegment === loc.span![0] && s.sourceRef.endSegment === loc.span![1])?.key ?? null;
  }, [loc.span, spans.data]);
  const highlight = loc.span
    ? { range: loc.span, tint: loc.cat ? CATEGORY_META[loc.cat].tint : 'var(--color-talmud-tint)', scroll: false }
    : loc.highlight
      ? { range: loc.highlight, tint: 'var(--color-talmud-tint)', scroll: true }
      : null;
  // A pivot arrival keeps its highlight even when the reverse parallel is open beside it.
  const effectiveHighlight = loc.highlight && loc.span ? { ...highlight!, scroll: true } : highlight;

  const notFound = section.data === null && !section.loading;

  return (
    <div className="flex h-full flex-col bg-page" dir="ltr" lang={uiLang}>
      <TopBar
        manifest={manifest}
        talmud={loc.talmud}
        tractate={loc.tractate}
        sections={pickerSections}
        section={section.data}
        sectionId={loc.sectionId}
        mode={mode}
        hidden={hidden}
        onGoHome={onGoHome}
        onSwitchTalmud={(nextTalmud) => {
          const def = defaultSectionForTractate(loc.tractate, nextTalmud);
          navigateSection(def.sectionId, def.talmud, loc.tractate);
        }}
        onSwitchTractate={(nextTractate) => {
          const def = defaultSectionForTractate(nextTractate, loc.talmud);
          navigateSection(def.sectionId, def.talmud, nextTractate);
        }}
        onNavigateSection={(id) => navigateSection(id)}
        onToggleCategory={toggleHidden}
        onSetMode={changeMode}
        onOpenAbout={onOpenAbout}
        onSetUiLang={changeUiLang}
      />
      <div className="relative flex min-h-0 flex-1">
        <main ref={primaryRef} className="min-h-0 min-w-0 flex-1 overflow-y-auto" aria-label={t.primaryText}>
          {notFound && (
            <div className="mx-auto max-w-xl px-6 py-16 text-center">
              <p className="text-ink">{t.notInTractate(t.tractateName[loc.tractate])}</p>
              <button
                type="button"
                className="mt-3 text-sm underline"
                onClick={() => navigateSection(firstSectionId(loc.talmud, loc.tractate))}
              >
                {t.goToSection(talmudRefLabel(loc.talmud, firstSectionId(loc.talmud, loc.tractate), null, uiLang, loc.tractate))}
              </button>
            </div>
          )}
          {section.error && <p className="px-6 py-16 text-center text-sm text-muted">{t.loadError}</p>}
          {section.loading && !section.data && <p className="px-6 py-16 text-center text-sm text-muted">{t.loading}</p>}
          {section.data && (
            <ReaderPane
              section={section.data}
              tractate={loc.tractate}
              railSpans={railSpans}
              wholeKeys={wholeKeys}
              hasParallels={hasParallels}
              allFiltered={allFiltered}
              mode={mode}
              highlight={effectiveHighlight}
              activeSpanKey={activeSpanKey}
              compact={!desktop}
              onOpen={openSpan}
              onNavigateSection={(id) => navigateSection(id)}
              footer={
                <AttributionFooter
                  manifest={manifest}
                  section={section.data}
                  onOpenAbout={onOpenAbout}
                  onOpenUpdates={onOpenUpdates}
                  onOpenConnections={onOpenConnections}
                />
              }
              heMarks={diff && !diff.lowOverlap ? diff.primary : null}
            />
          )}
          {!desktop && companionOpen && <div aria-hidden className="h-[50dvh]" />}
        </main>
        {desktop && (
          <aside
            aria-hidden={!companionOpen}
            className="min-h-0 overflow-hidden border-l border-rule transition-[flex-basis,opacity] duration-300 ease-out"
            style={{ flexBasis: companionOpen ? '50%' : '0%', opacity: companionOpen ? 1 : 0, flexShrink: 0 }}
          >
            {companionOpen && (
              <CompanionPane
                loc={loc}
                variant="split"
                mode={mode}
                scrollRef={companionRef}
                onClose={close}
                onSelect={selectEntry}
                onShowList={showList}
                onPivot={pivot}
                selected={selected}
                resolved={resolved}
                diffOn={diffOn}
                onToggleDiff={toggleDiff}
                diff={diff}
                sectionLength={section.data?.segments.length}
              />
            )}
          </aside>
        )}
      </div>
      {!desktop && companionOpen && (
        <CompanionPane
          loc={loc}
          variant="drawer"
          mode={mode}
          scrollRef={companionRef}
          onClose={close}
          onSelect={selectEntry}
          onShowList={showList}
          onPivot={pivot}
          selected={selected}
          resolved={resolved}
          diffOn={diffOn}
          onToggleDiff={toggleDiff}
          diff={diff}
          sectionLength={section.data?.segments.length}
        />
      )}
    </div>
  );
}
