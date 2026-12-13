// Minimal top bar (SPEC §5): Talmud switcher, location picker + Prev/Next, filter pills, display toggle, back.

import { CATEGORY_META, FILTERABLE } from '../app/categories';
import type { DisplayMode } from '../app/preferences';
import type { DataManifest, ParallelCategory, Section, Talmud } from '../core/types';
import { CategoryBadge } from './CategoryBadge';

const FILTER_GLYPH: Record<string, string> = { 'shared-mishnah': 'מ', 'direct-talmud': 'בי', tosefta: 'ת', midrash: 'מד' };
const SHORT: Record<string, string> = { 'shared-mishnah': 'Mishnah', 'direct-talmud': 'Talmud', tosefta: 'Tosefta', midrash: 'Midrash' };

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
}

const segBtn = 'min-h-9 px-3 text-sm transition-colors aria-pressed:bg-ink aria-pressed:text-white hover:bg-chrome aria-pressed:hover:bg-ink';
const iconBtn = 'grid min-h-9 min-w-9 place-items-center rounded-md text-ink-soft transition-colors hover:bg-chrome disabled:opacity-30 disabled:hover:bg-transparent';

export function TopBar(props: TopBarProps) {
  const { manifest, talmud, section, sectionId, mode, hidden } = props;
  const sections = manifest?.sections[talmud] ?? [];

  return (
    <header className="z-20 flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2 border-b border-rule bg-white/95 px-3 py-2 backdrop-blur sm:px-4">
      <div className="flex items-center gap-2">
        <button type="button" className={iconBtn} onClick={() => window.history.back()} aria-label="Back" title="Back">
          <span aria-hidden>‹</span>
        </button>
        <div className="hidden flex-col leading-tight sm:flex">
          <span className="text-[15px] font-semibold tracking-tight text-ink">Bein haTalmudim</span>
          <span className="hidden text-[11px] text-muted xl:block">
            <span dir="rtl" lang="he" className="font-hebrew text-[13px]">
              בין התלמודים
            </span>{' '}
            · Berakhot Parallels
          </span>
        </div>
      </div>

      <div role="group" aria-label="Talmud" className="flex overflow-hidden rounded-md border border-rule">
        {(['bavli', 'yerushalmi'] as const).map((t) => (
          <button key={t} type="button" className={segBtn} aria-pressed={talmud === t} onClick={() => props.onSwitchTalmud(t)}>
            {t === 'bavli' ? 'Bavli' : 'Yerushalmi'}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-1">
        <button
          type="button"
          className={iconBtn}
          aria-label="Previous section"
          disabled={!section?.prevSectionId}
          onClick={() => section?.prevSectionId && props.onNavigateSection(section.prevSectionId)}
        >
          ←
        </button>
        <label className="sr-only" htmlFor="location-picker">
          Location
        </label>
        <select
          id="location-picker"
          value={sectionId}
          onChange={(e) => props.onNavigateSection(e.target.value)}
          className="min-h-9 rounded-md border border-rule bg-white px-2 text-sm text-ink"
        >
          {sections.map((s) => (
            <option key={s.sectionId} value={s.sectionId}>
              {talmud === 'bavli' ? `Daf ${s.sectionId}` : `Ch. ${s.sectionId.replace(':', ' · Hal. ')}`}
            </option>
          ))}
        </select>
        <button
          type="button"
          className={iconBtn}
          aria-label="Next section"
          disabled={!section?.nextSectionId}
          onClick={() => section?.nextSectionId && props.onNavigateSection(section.nextSectionId)}
        >
          →
        </button>
      </div>

      <div role="group" aria-label="Show parallels" className="order-last flex w-full gap-1.5 overflow-x-auto pb-0.5 min-[1180px]:order-none min-[1180px]:w-auto">
        {FILTERABLE.map((c) => {
          const on = !hidden.includes(c);
          return (
            <button
              key={c}
              type="button"
              aria-pressed={on}
              onClick={() => props.onToggleCategory(c)}
              title={`${on ? 'Hide' : 'Show'} ${CATEGORY_META[c].label}`}
              className="inline-flex min-h-8 shrink-0 items-center gap-1 rounded-full border py-0.5 pl-1 pr-2.5 text-xs transition-colors"
              style={{ borderColor: on ? CATEGORY_META[c].color : 'var(--color-rule)', color: on ? CATEGORY_META[c].color : 'var(--color-muted)', opacity: on ? 1 : 0.7 }}
            >
              <CategoryBadge category={c} glyph={FILTER_GLYPH[c]!} size={18} />
              {SHORT[c]}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={props.onOpenAbout}
        aria-label="About Bein haTalmudim"
        title="About Bein haTalmudim"
        className="ml-auto grid min-h-9 min-w-9 place-items-center rounded-md px-2 text-sm text-ink-soft transition-colors hover:bg-chrome hover:text-ink"
      >
        <span className="hidden min-[1180px]:inline">About</span>
        <span aria-hidden className="grid h-5 w-5 place-items-center rounded-full border border-current text-[11px] font-semibold min-[1180px]:hidden">
          i
        </span>
      </button>

      <div role="group" aria-label="Display mode" className="flex overflow-hidden rounded-md border border-rule">
        <button type="button" className={segBtn} aria-pressed={mode === 'bilingual'} onClick={() => props.onSetMode('bilingual')}>
          Bilingual
        </button>
        <button type="button" className={segBtn} aria-pressed={mode === 'hebrew'} onClick={() => props.onSetMode('hebrew')} lang="he">
          <span className="font-hebrew">עברית</span>
        </button>
      </div>
    </header>
  );
}
