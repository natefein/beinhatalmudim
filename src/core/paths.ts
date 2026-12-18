// File-naming rules for public/data/, shared by the build pipeline and the StaticJsonRepository
// so both sides always agree on where a section, parallel index, or snippet lives.

import type { TractateId } from '../app/tractates';
import type { Talmud } from './types';

const sectionSlug = (sectionId: string): string => sectionId.replace(/:/g, '-');

/** "bavli/2a.json", "yerushalmi/1-1.json" */
export const sectionFile = (talmud: Talmud, sectionId: string): string =>
  `${talmud}/${sectionSlug(sectionId)}.json`;

/** "parallels/bavli-2a.json", "parallels/yerushalmi-1-1.json" */
export const parallelsFile = (talmud: Talmud, sectionId: string): string =>
  `parallels/${talmud}-${sectionSlug(sectionId)}.json`;

/** Precomputed reverse parallels anchored on a live catalog tractate (D-029): "parallels/live-shabbat-bavli-150a.json" */
export const liveParallelsFile = (tractate: TractateId, talmud: Talmud, sectionId: string): string =>
  `parallels/live-${tractate}-${talmud}-${sectionSlug(sectionId)}.json`;

/** "Tosefta Berakhot 1:1-2" -> "snippets/Tosefta_Berakhot_1.1-2.json" */
export const snippetFile = (snippetId: string): string =>
  `snippets/${snippetId
    .replace(/:/g, '.')
    .replace(/\s+/g, '_')
    .replace(/[^A-Za-z0-9._-]+/g, '')}.json`;

export const MANIFEST_FILE = 'manifest.json';

/** Build-time coverage summary across all catalog tractates (D-033). */
export const COVERAGE_FILE = 'coverage.json';

/** Build-time macro book-level connections graph across all 4 corpora (D-037). */
export const CONNECTIONS_FILE = 'connections.json';
