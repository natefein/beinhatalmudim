// Quiet notes under the section header:
//   - Live Sefaria status pill on live-fetched tractates (D-028, D-030)
//   - "Whole-section parallel" pills for spans covering every line (instead of a full-page bracket)
//   - "No mapped parallels on this amud/halakha" when a curated section genuinely has none

import { CATEGORY_META, glyphFor } from '../app/categories';
import { useI18n } from '../app/i18n';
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
  /** True when the section was fetched live from Sefaria v3 (D-028, D-030). */
  isLive?: boolean;
  activeKey: string | null;
  onOpen: (span: MarginSpan, category: ParallelCategory) => void;
}

export function SectionNotes({ talmud, wholeSpans, empty, allFiltered, isLive, activeKey, onOpen }: SectionNotesProps) {
  const unit = talmud === 'bavli' ? 'amud' : 'halakha';
  const { t, dir } = useI18n();
  if (empty && !isLive) {
    return (
      <p dir={dir} className="mt-3 text-sm text-muted">
        {t.noParallels(unit)}
      </p>
    );
  }
  const hasSpanNotes = wholeSpans.length > 0 || allFiltered;
  return (
    <div dir={dir} className="mt-3 flex flex-wrap items-center gap-2">
      {isLive && (
        <p role="status" className="inline-flex items-center gap-2 rounded-full border border-rule bg-white px-3 py-1 text-xs text-ink-soft">
          <span aria-hidden className="inline-block h-2 w-2 shrink-0 rounded-full bg-[var(--color-mishnah)]" />
          <span>{t.liveTextStatus}</span>
        </p>
      )}
      {hasSpanNotes &&
        wholeSpans.flatMap((span) =>
          span.icons.map((icon) => {
            const entries = span.entries.filter((e) => e.category === icon.category);
            const active = activeKey === span.key;
            return (
              <button
                key={`${span.key}|${icon.category}`}
                type="button"
                onClick={() => onOpen(span, icon.category)}
                aria-pressed={active}
                title={t.wholeSectionTitle(t.categoryLabel[icon.category], unit)}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-rule bg-white py-1 pl-1.5 pr-3 text-xs text-ink-soft transition-colors hover:bg-chrome aria-pressed:border-current"
                style={active ? { color: CATEGORY_META[icon.category].color } : undefined}
              >
                <CategoryBadge category={icon.category} glyph={glyphFor(icon.category, entries)} size={20} />
                <span>{t.wholeSectionParallel}</span>
                <span className="text-muted">· {t.categoryLabel[icon.category]}</span>
                {icon.count > 1 && <span className="font-semibold">{icon.count}</span>}
              </button>
            );
          }),
        )}
      {allFiltered && <p className="text-sm text-muted">{t.allFiltered(unit)}</p>}
    </div>
  );
}
