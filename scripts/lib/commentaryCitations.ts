// The Bavli pages that a commentary names, for the fetch script only: it lets one run fetch the notes and then the pages
// that they cite. The build never uses this; every pair is still read by hand.
//
//   guggenheimerPages — his English notes: "Babli Šabbat 14b", "Yoma 25a, 69b", "Zevaḥim 36b/37a", "8b-9a".
//   hebrewPages       — Mareh HaPanim and Tosefta Kifshutah: "שבת י״ד ע״ב", "ביומא דף ז'", "חולין ה' ב'".
//
// A page that is read by mistake only costs one request, so both lean towards too many. Pages that do not exist are left out.

import { type TractateId, getTractateSectionIds, tractateIdForBookTitle } from '../../src/app/tractates';

export interface BavliPage {
  book: string;
  amud: string;
}

const q = "[‘’ʻʿˋ'`´]?";
const NAMES: Record<string, string> = {
  Shabbat: 'Šabbat|Shabbat|Sabbat(?=,? \\d)|Sabbath(?=,? \\d)',
  Eruvin: `${q}Er[uū]b[iī]n|Eruvin`,
  Pesachim: 'Pesa[ḥh]im|Pesachim',
  Yoma: 'Yoma',
  Sukkah: 'Sukkah?',
  Beitzah: 'Be[ẓṣz]ah?|Beitzah',
  'Rosh Hashanah': 'Ro[šs]h? Ha[šs]+h?anah?',
  Taanit: 'Ta[^b-z]{0,2}n[iī]t',
  Megillah: 'Megillah',
  'Moed Katan': 'Mo[^a-z]{0,3}[ëe]*[^a-z\\s]?d [qQ][aā][ṭt]an',
  Chagigah: '[ḤH]agigah',
  Yevamot: 'Ye[bv]amot',
  Ketubot: 'Ketubot',
  Nedarim: 'Nedarim',
  Nazir: 'Nazir',
  Sotah: 'So[ṭt]ah?',
  Gittin: 'Gi[ṭt][ṭt]?in',
  Kiddushin: 'Qidd?u[šs]h?in',
  'Bava Kamma': 'Ba[bv]a [Qq]amm?a',
  'Bava Metzia': 'Ba[bv]a [Mm]e[ẓṣzs]i(?:a\\W?ˋ|[^a-z]{0,2}a)',
  'Bava Batra': 'Ba[bv]a [Bb]ath?ra',
  Sanhedrin: 'Sanhedrin',
  Makkot: 'Makkot',
  Shevuot: '[ŠS]h?e[bv]u[^a-z]?[oö]t',
  'Avodah Zarah': 'A[vb]odah? [Zz]arah?',
  Horayot: 'Hora[iy]ot',
  Zevachim: 'Ze[bv]a[ḥh]im',
  Menachot: 'Mena[ḥh]ot',
  Chullin: '[ḤH]ull?in',
  Bekhorot: 'Bek?horot',
  Arakhin: 'Arakhin',
  Temurah: 'Temurah',
  Keritot: 'Kerit[uo]t',
  Meilah: 'Me[^a-z]{0,3}ilah',
  Niddah: 'Niddah?',
  Tamid: 'Tamid',
  Berakhot: 'Berakhot',
};
const BOOKS = Object.keys(NAMES);
const TOKEN = new RegExp(
  `(?<![\\p{L}\\d_])(?:${BOOKS.map((b, i) => `(?<b${i}>${NAMES[b]})`).join('|')})(?![\\p{L}\\d_])|(?<reset>Babli|Babylonian Talmud)|(?<![\\p{L}\\d_.:])(?<page>\\d{1,3}[ab](?:\\s?[-–/]\\s?(?:\\d{1,3}[ab]|[ab]))?)(?![\\p{L}\\d_])`,
  'gu',
);

const amudim = new Map<string, string[]>();
const idOf = (book: string): TractateId => {
  const id = tractateIdForBookTitle(book);
  if (!id) throw new Error(`${book} is not a Bavli tractate of the site`);
  return id;
};
/** The amudim of a tractate, in order. */
export function amudimOf(book: string): string[] {
  let list = amudim.get(book);
  if (!list) amudim.set(book, (list = [...getTractateSectionIds('bavli', idOf(book))]));
  return list;
}

class Pages {
  private readonly found = new Map<string, BavliPage>();
  add(book: string, amud: string) {
    if (amudimOf(book).includes(amud)) this.found.set(`${book} ${amud}`, { book, amud });
  }
  /** Every amud from one to the other, when the first comes first and they are close. */
  addRange(book: string, from: string, to: string) {
    const list = amudimOf(book);
    const [i, j] = [list.indexOf(from), list.indexOf(to)];
    if (i >= 0 && j > i && j - i <= 6) for (const a of list.slice(i, j + 1)) this.add(book, a);
    else for (const a of [from, to]) this.add(book, a);
  }
  list = () => [...this.found.values()];
}

const plain = (html: string, gap = '') => html.replace(/<[^>]+>/g, gap).replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').normalize('NFC');

/**
 * `segment` is one English segment with its footnotes. A page without a tractate is one of his own tractate.
 * `own` is null for a tractate that has no Bavli (Shekalim): there, such a page names nothing.
 */
export function guggenheimerPages(segment: string, own: string | null): BavliPage[] {
  const pages = new Pages();
  // Sefaria's own links in the notes, which give the title and the page in one form.
  for (const m of segment.matchAll(/data-ref="([A-Z][A-Za-z ]+) (\d{1,3}[ab])(?:[^"\d][^"]*)?"/g)) if (BOOKS.includes(m[1]!)) pages.add(m[1]!, m[2]!);
  for (const note of segment.split(/<sup class="footnote-marker">/).slice(1).map((n) => plain(n, ' '))) {
    let book: string | null = own;
    for (const m of note.matchAll(TOKEN)) {
      const g = m.groups!;
      if (g.reset) book = own;
      else if (g.page) {
        if (!book) continue;
        const [from, to] = g.page.split(/\s?[-–/]\s?/) as [string, string?];
        if (!to) pages.add(book, from);
        else pages.addRange(book, from, /^\d/.test(to) ? to : `${from.slice(0, -1)}${to}`);
      } else book = BOOKS.find((_, i) => g[`b${i}`])!;
    }
  }
  return pages.list();
}

const HEBREW: Record<string, string> = {
  שבת: 'Shabbat', עירובין: 'Eruvin', פסחים: 'Pesachim', יומא: 'Yoma', סוכה: 'Sukkah', סוכות: 'Sukkah', ביצה: 'Beitzah', 'ר"ה': 'Rosh Hashanah', 'ראש השנה': 'Rosh Hashanah',
  תענית: 'Taanit', מגילה: 'Megillah', 'מו"ק': 'Moed Katan', 'מועד קטן': 'Moed Katan', חגיגה: 'Chagigah', יבמות: 'Yevamot', כתובות: 'Ketubot', נדרים: 'Nedarim', נזיר: 'Nazir',
  סוטה: 'Sotah', גיטין: 'Gittin', קידושין: 'Kiddushin', קדושין: 'Kiddushin', 'ב"ק': 'Bava Kamma', 'בבא קמא': 'Bava Kamma', 'ב"מ': 'Bava Metzia', 'בבא מציעא': 'Bava Metzia',
  'ב"ב': 'Bava Batra', 'בבא בתרא': 'Bava Batra', סנהדרין: 'Sanhedrin', מכות: 'Makkot', שבועות: 'Shevuot', 'ע"ז': 'Avodah Zarah', 'עבודה זרה': 'Avodah Zarah', הוריות: 'Horayot',
  זבחים: 'Zevachim', מנחות: 'Menachot', חולין: 'Chullin', בכורות: 'Bekhorot', ערכין: 'Arakhin', תמורה: 'Temurah', כריתות: 'Keritot', מעילה: 'Meilah', נדה: 'Niddah', תמיד: 'Tamid', ברכות: 'Berakhot',
};
/** Chapters that they name in place of the tractate. */
const CHAPTERS: Record<string, string> = {
  'גיד הנשה': 'Chullin', 'כל הבשר': 'Chullin', 'אלו טריפות': 'Chullin', 'השוחט': 'Chullin', 'איזהו מקומן': 'Zevachim', 'תולין': 'Shabbat', 'המצניע': 'Shabbat', 'כירה': 'Shabbat',
  'כל כתבי': 'Shabbat', 'במה טומנין': 'Shabbat', 'כלל גדול': 'Shabbat', 'הזורק': 'Shabbat', 'הערל': 'Yevamot', 'לולב הגזול': 'Sukkah', 'ערבי פסחים': 'Pesachim', 'כל שעה': 'Pesachim',
};
const LETTERS: Record<string, number> = Object.fromEntries(
  [...'אבגדהוזחטיכלמנסעפצקרשתךםןףץ'].map((c, i) => [c, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 200, 300, 400, 20, 40, 50, 80, 90][i]!]),
);
const numeral = (s: string) => [...s].reduce((n, c) => n + (LETTERS[c] ?? 0), 0);
const DAF = String.raw`(?:דף\s+)?([א-ת]{0,3}"[א-ת]|[א-ת]["']?)\s*,?\s*((?:ס|ר|ב?ס)?ע"[אב]|(?:סוף |ריש )?[אב]')`;
const BOOK_HE = `(?<![א-ת])[בודשכלמה]{0,2}(${Object.keys(HEBREW).sort((a, b) => b.length - a.length).join('|')})(?![א-ת"])`;
const WITH_SIDE = new RegExp(`${BOOK_HE}[^א-ת]{0,3}(?:שם |פ["'][א-ת]+ |דף )*${DAF}`, 'g');
const MORE = new RegExp(String.raw`^\s*[,;]?\s*(?:ו?שם |ו)?${DAF}`);
const NAMED = { ...HEBREW, ...CHAPTERS };
const WITH_DAF = new RegExp(`(?<![א-ת])[בודשכלמה]{0,2}(${Object.keys(NAMED).sort((a, b) => b.length - a.length).join('|')})(?![א-ת"])[^:]{0,24}?ב?דף ([א-ת]{1,3}"[א-ת]|[א-ת]{1,4})'?(?: ע"([אב]))?`, 'g');
const side = (s: string) => (s.replace(/'/g, '').endsWith('ב') ? 'b' : 'a');

/** `comment` is one Hebrew comment. When it names a daf without its side, both amudim are taken. */
export function hebrewPages(comment: string): BavliPage[] {
  const pages = new Pages();
  const t = plain(comment).replace(/[״“”]/g, '"').replace(/[׳’‘]/g, "'");
  for (const m of t.matchAll(WITH_SIDE)) {
    const book = HEBREW[m[1]!]!;
    pages.add(book, `${numeral(m[2]!)}${side(m[3]!)}`);
    let rest = t.slice(m.index + m[0].length);
    for (let n = MORE.exec(rest); n; n = MORE.exec(rest)) {
      pages.add(book, `${numeral(n[1]!)}${side(n[2]!)}`);
      rest = rest.slice(n[0].length);
    }
  }
  for (const m of t.matchAll(WITH_DAF)) {
    for (const s of m[3] ? [side(m[3])] : ['a', 'b']) pages.add(NAMED[m[1]!]!, `${numeral(m[2]!)}${s}`);
  }
  return pages.list();
}
