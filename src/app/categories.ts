// Visual identity of each parallel category (D-006): Hebrew letter badge + distinct shape + colour.

import type { ParallelCategory, ParallelEntry } from '../core/types';

export type BadgeShape = 'circle' | 'square' | 'diamond' | 'hexagon' | 'shield';

export interface CategoryMeta {
  shape: BadgeShape;
  /** CSS custom properties defined in index.css */
  color: string;
  tint: string;
}

export const CATEGORY_META: Record<ParallelCategory, CategoryMeta> = {
  'shared-mishnah': { shape: 'circle', color: 'var(--color-mishnah)', tint: 'var(--color-mishnah-tint)' },
  'direct-talmud': { shape: 'square', color: 'var(--color-talmud)', tint: 'var(--color-talmud-tint)' },
  tosefta: { shape: 'diamond', color: 'var(--color-tosefta)', tint: 'var(--color-tosefta-tint)' },
  midrash: { shape: 'hexagon', color: 'var(--color-midrash)', tint: 'var(--color-midrash-tint)' },
  'yefeh-einayim': { shape: 'shield', color: 'var(--color-yefeh)', tint: 'var(--color-yefeh-tint)' },
};

/** Categories with filter pills in the top bar (Yefeh Einayim arrives in Phase 2). */
export const FILTERABLE: ParallelCategory[] = ['shared-mishnah', 'direct-talmud', 'tosefta', 'midrash'];

/** Badge letter: מ Mishnah, י/ב the other Talmud, ת Tosefta, מד Midrash. */
export function glyphFor(category: ParallelCategory, entries: ParallelEntry[] = []): string {
  switch (category) {
    case 'shared-mishnah':
      return 'מ';
    case 'direct-talmud':
      return entries[0]?.targetRef.corpus === 'bavli' ? 'ב' : 'י';
    case 'tosefta':
      return 'ת';
    case 'midrash':
      return 'מד';
    case 'yefeh-einayim':
      return 'יע';
  }
}

// Category names and tooltip hints in both interface languages live in i18n.ts (D-022).
