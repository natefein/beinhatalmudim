// Dedicated Home Screen at `/` (D-031, redesigned in D-044):
// a dark ink band (brand, quiet nav, headline and a one-row passage picker) over a working preview of the
// reader (HomePreviewCard: Berakhot 30a:9 beside its Yerushalmi, Tosefta or Midrash parallel, or the amud's Shared Mishnah), famous-passage shortcuts,
// and the Sefaria attribution footer. No Reader TopBar chrome and zero network requests on `/`.

import { type MouseEvent, useState } from 'react';

import { HOME_FAMOUS_PASSAGES } from '../app/homePreview';
import { type UiLang, sectionPickerLabel, talmudRefLabel, useI18n } from '../app/i18n';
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
import { HomePreviewCard } from './HomePreviewCard';

interface HomeScreenProps {
  onOpenSection: (talmud: Talmud, tractate: TractateId, sectionId: string) => void;
  onOpenReaderPath: (path: string) => void;
  onOpenAbout: () => void;
  onOpenUpdates: () => void;
  onOpenConnections: () => void;
  onSetUiLang: (lang: UiLang) => void;
}

const navLink =
  'text-sm text-[#d9d6cf] underline-offset-4 decoration-[#4a4a4a] transition-colors hover:text-white hover:underline';

const selectBase =
  'h-12 w-full appearance-none rounded-lg border-0 bg-white pe-9 ps-3.5 text-base text-ink transition-shadow focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70';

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

/** Plain left-click navigates in-app; modified clicks keep the browser's default (new tab, etc.). */
const inApp = (go: () => void) => (e: MouseEvent<HTMLAnchorElement>) => {
  if (e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
    e.preventDefault();
    go();
  }
};

export function HomeScreen({ onOpenSection, onOpenReaderPath, onOpenAbout, onOpenUpdates, onOpenConnections, onSetUiLang }: HomeScreenProps) {
  const [talmud, setTalmud] = useState<Talmud>('bavli');
  const [tractate, setTractate] = useState<TractateId>(ACTIVE_TRACTATE);
  const [sectionId, setSectionId] = useState<string>(() => firstSectionId('bavli', ACTIVE_TRACTATE));
  const { t, lang, dir } = useI18n();
  const rtl = lang === 'he' ? 'rtl' : undefined;
  const arrow = dir === 'rtl' ? '←' : '→';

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
    <div className="flex min-h-full flex-col bg-chrome text-ink" dir="ltr" lang={lang}>
      {/* Dark ink band, part 1: brand + quiet nav (page chrome, outside <main>) */}
      <div className="bg-ink text-white">
        <div dir={dir} className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-10">
          <div dir={dir} className="flex items-baseline gap-2.5">
            {lang === 'he' ? (
              <h1 dir="rtl" lang="he" className="m-0 font-hebrew text-[22px] leading-none text-white">
                {t.brand}
              </h1>
            ) : (
              <>
                <h1 className="m-0 text-[17px] font-bold tracking-tight text-white">{t.brand}</h1>
                <span dir="rtl" lang="he" className="font-hebrew text-[19px] leading-none text-[#c9c6bf]">
                  בין התלמודים
                </span>
              </>
            )}
          </div>
          <nav aria-label={t.homeNavLabel} dir={dir} className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <a href="/connections" onClick={inApp(onOpenConnections)} className={navLink}>
              {t.homeConnectionsCta}
            </a>
            <a href="/updates" onClick={inApp(onOpenUpdates)} className={navLink}>
              {t.homeNavUpdates}
            </a>
            <button type="button" onClick={onOpenAbout} aria-label={t.aboutTitle} className={`${navLink} bg-transparent`}>
              {t.about}
            </button>
            {/* ע · E interface language switch (no Reader TopBar on `/`) */}
            <div role="group" aria-label={t.uiLanguage} title={t.uiLanguage} dir="ltr" className="flex overflow-hidden rounded-md border border-[#4a4a4a]">
              <button
                type="button"
                aria-pressed={lang === 'he'}
                aria-label="ממשק בעברית"
                title="ממשק בעברית"
                lang="he"
                onClick={() => onSetUiLang('he')}
                className="min-h-9 min-w-11 font-hebrew text-lg text-[#d9d6cf] transition-colors hover:text-white aria-pressed:bg-white aria-pressed:text-ink"
              >
                ע
              </button>
              <button
                type="button"
                aria-pressed={lang === 'en'}
                aria-label="English interface"
                title="English interface"
                lang="en"
                onClick={() => onSetUiLang('en')}
                className="min-h-9 min-w-11 border-s border-[#4a4a4a] text-sm font-semibold text-[#d9d6cf] transition-colors hover:text-white aria-pressed:bg-white aria-pressed:text-ink"
              >
                E
              </button>
            </div>
          </nav>
        </div>
      </div>

      <main className="flex flex-1 flex-col">
        {/* Dark ink band, part 2: headline and the one-row passage picker */}
        <div className="bg-ink text-white">
          <section dir={dir} className="mx-auto flex max-w-[1200px] flex-col items-center gap-4 px-5 pt-10 pb-[220px] text-center sm:px-10 sm:pt-14">
            {lang === 'he' ? (
              <p dir="rtl" lang="he" className="m-0 max-w-[880px] font-hebrew text-[40px] leading-tight text-white sm:text-[52px]">
                {t.homeHeadline}
              </p>
            ) : (
              <>
                <p className="m-0 max-w-[880px] text-[40px] font-bold leading-[1.05] tracking-[-0.03em] text-white sm:text-[60px]">
                  {t.homeHeadline}
                </p>
                <p dir="rtl" lang="he" className="m-0 font-hebrew text-[26px] leading-snug text-[#d9d6cf] sm:text-[32px]">
                  הבבלי והירושלמי, זה לצד זה
                </p>
              </>
            )}
            <p className="m-0 max-w-[620px] text-[17px] leading-relaxed text-[#c9c6bf]">{t.homeLead}</p>

            <form
              aria-label={t.homeOpenForm}
              onSubmit={(e) => {
                e.preventDefault();
                onOpenSection(talmud, tractate, sectionId);
              }}
              className="mt-3 flex w-full max-w-[820px] flex-wrap gap-2.5 rounded-xl bg-[#2a2a2a] p-2.5"
            >
              {/* Bavli / Yerushalmi segmented toggle */}
              <div role="group" aria-label={t.chooseTalmud} className="flex overflow-hidden rounded-lg bg-[#3a3a3a]">
                {(['bavli', 'yerushalmi'] as const).map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-pressed={talmud === c}
                    onClick={() => handleTalmudChange(c)}
                    className="min-h-12 px-[18px] text-[15px] font-medium text-white transition-colors hover:bg-white/10 aria-pressed:bg-white aria-pressed:font-semibold aria-pressed:text-ink aria-pressed:hover:bg-white"
                  >
                    {t.talmudName[c]}
                  </button>
                ))}
              </div>

              <div className="relative min-w-0 flex-[2_1_180px]">
                <label htmlFor="home-tractate" className="sr-only">
                  {t.tractate}
                </label>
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

              <div className="relative min-w-0 flex-[1_1_110px]">
                <label htmlFor="home-section" className="sr-only">
                  {t.homeSectionLabel[talmud]}
                </label>
                <select id="home-section" value={sectionId} dir={rtl} onChange={(e) => setSectionId(e.target.value)} className={selectBase}>
                  {sectionIds.map((id) => (
                    <option key={id} value={id}>
                      {sectionPickerLabel(talmud, id, lang)}
                    </option>
                  ))}
                </select>
                <SelectChevron />
              </div>

              <button
                type="submit"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-mishnah px-6 text-[15px] font-semibold text-white transition-opacity hover:opacity-90"
              >
                <span>{t.homeOpen}</span>
                <span aria-hidden>{arrow}</span>
              </button>
            </form>
          </section>
        </div>

        {/* The reader preview overlaps the band, then famous-passage shortcuts */}
        <div className="mx-auto -mt-[170px] flex w-full max-w-[1200px] flex-col gap-10 px-5 pb-16 sm:px-10">
          <HomePreviewCard onOpenReaderPath={onOpenReaderPath} />

          <section aria-labelledby="home-start" dir={dir} className="flex flex-col gap-3.5">
            <h2 id="home-start" className="m-0 text-[13px] font-semibold uppercase tracking-[0.12em] text-muted">
              {t.homeStartTitle}
            </h2>
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
              {HOME_FAMOUS_PASSAGES.map((p) => {
                const path = `/bavli/${p.tractate}/${p.sectionId}`;
                return (
                  <a
                    key={path}
                    href={path}
                    onClick={inApp(() => onOpenSection('bavli', p.tractate, p.sectionId))}
                    className="flex flex-col gap-1.5 rounded-[10px] border border-rule bg-white p-[18px] no-underline transition-colors hover:border-ink-soft/40"
                  >
                    <span className="text-[15px] font-semibold text-ink">{talmudRefLabel('bavli', p.sectionId, null, lang, p.tractate)}</span>
                    <span dir={lang === 'he' ? 'rtl' : undefined} className={`text-sm leading-snug text-ink-soft ${lang === 'he' ? 'font-hebrew text-base' : ''}`}>
                      {p.blurb[lang]}
                    </span>
                  </a>
                );
              })}
            </div>
          </section>
        </div>
      </main>

      <footer dir={dir} className="shrink-0 border-t border-rule bg-white px-4 py-5 text-center text-xs text-muted">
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
            <img src="/assets/sefaria-badge.png" alt={t.sefariaBadgeAlt} width={462} height={240} className="h-9 w-auto rounded-[3px]" />
          </a>
        </div>
      </footer>
    </div>
  );
}
