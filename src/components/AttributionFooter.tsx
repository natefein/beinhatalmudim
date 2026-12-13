// Required attribution (D-010, D-018): Sefaria, the pinned Talmud editions, and the Tosefta/Midrash
// editions actually used by the app (from manifest.usedCompanionEditions — blocklisted works never appear).
// Editions Sefaria reports as "unknown" show their title only (listed in D-018 for verification).

import type { DataManifest, Edition } from '../core/types';

const withLicense = (e: Edition) => (e.license && e.license !== 'unknown' ? `${e.versionTitle} (${e.license})` : e.versionTitle);

export function AttributionFooter({ manifest, onOpenAbout }: { manifest: DataManifest | undefined; onOpenAbout?: () => void }) {
  if (!manifest) return null;
  const { bavli, yerushalmi } = manifest.editions;
  const companions = Object.entries(manifest.usedCompanionEditions ?? {});
  return (
    <footer className="mt-10 border-t border-rule px-3 pt-5 text-xs leading-relaxed text-muted" aria-label="Sources and licenses">
      <p>
        Texts and links courtesy of{' '}
        <a href="https://www.sefaria.org" target="_blank" rel="noopener noreferrer" className="underline decoration-rule underline-offset-2 hover:text-ink-soft">
          Sefaria
        </a>
        .
      </p>
      <p className="mt-1.5">
        <span className="text-ink-soft">Talmud Bavli:</span> {withLicense(bavli.he)}; {withLicense(bavli.en)}. Non-commercial use only.
      </p>
      <p className="mt-1">
        <span className="text-ink-soft">Talmud Yerushalmi:</span> {withLicense(yerushalmi.he)}; {withLicense(yerushalmi.en)}.
      </p>
      {companions.length > 0 && (
        <details className="mt-2">
          <summary className="cursor-pointer select-none text-ink-soft">Tosefta &amp; Midrash editions ({companions.length})</summary>
          <ul className="mt-2 space-y-1">
            {companions.map(([collection, info]) => (
              <li key={collection}>
                <span className="text-ink-soft">{collection}:</span>{' '}
                {[...info.hebrewEditions, ...info.englishEditions].map(withLicense).join('; ')}
              </li>
            ))}
          </ul>
        </details>
      )}
      <p className="mt-3">
        Snapshot exported {manifest.snapshot.exportedAt.slice(0, 10)}.
        {onOpenAbout && (
          <>
            {' '}
            ·{' '}
            <button type="button" onClick={onOpenAbout} className="underline decoration-rule underline-offset-2 hover:text-ink-soft">
              About Bein haTalmudim
            </button>
          </>
        )}
      </p>
    </footer>
  );
}
