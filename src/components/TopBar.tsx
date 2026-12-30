// Minimal top bar (SPEC §5): Talmud switcher, location picker + Prev/Next, filter pills, display toggle, back,
// About, and the ע / E interface-language switch (D-022). The bar itself stays LTR in both languages.
//
// Visual hierarchy (D-025): the Bavli / Yerushalmi switch is the one solid control; tractate + Prev/picker/Next
// form a single location cluster; the text display mode is a soft track; the interface language and About are
// quiet text controls; filter pills are neutral outlines whose only colour is the category badge.

import { FILTERABLE } from '../app/categories';
import { type UiLang, sectionPickerLabel, useI18n } from '../app/i18n';
import { TRACTATES, type TractateId, hasTalmud, isAvailableTractate } from '../app/tractates';
import type { DisplayMode } from '../app/preferences';
import type { DataManifest, ParallelCategory, Section, SectionSummary, Talmud } from '../core/types';
import { CategoryBadge } from './CategoryBadge';
import { type OpenPage, SiteLink } from './SiteHeader';

const FILTER_GLYPH: Record<string, string> = { 'shared-mishnah': 'מ', 'direct-talmud': 'בי', tosefta: 'ת', midrash: 'מד' };

interface TopBarProps {
  manifest: DataManifest | undefined;
  talmud: Talmud;
  tractate: TractateId;
  sections: SectionSummary[];
  section: Section | null | undefined;
  sectionId: string;
  mode: DisplayMode;
  hidden: ParallelCategory[];
  onSwitchTalmud: (t: Talmud) => void;
  onSwitchTractate: (tractate: TractateId) => void;
  onNavigateSection: (sectionId: string) => void;
  onToggleCategory: (c: ParallelCategory) => void;
  onSetMode: (m: DisplayMode) => void;
  onOpenPage: OpenPage;
  onSetUiLang: (l: UiLang) => void;
}

/** Bavli / Yerushalmi: the one solid control (primary navigation). */
const solidBtn =
  'min-h-9 px-3 text-sm transition-colors aria-pressed:bg-ink aria-pressed:text-white hover:bg-chrome aria-pressed:hover:bg-ink disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent';
/** Text display mode: soft track with a white chip for the active option. */
const trackBtn =
  'min-h-8 rounded-full px-3 text-[13px] text-ink-soft transition-colors hover:text-ink aria-pressed:bg-white aria-pressed:text-ink aria-pressed:shadow-[0_1px_2px_rgb(0_0_0/0.12),0_0_0_1px_rgb(0_0_0/0.06)]';
/** Interface language: plain text letters; the active one is ink and underlined. */
const quietLetter =
  'grid min-h-9 min-w-7 place-items-center rounded px-1 text-sm text-muted underline-offset-[6px] decoration-[1.5px] transition-colors hover:text-ink aria-pressed:text-ink aria-pressed:font-semibold aria-pressed:underline';
/** Controls inside the location cluster share one border; on phones they are 44px tall. */
const clusterSelect = 'min-h-11 bg-transparent px-2 text-sm text-ink outline-offset-[-2px] sm:min-h-9';
const clusterIcon =
  'grid min-h-11 min-w-10 place-items-center text-ink-soft outline-offset-[-2px] transition-colors hover:bg-chrome disabled:hover:bg-transparent [&:disabled>span]:opacity-30 sm:min-h-9 sm:min-w-8';
const iconBtn =
  'grid min-h-11 min-w-11 place-items-center rounded-md text-ink-soft transition-colors hover:bg-chrome sm:min-h-9 sm:min-w-9';

export function TopBar(props: TopBarProps) {
  const { manifest, talmud, tractate, section, sectionId, mode, hidden } = props;
  const sections = props.sections.length > 0 ? props.sections : tractate === 'berakhot' ? (manifest?.sections[talmud] ?? []) : [];
  const { t, lang } = useI18n();
  const rtl = lang === 'he' ? 'rtl' : undefined;

  return (
    <header className="z-20 flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2 border-b border-rule bg-white/95 px-3 py-2.5 backdrop-blur sm:px-5">
      {/* Brand */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 sm:border-r sm:border-rule sm:pr-4">
        <button type="button" className={`${iconBtn} -ml-1.5`} onClick={() => window.history.back()} aria-label={t.back} title={t.back}>
          {/* Drawn, not a "‹" glyph: in Hebrew mode the fallback font can draw that character mirrored. */}
          <svg aria-hidden width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M8.5 3 4.5 7l4 4" />
          </svg>
        </button>
        <button
          type="button"
          onClick={() => props.onOpenPage('home')}
          title={t.goHome}
          className="flex min-h-9 flex-col justify-center gap-0.5 rounded-md px-1 py-0.5 text-left leading-snug transition-colors hover:bg-chrome"
        >
          {lang === 'he' ? (
            <>
              <span dir="rtl" className="font-hebrew text-[16px] font-semibold leading-none text-ink sm:text-[17px]">
                {t.brand}
              </span>
              <span dir="rtl" className="hidden font-hebrew text-[13px] leading-none text-muted xl:block">
                {t.brandSubtitle}
              </span>
            </>
          ) : (
            <>
              <span className="text-[14px] font-semibold leading-none tracking-tight text-ink sm:text-[15px]">Bein haTalmudim</span>
              <span className="hidden text-[11px] leading-none text-muted xl:block">{t.brandSubtitle}</span>
            </>
          )}
        </button>
      </div>

      <div role="group" aria-label={t.talmudGroup} className="flex overflow-hidden rounded-md border border-rule">
        {(['bavli', 'yerushalmi'] as const).map((c) => {
          const available = hasTalmud(tractate, c);
          return (
            <button
              key={c}
              type="button"
              className={solidBtn}
              aria-pressed={talmud === c}
              disabled={!available}
              title={!available ? t.talmudUnavailable(t.talmudName[c], t.tractateName[tractate]) : undefined}
              onClick={() => available && props.onSwitchTalmud(c)}
            >
              {t.talmudName[c]}
            </button>
          );
        })}
      </div>

      {/* Location cluster: tractate | ← daf/halakha → in one bordered control. Physical left borders, not
          divide-x: Tailwind's dividers are logical and land on the wrong side of the dir="rtl" selects. */}
      <div role="group" aria-label={t.location} className="flex items-stretch overflow-hidden rounded-md border border-rule bg-white [&>*+*]:border-l [&>*+*]:border-rule">
        {/* Tractate (D-024, D-028, D-035): Berakhot static + all 12 Seder Moed tractates live via Sefaria v3. */}
        <select
          aria-label={t.tractate}
          title={t.tractate}
          value={tractate}
          onChange={(e) => props.onSwitchTractate(e.target.value as TractateId)}
          dir={rtl}
          className={`${clusterSelect} w-[7.5rem] font-medium`}
        >
          {TRACTATES.map((id) => (
            <option key={id} value={id} disabled={!isAvailableTractate(id)}>
              {isAvailableTractate(id) ? t.tractateName[id] : t.comingSoon(t.tractateName[id])}
            </option>
          ))}
        </select>
        <button
          type="button"
          className={clusterIcon}
          aria-label={t.previousSection}
          title={t.previousSection}
          disabled={!section?.prevSectionId}
          onClick={() => section?.prevSectionId && props.onNavigateSection(section.prevSectionId)}
        >
          <span aria-hidden>←</span>
        </button>
        <label className="sr-only" htmlFor="location-picker">
          {t.sectionPicker[talmud]}
        </label>
        <select
          id="location-picker"
          value={sectionId}
          title={t.sectionPicker[talmud]}
          onChange={(e) => props.onNavigateSection(e.target.value)}
          dir={rtl}
          className={clusterSelect}
        >
          {sections.map((s) => (
            <option key={s.sectionId} value={s.sectionId}>
              {sectionPickerLabel(talmud, s.sectionId, lang)}
            </option>
          ))}
        </select>
        <button
          type="button"
          className={clusterIcon}
          aria-label={t.nextSection}
          title={t.nextSection}
          disabled={!section?.nextSectionId}
          onClick={() => section?.nextSectionId && props.onNavigateSection(section.nextSectionId)}
        >
          <span aria-hidden>→</span>
        </button>
      </div>

      {/* Filters: neutral outlines; the badge carries the category colour (matching the margin rail). */}
      <div role="group" aria-label={t.showParallels} className="order-last flex w-full gap-1.5 overflow-x-auto pb-0.5 min-[1400px]:order-none min-[1400px]:w-auto">
        {FILTERABLE.map((c) => {
          const on = !hidden.includes(c);
          return (
            <button
              key={c}
              type="button"
              aria-pressed={on}
              onClick={() => props.onToggleCategory(c)}
              title={t.filterToggle(on, t.categoryLabel[c])}
              className="inline-flex min-h-8 shrink-0 items-center gap-1.5 rounded-full border py-0.5 pl-1 pr-2.5 text-xs transition-colors aria-pressed:border-rule aria-pressed:bg-white aria-pressed:text-ink-soft [&:not([aria-pressed=true])]:border-dashed [&:not([aria-pressed=true])]:border-rule [&:not([aria-pressed=true])]:text-muted hover:bg-chrome"
            >
              <span className={on ? '' : 'opacity-40 grayscale'}>
                <CategoryBadge category={c} glyph={FILTER_GLYPH[c]!} size={16} />
              </span>
              {t.categoryShort[c]}
            </button>
          );
        })}
      </div>

      {/* Right side: reading mode (soft track), then quiet utilities. */}
      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        <div role="group" aria-label={t.displayMode} className="flex rounded-full bg-chrome p-0.5">
          <button type="button" className={trackBtn} aria-pressed={mode === 'bilingual'} onClick={() => props.onSetMode('bilingual')}>
            {t.bilingual}
          </button>
          <button type="button" className={trackBtn} aria-pressed={mode === 'hebrew'} onClick={() => props.onSetMode('hebrew')} lang="he">
            <span className="font-hebrew text-[14px]">{t.hebrewOnly}</span>
          </button>
        </div>

        <span aria-hidden className="hidden h-5 w-px bg-rule sm:block" />

        <div role="group" aria-label={t.uiLanguage} title={t.uiLanguage} className="flex items-center">
          <button
            type="button"
            className={`${quietLetter} font-hebrew text-[15px]`}
            aria-pressed={lang === 'he'}
            aria-label="ממשק בעברית"
            title="ממשק בעברית"
            lang="he"
            onClick={() => props.onSetUiLang('he')}
          >
            ע
          </button>
          <span aria-hidden className="px-0.5 text-[11px] text-rule">
            ·
          </span>
          <button type="button" className={quietLetter} aria-pressed={lang === 'en'} aria-label="English interface" title="English interface" lang="en" onClick={() => props.onSetUiLang('en')}>
            E
          </button>
        </div>

        <SiteLink
          page="about"
          onOpenPage={props.onOpenPage}
          label={t.aboutTitle}
          title={t.aboutTitle}
          className="grid min-h-9 min-w-9 place-items-center rounded-md px-1.5 text-sm text-ink-soft transition-colors hover:bg-chrome hover:text-ink"
        >
          <span className="hidden min-[1180px]:inline">{t.about}</span>
          <span aria-hidden className="grid h-5 w-5 place-items-center rounded-full border border-current text-[11px] font-semibold min-[1180px]:hidden">
            i
          </span>
        </SiteLink>
      </div>
    </header>
  );
}
