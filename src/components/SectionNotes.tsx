// Quiet text notes under the section header — never parallel buttons (D-046: parallel badges live only in the
// right-hand margin rail, including whole-section parallels):
//   - "No mapped parallels on this amud/halakha" when a section genuinely has none
//   - "All parallels on this amud/halakha are hidden by your filters" when the filter pills hide every category

import { useI18n } from '../app/i18n';
import type { Talmud } from '../core/types';

interface SectionNotesProps {
  talmud: Talmud;
  /** The section has no parallels at all in the data. */
  empty: boolean;
  /** The section has parallels, but every category is hidden by the filter pills. */
  allFiltered: boolean;
}

export function SectionNotes({ talmud, empty, allFiltered }: SectionNotesProps) {
  const unit = talmud === 'bavli' ? 'amud' : 'halakha';
  const { t, dir } = useI18n();
  if (empty) {
    return (
      <p dir={dir} className="mt-3 text-sm text-muted">
        {t.noParallels(unit)}
      </p>
    );
  }
  if (!allFiltered) return null;
  return (
    <p dir={dir} className="mt-3 text-sm text-muted">
      {t.allFiltered(unit)}
    </p>
  );
}
