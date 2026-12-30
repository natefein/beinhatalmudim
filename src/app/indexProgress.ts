// How much of the Shas each index covers, read from coverage.json. /updates and /about both take these numbers from
// here, so the two pages always say the same.

import type { CoverageReport } from '../core/types';
import { SHAS_CATALOG, COMMENTARY_TRACTATES } from './shasCatalog';
import { TRACTATES, type TractateId, hasTalmud, hasToseftaKifshutah, isTractateId } from './tractates';

/** The rows of "Commentaries read in full" on /updates, in the order of the Shas; /about gives their number. */
export const COMMENTARY_ROWS = SHAS_CATALOG.flatMap((s) => s.tractates).filter((tr) => tr.catalogId && COMMENTARY_TRACTATES.includes(tr.catalogId));

export interface IndexCount {
  /** Tractates read so far. */
  read: number;
  /** Tractates the index applies to: those with Gemara in the Bavli, or those Lieberman published. */
  of: number;
}

export interface IndexProgress {
  /** Tractates open in the reader. */
  live: number;
  mesorat: IndexCount;
  toseftaKifshutah: IndexCount;
  /** The tractates of Yefeh Einayim that are finished. */
  yefehEinayim: readonly TractateId[];
}

export function indexProgress(coverage: CoverageReport | null | undefined): IndexProgress {
  const ids = (coverage ? coverage.tractates.map((tr) => tr.id) : [...TRACTATES]).filter(isTractateId);
  const bySource = coverage?.totals.bySource;
  return {
    live: coverage?.totals.tractatesLive ?? TRACTATES.length,
    mesorat: {
      read: bySource?.mesoratHashas.tractates ?? 0,
      of: bySource?.mesoratHashas.applicable ?? ids.filter((id) => hasTalmud(id, 'bavli')).length,
    },
    toseftaKifshutah: {
      read: bySource?.toseftaKifshutah.tractates ?? 0,
      of: bySource?.toseftaKifshutah.applicable ?? ids.filter(hasToseftaKifshutah).length,
    },
    yefehEinayim: ids.filter((id) => coverage?.tractates.find((tr) => tr.id === id)?.sources.yefehEinayim.progress?.status === 'complete'),
  };
}
