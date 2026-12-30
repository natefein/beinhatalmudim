// Mesoret HaShas badge: Hebrew letter inside a category-specific shape, drawn in the category colour.

import { type BadgeShape, CATEGORY_META } from '../app/categories';
import type { ParallelCategory } from '../core/types';

function Shape({ shape, stroke }: { shape: BadgeShape; stroke: string }) {
  const common = { fill: '#ffffff', stroke, strokeWidth: 1.6 } as const;
  switch (shape) {
    case 'circle':
      return <circle cx="16" cy="16" r="13.5" {...common} />;
    case 'square':
      return <rect x="3.5" y="3.5" width="25" height="25" rx="5" {...common} />;
    case 'diamond':
      return <polygon points="16,2.5 29.5,16 16,29.5 2.5,16" {...common} strokeLinejoin="round" />;
    case 'hexagon':
      return <polygon points="16,2.5 28,9.25 28,22.75 16,29.5 4,22.75 4,9.25" {...common} strokeLinejoin="round" />;
    case 'shield':
      return <path d="M16 3 L28 7 V16 C28 23 22.5 27.5 16 29.5 C9.5 27.5 4 23 4 16 V7 Z" {...common} strokeLinejoin="round" />;
  }
}

/**
 * Baseline of each letter in the 32-unit box, measured on SBL Hebrew so that the middle of its ink is the middle of the
 * shape (16). The letters differ in height, and `dominant-baseline: central` centres the font's line box, not the letter.
 */
const BASELINE: Record<string, number> = { מ: 20.9, ב: 20.9, י: 23.1, ת: 20.9, מד: 19.6, בי: 19.6 };

export function CategoryBadge({ category, glyph, size = 28 }: { category: ParallelCategory; glyph: string; size?: number }) {
  const meta = CATEGORY_META[category];
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false" className="shrink-0">
      <Shape shape={meta.shape} stroke={meta.color} />
      <text
        x="16"
        y={BASELINE[glyph] ?? 20.9}
        textAnchor="middle"
        fill={meta.color}
        // SVG presentation attributes can't read CSS variables; a style can.
        style={{ fontFamily: 'var(--font-hebrew)', fontWeight: 700, fontSize: glyph.length > 1 ? 13 : 18 }}
        direction="rtl"
      >
        {glyph}
      </text>
    </svg>
  );
}
