// One line of Talmud: Hebrew/Aramaic (RTL) stacked above English (LTR) — D-002.
// Hadran lines render as a quiet end-of-chapter divider, never "Translation unavailable" — D-015.

import type { Ref } from 'react';

import type { DisplayMode } from '../app/preferences';
import type { Segment } from '../core/types';
import { SafeDiffHtml, SafeHtml } from './SafeHtml';

export const TRANSLATION_UNAVAILABLE = 'Translation unavailable for this segment';

interface SegmentRowProps {
  segment: Segment;
  mode: DisplayMode;
  /** Soft highlight colour for an active source span or target passage. */
  tint?: string | null;
  /** First line of a run of Mishnah lines: shows a quiet "Mishnah" label. */
  mishnahStart?: boolean;
  /** Context lines in the companion pane are muted. */
  muted?: boolean;
  rowRef?: Ref<HTMLDivElement>;
  /** "Highlight differences" marks for the Hebrew words of this line (D-020); absent = plain render. */
  heUnique?: readonly boolean[];
}

export function SegmentRow({ segment, mode, tint, mishnahStart, muted, rowRef, heUnique }: SegmentRowProps) {
  if (segment.kind === 'hadran') {
    return (
      <div
        ref={rowRef}
        data-anchor={segment.id}
        data-segment={segment.index}
        data-kind="hadran"
        className="my-8 flex flex-col items-center gap-1 px-3"
        role="separator"
        aria-label="End of chapter"
      >
        <div className="flex w-full items-center gap-4">
          <span className="h-px flex-1 bg-rule" />
          <SafeHtml as="span" dir="rtl" lang="he" className="font-hebrew text-lg text-muted" html={segment.he} />
          <span className="h-px flex-1 bg-rule" />
        </div>
        {mode === 'bilingual' && <span className="text-[11px] uppercase tracking-[0.18em] text-muted">End of chapter</span>}
      </div>
    );
  }

  return (
    <div
      ref={rowRef}
      data-anchor={segment.id}
      data-segment={segment.index}
      data-kind="text"
      data-mishnah={segment.isMishnah || undefined}
      className={`rounded-md px-3 py-2 transition-colors duration-300 ${muted ? 'opacity-55' : ''}`}
      style={tint ? { backgroundColor: tint } : undefined}
    >
      {mishnahStart && (
        <div className="mb-0.5 flex items-center justify-end gap-2 text-[11px] font-medium tracking-wide text-mishnah">
          <span>Mishnah</span>
          <span lang="he" dir="rtl" className="font-hebrew text-sm">
            משנה
          </span>
        </div>
      )}
      {heUnique ? (
        <SafeDiffHtml dir="rtl" lang="he" className="he-text" html={segment.he} unique={heUnique} />
      ) : (
        <SafeHtml dir="rtl" lang="he" className="he-text" html={segment.he} />
      )}
      {mode === 'bilingual' &&
        (segment.en ? (
          <SafeHtml dir="ltr" lang="en" className="en-text mt-1" html={segment.en} />
        ) : (
          <p dir="ltr" className="en-text mt-1 italic text-muted">
            {TRANSLATION_UNAVAILABLE}
          </p>
        ))}
    </div>
  );
}
