// Pure Hebrew prose citation parser for Tosefta Kifshutah (Pilot Pass 1).
// Recovers explicit Yerushalmi citations to the current tractate that Sefaria's /api/links/ missed,
// and detects parallel-marker phrases in TK DH commentary prose.

import { TRACTATE_META, type TractateId } from '../../src/app/tractates';
import { plainText, stripNikud } from '../../src/lib/sanitizeSefariaText';

const HE_VAL: Record<string, number> = {
  א: 1, ב: 2, ג: 3, ד: 4, ה: 5, ו: 6, ז: 7, ח: 8, ט: 9,
  י: 10, כ: 20, ך: 20, ל: 30, מ: 40, ם: 40, נ: 50, ן: 50,
  ס: 60, ע: 70, פ: 80, ף: 80, צ: 90, ץ: 90, ק: 100, ר: 200, ש: 300, ת: 400,
};

/** Parse a small Hebrew numeral (1..30) such as א, ב, י"א, ט"ו. Returns null if invalid. */
export function parseHebrewNumber(raw: string): number | null {
  const letters = raw.replace(/[^א-ת]/g, '');
  if (!letters || letters.length > 3) return null;
  let total = 0;
  for (const ch of letters) {
    const v = HE_VAL[ch];
    if (!v) return null;
    total += v;
  }
  return total >= 1 && total <= 30 ? total : null;
}

/** Other tractate names that indicate a Yerushalmi citation is NOT to the current tractate. */
const OTHER_TRACTATE_NAMES = [
  'ברכות', 'פאה', 'דמאי', 'כלאים', 'כלאיים', 'שביעית', 'תרומות', 'מעשרות', 'מעשר שני', 'מע"ש', 'מע״ש', 'חלה', 'ערלה', 'בכורים', 'ביכורים',
  'שבת', 'עירובין', 'ערובין', 'פסחים', 'שקלים', 'יומא', 'סוכה', 'ביצה', 'ראש השנה', 'ר"ה', 'ר״ה', 'תענית', 'מגילה',
  'מועד קטן', 'מו"ק', 'מו״ק', 'חגיגה', 'יבמות', 'כתובות', 'נדרים', 'נזיר', 'נזירות', 'סוטה', 'גיטין', 'גטין', 'קידושין', 'קדושין',
  'בבא קמא', 'ב"ק', 'ב״ק', 'בבא מציעא', 'ב"מ', 'ב״מ', 'בבא בתרא', 'ב"ב', 'ב״ב', 'סנהדרין', 'מכות', 'שבועות', 'עבודה זרה', 'ע"ז', 'ע״ז', 'הוריות', 'נדה', 'נידה',
];

export interface ProseYerushalmiHit {
  chapter: number;
  halakha: number;
  sectionId: string;
  matchedText: string;
}

/**
 * Extracts explicit Yerushalmi citations to `tractate` from a TK DH Hebrew string.
 * Handles:
 *   - בירושלמי / ירושלמי / בירו׳ / ירו׳ + פ"א ה"ב, פ"א הל' ב', פרק א הלכה ב
 *   - רפ"ב (beginning of ch 2 -> 2:1), ספ"ג (end of ch 3 -> 3:<lastHal>)
 *   - בירושלמי ה"ד / הל' ד' (same chapter as current TK chapter)
 * Skips citations explicitly naming a different tractate between the Yerushalmi marker and the ref.
 */
export function extractProseYerushalmiRefs(
  rawHe: string,
  tractate: TractateId,
  tkChapter: number,
): ProseYerushalmiHit[] {
  const meta = TRACTATE_META[tractate];
  const chCounts = meta.yerushalmiHalakhotPerChapter;
  const maxCh = chCounts.length;
  const selfHe = meta.heBook;
  const selfAliases =
    tractate === 'yoma'
      ? [selfHe, 'כיפורים', 'כפורים']
      : tractate === 'taanit'
        ? [selfHe, 'תעניות']
        : tractate === 'beitzah'
          ? [selfHe, 'יום טוב', 'יו"ט', 'יו״ט']
          : tractate === 'rosh-hashanah'
            ? [selfHe, 'ר"ה', 'ר״ה']
            : tractate === 'moed-katan'
              ? [selfHe, 'מו"ק', 'מו״ק']
              : tractate === 'kilayim'
                ? [selfHe, 'כלאיים']
                : tractate === 'maaser-sheni'
                  ? [selfHe, 'מע"ש', 'מע״ש']
                  : tractate === 'bikkurim'
                    ? [selfHe, 'בכורים']
                    : tractate === 'nazir'
                      ? [selfHe, 'נזירות']
                      : tractate === 'gittin'
                        ? [selfHe, 'גטין']
                        : tractate === 'kiddushin'
                          ? [selfHe, 'קדושין']
                          : tractate === 'bava-kamma'
                            ? [selfHe, 'ב"ק', 'ב״ק']
                            : tractate === 'bava-metzia'
                              ? [selfHe, 'ב"מ', 'ב״מ']
                              : tractate === 'bava-batra'
                                ? [selfHe, 'ב"ב', 'ב״ב']
                                : [selfHe];
  const selfSet = new Set(selfAliases);
  const otherNames = OTHER_TRACTATE_NAMES.filter((n) => !selfSet.has(n));

  const text = stripNikud(plainText(rawHe));
  const out: ProseYerushalmiHit[] = [];
  const seen = new Set<string>();

  const YER_RE = /(?:^|[\s([,;:.–—-])(?:ו?ב?ה?מ?ירושלמי|ו?ב?ירוש?['׳״])(?=\s|$|[.,:;)\]])/g;

  const push = (ch: number, hal: number, matchedText: string) => {
    if (ch < 1 || ch > maxCh) return;
    const maxHal = chCounts[ch - 1] ?? 0;
    if (hal < 1 || hal > maxHal) return;
    const sectionId = `${ch}:${hal}`;
    if (seen.has(sectionId)) return;
    seen.add(sectionId);
    out.push({ chapter: ch, halakha: hal, sectionId, matchedText: matchedText.trim() });
  };

  for (const m of text.matchAll(YER_RE)) {
    const start = m.index! + m[0].length;
    // Look ahead up to 60 chars, stopping at sentence-ending punctuation or another Yerushalmi/Bavli marker
    const rawWin = text.slice(start, start + 65);
    const stopIdx = rawWin.search(/[.;)\]]|(?:\s(?:ו?ב?בבלי|ו?ב?תוספתא|ו?ב?ירושלמי|ו?ב?ירו['׳״]))/);
    const win = stopIdx >= 0 ? rawWin.slice(0, stopIdx) : rawWin;

    // Skip if another tractate is named in the prefix before the chapter/halakha marker
    const prefixCheck = win.slice(0, 26);
    if (otherNames.some((n) => new RegExp(`(?:^|\\s)(?:ב?מ?${n.replace(/"/g, '["״]')})(?=\\s|$|[.,:;])`).test(prefixCheck))) {
      continue;
    }

    // Strip optional self-tractate name or "כאן" / "שלנו"
    const selfPattern = selfAliases.map((a) => `ב?${a.replace(/"/g, '["״]')}`).join('|');
    const cleaned = win
      .replace(new RegExp(`^\\s*(?:מסכת\\s+)?(?:${selfPattern}|כאן|שלנו|דידן|הכא)\\s*`), ' ')
      .trim();

    // 1. רפ"X (Reish Perek X -> X:1) or ספ"X (Sof Perek X -> X:lastHal)
    const rsMatch = cleaned.match(/^(ר|ס)פ["״'׳]?([א-י]{1,2}|י["״]?[א-ט])(?:["״'׳])?(?:\s|$|,)/);
    if (rsMatch) {
      const ch = parseHebrewNumber(rsMatch[2]!);
      if (ch && ch >= 1 && ch <= maxCh) {
        const hal = rsMatch[1] === 'ר' ? 1 : chCounts[ch - 1]!;
        push(ch, hal, `${m[0].trim()} ${rsMatch[0].trim()}`);
        continue;
      }
    }

    // 2. Explicit chapter + halakha: פ"א ה"ב | פ"א הל' ב' | פרק א הלכה ב | פ"א סוף ה"ב | פ"ב ה"יב
    const chHalMatch = cleaned.match(
      /^(?:פ(?:רק)?["״'׳\s]+)([א-י]{1,2}|י["״]?[א-ט])["״'׳]?\s+(?:(?:סוף|ריש|ר['׳]|ס['׳])\s+)?(?:הל(?:כה|['׳״])?["״'׳\s]*|ה["״'׳]+)([א-ת]{1,2}|י["״]?[א-ט])["״'׳]?/,
    );
    if (chHalMatch) {
      const ch = parseHebrewNumber(chHalMatch[1]!);
      const hal = parseHebrewNumber(chHalMatch[2]!);
      if (ch && hal) {
        push(ch, hal, `${m[0].trim()} ${chHalMatch[0].trim()}`);
        continue;
      }
    }

    // 3. Explicit halakha only (no chapter) -> current TK chapter: בירושלמי ה"ד / הל' ד' / הלכה ד
    const halOnlyMatch = cleaned.match(/^(?:(?:סוף|ריש)\s+)?(?:הל(?:כה|['׳״])?["״'׳\s]*|ה["״'׳]+)([א-ת]{1,2}|י["״]?[א-ט])["״'׳]?(?:\s|$|,)/);
    if (halOnlyMatch) {
      const hal = parseHebrewNumber(halOnlyMatch[1]!);
      if (hal) {
        push(tkChapter, hal, `${m[0].trim()} ${halOnlyMatch[0].trim()}`);
        continue;
      }
    }
  }

  return out;
}

/** Parallel-marker phrases in Lieberman's TK prose indicating an explicit parallel (not just lexical contrast). */
const PARALLEL_MARKERS: readonly { label: string; re: RegExp }[] = [
  { label: 'וכן בבבלי', re: /ו?כן\s+בבבלי/ },
  { label: 'וכן בירושלמי', re: /ו?כן\s+בירושלמי|ו?כן\s+בירו['׳]/ },
  { label: 'והיא היא', re: /ו?היא\s+היא/ },
  { label: 'הברייתא בבבלי', re: /הברייתא\s+(?:הזו\s+)?בבבלי|ברייתא\s+(?:זו\s+)?בבבלי/ },
  { label: 'הברייתא בירושלמי', re: /הברייתא\s+(?:הזו\s+)?בירושלמי|ברייתא\s+(?:זו\s+)?בירושלמי/ },
  { label: 'שנויה בבבלי', re: /שנויה\s+בבבלי|נשנית\s+בבבלי/ },
  { label: 'שנויה בירושלמי', re: /שנויה\s+בירושלמי|נשנית\s+בירושלמי/ },
  { label: 'ובבבלי', re: /(?:^|\s)ובבבלי(?:\s|$|[.,:])/ },
  { label: 'ובירושלמי', re: /(?:^|\s)ובירושלמי(?:\s|$|[.,:])|(?:^|\s)ובירו['׳]/ },
  { label: 'בבבלי כאן', re: /בבבלי\s+כאן/ },
  { label: 'בירושלמי כאן', re: /בירושלמי\s+כאן/ },
];

export function detectParallelMarkers(rawHe: string): string[] {
  const text = stripNikud(plainText(rawHe));
  return PARALLEL_MARKERS.filter((m) => m.re.test(text)).map((m) => m.label);
}
