// Required attribution (D-010, D-018, D-028): Sefaria, the pinned Talmud editions, and the Tosefta/Midrash
// editions actually used by the app (from manifest.usedCompanionEditions — blocklisted works never appear).
// For live-fetched sections (section.isLive), credits Sefaria and the active section's live editions dynamically.
// Editions Sefaria reports as "unknown" show their title only (listed in D-018 for verification).
// Hebrew interface (D-022): the credits are translated, but edition titles and license identifiers
// stay exactly as Sefaria records them, isolated as left-to-right English inside the Hebrew paragraph.

import type { ReactNode } from 'react';

import { type Messages, useI18n } from '../app/i18n';
import type { DataManifest, Edition, Section } from '../core/types';

const SEFARIA_USAGE_URL = 'https://developers.sefaria.org/docs/usage-of-our-name-and-logo';

const withLicense = (e: Edition) => (e.license && e.license !== 'unknown' ? `${e.versionTitle} (${e.license})` : e.versionTitle);

/** Official edition / license identifiers: always English, always LTR. */
const Id = ({ children }: { children: ReactNode }) => (
  <bdi dir="ltr" lang="en">
    {children}
  </bdi>
);

function SefariaHeader({ t }: { t: Messages }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
      <p>
        {t.courtesyOf}{' '}
        <a href="https://www.sefaria.org" target="_blank" rel="noopener noreferrer" className="underline decoration-rule underline-offset-2 hover:text-ink-soft">
          {t.sefaria}
        </a>
        . {t.independentProject}
      </p>
      <a
        href="https://www.sefaria.org"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex shrink-0 items-center rounded border border-zinc-200 bg-white p-0.5 transition-opacity hover:opacity-90"
      >
        <img src="/assets/sefaria-badge.png" alt={t.sefariaBadgeAlt} width={462} height={240} className="h-5 w-auto rounded-[2px]" />
      </a>
    </div>
  );
}

function SefariaDisclosures({ t }: { t: Messages }) {
  return (
    <div className="mt-2.5 space-y-1">
      <p>
        {t.linksModifiedNotice}{' '}
        <a href={SEFARIA_USAGE_URL} target="_blank" rel="noopener noreferrer" className="underline decoration-rule underline-offset-2 hover:text-ink-soft">
          {t.sefariaUsagePolicy}
        </a>
        .
      </p>
      <p>{t.editionLicensesNote}</p>
    </div>
  );
}

export function AttributionFooter({
  manifest,
  section,
  onOpenAbout,
  onOpenUpdates,
  onOpenConnections,
}: {
  manifest: DataManifest | undefined;
  section?: Section | null;
  onOpenAbout?: () => void;
  onOpenUpdates?: () => void;
  onOpenConnections?: () => void;
}) {
  const { t, lang, dir } = useI18n();

  if (section?.isLive) {
    const activeEditions = [section.editions.he, ...(section.editions.en ? [section.editions.en] : [])];
    const hasNc = activeEditions.some((e) => e.license.includes('NC'));
    const talmudHeading =
      section.talmud === 'bavli'
        ? lang === 'he'
          ? 'תלמוד בבלי'
          : 'Talmud Bavli'
        : lang === 'he'
          ? 'תלמוד ירושלמי'
          : 'Talmud Yerushalmi';
    return (
      <footer dir={dir} lang={lang} className="mt-10 border-t border-rule px-3 pt-5 text-xs leading-relaxed text-muted" aria-label={t.sourcesAndLicenses}>
        <SefariaHeader t={t} />
        <p className="mt-1.5">
          <span className="text-ink-soft">{talmudHeading}:</span> <Id>{activeEditions.map(withLicense).join('; ')}</Id>.
          {hasNc ? ` ${t.nonCommercial}` : ''}
        </p>
        <SefariaDisclosures t={t} />
        <p className="mt-3">
          {t.liveFetchedFromSefaria}
          {onOpenAbout && (
            <>
              {' '}
              ·{' '}
              <button type="button" onClick={onOpenAbout} className="underline decoration-rule underline-offset-2 hover:text-ink-soft">
                {t.aboutLink}
              </button>
            </>
          )}
          {onOpenUpdates && (
            <>
              {' '}
              ·{' '}
              <a
                href="/updates"
                onClick={(e) => {
                  if (e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                    e.preventDefault();
                    onOpenUpdates();
                  }
                }}
                className="underline decoration-rule underline-offset-2 hover:text-ink-soft"
              >
                {t.updatesLink}
              </a>
            </>
          )}
          {onOpenConnections && (
            <>
              {' '}
              ·{' '}
              <a
                href="/connections"
                onClick={(e) => {
                  if (e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                    e.preventDefault();
                    onOpenConnections();
                  }
                }}
                className="underline decoration-rule underline-offset-2 hover:text-ink-soft"
              >
                {t.connectionsLink}
              </a>
            </>
          )}
        </p>
      </footer>
    );
  }

  if (!manifest) return null;
  const { bavli, yerushalmi } = manifest.editions;
  const companions = Object.entries(manifest.usedCompanionEditions ?? {});
  const date = manifest.snapshot.exportedAt.slice(0, 10);
  return (
    <footer dir={dir} lang={lang} className="mt-10 border-t border-rule px-3 pt-5 text-xs leading-relaxed text-muted" aria-label={t.sourcesAndLicenses}>
      <SefariaHeader t={t} />
      <p className="mt-1.5">
        <span className="text-ink-soft">{lang === 'he' ? 'תלמוד בבלי' : 'Talmud Bavli'}:</span>{' '}
        <Id>
          {withLicense(bavli.he)}; {withLicense(bavli.en)}
        </Id>
        . {t.nonCommercial}
      </p>
      <p className="mt-1">
        <span className="text-ink-soft">{lang === 'he' ? 'תלמוד ירושלמי' : 'Talmud Yerushalmi'}:</span>{' '}
        <Id>
          {withLicense(yerushalmi.he)}; {withLicense(yerushalmi.en)}
        </Id>
        .
      </p>
      {companions.length > 0 && (
        <details className="mt-2">
          <summary className="cursor-pointer select-none text-ink-soft">{t.companionEditions(companions.length)}</summary>
          <ul className="mt-2 space-y-1">
            {companions.map(([collection, info]) => (
              <li key={collection}>
                <span className="text-ink-soft">
                  <Id>{collection}</Id>:
                </span>{' '}
                <Id>{[...info.hebrewEditions, ...info.englishEditions].map(withLicense).join('; ')}</Id>
              </li>
            ))}
          </ul>
        </details>
      )}
      <SefariaDisclosures t={t} />
      <p className="mt-3">
        {lang === 'he' ? (
          <>
            הנתונים נלקחו מספריא בתאריך <Id>{date}</Id>.
          </>
        ) : (
          t.snapshotExported(date)
        )}
        {onOpenAbout && (
          <>
            {' '}
            ·{' '}
            <button type="button" onClick={onOpenAbout} className="underline decoration-rule underline-offset-2 hover:text-ink-soft">
              {t.aboutLink}
            </button>
          </>
        )}
        {onOpenUpdates && (
          <>
            {' '}
            ·{' '}
            <a
              href="/updates"
              onClick={(e) => {
                if (e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                  e.preventDefault();
                  onOpenUpdates();
                }
              }}
              className="underline decoration-rule underline-offset-2 hover:text-ink-soft"
            >
              {t.updatesLink}
            </a>
          </>
        )}
        {onOpenConnections && (
          <>
            {' '}
            ·{' '}
            <a
              href="/connections"
              onClick={(e) => {
                if (e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                  e.preventDefault();
                  onOpenConnections();
                }
              }}
              className="underline decoration-rule underline-offset-2 hover:text-ink-soft"
            >
              {t.connectionsLink}
            </a>
          </>
        )}
      </p>
    </footer>
  );
}
