// Companion window (D-007): right half of a 50/50 split on desktop, half-height bottom drawer on mobile.
// Shows either the grouped list of parallels for a source span, or one expanded parallel.

import { type ReactNode, type RefObject, useEffect, useRef, useState } from 'react';

import type { AsyncState } from '../app/DataProvider';
import type { ParallelDiff } from '../app/parallelDiff';

import { CATEGORY_META } from '../app/categories';
import { useAsync, useData } from '../app/DataProvider';
import type { DisplayMode } from '../app/preferences';
import type { ReaderLocation } from '../app/urlState';
import type { ParallelGroup, ResolvedParallel } from '../core/parallelService';
import { CATEGORY_ORDER, type ParallelCategory, type ParallelEntry } from '../core/types';
import { CategoryBadge } from './CategoryBadge';
import { ParallelCard, PassageView } from './ParallelCard';
import { glyphFor } from '../app/categories';
import { MESSAGES, citationLabel, curatedProvenance, langOf, parallelLabel, talmudRefLabel, useI18n } from '../app/i18n';
import { ProvenanceCredits } from './ProvenanceBadges';

interface CompanionPaneProps {
  loc: ReaderLocation;
  variant: 'split' | 'drawer';
  mode: DisplayMode;
  scrollRef: RefObject<HTMLDivElement | null>;
  onClose: () => void;
  onSelect: (entry: ParallelEntry) => void;
  onShowList: () => void;
  onPivot: (entry: ParallelEntry) => void;
  /** The open parallel (loaded by App so both panes can share the diff). */
  selected: AsyncState<ParallelEntry | null>;
  resolved: AsyncState<ResolvedParallel | null>;
  /** "Highlight differences" (D-020): local, off by default, not in the URL. */
  diffOn: boolean;
  onToggleDiff: () => void;
  diff: ParallelDiff | null;
  /** Lines in the open section: a span covering all of them is a whole-section parallel (D-046). */
  sectionLength?: number;
}

/** "Berakhot 2a:3-5", or "Bava Metzia 59b (whole amud)" when the span covers every line (D-046). */
const sourceLabel = (loc: ReaderLocation, lang: 'en' | 'he', sectionLength = 0) => {
  const whole = sectionLength > 0 && loc.span?.[0] === 1 && loc.span[1] === sectionLength;
  if (!whole) return talmudRefLabel(loc.talmud, loc.sectionId, loc.span, lang, loc.tractate);
  return MESSAGES[lang].wholeSectionRef(talmudRefLabel(loc.talmud, loc.sectionId, null, lang, loc.tractate), loc.talmud === 'bavli' ? 'amud' : 'halakha');
};

/** Parallels for exactly the open span (falls back to anything overlapping it). */
function useSpanGroups(loc: ReaderLocation) {
  const { service } = useData();
  const key = loc.span ? `groups|${loc.tractate}|${loc.talmud}|${loc.sectionId}|${loc.span.join('-')}` : null;
  return useAsync<ParallelGroup[]>(key, async () => {
    const [s, e] = loc.span!;
    const spans = await service.getMarginSpans(loc.talmud, loc.sectionId, loc.tractate);
    const exact = spans.find((x) => x.sourceRef.startSegment === s && x.sourceRef.endSegment === e);
    if (!exact) return service.getGroupedParallels(loc.talmud, loc.sectionId, s, e, loc.tractate);
    const by = new Map<ParallelCategory, ParallelEntry[]>();
    for (const en of exact.entries) by.set(en.category, [...(by.get(en.category) ?? []), en]);
    return CATEGORY_ORDER.filter((c) => by.has(c)).map((c) => ({ category: c, entries: by.get(c)! }));
  });
}

export function useSelectedEntry(loc: ReaderLocation) {
  const { service } = useData();
  return useAsync(loc.parallel ? `entry|${loc.tractate}|${loc.talmud}|${loc.sectionId}|${loc.parallel}` : null, () =>
    service.getEntry(loc.talmud, loc.sectionId, loc.parallel!, loc.tractate),
  );
}

/**
 * Dibbur hamatchil and note of a curated parallel (D-027), and the contrast note of any parallel that has one (D-078):
 * quiet lines at the top of the scrolling body, so the sticky title bar and the Diff toggle keep their height.
 */
function CuratedNote({ entry }: { entry: ParallelEntry }) {
  const { t, lang, dir } = useI18n();
  const curated = Boolean(curatedProvenance(entry));
  const anchor = curated ? entry.sourceAnchor : null;
  const note = curated ? (lang === 'he' ? entry.noteHe : entry.note) : null;
  const { contrast } = entry;
  if (!anchor && !note && !contrast) return null;
  return (
    <div data-curated-note dir={dir} className="mx-3 mb-4 space-y-1 border-s-2 border-rule ps-3 text-sm text-ink-soft">
      {anchor && (
        <p>
          <span className="text-muted">{t.dibburHamatchil}</span>{' '}
          <bdi dir="rtl" lang="he" className="font-hebrew text-base text-ink">
            {anchor}
          </bdi>
        </p>
      )}
      {note && (
        <p dir={dir} lang={lang}>
          {note}
        </p>
      )}
      {contrast && (
        <div data-contrast={contrast.kind} className="pt-0.5">
          <p className="text-[13px] font-semibold text-ink">
            <span aria-hidden>≠</span> {t.contrastLabel[contrast.kind]}
          </p>
          <p dir={dir} lang={lang} className="leading-normal text-pretty">
            {contrast[lang]}
          </p>
        </div>
      )}
    </div>
  );
}

function Frame({ variant, accent, title, subtitle, credit, onClose, scrollRef, actions, notice, children }: {
  variant: 'split' | 'drawer';
  actions?: ReactNode;
  /** Quiet "via …" source credit after the subtitle; it never truncates away (D-027). */
  credit?: ReactNode;
  /** Quiet status line pinned in the title bar, under the subtitle (never scrolls away). */
  notice?: ReactNode;
  accent: string;
  title: ReactNode;
  subtitle: ReactNode;
  onClose: () => void;
  scrollRef: RefObject<HTMLDivElement | null>;
  children: ReactNode;
}) {
  const [expanded, setExpanded] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const drag = useRef<{ y: number } | null>(null);
  const { t, dir } = useI18n();

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      // Mobile drawer keeps keyboard focus inside while open.
      if (variant === 'drawer' && e.key === 'Tab' && panelRef.current) {
        const f = panelRef.current.querySelectorAll<HTMLElement>('button, a[href], select, [tabindex]:not([tabindex="-1"])');
        if (!f.length) return;
        const first = f[0]!;
        const last = f[f.length - 1]!;
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, variant]);

  const header = (
    <div data-companion-header className="shrink-0 border-b border-rule bg-white" style={{ borderTop: `3px solid ${accent}` }}>
      {variant === 'drawer' && (
        <button
          type="button"
          aria-label={expanded ? t.collapsePanel : t.expandPanel}
          className="mx-auto flex h-6 w-full touch-none items-center justify-center"
          onClick={() => setExpanded((x) => !x)}
          onPointerDown={(e) => {
            drag.current = { y: e.clientY };
            (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
          }}
          onPointerUp={(e) => {
            const start = drag.current;
            drag.current = null;
            if (!start) return;
            const dy = e.clientY - start.y;
            if (dy < -30) setExpanded(true);
            else if (dy > 30) {
              if (expanded) setExpanded(false);
              else onClose();
            }
          }}
        >
          <span className="h-1 w-10 rounded-full bg-rule" />
        </button>
      )}
      <div className="flex items-start gap-3 px-4 py-2.5">
        <div className="min-w-0 flex-1">
          <h2 ref={headingRef} tabIndex={-1} dir={dir} className="truncate text-sm font-semibold text-ink outline-none">
            {title}
          </h2>
          {/* The credit wraps onto its own line only when the pane is too narrow for both (phone drawer). */}
          <p dir={dir} className="flex min-w-0 flex-wrap items-baseline gap-x-1.5 text-xs text-muted">
            <span className="min-w-0 max-w-full truncate">{subtitle}</span>
            {credit}
          </p>
          {notice}
        </div>
        {actions}
        <button
          type="button"
          onClick={onClose}
          aria-label={t.closeParallel}
          className={`grid ${variant === 'drawer' ? 'min-h-11 min-w-11' : 'min-h-9 min-w-9'} place-items-center rounded-md text-lg text-ink-soft transition-colors hover:bg-chrome`}
        >
          ×
        </button>
      </div>
    </div>
  );

  const body = (
    <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 py-4 sm:px-4">
      {children}
    </div>
  );

  if (variant === 'split') {
    return (
      <section aria-label={t.parallelPassage} className="flex h-full flex-col bg-white">
        {header}
        {body}
      </section>
    );
  }
  return (
    <section
      ref={panelRef}
      role="dialog"
      aria-modal="false"
      aria-label={t.parallelPassage}
      className="fixed inset-x-0 bottom-0 z-30 flex flex-col rounded-t-2xl border-t border-rule bg-white shadow-[0_-12px_40px_rgba(0,0,0,0.12)] transition-[height] duration-300"
      style={{ height: expanded ? '92dvh' : '50dvh' }}
    >
      {header}
      {body}
    </section>
  );
}

export function CompanionPane(props: CompanionPaneProps) {
  const { loc, variant, mode, scrollRef, onClose, onSelect, onShowList, onPivot, selected, resolved, diffOn, onToggleDiff, diff } = props;
  const groups = useSpanGroups(loc);
  const entry = selected.data ?? null;
  const canDiff = Boolean(resolved.data?.passage && loc.span);
  const total = groups.data?.reduce((n, g) => n + g.entries.length, 0) ?? 0;
  const { t, lang, dir } = useI18n();
  const source = sourceLabel(loc, lang, props.sectionLength);

  // Reset the companion scroll position whenever its content changes.
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [loc.parallel, loc.span?.[0], loc.span?.[1], scrollRef]);

  if (loc.parallel) {
    const accent = entry ? CATEGORY_META[entry.category].color : 'var(--color-rule)';
    return (
      <Frame
        variant={variant}
        accent={accent}
        scrollRef={scrollRef}
        onClose={onClose}
        actions={
          canDiff && (
            <button
              type="button"
              onClick={onToggleDiff}
              aria-pressed={diffOn}
              title={t.diffTitle}
              className={`mt-0.5 inline-flex ${variant === 'drawer' ? 'min-h-11' : 'min-h-8'} shrink-0 items-center gap-1.5 rounded-full border border-rule px-3 text-xs font-medium text-ink-soft transition-colors hover:bg-chrome aria-pressed:border-[var(--color-diff-line)] aria-pressed:bg-[var(--color-diff)] aria-pressed:text-ink`}
            >
              <span aria-hidden className="inline-block h-2 w-2 rounded-full border border-[var(--color-diff-line)]" style={{ background: diffOn ? 'var(--color-diff-line)' : 'transparent' }} />
              {t.diff}
            </button>
          )
        }
        notice={
          diffOn &&
          diff?.lowOverlap && (
            <p role="note" aria-live="polite" dir={dir} className={`mt-1 text-xs text-ink-soft ${lang === 'he' ? '' : 'italic'}`}>
              {t.lowOverlap}
            </p>
          )
        }
        title={
          entry ? (
            <span className="inline-flex items-center gap-2">
              <CategoryBadge category={entry.category} glyph={glyphFor(entry.category, [entry])} size={18} />
              <span lang={langOf(citationLabel(entry, lang))}>{citationLabel(entry, lang)}</span>
            </span>
          ) : (
            t.loading
          )
        }
        subtitle={entry ? t.fromSource(parallelLabel(entry, lang), source) : ''}
        credit={entry ? <ProvenanceCredits entry={entry} placement="header" /> : null}
      >
        {total > 1 && (
          <button type="button" onClick={onShowList} dir={dir} className="mb-3 mx-3 block text-sm text-ink-soft underline decoration-rule underline-offset-4 hover:text-ink">
            {t.allParallels(total, source)}
          </button>
        )}
        {selected.data === null && !selected.loading && <p dir={dir} className="px-3 text-sm text-muted">{t.parallelUnavailable}</p>}
        {entry && <CuratedNote entry={entry} />}
        {resolved.data && <PassageView resolved={resolved.data} mode={mode} onPivot={onPivot} marks={diffOn && diff && !diff.lowOverlap ? diff.companion : null} />}
        {!resolved.loading && !resolved.data && resolved.error && entry && (
          <PassageView resolved={{ entry, passage: null }} mode={mode} onPivot={onPivot} />
        )}
        {resolved.loading && <p dir={dir} className="px-3 text-sm text-muted">{t.loading}</p>}
      </Frame>
    );
  }

  return (
    <Frame
      variant={variant}
      accent={loc.cat ? CATEGORY_META[loc.cat].color : 'var(--color-ink-soft)'}
      scrollRef={scrollRef}
      onClose={onClose}
      title={t.parallelsFor(source)}
      subtitle={groups.data ? t.passageCount(total) : t.loading}
    >
      <div className="space-y-6 px-1">
        {groups.data?.map((g) => (
          <section key={g.category} aria-label={t.categoryLabel[g.category]} data-group={g.category}>
            <h3
              dir={dir}
              className={`mb-2 flex items-center gap-2 px-1 font-semibold ${lang === 'he' ? 'text-sm' : 'text-xs uppercase tracking-[0.12em]'}`}
              style={{ color: CATEGORY_META[g.category].color }}
            >
              {t.categoryLabel[g.category]}
              <span className="font-normal text-muted">{g.entries.length}</span>
            </h3>
            <div className="space-y-2">
              {g.entries.map((e) => (
                <ParallelCard key={e.id} entry={e} mode={mode} onSelect={() => onSelect(e)} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </Frame>
  );
}
