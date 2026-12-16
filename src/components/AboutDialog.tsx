// About Bein haTalmudim (D-021): a quiet, scrollable modal. Local state only (not in the URL).
// Dismiss with ×, a backdrop click, or Escape. Escape is caught before the companion pane's own
// Escape handler, so closing About never closes an open parallel underneath it.
// Hebrew interface (D-022): the whole panel is dir="rtl" lang="he" with its own natural Hebrew prose.

import { type ReactNode, useEffect, useRef } from 'react';

import { CONTACT_EMAIL, type Messages, formatNumber, useI18n } from '../app/i18n';
import type { DataManifest } from '../core/types';

interface AboutDialogProps {
  open: boolean;
  onClose: () => void;
  manifest: DataManifest | undefined;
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

export function AboutDialog({ open, onClose, manifest }: AboutDialogProps) {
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
          {lang === 'he' ? <AboutHe t={t} counts={counts} /> : <AboutEn t={t} counts={counts} />}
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

const code = 'font-sans text-[0.85em]';

function AboutEn({ t, counts: c }: { t: Messages; counts: Counts }) {
  return (
    <>
      <Section title={t.aboutBuilt}>
        <li>
          A side-by-side reader across 8 tractates in the Bavli and the Yerushalmi: curated static <em>Berakhot</em> ({c.amudim} Bavli amudim ({c.bavliLines} lines) and{' '}
          {c.halakhot} Yerushalmi halakhot ({c.yerLines} lines)) plus 7 additional tractates (<em>Shabbat</em>, <em>Eruvin</em>, <em>Pesachim</em>, <em>Yoma</em>, <em>Sukkah</em>, <em>Megillah</em>, and <em>Ta’anit</em>) fetched live from the Sefaria v3 API with IndexedDB caching.
        </li>
        <li>
          A <em>Mesoret HaShas</em>-style margin rail with vertical span brackets, precomputed baseline Sefaria parallels across all 8 tractates, and filter pills for Shared Mishnah, Direct Talmud, Tosefta and Midrash parallels.
        </li>
        <li>
          Curated parallels alongside Sefaria’s links: bidirectional <em>Mesoret HaShas</em> parallel sugyot across the 8 catalog tractates (shown as Direct Talmud parallels with a ב badge), and all seven reviewed <em>Yefeh Einayim</em> batches on <em>Berakhot</em> (2a–64a), with their <em>dibbur hamatchil</em> and notes. Each is quietly credited in the companion pane.
        </li>
        <li>
          Hebrew/Aramaic set right-to-left above the English translation, a Hebrew-only toggle that keeps your place, and quiet end-of-chapter{' '}
          <em>hadran</em> dividers.
        </li>
        <li>
          Typography chosen for reading: SBL Hebrew (23px, line-height 1.9, with no bold in Hebrew text so visual emphasis stays reserved for Diff and arrival highlights), Source Serif 4 for the translation, and Plus Jakarta Sans for controls.
        </li>
        <li>
          An offline, Hebrew-aware <strong>Diff</strong> toggle that ignores <em>nikud</em> and <em>ktiv malei / chaser</em> spelling,
          highlights only real differences, and marks pairs below a 15% shared-phrase threshold as mostly thematic parallels.
        </li>
        <li>
          A bilingual interface: the <strong>ע / E</strong> switch puts every control in Hebrew or English, separately from whether the English
          translation is shown.
        </li>
      </Section>

      <Section title={t.aboutWhy}>
        <li>
          Instant parallel rendering: every parallel index across all 8 tractates is precomputed ahead of time (zero runtime link API calls), while non-Berakhot primary texts and companion snippets hydrate cleanly on demand behind a single <code className={code}>TextRepository</code> interface.
        </li>
        <li>
          <em>Berakhot</em> first as a gold standard, so every edge case (ranges, the <em>hadran</em>, Lieberman’s Tosefta numbering, thematic parallels) is verified against a hand-checked golden set as the reader grows to more tractates.
        </li>
        <li>The address bar is the navigation: every view has a shareable link, and browser and phone back gestures work as expected.</li>
        <li>
          Clean, safe text: footnotes are stripped in a shared pure sanitizer, and everything shown passes a strict sanitizer in the UI.
        </li>
        <li>Every edition is credited with its license, starting with Sefaria, the William Davidson Talmud and Guggenheimer’s Yerushalmi.</li>
      </Section>

      <Section title={t.aboutLeft}>
        <li>Arbitrary dual-pane comparison (<code className={code}>?compare=</code>) to load any Sefaria text side by side with Hebrew word-diff support.</li>
        <li>Curated commentary layers (such as <em>Yefeh Einayim</em> and <em>Tosefta Kifshutah</em>) beyond <em>Berakhot</em>, plus Tosefta entries from <em>Yefeh Einayim</em> on <em>Berakhot</em>.</li>
        <li>Mobile side-by-side layout refinements and expanding the catalog to additional tractates.</li>
      </Section>

      <p className="mt-6 text-xs text-muted">Texts and links courtesy of Sefaria. Sources and licenses are listed at the bottom of every page.</p>
    </>
  );
}

/** Latin product and font names stay English and left-to-right inside the Hebrew prose. */
const L = ({ children }: { children: ReactNode }) => (
  <bdi dir="ltr" lang="en">
    {children}
  </bdi>
);

function AboutHe({ t, counts: c }: { t: Messages; counts: Counts }) {
  return (
    <div className="font-hebrew text-[1.05rem]">
      <Section title={t.aboutBuilt} hebrew>
        <li>
          קורא זה לצד זה ב־8 מסכתות בבבלי ובירושלמי: מסכת ברכות המובחרת והשמורה מראש ({c.amudim} עמודים בבבלי ({c.bavliLines} שורות) ו־{c.halakhot} הלכות בירושלמי ({c.yerLines} שורות)), ועוד 7 מסכתות (שבת, עירובין, פסחים, יומא, סוכה, מגילה ותענית) הנטענות בשידור חי מממשק ספריא עם שמירה מקומית בדפדפן.
        </li>
        <li>
          פס שוליים בסגנון <strong>מסורת הש״ס</strong>, עם סוגריים אנכיים שמסמנים את היקף כל מקבילה, מקבילות בסיס מחושבות מראש מבית ספריא בכל 8 המסכתות, וכפתורי סינון למשנה משותפת, למקבילות תלמודיות ישירות, לתוספתא ולמדרש.
        </li>
        <li>
          מקבילות מובחרות לצד הקישורים של ספריא: סוגיות מקבילות דו־כיווניות ב־8 המסכתות לפי <strong>מסורת הש״ס</strong> (המוצגות כמקבילות תלמודיות עם הסמל ב), וכל שבע המנות המבוקרות מתוך ״יפה עיניים״ על מסכת ברכות (ב׳ ע״א–ס״ד ע״א) עם הדיבור המתחיל וההערות. לכל אחת מצוין המקור בשקט בחלון המקבילה.
        </li>
        <li>
          הטקסט העברי והארמי מימין לשמאל מעל התרגום האנגלי, מצב ״עברית בלבד״ ששומר על מקום הקריאה, וקווי ״הדרן״ שקטים בסוף כל פרק.
        </li>
        <li>
          טיפוגרפיה שנבחרה לקריאה: <L>SBL Hebrew</L> (23 פיקסלים, ריווח שורות 1.9, ללא הדגשה עבה בטקסט העברי כדי שההדגשות יישמרו להשוואה ולהגעה),{' '}
          <L>Source Serif 4</L> לתרגום ו־<L>Plus Jakarta Sans</L> לפקדים.
        </li>
        <li>
          כפתור <strong>השוואה</strong> שפועל בלי חיבור לרשת ומכיר את העברית: הוא מתעלם מניקוד ומהבדלי כתיב מלא וחסר, מדגיש רק הבדלים של
          ממש, ומסמן זוגות שחולקים פחות מ־15% מהביטויים כמקבילות רעיוניות בעיקר.
        </li>
        <li>
          ממשק דו־לשוני: מתג <strong>ע / E</strong> מעביר את כל הפקדים לעברית או לאנגלית, בנפרד מהבחירה אם להציג את התרגום האנגלי.
        </li>
      </Section>

      <Section title={t.aboutWhy} hebrew>
        <li>
          הצגת מקבילות מיידית: כל מפתחות המקבילות ב־8 המסכתות מחושבים מראש (ללא בקשות רשת לקישורים בזמן קריאה), בעוד טקסטים ראשיים וקטעי תוספתא ומדרש בשאר המסכתות נטענים לפי דרישה דרך ממשק נתונים אחד (<code className={code}>TextRepository</code>).
        </li>
        <li>
          מסכת ברכות משמשת אבן בוחן, כך שכל מקרה קצה (טווחי שורות, ה״הדרן״, מספור התוספתא של ליברמן, מקבילות רעיוניות) נבדק מול מערך בדיקה שנבדק בעבודת יד ככל שהקורא מתרחב למסכתות נוספות.
        </li>
        <li>שורת הכתובת היא הניווט: לכל תצוגה יש קישור שניתן לשתף, וכפתור ״אחורה״ בדפדפן ובטלפון פועל כמצופה.</li>
        <li>
          טקסט נקי ובטוח: הערות השוליים מוסרות במסנן אחיד, וכל מה שמוצג עובר ניקוי קפדני בממשק.
        </li>
        <li>כל מהדורה מקבלת קרדיט עם הרישיון שלה, החל מספריא, התלמוד הבבלי במהדורת ויליאם דוידסון והירושלמי בתרגום גוגנהיימר.</li>
      </Section>

      <Section title={t.aboutLeft} hebrew>
        <li>השוואה חופשית בין כל שני טקסטים מספריא זה לצד זה עם השוואת מילים בעברית.</li>
        <li>הרחבת שכבות הפרשנות המובחרות (כגון ״יפה עיניים״ ו״תוספתא כפשוטה״) מעבר למסכת ברכות, והוספת הפניות התוספתא מתוך ״יפה עיניים״ בברכות.</li>
        <li>שיפור תצוגת הצד־אל־צד במכשירים ניידים והרחבת הקטלוג למסכתות נוספות.</li>
      </Section>

      <p className="mt-6 text-sm text-muted">הטקסטים והקישורים באדיבות ספריא. המקורות והרישיונות מפורטים בתחתית כל עמוד.</p>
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
