// Visual identity of each parallel category (D-006): Hebrew letter badge + distinct shape + colour.

import type { ParallelCategory, ParallelEntry, Talmud } from '../core/types';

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
};

/** Categories with filter pills in the top bar. Curated sources (Mesoret HaShas, Yefeh Einayim) are provenance within these, not pills of their own (D-026). */
export const FILTERABLE: ParallelCategory[] = ['shared-mishnah', 'direct-talmud', 'tosefta', 'midrash'];

/** Which Talmud a Talmud-category parallel points into: other tractates count with their Talmud (D-027, D-088). */
export const targetTalmud = (e: ParallelEntry): Talmud => (e.targetRef.corpus === 'yerushalmi' || e.targetRef.corpus === 'yerushalmi-other' ? 'yerushalmi' : 'bavli');

/**
 * Badge letter: מ Mishnah, ב/י by the target's Talmud, ת Tosefta, מד Midrash.
 * A direct-talmud icon whose targets mix both Talmuds (8 Bavli spans) shows י, the cross-Talmud parallel;
 * its tooltip names both and the list shows each card with its own letter (D-027).
 */
export function glyphFor(category: ParallelCategory, entries: ParallelEntry[] = []): string {
  switch (category) {
    case 'shared-mishnah':
      return 'מ';
    case 'direct-talmud':
      return entries.length > 0 && entries.every((e) => targetTalmud(e) === 'bavli') ? 'ב' : 'י';
    case 'tosefta':
      return 'ת';
    case 'midrash':
      return 'מד';
  }
}

/** Every letter a category can show in the reader, for a legend: a Talmud parallel is ב or י, by the Talmud it points into. */
export const LEGEND_GLYPHS: Record<ParallelCategory, readonly string[]> = {
  'shared-mishnah': ['מ'],
  'direct-talmud': ['ב', 'י'],
  tosefta: ['ת'],
  midrash: ['מד'],
};

// Category names and tooltip hints in both interface languages live in i18n.ts (D-022).
