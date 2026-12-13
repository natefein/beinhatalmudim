// Minimal top bar (SPEC §5): Talmud switcher, location picker + Prev/Next, filter pills, display toggle, back,
// About, and the ע / E interface-language switch (D-022). The bar itself stays LTR in both languages.

import { CATEGORY_META, FILTERABLE } from '../app/categories';
import { type UiLang, sectionPickerLabel, useI18n } from '../app/i18n';
import { ACTIVE_TRACTATE, TRACTATES, isAvailableTractate } from '../app/tractates';
import type { DisplayMode } from '../app/preferences';
import type { DataManifest, ParallelCategory, Section, Talmud } from '../core/types';
import { CategoryBadge } from './CategoryBadge';

const FILTER_GLYPH: Record<string, string> = { 'shared-mishnah': 'מ', 'direct-talmud': 'בי', tosefta: 'ת', midrash: 'מד' };

interface TopBarProps {
  manifest: DataManifest | undefined;
  talmud: Talmud;
  section: Section | null | undefined;
  sectionId: string;
  mode: DisplayMode;
  hidden: ParallelCategory[];
  onSwitchTalmud: (t: Talmud) => void;
  onNavigateSection: (sectionId: string) => void;
  onToggleCategory: (c: ParallelCategory) => void;
  onSetMode: (m: DisplayMode) => void;
  onOpenAbout: () => void;
  onSetUiLang: (l: UiLang) => void;
}

const segBtn = 'min-h-9 px-3 text-sm transition-colors aria-pressed:bg-ink aria-pressed:text-white hover:bg-chrome aria-pressed:hover:bg-ink';
const langBtn = 'grid min-h-9 min-w-8 place-items-center px-2 text-sm font-semibold transition-colors aria-pressed:bg-ink aria-pressed:text-white hover:bg-chrome aria-pressed:hover:bg-ink';
const selectCls = 'min-h-11 rounded-md border border-rule bg-white px-2 text-sm text-ink sm:min-h-9';
const iconBtn = 'grid min-h-11 min-w-11 sm:min-h-9 sm:min-w-9 place-items-center rounded-md text-ink-soft transition-colors hover:bg-chrome disabled:opacity-30 disabled:hover:bg-transparent';

export function TopBar(props: TopBarProps) {
  const { manifest, talmud, section, sectionId, mode, hidden } = props;
  const sections = manifest?.sections[talmud] ?? [];
  const { t, lang } = useI18n();

  return (
    <header className="z-20 flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2 border-b border-rule bg-white/95 px-3 py-2 backdrop-blur sm:px-4">
      <div className="flex items-center gap-2">
        <button type="button" className={iconBtn} onClick={() => window.history.back()} aria-label={t.back} title={t.back}>
          {/* Drawn, not a "‹" glyph: in Hebrew mode the fallback font can draw that character mirrored. */}
          <svg aria-hidden width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M8.5 3 4.5 7l4 4" />
          </svg>
        </button>
        <div className="hidden flex-col leading-tight sm:flex">
          {lang === 'he' ? (
            <>
              <span dir="rtl" className="font-hebrew text-[17px] font-semibold text-ink">
                {t.brand}
              </span>
              <span className="hidden text-[11px] text-muted xl:block">
                <span lang="en">Bein haTalmudim</span> ·{' '}
                <span dir="rtl" className="font-hebrew text-[13px]">
                  {t.brandSubtitle}
                </span>
              </span>
            </>
          ) : (
            <>
              <span className="text-[15px] font-semibold tracking-tight text-ink">Bein haTalmudim</span>
              <span className="hidden text-[11px] text-muted xl:block">
                <span dir="rtl" lang="he" className="font-hebrew text-[13px]">
                  בין התלמודים
                </span>{' '}
                · Berakhot Parallels
              </span>
            </>
          )}
        </div>
      </div>

      <div role="group" aria-label={t.talmudGroup} className="flex overflow-hidden rounded-md border border-rule">
        {(['bavli', 'yerushalmi'] as const).map((c) => (
          <button key={c} type="button" className={segBtn} aria-pressed={talmud === c} onClick={() => props.onSwitchTalmud(c)}>
            {t.talmudName[c]}
          </button>
        ))}
      </div>

      {/* Tractate (D-024): Berakhot only; upcoming tractates are listed but disabled. */}
      <select
        aria-label={t.tractate}
        title={t.tractate}
        value={ACTIVE_TRACTATE}
        onChange={() => undefined}
        dir={lang === 'he' ? 'rtl' : undefined}
        className={`${selectCls} max-w-[9.5rem] font-medium`}
      >
        {TRACTATES.map((id) => (
          <option key={id} value={id} disabled={!isAvailableTractate(id)}>
            {isAvailableTractate(id) ? t.tractateName[id] : t.comingSoon(t.tractateName[id])}
          </option>
        ))}
      </select>

      <div className="flex items-center gap-1">
        <button
          type="button"
          className={iconBtn}
          aria-label={t.previousSection}
          disabled={!section?.prevSectionId}
          onClick={() => section?.prevSectionId && props.onNavigateSection(section.prevSectionId)}
        >
          ←
        </button>
        <label className="sr-only" htmlFor="location-picker">
          {t.sectionPicker[talmud]}
        </label>
        <select
          id="location-picker"
          value={sectionId}
          title={t.sectionPicker[talmud]}
          onChange={(e) => props.onNavigateSection(e.target.value)}
          dir={lang === 'he' ? 'rtl' : undefined}
          className={selectCls}
        >
          {sections.map((s) => (
            <option key={s.sectionId} value={s.sectionId}>
              {sectionPickerLabel(talmud, s.sectionId, lang)}
            </option>
          ))}
        </select>
        <button
          type="button"
          className={iconBtn}
          aria-label={t.nextSection}
          disabled={!section?.nextSectionId}
          onClick={() => section?.nextSectionId && props.onNavigateSection(section.nextSectionId)}
        >
          →
        </button>
      </div>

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
              className="inline-flex min-h-8 shrink-0 items-center gap-1 rounded-full border py-0.5 pl-1 pr-2.5 text-xs transition-colors"
              style={{ borderColor: on ? CATEGORY_META[c].color : 'var(--color-rule)', color: on ? CATEGORY_META[c].color : 'var(--color-muted)', opacity: on ? 1 : 0.7 }}
            >
              <CategoryBadge category={c} glyph={FILTER_GLYPH[c]!} size={18} />
              {t.categoryShort[c]}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={props.onOpenAbout}
        aria-label={t.aboutTitle}
        title={t.aboutTitle}
        className="ml-auto grid min-h-9 min-w-9 place-items-center rounded-md px-2 text-sm text-ink-soft transition-colors hover:bg-chrome hover:text-ink"
      >
        <span className="hidden min-[1180px]:inline">{t.about}</span>
        <span aria-hidden className="grid h-5 w-5 place-items-center rounded-full border border-current text-[11px] font-semibold min-[1180px]:hidden">
          i
        </span>
      </button>

      <div role="group" aria-label={t.uiLanguage} className="flex overflow-hidden rounded-md border border-rule">
        <button
          type="button"
          className={`${langBtn} font-hebrew text-[15px]`}
          aria-pressed={lang === 'he'}
          aria-label="ממשק בעברית"
          title="ממשק בעברית"
          lang="he"
          onClick={() => props.onSetUiLang('he')}
        >
          ע
        </button>
        <span aria-hidden className="w-px self-stretch bg-rule" />
        <button type="button" className={langBtn} aria-pressed={lang === 'en'} aria-label="English interface" title="English interface" lang="en" onClick={() => props.onSetUiLang('en')}>
          E
        </button>
      </div>

      <div role="group" aria-label={t.displayMode} className="flex overflow-hidden rounded-md border border-rule">
        <button type="button" className={segBtn} aria-pressed={mode === 'bilingual'} onClick={() => props.onSetMode('bilingual')}>
          {t.bilingual}
        </button>
        <button type="button" className={segBtn} aria-pressed={mode === 'hebrew'} onClick={() => props.onSetMode('hebrew')} lang="he">
          <span className="font-hebrew">{t.hebrewOnly}</span>
        </button>
      </div>
    </header>
  );
}
