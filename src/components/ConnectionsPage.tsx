// Macro Book-Level Connections Explorer at `/connections` (D-037).
// Pure React + SVG 4-corpus chord ring (Bavli, Yerushalmi, Tosefta, Midrash) with within-book
// self-loop arcs, exact Category × Provenance × Scope filtering, and an interactive inspector panel.
// Matches the exact flat editorial design system of HomeScreen.tsx, UpdatesPage.tsx, and ReaderPane.tsx:
// crisp white bg-page, hairline border-rule dividers, subdued ink palette, Hebrew serif for Hebrew book
// names, zero external chart libraries, zero direct fetches, and no Reader TopBar.

import { type MouseEvent, useMemo, useState } from 'react';

import { type UiLang, formatNumber, useI18n } from '../app/i18n';
import type {
  ConnectionBookEdge,
  ConnectionBookNode,
  ConnectionCategoryKey,
  ConnectionCorpus,
  ConnectionProvenanceKey,
  ConnectionsGraph,
} from '../core/types';

interface ConnectionsPageProps {
  graph: ConnectionsGraph | null | undefined;
  loading: boolean;
  onGoHome: () => void;
  onOpenUpdates: () => void;
  onOpenReaderPath: (readerUrl: string) => void;
  onOpenAbout: () => void;
  onSetUiLang: (lang: UiLang) => void;
}

type CategoryFilter = 'all' | ConnectionCategoryKey;
type ProvenanceFilter = 'all' | ConnectionProvenanceKey;
type ScopeFilter = 'all' | 'within' | 'cross';

const CORPORA: readonly ConnectionCorpus[] = ['bavli', 'yerushalmi', 'tosefta', 'midrash'];

/** Subdued scholarly ink palette per corpus on crisp white bg-page. */
const CORPUS_COLOR: Record<ConnectionCorpus, { stroke: string; fill: string; badge: string }> = {
  bavli: {
    stroke: '#18181b',
    fill: '#18181b',
    badge: 'border-zinc-900/20 bg-zinc-900/5 text-zinc-900',
  },
  yerushalmi: {
    stroke: '#334155',
    fill: '#334155',
    badge: 'border-slate-700/20 bg-slate-700/5 text-slate-700',
  },
  tosefta: {
    stroke: '#92400e',
    fill: '#92400e',
    badge: 'border-amber-800/20 bg-amber-800/5 text-amber-900',
  },
  midrash: {
    stroke: '#115e59',
    fill: '#115e59',
    badge: 'border-teal-800/20 bg-teal-800/5 text-teal-900',
  },
};

const quietLetter =
  'grid min-h-9 min-w-7 place-items-center rounded px-1 text-sm text-muted underline-offset-[6px] decoration-[1.5px] transition-colors hover:text-ink aria-pressed:text-ink aria-pressed:font-semibold aria-pressed:underline';

const pillBtn =
  'rounded-md border px-2.5 py-1 text-xs font-medium transition-colors aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white border-rule bg-white text-ink-soft hover:border-ink-soft/50 hover:text-ink';

function isPlainLeftClick(e: MouseEvent): boolean {
  return e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
}

/** Exact filtered edge weight under Category × Provenance × Scope filters. */
function filteredEdgeWeight(
  edge: ConnectionBookEdge,
  category: CategoryFilter,
  provenance: ProvenanceFilter,
  scope: ScopeFilter,
): number {
  if (scope === 'within' && !edge.sameTractate) return 0;
  if (scope === 'cross' && edge.sameTractate) return 0;
  if (category === 'all' && provenance === 'all') return edge.total;
  if (category !== 'all' && provenance === 'all') return edge.byCategory[category];
  if (category === 'all' && provenance !== 'all') return edge.byProvenance[provenance] ?? 0;
  const cat = category as ConnectionCategoryKey;
  const prov = provenance as ConnectionProvenanceKey;
  if (edge.byCell) return edge.byCell[`${cat}:${prov}`] ?? 0;
  const cVal = edge.byCategory[cat];
  const pVal = edge.byProvenance[prov] ?? 0;
  if (cVal === 0 || pVal === 0) return 0;
  return Math.min(cVal, pVal);
}

// ---- pure SVG geometry helpers (zero external chart dependencies)

const CX = 320;
const CY = 320;
const RING_R = 204;
const ARC_R = 218;
const CORPUS_LABEL_R = 248;

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number): { x: number; y: number } {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function describeArc(cx: number, cy: number, r: number, startDeg: number, endDeg: number): string {
  const s = polarToCartesian(cx, cy, r, startDeg);
  const e = polarToCartesian(cx, cy, r, endDeg);
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${s.x.toFixed(2)} ${s.y.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${e.x.toFixed(2)} ${e.y.toFixed(2)}`;
}

/** Outward perimeter petal arc representing within-book self-parallels (e.g. Bavli Shabbat <-> Bavli Shabbat). */
function describeSelfLoop(angleDeg: number, weight: number): string {
  const spread = Math.min(3.2, 1.4 + Math.log10(weight + 1) * 0.9);
  const reach = RING_R + 18 + Math.min(24, Math.log10(weight + 1) * 12);
  const p1 = polarToCartesian(CX, CY, RING_R, angleDeg - spread);
  const p2 = polarToCartesian(CX, CY, RING_R, angleDeg + spread);
  const c1 = polarToCartesian(CX, CY, reach, angleDeg - spread * 2.1);
  const c2 = polarToCartesian(CX, CY, reach, angleDeg + spread * 2.1);
  return `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} C ${c1.x.toFixed(2)} ${c1.y.toFixed(2)} ${c2.x.toFixed(2)} ${c2.y.toFixed(2)} ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
}

function chordStrokeWidth(weight: number): number {
  return Math.min(5, Math.max(0.75, 0.75 + Math.log10(weight + 1) * 1.45));
}

function CorpusBadge({ corpus, label }: { corpus: ConnectionCorpus; label: string }) {
  return (
    <span className={`inline-flex shrink-0 items-center rounded border px-1.5 py-0.5 text-[10px] font-medium ${CORPUS_COLOR[corpus].badge}`}>
      {label}
    </span>
  );
}

export function ConnectionsPage({
  graph,
  loading,
  onGoHome,
  onOpenUpdates,
  onOpenReaderPath,
  onOpenAbout,
  onSetUiLang,
}: ConnectionsPageProps) {
  const { t, lang, dir } = useI18n();
  const he = lang === 'he';
  const fmt = (n: number) => formatNumber(n, lang);

  const [category, setCategory] = useState<CategoryFilter>('all');
  const [provenance, setProvenance] = useState<ProvenanceFilter>('all');
  const [scope, setScope] = useState<ScopeFilter>('all');
  const [selectedBookId, setSelectedBookId] = useState<string | null>(null);
  const [hoveredBookId, setHoveredBookId] = useState<string | null>(null);

  const nodeById = useMemo(() => {
    const map = new Map<string, ConnectionBookNode>();
    for (const n of graph?.nodes ?? []) map.set(n.id, n);
    return map;
  }, [graph]);

  const labelOf = (n: ConnectionBookNode) => (he ? n.titleHe : n.titleEn);

  const filtered = useMemo(() => {
    if (!graph) {
      return {
        edges: [] as { edge: ConnectionBookEdge; weight: number }[],
        activeNodeIds: new Set<string>(),
        degree: new Map<string, number>(),
        visibleTotal: 0,
        withinTotal: 0,
        crossTotal: 0,
      };
    }
    const edges: { edge: ConnectionBookEdge; weight: number }[] = [];
    const activeNodeIds = new Set<string>();
    const degree = new Map<string, number>();
    let visibleTotal = 0;
    let withinTotal = 0;
    let crossTotal = 0;

    for (const edge of graph.edges) {
      const weight = filteredEdgeWeight(edge, category, provenance, scope);
      if (weight <= 0) continue;
      edges.push({ edge, weight });
      activeNodeIds.add(edge.source);
      activeNodeIds.add(edge.target);
      degree.set(edge.source, (degree.get(edge.source) ?? 0) + weight);
      if (edge.target !== edge.source) {
        degree.set(edge.target, (degree.get(edge.target) ?? 0) + weight);
      }
      visibleTotal += weight;
      if (edge.sameTractate) withinTotal += weight;
      else crossTotal += weight;
    }

    edges.sort((a, b) => b.weight - a.weight || a.edge.id.localeCompare(b.edge.id, 'en'));
    return { edges, activeNodeIds, degree, visibleTotal, withinTotal, crossTotal };
  }, [graph, category, provenance, scope]);

  // Keep selectedBookId valid if graph changes
  const activeFocusId = hoveredBookId ?? selectedBookId;
  const selectedNode = selectedBookId ? (nodeById.get(selectedBookId) ?? null) : null;

  // Compute angular layout for all 4 corpus arcs around the 360° circle
  const layout = useMemo(() => {
    const nodes = graph?.nodes ?? [];
    const grouped: Record<ConnectionCorpus, ConnectionBookNode[]> = {
      bavli: [],
      yerushalmi: [],
      tosefta: [],
      midrash: [],
    };
    for (const n of nodes) grouped[n.corpus].push(n);

    const presentCorpora = CORPORA.filter((c) => grouped[c].length > 0);
    const gapDeg = 7;
    const totalGap = gapDeg * presentCorpora.length;
    const usableDeg = Math.max(60, 360 - totalGap);

    // Give each corpus a clean proportional sweep with a minimum 42° floor so smaller corpora (Bavli 12) breathe.
    const rawWeights = presentCorpora.map((c) => Math.max(14, grouped[c].length));
    const weightSum = rawWeights.reduce((a, b) => a + b, 0);

    const posById = new Map<string, { angle: number; x: number; y: number }>();
    const arcs: { corpus: ConnectionCorpus; startDeg: number; endDeg: number; midDeg: number; activeCount: number }[] = [];
    const labeledIds = new Set<string>();

    let cursor = gapDeg / 2;
    presentCorpora.forEach((corpus, idx) => {
      const list = grouped[corpus];
      const sweep = (usableDeg * rawWeights[idx]!) / weightSum;
      const startDeg = cursor;
      const endDeg = cursor + sweep;
      const midDeg = (startDeg + endDeg) / 2;
      const activeCount = list.filter((n) => filtered.activeNodeIds.has(n.id)).length;
      arcs.push({ corpus, startDeg, endDeg, midDeg, activeCount });

      const step = list.length > 1 ? sweep / (list.length - 1) : 0;
      const angles: { id: string; angle: number; deg: number }[] = [];
      list.forEach((node, i) => {
        const angle = list.length === 1 ? midDeg : startDeg + i * step;
        const pt = polarToCartesian(CX, CY, RING_R, angle);
        posById.set(node.id, { angle, x: pt.x, y: pt.y });
        angles.push({ id: node.id, angle, deg: filtered.degree.get(node.id) ?? 0 });
      });

      // Pick non-overlapping radial hub labels (at least 8° apart, prioritized by filtered degree)
      const byImportance = [...angles].sort((a, b) => b.deg - a.deg || a.angle - b.angle);
      const chosenAngles: number[] = [];
      for (const item of byImportance) {
        if (item.deg <= 0) continue;
        if (chosenAngles.every((a) => Math.abs(a - item.angle) >= 8.2)) {
          chosenAngles.push(item.angle);
          labeledIds.add(item.id);
        }
      }

      cursor = endDeg + gapDeg;
    });

    return { posById, arcs, labeledIds, grouped };
  }, [graph, filtered.activeNodeIds, filtered.degree]);

  // Chords to render on the SVG ring: always render all incident chords for activeFocusId,
  // and up to the top 240 cross-node chords + all self-loops in the default overview for clarity.
  const svgChords = useMemo(() => {
    const selfLoops: { edge: ConnectionBookEdge; weight: number }[] = [];
    const cross: { edge: ConnectionBookEdge; weight: number }[] = [];
    for (const item of filtered.edges) {
      if (item.edge.source === item.edge.target) selfLoops.push(item);
      else cross.push(item);
    }
    if (activeFocusId) {
      const incident = cross.filter((x) => x.edge.source === activeFocusId || x.edge.target === activeFocusId);
      const background = cross
        .filter((x) => x.edge.source !== activeFocusId && x.edge.target !== activeFocusId)
        .slice(0, 120);
      return { selfLoops, cross: [...background, ...incident] };
    }
    return { selfLoops, cross: cross.slice(0, 240) };
  }, [filtered.edges, activeFocusId]);

  const focusedPartners = useMemo(() => {
    if (!selectedBookId) return [] as { edge: ConnectionBookEdge; weight: number; partner: ConnectionBookNode; isSelf: boolean }[];
    const rows: { edge: ConnectionBookEdge; weight: number; partner: ConnectionBookNode; isSelf: boolean }[] = [];
    for (const { edge, weight } of filtered.edges) {
      if (edge.source !== selectedBookId && edge.target !== selectedBookId) continue;
      const isSelf = edge.source === edge.target;
      const partnerId = edge.source === selectedBookId ? edge.target : edge.source;
      const partner = nodeById.get(partnerId);
      if (partner) rows.push({ edge, weight, partner, isSelf });
    }
    // Pin within-book self-parallels first, then same-tractate partners, then by weight desc
    rows.sort((a, b) => Number(b.isSelf) - Number(a.isSelf) || Number(b.edge.sameTractate) - Number(a.edge.sameTractate) || b.weight - a.weight);
    return rows;
  }, [filtered.edges, selectedBookId, nodeById]);

  const topPairs = useMemo(() => filtered.edges.slice(0, 35), [filtered.edges]);
  const maxListWeight = selectedBookId
    ? Math.max(1, ...focusedPartners.map((r) => r.weight))
    : Math.max(1, ...topPairs.map((r) => r.weight));

  const hasFilters = category !== 'all' || provenance !== 'all' || scope !== 'all' || selectedBookId !== null;
  const resetFilters = () => {
    setCategory('all');
    setProvenance('all');
    setScope('all');
    setSelectedBookId(null);
    setHoveredBookId(null);
  };

  const toggleBook = (id: string) => {
    setSelectedBookId((prev) => (prev === id ? null : id));
  };

  const dash = '—';

  const handleLink = (e: MouseEvent<HTMLAnchorElement>, fn: () => void) => {
    if (!isPlainLeftClick(e)) return;
    e.preventDefault();
    fn();
  };

  const categoryOptions: { id: CategoryFilter; label: string }[] = [
    { id: 'all', label: t.connectionsAll },
    { id: 'sharedMishnah', label: t.categoryLabel['shared-mishnah'] },
    { id: 'directTalmud', label: t.categoryLabel['direct-talmud'] },
    { id: 'tosefta', label: t.categoryShort.tosefta },
    { id: 'midrash', label: t.categoryShort.midrash },
  ];

  const provenanceOptions: { id: ProvenanceFilter; label: string }[] = [
    { id: 'all', label: t.connectionsAll },
    { id: 'baseline', label: t.connectionsProvBaseline },
    { id: 'mesoratHashas', label: t.connectionsProvMesorat },
    { id: 'toseftaKifshutah', label: t.connectionsProvTk },
    { id: 'yefehEinayim', label: t.connectionsProvYe },
    { id: 'marehHapanim', label: t.connectionsProvMarehHapanim },
    { id: 'guggenheimer', label: t.connectionsProvGuggenheimer },
    { id: 'textComparison', label: t.connectionsProvTextComparison },
  ];

  const scopeOptions: { id: ScopeFilter; label: string }[] = [
    { id: 'all', label: t.connectionsAll },
    { id: 'within', label: t.connectionsScopeWithin },
    { id: 'cross', label: t.connectionsScopeCross },
  ];

  return (
    <div className="flex min-h-full flex-col bg-page text-ink" dir="ltr" lang={lang}>
      {/* Minimal top row: Home + Updates cross-link + quiet ע · E toggle (no Reader TopBar). */}
      <nav aria-label={t.goHome} className="mx-auto flex w-full max-w-5xl shrink-0 items-center justify-between px-5 pt-3.5 sm:px-6">
        <div className="flex items-center gap-3">
          <a
            href="/"
            dir={dir}
            onClick={(e) => handleLink(e, onGoHome)}
            className="inline-flex min-h-9 items-center gap-1.5 rounded px-1 text-sm font-medium text-ink-soft transition-colors hover:text-ink"
          >
            <span aria-hidden>{he ? '→' : '←'}</span>
            <span className={he ? 'font-hebrew text-base font-semibold text-ink' : 'font-sans font-semibold tracking-tight text-ink'}>
              {t.brand}
            </span>
          </a>
          <span aria-hidden className="text-rule">
            ·
          </span>
          <a
            href="/updates"
            dir={dir}
            onClick={(e) => handleLink(e, onOpenUpdates)}
            className="inline-flex min-h-9 items-center rounded px-1 text-sm font-medium text-ink-soft underline decoration-rule underline-offset-4 transition-colors hover:text-ink hover:decoration-ink-soft"
          >
            {t.updatesLink}
          </a>
        </div>

        <div role="group" aria-label={t.uiLanguage} title={t.uiLanguage} className="flex items-center">
          <button
            type="button"
            className={`${quietLetter} font-hebrew text-[15px]`}
            aria-pressed={lang === 'he'}
            aria-label="ממשק בעברית"
            title="ממשק בעברית"
            lang="he"
            onClick={() => onSetUiLang('he')}
          >
            ע
          </button>
          <span aria-hidden className="px-0.5 text-[11px] text-rule">
            ·
          </span>
          <button
            type="button"
            className={quietLetter}
            aria-pressed={lang === 'en'}
            aria-label="English interface"
            title="English interface"
            lang="en"
            onClick={() => onSetUiLang('en')}
          >
            E
          </button>
        </div>
      </nav>

      <main dir={dir} lang={lang} className="mx-auto w-full max-w-5xl flex-1 px-5 pb-16 pt-6 sm:px-6 sm:pt-10">
        {/* Header & Live Filtered 4-Stat Strip */}
        <div className="border-b border-rule pb-7">
          <h1
            className={
              he
                ? 'font-hebrew text-3xl font-semibold leading-tight text-ink sm:text-4xl'
                : 'font-sans text-3xl font-bold tracking-tight text-ink sm:text-4xl'
            }
          >
            {t.connectionsTitle}
          </h1>
          <p className="mt-2.5 max-w-3xl text-[15px] leading-relaxed text-ink-soft">{t.connectionsSubtitle}</p>

          <dl className="mt-6 grid grid-cols-2 divide-x divide-y divide-rule overflow-hidden rounded-md border border-rule bg-white sm:grid-cols-4 sm:divide-y-0">
            <div className="px-4 py-3.5">
              <dt className={he ? 'text-xs font-medium text-muted' : 'text-[11px] font-medium uppercase tracking-[0.12em] text-muted'}>
                {t.connectionsStatVisible}
              </dt>
              <dd data-testid="stat-visible" className="mt-1 text-2xl font-bold tracking-tight text-ink tabular-nums">
                {graph ? fmt(filtered.visibleTotal) : dash}
              </dd>
            </div>
            <div className="px-4 py-3.5">
              <dt className={he ? 'text-xs font-medium text-muted' : 'text-[11px] font-medium uppercase tracking-[0.12em] text-muted'}>
                {t.connectionsStatBooks}
              </dt>
              <dd data-testid="stat-books" className="mt-1 text-2xl font-bold tracking-tight text-ink tabular-nums">
                {graph ? fmt(filtered.activeNodeIds.size) : dash}
              </dd>
            </div>
            <div className="px-4 py-3.5">
              <dt className={he ? 'text-xs font-medium text-muted' : 'text-[11px] font-medium uppercase tracking-[0.12em] text-muted'}>
                {t.connectionsStatWithin}
              </dt>
              <dd data-testid="stat-within" className="mt-1 text-2xl font-bold tracking-tight text-ink tabular-nums">
                {graph ? fmt(filtered.withinTotal) : dash}
              </dd>
            </div>
            <div className="px-4 py-3.5">
              <dt className={he ? 'text-xs font-medium text-muted' : 'text-[11px] font-medium uppercase tracking-[0.12em] text-muted'}>
                {t.connectionsStatCross}
              </dt>
              <dd data-testid="stat-cross" className="mt-1 text-2xl font-bold tracking-tight text-ink tabular-nums">
                {graph ? fmt(filtered.crossTotal) : dash}
              </dd>
            </div>
          </dl>
          {loading && !graph && <p className="mt-2 text-xs text-muted">{t.connectionsLoading}</p>}
        </div>

        {/* Hairline Filter Bar */}
        <section aria-label={t.connectionsFilterCategory} className="border-b border-rule py-5">
          <div className="flex flex-col gap-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className={he ? 'w-16 text-xs font-medium text-muted' : 'w-20 text-[11px] font-medium uppercase tracking-[0.12em] text-muted'}>
                {t.connectionsFilterCategory}
              </span>
              <div role="group" aria-label={t.connectionsFilterCategory} className="flex flex-wrap gap-1.5">
                {categoryOptions.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={category === opt.id}
                    onClick={() => setCategory(opt.id)}
                    className={pillBtn}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className={he ? 'w-16 text-xs font-medium text-muted' : 'w-20 text-[11px] font-medium uppercase tracking-[0.12em] text-muted'}>
                {t.connectionsFilterProvenance}
              </span>
              <div role="group" aria-label={t.connectionsFilterProvenance} className="flex flex-wrap gap-1.5">
                {provenanceOptions.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={provenance === opt.id}
                    onClick={() => setProvenance(opt.id)}
                    className={pillBtn}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
            <p className="text-xs text-muted">{t.connectionsMultiSourceNote}</p>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className={he ? 'w-16 text-xs font-medium text-muted' : 'w-20 text-[11px] font-medium uppercase tracking-[0.12em] text-muted'}>
                  {t.connectionsFilterScope}
                </span>
                <div role="group" aria-label={t.connectionsFilterScope} className="flex flex-wrap gap-1.5">
                  {scopeOptions.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={scope === opt.id}
                      onClick={() => setScope(opt.id)}
                      className={pillBtn}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label
                  htmlFor="connections-book-select"
                  className={he ? 'text-xs font-medium text-muted' : 'text-[11px] font-medium uppercase tracking-[0.12em] text-muted'}
                >
                  {t.connectionsFilterBook}
                </label>
                <div className="relative">
                  <select
                    id="connections-book-select"
                    value={selectedBookId ?? ''}
                    dir={dir}
                    onChange={(e) => setSelectedBookId(e.target.value || null)}
                    className="h-8 appearance-none rounded-md border border-rule bg-white pe-8 ps-2.5 text-xs font-medium text-ink hover:border-ink-soft/50 focus:border-ink"
                  >
                    <option value="">{t.connectionsAllBooks}</option>
                    {CORPORA.map((corpus) => {
                      const books = layout.grouped[corpus];
                      if (!books.length) return null;
                      return (
                        <optgroup key={corpus} label={t.connectionsCorpusName[corpus]}>
                          {books.map((b) => (
                            <option key={b.id} value={b.id}>
                              {labelOf(b)}
                            </option>
                          ))}
                        </optgroup>
                      );
                    })}
                  </select>
                  <svg
                    aria-hidden
                    width="12"
                    height="12"
                    viewBox="0 0 14 14"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="pointer-events-none absolute end-2.5 top-1/2 -translate-y-1/2 text-ink-soft"
                  >
                    <path d="M3.5 5.25 7 8.75l3.5-3.5" />
                  </svg>
                </div>

                {hasFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="rounded-md border border-rule bg-chrome px-2.5 py-1 text-xs font-medium text-ink-soft transition-colors hover:text-ink"
                  >
                    {t.connectionsReset}
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Main 2-Column Workspace: Pure SVG 4-Corpus Ring + Interactive Inspector Panel */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left / Top: Macro 4-Corpus Ring */}
          <section aria-label={t.connectionsRingAria} className="lg:col-span-7">
            <div className="rounded-md border border-rule bg-white p-3 sm:p-4">
              {/* Corpus Legend */}
              <div className="mb-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 border-b border-rule/70 pb-2.5 text-xs text-ink-soft">
                {CORPORA.map((corpus) => (
                  <span key={corpus} className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: CORPUS_COLOR[corpus].fill }} aria-hidden />
                    <span className={he ? 'font-hebrew text-sm' : 'font-medium'}>{t.connectionsCorpusName[corpus]}</span>
                  </span>
                ))}
              </div>

              <svg
                viewBox="0 0 640 640"
                role="img"
                aria-label={t.connectionsRingAria}
                className="mx-auto block h-auto w-full max-w-[560px] select-none"
              >
                {/* 4 Corpus Perimeter Arcs */}
                {layout.arcs.map((arc) => {
                  const lbl = polarToCartesian(CX, CY, CORPUS_LABEL_R, arc.midDeg);
                  const anchor = lbl.x < CX - 18 ? 'end' : lbl.x > CX + 18 ? 'start' : 'middle';
                  return (
                    <g key={arc.corpus}>
                      <path
                        d={describeArc(CX, CY, ARC_R, arc.startDeg, arc.endDeg)}
                        fill="none"
                        stroke={CORPUS_COLOR[arc.corpus].stroke}
                        strokeWidth={3}
                        strokeOpacity={0.28}
                        strokeLinecap="round"
                      />
                      <text
                        x={lbl.x}
                        y={lbl.y}
                        textAnchor={anchor}
                        dominantBaseline="middle"
                        fill={CORPUS_COLOR[arc.corpus].fill}
                        className={he ? 'font-hebrew text-[13px] font-semibold' : 'font-sans text-[11px] font-semibold uppercase tracking-[0.08em]'}
                      >
                        {t.connectionsCorpusName[arc.corpus]} ({fmt(arc.activeCount)})
                      </text>
                    </g>
                  );
                })}

                {/* Cross-Node Quadratic Bézier Chords */}
                <g>
                  {svgChords.cross.map(({ edge, weight }) => {
                    const p1 = layout.posById.get(edge.source);
                    const p2 = layout.posById.get(edge.target);
                    if (!p1 || !p2) return null;
                    const srcNode = nodeById.get(edge.source);
                    const isIncident = activeFocusId ? edge.source === activeFocusId || edge.target === activeFocusId : false;
                    const strokeColor = srcNode ? CORPUS_COLOR[srcNode.corpus].stroke : '#18181b';
                    const opacity = activeFocusId ? (isIncident ? 0.82 : 0.05) : edge.sameTractate ? 0.42 : 0.16;
                    return (
                      <path
                        key={edge.id}
                        d={`M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} Q ${CX} ${CY} ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`}
                        fill="none"
                        stroke={strokeColor}
                        strokeWidth={chordStrokeWidth(weight)}
                        strokeOpacity={opacity}
                        strokeLinecap="round"
                      />
                    );
                  })}
                </g>

                {/* Within-Book Self-Loop Petals (e.g. Bavli Shabbat <-> Bavli Shabbat) */}
                <g>
                  {svgChords.selfLoops.map(({ edge, weight }) => {
                    const pos = layout.posById.get(edge.source);
                    const node = nodeById.get(edge.source);
                    if (!pos || !node) return null;
                    const isIncident = activeFocusId ? edge.source === activeFocusId : false;
                    const opacity = activeFocusId ? (isIncident ? 0.9 : 0.1) : 0.65;
                    return (
                      <path
                        key={edge.id}
                        data-self-loop={edge.source}
                        d={describeSelfLoop(pos.angle, weight)}
                        fill="none"
                        stroke={CORPUS_COLOR[node.corpus].stroke}
                        strokeWidth={Math.min(3.5, Math.max(1.2, chordStrokeWidth(weight) * 0.85))}
                        strokeOpacity={opacity}
                        strokeLinecap="round"
                      />
                    );
                  })}
                </g>

                {/* Clickable Book Nodes & Non-Overlapping Hub Labels */}
                <g>
                  {(graph?.nodes ?? []).map((node) => {
                    const pos = layout.posById.get(node.id);
                    if (!pos) return null;
                    const deg = filtered.degree.get(node.id) ?? 0;
                    const isSelected = selectedBookId === node.id;
                    const isHovered = hoveredBookId === node.id;
                    const isPartner =
                      activeFocusId !== null &&
                      filtered.edges.some(
                        ({ edge }) =>
                          (edge.source === activeFocusId && edge.target === node.id) ||
                          (edge.target === activeFocusId && edge.source === node.id),
                      );
                    const active = deg > 0;
                    const emphasized = isSelected || isHovered || isPartner;
                    const radius = isSelected || isHovered ? 5.2 : active ? Math.min(4.4, 2.2 + Math.log10(deg + 1) * 0.9) : 1.5;
                    const showLabel = isSelected || isHovered || (!activeFocusId && layout.labeledIds.has(node.id));
                    const labelPos = polarToCartesian(CX, CY, RING_R - 14, pos.angle);
                    const isLeft = pos.angle > 180;
                    const rotate = isLeft ? pos.angle + 90 : pos.angle - 90;

                    return (
                      <g
                        key={node.id}
                        role="button"
                        tabIndex={active ? 0 : -1}
                        aria-label={`${labelOf(node)} (${fmt(deg)})`}
                        aria-pressed={isSelected}
                        data-node-id={node.id}
                        className={active ? 'cursor-pointer outline-none' : 'pointer-events-none'}
                        onMouseEnter={() => active && setHoveredBookId(node.id)}
                        onMouseLeave={() => setHoveredBookId((prev) => (prev === node.id ? null : prev))}
                        onClick={() => active && toggleBook(node.id)}
                        onKeyDown={(e) => {
                          if (active && (e.key === 'Enter' || e.key === ' ')) {
                            e.preventDefault();
                            toggleBook(node.id);
                          }
                        }}
                      >
                        <title>
                          {labelOf(node)} — {t.connectionsVisibleCount(fmt(deg))}
                        </title>
                        <circle
                          cx={pos.x}
                          cy={pos.y}
                          r={radius}
                          fill={CORPUS_COLOR[node.corpus].fill}
                          fillOpacity={!active ? 0.14 : activeFocusId && !emphasized ? 0.22 : 0.92}
                          stroke={isSelected ? '#18181b' : '#ffffff'}
                          strokeWidth={isSelected ? 1.8 : 0.9}
                        />
                        {showLabel && (
                          <text
                            x={labelPos.x}
                            y={labelPos.y}
                            textAnchor={isLeft ? 'start' : 'end'}
                            dominantBaseline="middle"
                            transform={`rotate(${rotate.toFixed(1)} ${labelPos.x.toFixed(1)} ${labelPos.y.toFixed(1)})`}
                            fill={isSelected || isHovered ? '#18181b' : '#52525b'}
                            className={he ? 'font-hebrew text-[9.5px]' : 'font-sans text-[8.5px] font-medium'}
                          >
                            {labelOf(node)}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </g>
              </svg>

              {graph && graph.totals.omittedOutOfCatalogTalmud > 0 && (
                <p className="mt-3 border-t border-rule/70 pt-2.5 text-center text-[11px] leading-relaxed text-muted">
                  {t.connectionsCrossShasNote(
                    fmt(layout.grouped.bavli.length),
                    fmt(layout.grouped.yerushalmi.length),
                    fmt(graph.totals.omittedOutOfCatalogTalmud),
                  )}
                </p>
              )}
            </div>
          </section>

          {/* Right / Bottom: Selected Book or Top Connected Pairs Inspector */}
          <section
            aria-labelledby="connections-inspector-heading"
            className="rounded-md border border-rule bg-white lg:col-span-5"
          >
            {selectedNode ? (
              <div>
                <div className="border-b border-rule bg-chrome px-4 py-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <CorpusBadge corpus={selectedNode.corpus} label={t.connectionsCorpusName[selectedNode.corpus]} />
                      <h2
                        id="connections-inspector-heading"
                        className={he ? 'mt-1.5 font-hebrew text-xl font-semibold text-ink' : 'mt-1.5 text-base font-semibold text-ink'}
                      >
                        {labelOf(selectedNode)}
                      </h2>
                      <p className="mt-0.5 text-xs text-muted">
                        {t.connectionsVisibleCount(fmt(filtered.degree.get(selectedNode.id) ?? 0))}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedBookId(null)}
                      className="shrink-0 rounded border border-rule bg-white px-2 py-1 text-xs text-ink-soft hover:text-ink"
                    >
                      {t.connectionsClearSelection}
                    </button>
                  </div>

                  {selectedNode.readerPath && (
                    <div className="mt-3">
                      <a
                        href={selectedNode.readerPath}
                        onClick={(e) => handleLink(e, () => onOpenReaderPath(selectedNode.readerPath!))}
                        className="inline-flex items-center gap-1.5 rounded-md bg-ink px-3 py-1.5 text-xs font-medium text-white transition-opacity hover:opacity-90"
                      >
                        <span>{t.connectionsOpenReader}</span>
                        <span aria-hidden>{dir === 'rtl' ? '←' : '→'}</span>
                      </a>
                    </div>
                  )}
                </div>

                <div className="px-4 py-2 text-[11px] font-medium uppercase tracking-[0.12em] text-muted border-b border-rule/70">
                  {t.connectionsPartnersHeading} ({fmt(focusedPartners.length)})
                </div>

                {focusedPartners.length === 0 ? (
                  <p className="px-4 py-8 text-center text-sm text-muted">{t.connectionsNoMatches}</p>
                ) : (
                  <ul className="max-h-[540px] divide-y divide-rule/70 overflow-y-auto">
                    {focusedPartners.map(({ edge, weight, partner, isSelf }) => {
                      const pct = Math.max(4, Math.round((weight / maxListWeight) * 100));
                      return (
                        <li key={edge.id} className="px-4 py-3">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <CorpusBadge corpus={partner.corpus} label={t.connectionsCorpusName[partner.corpus]} />
                                {isSelf ? (
                                  <span className={he ? 'font-hebrew text-sm font-medium text-ink' : 'text-sm font-medium text-ink'}>
                                    {t.connectionsSelfLoopLabel}
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setSelectedBookId(partner.id)}
                                    className={`text-start underline decoration-rule underline-offset-4 hover:decoration-ink ${
                                      he ? 'font-hebrew text-base font-medium text-ink' : 'text-sm font-medium text-ink'
                                    }`}
                                  >
                                    {labelOf(partner)}
                                  </button>
                                )}
                                {edge.sameTractate && !isSelf && (
                                  <span className="rounded border border-rule bg-chrome px-1.5 py-0.5 text-[10px] text-ink-soft">
                                    {t.connectionsWithinBadge}
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="flex shrink-0 items-center gap-2.5">
                              <span className="text-sm font-semibold text-ink tabular-nums">{fmt(weight)}</span>
                              <a
                                href={edge.sampleReaderPath}
                                onClick={(e) => handleLink(e, () => onOpenReaderPath(edge.sampleReaderPath))}
                                className="inline-flex items-center gap-1 rounded border border-rule px-2 py-0.5 text-xs font-medium text-ink-soft transition-colors hover:border-ink-soft/60 hover:text-ink"
                              >
                                <span>{t.connectionsSample}</span>
                                <span aria-hidden>{dir === 'rtl' ? '←' : '→'}</span>
                              </a>
                            </div>
                          </div>
                          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-chrome" aria-hidden>
                            <div
                              className="h-full rounded-full"
                              style={{ width: `${pct}%`, backgroundColor: CORPUS_COLOR[partner.corpus].fill, opacity: 0.7 }}
                            />
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            ) : (
              <div>
                <div className="border-b border-rule bg-chrome px-4 py-3">
                  <h2
                    id="connections-inspector-heading"
                    className={
                      he ? 'font-hebrew text-lg font-semibold text-ink' : 'text-xs font-semibold uppercase tracking-[0.12em] text-ink'
                    }
                  >
                    {t.connectionsTopHeading}
                  </h2>
                </div>

                {topPairs.length === 0 ? (
                  <p className="px-4 py-8 text-center text-sm text-muted">{t.connectionsNoMatches}</p>
                ) : (
                  <ul className="max-h-[600px] divide-y divide-rule/70 overflow-y-auto">
                    {topPairs.map(({ edge, weight }) => {
                      const src = nodeById.get(edge.source);
                      const tgt = nodeById.get(edge.target);
                      if (!src || !tgt) return null;
                      const isSelf = edge.source === edge.target;
                      const pct = Math.max(4, Math.round((weight / maxListWeight) * 100));
                      return (
                        <li key={edge.id} className="px-4 py-3">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setSelectedBookId(src.id)}
                                  className={`text-start underline decoration-rule underline-offset-4 hover:decoration-ink ${
                                    he ? 'font-hebrew text-base font-medium text-ink' : 'text-sm font-medium text-ink'
                                  }`}
                                >
                                  {labelOf(src)}
                                </button>
                                <span aria-hidden className="text-xs text-muted">
                                  ↔
                                </span>
                                {isSelf ? (
                                  <span className={he ? 'font-hebrew text-sm text-ink-soft' : 'text-xs font-medium text-ink-soft'}>
                                    {t.connectionsSelfLoopLabel}
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setSelectedBookId(tgt.id)}
                                    className={`text-start underline decoration-rule underline-offset-4 hover:decoration-ink ${
                                      he ? 'font-hebrew text-base font-medium text-ink' : 'text-sm font-medium text-ink'
                                    }`}
                                  >
                                    {labelOf(tgt)}
                                  </button>
                                )}
                              </div>
                              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                <CorpusBadge corpus={src.corpus} label={t.connectionsCorpusName[src.corpus]} />
                                {!isSelf && src.corpus !== tgt.corpus && (
                                  <CorpusBadge corpus={tgt.corpus} label={t.connectionsCorpusName[tgt.corpus]} />
                                )}
                                {edge.sameTractate && (
                                  <span className="rounded border border-rule bg-chrome px-1.5 py-0.5 text-[10px] text-ink-soft">
                                    {t.connectionsWithinBadge}
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="flex shrink-0 items-center gap-2.5">
                              <span className="text-sm font-semibold text-ink tabular-nums">{fmt(weight)}</span>
                              <a
                                href={edge.sampleReaderPath}
                                onClick={(e) => handleLink(e, () => onOpenReaderPath(edge.sampleReaderPath))}
                                className="inline-flex items-center gap-1 rounded border border-rule px-2 py-0.5 text-xs font-medium text-ink-soft transition-colors hover:border-ink-soft/60 hover:text-ink"
                              >
                                <span>{t.connectionsSample}</span>
                                <span aria-hidden>{dir === 'rtl' ? '←' : '→'}</span>
                              </a>
                            </div>
                          </div>
                          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-chrome" aria-hidden>
                            <div
                              className="h-full rounded-full"
                              style={{ width: `${pct}%`, backgroundColor: CORPUS_COLOR[src.corpus].fill, opacity: 0.65 }}
                            />
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            )}
          </section>
        </div>
      </main>

      <footer dir={dir} lang={lang} className="shrink-0 border-t border-rule px-4 py-5 text-center text-xs text-muted">
        {t.courtesyOf}{' '}
        <a href="https://www.sefaria.org" target="_blank" rel="noopener noreferrer" className="underline decoration-rule underline-offset-4 hover:text-ink">
          {t.sefaria}
        </a>
        . ·{' '}
        <button type="button" onClick={onOpenAbout} className="underline decoration-rule underline-offset-4 hover:text-ink">
          {t.aboutLink}
        </button>
      </footer>
    </div>
  );
}
