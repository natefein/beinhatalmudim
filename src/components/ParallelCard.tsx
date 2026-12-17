// Preview card (citation + short Hebrew/English preview) and the expanded passage view.

import { CATEGORY_META, glyphFor } from '../app/categories';
import { useAsync, useData } from '../app/DataProvider';
import { type Messages, citationLabel, curatedProvenance, langOf, provenanceCreditLabel, useI18n } from '../app/i18n';
import type { DisplayMode } from '../app/preferences';
import type { CompanionPassage, ResolvedParallel, TalmudPassage } from '../core/parallelService';
import type { Edition, ParallelEntry } from '../core/types';
import { CategoryBadge } from './CategoryBadge';
import { SegmentRow } from './SegmentRow';

const toPlain = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n).trimEnd()}…` : s);

export function useResolved(entry: ParallelEntry | null) {
  const { service } = useData();
  return useAsync<ResolvedParallel | null>(entry ? `resolve|${entry.id}` : null, () => (entry ? service.resolve(entry) : Promise.resolve(null)));
}

export function ParallelCard({ entry, mode, onSelect }: { entry: ParallelEntry; mode: DisplayMode; onSelect: () => void }) {
  const { data } = useResolved(entry);
  const { lang, dir } = useI18n();
  const cite = citationLabel(entry, lang);
  const prov = curatedProvenance(entry);
  const creditText = provenanceCreditLabel(entry, lang);
  const first = data?.passage?.kind === 'talmud' ? data.passage.segments[0] : data?.passage?.kind === 'companion' ? data.passage.snippet.segments[0] : undefined;
  return (
    <div className="rounded-lg border border-rule bg-white transition-colors hover:border-ink-soft/40 hover:bg-chrome">
      <button type="button" onClick={onSelect} className="block w-full p-3 text-left">
        <span className="flex items-center gap-2">
          <CategoryBadge category={entry.category} glyph={glyphFor(entry.category, [entry])} size={20} />
          <span lang={langOf(cite)} className={`text-sm font-medium text-ink ${langOf(cite) === 'he' ? 'font-hebrew text-[15px]' : ''}`}>
            {cite}
          </span>
        </span>
        {first && (
          <>
            <span dir="rtl" lang="he" className="mt-2 block font-hebrew text-lg leading-relaxed text-ink">
              {clip(toPlain(first.he), 110)}
            </span>
            {mode === 'bilingual' && first.en && <span lang="en" dir="ltr" className="mt-1 block font-serif text-sm leading-snug text-translation">{clip(toPlain(first.en), 140)}</span>}
          </>
        )}
      </button>
      {prov && creditText && (
        <div dir={dir} className="-mt-1 px-3 pb-2.5 text-xs text-muted">
          {entry.provenance === 'tosefta-kifshutah' && entry.provenanceUrl ? (
            <a
              href={entry.provenanceUrl}
              target="_blank"
              rel="noopener noreferrer"
              title={entry.provenanceRef ?? undefined}
              data-provenance={prov}
              onClick={(e) => e.stopPropagation()}
              className={`inline-flex items-center gap-0.5 underline decoration-rule underline-offset-4 hover:text-ink ${lang === 'he' ? '' : 'italic'}`}
            >
              {creditText} <span aria-hidden>↗</span>
            </a>
          ) : (
            <span data-provenance={prov} className={lang === 'he' ? '' : 'italic'}>
              {creditText}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

const editionId = (e: Edition) => `${e.versionTitle}${e.license && e.license !== 'unknown' ? ` (${e.license})` : ''}`;

type Marks = Map<string, boolean[]> | null | undefined;

/** "Hebrew: <edition (license)>" pairs; the edition identifier itself always stays as Sefaria records it. */
function editionList(t: Messages, he: Edition | null, en: Edition | null): [string, string][] {
  const out: [string, string][] = [];
  if (he) out.push([t.hebrewEdition, editionId(he)]);
  if (en) out.push([t.englishEdition, editionId(en)]);
  return out;
}

function TalmudPassageView({ passage, entry, mode, onPivot, marks }: { passage: TalmudPassage; entry: ParallelEntry; mode: DisplayMode; onPivot: () => void; marks: Marks }) {
  const { t, dir } = useI18n();
  const tint = CATEGORY_META[entry.category].tint;
  return (
    <div>
      {passage.prevContext && <SegmentRow segment={passage.prevContext} mode={mode} muted />}
      {passage.segments.map((s) => (
        <SegmentRow key={s.id} segment={s} mode={mode} tint={tint} heUnique={marks?.get(s.id)} />
      ))}
      {passage.nextContext && <SegmentRow segment={passage.nextContext} mode={mode} muted />}
      <div dir={dir} className="mt-5 flex flex-wrap items-center gap-3 px-3">
        <button
          type="button"
          onClick={onPivot}
          className="inline-flex min-h-10 items-center gap-2 rounded-md bg-ink px-4 text-sm font-medium text-white transition-opacity hover:opacity-90"
        >
          <span aria-hidden>⇄</span> {t.openAsPrimary}
        </button>
        <a href={entry.sefariaUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-ink-soft underline decoration-rule underline-offset-4 hover:text-ink">
          {t.viewOnSefaria} <span aria-hidden>↗</span>
        </a>
      </div>
    </div>
  );
}

function CompanionPassageView({
  passage,
  entry,
  mode,
  onPivot,
  marks,
}: {
  passage: CompanionPassage;
  entry: ParallelEntry;
  mode: DisplayMode;
  onPivot: () => void;
  marks: Marks;
}) {
  const { t, dir } = useI18n();
  const s = passage.snippet;
  const tint = CATEGORY_META[entry.category].tint;
  const canPivot = entry.targetRef.corpus === 'bavli-other' && Boolean(entry.reverseId);
  const asSegment = (x: (typeof s.segments)[number], i: number) => ({
    id: x.ref,
    index: i,
    isMishnah: false,
    kind: 'text' as const,
    he: x.he,
    en: x.en,
  });
  const editions = editionList(t, s.editions.he, s.editions.en);
  return (
    <div>
      {s.prevContext && <SegmentRow segment={asSegment(s.prevContext, -1)} mode={mode} muted />}
      {s.segments.map((x, i) => (
        <SegmentRow key={x.ref} segment={asSegment(x, i)} mode={mode} tint={tint} heUnique={marks?.get(x.ref)} />
      ))}
      {s.nextContext && <SegmentRow segment={asSegment(s.nextContext, -2)} mode={mode} muted />}
      {s.truncated && (
        <p dir={dir} className="mt-3 px-3 text-sm text-muted">
          {t.showingFirst(s.segments.length, s.totalSegments)}
        </p>
      )}
      <div dir={dir} className="mt-5 space-y-2 px-3">
        <div className="flex flex-wrap items-center gap-3">
          {canPivot && (
            <button
              type="button"
              onClick={onPivot}
              className="inline-flex min-h-10 items-center gap-2 rounded-md bg-ink px-4 text-sm font-medium text-white transition-opacity hover:opacity-90"
            >
              <span aria-hidden>⇄</span> {t.openAsPrimary}
            </button>
          )}
          <a
            href={s.sefariaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={
              canPivot
                ? 'text-sm text-ink-soft underline decoration-rule underline-offset-4 hover:text-ink'
                : 'inline-flex min-h-10 items-center gap-2 rounded-md border border-rule px-4 text-sm font-medium text-ink transition-colors hover:bg-chrome'
            }
          >
            {t.continueOnSefaria} <span aria-hidden>↗</span>
          </a>
        </div>
        {editions.length > 0 && (
          <p className="text-xs leading-relaxed text-muted">
            {editions.map(([label, id], i) => (
              <span key={label}>
                {i > 0 && ' · '}
                {label}:{' '}
                <bdi dir="ltr" lang="en">
                  {id}
                </bdi>
              </span>
            ))}
          </p>
        )}
      </div>
    </div>
  );
}

export function PassageView({ resolved, mode, onPivot, marks }: { resolved: ResolvedParallel; mode: DisplayMode; onPivot: (e: ParallelEntry) => void; marks?: Marks }) {
  const { passage, entry } = resolved;
  const { t, dir } = useI18n();
  if (!passage)
    return (
      <div dir={dir} className="space-y-4 px-3">
        <p className="text-sm text-muted">{t.passageUnavailable}</p>
        {entry.sefariaUrl && (
          <a
            href={entry.sefariaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-10 items-center gap-2 rounded-md border border-rule px-4 text-sm font-medium text-ink transition-colors hover:bg-chrome"
          >
            {t.viewOnSefaria} <span aria-hidden>↗</span>
          </a>
        )}
      </div>
    );
  return passage.kind === 'talmud' ? (
    <TalmudPassageView passage={passage} entry={entry} mode={mode} onPivot={() => onPivot(entry)} marks={marks} />
  ) : (
    <CompanionPassageView passage={passage} entry={entry} mode={mode} onPivot={() => onPivot(entry)} marks={marks} />
  );
}
