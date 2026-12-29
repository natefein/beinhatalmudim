// Loads a text again after a request to Sefaria failed (D-103). Shared by the companion pane and the reader.

import { useI18n } from '../app/i18n';

export function TryAgainButton({ onClick }: { onClick: () => void }) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex min-h-10 items-center rounded-md bg-ink px-4 text-sm font-medium text-white transition-opacity hover:opacity-85"
    >
      {t.tryAgain}
    </button>
  );
}
