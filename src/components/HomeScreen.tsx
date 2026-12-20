// Dedicated Home Screen at `/` (D-031):
// Crisp flat editorial layout matching the exact surface, typography, hairline rules, and control
// geometry of TopBar.tsx and ReaderPane.tsx. Zero Reader TopBar chrome and zero network requests on `/`.

import { type MouseEvent, useState } from 'react';

import { type UiLang, sectionPickerLabel, useI18n } from '../app/i18n';
import {
  ACTIVE_TRACTATE,
  type TractateId,
  defaultSectionForTractate,
  firstSectionId,
  getTractateSectionIds,
  hasTalmud,
  tractatesForTalmud,
} from '../app/tractates';
import type { Talmud } from '../core/types';

interface HomeScreenProps {
  onOpenSection: (talmud: Talmud, tractate: TractateId, sectionId: string) => void;
  onOpenAbout: () => void;
  onOpenUpdates: () => void;
  onOpenConnections: () => void;
  onSetUiLang: (lang: UiLang) => void;
}

const quietLetter =
  'grid min-h-9 min-w-7 place-items-center rounded px-1 text-sm text-muted underline-offset-[6px] decoration-[1.5px] transition-colors hover:text-ink aria-pressed:text-ink aria-pressed:font-semibold aria-pressed:underline';

const selectBase =
  'h-10 w-full appearance-none rounded-md border border-rule bg-white pe-9 ps-3 text-sm text-ink transition-colors hover:border-ink-soft/40 focus:border-ink';

function SelectChevron() {
  return (
    <svg
      aria-hidden
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-ink-soft"
    >
      <path d="M3.5 5.25 7 8.75l3.5-3.5" />
    </svg>
  );
}

export function HomeScreen({ onOpenSection, onOpenAbout, onOpenUpdates, onOpenConnections, onSetUiLang }: HomeScreenProps) {
  const [talmud, setTalmud] = useState<Talmud>('bavli');
  const [tractate, setTractate] = useState<TractateId>(ACTIVE_TRACTATE);
  const [sectionId, setSectionId] = useState<string>(() => firstSectionId('bavli', ACTIVE_TRACTATE));
  const { t, lang, dir } = useI18n();
  const rtl = lang === 'he' ? 'rtl' : undefined;
  const labelClass =
    lang === 'he' ? 'block text-xs font-medium text-muted' : 'block text-[11px] font-medium uppercase tracking-[0.16em] text-muted';

  const sectionIds = getTractateSectionIds(talmud, tractate);
  // Only tractates with Gemara in the selected Talmud are listed (no Yerushalmi-only Zeraim/Shekalim under Bavli,
  // no Bavli-only Kodashim under Yerushalmi), so the select never offers an unavailable tractate.
  const tractateOptions = tractatesForTalmud(talmud);

  const handleTalmudChange = (next: Talmud) => {
    if (next === talmud) return;
    setTalmud(next);
    // Keep the tractate when it exists in the new Talmud; otherwise fall back to Berakhot (or the first available).
    const nextTractate = hasTalmud(tractate, next)
      ? tractate
      : hasTalmud(ACTIVE_TRACTATE, next)
        ? ACTIVE_TRACTATE
        : tractatesForTalmud(next)[0]!;
    setTractate(nextTractate);
    setSectionId(firstSectionId(next, nextTractate));
  };

  const handleTractateChange = (next: TractateId) => {
    const def = defaultSectionForTractate(next, talmud);
    setTractate(next);
    setTalmud(def.talmud);
    setSectionId(def.sectionId);
  };

  return (
    <div className="flex min-h-full flex-col bg-page text-ink" dir="ltr" lang={lang}>
      {/* Minimalist corner ע · E language switch matching TopBar (no Reader TopBar on `/`). */}
      <div className="flex shrink-0 justify-end px-4 pt-3.5 sm:px-5">
        <div role="group" aria-label={t.uiLanguage} title={t.uiLanguage} className="flex items-center">
          <button
            type="button"
            className={`${quietLetter} font-hebrew text-[15px]`}
            aria-pressed={lang === 'he'}
            aria-label="ממשק בעברית"
            title="ממשק בעברית"
            lang="he"
            onClick={() => onSetUiLang('he')}
          >
            ע
          </button>
          <span aria-hidden className="px-0.5 text-[11px] text-rule">
            ·
          </span>
          <button
            type="button"
            className={quietLetter}
            aria-pressed={lang === 'en'}
            aria-label="English interface"
            title="English interface"
            lang="en"
            onClick={() => onSetUiLang('en')}
          >
            E
          </button>
        </div>
      </div>

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-5 pb-16 pt-6 sm:px-6">
        {/* Flat editorial hero matching TopBar & ReaderPane typography */}
        <div dir={dir} className="border-b border-rule pb-6 text-center">
          {lang === 'he' ? (
            <>
              <h1 dir="rtl" lang="he" className="font-hebrew text-3xl font-semibold leading-tight text-ink sm:text-4xl">
                {t.brand}
              </h1>
              <p dir="rtl" lang="he" className="mt-1 font-hebrew text-base text-muted">
                {t.brandSubtitle}
              </p>
            </>
          ) : (
            <>
              <h1 className="font-sans text-3xl font-bold tracking-tight text-ink sm:text-4xl">{t.brand}</h1>
              <p dir="rtl" lang="he" className="mt-1.5 font-hebrew text-2xl leading-none text-ink-soft">
                בין התלמודים
              </p>
            </>
          )}

          <p dir={dir} className="mt-4 font-sans text-[15px] leading-relaxed text-ink-soft">
            {t.homeDescription}{' '}
            <button
              type="button"
              onClick={onOpenAbout}
              aria-label={t.aboutTitle}
              className="inline font-medium text-ink underline decoration-rule underline-offset-4 transition-colors hover:decoration-ink-soft"
            >
              {t.about}
            </button>
          </p>
        </div>

        {/* Single flat dynamic form matching TopBar & ReaderPane control geometry */}
        <form
          aria-label={t.homeOpenForm}
          dir={dir}
          onSubmit={(e) => {
            e.preventDefault();
            onOpenSection(talmud, tractate, sectionId);
          }}
          className="mt-6 space-y-5"
        >
          {/* Bavli / Yerushalmi segmented toggle matching TopBar */}
          <div role="group" aria-label={t.chooseTalmud} className="grid grid-cols-2 overflow-hidden rounded-md border border-rule bg-white">
            {(['bavli', 'yerushalmi'] as const).map((c, idx) => (
              <button
                key={c}
                type="button"
                aria-pressed={talmud === c}
                onClick={() => handleTalmudChange(c)}
                className={`min-h-10 px-4 text-sm font-medium text-ink transition-colors hover:bg-chrome aria-pressed:bg-ink aria-pressed:text-white aria-pressed:hover:bg-ink ${
                  idx > 0 ? 'border-s border-rule' : ''
                }`}
              >
                {t.talmudName[c]}
              </button>
            ))}
          </div>

          {/* Dynamic Tractate + Daf/Halakhah dropdowns */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="home-tractate" className={labelClass}>
                {t.tractate}
              </label>
              <div className="relative mt-1.5">
                <select
                  id="home-tractate"
                  value={tractate}
                  dir={rtl}
                  onChange={(e) => handleTractateChange(e.target.value as TractateId)}
                  className={`${selectBase} font-medium`}
                >
                  {tractateOptions.map((id) => (
                    <option key={id} value={id}>
                      {t.tractateName[id]}
                    </option>
                  ))}
                </select>
                <SelectChevron />
              </div>
            </div>

            <div>
              <label htmlFor="home-section" className={labelClass}>
                {t.homeSectionLabel[talmud]}
              </label>
              <div className="relative mt-1.5">
                <select
                  id="home-section"
                  value={sectionId}
                  dir={rtl}
                  onChange={(e) => setSectionId(e.target.value)}
                  className={selectBase}
                >
                  {sectionIds.map((id) => (
                    <option key={id} value={id}>
                      {sectionPickerLabel(talmud, id, lang)}
                    </option>
                  ))}
                </select>
                <SelectChevron />
              </div>
            </div>
          </div>

          {/* Primary Open submit button matching reader dark active buttons */}
          <button
            type="submit"
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-ink px-4 text-sm font-medium text-white transition-opacity hover:opacity-90"
          >
            <span>{t.homeOpen}</span>
            <span aria-hidden>{dir === 'rtl' ? '←' : '→'}</span>
          </button>
        </form>

        {/* Quiet, inviting links to /updates and /connections (D-033, D-037) */}
        <div dir={dir} className="mt-6 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 border-t border-rule pt-5 text-center">
          <a
            href="/updates"
            onClick={(e: MouseEvent<HTMLAnchorElement>) => {
              if (e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault();
                onOpenUpdates();
              }
            }}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft underline decoration-rule underline-offset-4 transition-colors hover:text-ink hover:decoration-ink-soft"
          >
            <span>{t.homeUpdatesCta}</span>
            <span aria-hidden>{dir === 'rtl' ? '←' : '→'}</span>
          </a>
          <span aria-hidden className="text-rule">
            ·
          </span>
          <a
            href="/connections"
            onClick={(e: MouseEvent<HTMLAnchorElement>) => {
              if (e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault();
                onOpenConnections();
              }
            }}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft underline decoration-rule underline-offset-4 transition-colors hover:text-ink hover:decoration-ink-soft"
          >
            <span>{t.homeConnectionsCta}</span>
            <span aria-hidden>{dir === 'rtl' ? '←' : '→'}</span>
          </a>
        </div>
      </main>

      <footer dir={dir} className="shrink-0 px-4 pb-5 text-center text-xs text-muted">
        <div className="inline-flex flex-wrap items-center justify-center gap-x-2.5 gap-y-2">
          <span>
            {t.courtesyOf}{' '}
            <a href="https://www.sefaria.org" target="_blank" rel="noopener noreferrer" className="underline decoration-rule underline-offset-4 hover:text-ink">
              {t.sefaria}
            </a>
            .
          </span>
          <a
            href="https://www.sefaria.org"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center rounded border border-zinc-200 bg-white p-0.5 transition-opacity hover:opacity-90"
          >
            <img src="/assets/sefaria-badge.png" alt={t.sefariaBadgeAlt} width={462} height={240} className="h-5 w-auto rounded-[2px]" />
          </a>
        </div>
      </footer>
    </div>
  );
}
