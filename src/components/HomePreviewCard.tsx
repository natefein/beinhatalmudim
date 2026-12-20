// Home Screen preview of the reader (D-044): Kiddushin 29a:10 beside its Yerushalmi or Tosefta parallel,
// with working Bilingual / Hebrew / Diff toggles. Static data from src/app/homePreview.ts (zero network on `/`).

import { type MouseEvent, useState } from 'react';

import { HOME_PREVIEW, type PreviewParallelId, type PreviewRun } from '../app/homePreview';
import { useI18n } from '../app/i18n';
import type { ParallelCategory } from '../core/types';
import { CategoryBadge } from './CategoryBadge';

const CATEGORY_COLOR: Record<ParallelCategory, { color: string; tint: string }> = {
  'shared-mishnah': { color: 'var(--color-mishnah)', tint: 'var(--color-mishnah-tint)' },
  'direct-talmud': { color: 'var(--color-talmud)', tint: 'var(--color-talmud-tint)' },
  tosefta: { color: 'var(--color-tosefta)', tint: 'var(--color-tosefta-tint)' },
  midrash: { color: 'var(--color-midrash)', tint: 'var(--color-midrash-tint)' },
};

const RAIL_ORDER: ParallelCategory[] = ['shared-mishnah', 'direct-talmud', 'tosefta', 'midrash'];
const SWITCHABLE: Partial<Record<ParallelCategory, PreviewParallelId>> = { 'direct-talmud': 'yerushalmi', tosefta: 'tosefta' };

function Runs({ runs, diffOn, active }: { runs: PreviewRun[]; diffOn: boolean; active: PreviewParallelId }) {
  return (
    <>
      {runs.map((r, i) => {
        const marked = diffOn && (r.diff === 'all' || (r.diff === 'yerushalmi' && active === 'yerushalmi'));
        return marked ? (
          <span key={i} className="diff-word">
            {r.text}
          </span>
        ) : (
          <span key={i}>{r.text}</span>
        );
      })}
    </>
  );
}

export function HomePreviewCard({ onOpenReaderPath }: { onOpenReaderPath: (path: string) => void }) {
  const { t, lang, dir } = useI18n();
  const [active, setActive] = useState<PreviewParallelId>('yerushalmi');
  const [diffOn, setDiffOn] = useState(true);
  // English translations show by default in the English interface only, so the Hebrew home stays Latin-free.
  const [bilingualPref, setBilingualPref] = useState<boolean | null>(null);
  const bilingual = bilingualPref ?? lang !== 'he';

  const parallel = HOME_PREVIEW.parallels.find((p) => p.id === active)!;
  const accent = CATEGORY_COLOR[parallel.category];

  const toggleClass =
    'min-h-8 rounded-md border px-2.5 text-[13px] font-medium transition-colors border-rule bg-white text-ink-soft hover:text-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:font-semibold aria-pressed:text-white';

  const openParallel = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      onOpenReaderPath(parallel.readerPath);
    }
  };

  return (
    <figure
      data-home-preview
      aria-label={t.homePreviewAria}
      dir="ltr"
      className="m-0 overflow-hidden rounded-2xl border border-rule bg-white shadow-[0_30px_70px_rgba(0,0,0,0.18)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule bg-chrome px-5 py-2.5 text-[13px] text-ink-soft">
        <span dir={dir} className="font-semibold text-ink">
          {HOME_PREVIEW.title[lang]} <span className="font-medium text-muted">· {HOME_PREVIEW.lineLabel[lang]}</span>
        </span>
        <div role="group" aria-label={t.displayMode} className="flex gap-1.5">
          <button type="button" aria-pressed={bilingual} onClick={() => setBilingualPref(true)} className={toggleClass}>
            {t.bilingual}
          </button>
          <button type="button" aria-pressed={!bilingual} onClick={() => setBilingualPref(false)} className={toggleClass}>
            {t.hebrewOnly}
          </button>
          <button type="button" aria-pressed={diffOn} title={t.diffTitle} onClick={() => setDiffOn((v) => !v)} className={toggleClass}>
            {t.diff}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap">
        {/* Primary pane (left): the Bavli baraita with its margin icons */}
        <div className="flex min-w-0 flex-[1_1_320px] gap-3.5 py-5 ps-6 pe-4">
          <div className="flex min-w-0 flex-1 flex-col gap-3">
            <p dir={dir} className="m-0 text-xs font-semibold uppercase tracking-[0.1em] text-muted">
              {HOME_PREVIEW.sourceLabel[lang]}
            </p>
            <p dir="rtl" lang="he" className="he-text m-0 text-ink" style={{ fontSize: '1.375rem', lineHeight: 1.85 }}>
              <Runs runs={HOME_PREVIEW.bavli.he} diffOn={diffOn} active={active} />
            </p>
            {bilingual && <p className="en-text m-0">{HOME_PREVIEW.bavli.en}</p>}
          </div>
          <div className="flex shrink-0 gap-1.5 pt-7">
            <span aria-hidden className="w-[3px] rounded-sm transition-colors" style={{ background: accent.color }} />
            <div className="flex flex-col gap-1">
              {HOME_PREVIEW.parallels.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={active === p.id}
                  aria-label={t.homePreviewShowParallel(t.categoryShort[p.category])}
                  onClick={() => setActive(p.id)}
                  className="grid size-10 place-items-center rounded-[10px] border-2 border-transparent opacity-55 transition aria-pressed:opacity-100"
                  style={active === p.id ? { borderColor: CATEGORY_COLOR[p.category].color } : undefined}
                >
                  <CategoryBadge category={p.category} glyph={p.glyph} size={28} />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Companion pane (centre): the chosen parallel */}
        <div
          className="flex min-w-0 flex-[1_1_320px] flex-col gap-3 border-s border-rule px-6 pt-4 pb-6 transition-colors"
          style={{ background: `color-mix(in srgb, ${accent.tint} 55%, white)` }}
        >
          <div role="group" aria-label={t.homePreviewParallelGroup} className="flex self-start overflow-hidden rounded-lg border border-rule bg-white">
            {HOME_PREVIEW.parallels.map((p, i) => (
              <button
                key={p.id}
                type="button"
                aria-pressed={active === p.id}
                onClick={() => setActive(p.id)}
                className={`h-9 px-3.5 text-[13px] font-medium text-ink-soft transition-colors hover:text-ink aria-pressed:bg-ink aria-pressed:font-semibold aria-pressed:text-white ${
                  i > 0 ? 'border-s border-rule' : ''
                }`}
              >
                <span dir={dir}>{p.pill[lang]}</span>
              </button>
            ))}
          </div>
          <p dir={dir} className="m-0 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em]" style={{ color: accent.color }}>
            <CategoryBadge category={parallel.category} glyph={parallel.glyph} size={22} />
            <span>{parallel.heading[lang]}</span>
          </p>
          <p dir="rtl" lang="he" className="he-text m-0 text-ink" style={{ fontSize: '1.375rem', lineHeight: 1.85 }}>
            <Runs runs={parallel.he} diffOn={diffOn} active={active} />
          </p>
          {bilingual && <p className="en-text m-0">{parallel.en}</p>}
          <a
            href={parallel.readerPath}
            onClick={openParallel}
            dir={dir}
            className="mt-1 self-start text-sm font-medium text-ink underline decoration-rule underline-offset-4 transition-colors hover:decoration-ink-soft"
          >
            {t.homePreviewOpenIn(HOME_PREVIEW.title[lang])} <span aria-hidden>{dir === 'rtl' ? '←' : '→'}</span>
          </a>
        </div>

        {/* Category rail (right): this amud's counts; Talmud and Tosefta switch the companion pane */}
        <aside aria-label={t.homePreviewOnAmud} className="flex flex-[1_1_236px] flex-col gap-3 border-s border-rule bg-chrome px-4 pt-5 pb-6 lg:flex-[0_0_236px]">
          <p dir={dir} className="mx-1.5 my-0 text-xs font-semibold uppercase tracking-[0.1em] text-muted">
            {t.homePreviewOnAmud}
          </p>
          <ul className="m-0 flex list-none flex-col gap-1 p-0 text-sm">
            {RAIL_ORDER.map((cat) => {
              const target = SWITCHABLE[cat];
              const label = cat === 'shared-mishnah' ? t.categoryLabel[cat] : t.categoryShort[cat];
              const body = (
                <>
                  <CategoryBadge category={cat} glyph={HOME_PREVIEW.glyphs[cat]} size={26} />
                  <span dir={dir} className="flex-1 text-start">
                    {label}
                  </span>
                  <span className="font-bold tabular-nums">{HOME_PREVIEW.counts[cat]}</span>
                </>
              );
              return (
                <li key={cat}>
                  {target ? (
                    <button
                      type="button"
                      aria-pressed={active === target}
                      onClick={() => setActive(target)}
                      className="flex min-h-11 w-full items-center gap-2.5 rounded-lg border border-transparent px-2 text-sm font-medium text-ink transition-colors hover:bg-white aria-pressed:border-ink/10"
                      style={active === target ? { background: CATEGORY_COLOR[cat].tint } : undefined}
                    >
                      {body}
                    </button>
                  ) : (
                    <div className="flex min-h-11 items-center gap-2.5 px-2">{body}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </aside>
      </div>
    </figure>
  );
}
