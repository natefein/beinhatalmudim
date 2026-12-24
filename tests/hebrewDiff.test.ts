// "Highlight differences" — Hebrew-aware word diff (D-020), tested against SPEC requirements and the
// real Berakhot data (in-memory build of raw/).

import { beforeAll, describe, expect, it } from 'vitest';

import {
  LOW_OVERLAP_THRESHOLD,
  alignDiffTokens,
  diffHebrewLines,
  diffTokensMatch,
  foldMatres,
  lcsMatch,
  normalizeDiffWord,
  normalizeHebrewWord,
  phraseWords,
  tokenizeWords,
  wordIndexByChar,
} from '../src/core/hebrewDiff';
import { ParallelService } from '../src/core/parallelService';
import { StaticJsonRepository } from '../src/core/repositories/staticJsonRepository';
import { inMemoryLoader } from './helpers/inMemoryData';

// Stored text holds only b/i/em/strong/br (D-012); this mirrors SafeHtml's plainTextOf for node tests.
const plain = (html: string) =>
  html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');

const repo = new StaticJsonRepository(inMemoryLoader());
const service = new ParallelService(repo);

async function linesFor(talmud: 'bavli' | 'yerushalmi', sectionId: string, start: number, end: number, parallelId: string) {
  const entry = await service.getEntry(talmud, sectionId, parallelId);
  expect(entry, parallelId).toBeTruthy();
  const resolved = await service.resolve(entry!);
  const section = (await repo.getSection(talmud, sectionId))!;
  const a = section.segments.filter((s) => s.kind === 'text' && s.index >= start && s.index <= end).map((s) => plain(s.he));
  const p = resolved.passage!;
  // Target lines only: muted context lines are never compared.
  const b = p.kind === 'talmud' ? p.segments.filter((s) => s.kind === 'text').map((s) => plain(s.he)) : p.snippet.segments.map((s) => plain(s.he));
  return { a, b };
}

const uniqueWords = (lines: { tokens: { raw: string }[]; unique: boolean[] }[]) =>
  lines.flatMap((l) => l.tokens.filter((_, i) => l.unique[i]).map((t) => t.raw));

describe('normalizeHebrewWord', () => {
  it('ignores nikud and cantillation, so vocalized and unvocalized words match', () => {
    expect(normalizeHebrewWord('וּבָא')).toBe(normalizeHebrewWord('ובא'));
    expect(normalizeHebrewWord('הַשֶּׁמֶשׁ')).toBe('השמש');
    expect(normalizeHebrewWord('בְּרֵאשִׁ֖ית')).toBe(normalizeHebrewWord('בראשית'));
  });

  it('strips punctuation, quotation and dash marks and folds final letters', () => {
    expect(normalizeHebrewWord('"וְטָהֵר"')).toBe('וטהר');
    expect(normalizeHebrewWord('בִּתְרוּמָתָן.')).toBe(normalizeHebrewWord('בתרומתן'));
    expect(normalizeHebrewWord('כִּדְתַנְיָא:')).toBe(normalizeHebrewWord('כדתניא'));
    expect(normalizeHebrewWord('—')).toBe('');
    expect(normalizeHebrewWord('–')).toBe('');
    expect(normalizeHebrewWord('״מִשְּׁעַת')).toBe('משעת');
    expect(normalizeHebrewWord('ר׳')).toBe('ר');
  });

  it('drops standalone bracketed markers such as [ח]', () => {
    expect(normalizeHebrewWord('[ח]')).toBe('');
    expect(normalizeHebrewWord('(ב)')).toBe('');
    // ...but a bracketed WORD is still a word (editorial additions are part of the text)
    expect(normalizeHebrewWord('[וַאֲכִילַת')).toBe(normalizeHebrewWord('ואכילת'));
    expect(normalizeHebrewWord('[וַאֲכִילַת')).not.toBe('');
  });
});

describe('ktiv malei / chaser folding', () => {
  it('matches plene and defective spellings of the same word', () => {
    expect(normalizeHebrewWord('הָאַשְׁמֹרֶת')).toBe(normalizeHebrewWord('האשמורת'));
    expect(normalizeHebrewWord('קוֹרִין')).toBe(normalizeHebrewWord('קרין'));
    expect(normalizeHebrewWord('רִבּוֹן')).toBe(normalizeHebrewWord('ריבון'));
    // doubled internal וו / יי (consonantal vav/yod in plene spelling) collapse too
    expect(normalizeHebrewWord('צוואר')).toBe(normalizeHebrewWord('צואר'));
    expect(foldMatres('ציית')).toBe(foldMatres('צית'));
  });

  it('still treats short words and prefix/suffix differences as real differences', () => {
    expect(normalizeHebrewWord('לו')).not.toBe(normalizeHebrewWord('לא'));
    expect(normalizeHebrewWord('אמר')).not.toBe(normalizeHebrewWord('ואמר')); // prefix ו-
    expect(normalizeHebrewWord('דבריו')).not.toBe(normalizeHebrewWord('דברי')); // suffix -ו vs -י
    expect(normalizeHebrewWord('דברו')).not.toBe(normalizeHebrewWord('דבר')); // suffix -ו
    expect(normalizeHebrewWord('בני')).not.toBe(normalizeHebrewWord('בן')); // 3 letters: matres kept
    expect(foldMatres('גוי')).toBe('גוי');
  });

  it('keeps the original vocalized spelling for display', () => {
    const [t] = tokenizeWords('הָאַשְׁמֹרֶת');
    expect(t!.raw).toBe('הָאַשְׁמֹרֶת');
    expect(t!.norm).toBe('האשמרת');
  });
});

describe('tokenizeWords', () => {
  it('keeps the original vocalized characters and their offsets', () => {
    const text = 'מֵאֵימָתַי קוֹרִין אֶת־שְׁמַע';
    const tokens = tokenizeWords(text);
    expect(tokens.map((t) => t.raw)).toEqual(['מֵאֵימָתַי', 'קוֹרִין', 'אֶת', 'שְׁמַע']); // maqaf separates
    for (const t of tokens) expect(text.slice(t.start, t.end)).toBe(t.raw);
    const map = wordIndexByChar(text, tokens);
    expect(map[0]).toBe(0);
    expect(map[text.indexOf(' ')]).toBe(-1);
  });
});

describe('lcsMatch / phraseWords', () => {
  it('finds the longest common subsequence and never matches ignored tokens', () => {
    const r = lcsMatch(['א', 'ב', '', 'ג', 'ד'], ['א', '', 'ג', 'ה', 'ד']);
    expect(r.common).toBe(3);
    expect(r.aMatched).toEqual([true, false, false, true, true]);
    expect(r.bMatched).toEqual([true, false, true, false, true]);
  });

  it('counts only words inside shared runs of 2+ as phrase words, skipping punctuation between them', () => {
    // a: X , Y Z   b: X Y W Z  -> X-Y adjacent in both (ignoring ","), Z isolated
    const a = ['x', '', 'y', 'z'];
    const b = ['x', 'y', 'w', 'z'];
    const { pairs } = lcsMatch(a, b);
    expect(phraseWords(pairs, a.map(Boolean), b.map(Boolean))).toBe(2);
  });
});

describe('diffHebrewLines on Berakhot', () => {
  let sifra: Awaited<ReturnType<typeof linesFor>>;
  let mishnah: Awaited<ReturnType<typeof linesFor>>;
  let thematic: Awaited<ReturnType<typeof linesFor>>;
  let tosefta: Awaited<ReturnType<typeof linesFor>>;
  beforeAll(async () => {
    sifra = await linesFor('bavli', '2a', 13, 13, 'p-b-2a.13--sifra-emor-chapter-4-8');
    mishnah = await linesFor('bavli', '2a', 1, 5, 'p-b-2a.1_5--y-1.1.1');
    thematic = await linesFor('bavli', '13b', 1, 29, 'p-b-13b.1_29--y-2.3.4');
    tosefta = await linesFor('bavli', '3b', 10, 11, 'p-b-3b.10_11--tosefta-berakhot-1.3');
  });

  it('matches vocalized Bavli 2a:13 against the unvocalized Sifra, Emor 4:8', () => {
    const d = diffHebrewLines(sifra.a, sifra.b);
    expect(sifra.a.join(' ')).toMatch(/[ְ-ׂ]/); // the Bavli side really is vocalized
    expect(sifra.b.join(' ')).not.toMatch(/[ְ-ׂ]/); // the Sifra side really is not
    expect(d.lowOverlap).toBe(false);
    expect(d.overlap).toBeGreaterThanOrEqual(0.9);
    // Every Sifra word appears in the Bavli line, so the Sifra side has nothing to highlight...
    expect(uniqueWords(d.b)).toEqual([]);
    // ...its bracketed marker [ח] and the dash are ignored, not counted as differences
    expect(d.b[0]!.tokens.some((t) => t.raw === '[ח]' && t.norm === '')).toBe(true);
    // ...and the quoted verse is shared while the Gemara's own words are marked as Bavli-only
    const bavliUnique = uniqueWords(d.a);
    expect(bavliUnique).not.toContain('הַשֶּׁמֶשׁ');
    expect(bavliUnique.length).toBeGreaterThan(5);
    // highlights point at the original vocalized words (nikud kept)
    expect(bavliUnique.every((w) => sifra.a.join(' ').includes(w))).toBe(true);
  });

  it('compares the multi-line Mishnah of Berakhot 2a:1-5 with Yerushalmi Berakhot 1:1:1', () => {
    expect(mishnah.a).toHaveLength(5);
    const d = diffHebrewLines(mishnah.a, mishnah.b);
    expect(d.lowOverlap).toBe(false);
    expect(d.overlap).toBeGreaterThan(0.8);
    // marks come back per line, one flag per token
    expect(d.a).toHaveLength(5);
    d.a.forEach((l) => expect(l.unique).toHaveLength(l.tokens.length));
    // shared opening words stay clean on both sides
    expect(uniqueWords(d.a)).not.toContain('מֵאֵימָתַי');
    expect(uniqueWords(d.b).some((w) => normalizeHebrewWord(w) === 'מאימתי')).toBe(false);
    // known textual variants are marked: Bavli לֶאֱכוֹל vs Yerushalmi לוֹכַל
    expect(uniqueWords(d.a)).toContain('לֶאֱכוֹל');
    expect(uniqueWords(d.b)).toContain('לוֹכַל');
    // most words are shared, so highlights stay a minority
    const a = d.a.flatMap((l) => l.unique);
    expect(a.filter(Boolean).length / a.length).toBeLessThan(0.25);
  });

  it('preserves plene/defective spelling differences in Berakhot 3b:10-11 vs Tosefta Berakhot 1:3 while matching shared phrases (D-039)', () => {
    // Under D-039, reader diff intentionally highlights orthographic/plene-defective variants
    // (הָאַשְׁמֹרֶת vs האשמורת) while keeping foldMatres intact in normalizeHebrewWord for offline scoring.
    const norms = (lines: string[]) => lines.flatMap(tokenizeWords).map((t) => t.raw);
    const bavli = norms(tosefta.a).find((w) => normalizeHebrewWord(w) === normalizeHebrewWord('הָאַשְׁמֹרֶת'));
    const tos = norms(tosefta.b).find((w) => normalizeHebrewWord(w) === normalizeHebrewWord('האשמורת'));
    expect(bavli).toMatch(/[\u05B0-\u05C2]/); // vocalized, defective (no vav) in the Bavli
    expect(bavli!.replace(/[\u0591-\u05C7]/g, '')).toBe('האשמרת');
    expect(tos).toBe('האשמורת'); // unvocalized, plene in the Tosefta
    const d = diffHebrewLines(tosefta.a, tosefta.b);
    expect(d.lowOverlap).toBe(false);
    expect(uniqueWords(d.a)).toContain(bavli);
    expect(uniqueWords(d.b)).toContain(tos);
    // Shared running phrases across both split segments (3b:10 + 3b:11) match cleanly
    const bavliUnique = uniqueWords(d.a).map(normalizeDiffWord);
    for (const w of ['ארבע', 'משמרות', 'הוי', 'הלילה', 'לפניה', 'ולאחריה']) {
      expect(bavliUnique).not.toContain(normalizeDiffWord(w));
    }
  });

  it('flags a thematic parallel (Berakhot 13b:1-29 vs Yerushalmi 2:3:4) as low overlap and highlights nothing', () => {
    const d = diffHebrewLines(thematic.a, thematic.b);
    // Plain LCS finds plenty of scattered common words (את, אמר, רבי...) — chance, not text reuse.
    expect(d.common / Math.min(d.wordsA, d.wordsB)).toBeGreaterThan(LOW_OVERLAP_THRESHOLD);
    // Verbal (phrase) overlap is low, so the guard kicks in.
    expect(d.overlap).toBeLessThan(LOW_OVERLAP_THRESHOLD);
    expect(d.lowOverlap).toBe(true);
    expect(uniqueWords(d.a)).toEqual([]);
    expect(uniqueWords(d.b)).toEqual([]);
  });

  it('treats word-order-shuffled text as low overlap, but identical text as full overlap', () => {
    const words = mishnah.a.join(' ').split(/\s+/);
    const shuffled = [...words].sort((x, y) => normalizeHebrewWord(x).localeCompare(normalizeHebrewWord(y)));
    expect(diffHebrewLines([words.join(' ')], [shuffled.join(' ')]).lowOverlap).toBe(true);
    const same = diffHebrewLines(mishnah.a, mishnah.a);
    expect(same.overlap).toBe(1);
    expect(uniqueWords(same.a)).toEqual([]);
  });

  it('handles empty passages without highlighting anything', () => {
    const d = diffHebrewLines([], ['שְׁמַע יִשְׂרָאֵל']);
    expect(d.overlap).toBe(0);
    expect(d.lowOverlap).toBe(true);
    expect(uniqueWords(d.b)).toEqual([]);
  });
});

describe('D-039: phrase-anchored alignment, leading-waw equivalence & local transposition', () => {
  const MK_7B_6 =
    'רַבִּי יוֹסֵי בְּרַבִּי יְהוּדָה אוֹמֵר: שִׁבְעָה יְמֵי סְפִירוֹ, קַל וָחוֹמֶר לִימֵי חִלּוּטוֹ.';
  const MK_7B_7 =
    'וְאָמַר רַבִּי חִיָּיא, דַּנְתִּי לִפְנֵי רַבִּי: לִימַּדְתָּנוּ רַבֵּינוּ, יוֹתָם לֹא הָיָה לוֹ לְעוּזִּיָּהוּ אֶלָּא בִּימֵי חִלּוּטוֹ, אָמַר לוֹ: אַף אֲנִי כָּךְ אָמַרְתִּי.';
  const TOS_NEGAIM_8_7 =
    'מצורע מותר בתשמיש המטה במי גמרו ואסור בימי ספרו רבי יוסי ברבי יהודה אומר אף בימי ספרו אסור ק"ו בימי גמרו. אמר רבי חייא אמרתי לפני רבי שלא היה לו יותם לעוזיה אלא בימי חלוטו אמר לו אף אני כך אמרתי.';

  it('treats leading conjunction ו- as equivalent on identical stems while preserving spelling variants and non-ו prefixes', () => {
    expect(diffTokensMatch(normalizeDiffWord('וְרַבִּי'), normalizeDiffWord('רבי'))).toBe(true);
    expect(diffTokensMatch(normalizeDiffWord('וְאָמַר'), normalizeDiffWord('אמר'))).toBe(true);
    expect(diffTokensMatch(normalizeDiffWord('וורבי'), normalizeDiffWord('ורבי'))).toBe(true);
    expect(diffTokensMatch(normalizeDiffWord('וּוָתִיקִין'), normalizeDiffWord('ותיקין'))).toBe(true);

    // Genuine orthographic/spelling variants MUST remain distinct
    expect(diffTokensMatch(normalizeDiffWord('לְעוּזִּיָּהוּ'), normalizeDiffWord('לעוזיה'))).toBe(false);
    expect(diffTokensMatch(normalizeDiffWord('סְפִירוֹ'), normalizeDiffWord('ספרו'))).toBe(false);
    expect(diffTokensMatch(normalizeDiffWord('חִיָּיא'), normalizeDiffWord('חיא'))).toBe(false);
    expect(diffTokensMatch(normalizeDiffWord('דבריהם'), normalizeDiffWord('דבריהן'))).toBe(false);

    // Non-ו prefixes and 1-letter stems MUST remain distinct
    expect(diffTokensMatch(normalizeDiffWord('שלא'), normalizeDiffWord('לא'))).toBe(false);
    expect(diffTokensMatch(normalizeDiffWord('דאמר'), normalizeDiffWord('אמר'))).toBe(false);
    expect(diffTokensMatch(normalizeDiffWord('באמר'), normalizeDiffWord('אמר'))).toBe(false);
    expect(diffTokensMatch(normalizeDiffWord('וכ'), normalizeDiffWord('כ'))).toBe(false);
  });

  it('aligns Moed Katan 7b:7 vs Tosefta Negaim 8:7 cleanly without stealing רבי or flagging transposed יותם', () => {
    const d = diffHebrewLines([MK_7B_7], [TOS_NEGAIM_8_7]);
    expect(d.lowOverlap).toBe(false);

    const aLine = d.a[0]!;
    const bLine = d.b[0]!;
    const aUnique = uniqueWords(d.a).map(normalizeDiffWord);
    const bUnique = uniqueWords(d.b).map(normalizeDiffWord);

    // 1. "וְאָמַר רַבִּי חִיָּיא" <-> "אמר רבי חייא" all match cleanly (0 highlights)
    expect(aLine.unique.slice(0, 3)).toEqual([false, false, false]);
    const bAmarRabiChiyaIdx = bLine.tokens.findIndex(
      (t, i) =>
        normalizeDiffWord(t.raw) === 'אמר' &&
        normalizeDiffWord(bLine.tokens[i + 1]?.raw ?? '') === 'רבי' &&
        normalizeDiffWord(bLine.tokens[i + 2]?.raw ?? '') === 'חייא',
    );
    expect(bAmarRabiChiyaIdx).toBeGreaterThan(10);
    expect(bLine.unique.slice(bAmarRabiChiyaIdx, bAmarRabiChiyaIdx + 3)).toEqual([false, false, false]);

    // 2. Tosefta's entire unmatched opening (including "רבי יוסי ברבי יהודה אומר") stays 100% highlighted
    expect(bLine.unique.slice(0, bAmarRabiChiyaIdx).every(Boolean)).toBe(true);

    // 3. Genuine spelling and non-ו prefix variants ARE highlighted on both sides
    expect(aUnique).toContain(normalizeDiffWord('לעוזיהו'));
    expect(bUnique).toContain(normalizeDiffWord('לעוזיה'));
    expect(aUnique).toContain(normalizeDiffWord('לא'));
    expect(bUnique).toContain(normalizeDiffWord('שלא'));
    expect(aUnique).toContain(normalizeDiffWord('דנתי'));
    expect(aUnique).toContain(normalizeDiffWord('לימדתנו'));
    expect(aUnique).toContain(normalizeDiffWord('רבינו'));
    // Tosefta's "אמרתי" right after "אמר רבי חייא" is unique, while closing "אף אני כך אמרתי" is shared
    expect(bLine.unique[bAmarRabiChiyaIdx + 3]).toBe(true);
    expect(bLine.unique.slice(-9)).toEqual([false, false, false, false, false, false, false, false, false]);

    // 4. Locally transposed "יוֹתָם" <-> "יותם" is paired (NOT highlighted on either side)
    expect(aUnique).not.toContain(normalizeDiffWord('יותם'));
    expect(bUnique).not.toContain(normalizeDiffWord('יותם'));
  });

  it('aligns Moed Katan 7b:6-7 vs Tosefta Negaim 8:7 while highlighting ספירו vs ספרו', () => {
    const d = diffHebrewLines([MK_7B_6, MK_7B_7], [TOS_NEGAIM_8_7]);
    expect(d.lowOverlap).toBe(false);

    // First 5 words of 7b:6 ("רַבִּי יוֹסֵי בְּרַבִּי יְהוּדָה אוֹמֵר") match cleanly
    expect(d.a[0]!.unique.slice(0, 5)).toEqual([false, false, false, false, false]);
    // Orthographic variant סְפִירוֹ vs ספרו stays highlighted on both sides
    expect(uniqueWords(d.a).map(normalizeDiffWord)).toContain(normalizeDiffWord('ספירו'));
    expect(uniqueWords(d.b).map(normalizeDiffWord)).toContain(normalizeDiffWord('ספרו'));
    // Transposed יותם and phrase ואמר רבי חייא stay clean
    expect(uniqueWords(d.a).map(normalizeDiffWord)).not.toContain(normalizeDiffWord('יותם'));
    expect(d.a[1]!.unique.slice(0, 3)).toEqual([false, false, false]);
  });

  it('prevents isolated singleton stop-words (רבי / אמר) from punching holes across large unmatched gaps', () => {
    const a = 'רבי שמעון פותח בשאלה חדשה לגמרי בענין אחר אמר רבי חייא לפני רבי אלא בימי חלוטו';
    const b = 'פתיחה שונה לגמרי רבי אלעזר חולק בדבר נוסף שאינו קשור אמר רבי חייא לפני רבי אלא בימי חלוטו';
    const aNorms = tokenizeWords(a).map((t) => normalizeDiffWord(t.raw));
    const bNorms = tokenizeWords(b).map((t) => normalizeDiffWord(t.raw));
    const aligned = alignDiffTokens(aNorms, bNorms);

    // The stray opening "רבי" (index 0 in A, index 3 in B) is ≥ 6 tokens before "אמר רבי חייא" -> unmatched!
    expect(aligned.aMatched[0]).toBe(false);
    expect(aligned.bMatched[3]).toBe(false);
    // The real shared phrase "אמר רבי חייא לפני רבי אלא בימי חלוטו" matches completely
    expect(aligned.aMatched.slice(-8).every(Boolean)).toBe(true);
    expect(aligned.bMatched.slice(-8).every(Boolean)).toBe(true);
  });
});
