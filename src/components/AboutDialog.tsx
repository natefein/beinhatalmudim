// About Bein haTalmudim (D-021): a quiet, scrollable modal. Local state only (not in the URL).
// Dismiss with ×, a backdrop click, or Escape. Escape is caught before the companion pane's own
// Escape handler, so closing About never closes an open parallel underneath it.
// Hebrew interface (D-022): the whole panel is dir="rtl" lang="he" with its own natural Hebrew prose.
// Sources and licenses (D-047): the full Sefaria attribution lives here — non-affiliation notice, badge, CC-BY links
// modification notice with the Name & Logo Usage Guidelines, the edition-license note, and the itemised William Davidson
// (CC-BY-NC, non-commercial only), Guggenheimer and companion Tosefta / Midrash editions — not in a footer on every page.

import { type ReactNode, useEffect, useRef } from 'react';

import { CONTACT_EMAIL, type Messages, formatNumber, useI18n } from '../app/i18n';
import type { DataManifest, Edition } from '../core/types';

const SEFARIA_USAGE_URL = 'https://developers.sefaria.org/docs/usage-of-our-name-and-logo';

interface AboutDialogProps {
  open: boolean;
  onClose: () => void;
  manifest: DataManifest | undefined;
  onOpenUpdates?: () => void;
  onOpenConnections?: () => void;
}


/** Saul Lieberman's commentary: only links come from it, so it has no entry in the data manifest. */
const TOSEFTA_KIFSHUTAH_EDITION: Edition = { versionTitle: 'Tosefta Kifshuta. Third Augmented Edition, JTS 2001', license: 'CC-BY' };

/** Mareh HaPanim (D-085): the same, by R' Moshe Margolies on the Yerushalmi. */
const MAREH_HAPANIM_EDITION: Edition = { versionTitle: 'Mareh HaPanim, Piotrków, 1898-1900', license: 'Public Domain' };

const withLicense = (e: Edition) => (e.license && e.license !== 'unknown' ? `${e.versionTitle} (${e.license})` : e.versionTitle);

/** Official edition / license identifiers: always English, always LTR, even inside Hebrew prose. */
const Id = ({ children }: { children: ReactNode }) => (
  <bdi dir="ltr" lang="en">
    {children}
  </bdi>
);

/** Itemised editions and licenses from the data manifest (formerly the per-page footer, D-047). */
function Licenses({ t, manifest }: { t: Messages; manifest: DataManifest | undefined }) {
  if (!manifest) return null;
  const { bavli, yerushalmi } = manifest.editions;
  const companions = Object.entries(manifest.usedCompanionEditions ?? {});
  const date = manifest.snapshot.exportedAt.slice(0, 10);
  return (
    <section data-about-licenses aria-label={t.sourcesAndLicenses} className="space-y-1.5 border-t border-rule/70 pt-2.5">
      <h4 className="font-semibold text-ink-soft">{t.sourcesAndLicenses}</h4>
      <p>
        <span className="text-ink-soft">{t.licenseTalmud.bavli}:</span>{' '}
        <Id>
          {withLicense(bavli.he)}; {withLicense(bavli.en)}
        </Id>
        . <strong className="font-semibold text-ink-soft">{t.nonCommercial}</strong>
      </p>
      <p>
        <span className="text-ink-soft">{t.licenseTalmud.yerushalmi}:</span>{' '}
        <Id>
          {withLicense(yerushalmi.he)}; {withLicense(yerushalmi.en)}
        </Id>
        .
      </p>
      <p>
        <span className="text-ink-soft">{t.licenseCommentaries}:</span>{' '}
        <Id>
          {withLicense(yerushalmi.en)}; {withLicense(TOSEFTA_KIFSHUTAH_EDITION)}; {withLicense(MAREH_HAPANIM_EDITION)}
        </Id>
        . {t.commentariesNotice}
      </p>
      {companions.length > 0 && (
        <details>
          <summary className="cursor-pointer select-none text-ink-soft">{t.companionEditions(companions.length)}</summary>
          <ul className="mt-1.5 space-y-1">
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
      <p>{t.aboutLiveEditionsNote}</p>
      <p>{t.snapshotExported(date)}</p>
    </section>
  );
}

function Section({ title, children, hebrew }: { title: string; children: ReactNode; hebrew?: boolean }) {
  return (
    <section className="mt-6">
      <h3 className={hebrew ? 'text-base font-semibold text-ink-soft' : 'text-sm font-semibold uppercase tracking-[0.12em] text-ink-soft'}>{title}</h3>
      <ul
        className={`mt-2 list-disc space-y-2 ps-5 leading-relaxed text-[var(--color-translation)] marker:text-muted ${hebrew ? 'font-hebrew text-[1.05rem]' : 'font-serif text-[0.97rem]'}`}
      >
        {children}
      </ul>
    </section>
  );
}

export function AboutDialog({ open, onClose, manifest, onOpenUpdates, onOpenConnections }: AboutDialogProps) {
  const { t, lang, dir } = useI18n();
  const panelRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!open) return;
    const returnTo = document.activeElement as HTMLElement | null;
    headingRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        onClose();
        return;
      }
      if (e.key === 'Tab' && panelRef.current) {
        const f = panelRef.current.querySelectorAll<HTMLElement>('button, a[href], [tabindex]:not([tabindex="-1"])');
        if (!f.length) return;
        const first = f[0]!;
        const last = f[f.length - 1]!;
        if (e.shiftKey && (document.activeElement === first || document.activeElement === headingRef.current)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    // Capture phase on window: runs before (and stops) the companion pane's bubbling Escape listener.
    window.addEventListener('keydown', onKey, true);
    return () => {
      window.removeEventListener('keydown', onKey, true);
      returnTo?.focus?.({ preventScroll: true });
    };
  }, [open, onClose]);

  if (!open) return null;

  const counts = aboutCounts(manifest, lang === 'he' ? 'he' : 'en');

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/25 p-0 backdrop-blur-[1px] sm:items-center sm:p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      data-testid="about-backdrop"
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="about-title"
        dir={dir}
        lang={lang}
        className="flex max-h-[92dvh] w-full max-w-2xl flex-col rounded-t-2xl border border-rule bg-white shadow-[0_20px_60px_rgba(0,0,0,0.18)] sm:rounded-2xl"
      >
        <div className="flex shrink-0 items-start gap-3 border-b border-rule px-5 py-4">
          <div className="min-w-0 flex-1">
            <h2 id="about-title" ref={headingRef} tabIndex={-1} className={`font-semibold text-ink outline-none ${lang === 'he' ? 'font-hebrew text-xl' : 'text-lg'}`}>
              {t.aboutTitle}
            </h2>
            {lang === 'he' ? (
              <p className="mt-0.5 text-sm text-muted">
                <span lang="en">Bein haTalmudim</span> · {t.aboutSubtitle}
              </p>
            ) : (
              <p className="mt-0.5 text-sm text-muted">
                <span dir="rtl" lang="he" className="font-hebrew text-base text-ink-soft">
                  בין התלמודים
                </span>{' '}
                · {t.aboutSubtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeAbout}
            className="grid min-h-11 min-w-11 place-items-center rounded-md text-xl text-ink-soft transition-colors hover:bg-chrome sm:min-h-9 sm:min-w-9"
          >
            ×
          </button>
        </div>

        <div className="min-h-0 overflow-y-auto overscroll-contain px-5 pb-6">
          {lang === 'he' ? <AboutHe t={t} counts={counts} manifest={manifest} /> : <AboutEn t={t} counts={counts} manifest={manifest} />}
          {(onOpenUpdates || onOpenConnections) && (
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
              {onOpenUpdates && (
                <a
                  href="/updates"
                  onClick={(e) => {
                    if (e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                      e.preventDefault();
                      onClose();
                      onOpenUpdates();
                    }
                  }}
                  className="inline-flex items-center gap-1.5 font-medium text-ink underline decoration-rule underline-offset-4 transition-colors hover:decoration-ink-soft"
                >
                  <span>{t.aboutUpdatesLink}</span>
                  <span aria-hidden>{dir === 'rtl' ? '←' : '→'}</span>
                </a>
              )}
              {onOpenConnections && (
                <a
                  href="/connections"
                  onClick={(e) => {
                    if (e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                      e.preventDefault();
                      onClose();
                      onOpenConnections();
                    }
                  }}
                  className="inline-flex items-center gap-1.5 font-medium text-ink underline decoration-rule underline-offset-4 transition-colors hover:decoration-ink-soft"
                >
                  <span>{t.aboutConnectionsLink}</span>
                  <span aria-hidden>{dir === 'rtl' ? '←' : '→'}</span>
                </a>
              )}
            </div>
          )}
          <Contact t={t} hebrew={lang === 'he'} />
        </div>
      </div>
    </div>
  );
}

interface Counts {
  amudim: string;
  bavliLines: string;
  halakhot: string;
  yerLines: string;
}

/** Section and line counts from the manifest (static fallback while it loads). */
function aboutCounts(manifest: DataManifest | undefined, lang: 'en' | 'he'): Counts {
  const bavli = manifest?.sections.bavli ?? [];
  const yer = manifest?.sections.yerushalmi ?? [];
  const lines = (xs: { segmentCount: number }[]) => xs.reduce((n, s) => n + s.segmentCount, 0);
  const f = (n: number, fallback: number) => formatNumber(n || fallback, lang);
  return {
    amudim: f(bavli.length, 125),
    bavliLines: f(lines(bavli), 2749),
    halakhot: f(yer.length, 58),
    yerLines: f(lines(yer), 655),
  };
}

function AboutEn({ t, counts: c, manifest }: { t: Messages; counts: Counts; manifest: DataManifest | undefined }) {
  return (
    <>
      <Section title={t.aboutBuilt}>
        <li>
          A reference index of parallel passages across Talmud Bavli, Talmud Yerushalmi, the Mishnah, the Tosefta, and the Midrashim (Midrash Halakhah and Midrash Aggadah), read side by side with a <em>Mesoret HaShas</em>-style margin rail, a Hebrew-only / bilingual toggle, and offline Hebrew word-level <strong>Diff</strong>.
        </li>
        <li>
          <strong>References only:</strong> Every parallel gives its exact lines and names its source, and the Diff highlights the words that differ. We write no commentary: what a similarity or a difference means is left to you.
        </li>
        <li>
          <strong>Current coverage (all 48 tractates of Shas — <em>Seder Zeraim</em> 11/11, <em>Seder Moed</em> 12/12, <em>Seder Nashim</em> 7/7, <em>Seder Nezikin</em> 8/8, <em>Seder Kodashim</em> 9/9 &amp; <em>Niddah</em> in <em>Seder Tohorot</em>):</strong> <em>Berakhot</em> has full curated static coverage—{c.amudim} Bavli amudim ({c.bavliLines} lines) and {c.halakhot} Yerushalmi halakhot ({c.yerLines} lines)—including all seven reviewed <em>Yefeh Einayim</em> batches across 2a–64a. The remaining ten Yerushalmi-only tractates of <em>Seder Zeraim</em> (<em>Peah</em> through <em>Bikkurim</em>), all twelve tractates of <em>Seder Moed</em> (<em>Shabbat</em> through <em>Chagigah</em>, including Yerushalmi-only <em>Shekalim</em>), all seven tractates of <em>Seder Nashim</em> (<em>Yevamot</em> through <em>Kiddushin</em>), all eight tractates of <em>Seder Nezikin</em> (<em>Bava Kamma</em> through <em>Horayot</em>), all nine Bavli-only tractates of <em>Seder Kodashim</em> (<em>Zevachim</em> through <em>Tamid</em>, which opens on 25b), and <em>Niddah</em> feature live bilingual texts from Sefaria with precomputed baseline parallels across all four categories and bidirectional <em>Mesoret HaShas</em> links across all thirty-seven Bavli tractates.
        </li>
      </Section>

      <Section title={t.aboutWhy}>
        <li>
          <strong>Sefaria’s open link graph:</strong> We begin from Sefaria’s structured connections across Shared Mishnah, direct Bavli↔Yerushalmi links, Tosefta, and Midrash—filtering out later commentaries and halakhic codes, and deduplicating overlapping Tosefta editions (such as Lieberman and Vilna).
        </li>
        <li>
          <strong>Classical rabbinic cross-reference traditions:</strong> We mine traditional parallel indices—including <em>Mesoret HaShas</em> (within and across Bavli tractates), <em>Yefeh Einayim</em> (R’ Aryeh Leib Yellin, complete across <em>Berakhot</em> and <em>Shabbat</em>, with its <em>dibbur hamatchil</em>), and <em>Tosefta Kifshutah</em> (R’ Saul Lieberman, complete across all thirty-three published tractates—all eleven of <em>Seder Zeraim</em>, all twelve of <em>Seder Moed</em>, all seven of <em>Seder Nashim</em>, and the three <em>Bavot</em> of <em>Seder Nezikin</em>, where Lieberman’s published work ends—with direct provenance links), <em>Mareh HaPanim</em> (R’ Moshe Margolies, author of <em>Pnei Moshe</em>) and Heinrich Guggenheimer’s notes on the Yerushalmi (both on <em>Berakhot</em>)—to uncover parallels missing from automated link graphs.
        </li>
        <li>
          <strong>Offline alignment and verification:</strong> All parallel indexes are precomputed offline with segment-level clamping (anchoring Mishnah blocks precisely rather than whole chapters, and excluding <em>hadran</em> dividers), Hebrew verbal-overlap scoring (ignoring <em>nikud</em> and <em>ktiv malei / chaser</em> spelling), and manual review for mined scholarly references, so parallels open directly to the matching passage with word-level Hebrew diffing.
        </li>
      </Section>

      <Section title={t.aboutLeft}>
        <li>
          We are building toward eventually covering <strong>all parallels between Talmud Bavli and Talmud Yerushalmi with each other, as well as to the Tosefta and the Midrashim</strong> (Midrash Halakhah and Midrash Aggadah), tractate by tractate.
        </li>
        <li>
          Expanding the curated reference sources (<em>Yefeh Einayim</em>, <em>Tosefta Kifshutah</em>, and additional classical indices) beyond <em>Berakhot</em>, alongside arbitrary dual-pane comparison for studying any two Sefaria texts side by side.
        </li>
      </Section>

      <div className="mt-6 space-y-2 rounded-lg border border-zinc-200 bg-chrome/40 p-3.5 text-xs leading-relaxed text-muted">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <p className="min-w-0 flex-1">{t.independentProject}</p>
          <a
            href="https://www.sefaria.org"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center rounded border border-zinc-200 bg-white p-0.5 transition-opacity hover:opacity-90"
          >
            <img src="/assets/sefaria-badge.png" alt={t.sefariaBadgeAlt} width={462} height={240} className="h-5 w-auto rounded-[2px]" />
          </a>
        </div>
        <p>
          {t.linksModifiedNotice}{' '}
          <a href={SEFARIA_USAGE_URL} target="_blank" rel="noopener noreferrer" className="underline decoration-rule underline-offset-2 hover:text-ink-soft">
            {t.sefariaUsagePolicy}
          </a>
          .
        </p>
        <p>
          Texts and links courtesy of Sefaria (including the William Davidson Talmud, Guggenheimer’s Jerusalem Talmud, and companion Tosefta and Midrash editions). {t.editionLicensesNote} Full sources and licenses are listed below.
        </p>
        <Licenses t={t} manifest={manifest} />
      </div>
    </>
  );
}

function AboutHe({ t, counts: c, manifest }: { t: Messages; counts: Counts; manifest: DataManifest | undefined }) {
  return (
    <div data-about-body="he" className="font-hebrew text-[1.05rem]">
      <Section title={t.aboutBuilt} hebrew>
        <li>
          מפתח הפניות לקטעים מקבילים בתלמוד הבבלי, בתלמוד הירושלמי, במשנה, בתוספתא ובמדרשים (מדרשי הלכה ומדרשי אגדה), לקריאה זה לצד זה — עם פס שוליים בסגנון <strong>מסורת הש״ס</strong>, מעבר בין עברית בלבד לדו־לשוני, וכלי <strong>השוואה</strong> מילולית בעברית.
        </li>
        <li>
          <strong>הפניות בלבד:</strong> כל מקבילה מציינת את שורותיה המדויקות ואת מקורה, וההשוואה מדגישה את המילים השונות. איננו כותבים פירוש: משמעות הדמיון או ההבדל נתונה בידי הלומד.
        </li>
        <li>
          <strong>היקף הכיסוי כיום (כל 48 מסכתות הש״ס — סדר זרעים 11/11, סדר מועד 12/12, סדר נשים 7/7, סדר נזיקין 8/8, סדר קדשים 9/9 ומסכת נידה בסדר טהרות):</strong> למסכת ברכות יש כיסוי מובחר ומלא — {c.amudim} עמודים בבבלי ({c.bavliLines} שורות) ו־{c.halakhot} הלכות בירושלמי ({c.yerLines} שורות) — כולל כל שבע המנות המבוקרות מתוך ״יפה עיניים״ על פני ב׳ ע״א–ס״ד ע״א. עשר מסכתות הירושלמי הנותרות בסדר זרעים (מפאה עד ביכורים), כל שתים־עשרה מסכתות סדר מועד (משבת עד חגיגה, כולל שקלים בירושלמי בלבד), כל שבע מסכתות סדר נשים (מיבמות עד קידושין), כל שמונה מסכתות סדר נזיקין (מבבא קמא עד הוריות), כל תשע מסכתות סדר קדשים שבבבלי בלבד (מזבחים עד תמיד, הפותחת בדף כ״ה ע״ב), ומסכת נידה כוללות טקסט דו־לשוני חי מספריא, מקבילות בסיס מחושבות מראש בכל ארבע הקטגוריות, וקישורי <strong>מסורת הש״ס</strong> דו־כיווניים בכל שלושים־ושבע מסכתות הבבלי.
        </li>
      </Section>

      <Section title={t.aboutWhy} hebrew>
        <li>
          <strong>גרף הקישורים הפתוח של ספריא:</strong> אנו מתחילים מן הקישורים המובנים של ספריא למשנה משותפת, למקבילות ישירות בין הבבלי לירושלמי, לתוספתא ולמדרש — תוך סינון פרשנים מאוחרים וספרי הלכה וניפוי כפילויות בין מהדורות תוספתא חופפות (כגון ליברמן מול וילנה).
        </li>
        <li>
          <strong>מסורות ההפניות הקלאסיות של חז״ל והפרשנים:</strong> אנו ממפים ספרי הפניות מסורתיים — בהם <strong>מסורת הש״ס</strong> (בתוך מסכתות הבבלי וביניהן), ״יפה עיניים״ לרבי אריה לייב ילין (מושלם במסכתות ברכות ושבת, עם הדיבור המתחיל), ו״תוספתא כפשוטה״ לרבי שאול ליברמן (מושלם בכל שלושים־ושלוש המסכתות שפרסם — כל אחת־עשרה מסכתות סדר זרעים, כל שתים־עשרה מסכתות סדר מועד, כל שבע מסכתות סדר נשים ושלוש הבבות בסדר נזיקין, שבהן מסתיים חיבורו שיצא לאור — עם קישורי מקור ישירים), ״מראה הפנים״ לרבי משה מרגלית, בעל ״פני משה״, והערותיו של היינריך גוגנהיימר על הירושלמי (שניהם במסכת ברכות) — כדי לחשוף מקבילות שאינן מופיעות בקישורים אוטומטיים.
        </li>
        <li>
          <strong>יישור ואימות מראש:</strong> כל מפתחות המקבילות מחושבים מראש ברמת השורה (כולל מיקוד מדויק בקטעי משנה ולא בפרקים שלמים והוצאת שורות ״הדרן״), ניקוד חפיפה מילולית בעברית המתעלם מניקוד ומכתיב מלא וחסר, וביקורת ידנית להפניות פרשניות — כך שכל מקבילה נפתחת ישירות אל הקטע התואם עם השוואת מילים בעברית.
        </li>
      </Section>

      <Section title={t.aboutLeft} hebrew>
        <li>
          היעד ארוך הטווח שלנו הוא למפות את <strong>כל המקבילות בין התלמוד הבבלי והתלמוד הירושלמי זה לזה, וכן בינם לבין התוספתא והמדרשים</strong> (מדרשי הלכה ומדרשי אגדה), מסכת אחר מסכת.
        </li>
        <li>
          הרחבת מקורות ההפניות המובחרים (״יפה עיניים״, ״תוספתא כפשוטה״ ומפתחות קלאסיים נוספים) מעבר למסכת ברכות, לצד השוואה חופשית זה לצד זה של כל שני טקסטים מספריא.
        </li>
      </Section>

      <div className="mt-6 space-y-2 rounded-lg border border-zinc-200 bg-chrome/40 p-3.5 text-sm leading-relaxed text-muted">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <p className="min-w-0 flex-1">{t.independentProject}</p>
          <a
            href="https://www.sefaria.org"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center rounded border border-zinc-200 bg-white p-0.5 transition-opacity hover:opacity-90"
          >
            <img src="/assets/sefaria-badge.png" alt={t.sefariaBadgeAlt} width={462} height={240} className="h-5 w-auto rounded-[2px]" />
          </a>
        </div>
        <p>
          {t.linksModifiedNotice}{' '}
          <a href={SEFARIA_USAGE_URL} target="_blank" rel="noopener noreferrer" className="underline decoration-rule underline-offset-2 hover:text-ink-soft">
            {t.sefariaUsagePolicy}
          </a>
          .
        </p>
        <p>
          הטקסטים והקישורים באדיבות ספריא (ובהם התלמוד הבבלי במהדורת ויליאם דוידסון, הירושלמי בתרגום גוגנהיימר, ומהדורות התוספתא והמדרש). {t.editionLicensesNote} פירוט מלא של המקורות והרישיונות מופיע להלן.
        </p>
        <Licenses t={t} manifest={manifest} />
      </div>
    </div>
  );
}

/** Contact note (D-021). The address is an LTR island, so it never reverses inside Hebrew text. */
function Contact({ t, hebrew }: { t: Messages; hebrew: boolean }) {
  return (
    <section aria-labelledby="about-contact" className="mt-6 border-t border-rule pt-4">
      <h3 id="about-contact" className={hebrew ? 'text-base font-semibold text-ink-soft' : 'text-sm font-semibold uppercase tracking-[0.12em] text-ink-soft'}>
        {t.contactTitle}
      </h3>
      <p className={`mt-1.5 text-[var(--color-translation)] ${hebrew ? 'font-hebrew text-[1.05rem]' : 'font-serif text-[0.97rem]'}`}>
        {t.contactLead}
        {hebrew ? '' : ' '}
        <a
          href={`mailto:${CONTACT_EMAIL}`}
          dir="ltr"
          lang="en"
          className="font-sans text-[0.92em] text-ink underline decoration-rule underline-offset-4 [unicode-bidi:isolate] hover:decoration-ink-soft"
        >
          {CONTACT_EMAIL}
        </a>
        {hebrew ? '' : '.'}
      </p>
    </section>
  );
}
