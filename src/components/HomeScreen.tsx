// Dedicated Home Screen at `/` (D-031):
// Calm, scholarly entry point with zero Reader TopBar chrome and zero network requests on load.
// Visitors choose Bavli or Yerushalmi, pick a tractate (jumps immediately to 2a / 1:1) or
// jump straight to any specific Daf / Halakhah via each tractate's inline selector.

import { useState } from 'react';

import { type UiLang, sectionPickerLabel, sectionShort, useI18n } from '../app/i18n';
import { TRACTATES, TRACTATE_META, type TractateId, firstSectionId, getTractateSectionIds } from '../app/tractates';
import type { Talmud } from '../core/types';

interface HomeScreenProps {
  onOpenSection: (talmud: Talmud, tractate: TractateId, sectionId: string) => void;
  onOpenAbout: () => void;
  onSetUiLang: (lang: UiLang) => void;
}

const quietLetter =
  'grid min-h-9 min-w-7 place-items-center rounded px-1 text-sm text-muted underline-offset-[6px] decoration-[1.5px] transition-colors hover:text-ink aria-pressed:text-ink aria-pressed:font-semibold aria-pressed:underline';

const talmudBtn =
  'min-h-10 px-5 text-sm font-medium transition-colors aria-pressed:bg-ink aria-pressed:text-white hover:bg-chrome aria-pressed:hover:bg-ink';

export function HomeScreen({ onOpenSection, onOpenAbout, onSetUiLang }: HomeScreenProps) {
  const [talmud, setTalmud] = useState<Talmud>('bavli');
  const { t, lang, dir } = useI18n();
  const rtl = lang === 'he' ? 'rtl' : undefined;

  return (
    <div className="flex min-h-full flex-col bg-page text-ink" dir="ltr" lang={lang}>
      {/* Minimalist corner ע · E language switch (no reader TopBar on `/`). */}
      <div className="flex shrink-0 justify-end px-4 pt-4 sm:px-6">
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

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-4 pb-14 pt-6 sm:px-6">
        {/* Centered Hero Wordmark */}
        {lang === 'he' ? (
          <h1 dir="rtl" lang="he" className="text-center font-hebrew text-4xl font-bold tracking-tight text-ink sm:text-5xl">
            {t.brand}
          </h1>
        ) : (
          <div className="text-center">
            <h1 className="text-4xl font-bold tracking-tight text-ink sm:text-5xl">{t.brand}</h1>
            <p dir="rtl" lang="he" className="mt-1.5 font-hebrew text-2xl text-ink-soft sm:text-[1.75rem]">
              בין התלמודים
            </p>
          </div>
        )}

        {/* Concise one-sentence description + About button */}
        <p
          dir={dir}
          className={`mt-4 max-w-xl text-center leading-relaxed text-ink-soft ${lang === 'he' ? 'font-hebrew text-lg' : 'font-serif text-[1.0625rem]'}`}
        >
          {t.homeDescription}{' '}
          <button
            type="button"
            onClick={onOpenAbout}
            aria-label={t.aboutTitle}
            className="inline font-sans text-sm font-medium text-ink underline decoration-rule underline-offset-4 transition-colors hover:decoration-ink-soft"
          >
            {t.about}
          </button>
        </p>

        {/* Bavli / Yerushalmi segmented toggle */}
        <div role="group" aria-label={t.chooseTalmud} className="mt-8 flex overflow-hidden rounded-lg border border-rule bg-white">
          {(['bavli', 'yerushalmi'] as const).map((c) => (
            <button key={c} type="button" className={talmudBtn} aria-pressed={talmud === c} onClick={() => setTalmud(c)}>
              {t.talmudName[c]}
            </button>
          ))}
        </div>

        {/* 8-tractate direct-jump grid */}
        <section aria-label={t.tractateGrid} dir={dir} className="mt-7 grid w-full grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-3.5">
          {TRACTATES.map((id) => {
            const sectionIds = getTractateSectionIds(talmud, id);
            const first = firstSectionId(talmud, id);
            const name = t.tractateName[id];
            const startLabel = sectionShort(talmud, first, lang);
            return (
              <div
                key={id}
                className="flex flex-col justify-between rounded-xl border border-rule bg-chrome/60 p-3.5 transition-colors hover:border-ink-soft/35 hover:bg-white"
              >
                <button
                  type="button"
                  onClick={() => onOpenSection(talmud, id, first)}
                  aria-label={t.openTractate(name, startLabel)}
                  className="group flex flex-col items-start text-start outline-offset-4"
                >
                  <span
                    className={`font-semibold text-ink transition-colors group-hover:text-[var(--color-talmud)] ${
                      lang === 'he' ? 'font-hebrew text-xl leading-snug' : 'text-base leading-snug'
                    }`}
                  >
                    {name}
                  </span>
                  {lang === 'en' && (
                    <span dir="rtl" lang="he" className="mt-0.5 font-hebrew text-base leading-none text-ink-soft">
                      {TRACTATE_META[id].heBook}
                    </span>
                  )}
                  <span className="mt-2 text-xs text-muted">{t.sectionCountLabel(talmud, sectionIds.length)}</span>
                </button>

                <select
                  aria-label={t.jumpToSectionIn(name, talmud)}
                  value=""
                  dir={rtl}
                  onClick={(e) => e.stopPropagation()}
                  onChange={(e) => {
                    const next = e.target.value;
                    if (next) onOpenSection(talmud, id, next);
                  }}
                  className="mt-3 min-h-9 w-full rounded-md border border-rule bg-white px-2 text-xs text-ink-soft transition-colors hover:border-ink-soft/40 hover:text-ink"
                >
                  <option value="" disabled>
                    {t.jumpToSection[talmud]}
                  </option>
                  {sectionIds.map((secId) => (
                    <option key={secId} value={secId}>
                      {sectionPickerLabel(talmud, secId, lang)}
                    </option>
                  ))}
                </select>
              </div>
            );
          })}
        </section>
      </main>

      <footer dir={dir} className="shrink-0 px-4 pb-5 text-center text-xs text-muted">
        {t.courtesyOf}{' '}
        <a href="https://www.sefaria.org" target="_blank" rel="noopener noreferrer" className="underline decoration-rule underline-offset-4 hover:text-ink">
          {t.sefaria}
        </a>
        .
      </footer>
    </div>
  );
}
