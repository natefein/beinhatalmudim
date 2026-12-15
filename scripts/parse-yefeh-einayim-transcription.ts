// Turns a plain-text Yefeh Einayim transcription into per-batch seed files for the audit and resolver.
// Read-only with respect to the app: writes only raw/berakhot-<range>.yefeh-einayim.json. No network.
//
//   npx tsx scripts/parse-yefeh-einayim-transcription.ts <transcription.txt> --batches 6a-10b,11a-20b,... [--dry-run]
//
// Input format (as transcribed from the page scans):
//   "Page N (… — 6a–10b)"           scan page header (pages listed in --low-quality-pages are flagged)
//   "Daf 11a (דף יא ע"א)"            amud header ("Continuing Daf 10b", "Daf 36b / 37a (printed as …)" also handled)
//   "⚬ <dibbur hamatchil>: <citations>[: <next dibbur>. <citations>]…"
//
// Each dibbur hamatchil becomes one seed entry per reference it gives, in the schema of
// raw/berakhot-2a-5b.yefeh-einayim.json (targetCategory direct-talmud | midrash | tosefta | yalkut-shimoni).
// Set aside, never entries: other Yerushalmi tractates (phase2CrossTractate), Rashi/Tosafot anchors
// (outOfScopeCommentaryAnchors), Bavli cross-references and the author's own cross-references (counted only).
// Anything that looks like a reference but can't be read is listed in parseIssues for review, never guessed.

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

// ---------------------------------------------------------------- Hebrew numerals
const VAL: Record<string, number> = {
  א: 1, ב: 2, ג: 3, ד: 4, ה: 5, ו: 6, ז: 7, ח: 8, ט: 9, י: 10, כ: 20, ך: 20, ל: 30, מ: 40, ם: 40, נ: 50, ן: 50,
  ס: 60, ע: 70, פ: 80, ף: 80, צ: 90, ץ: 90, ק: 100, ר: 200, ש: 300, ת: 400,
};
/** Gematria of a numeral token (quotes ignored). Null unless it is letters only and descending, like a real numeral. */
export function gematria(tok: string): number | null {
  const s = tok.replace(/["״'׳]/g, '');
  if (!s || !/^[א-ת]+$/.test(s) || s.length > 5) return null;
  let total = 0;
  let prev = Infinity;
  for (const ch of s) {
    const v = VAL[ch];
    if (!v) return null;
    // Allow ט"ו / ט"ז (9 before 6/7) and repeated ת (800+); otherwise digits must not increase.
    if (v > prev && !(prev === 9 && (v === 6 || v === 7)) ) return null;
    total += v;
    prev = v === 400 && prev === 400 ? 400 : v;
  }
  return total;
}

// ---------------------------------------------------------------- vocabularies
/** Yerushalmi tractate names as Yefeh Einayim writes them → Sefaria title suffix. */
const TRACTATES: Record<string, string> = {
  ברכות: 'Berakhot', פאה: 'Peah', דמאי: 'Demai', כלאים: 'Kilayim', כלאיים: 'Kilayim', שביעית: 'Sheviit',
  תרומות: 'Terumot', מעשרות: 'Maasrot', 'מע"ש': 'Maaser Sheni', חלה: 'Challah', ערלה: 'Orlah', בכורים: 'Bikkurim',
  ביכורים: 'Bikkurim', שבת: 'Shabbat', עירובין: 'Eruvin', ערובין: 'Eruvin', פסחים: 'Pesachim', שקלים: 'Shekalim',
  יומא: 'Yoma', סוכה: 'Sukkah', ביצה: 'Beitzah', 'ר"ה': 'Rosh Hashanah', תענית: 'Taanit', תעניות: 'Taanit',
  מגילה: 'Megillah', 'מ"ק': 'Moed Katan', חגיגה: 'Chagigah', יבמות: 'Yevamot', כתובות: 'Ketubot', נדרים: 'Nedarim',
  נזיר: 'Nazir', סוטה: 'Sotah', גיטין: 'Gittin', קידושין: 'Kiddushin', קדושין: 'Kiddushin', 'ב"ק': 'Bava Kamma',
  'ב"מ': 'Bava Metzia', 'ב"ב': 'Bava Batra', סנהדרין: 'Sanhedrin', מכות: 'Makkot', שבועות: 'Shevuot',
  'ע"ז': 'Avodah Zarah', הוריות: 'Horayot', נדה: 'Niddah',
};
/** Berakhot chapter names ("פרק הרואה"). */
const CHAPTER_NAMES: Record<string, number> = {
  מאימתי: 1, 'היה קורא': 2, 'מי שמתו': 3, 'תפלת השחר': 4, 'אין עומדין': 5, 'כיצד מברכין': 6, 'שלשה שאכלו': 7,
  'אלו דברים': 8, הרואה: 9,
};
/** Bavli Berakhot chapter for an amud (for "פרקין" = "our chapter"). Boundary amudim belong to the earlier chapter. */
const BAVLI_CHAPTER_ENDS: [string, number][] = [
  ['13a', 1], ['17b', 2], ['26a', 3], ['30b', 4], ['34b', 5], ['45a', 6], ['51b', 7], ['53b', 8], ['64a', 9],
];
export const amudOrdinal = (a: string) => {
  const m = a.match(/^(\d+)([ab])$/);
  return m ? Number(m[1]) * 2 + (m[2] === 'b' ? 1 : 0) : NaN;
};
const bavliChapter = (amud: string) => BAVLI_CHAPTER_ENDS.find(([end]) => amudOrdinal(amud) <= amudOrdinal(end))?.[1] ?? null;

/** Weekly parashot: Hebrew (as YE abbreviates) → Sefaria Tanchuma section name, and the Torah book. */
const PARASHOT: [string[], string, number][] = [
  [['בראשית'], 'Bereshit', 1], [['נח'], 'Noach', 1], [['לך'], 'Lech Lecha', 1], [['וירא'], 'Vayera', 1],
  [['חיי', 'ח"ש'], 'Chayei Sara', 1], [['תולדות'], 'Toldot', 1], [['ויצא'], 'Vayetzei', 1], [['וישלח'], 'Vayishlach', 1],
  [['וישב'], 'Vayeshev', 1], [['מקץ'], 'Miketz', 1], [['ויגש'], 'Vayigash', 1], [['ויחי'], 'Vayechi', 1],
  [['שמות'], 'Shemot', 2], [['וארא'], 'Vaera', 2], [['בא'], 'Bo', 2], [['בשלח'], 'Beshalach', 2], [['יתרו'], 'Yitro', 2],
  [['משפטים'], 'Mishpatim', 2], [['תרומה'], 'Terumah', 2], [['תצוה'], 'Tetzaveh', 2], [['תשא', 'כי תשא'], 'Ki Tisa', 2],
  [['ויקהל'], 'Vayakhel', 2], [['פקודי'], 'Pekudei', 2], [['ויקרא'], 'Vayikra', 3], [['צו'], 'Tzav', 3],
  [['שמיני'], 'Shmini', 3], [['תזריע'], 'Tazria', 3], [['מצורע'], 'Metzora', 3], [['אחרי', 'אחרי מות'], 'Achrei Mot', 3],
  [['קדושים'], 'Kedoshim', 3], [['אמור'], 'Emor', 3], [['בהר'], 'Behar', 3], [['בחקתי', 'בחוקותי', 'בחקותי'], 'Bechukotai', 3],
  [['במדבר'], 'Bamidbar', 4], [['נשא'], 'Nasso', 4], [['בהעלותך', 'בהעלתך'], "Beha'alotcha", 4], [['שלח'], "Sh'lach", 4],
  [['קרח'], 'Korach', 4], [['חקת', 'חוקת'], 'Chukat', 4], [['בלק'], 'Balak', 4], [['פינחס', 'פנחס'], 'Pinchas', 4],
  [['מטות'], 'Matot', 4], [['מסעי'], 'Masei', 4], [['דברים'], 'Devarim', 5], [['ואתחנן'], 'Vaetchanan', 5],
  [['עקב'], 'Eikev', 5], [['ראה'], "Re'eh", 5], [['שופטים'], 'Shoftim', 5], [['תצא', 'כי תצא'], 'Ki Teitzei', 5],
  [['תבא', 'כי תבא', 'תבוא'], 'Ki Tavo', 5], [['נצבים'], 'Nitzavim', 5], [['וילך'], 'Vayeilech', 5],
  [['האזינו'], "Ha'Azinu", 5], [['ברכה', 'וזה"ב', 'וזאת הברכה'], "V'Zot HaBerachah", 5],
];
const parashaOf = (tok: string) => PARASHOT.find(([names]) => names.includes(tok)) ?? null;

/** Nach books as YE names them (Yalkut Shimoni on Nach). */
const NACH = new Set([
  'יהושע', 'שופטים', 'ש"א', 'ש"ב', 'שמואל', 'מ"א', 'מ"ב', 'מלכים', 'ישעיה', 'ישעיהו', 'ירמיה', 'ירמיהו', 'יחזקאל',
  'הושע', 'יואל', 'עמוס', 'עובדיה', 'יונה', 'מיכה', 'נחום', 'חבקוק', 'צפניה', 'חגי', 'זכריה', 'מלאכי', 'תהלים',
  'תהילים', 'משלי', 'איוב', 'שה"ש', 'רות', 'איכה', 'קהלת', 'אסתר', 'דניאל', 'עזרא', 'נחמיה', 'דה"א', 'דה"ב',
  'תרי"ע', 'רמז',
]);
const TORAH_BOOKS = new Set(['בראשית', 'שמות', 'ויקרא', 'במדבר', 'דברים']);

/** Midrash works numbered by chapter/parasha ("פט"ו", "פרשה ה'"): marker → Sefaria title. */
const CHAPTERED: Record<string, string> = {
  'ב"ר': 'Bereshit Rabbah', 'בר"ר': 'Bereshit Rabbah', 'שמ"ר': 'Shemot Rabbah', 'ויק"ר': 'Vayikra Rabbah',
  'וי"ר': 'Vayikra Rabbah', 'במד"ר': 'Bamidbar Rabbah', 'במ"ר': 'Bamidbar Rabbah', 'דב"ר': 'Devarim Rabbah',
  'קה"ר': 'Kohelet Rabbah', 'איכ"ר': 'Eikhah Rabbah', 'רו"ר': 'Ruth Rabbah', 'שהש"ר': 'Shir HaShirim Rabbah',
  'אסת"ר': 'Esther Rabbah', 'פדר"א': 'Pirkei DeRabbi Eliezer', 'אדר"נ': 'Avot DeRabbi Natan',
};
/** Two-word markers. */
const CHAPTERED2: Record<string, string> = {
  'בראשית רבה': 'Bereshit Rabbah', 'שמות רבה': 'Shemot Rabbah', 'ויקרא רבה': 'Vayikra Rabbah',
  'במדבר רבה': 'Bamidbar Rabbah', 'דברים רבה': 'Devarim Rabbah', 'קהלת רבה': 'Kohelet Rabbah', 'איכה רבתי': 'Eikhah Rabbah',
  'איכה רבה': 'Eikhah Rabbah', 'רות רבה': 'Ruth Rabbah', 'אסתר רבה': 'Esther Rabbah', 'שה"ש רבה': 'Shir HaShirim Rabbah',
  'מדרש שמואל': 'Midrash Shmuel', 'מדרש משלי': 'Midrash Mishlei', 'מדרש תהלים': 'Midrash Tehillim',
};

// ---------------------------------------------------------------- types
export type TargetCategory = 'direct-talmud' | 'midrash' | 'tosefta' | 'yalkut-shimoni';
interface Ref {
  kind: TargetCategory | 'yerushalmi-other';
  sefariaRef: string;
  work: string;
  section: string | null;
  /** The words of the citation that produced this ref. */
  raw: string;
  flags: string[];
}
interface Issue {
  amud: string;
  sourceAnchor: string;
  text: string;
  problem: string;
  line: number;
}
interface Dibbur {
  amud: string;
  page: number;
  line: number;
  anchor: string;
  citation: string;
  commentary?: string;
  headerNote?: string;
}

// ---------------------------------------------------------------- tokenizer + reference reader
// ע = "see" (עי׳), as in "עב"ר" for "see Bereshit Rabbah".
const PREFIX = /^[ובדלהשמע]/;
const clean = (t: string) => t.replace(/^[(\[]+/, '').replace(/[.,;:)\]]+$/, '');
/** All ways to read a token after removing 0–3 one-letter prefixes (ו, ב, ד, ל, ה, ש), shortest strip first. */
function stems(tok: string): string[] {
  const out = [tok];
  let t = tok;
  for (let i = 0; i < 3 && t.length > 2 && PREFIX.test(t); i++) {
    t = t.slice(1);
    out.push(t);
  }
  return out;
}
const isChapterSpec = (t: string) => /^(?:ס|ר)?פ(?:["״][א-ת]|[א-ת]["״][א-ת])$/.test(t) || /^פ[א-ת]{1,2}["״][א-ת]$/.test(t);
/** "פ"ה" → 5, "פי"א" → 11, "ספ"ה" → 5 (end), "פ"כ" → 20. */
/** Stems for numbers: the "see" prefix ע is only stripped from work names, never before a chapter/halakha. */
const numberStems = (tok: string) => stems(tok).filter((s) => !tok.slice(0, tok.length - s.length).includes('ע'));
function chapterNum(tok: string): { n: number; pos?: 'end' | 'start' } | null {
  for (const s of numberStems(tok)) {
    const c = chapterNum1(s);
    if (c) return c;
  }
  return null;
}
/** Abbreviations that look like a chapter number: Penei Moshe (פנ"מ, פ"מ), Pri Megadim (פמ"ג). */
const NOT_CHAPTERS = new Set(['פנ"מ', 'פ"מ', 'פמ"ג', 'פנ״מ', 'פמ״ג']);
function chapterNum1(t: string): { n: number; pos?: 'end' | 'start' } | null {
  if (NOT_CHAPTERS.has(t)) return null;
  let s = t;
  let pos: 'end' | 'start' | undefined;
  if (/^ספ/.test(s)) {
    pos = 'end';
    s = s.slice(1);
  } else if (/^רפ/.test(s)) {
    pos = 'start';
    s = s.slice(1);
  }
  if (!s.startsWith('פ') || !/["״]/.test(s)) return null;
  const n = gematria(s.slice(1));
  return n ? { n, pos } : null;
}
const halakhaNum = (tok: string) => {
  for (const t of numberStems(tok)) if (/^ה(?:["״][א-ת]|[א-ת]["״][א-ת])$/.test(t)) return gematria(t.slice(1));
  return null;
};
const isSham = (t: string) => t === 'שם' || t === 'ושם' || t === 'בשם' && false;

/** What "שם" can point back to: the last Yerushalmi ref and the last ref of each work, carried across dibburim. */
export interface Context {
  lastRefs: Ref[];
  lastYer: Ref | null;
  lastByWork: Map<string, Ref>;
}
export const newContext = (): Context => ({ lastRefs: [], lastYer: null, lastByWork: new Map() });

export function readRefs(text: string, amud: string, ctx: Context): { refs: Ref[]; issues: string[]; bavli: number; selfRefs: number } {
  const lastRefs = ctx.lastRefs;
  const toks = text.split(/\s+/).filter(Boolean).map(clean).filter(Boolean);
  const refs: Ref[] = [];
  const issues: string[] = [];
  let bavli = 0;
  let selfRefs = 0;
  type State =
    | { k: 'none' }
    | { k: 'yer'; tractate: string; idle: number; start: number; chapter?: number; unknown?: string }
    | { k: 'chaptered'; title: string; idle: number; start: number; emitted?: boolean }
    | { k: 'tehillim'; idle: number; start: number }
    | { k: 'tanchuma'; parasha?: string; idle: number; start: number }
    | { k: 'sifrei'; parasha?: (typeof PARASHOT)[number]; idle: number; start: number }
    | { k: 'mekhilta'; parasha?: (typeof PARASHOT)[number]; idle: number; start: number }
    | { k: 'sifra'; idle: number; start: number }
    | { k: 'yalkut'; book?: { torah: boolean; name: string }; idle: number; start: number }
    | { k: 'tosefta'; tractate: string; idle: number; start: number; chapter?: number };
  let st: State = { k: 'none' };
  let lastYer: Ref | null = ctx.lastYer;
  let lastOfWork: Ref | null = null;
  const lastWork = (w: RegExp) => [...ctx.lastByWork.values()].reverse().find((x) => w.test(x.work)) ?? null;
  const rawOf = (from: number, to: number) => toks.slice(from, to + 1).join(' ');
  const push = (r: Ref) => {
    refs.push(r);
    if (r.kind === 'direct-talmud' || r.kind === 'yerushalmi-other') {
      lastYer = r;
      ctx.lastYer = r;
    }
    lastOfWork = r;
    ctx.lastByWork.delete(r.work);
    ctx.lastByWork.set(r.work, r);
  };
  const yerRef = (tractate: string, ch: number, hal: number | null, from: number, to: number, flags: string[] = []): Ref => {
    if (tractate === 'Berakhot' && ch > 9) flags.push('impossible-chapter (Berakhot has 9)');
    const title = `Jerusalem Talmud ${tractate}`;
    const section = hal ? `${ch}:${hal}` : `${ch}`;
    if (!hal) flags.push('chapter-only');
    return {
      kind: tractate === 'Berakhot' ? 'direct-talmud' : 'yerushalmi-other',
      sefariaRef: `${title} ${section}`,
      work: title,
      section,
      raw: rawOf(from, to),
      flags,
    };
  };
  const IDLE_MAX = 3; // prose tokens allowed before a work's citation run is considered over

  for (let i = 0; i < toks.length; i++) {
    const t = toks[i]!;
    const two = i + 1 < toks.length ? `${t} ${toks[i + 1]}` : '';
    const ss = stems(t);
    const has = (set: Record<string, string> | Set<string>) =>
      ss.find((s) => (set instanceof Set ? set.has(s) : s in set));

    // ---- work markers (a new marker always starts a new run)
    if (ss.some((s) => /^ירושלמי$|^ירוש['׳]$|^ירושל['׳]$|^ירו['׳]$|^הירושלמי$/.test(s))) {
      st = { k: 'yer', tractate: 'Berakhot', idle: 0, start: i };
      continue;
    }
    if (ss.some((s) => /^תוספתא$|^תוספ['׳]$|^תוספתא['׳]$/.test(s))) {
      st = { k: 'tosefta', tractate: 'Berakhot', idle: 0, start: i };
      continue;
    }
    if (ss.some((s) => /^ילקוט$|^ילק['׳]$/.test(s))) {
      st = { k: 'yalkut', idle: 0, start: i };
      continue;
    }
    const c2 = two && stems(two).find((s) => s in CHAPTERED2);
    if (c2) {
      const title = CHAPTERED2[c2]!;
      st = title === 'Midrash Tehillim' ? { k: 'tehillim', idle: 0, start: i } : { k: 'chaptered', title, idle: 0, start: i };
      i++;
      continue;
    }
    const c1 = has(CHAPTERED);
    if (c1 && (i + 1 < toks.length && (chapterNum(toks[i + 1]!) || /^פרשה$|^פ['׳]$|^פרק$/.test(toks[i + 1]!) || toks[i + 1] === 'שם'))) {
      st = { k: 'chaptered', title: CHAPTERED[c1]!, idle: 0, start: i };
      continue;
    }
    if (ss.some((s) => s === 'שוח"ט' || s === 'שו"ט' || s === 'שוחר"ט')) {
      st = { k: 'tehillim', idle: 0, start: i };
      continue;
    }
    if (ss.some((s) => /^תנחומ(?:א|['׳])$/.test(s))) {
      st = { k: 'tanchuma', idle: 0, start: i };
      continue;
    }
    if (ss.some((s) => s === 'ספרי')) {
      st = { k: 'sifrei', idle: 0, start: i };
      continue;
    }
    if (ss.some((s) => s === 'מכילתא')) {
      st = { k: 'mekhilta', idle: 0, start: i };
      continue;
    }
    if (ss.some((s) => s === 'ת"כ' || s === 'תו"כ' || s === 'ספרא') || two === 'תורת כהנים') {
      st = { k: 'sifra', idle: 0, start: i };
      continue;
    }
    // Author's cross-references to his own notes ("עמש"ל", "ממש"ל", "לקמן") and Bavli refs ("שבת ק' ע"ב", "מד.").
    if (ss.some((s) => /^(?:ע|מ|כ)?מש["״]ל$|^עמ"ש$/.test(s))) {
      selfRefs++;
      st = { k: 'none' };
      continue;
    }

    // ---- inside a run
    switch (st.k) {
      case 'yer': {
        const tr = has(TRACTATES);
        if (tr && !(tr === 'שבת' && false)) {
          st.tractate = TRACTATES[tr]!;
          st.chapter = undefined;
          st.idle = 0;
          continue;
        }
        if (ss.includes('פרקין') || (ss.includes('כאן') && i + 1 < toks.length && halakhaNum(toks[i + 1]!))) {
          const ch = bavliChapter(amud);
          if (ch && st.tractate === 'Berakhot') {
            st.chapter = ch;
            const h = i + 1 < toks.length ? halakhaNum(toks[i + 1]!) : null;
            push(yerRef(st.tractate, ch, h, st.start, h ? i + 1 : i, ['chapter-from-פרקין']));
            if (h) i++;
            st.idle = 0;
            continue;
          }
        }
        if (/^ב?פרק$/.test(t) || t === 'פרק') {
          const name = Object.keys(CHAPTER_NAMES).find((nm) => toks.slice(i + 1, i + 1 + nm.split(' ').length).join(' ') === nm);
          if (name && st.tractate === 'Berakhot') {
            const span = name.split(' ').length;
            const h = halakhaNum(toks[i + 1 + span] ?? '');
            push(yerRef(st.tractate, CHAPTER_NAMES[name]!, h, st.start, i + span + (h ? 1 : 0), ['chapter-by-name']));
            i += span + (h ? 1 : 0);
            st.idle = 0;
            continue;
          }
        }
        if (t === 'ריש' || t === 'סוף') continue;
        const ch = chapterNum(t);
        if (!ch && /["״]/.test(t) && i + 1 < toks.length && chapterNum(toks[i + 1]!) && !halakhaNum(t)) st.unknown = t;
        if (ch && st.tractate === 'Berakhot' && ch.n > 9 && !(i + 1 < toks.length && stems(toks[i + 1]!).some((x) => x in TRACTATES))) {
          issues.push(`not a Berakhot chapter (${ch.n}): "${rawOf(st.start, i)}"`);
          if (++st.idle > IDLE_MAX) st = { k: 'none' };
          continue;
        }
        if (ch) {
          const h = i + 1 < toks.length ? halakhaNum(toks[i + 1]!) : null;
          // "פ"ג דערלה ה"א": tractate between chapter and halakha.
          let tr = st.tractate;
          let skip = 0;
          let hal = h;
          if (!hal && i + 2 < toks.length) {
            const mid = stems(toks[i + 1]!).find((s) => s in TRACTATES);
            const h2 = halakhaNum(toks[i + 2]!);
            if (mid && h2) {
              tr = TRACTATES[mid]!;
              hal = h2;
              skip = 1;
            } else if (mid) {
              tr = TRACTATES[mid]!;
              skip = 1;
            }
          }
          const flags = ch.pos === 'end' ? ['end-of-chapter'] : ch.pos === 'start' ? ['start-of-chapter'] : [];
          if (st.unknown && tr === st.tractate) {
            flags.push(`unrecognized-word-before-chapter "${st.unknown}" (another tractate?)`);
            st.unknown = undefined;
          }
          push(yerRef(tr, ch.n, hal, st.start, i + skip + (hal ? 1 : 0), flags));
          st.tractate = tr;
          st.chapter = ch.n;
          i += skip + (hal ? 1 : 0);
          st.idle = 0;
          continue;
        }
        const h = halakhaNum(t);
        if (h && st.chapter) {
          push(yerRef(st.tractate, st.chapter, h, st.start, i, ['halakha-continues-chapter']));
          st.idle = 0;
          continue;
        }
        if (t === 'שם' && i === st.start + 1) {
          if (lastYer) {
            const y: Ref = lastYer;
            push({ ...y, raw: rawOf(st.start, i), flags: [...new Set([...y.flags.filter((f) => f !== 'ibid'), 'ibid'])] });
            st.chapter = Number(y.section?.split(':')[0]) || undefined;
          } else issues.push(`"ירושלמי שם" with no earlier Yerushalmi ref to point back to`);
          st.idle = 0;
          continue;
        }
        if (++st.idle > IDLE_MAX) {
          const s0 = st.start;
          if (i === s0 + IDLE_MAX + 1 && !refs.some((r) => r.raw.startsWith(toks[s0]!)))
            issues.push(`Yerushalmi mentioned without chapter/halakha: "${rawOf(s0, Math.min(i, toks.length - 1))}"`);
          st = { k: 'none' };
        }
        continue;
      }
      case 'tosefta': {
        const tr = has(TRACTATES);
        if (tr) {
          st.tractate = TRACTATES[tr]!;
          st.idle = 0;
          continue;
        }
        const ch = chapterNum(t);
        if (ch) {
          let h = i + 1 < toks.length ? halakhaNum(toks[i + 1]!) : null;
          let skip = 0;
          if (!h && i + 1 < toks.length) {
            const mid = stems(toks[i + 1]!).find((s) => s in TRACTATES);
            if (mid) {
              st.tractate = TRACTATES[mid]!;
              skip = 1;
              h = i + 2 < toks.length ? halakhaNum(toks[i + 2]!) : null;
            }
          }
          const title = `Tosefta ${st.tractate}`;
          const section = h ? `${ch.n}:${h}` : `${ch.n}`;
          push({
            kind: 'tosefta',
            sefariaRef: `${title} ${section}`,
            work: title,
            section,
            raw: rawOf(st.start, i + skip + (h ? 1 : 0)),
            flags: st.tractate === 'Berakhot' ? [] : ['other-tractate'],
          });
          i += skip + (h ? 1 : 0);
          st = { k: 'none' };
          continue;
        }
        if (++st.idle > 1) {
          issues.push(`Tosefta mentioned without a chapter: "${rawOf(st.start, i)}"`);
          st = { k: 'none' };
        }
        continue;
      }
      case 'chaptered': {
        // After one chapter, only "ופ"ה" (joined by ו) continues the same work; anything else ends the run.
        if (st.emitted && !/^ו/.test(t)) {
          st = { k: 'none' };
          i--;
          continue;
        }
        const ch = chapterNum(t);
        let n: number | null = ch?.n ?? null;
        let end = i;
        if (!n && /^פרשה$|^פ['׳]$|^פרק$/.test(t) && i + 1 < toks.length) {
          n = gematria(toks[i + 1]!);
          end = i + 1;
        }
        if (n) {
          const ambiguous = st.title === 'Devarim Rabbah' && /^ו?ב?דב"ר$/.test(toks[st.start]!) ? ['דב"ר-read-as-Devarim-Rabbah'] : [];
          push({ kind: 'midrash', sefariaRef: `${st.title} ${n}`, work: st.title, section: String(n), raw: rawOf(st.start, end), flags: ambiguous });
          i = end;
          st.idle = 0;
          st.emitted = true;
          st.start = i + 1; // "פ"ג ופ"ה" — a second chapter of the same work
          continue;
        }
        const prevW = ctx.lastByWork.get(st.title);
        if (t === 'שם' && prevW) {
          push({ ...prevW, raw: rawOf(st.start, i), flags: ['ibid'] });
          st = { k: 'none' };
          continue;
        }
        if (++st.idle > 1) st = { k: 'none' };
        continue;
      }
      case 'tehillim': {
        if (/^סי['׳]$|^סימן$|^מזמור$|^ס['׳]$/.test(t)) continue;
        const n = gematria(t);
        if (n && n <= 150) {
          push({ kind: 'midrash', sefariaRef: `Midrash Tehillim ${n}`, work: 'Midrash Tehillim', section: String(n), raw: rawOf(st.start, i), flags: [] });
          st = { k: 'none' };
          continue;
        }
        issues.push(`Midrash Tehillim without a psalm number: "${rawOf(st.start, i)}"`);
        st = { k: 'none' };
        i--;
        continue;
      }
      case 'tanchuma': {
        const p = ss.map(parashaOf).find(Boolean) ?? (two ? parashaOf(two) : null);
        if (p && !st.parasha) {
          st.parasha = p[1];
          if (two && parashaOf(two)) i++;
          continue;
        }
        if (/^סי['׳]$|^סימן$|^ס['׳]$/.test(t)) continue;
        const n = gematria(t.replace(/^ס/, '')) ?? gematria(t);
        if (st.parasha && n && n < 40) {
          push({ kind: 'midrash', sefariaRef: `Midrash Tanchuma, ${st.parasha} ${n}`, work: 'Midrash Tanchuma', section: `${st.parasha} ${n}`, raw: rawOf(st.start, i), flags: [] });
          st = { k: 'none' };
          continue;
        }
        if (st.parasha) {
          push({ kind: 'midrash', sefariaRef: `Midrash Tanchuma, ${st.parasha}`, work: 'Midrash Tanchuma', section: st.parasha, raw: rawOf(st.start, i - 1), flags: ['no-siman'] });
          // the next work may start right here: re-read this token
          st = { k: 'none' };
          i--;
          continue;
        }
        issues.push(`Tanchuma without a readable parasha: "${rawOf(st.start, i)}"`);
        st = { k: 'none' };
        i--;
        continue;
      }
      case 'sifrei': {
        const p = ss.map(parashaOf).find(Boolean);
        if (p && !st.parasha) {
          st.parasha = p;
          continue;
        }
        if (/^פיסקא$|^פסקא$|^סי['׳]$/.test(t)) continue;
        const n = gematria(t);
        if (n && st.parasha && (st.parasha[2] === 4 || st.parasha[2] === 5)) {
          const title = st.parasha[2] === 5 ? 'Sifrei Devarim' : 'Sifrei Bamidbar';
          push({ kind: 'midrash', sefariaRef: `${title} ${n}`, work: title, section: String(n), raw: rawOf(st.start, i), flags: [] });
          st = { k: 'none' };
          continue;
        }
        if (st.parasha && (st.parasha[2] === 4 || st.parasha[2] === 5)) {
          const title = st.parasha[2] === 5 ? 'Sifrei Devarim' : 'Sifrei Bamidbar';
          push({ kind: 'midrash', sefariaRef: title, work: title, section: `${st.parasha[1]} (no piska given)`, raw: rawOf(st.start, i - 1), flags: ['unnumbered'] });
          st = { k: 'none' };
          i--;
          continue;
        }
        issues.push(`Sifrei citation not readable as parasha + piska: "${rawOf(st.start, i)}"`);
        st = { k: 'none' };
        i--;
        continue;
      }
      case 'mekhilta': {
        const p = ss.map(parashaOf).find(Boolean);
        if (p && !st.parasha) {
          st.parasha = p;
          continue;
        }
        if (/^פ['׳]$/.test(t)) continue;
        const ch = chapterNum(t);
        if (ch && st.parasha) {
          // Only parashat Bo maps one-to-one onto a Sefaria tractate (Pischa, parshiyot 1–18).
          if (st.parasha[1] === 'Bo') {
            push({ kind: 'midrash', sefariaRef: `Mekhilta DeRabbi Yishmael, Tractate Pischa ${ch.n}`, work: 'Mekhilta DeRabbi Yishmael', section: `Pischa ${ch.n}`, raw: rawOf(st.start, i), flags: [] });
          } else {
            push({ kind: 'midrash', sefariaRef: "Mekhilta d'Rabbi Yishmael", work: "Mekhilta d'Rabbi Yishmael", section: `${st.parasha[1]} parsha ${ch.n}`, raw: rawOf(st.start, i), flags: ['unnumbered'] });
          }
          st = { k: 'none' };
          continue;
        }
        const prevM = lastWork(/Mekhilta/);
        if (t === 'שם' && prevM) {
          push({ ...prevM, raw: rawOf(st.start, i), flags: ['ibid'] });
          st = { k: 'none' };
          continue;
        }
        if (st.parasha) {
          push({ kind: 'midrash', sefariaRef: "Mekhilta d'Rabbi Yishmael", work: "Mekhilta d'Rabbi Yishmael", section: `${st.parasha[1]} (no parsha given)`, raw: rawOf(st.start, i - 1), flags: ['unnumbered'] });
          st = { k: 'none' };
          i--;
          continue;
        }
        issues.push(`Mekhilta citation not readable: "${rawOf(st.start, i)}"`);
        st = { k: 'none' };
        i--;
        continue;
      }
      case 'sifra': {
        // Sifra sections ("פרשה דמלואים", "פרק ה'") don't map mechanically to Sefaria's: keep for manual lookup.
        const p = ss.map(parashaOf).find(Boolean);
        const end = Math.min(toks.length - 1, i + (p ? 2 : 1));
        push({ kind: 'midrash', sefariaRef: p ? `Sifra, ${p[1] === 'Shmini' ? 'Shemini' : p[1]}` : 'Sifra', work: 'Sifra', section: rawOf(i, end), raw: rawOf(st.start, end), flags: ['unnumbered'] });
        i = end;
        st = { k: 'none' };
        continue;
      }
      case 'yalkut': {
        const torahP = ss.map(parashaOf).find(Boolean);
        const isTorahBook = ss.some((s) => TORAH_BOOKS.has(s));
        const nach = ss.find((s) => NACH.has(s));
        if (!st.book || st.idle > 0) {
          if (torahP || isTorahBook) {
            st.book = { torah: true, name: t };
            st.idle = 0;
            continue;
          }
          if (nach) {
            st.book = { torah: false, name: t };
            st.idle = 0;
            continue;
          }
        }
        const n = gematria(t);
        if (st.book && n) {
          const title = st.book.torah ? 'Yalkut Shimoni on Torah' : 'Yalkut Shimoni on Nach';
          push({ kind: 'yalkut-shimoni', sefariaRef: `${title} ${n}`, work: title, section: String(n), raw: `ילקוט ${st.book.name} ${t}`, flags: [] });
          st.idle = 1; // another book + remez may follow ("ילקוט מ"ב רמח משלי תתקג")
          continue;
        }
        if (t === 'שם') {
          st = { k: 'none' };
          continue;
        }
        if (++st.idle > 2) st = { k: 'none' };
        continue;
      }
      case 'none': {
        // A Bavli reference: tractate + daf ("שבת ק' ע"ב", "ערוכין י"ה:" or "מד.").
        if (ss.some((s) => s in TRACTATES) && i + 1 < toks.length && /^[א-ת]{1,3}['׳"״]?[א-ת]?$/.test(toks[i + 1]!) && /ע["״][אב]|[.:]$/.test(toks.slice(i + 1, i + 3).join(' '))) {
          bavli++;
          continue;
        }
        // A tractate + chapter + halakha with no work named: the Yerushalmi if one was cited just before.
        const tr = has(TRACTATES);
        if (tr && i + 2 < toks.length && chapterNum(toks[i + 1]!) && halakhaNum(toks[i + 2]!)) {
          // Chapter + halakha (פ"X ה"Y) is how Yefeh Einayim cites the Yerushalmi; Mishnah is מ"Y, Tosefta is named.
          push(yerRef(TRACTATES[tr]!, chapterNum(toks[i + 1]!)!.n, halakhaNum(toks[i + 2]!), i, i + 2, ['work-inferred']));
          st = { k: 'yer', tractate: TRACTATES[tr]!, idle: 0, start: i, chapter: chapterNum(toks[i + 1]!)!.n };
          i += 2;
          continue;
        }
        // A bare "פ"X ה"Y" in a note that cites the Yerushalmi ("ועי' פ"ד ה"ב", "ושם ובפ"ד ה"ג"), unless it is a
        // commentator's location (Penei Moshe, Rambam).
        const bare = chapterNum(t);
        const bareH = bare && i + 1 < toks.length ? halakhaNum(toks[i + 1]!) : null;
        const COMMENTATOR_LOC = /^(?:ע?פנ["״]מ|ע?פ["״]מ|רמב["״]ם|רא["״]ש|סופרים|שמחות|כלים)$/;
        const prevTok = toks[i - 1] ?? '';
        if (bare && bareH && /ירושלמי|ירוש['׳]/.test(text) && !stems(prevTok).some((x) => COMMENTATOR_LOC.test(x))) {
          push(yerRef('Berakhot', bare.n, bareH, i, i + 1, ['work-inferred']));
          st = { k: 'yer', tractate: 'Berakhot', idle: 0, start: i, chapter: bare.n };
          i++;
          continue;
        }
        // "שם" alone means "same place as the previous dibbur", but "עמש"ל שם" points to the author's own note.
        if (t === 'שם' && toks.length <= 2 && lastRefs.length && selfRefs === 0) {
          for (const r of lastRefs) refs.push({ ...r, raw: 'שם', flags: [...new Set([...r.flags, 'ibid-previous-dibbur'])] });
        }
        continue;
      }
    }
  }
  return { refs, issues, bavli, selfRefs };
}

// ---------------------------------------------------------------- transcription → dibburim
const COMMENTARY = /^(?:ב|ו|וב)?(?:תוס['׳]|תוספות|רש["״]י|ר["״]ן|רשב["״]א|הרא["״]ש)(?:\s|$)/;

export function splitDibburim(text: string): { dibburim: Dibbur[]; pages: Map<number, string> } {
  const lines = text.split('\n');
  const dibburim: Dibbur[] = [];
  const pages = new Map<number, string>();
  let page = 0;
  let amud = '';
  let headerNote: string | undefined;
  lines.forEach((raw, idx) => {
    const line = raw.trim();
    const pm = line.match(/^Page (\d+)\b(.*)$/);
    if (pm) {
      page = Number(pm[1]);
      pages.set(page, pm[2]!.trim());
      return;
    }
    const dm = line.match(/^(?:Continuing )?Daf (\d+[ab])\b(.*)$/);
    if (dm) {
      amud = dm[1]!;
      headerNote = /printed as|\//.test(dm[2]!) ? `daf header: "${line}"` : undefined;
      return;
    }
    if (!line.startsWith('⚬') || !amud) return;
    let body = line.slice(1).trim();
    // "(cont. from X): …" continues dibbur X from the previous scan page.
    const cont = body.match(/^\(cont\.? from ([^)]+)\)\s*:\s*/);
    let carried: string | null = null;
    if (cont) {
      carried = cont[1]!.trim();
      body = body.slice(cont[0].length);
    }
    const parts = body.split(/[:׃]/);
    let anchor = carried ?? parts.shift()!.trim();
    let citation = parts.shift()?.trim() ?? '';
    const emit = () => {
      const a = anchor.replace(/\s+/g, ' ').trim();
      if (!a && !citation) return;
      const commentary = COMMENTARY.test(a) ? a : undefined;
      dibburim.push({ amud, page, line: idx + 1, anchor: a, citation: citation.trim(), commentary, headerNote });
    };
    for (const p of parts) {
      const s = p.trim();
      if (!s) continue;
      // A new dibbur inside the same bullet: "<anchor>. <citations>" with a short anchor before the first period.
      const dot = s.indexOf('.');
      const head = dot > 0 ? s.slice(0, dot).trim() : '';
      if (dot > 0 && head.split(/\s+/).length <= 8 && !/^(?:ועי['׳]|עי['׳]|ע["״]ש|וכ["״]ה|ושם)/.test(head)) {
        emit();
        anchor = head;
        citation = s.slice(dot + 1);
      } else citation += `: ${s}`;
    }
    emit();
  });
  return { dibburim, pages };
}

// ---------------------------------------------------------------- batches
const parseRange = (r: string) => {
  const m = r.match(/^(\d+[ab])-(\d+[ab])$/);
  if (!m) throw new Error(`bad range "${r}" (expected e.g. 11a-20b)`);
  return [amudOrdinal(m[1]!), amudOrdinal(m[2]!)] as const;
};

const CODE: Record<TargetCategory, string> = { 'direct-talmud': 'yt', midrash: 'mid', tosefta: 'tos', 'yalkut-shimoni': 'yal' };

function main() {
  const args = process.argv.slice(2);
  const file = args.find((a) => !a.startsWith('--') && !/^\d/.test(a));
  const batchArg = args.includes('--batches') ? args[args.indexOf('--batches') + 1]! : '';
  const lowPages = new Set((args.includes('--low-quality-pages') ? args[args.indexOf('--low-quality-pages') + 1]! : '').split(',').filter(Boolean).map(Number));
  const dry = args.includes('--dry-run');
  if (!file || !batchArg) {
    console.error('usage: parse-yefeh-einayim-transcription.ts <transcription.txt> --batches 6a-10b,11a-20b [--low-quality-pages 1] [--dry-run]');
    process.exit(2);
  }
  const sourceRel = file.replace(`${ROOT}/`, '');
  const { dibburim } = splitDibburim(readFileSync(resolve(ROOT, file), 'utf8'));
  const batches = batchArg.split(',').map((r) => ({ range: r, bounds: parseRange(r) }));
  const summary: string[] = [];

  for (const b of batches) {
    const ds = dibburim.filter((d) => amudOrdinal(d.amud) >= b.bounds[0] && amudOrdinal(d.amud) <= b.bounds[1]);
    const entries: unknown[] = [];
    const phase2: unknown[] = [];
    const commentary: unknown[] = [];
    const issues: Issue[] = [];
    const counters = new Map<string, number>();
    let bavli = 0;
    let selfRefs = 0;
    const ctx = newContext();
    for (const d of ds) {
      const r = readRefs(d.citation, d.amud, ctx);
      bavli += r.bavli;
      selfRefs += r.selfRefs;
      const lowQ = lowPages.has(d.page);
      for (const p of r.issues) issues.push({ amud: d.amud, sourceAnchor: d.anchor, text: d.citation.slice(0, 160), problem: p, line: d.line });
      if (d.commentary) {
        commentary.push({
          id: `ye-ber-${d.amud}-comm-${String(commentary.length + 1).padStart(2, '0')}`,
          bavliSection: d.amud,
          sourceAnchor: d.anchor,
          linkedTargets: r.refs.map((x) => ({ sefariaRef: x.sefariaRef })),
          rawCitation: d.citation.slice(0, 240),
          transcriptionLine: d.line,
        });
        if (r.refs.length) ctx.lastRefs = r.refs;
        continue;
      }
      const seen = new Set<string>();
      for (const ref of r.refs) {
        if (seen.has(ref.sefariaRef)) continue;
        seen.add(ref.sefariaRef);
        const flags = [...ref.flags];
        if (lowQ) flags.push('low-quality-scan-page');
        if (d.headerNote) flags.push('uncertain-daf-header');
        if (ref.kind === 'yerushalmi-other') {
          phase2.push({
            id: `ye-ber-${d.amud}-p2-${String(phase2.length + 1).padStart(2, '0')}`,
            sourceRef: { work: 'Berakhot', section: d.amud, lines: null },
            sourceAnchor: d.anchor,
            targetRef: { sefariaRef: ref.sefariaRef, work: ref.work, section: ref.section, lines: null },
            rawCitation: ref.raw,
          });
          continue;
        }
        const key = `${d.amud}-${CODE[ref.kind]}`;
        const n = (counters.get(key) ?? 0) + 1;
        counters.set(key, n);
        const entry: Record<string, unknown> = {
          id: `ye-ber-${key}-${String(n).padStart(2, '0')}`,
          sourceRef: { work: 'Berakhot', section: d.amud, lines: null },
          sourceAnchor: d.anchor,
          category: 'yefeh-einayim',
          targetCategory: ref.kind,
          targetRef: { sefariaRef: ref.sefariaRef, work: ref.work, section: ref.section, lines: null },
          rawCitation: ref.raw,
          note: d.citation.length > 220 ? `${d.citation.slice(0, 220)}…` : d.citation,
          transcriptionLine: d.line,
        };
        if (/^פרק\s/.test(d.anchor)) flags.push('anchor-is-chapter-heading');
        if (flags.length) entry.verificationFlag = flags.join(', ');
        if (d.headerNote) entry.headerNote = d.headerNote;
        entries.push(entry);
      }
      if (lowQ && !r.refs.length && d.citation)
        issues.push({ amud: d.amud, sourceAnchor: d.anchor, text: d.citation.slice(0, 160), problem: 'low-quality scan page: no readable reference', line: d.line });
      if (r.refs.length) ctx.lastRefs = r.refs;
    }
    const out = {
      schemaVersion: '1.0',
      source: 'Yefeh Einayim on Berakhot (R. Aryeh Leib Yellin)',
      sourcePages: b.range,
      extractedDate: new Date().toISOString().slice(0, 10),
      extractedBy: `scripts/parse-yefeh-einayim-transcription.ts from ${sourceRel}`,
      scopeNotes: [
        'Generated from the page-scan transcription; every entry keeps its transcription line (transcriptionLine) and the citation words that produced it (rawCitation).',
        'sourceRef.lines is null: the audit resolves each dibbur hamatchil (sourceAnchor) to Bavli lines.',
        'Yerushalmi refs are as printed (Vilna/Krotoshin halakha numbers); the resolver searches the whole chapter in the Guggenheimer edition (D-004) and flags numbering mismatches.',
        'Yalkut Shimoni refs are recorded (targetCategory "yalkut-shimoni") but not resolved, as for 2a-5b.',
        'Cross-tractate Yerushalmi refs are in phase2CrossTractate; Rashi/Tosafot anchors in outOfScopeCommentaryAnchors.',
        `Not entries (counted only): ${bavli} Bavli cross-references, ${selfRefs} references to the author's own notes.`,
      ],
      entries,
      phase2CrossTractate: phase2,
      outOfScopeCommentaryAnchors: commentary,
      parseIssues: issues,
    };
    const path = join(ROOT, 'raw', `berakhot-${b.range}.yefeh-einayim.json`);
    if (!dry) writeFileSync(path, `${JSON.stringify(out, null, 2)}\n`);
    const byCat = (c: string) => (entries as { targetCategory: string }[]).filter((e) => e.targetCategory === c).length;
    summary.push(
      `${b.range.padEnd(9)} dibburim ${String(ds.length).padStart(3)} · entries ${String(entries.length).padStart(3)} (Yerushalmi ${byCat('direct-talmud')}, Midrash ${byCat('midrash')}, Tosefta ${byCat('tosefta')}, Yalkut ${byCat('yalkut-shimoni')}) · cross-tractate ${phase2.length} · commentary ${commentary.length} · parse issues ${issues.length}${dry ? '' : `  → ${path.replace(`${ROOT}/`, '')}`}`,
    );
  }
  console.log(summary.join('\n'));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
