// Hebrew numerals (gematria) in Sefaria's style: א׳, י״א, ט״ו, ט״ז, ק״ב.
// Pure and shared by the build pipeline (Hebrew citations) and the UI (Hebrew interface labels).

const ONES = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט'];
const TENS = ['', 'י', 'כ', 'ל', 'מ', 'נ', 'ס', 'ע', 'פ', 'צ'];
const HUNDREDS = ['', 'ק', 'ר', 'ש', 'ת'];

/** Letters only, e.g. 15 → "טו". Supports 1–999 (400+ is written with repeated ת). */
export function hebrewLetters(n: number): string {
  if (!Number.isInteger(n) || n < 1 || n > 999) return String(n);
  let out = '';
  let h = Math.floor(n / 100);
  while (h > 4) {
    out += 'ת';
    h -= 4;
  }
  out += HUNDREDS[h];
  const rest = n % 100;
  if (rest === 15) return `${out}טו`;
  if (rest === 16) return `${out}טז`;
  return out + TENS[Math.floor(rest / 10)] + ONES[rest % 10];
}

/** With geresh / gershayim: 1 → "א׳", 11 → "י״א", 15 → "ט״ו". */
export function hebrewNumeral(n: number): string {
  const s = hebrewLetters(n);
  if (!/^[א-ת]+$/.test(s)) return s;
  return s.length === 1 ? `${s}׳` : `${s.slice(0, -1)}״${s.slice(-1)}`;
}
