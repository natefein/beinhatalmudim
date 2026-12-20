// Modern Mesoret HaShas margin rail (D-006), in the right gutter where Hebrew lines begin.
//   - One badge per category on the FIRST line of each span (superscript count for 2+ distinct targets)
//   - A faint vertical bracket down to the span's last line (multi-line spans only)
//   - Overlapping spans get side-by-side bracket lanes (max 3, then they share the last lane)
//   - Only the badges are interactive (<button>, 44px tap target on mobile); text never opens anything.
//   - Whole-section parallels (every line of the amud / halakha) sit at the top of the rail beside line 1, with no
//     bracket; parallel badges never appear above the text column (D-046).
// Positions are measured from the rendered lines and re-measured on resize / display-mode change.

import { type RefObject, useCallback, useEffect, useLayoutEffect, useState } from 'react';

import { CATEGORY_META, glyphFor } from '../app/categories';
import { categoryHint, spanLinesLabel, useI18n } from '../app/i18n';
import type { MarginSpan } from '../core/parallelService';
import type { ParallelCategory } from '../core/types';
import { CategoryBadge } from './CategoryBadge';

const MAX_LANES = 3;
const ICON_GAP = 4;

interface MarginRailProps {
  spans: MarginSpan[];
  /** Keys of spans covering the whole section: badge beside line 1, no bracket, "whole amud" label (D-046). */
  wholeKeys?: ReadonlySet<string>;
  unit?: 'amud' | 'halakha';
  /** Line elements by 1-based segment index. */
  rowEls: RefObject<Map<number, HTMLElement>>;
  /** The positioned text column the rail lives in. */
  columnRef: RefObject<HTMLElement | null>;
  /** Changes whenever line heights may change (section, display mode). */
  layoutKey: string;
  activeKey: string | null;
  compact: boolean;
  onOpen: (span: MarginSpan, category: ParallelCategory) => void;
}

interface Placed {
  span: MarginSpan;
  top: number;
  bottom: number;
  lane: number;
}

function assignLanes(spans: MarginSpan[], whole: ReadonlySet<string>): Map<string, number> {
  const laneEnds: number[] = [];
  const lanes = new Map<string, number>();
  for (const s of spans) {
    if (whole.has(s.key)) continue; // a whole-section span would bracket the entire page
    const start = s.sourceRef.startSegment!;
    const end = s.sourceRef.endSegment!;
    if (end === start) continue; // single lines need no bracket
    let lane = laneEnds.findIndex((e) => e < start);
    if (lane === -1) lane = laneEnds.length < MAX_LANES ? laneEnds.length : MAX_LANES - 1;
    laneEnds[lane] = Math.max(laneEnds[lane] ?? 0, end);
    lanes.set(s.key, lane);
  }
  return lanes;
}

const NO_KEYS: ReadonlySet<string> = new Set();

export function MarginRail({ spans, wholeKeys = NO_KEYS, unit = 'amud', rowEls, columnRef, layoutKey, activeKey, compact, onOpen }: MarginRailProps) {
  const [placed, setPlaced] = useState<Placed[]>([]);
  const { t, lang } = useI18n();
  const iconBox = compact ? 44 : 34;

  const measure = useCallback(() => {
    const lanes = assignLanes(spans, wholeKeys);
    const next: Placed[] = [];
    for (const span of spans) {
      const first = rowEls.current?.get(span.sourceRef.startSegment!);
      const last = rowEls.current?.get(span.sourceRef.endSegment!);
      if (!first || !last) continue;
      next.push({ span, top: first.offsetTop, bottom: last.offsetTop + last.offsetHeight, lane: lanes.get(span.key) ?? -1 });
    }
    setPlaced(next);
  }, [spans, rowEls, wholeKeys]);

  // Measure synchronously so badges never flash in the wrong place…
  useLayoutEffect(() => {
    measure();
  }, [measure, layoutKey]);

  // …and re-measure whenever the text column reflows (split opening, window resize, fonts loading).
  // This must be a passive effect: the parent column's ref is attached AFTER child layout effects run.
  useEffect(() => {
    const col = columnRef.current;
    let live = true;
    const remeasure = () => live && measure();
    // Fonts load lazily (SBL Hebrew, Source Serif italics, …) and can swap in after `ready` first
    // resolves, moving line positions without resizing the column — so also listen for every load.
    const fonts = typeof document !== 'undefined' ? document.fonts : undefined;
    fonts?.ready.then(remeasure);
    fonts?.addEventListener?.('loadingdone', remeasure);
    const ro = col && typeof ResizeObserver !== 'undefined' ? new ResizeObserver(remeasure) : null;
    if (col) ro?.observe(col);
    return () => {
      live = false;
      fonts?.removeEventListener?.('loadingdone', remeasure);
      ro?.disconnect();
    };
  }, [measure, columnRef, layoutKey]);

  // Icon clusters: every span starting on the same line shares one vertical stack; clusters never overlap.
  const clusters = new Map<number, { top: number; items: { span: MarginSpan; category: ParallelCategory; count: number }[] }>();
  for (const p of placed) {
    const line = p.span.sourceRef.startSegment!;
    const c = clusters.get(line) ?? { top: p.top + 6, items: [] };
    for (const icon of p.span.icons) c.items.push({ span: p.span, category: icon.category, count: icon.count });
    clusters.set(line, c);
  }
  let floor = 0;
  const stacked = [...clusters.entries()]
    .sort(([a], [b]) => a - b)
    .map(([line, c]) => {
      const top = Math.max(c.top, floor);
      floor = top + c.items.length * (iconBox + ICON_GAP);
      return { line, top, items: c.items };
    });

  const laneX = (lane: number) => iconBox + 6 + lane * 7;

  return (
    <div className="pointer-events-none absolute inset-y-0 right-0" style={{ width: laneX(MAX_LANES) + 4 }} data-testid="margin-rail">
      {placed
        .filter((p) => p.lane >= 0)
        .map((p) => {
          const single = p.span.icons.length === 1 ? p.span.icons[0]!.category : null;
          const active = activeKey === p.span.key;
          const color = single ? CATEGORY_META[single].color : '#bdb7ad';
          return (
            <div
              key={`b|${p.span.key}`}
              data-bracket={p.span.key}
              className="absolute transition-opacity duration-300"
              style={{
                top: p.top + 8,
                height: Math.max(p.bottom - p.top - 16, 8),
                left: laneX(p.lane),
                width: 5,
                borderTop: `1.5px solid ${color}`,
                borderRight: `1.5px solid ${color}`,
                borderBottom: `1.5px solid ${color}`,
                borderRadius: '0 3px 3px 0',
                opacity: active ? 0.9 : 0.32,
              }}
            />
          );
        })}
      {stacked.map(({ line, top, items }) => (
        <div key={`c|${line}`} className="absolute left-0 flex flex-col" style={{ top, gap: ICON_GAP }}>
          {items.map(({ span, category, count }) => {
            const entries = span.entries.filter((e) => e.category === category);
            const hint = categoryHint(category, entries, lang);
            const whole = wholeKeys.has(span.key);
            const label = whole
              ? t.wholeSectionTitle(count > 1 ? `${hint} (${count})` : hint, unit)
              : t.railIcon(hint, count, spanLinesLabel(entries[0], span.key, lang));
            const active = activeKey === span.key;
            return (
              <button
                key={`${span.key}|${category}`}
                type="button"
                onClick={() => onOpen(span, category)}
                aria-label={label}
                aria-pressed={active}
                title={label}
                data-category={category}
                data-span={span.key}
                data-whole={whole ? 'true' : undefined}
                className="pointer-events-auto relative grid place-items-center rounded-full transition-transform duration-150 hover:scale-110 focus-visible:scale-110"
                style={{ width: iconBox, height: iconBox, filter: active ? 'none' : undefined }}
              >
                <span
                  className="grid place-items-center rounded-full"
                  style={{ boxShadow: active ? `0 0 0 3px ${CATEGORY_META[category].tint}` : undefined }}
                >
                  <CategoryBadge category={category} glyph={glyphFor(category, entries)} size={compact ? 28 : 26} />
                </span>
                {count > 1 && (
                  <sup
                    className="absolute font-sans text-[10px] font-semibold leading-none"
                    style={{ top: compact ? 6 : 2, right: compact ? 4 : 0, color: CATEGORY_META[category].color }}
                  >
                    {count}
                  </sup>
                )}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}

export const railWidth = (compact: boolean) => (compact ? 44 : 34) + 6 + MAX_LANES * 7 + 4;
