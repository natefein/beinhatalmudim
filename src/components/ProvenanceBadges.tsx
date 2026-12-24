// Provenance credit & multi-source corroboration badges (D-027, D-032, D-041, D-046).
// Every parallel shows where it came from (D-046): plain Sefaria-graph entries read "Source: Sefaria link index (…)"
// or "Source: Shared Mishnah mapping"; single curated entries keep the classic quiet "via …" credit;
// multi-source corroborated entries render compact inline badges for every attesting source (with links to the comment itself for
// Tosefta Kifshutah, Mareh HaPanim and Guggenheimer).

import { entryAttestations, sefariaSourceLabel, useI18n } from '../app/i18n';
import type { ParallelEntry, Provenance } from '../core/types';

interface ProvenanceCreditsProps {
  entry: ParallelEntry;
  /** 'header' prefixes with a quiet middot in the companion title bar; 'card' renders standalone in list cards. */
  placement: 'header' | 'card';
}

/** Sources whose badge links to the exact comment on Sefaria. */
const LINKED: ReadonlySet<Provenance> = new Set(['tosefta-kifshutah', 'mareh-hapanim', 'guggenheimer']);

const badgeCls =
  'inline-flex shrink-0 items-center gap-0.5 rounded border border-rule bg-chrome/60 px-1.5 py-0.5 text-[11px] font-normal not-italic leading-tight text-ink-soft';

export function ProvenanceCredits({ entry, placement }: ProvenanceCreditsProps) {
  const { t, lang } = useI18n();
  const list = entryAttestations(entry, lang);
  const prefix = placement === 'header' ? '· ' : '';

  // Sefaria's link graph only — still name it, with Sefaria's own link type when the record has one (D-046).
  if (list.length === 0) {
    return (
      <span data-provenance="sefaria" className="shrink-0">
        {prefix}
        {t.sourcePrefix(sefariaSourceLabel(entry, lang))}
      </span>
    );
  }

  // Single curated source — keep the exact classic quiet credit rendering (D-027, D-032).
  if (list.length === 1) {
    const only = list[0]!;
    if (!only.viaLabel) return null;
    const italic = lang === 'he' ? '' : 'italic';
    if (LINKED.has(only.source) && only.url) {
      return (
        <a
          href={only.url}
          target="_blank"
          rel="noopener noreferrer"
          title={only.ref}
          data-provenance={only.source}
          onClick={placement === 'card' ? (e) => e.stopPropagation() : undefined}
          className={`inline-flex shrink-0 items-center gap-0.5 whitespace-nowrap underline decoration-rule underline-offset-4 hover:text-ink ${italic}`}
        >
          {prefix}
          {only.viaLabel} <span aria-hidden>↗</span>
        </a>
      );
    }
    return (
      <span data-provenance={only.source} className={`shrink-0 whitespace-nowrap ${italic}`}>
        {prefix}
        {only.viaLabel}
      </span>
    );
  }

  // Multiple independent sources attest this parallel — show every source cleanly as restrained inline badges (D-041).
  return (
    <span data-multi-provenance className="inline-flex flex-wrap items-center gap-1">
      {placement === 'header' && (
        <span aria-hidden className="text-muted">
          ·
        </span>
      )}
      {list.map((att) =>
        LINKED.has(att.source) && att.url ? (
          <a
            key={att.source}
            href={att.url}
            target="_blank"
            rel="noopener noreferrer"
            title={att.ref}
            data-provenance={att.source}
            data-corroborating={att.isPrimary ? undefined : 'true'}
            onClick={placement === 'card' ? (e) => e.stopPropagation() : undefined}
            className={`${badgeCls} underline decoration-rule underline-offset-2 transition-colors hover:border-ink-soft/50 hover:text-ink`}
          >
            <span>{att.shortLabel}</span>
            <span aria-hidden>↗</span>
          </a>
        ) : (
          <span
            key={att.source}
            title={att.note}
            data-provenance={att.source}
            data-corroborating={att.isPrimary ? undefined : 'true'}
            className={badgeCls}
          >
            {att.shortLabel}
          </span>
        ),
      )}
    </span>
  );
}
