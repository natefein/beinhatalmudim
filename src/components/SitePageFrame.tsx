// The shared frame of /connections, /updates and /about: header, title and subtitle on the wordmark's column, footer.

import type { ReactNode } from 'react';

import { type UiLang, useI18n } from '../app/i18n';
import type { SitePage } from '../app/urlState';
import { SiteFooter } from './SiteFooter';
import { type OpenPage, SiteHeader } from './SiteHeader';

export interface SitePageProps {
  onOpenPage: OpenPage;
  onSetUiLang: (lang: UiLang) => void;
}

export const sectionHeadingClass = (hebrew: boolean) =>
  hebrew ? 'font-hebrew text-xl font-semibold text-ink' : 'text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft';

export function SitePageFrame({
  current,
  title,
  subtitle,
  onOpenPage,
  onSetUiLang,
  children,
}: SitePageProps & { current: Exclude<SitePage, 'home'>; title: string; subtitle: string; children: ReactNode }) {
  const { lang, dir } = useI18n();
  return (
    <div className="flex min-h-full flex-col bg-page text-ink" dir="ltr" lang={lang}>
      <SiteHeader current={current} onOpenPage={onOpenPage} onSetUiLang={onSetUiLang} />
      <main dir={dir} lang={lang} className="mx-auto w-full max-w-[1200px] flex-1 px-5 pb-16 pt-12 sm:px-10">
        <h1 className={lang === 'he' ? 'font-hebrew text-4xl font-semibold text-ink' : 'text-4xl font-bold tracking-tight text-ink'}>{title}</h1>
        <p className="mt-2.5 max-w-3xl text-[15px] leading-relaxed text-ink-soft">{subtitle}</p>
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
