// Quiet notes under the section header:
//   - "Whole-section parallel" pills for spans covering every line (instead of a full-page bracket)
//   - "No mapped parallels on this amud/halakha" when a section genuinely has none

import { CATEGORY_META, glyphFor } from '../app/categories';
import type { MarginSpan } from '../core/parallelService';
import type { ParallelCategory, Talmud } from '../core/types';
import { CategoryBadge } from './CategoryBadge';

interface SectionNotesProps {
  talmud: Talmud;
  wholeSpans: MarginSpan[];
  /** The section has no parallels at all in the data. */
  empty: boolean;
  /** The section has parallels, but every category is hidden by the filter pills. */
  allFiltered: boolean;
  activeKey: string | null;
  onOpen: (span: MarginSpan, category: ParallelCategory) => void;
}

export function SectionNotes({ talmud, wholeSpans, empty, allFiltered, activeKey, onOpen }: SectionNotesProps) {
  const unit = talmud === 'bavli' ? 'amud' : 'halakha';
  if (empty) {
    return <p className="mt-3 text-sm text-muted">No mapped parallels on this {unit}</p>;
  }
  return (
    <div className="mt-3 flex flex-wrap items-center gap-2">
      {wholeSpans.flatMap((span) =>
        span.icons.map((icon) => {
          const entries = span.entries.filter((e) => e.category === icon.category);
          const active = activeKey === span.key;
          return (
            <button
              key={`${span.key}|${icon.category}`}
              type="button"
              onClick={() => onOpen(span, icon.category)}
              aria-pressed={active}
              title={`${CATEGORY_META[icon.category].label} for the whole ${unit}`}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-rule bg-white py-1 pl-1.5 pr-3 text-xs text-ink-soft transition-colors hover:bg-chrome aria-pressed:border-current"
              style={active ? { color: CATEGORY_META[icon.category].color } : undefined}
            >
              <CategoryBadge category={icon.category} glyph={glyphFor(icon.category, entries)} size={20} />
              <span>Whole-section parallel</span>
              <span className="text-muted">· {CATEGORY_META[icon.category].label}</span>
              {icon.count > 1 && <span className="font-semibold">{icon.count}</span>}
            </button>
          );
        }),
      )}
      {allFiltered && <p className="text-sm text-muted">All parallels on this {unit} are hidden by your filters</p>}
    </div>
  );
}
