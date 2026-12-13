// "Highlight differences" — Hebrew-aware word diff (D-020), tested against SPEC requirements and the
// real Berakhot data (in-memory build of raw/).

import { beforeAll, describe, expect, it } from 'vitest';

import {
  LOW_OVERLAP_THRESHOLD,
  foldMatres,
  diffHebrewLines,
  lcsMatch,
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
    thematic = await linesFor('bavli', '3b', 1, 32, 'p-b-3b.1_32--y-3.1.25');
    tosefta = await linesFor('bavli', '3b', 11, 11, 'p-b-3b.11--tosefta-berakhot-1.3');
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

  it('matches the verse across plene/defective spelling in Berakhot 3b:11 vs Tosefta Berakhot 1:3', () => {
    // compare through the normalizer: stored text may order combining marks differently
    const norms = (lines: string[]) => lines.flatMap(tokenizeWords).map((t) => t.raw);
    const bavli = norms(tosefta.a).find((w) => normalizeHebrewWord(w) === normalizeHebrewWord('הָאַשְׁמֹרֶת'));
    const tos = norms(tosefta.b).find((w) => normalizeHebrewWord(w) === normalizeHebrewWord('האשמורת'));
    expect(bavli).toMatch(/[\u05B0-\u05C2]/); // vocalized, defective (no vav) in the Bavli
    expect(bavli!.replace(/[\u0591-\u05C7]/g, '')).toBe('האשמרת');
    expect(tos).toBe('האשמורת'); // unvocalized, plene in the Tosefta
    const d = diffHebrewLines(tosefta.a, tosefta.b);
    expect(d.lowOverlap).toBe(false);
    expect(uniqueWords(d.a)).not.toContain(bavli);
    expect(uniqueWords(d.b)).not.toContain(tos);
    // the whole phrase אין תיכונה אלא שיש לפניה ולאחריה is shared, not just the verse
    const bavliUnique = uniqueWords(d.a).map(normalizeHebrewWord);
    for (const w of ['לפניה', 'ולאחריה']) expect(bavliUnique).not.toContain(normalizeHebrewWord(w));
  });

  it('flags a thematic parallel (Berakhot 3b:1-32 vs Yerushalmi 3:1:25) as low overlap and highlights nothing', () => {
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
