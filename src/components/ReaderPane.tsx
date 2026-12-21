// Primary reading column: section header + notes, stacked bilingual lines, margin rail, Prev/Next.
// The page ends at the Prev/Next row: Sefaria sources and licenses live in About (D-047).

import { useEffect, useRef } from 'react';

import { corpusKickerFor, hebrewSectionTitle, sectionShort, useI18n } from '../app/i18n';
import type { DisplayMode } from '../app/preferences';
import type { TractateId } from '../app/tractates';
import type { LineRange } from '../app/urlState';
import type { MarginSpan } from '../core/parallelService';
import type { ParallelCategory, Section } from '../core/types';
import { MarginRail, railWidth } from './MarginRail';
import { SectionNotes } from './SectionNotes';
import { SegmentRow } from './SegmentRow';

interface ReaderPaneProps {
  section: Section;
  tractate?: TractateId;
  railSpans: MarginSpan[];
  /** Keys of rail spans that cover the whole section: badges beside line 1, no bracket (D-046). */
  wholeKeys: ReadonlySet<string>;
  hasParallels: boolean;
  allFiltered: boolean;
  mode: DisplayMode;
  highlight: { range: LineRange; tint: string; scroll: boolean } | null;
  activeSpanKey: string | null;
  compact: boolean;
  onOpen: (span: MarginSpan, category: ParallelCategory) => void;
  onNavigateSection: (sectionId: string) => void;
  /** Diff marks for primary lines inside the open span (D-020). */
  heMarks?: Map<number, boolean[]> | null;
}

function SectionNav({ section, onNavigate, position }: { section: Section; onNavigate: (id: string) => void; position: 'top' | 'bottom' }) {
  const { t, lang } = useI18n();
  const label = (id: string) => sectionShort(section.talmud, id, lang);
  const btn =
    'inline-flex min-h-10 items-center gap-1 rounded-md px-3 text-sm text-ink-soft transition-colors hover:bg-chrome disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent';
  return (
    <nav aria-label={t.sectionNavigation(position)} className="flex items-center justify-between">
      <button type="button" className={btn} disabled={!section.prevSectionId} onClick={() => section.prevSectionId && onNavigate(section.prevSectionId)}>
        <span aria-hidden>←</span> <span dir="auto">{section.prevSectionId ? `${t.previous} · ${label(section.prevSectionId)}` : t.previous}</span>
      </button>
      <button type="button" className={btn} disabled={!section.nextSectionId} onClick={() => section.nextSectionId && onNavigate(section.nextSectionId)}>
        <span dir="auto">{section.nextSectionId ? `${t.next} · ${label(section.nextSectionId)}` : t.next}</span> <span aria-hidden>→</span>
      </button>
    </nav>
  );
}

export function ReaderPane(props: ReaderPaneProps) {
  const { section, tractate = 'berakhot', railSpans, wholeKeys, mode, highlight, activeSpanKey, compact, onOpen, onNavigateSection } = props;
  const rowEls = useRef(new Map<number, HTMLElement>());
  const columnRef = useRef<HTMLDivElement>(null);
  const gutter = railWidth(compact);

  // Bring the arrival lines into view after a pivot / deep link.
  const highlightKey = highlight?.scroll ? `${section.sectionId}|${highlight.range.join('-')}` : null;
  useEffect(() => {
    if (!highlightKey || !highlight) return;
    rowEls.current.get(highlight.range[0])?.scrollIntoView({ block: 'center' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [highlightKey]);

  const inHighlight = (i: number) => !!highlight && i >= highlight.range[0] && i <= highlight.range[1];
  const { t, lang } = useI18n();

  return (
    <div className="mx-auto w-full max-w-[50rem] px-3 pb-10 pt-6 sm:px-6">
      <header className="mb-4 border-b border-rule pb-4">
        <SectionNav section={section} onNavigate={onNavigateSection} position="top" />
        {lang === 'he' ? (
          // Hebrew interface: one right-aligned Hebrew title (the English title would only repeat it).
          <div dir="rtl" className="mt-3 px-3">
            <p className="text-xs font-medium text-muted">{corpusKickerFor(section.talmud, tractate, lang)}</p>
            <h1 className="mt-1 font-hebrew text-[1.75rem] font-semibold text-ink">{hebrewSectionTitle(section.talmud, section.sectionId, tractate)}</h1>
          </div>
        ) : (
          <div className="mt-3 flex items-end justify-between gap-4 px-3">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted">{corpusKickerFor(section.talmud, tractate, lang)}</p>
              <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink">{section.displayTitle}</h1>
            </div>
            <p dir="rtl" lang="he" className="font-hebrew text-2xl text-ink-soft">
              {section.hebrewTitle}
            </p>
          </div>
        )}
        <div className="px-3">
          <SectionNotes talmud={section.talmud} empty={!props.hasParallels} allFiltered={props.allFiltered} />
        </div>
      </header>

      <div ref={columnRef} className="relative" style={{ paddingRight: gutter }}>
        {section.segments.map((seg, i) => (
          <SegmentRow
            key={seg.id}
            segment={seg}
            mode={mode}
            tint={inHighlight(seg.index) ? highlight!.tint : null}
            mishnahStart={seg.isMishnah && !section.segments[i - 1]?.isMishnah}
            heUnique={props.heMarks?.get(seg.index)}
            rowRef={(el) => {
              if (el) rowEls.current.set(seg.index, el);
              else rowEls.current.delete(seg.index);
            }}
          />
        ))}
        <MarginRail
          spans={railSpans}
          wholeKeys={wholeKeys}
          unit={section.talmud === 'bavli' ? 'amud' : 'halakha'}
          rowEls={rowEls}
          columnRef={columnRef}
          layoutKey={`${tractate}|${section.talmud}|${section.sectionId}|${mode}`}
          activeKey={activeSpanKey}
          compact={compact}
          onOpen={onOpen}
        />
      </div>

      <div className="mt-8 border-t border-rule pt-4">
        <SectionNav section={section} onNavigate={onNavigateSection} position="bottom" />
      </div>
    </div>
  );
}
