// Dedicated Home Screen at `/` (D-031):
// Warm, calm title-page layout using the app's scholarly serif fonts, zero Reader TopBar chrome,
// and zero network requests on load. One clean dynamic form selects Talmud, Tractate, and Daf/Halakhah.

import { useState } from 'react';

import { type UiLang, sectionPickerLabel, useI18n } from '../app/i18n';
import { ACTIVE_TRACTATE, TRACTATES, type TractateId, firstSectionId, getTractateSectionIds } from '../app/tractates';
import type { Talmud } from '../core/types';

interface HomeScreenProps {
  onOpenSection: (talmud: Talmud, tractate: TractateId, sectionId: string) => void;
  onOpenAbout: () => void;
  onSetUiLang: (lang: UiLang) => void;
}

const quietLetter =
  'grid min-h-9 min-w-7 place-items-center rounded px-1 text-sm text-muted underline-offset-[6px] decoration-[1.5px] transition-colors hover:text-ink aria-pressed:text-ink aria-pressed:font-semibold aria-pressed:underline';

const fieldLabel = 'block text-xs font-medium text-ink-soft';
const fieldSelect =
  'mt-1.5 min-h-11 w-full rounded-xl border border-rule bg-chrome/60 px-3.5 text-sm text-ink transition-colors hover:border-ink-soft/40 hover:bg-white focus:border-ink focus:bg-white';

export function HomeScreen({ onOpenSection, onOpenAbout, onSetUiLang }: HomeScreenProps) {
  const [talmud, setTalmud] = useState<Talmud>('bavli');
  const [tractate, setTractate] = useState<TractateId>(ACTIVE_TRACTATE);
  const [sectionId, setSectionId] = useState<string>(() => firstSectionId('bavli', ACTIVE_TRACTATE));
  const { t, lang, dir } = useI18n();
  const rtl = lang === 'he' ? 'rtl' : undefined;

  const sectionIds = getTractateSectionIds(talmud, tractate);

  const handleTalmudChange = (next: Talmud) => {
    if (next === talmud) return;
    setTalmud(next);
    setSectionId(firstSectionId(next, tractate));
  };

  const handleTractateChange = (next: TractateId) => {
    setTractate(next);
    setSectionId(firstSectionId(talmud, next));
  };

  return (
    <div
      className="flex min-h-full flex-col bg-[linear-gradient(180deg,#fdfbf7_0%,#f7f3ea_100%)] text-ink"
      dir="ltr"
      lang={lang}
    >
      {/* Minimalist corner ע · E language switch (no Reader TopBar on `/`). */}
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

      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-5 pb-14 pt-4 sm:px-6">
        {/* Centered Scholarly Serif Hero */}
        {lang === 'he' ? (
          <div className="text-center">
            <h1 dir="rtl" lang="he" className="font-hebrew text-4xl font-bold leading-[1.15] text-ink sm:text-[3.25rem]">
              {t.brand}
            </h1>
            <p dir="rtl" lang="he" className="mt-2 font-hebrew text-xl text-ink-soft/85">
              {t.brandSubtitle}
            </p>
          </div>
        ) : (
          <div className="text-center">
            <h1 className="font-serif text-4xl font-semibold leading-[1.12] tracking-normal text-ink sm:text-[3.25rem]">
              {t.brand}
            </h1>
            <p dir="rtl" lang="he" className="mt-2 font-hebrew text-2xl text-ink-soft/85 sm:text-[1.85rem]">
              בין התלמודים
            </p>
          </div>
        )}

        {/* Concise one-sentence description + inline About link */}
        <p
          dir={dir}
          className={`mt-5 max-w-lg text-center text-[var(--color-translation)] ${
            lang === 'he' ? 'font-hebrew text-[1.1875rem] leading-[1.75]' : 'font-serif text-[1.0625rem] leading-[1.7]'
          }`}
        >
          {t.homeDescription}{' '}
          <button
            type="button"
            onClick={onOpenAbout}
            aria-label={t.aboutTitle}
            className="inline font-sans text-sm font-medium text-ink underline decoration-ink-soft/40 underline-offset-4 transition-colors hover:decoration-ink"
          >
            {t.about}
          </button>
        </p>

        {/* Quiet scholarly signature: hairline divider with the 4 parallel-category dots */}
        <div aria-hidden className="my-7 flex w-full max-w-xs items-center gap-3.5">
          <span className="h-px flex-1 bg-rule" />
          <span className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-mishnah)] opacity-85" />
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-talmud)] opacity-85" />
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-tosefta)] opacity-85" />
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-midrash)] opacity-85" />
          </span>
          <span className="h-px flex-1 bg-rule" />
        </div>

        {/* Single clean elevated dynamic form */}
        <form
          aria-label={t.homeOpenForm}
          dir={dir}
          onSubmit={(e) => {
            e.preventDefault();
            onOpenSection(talmud, tractate, sectionId);
          }}
          className="w-full max-w-xl rounded-2xl border border-rule bg-white/95 p-5 shadow-[0_10px_32px_rgba(27,27,27,0.06)] sm:p-7"
        >
          {/* Bavli / Yerushalmi segmented toggle */}
          <div role="group" aria-label={t.chooseTalmud} className="grid grid-cols-2 rounded-xl border border-rule bg-chrome p-1">
            {(['bavli', 'yerushalmi'] as const).map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={talmud === c}
                onClick={() => handleTalmudChange(c)}
                className="min-h-10 rounded-lg px-4 text-sm font-medium text-ink-soft transition-colors hover:text-ink aria-pressed:bg-ink aria-pressed:text-white aria-pressed:shadow-xs aria-pressed:hover:text-white"
              >
                {t.talmudName[c]}
              </button>
            ))}
          </div>

          {/* Dynamic Tractate + Daf/Halakhah dropdowns */}
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="home-tractate" className={fieldLabel}>
                {t.tractate}
              </label>
              <select
                id="home-tractate"
                value={tractate}
                dir={rtl}
                onChange={(e) => handleTractateChange(e.target.value as TractateId)}
                className={`${fieldSelect} font-medium`}
              >
                {TRACTATES.map((id) => (
                  <option key={id} value={id}>
                    {t.tractateName[id]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="home-section" className={fieldLabel}>
                {t.homeSectionLabel[talmud]}
              </label>
              <select
                id="home-section"
                value={sectionId}
                dir={rtl}
                onChange={(e) => setSectionId(e.target.value)}
                className={fieldSelect}
              >
                {sectionIds.map((id) => (
                  <option key={id} value={id}>
                    {sectionPickerLabel(talmud, id, lang)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Primary Open submit action */}
          <button
            type="submit"
            className="mt-6 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-ink px-5 text-sm font-medium text-white transition-colors hover:bg-ink/90"
          >
            <span>{t.homeOpen}</span>
            <span aria-hidden>{dir === 'rtl' ? '←' : '→'}</span>
          </button>
        </form>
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
