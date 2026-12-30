// The one footer of Home, /connections, /updates and /about: the Sefaria credit and badge. Full sources and licenses are on /about.

import { useI18n } from '../app/i18n';

export function SiteFooter() {
  const { t, lang, dir } = useI18n();
  return (
    <footer dir={dir} lang={lang} className="shrink-0 border-t border-rule bg-white px-4 py-5 text-center text-xs text-ink-soft">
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
  );
}
