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
          A side-by-side reader for <em>Berakhot</em> in the Bavli and the Yerushalmi: {c.amudim} Bavli amudim ({c.bavliLines} lines) and{' '}
          {c.halakhot} Yerushalmi halakhot ({c.yerLines} lines).
        </li>
        <li>
          A <em>Mesoret HaShas</em>-style margin rail with vertical span brackets, and filter pills for Shared Mishnah, Direct Talmud, Tosefta
          and Midrash parallels.
        </li>
        <li>
          Curated parallels alongside Sefaria’s links: <em>Mesoret HaShas</em> parallel sugyot elsewhere in the Bavli (strict multi-line matches
          only), shown as Direct Talmud parallels with a ב badge, and the first <em>Yefeh Einayim</em> batch (<em>Berakhot</em> 2a–5b), with
          its <em>dibbur hamatchil</em>. Each is quietly credited in the companion pane.
        </li>
        <li>
          Hebrew/Aramaic set right-to-left above the English translation, a Hebrew-only toggle that keeps your place, and quiet end-of-chapter{' '}
          <em>hadran</em> dividers.
        </li>
        <li>
          Typography chosen for reading: SBL Hebrew (23px, line-height 1.9, with a light outline for bold so <em>nikud</em> stays clear),
          Source Serif 4 for the translation and Plus Jakarta Sans for controls.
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
          Instant, offline-friendly loading: each amud or halakha is a small pre-built file, and every parallel is computed ahead of time, all
          behind a single data interface (<code className={code}>TextRepository</code>).
        </li>
        <li>
          <em>Berakhot</em> first, so every edge case (ranges, the <em>hadran</em>, Lieberman’s Tosefta numbering, thematic parallels) is
          verified against a hand-checked golden set before the reader grows to more tractates.
        </li>
        <li>The address bar is the navigation: every view has a link, and browser and phone back gestures work as expected.</li>
        <li>
          Clean, safe text: footnotes are stripped when the data is built, and everything shown passes a strict sanitizer that allows only bold,
          italics and line breaks.
        </li>
        <li>Every edition is credited with its license, starting with Sefaria, the William Davidson Talmud and Guggenheimer’s Yerushalmi.</li>
      </Section>

      <Section title={t.aboutLeft}>
        <li>
          Phase 2: continue the <em>Yefeh Einayim</em> on <em>Berakhot</em> past 2a–5b, one reviewed batch at a time.
        </li>
        <li>Optionally review and add the higher-confidence two-hop links (a Bavli and a Yerushalmi line sharing the same Tosefta or Midrash).</li>
        <li>Publish as a static website so it works on phones and can be shared.</li>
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
          קורא זה לצד זה למסכת ברכות בבבלי ובירושלמי: {c.amudim} עמודים בבבלי ({c.bavliLines} שורות) ו־{c.halakhot} הלכות בירושלמי (
          {c.yerLines} שורות).
        </li>
        <li>
          פס שוליים בסגנון <strong>מסורת הש״ס</strong>, עם סוגריים אנכיים שמסמנים את היקף כל מקבילה, וכפתורי סינון למשנה משותפת, למקבילות
          תלמודיות ישירות, לתוספתא ולמדרש.
        </li>
        <li>
          מקבילות מובחרות לצד הקישורים של ספריא: סוגיות מקבילות בשאר הבבלי לפי <strong>מסורת הש״ס</strong> (רק התאמות מדויקות של כמה
          שורות), המוצגות כמקבילות תלמודיות עם הסמל ב, והמנה הראשונה מתוך ״יפה עיניים״ (ברכות ב׳ ע״א–ה׳ ע״ב) עם הדיבור המתחיל. לכל אחת
          מצוין המקור בשקט בחלון המקבילה.
        </li>
        <li>
          הטקסט העברי והארמי מימין לשמאל מעל התרגום האנגלי, מצב ״עברית בלבד״ ששומר על מקום הקריאה, וקווי ״הדרן״ שקטים בסוף כל פרק.
        </li>
        <li>
          טיפוגרפיה שנבחרה לקריאה: <L>SBL Hebrew</L> (23 פיקסלים, ריווח שורות 1.9, והדגשה בקו מתאר עדין כדי שהניקוד יישאר ברור),{' '}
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
          טעינה מיידית שמתאימה גם לעבודה בלי רשת: כל עמוד או הלכה הם קובץ קטן שנבנה מראש, וכל המקבילות מחושבות מראש — הכול דרך ממשק
          נתונים אחד (<code className={code}>TextRepository</code>).
        </li>
        <li>
          מתחילים במסכת ברכות, כדי שכל מקרה קצה (טווחי שורות, ה״הדרן״, מספור התוספתא של ליברמן, מקבילות רעיוניות) ייבדק מול מערך בדיקה
          שנבדק בעבודת יד, לפני שהקורא יתרחב למסכתות נוספות.
        </li>
        <li>שורת הכתובת היא הניווט: לכל תצוגה יש קישור משלה, וכפתור ״אחורה״ בדפדפן ובטלפון פועל כמצופה.</li>
        <li>
          טקסט נקי ובטוח: הערות השוליים מוסרות כבר בשלב בניית הנתונים, וכל מה שמוצג עובר מסנן קפדני שמתיר רק הדגשה, הטיה ושבירת שורה.
        </li>
        <li>כל מהדורה מקבלת קרדיט עם הרישיון שלה, החל מספריא, התלמוד הבבלי במהדורת ויליאם דוידסון והירושלמי בתרגום גוגנהיימר.</li>
      </Section>

      <Section title={t.aboutLeft} hebrew>
        <li>שלב ב׳: המשך ״יפה עיניים״ על מסכת ברכות מעבר לב׳ ע״א–ה׳ ע״ב, מנה אחר מנה, כל אחת אחרי בדיקה.</li>
        <li>
          בדיקה, ואם נרצה גם הוספה, של הקישורים העקיפים ברמת הביטחון הגבוהה (שורה בבבלי ושורה בירושלמי שמצביעות על אותה תוספתא או אותו
          מדרש).
        </li>
        <li>פרסום כאתר סטטי, כדי שיעבוד גם בטלפונים ויהיה אפשר לשתף אותו.</li>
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
