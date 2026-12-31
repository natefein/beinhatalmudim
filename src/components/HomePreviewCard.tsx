// Home Screen preview of the reader (D-044, D-045, D-082): Bavli Berakhot 21b:2 beside Yerushalmi Berakhot 3:2:4,
// with working Bilingual / Hebrew / Diff toggles and the parallel's own provenance badges. Citations, sources, links and
// Diff marks come from the same functions as the reader. Static data from src/app/homePreview.ts (zero network on `/`),
// and no commentary (D-081).

import { type KeyboardEvent, type MouseEvent, useId, useMemo, useRef, useState } from 'react';

import { glyphFor } from '../app/categories';
import { HOME_PREVIEWS, type PreviewRailRow, type PreviewViewId, previewReaderPath } from '../app/homePreview';
import { citationLabel, talmudRefLabel, useI18n } from '../app/i18n';
import { diffHebrewLines } from '../core/hebrewDiff';
import type { ParallelCategory } from '../core/types';
import { CategoryBadge } from './CategoryBadge';
import { ProvenanceCredits } from './ProvenanceBadges';
import { SafeDiffHtml, SafeHtml } from './SafeHtml';

const CATEGORY_COLOR: Record<ParallelCategory, { color: string; tint: string }> = {
  'shared-mishnah': { color: 'var(--color-mishnah)', tint: 'var(--color-mishnah-tint)' },
  'direct-talmud': { color: 'var(--color-talmud)', tint: 'var(--color-talmud-tint)' },
  tosefta: { color: 'var(--color-tosefta)', tint: 'var(--color-tosefta-tint)' },
  midrash: { color: 'var(--color-midrash)', tint: 'var(--color-midrash-tint)' },
};

const HEBREW_SIZE = { fontSize: '1.3rem', lineHeight: 1.85 };

/** Hebrew excerpt; `unique` marks the words that differ (null: Diff off, or too few words in common). */
function Hebrew({ text, unique }: { text: string; unique: readonly boolean[] | null }) {
  const props = { as: 'p', dir: 'rtl', lang: 'he', className: 'he-text m-0 text-ink', style: HEBREW_SIZE, html: text, stripBold: true } as const;
  return unique ? <SafeDiffHtml {...props} unique={unique} /> : <SafeHtml {...props} />;
}

export function HomePreviewCard({ onOpenReaderPath }: { onOpenReaderPath: (path: string) => void }) {
  const { t, lang, dir } = useI18n();
  const uid = useId();
  const [index, setIndex] = useState(0);
  const [viewId, setViewId] = useState<PreviewViewId>(HOME_PREVIEWS[0]!.views[0]!.id);
  const [diffOn, setDiffOn] = useState(true);
  // English translations show by default in the English interface only, so the Hebrew home stays Latin-free.
  const [bilingualPref, setBilingualPref] = useState<boolean | null>(null);
  const bilingual = bilingualPref ?? lang !== 'he';
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const passage = HOME_PREVIEWS[index]!;
  const view = passage.views.find((v) => v.id === viewId) ?? passage.views[0]!;
  const line = passage.lines[view.line]!;
  const lineViews = passage.views.filter((v) => v.line === view.line);
  const accent = CATEGORY_COLOR[view.entry.category];
  const railLabel = (c: ParallelCategory) => (c === 'shared-mishnah' ? t.categoryLabel[c] : t.categoryShort[c]);
  const amud = (p: (typeof HOME_PREVIEWS)[number]) => talmudRefLabel('bavli', p.sectionId, null, lang, p.tractate);

  const diff = useMemo(() => {
    const r = diffHebrewLines([line.he], [view.he]);
    return { primary: r.a[0]!.unique, companion: r.b[0]!.unique };
  }, [line, view]);
  // Highlighted only when the reader highlights the full pair behind the link (D-082)
  const marks = diffOn && !view.lowOverlap ? diff : null;

  const select = (i: number) => {
    setIndex(i);
    setViewId(HOME_PREVIEWS[i]!.views[0]!.id);
  };
  const onTabKey = (e: KeyboardEvent) => {
    const n = HOME_PREVIEWS.length;
    const forward = dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
    const back = dir === 'rtl' ? 'ArrowRight' : 'ArrowLeft';
    const next = e.key === forward ? (index + 1) % n : e.key === back ? (index + n - 1) % n : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : null;
    if (next === null) return;
    e.preventDefault();
    select(next);
    tabRefs.current[next]?.focus();
  };

  const toggleClass =
    'min-h-8 rounded-md border px-2.5 text-[13px] font-medium transition-colors border-rule bg-white text-ink-soft hover:text-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:font-semibold aria-pressed:text-white';
  const rowClass =
    'flex min-h-11 w-full items-center gap-2.5 rounded-lg border border-transparent px-2 text-sm font-medium text-ink no-underline transition-colors hover:bg-white aria-pressed:border-ink/10';

  /** Plain left-click opens the reader in-app; modified clicks keep the browser's default. */
  const inReader = (path: string) => ({
    href: path,
    onClick: (e: MouseEvent<HTMLAnchorElement>) => {
      if (e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
        e.preventDefault();
        onOpenReaderPath(path);
      }
    },
  });

  const rowBody = (r: PreviewRailRow) => (
    <>
      <CategoryBadge category={r.category} glyph={r.glyph} size={26} />
      <span dir={dir} className="flex-1 text-start">
        {railLabel(r.category)}
      </span>
      <span className="font-bold tabular-nums">{r.count}</span>
    </>
  );

  return (
    <figure
      data-home-preview
      data-passage={passage.id}
      data-view={view.id}
      aria-label={t.homePreviewAria(amud(passage))}
      dir="ltr"
      className="m-0 overflow-hidden rounded-2xl border border-rule bg-white shadow-[0_30px_70px_rgba(0,0,0,0.18)]"
    >
      {HOME_PREVIEWS.length > 1 && (
        <div role="tablist" aria-label={t.homePreviewPassages} dir={dir} onKeyDown={onTabKey} className="grid grid-cols-2 gap-px border-b border-rule bg-rule lg:grid-cols-4">
          {HOME_PREVIEWS.map((p, i) => (
            <button
              key={p.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`${uid}-tab-${i}`}
              aria-selected={i === index}
              aria-controls={`${uid}-panel`}
              tabIndex={i === index ? 0 : -1}
              onClick={() => select(i)}
              className="flex min-h-14 flex-col items-start justify-center gap-0.5 border-t-[3px] border-transparent bg-chrome px-4 py-2 text-start transition-colors hover:bg-white focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink aria-selected:border-ink aria-selected:bg-white sm:px-5"
            >
              <span className="text-sm font-semibold text-ink">{amud(p)}</span>
              <span className="text-[13px] leading-snug text-ink-soft">{p.topic[lang]}</span>
            </button>
          ))}
        </div>
      )}

      <div
        {...(HOME_PREVIEWS.length > 1
          ? { role: 'tabpanel', id: `${uid}-panel`, 'aria-labelledby': `${uid}-tab-${index}` }
          : {})}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule px-5 py-2.5 text-[13px] text-ink-soft">
          <span dir={dir} className="font-semibold text-ink">
            {amud(passage)} <span className="font-medium text-muted">· {t.homePreviewLines(line.span[0], line.span[1])}</span>
          </span>
          <div role="group" aria-label={t.displayMode} className="flex gap-1.5">
            <button type="button" aria-pressed={bilingual} onClick={() => setBilingualPref(true)} className={toggleClass}>
              {t.bilingual}
            </button>
            <button type="button" aria-pressed={!bilingual} onClick={() => setBilingualPref(false)} className={toggleClass}>
              {t.hebrewOnly}
            </button>
            <button type="button" aria-pressed={diffOn} title={t.diffTitle} onClick={() => setDiffOn((v) => !v)} className={toggleClass}>
              {t.diff}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap">
          {/* Primary pane (left): the Bavli passage with its margin icons */}
          <div className="flex min-w-0 flex-[1_1_320px] gap-3.5 py-5 ps-6 pe-4">
            <div className="flex min-w-0 flex-1 flex-col gap-3">
              <p dir={dir} className="m-0 text-xs font-semibold uppercase tracking-[0.1em] text-muted">
                {t.talmudName.bavli} · {amud(passage)}
              </p>
              <div data-preview-primary>
                <Hebrew text={line.he} unique={marks?.primary ?? null} />
              </div>
              {bilingual && <SafeHtml as="p" dir="ltr" lang="en" className="en-text m-0" html={line.en} />}
            </div>
            <div className="flex shrink-0 gap-1.5 pt-7">
              <span aria-hidden className="w-[3px] rounded-sm transition-colors" style={{ background: accent.color }} />
              <div className="flex flex-col gap-1">
                {lineViews.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    aria-pressed={view.id === v.id}
                    aria-label={t.homePreviewShowParallel(t.categoryShort[v.entry.category])}
                    onClick={() => setViewId(v.id)}
                    className="grid size-10 place-items-center rounded-[10px] border-2 border-transparent opacity-55 transition aria-pressed:opacity-100"
                    style={view.id === v.id ? { borderColor: CATEGORY_COLOR[v.entry.category].color } : undefined}
                  >
                    <CategoryBadge category={v.entry.category} glyph={glyphFor(v.entry.category, [v.entry])} size={28} />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Companion pane (centre): the chosen parallel and its source */}
          <div
            className="flex min-w-0 flex-[1_1_320px] flex-col gap-3 border-s border-rule px-6 pt-4 pb-6 transition-colors"
            style={{ background: `color-mix(in srgb, ${accent.tint} 55%, white)` }}
          >
            {lineViews.length > 1 && (
              <div role="group" aria-label={t.homePreviewParallelGroup} className="flex flex-wrap self-start overflow-hidden rounded-lg border border-rule bg-white">
                {lineViews.map((v, i) => (
                  <button
                    key={v.id}
                    type="button"
                    aria-pressed={view.id === v.id}
                    onClick={() => setViewId(v.id)}
                    className={`h-9 px-3 text-[13px] font-medium text-ink-soft transition-colors hover:text-ink aria-pressed:bg-ink aria-pressed:font-semibold aria-pressed:text-white ${
                      i > 0 ? 'border-s border-rule' : ''
                    }`}
                  >
                    <span dir={dir}>{v.pill?.[lang]}</span>
                  </button>
                ))}
              </div>
            )}
            <p dir={dir} className="m-0 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em]" style={{ color: accent.color }}>
              <CategoryBadge category={view.entry.category} glyph={glyphFor(view.entry.category, [view.entry])} size={22} />
              <span>
                {railLabel(view.entry.category)} · {citationLabel(view.entry, lang)}
              </span>
            </p>
            {diffOn && view.lowOverlap && (
              <p role="note" dir={dir} className="m-0 text-xs text-ink-soft">
                {t.lowOverlap}
              </p>
            )}
            <div data-preview-parallel>
              <Hebrew text={view.he} unique={marks?.companion ?? null} />
            </div>
            {bilingual && <SafeHtml as="p" dir="ltr" lang="en" className="en-text m-0" html={view.en} />}
            <div data-preview-source dir={dir} className="flex flex-wrap items-center gap-1.5 text-xs text-ink-soft">
              <span className="font-semibold">{t.homePreviewSource}:</span>
              <ProvenanceCredits entry={view.entry} placement="card" />
            </div>
            <a
              {...inReader(previewReaderPath(passage, line.span, view.entry.id, view.entry.category))}
              aria-label={`${t.connectionsOpenReader}: ${amud(passage)}`}
              dir={dir}
              className={`${dir === 'rtl' ? 'self-end' : 'self-start'} text-sm font-medium text-ink underline decoration-rule underline-offset-4 transition-colors hover:decoration-ink-soft`}
            >
              {t.connectionsOpenReader} <span aria-hidden>{dir === 'rtl' ? '←' : '→'}</span>
            </a>
          </div>

          {/* Category rail (right): this amud's counts. A row switches the card, or opens a parallel the card does not hold. */}
          <aside aria-label={t.homePreviewOnAmud} className="flex flex-[1_1_236px] flex-col gap-3 border-s border-rule bg-chrome px-4 pt-5 pb-6 lg:flex-[0_0_236px]">
            <p dir={dir} className="mx-1.5 my-0 text-xs font-semibold uppercase tracking-[0.1em] text-muted">
              {t.homePreviewOnAmud}
            </p>
            <ul className="m-0 flex list-none flex-col gap-1 p-0 text-sm">
              {passage.rail.map((r) => (
                <li key={r.category}>
                  {r.view ? (
                    <button
                      type="button"
                      aria-pressed={view.id === r.view}
                      onClick={() => setViewId(r.view!)}
                      className={rowClass}
                      style={view.id === r.view ? { background: CATEGORY_COLOR[r.category].tint } : undefined}
                    >
                      {rowBody(r)}
                    </button>
                  ) : (
                    <a {...inReader(previewReaderPath(passage, r.open!.span, r.open!.parallelId, r.category))} className={rowClass}>
                      {rowBody(r)}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </div>
    </figure>
  );
}
