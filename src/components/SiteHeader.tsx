// The one header of Home, /connections, /updates and /about: the wordmark, the three page links and the ע · E switch.
// The links are the same on every page, and the current one changes only its color and underline, never its weight or
// size, so nothing in the bar moves between pages. The reader keeps its own TopBar.

import type { MouseEvent, ReactNode } from 'react';

import { type UiLang, useI18n } from '../app/i18n';
import { SITE_PATH, type SitePage } from '../app/urlState';

export type OpenPage = (page: SitePage) => void;

/** Plain left-click navigates in-app; modified clicks keep the browser's default (new tab, etc.). */
export const inApp = (go: () => void) => (e: MouseEvent<HTMLAnchorElement>) => {
  if (e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
    e.preventDefault();
    go();
  }
};

export function SiteLink({
  page,
  onOpenPage,
  current,
  label,
  title,
  className,
  children,
}: {
  page: SitePage;
  onOpenPage: OpenPage;
  current?: boolean;
  /** Accessible name, when it says more than the text of the link. */
  label?: string;
  title?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <a
      href={SITE_PATH[page]}
      onClick={inApp(() => onOpenPage(page))}
      aria-current={current ? 'page' : undefined}
      aria-label={label}
      title={title}
      className={className}
    >
      {children}
    </a>
  );
}

const switchButton = 'min-h-9 min-w-11 text-[#d9d6cf] transition-colors hover:text-white aria-pressed:bg-white aria-pressed:text-ink';

export function SiteHeader({ current, onOpenPage, onSetUiLang }: { current: SitePage; onOpenPage: OpenPage; onSetUiLang: (lang: UiLang) => void }) {
  const { t, lang, dir } = useI18n();
  const links = [
    { page: 'connections', label: t.navConnections },
    { page: 'updates', label: t.navUpdates },
    { page: 'about', label: t.about },
  ] as const;
  return (
    // data-site-header keeps the scrollbar's space on these pages (index.css), so the bar never shifts sideways.
    <header data-site-header className="shrink-0 bg-ink text-white">
      <div dir={dir} className="mx-auto flex min-h-[70px] w-full max-w-[1200px] flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 py-4 sm:px-10">
        <SiteLink page="home" onOpenPage={onOpenPage} className="inline-flex items-baseline gap-2.5 whitespace-nowrap text-white">
          {lang === 'he' ? (
            <span dir="rtl" lang="he" className="font-hebrew text-[22px] leading-none">
              {t.brand}
            </span>
          ) : (
            <>
              <span className="text-[17px] font-bold tracking-tight">{t.brand}</span>
              <span dir="rtl" lang="he" className="font-hebrew text-[19px] leading-none text-[#c9c6bf]">
                בין התלמודים
              </span>
            </>
          )}
        </SiteLink>
        <nav aria-label={t.siteNavLabel} dir={dir} className="flex flex-wrap items-center gap-x-3.5 min-[390px]:gap-x-6">
          {links.map(({ page, label }) => (
            <SiteLink
              key={page}
              page={page}
              onOpenPage={onOpenPage}
              current={current === page}
              className={`inline-flex min-h-[38px] items-center whitespace-nowrap text-sm underline decoration-[1.5px] underline-offset-[7px] transition-colors hover:text-white ${
                current === page ? 'text-white decoration-white' : 'text-[#d9d6cf] decoration-transparent'
              }`}
            >
              {label}
            </SiteLink>
          ))}
          {/* ע · E interface language switch */}
          <div role="group" aria-label={t.uiLanguage} title={t.uiLanguage} dir="ltr" className="flex overflow-hidden rounded-md border border-[#4a4a4a]">
            <button
              type="button"
              aria-pressed={lang === 'he'}
              aria-label="ממשק בעברית"
              title="ממשק בעברית"
              lang="he"
              onClick={() => onSetUiLang('he')}
              className={`${switchButton} font-hebrew text-lg`}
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
              className={`${switchButton} border-s border-[#4a4a4a] text-sm font-semibold`}
            >
              E
            </button>
          </div>
        </nav>
      </div>
    </header>
  );
}
