// About Bein haTalmudim (D-021): a quiet, scrollable modal. Local state only (not in the URL).
// Dismiss with ×, a backdrop click, or Escape. Escape is caught before the companion pane's own
// Escape handler, so closing About never closes an open parallel underneath it.

import { type ReactNode, useEffect, useRef } from 'react';

import type { DataManifest } from '../core/types';

interface AboutDialogProps {
  open: boolean;
  onClose: () => void;
  manifest: DataManifest | undefined;
}

const fmt = (n: number) => n.toLocaleString('en-US');

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-6">
      <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-ink-soft">{title}</h3>
      <ul className="mt-2 list-disc space-y-2 pl-5 font-serif text-[0.97rem] leading-relaxed text-[var(--color-translation)] marker:text-muted">
        {children}
      </ul>
    </section>
  );
}

export function AboutDialog({ open, onClose, manifest }: AboutDialogProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!open) return;
    const returnTo = document.activeElement as HTMLElement | null;
    headingRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        onClose();
        return;
      }
      if (e.key === 'Tab' && panelRef.current) {
        const f = panelRef.current.querySelectorAll<HTMLElement>('button, a[href], [tabindex]:not([tabindex="-1"])');
        if (!f.length) return;
        const first = f[0]!;
        const last = f[f.length - 1]!;
        if (e.shiftKey && (document.activeElement === first || document.activeElement === headingRef.current)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    // Capture phase on window: runs before (and stops) the companion pane's bubbling Escape listener.
    window.addEventListener('keydown', onKey, true);
    return () => {
      window.removeEventListener('keydown', onKey, true);
      returnTo?.focus?.({ preventScroll: true });
    };
  }, [open, onClose]);

  if (!open) return null;

  const bavli = manifest?.sections.bavli ?? [];
  const yer = manifest?.sections.yerushalmi ?? [];
  const lines = (xs: { segmentCount: number }[]) => xs.reduce((n, s) => n + s.segmentCount, 0);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/25 p-0 backdrop-blur-[1px] sm:items-center sm:p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      data-testid="about-backdrop"
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="about-title"
        className="flex max-h-[92dvh] w-full max-w-2xl flex-col rounded-t-2xl border border-rule bg-white shadow-[0_20px_60px_rgba(0,0,0,0.18)] sm:rounded-2xl"
      >
        <div className="flex shrink-0 items-start gap-3 border-b border-rule px-5 py-4">
          <div className="min-w-0 flex-1">
            <h2 id="about-title" ref={headingRef} tabIndex={-1} className="text-lg font-semibold text-ink outline-none">
              About Bein haTalmudim
            </h2>
            <p className="mt-0.5 text-sm text-muted">
              <span dir="rtl" lang="he" className="font-hebrew text-base text-ink-soft">
                בין התלמודים
              </span>{' '}
              · Berakhot parallels between the Bavli and the Yerushalmi
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close About"
            className="grid min-h-11 min-w-11 place-items-center rounded-md text-xl text-ink-soft transition-colors hover:bg-chrome sm:min-h-9 sm:min-w-9"
          >
            ×
          </button>
        </div>

        <div className="min-h-0 overflow-y-auto overscroll-contain px-5 pb-6">
          <Section title="What we have built so far">
            <li>
              A side-by-side reader for <em>Berakhot</em> in the Bavli and the Yerushalmi:{' '}
              {bavli.length ? `${fmt(bavli.length)} Bavli amudim (${fmt(lines(bavli))} lines)` : '125 Bavli amudim (2,749 lines)'} and{' '}
              {yer.length ? `${fmt(yer.length)} Yerushalmi halakhot (${fmt(lines(yer))} lines)` : '58 Yerushalmi halakhot (655 lines)'}.
            </li>
            <li>
              A <em>Mesoret HaShas</em>-style margin rail with vertical span brackets, and filter pills for Shared Mishnah, Direct Talmud,
              Tosefta and Midrash parallels.
            </li>
            <li>
              Hebrew/Aramaic set right-to-left above the English translation, a Hebrew-only toggle that keeps your place, and quiet
              end-of-chapter <em>hadran</em> dividers.
            </li>
            <li>
              Typography chosen for reading: SBL Hebrew (23px, line-height 1.9, with a light outline for bold so <em>nikud</em> stays clear),
              Source Serif 4 for the translation and Plus Jakarta Sans for controls.
            </li>
            <li>
              An offline, Hebrew-aware <strong>Diff</strong> toggle that ignores <em>nikud</em> and <em>ktiv malei / chaser</em> spelling,
              highlights only real differences, and marks pairs below a 15% shared-phrase threshold as mostly thematic parallels.
            </li>
          </Section>

          <Section title="Why we built it this way">
            <li>
              Instant, offline-friendly loading: each amud or halakha is a small pre-built file, and every parallel is computed ahead of time,
              all behind a single data interface (<code className="font-sans text-[0.85em]">TextRepository</code>).
            </li>
            <li>
              <em>Berakhot</em> first, so every edge case (ranges, the <em>hadran</em>, Lieberman’s Tosefta numbering, thematic parallels) is
              verified against a hand-checked golden set before the reader grows to more tractates.
            </li>
            <li>The address bar is the navigation: every view has a link, and browser and phone back gestures work as expected.</li>
            <li>
              Clean, safe text: footnotes are stripped when the data is built, and everything shown passes a strict sanitizer that allows only
              bold, italics and line breaks.
            </li>
            <li>Every edition is credited with its license, starting with Sefaria, the William Davidson Talmud and Guggenheimer’s Yerushalmi.</li>
          </Section>

          <Section title="What is still left to do">
            <li>
              Phase 2: extract and resolve <em>Yefeh Einayim</em> on <em>Berakhot</em> into its own dedicated layer of parallels.
            </li>
            <li>Optionally review and add the higher-confidence two-hop links (a Bavli and a Yerushalmi line sharing the same Tosefta or Midrash).</li>
            <li>Publish as a static website so it works on phones and can be shared.</li>
          </Section>

          <p className="mt-6 text-xs text-muted">
            Texts and links courtesy of Sefaria. Sources and licenses are listed at the bottom of every page.
          </p>
        </div>
      </div>
    </div>
  );
}
