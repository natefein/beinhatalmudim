// Preview card (citation + short Hebrew/English preview) and the expanded passage view.

import { CATEGORY_META, glyphFor } from '../app/categories';
import { useAsync, useData } from '../app/DataProvider';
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

export function citationOf(entry: ParallelEntry): string {
  const t = entry.targetRef;
  if (t.corpus === 'yerushalmi') return t.canonicalRef.replace('Jerusalem Talmud', 'Yerushalmi');
  return t.canonicalRef;
}

export function useResolved(entry: ParallelEntry | null) {
  const { service } = useData();
  return useAsync<ResolvedParallel | null>(entry ? `resolve|${entry.id}` : null, () => (entry ? service.resolve(entry) : Promise.resolve(null)));
}

export function ParallelCard({ entry, mode, onSelect }: { entry: ParallelEntry; mode: DisplayMode; onSelect: () => void }) {
  const { data } = useResolved(entry);
  const first = data?.passage?.kind === 'talmud' ? data.passage.segments[0] : data?.passage?.kind === 'companion' ? data.passage.snippet.segments[0] : undefined;
  return (
    <button
      type="button"
      onClick={onSelect}
      className="block w-full rounded-lg border border-rule bg-white p-3 text-left transition-colors hover:border-ink-soft/40 hover:bg-chrome"
    >
      <span className="flex items-center gap-2">
        <CategoryBadge category={entry.category} glyph={glyphFor(entry.category, [entry])} size={20} />
        <span className="text-sm font-medium text-ink">{citationOf(entry)}</span>
      </span>
      {first && (
        <>
          <span dir="rtl" lang="he" className="mt-2 block font-hebrew text-lg leading-relaxed text-ink">
            {clip(toPlain(first.he), 110)}
          </span>
          {mode === 'bilingual' && first.en && <span className="mt-1 block font-serif text-sm leading-snug text-translation">{clip(toPlain(first.en), 140)}</span>}
        </>
      )}
    </button>
  );
}

const editionText = (label: string, e: Edition | null) =>
  e ? `${label}: ${e.versionTitle}${e.license && e.license !== 'unknown' ? ` (${e.license})` : ''}` : null;

type Marks = Map<string, boolean[]> | null | undefined;

function TalmudPassageView({ passage, entry, mode, onPivot, marks }: { passage: TalmudPassage; entry: ParallelEntry; mode: DisplayMode; onPivot: () => void; marks: Marks }) {
  const tint = CATEGORY_META[entry.category].tint;
  return (
    <div>
      {passage.prevContext && <SegmentRow segment={passage.prevContext} mode={mode} muted />}
      {passage.segments.map((s) => (
        <SegmentRow key={s.id} segment={s} mode={mode} tint={tint} heUnique={marks?.get(s.id)} />
      ))}
      {passage.nextContext && <SegmentRow segment={passage.nextContext} mode={mode} muted />}
      <div className="mt-5 flex flex-wrap items-center gap-3 px-3">
        <button
          type="button"
          onClick={onPivot}
          className="inline-flex min-h-10 items-center gap-2 rounded-md bg-ink px-4 text-sm font-medium text-white transition-opacity hover:opacity-90"
        >
          <span aria-hidden>⇄</span> Open as Primary
        </button>
        <a href={entry.sefariaUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-ink-soft underline decoration-rule underline-offset-4 hover:text-ink">
          View on Sefaria ↗
        </a>
      </div>
    </div>
  );
}

function CompanionPassageView({ passage, entry, mode, marks }: { passage: CompanionPassage; entry: ParallelEntry; mode: DisplayMode; marks: Marks }) {
  const s = passage.snippet;
  const tint = CATEGORY_META[entry.category].tint;
  const asSegment = (x: (typeof s.segments)[number], i: number) => ({
    id: x.ref,
    index: i,
    isMishnah: false,
    kind: 'text' as const,
    he: x.he,
    en: x.en,
  });
  const editions = [editionText('Hebrew', s.editions.he), editionText('English', s.editions.en)].filter(Boolean);
  return (
    <div>
      {s.prevContext && <SegmentRow segment={asSegment(s.prevContext, -1)} mode={mode} muted />}
      {s.segments.map((x, i) => (
        <SegmentRow key={x.ref} segment={asSegment(x, i)} mode={mode} tint={tint} heUnique={marks?.get(x.ref)} />
      ))}
      {s.nextContext && <SegmentRow segment={asSegment(s.nextContext, -2)} mode={mode} muted />}
      {s.truncated && (
        <p className="mt-3 px-3 text-sm text-muted">
          Showing the first {s.segments.length} of {s.totalSegments} lines.
        </p>
      )}
      <div className="mt-5 space-y-2 px-3">
        <a
          href={s.sefariaUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-10 items-center gap-2 rounded-md border border-rule px-4 text-sm font-medium text-ink transition-colors hover:bg-chrome"
        >
          Continue on Sefaria <span aria-hidden>↗</span>
        </a>
        {editions.length > 0 && <p className="text-xs leading-relaxed text-muted">{editions.join(' · ')}</p>}
      </div>
    </div>
  );
}

export function PassageView({ resolved, mode, onPivot, marks }: { resolved: ResolvedParallel; mode: DisplayMode; onPivot: (e: ParallelEntry) => void; marks?: Marks }) {
  const { passage, entry } = resolved;
  if (!passage) return <p className="px-3 text-sm text-muted">This passage could not be loaded.</p>;
  return passage.kind === 'talmud' ? (
    <TalmudPassageView passage={passage} entry={entry} mode={mode} onPivot={() => onPivot(entry)} marks={marks} />
  ) : (
    <CompanionPassageView passage={passage} entry={entry} mode={mode} marks={marks} />
  );
}
