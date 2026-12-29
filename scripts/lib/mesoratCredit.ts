// The source of a Bavli-to-Bavli link from Sefaria (D-103). The clusters of D-026 credited every one of them to Mesorat
// HaShas, but Sefaria marks only some links with that type. The others have no type, or another one ("related", "reference",
// "quotation"), so they are credited to what they come from: Sefaria's link index, like every plain Sefaria link (D-046).

import type { ParallelEntry } from '../../src/core/types';
import type { BuildNotes } from '../strategies/strategy.interface';

export const MESORAT_LINK_TYPE = 'mesorat hashas';

/** Takes the Mesorat HaShas credit off entries whose links Sefaria does not mark as Mesorat HaShas. Runs last, on built entries. */
export function creditUnmarkedLinksToSefaria(entries: readonly ParallelEntry[], notes: BuildNotes): void {
  for (const e of entries) {
    if (e.provenance !== 'mesorat-hashas' || e.linkTypes.includes(MESORAT_LINK_TYPE)) continue;
    delete e.provenance;
    notes.count('mesorat.creditedToSefariaLinkIndex');
  }
}
