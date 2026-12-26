// Milestone 1 acceptance tests for the build-time data pipeline.
// Written against SPEC.md §4/§6 and DECISIONS.md D-010…D-016, using the real raw/ snapshot.

import { join, resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

import { cleanText, plainText } from '../scripts/cleanText';
import { type BuildResult, PINNED_EDITIONS, buildData, serialize } from '../scripts/build-berakhot-data';
import { RawStore } from '../scripts/rawStore';
import {
  type TalmudCorpus,
  capToFirstSection,
  parallelId,
  parseTalmudRef,
  sefariaUrl,
  splitIntoPieces,
} from '../scripts/refs';
import { MIDRASH_BLOCKLIST } from '../scripts/strategies/midrashStrategy';
import { parseToseftaRef } from '../scripts/strategies/toseftaStrategy';
import { MANIFEST_FILE, snippetFile } from '../src/core/paths';
import type { DataManifest, ExternalSnippet, ParallelEntry, Section } from '../src/core/types';

const RAW = resolve(__dirname, '..', 'raw');
const ALLOWED_TAGS = new Set(['b', 'i', 'em', 'strong', 'br']);

let result: BuildResult;
let fetchSpy: ReturnType<typeof vi.fn>;

beforeAll(() => {
  // Milestone 1 must be offline: any network call fails the build.
  fetchSpy = vi.fn(() => {
    throw new Error('Network access is not allowed in the data build');
  });
  vi.stubGlobal('fetch', fetchSpy);
  result = buildData({ rawDir: RAW });
});
afterAll(() => vi.unstubAllGlobals());

const allSections = (): Section[] => [...result.sections.bavli, ...result.sections.yerushalmi];
/**
 * Bavli <-> Yerushalmi entries inside Berakhot. Mesoret HaShas (Bavli <-> Bavli, D-026) has its own boundary tests in
 * phase2.test.ts; curated entries that point at another tractate's Bavli ('bavli-other' with a static snippet: Yefeh
 * Einayim on live Shabbat, D-048) are checked, with their live reverse entries, in liveYefehEinayim.test.ts, and those that
 * point at another Yerushalmi tractate ('yerushalmi-other', D-088) in jtCrossPairs.test.ts.
 */
const talmudEntries = (): ParallelEntry[] =>
  result.entries.filter(
    (e) =>
      (e.category === 'direct-talmud' || e.category === 'shared-mishnah') &&
      e.provenance !== 'mesorat-hashas' &&
      e.targetRef.corpus !== 'bavli-other' &&
      e.targetRef.corpus !== 'yerushalmi-other',
  );

// ---------------------------------------------------------------- text cleaning (D-012)

describe('cleanText', () => {
  it('deletes footnote markers together with footnote bodies, including nested markup', () => {
    const raw =
      'their <i>Terumah</i><sup class="footnote-marker">3</sup><i class="footnote"><i>Terumah</i>, the heave (<a class="refLink" data-ref="Numbers 18:12" href="/Numbers.18.12"><i>Num.</i> 18:12</a>).</i> until';
    expect(cleanText(raw)).toBe('their <i>Terumah</i> until');
  });

  it('deletes an unclassed <sup>*</sup> marker that precedes a footnote body', () => {
    expect(cleanText('place of burning.<sup>*</sup><i class="footnote">Cf. Sot. 3:6</i> And')).toBe('place of burning. And');
  });

  it('keeps a superscript letter that is part of a word (no footnote follows)', () => {
    expect(cleanText('says <i>m</i><sup class="footnote-marker">e</sup><i>‘abb</i><sup>e</sup><i>rin.</i>')).toBe(
      'says <i>m</i>e<i>‘abb</i>e<i>rin.</i>',
    );
  });

  it('removes empty Vilna/Venice overlay and Lieberman variant markers', () => {
    expect(cleanText('<i data-overlay="Vilna Pages" data-value="1a"></i>מֵאֵימָתַי')).toBe('מֵאֵימָתַי');
    expect(cleanText('האוכל <i data-commentator="Variants" data-label="א" data-order="1"></i>תאנים')).toBe('האוכל תאנים');
  });

  it('keeps editorial angle brackets as literal text instead of parsing them as tags', () => {
    expect(cleanText('Likewise <all> the living')).toBe('Likewise &lt;all&gt; the living');
    expect(cleanText('above <as it is written in <i>VaYikra Rabba</i>>')).toBe(
      'above &lt;as it is written in <i>VaYikra Rabba</i>&gt;',
    );
  });

  it('repairs the Davidson "<strong>MISHNA:<strong>" typo', () => {
    expect(cleanText('<strong>MISHNA:<strong> One who sees')).toBe('<strong>MISHNA:</strong> One who sees');
  });

  it('unwraps presentation tags but keeps their text', () => {
    expect(cleanText('<big><strong>מַתְנִי׳</strong></big> בֵּית')).toBe('<strong>מַתְנִי׳</strong> בֵּית');
    expect(cleanText('הַכָּתוּב <small>(תהלים לו, ז)</small>: מִשְׁפָּטֶיךָ')).toBe('הַכָּתוּב (תהלים לו, ז): מִשְׁפָּטֶיךָ');
    expect(cleanText('<span class="gemarra-regular">One</span> who')).toBe('One who');
  });

  it('returns empty string for null/blank input', () => {
    expect(cleanText(null)).toBe('');
    expect(cleanText('   ')).toBe('');
  });
});

// ---------------------------------------------------------------- reference parsing (D-008, D-016)

describe('reference parsing', () => {
  let bavli: TalmudCorpus;
  let yer: TalmudCorpus;
  beforeAll(() => {
    const corp = (talmud: 'bavli' | 'yerushalmi', secs: Section[]): TalmudCorpus => ({
      talmud,
      book: talmud === 'bavli' ? 'Berakhot' : 'Jerusalem Talmud Berakhot',
      order: secs.map((s) => s.sectionId),
      lengths: new Map(secs.map((s) => [s.sectionId, s.segments.length])),
    });
    bavli = corp('bavli', result.sections.bavli);
    yer = corp('yerushalmi', result.sections.yerushalmi);
  });

  it('parses single lines and same-section ranges', () => {
    expect(splitIntoPieces(bavli, parseTalmudRef(bavli, 'Berakhot 2a:1-5')!).map((p) => p.canonicalRef)).toEqual(['Berakhot 2a:1-5']);
    expect(splitIntoPieces(yer, parseTalmudRef(yer, 'Jerusalem Talmud Berakhot 1:1:1')!).map((p) => p.canonicalRef)).toEqual([
      'Jerusalem Talmud Berakhot 1:1:1',
    ]);
  });

  it('splits a cross-amud range into per-section pieces and caps targets to the first section', () => {
    const span = parseTalmudRef(bavli, 'Berakhot 20a:10-20b:1')!;
    const len20a = bavli.lengths.get('20a')!;
    const pieces = splitIntoPieces(bavli, span);
    expect(pieces.map((p) => [p.sectionId, p.startSegment, p.endSegment])).toEqual([['20a', 10, len20a], ['20b', 1, 1]]);
    expect(capToFirstSection(bavli, span)).toEqual(pieces[0]);
  });

  it('splits a Yerushalmi range spanning several halakhot ("7:1:1-4:1")', () => {
    const pieces = splitIntoPieces(yer, parseTalmudRef(yer, 'Jerusalem Talmud Berakhot 7:1:1-4:1')!);
    expect(pieces.map((p) => p.sectionId)).toEqual(['7:1', '7:2', '7:3', '7:4']);
    expect(pieces.at(-1)!.canonicalRef).toBe('Jerusalem Talmud Berakhot 7:4:1');
  });

  it('parses whole-daf refs ("Berakhot 30" = 30a + 30b)', () => {
    expect(splitIntoPieces(bavli, parseTalmudRef(bavli, 'Berakhot 30')!).map((p) => p.sectionId)).toEqual(['30a', '30b']);
  });

  it('rejects refs outside the corpus or past the end of a section', () => {
    expect(parseTalmudRef(bavli, 'Shabbat 2a:1')).toBeNull();
    expect(parseTalmudRef(bavli, 'Berakhot 32a:73')).toBeNull(); // a real out-of-range Sefaria anchor
  });

  it('builds Sefaria URLs and URL-safe ids', () => {
    expect(sefariaUrl('Berakhot 2a:1-5')).toBe('https://www.sefaria.org/Berakhot.2a.1-5');
    expect(sefariaUrl('Sifra, Emor, Chapter 4 8')).toBe('https://www.sefaria.org/Sifra,_Emor,_Chapter_4.8');
    const a = splitIntoPieces(bavli, parseTalmudRef(bavli, 'Berakhot 2a:1-5')!)[0]!;
    const b = splitIntoPieces(yer, parseTalmudRef(yer, 'Jerusalem Talmud Berakhot 1:1:1')!)[0]!;
    expect(parallelId(a, b)).toBe('p-b-2a.1_5--y-1.1.1');
  });

  it('normalizes Tosefta tractate names across editions', () => {
    expect(parseToseftaRef("Tosefta Ta'anit 2:4")!.tractate).toBe(parseToseftaRef('Tosefta Taanit (Lieberman) 2:4')!.tractate);
  });
});

// ---------------------------------------------------------------- sections & text

describe('per-section texts', () => {
  it('builds every Bavli amud (2a–64a) and every Yerushalmi halakha from the data', () => {
    expect(result.sections.bavli.length).toBe(125);
    expect(result.sections.bavli[0]!.sectionId).toBe('2a');
    expect(result.sections.bavli.at(-1)!.sectionId).toBe('64a');
    expect(result.sections.yerushalmi.length).toBe(58);
    expect(result.sections.yerushalmi[0]!.sectionId).toBe('1:1');
  });

  it('chains Prev/Next section ids in reading order', () => {
    for (const secs of [result.sections.bavli, result.sections.yerushalmi]) {
      secs.forEach((s, i) => {
        expect(s.prevSectionId).toBe(secs[i - 1]?.sectionId ?? null);
        expect(s.nextSectionId).toBe(secs[i + 1]?.sectionId ?? null);
      });
    }
  });

  it('pins the four editions with their licenses (D-010)', () => {
    for (const s of result.sections.bavli) expect(s.editions).toEqual(PINNED_EDITIONS.bavli);
    for (const s of result.sections.yerushalmi) expect(s.editions).toEqual(PINNED_EDITIONS.yerushalmi);
  });

  it('marks exactly the 9 chapter-ending Hadran lines and aligns them (D-015)', () => {
    const hadran = result.sections.bavli.flatMap((s) => s.segments).filter((g) => g.kind === 'hadran');
    expect(hadran.length).toBe(9);
    for (const id of ['Berakhot 34b:32', 'Berakhot 53b:33', 'Berakhot 64a:15', 'Berakhot 13a:15']) {
      expect(hadran.map((h) => h.id)).toContain(id);
    }
    for (const h of hadran) expect(h.en).toBeNull();
  });

  it('has English for every non-Hadran line on both sides (Hebrew/English parity)', () => {
    for (const g of allSections().flatMap((s) => s.segments)) {
      if (g.kind === 'text') expect(g.en, g.id).not.toBeNull();
    }
  });

  it('keeps Sefaria segment numbering (ids match index)', () => {
    for (const s of allSections()) {
      s.segments.forEach((g, i) => {
        expect(g.index).toBe(i + 1);
        expect(g.id.endsWith(`${s.sectionId}:${i + 1}`)).toBe(true);
      });
    }
  });

  it('leaks no footnote text from any raw English source (Yerushalmi, Midrash, other tractates) into any output', () => {
    // Collect the opening words of every footnote body in the raw snapshot …
    // Independent of cleanText: remove footnote bodies with a simple <i>-depth scan.
    const withoutFootnotes = (t: string): string => {
      let out = '';
      let i = 0;
      while (i < t.length) {
        const start = t.indexOf('<i class="footnote">', i);
        if (start < 0) return out + t.slice(i);
        out += t.slice(i, start);
        let depth = 0;
        const tags = /<(\/?)i\b[^>]*>/g;
        tags.lastIndex = start;
        let m: RegExpExecArray | null;
        while ((m = tags.exec(t))) {
          depth += m[1] ? -1 : 1;
          if (depth === 0) break;
        }
        i = m ? tags.lastIndex : t.length;
      }
      return out;
    };
    const raw = new RawStore(RAW);
    const notes = new Set<string>();
    const mainText: string[] = [];
    const collect = (t: unknown): void => {
      if (Array.isArray(t)) return t.forEach(collect);
      if (typeof t !== 'string') return;
      mainText.push(plainText(withoutFootnotes(t)));
      for (const m of t.matchAll(/<i class="footnote">([\s\S]{0,400}?)<\/i>/g)) {
        const words = plainText(m[1]!.replace(/<[^>]+>/g, ' '));
        if (words.length >= 30) notes.add(words.slice(0, 30));
      }
    };
    // Every English source the output draws on: the snapshot, plus the Phase 2 caches (D-026) — Midrash sections
    // fetched for Yefeh Einayim and the William Davidson English of other tractates. Their body text belongs in
    // the "main text" pool (e.g. Niddah 66a's body uses the same words as a Vayikra Rabbah footnote).
    for (const dir of ['texts/yerushalmi', 'texts/midrash', 'ye-cache/texts', 'mh-cache']) {
      for (const f of raw.list(dir)) {
        if (f.endsWith('.error.json')) continue;
        for (const v of raw.json<{ versions: { language: string; text: unknown }[] }>(`${dir}/${f}`).versions) {
          if (v.language === 'en') collect(v.text);
        }
      }
    }
    // Footnotes that quote words also present in the main text are legitimately in the output — skip those.
    // One pass over every word start, looking up the next 30 characters (fast set lookups, no repeated scans).
    const openingsFound = (text: string, keys: Set<string>): Set<string> => {
      const found = new Set<string>();
      for (let p = 0; p < text.length; p++) {
        if (p > 0 && text[p - 1] !== ' ') continue;
        const k = text.slice(p, p + 30);
        if (keys.has(k)) found.add(k);
      }
      return found;
    };
    for (const n of openingsFound(mainText.join(' \n '), notes)) notes.delete(n);
    expect(notes.size).toBeGreaterThan(1000);
    // … and make sure none of them appears in the built English text.
    const out = [
      ...result.sections.yerushalmi.flatMap((s) => s.segments.map((g) => g.en ?? '')),
      ...result.snippets.flatMap((s) => [...s.segments, s.prevContext, s.nextContext].map((g) => g?.en ?? '')),
    ]
      .map(plainText)
      .join(' \n ');
    const leaked = [...openingsFound(out, notes)];
    expect(leaked.slice(0, 5), `${leaked.length} footnotes leaked`).toEqual([]);
  });

  it('emits only allow-listed tags and no footnote or overlay text in any file', () => {
    for (const [path, data] of result.files) {
      const json = JSON.stringify(data);
      expect(json, path).not.toMatch(/footnote|data-overlay|data-commentator|refLink/);
      for (const m of json.matchAll(/<\/?([a-zA-Z]+)[^>]*>/g)) expect(ALLOWED_TAGS.has(m[1]!.toLowerCase()), `${path}: <${m[1]}>`).toBe(true);
    }
  });
});

// ---------------------------------------------------------------- Shared Mishnah (D-011, D-014, D-016)

describe('Shared Mishnah', () => {
  it('covers all 57 mishnayot on both sides via Sefaria links', () => {
    expect(result.counts['sharedMishnah.mishnayot']).toBe(57);
    expect(result.counts['sharedMishnah.withBavli']).toBe(57);
    expect(result.counts['sharedMishnah.withYerushalmi']).toBe(57);
    expect(result.counts['sharedMishnah.withBoth']).toBe(57);
  });

  it('drops the 6 distinct chapter-level Mishnah refs (wherever they occur)', () => {
    expect(result.counts['sharedMishnah.droppedChapterLevelRefs']).toBe(6);
    expect(result.counts['sharedMishnah.droppedChapterLevelLinks']).toBeGreaterThanOrEqual(6);
  });

  it('marks the "משנה:" line of every Yerushalmi halakha as Mishnah — and nothing else', () => {
    for (const s of result.sections.yerushalmi) {
      expect(s.segments[0]!.isMishnah, s.sectionId).toBe(true);
      expect(s.segments.slice(1).some((g) => g.isMishnah), s.sectionId).toBe(false);
    }
  });

  it('does not mark Gemara lines that merely quote the Mishnah (e.g. JT 1:2:9)', () => {
    const seg = result.sections.yerushalmi.find((s) => s.sectionId === '1:2')!.segments[8]!;
    expect(seg.isMishnah).toBe(false);
  });

  it('marks the Bavli Mishnah from primary "mishnah in talmud" anchors (Berakhot 2a:1-5)', () => {
    const s = result.sections.bavli[0]!;
    expect(s.segments.slice(0, 5).every((g) => g.isMishnah)).toBe(true);
  });

  it('pairs Berakhot 2a:1-5 with JT 1:1:1 in both directions', () => {
    const fwd = result.entries.find((e) => e.id === 'p-b-2a.1_5--y-1.1.1');
    expect(fwd?.category).toBe('shared-mishnah');
    expect(fwd?.note).toBe('Mishnah Berakhot 1:1');
    expect(result.entries.some((e) => e.id === fwd!.reverseId)).toBe(true);
  });
});

// ---------------------------------------------------------------- Direct Talmud & boundaries

describe('Direct Talmud links and Berakhot boundary', () => {
  it('keeps all 393 direct pairs, including blank link types (D-014)', () => {
    expect(result.counts['direct.pairs']).toBe(393);
    expect(result.entries.some((e) => e.sources.includes('direct-talmud') && e.linkTypes.includes(''))).toBe(true);
  });

  it('every Talmud-to-Talmud entry has both ends in Berakhot and a resolvable reverse entry', () => {
    const ids = new Set(result.entries.map((e) => e.id));
    for (const e of talmudEntries()) {
      expect(['Berakhot', 'Jerusalem Talmud Berakhot']).toContain(e.sourceRef.book);
      expect(['Berakhot', 'Jerusalem Talmud Berakhot']).toContain(e.targetRef.book);
      expect(e.sourceRef.corpus).not.toBe(e.targetRef.corpus);
      expect(e.reverseId && ids.has(e.reverseId), e.id).toBe(true);
    }
  });

  it('every entry starts in Bavli or Yerushalmi Berakhot, inside section bounds', () => {
    const byKey = new Map(allSections().map((s) => [`${s.talmud}|${s.sectionId}`, s]));
    for (const e of result.entries) {
      const sec = byKey.get(`${e.sourceRef.corpus}|${e.sourceRef.sectionId}`);
      expect(sec, e.id).toBeDefined();
      expect(e.sourceRef.endSegment!).toBeLessThanOrEqual(sec!.segments.length);
    }
  });

  it('lets no commentary or halakhic code through', () => {
    const bad = /\b(Rashi|Tosafot|Pnei Moshe|Korban HaEdah|Mishneh Torah|Rambam|Shulchan Arukh|Minchat Bikkurim)\b/;
    for (const e of result.entries) expect(e.targetRef.book).not.toMatch(bad);
    expect(new Set(result.entries.map((e) => e.category))).toEqual(new Set(['shared-mishnah', 'direct-talmud', 'tosefta', 'midrash']));
  });

  it('drops parallels anchored only on a Hadran line, in both directions (D-015: Berakhot 13a:15)', () => {
    const byKey = new Map(allSections().map((s) => [`${s.talmud}|${s.sectionId}`, s]));
    const onlyHadran = (r: ParallelEntry['sourceRef']) => {
      const sec = byKey.get(`${r.corpus}|${r.sectionId}`);
      return !!sec && sec.segments.slice(r.startSegment! - 1, r.endSegment).every((g) => g.kind === 'hadran');
    };
    for (const e of result.entries) {
      expect(onlyHadran(e.sourceRef), e.id).toBe(false);
      if (e.targetRef.corpus === 'bavli' || e.targetRef.corpus === 'yerushalmi') expect(onlyHadran(e.targetRef), e.id).toBe(false);
    }
    expect(result.counts['entries.droppedHadranAnchored']).toBe(2);
  });

  it('merges identical source/target pairs found by several strategies into one entry', () => {
    const keys = result.entries.map((e) => `${e.sourceRef.canonicalRef}|${e.targetRef.canonicalRef}`);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('writes a parallel index for every section, matching its entries', () => {
    for (const s of allSections()) {
      const file = result.files.get(`parallels/${s.talmud}-${s.sectionId.replace(':', '-')}.json`) as ParallelEntry[];
      expect(file, s.sectionId).toBeDefined();
      for (const e of file) expect(e.sourceRef.sectionId).toBe(s.sectionId);
    }
  });
});

// ---------------------------------------------------------------- Tosefta & Midrash (D-003, D-014, D-016)

describe('Tosefta and Midrash companions', () => {
  const snippetsById = () => new Map(result.snippets.map((s) => [s.snippetId, s]));

  it('prefers the standard Tosefta over Lieberman for the same line and chapter (e.g. Berakhot 8b:18)', () => {
    const targets = result.entries.filter((e) => e.sourceRef.canonicalRef.startsWith('Berakhot 8b:18') && e.category === 'tosefta').map((e) => e.targetRef.canonicalRef);
    expect(targets).toContain('Tosefta Berakhot 1:2');
    expect(targets.some((t) => t.includes('(Lieberman) 1:'))).toBe(false);
  });

  it('never keeps both editions for the same source line, tractate and chapter', () => {
    const groups = new Map<string, Set<boolean>>();
    for (const e of result.entries.filter((x) => x.category === 'tosefta')) {
      const k = parseToseftaRef(e.targetRef.canonicalRef);
      if (!k) continue;
      const g = `${e.sourceRef.book} ${e.sourceRef.sectionId}:${e.sourceRef.startSegment}|${k.tractate}|${k.chapter}`;
      groups.set(g, (groups.get(g) ?? new Set()).add(k.lieberman));
    }
    for (const [g, eds] of groups) expect(eds.size, g).toBe(1);
  });

  it('keeps Lieberman when it is the only Tosefta link (Yerushalmi side)', () => {
    expect(result.entries.some((e) => e.sourceRef.corpus === 'yerushalmi' && e.targetRef.book === 'Tosefta Berakhot (Lieberman)')).toBe(true);
  });

  // Spelled out here (D-014, D-016) rather than imported, so editing the code's list cannot silently pass.
  const EXPECTED_BLOCKLIST = [
    'Learning to Read Midrash',
    'Ein Yaakov',
    'Ein Yaakov (Glick Edition)',
    'Midrash Lekach Tov',
    'Midrash Sekhel Tov',
    'Otzar Midrashim',
  ];

  it('excludes every blocklisted non-Chazal collection, including Otzar Midrashim', () => {
    expect([...MIDRASH_BLOCKLIST].sort()).toEqual([...EXPECTED_BLOCKLIST].sort());
    for (const e of result.entries) expect(EXPECTED_BLOCKLIST, e.id).not.toContain(e.targetRef.book);
    for (const s of result.snippets) expect(EXPECTED_BLOCKLIST, s.snippetId).not.toContain(s.collection);
    expect(result.counts['midrash.droppedBlocklist']).toBe(145);
  });

  it('never uses the Google Translate English version', () => {
    for (const s of result.snippets) expect(s.editions.en?.versionTitle).not.toBe('Google Translate');
  });

  it('drops the 5 targets that resolve to empty Hebrew', () => {
    for (const ref of ['Tosefta Zavim 1:12', 'Tosefta Zavim 1:13', 'Tosefta Menachot 6:24', 'Tosefta Menachot 6:25', 'Sifrei Devarim 41:27']) {
      expect(result.snippets.some((s) => s.segments.some((g) => g.ref === ref))).toBe(false);
    }
    for (const s of result.snippets) for (const g of s.segments) expect(plainText(g.he), g.ref).not.toBe('');
  });

  it('caps the 2 cross-section Midrash ranges at the end of their first section', () => {
    const capped = result.snippets.filter((s) => s.snippetId.startsWith('Bamidbar Rabbah 8:9') || s.snippetId.startsWith('Sifrei Bamidbar 72:1'));
    expect(capped.length).toBe(2);
    for (const s of capped) for (const g of s.segments) expect(g.ref.startsWith(s.snippetId.replace(/:\d+(-\d+)?$/, ''))).toBe(true);
  });

  it('gives each snippet at most 1 context line on each side, inside the same section', () => {
    const sectionOf = new Map(result.entries.filter((e) => e.snippetId).map((e) => [e.snippetId!, e.targetRef.sectionId]));
    for (const s of result.snippets) {
      const section = sectionOf.get(s.snippetId)!;
      for (const g of s.segments) expect(g.ref === section || g.ref.startsWith(`${section}:`), g.ref).toBe(true);
      for (const c of [s.prevContext, s.nextContext]) if (c) expect(c.ref.startsWith(`${section}:`), c.ref).toBe(true);
    }
  });

  it('truncates long whole-section targets to 3 lines and flags them (D-016)', () => {
    // Other-tractate Bavli spans (D-026) are a few lines by construction and always shown whole.
    const long = result.snippets.filter((s) => s.totalSegments > 5 && s.corpus !== 'bavli-other' && s.corpus !== 'yerushalmi-other');
    expect(long.length).toBeGreaterThan(0);
    for (const s of long) {
      expect(s.truncated).toBe(true);
      expect(s.segments.length).toBe(3);
    }
  });

  it('every companion entry points to a written snippet with a "Continue on Sefaria" URL', () => {
    const byId = snippetsById();
    for (const e of result.entries.filter((x) => x.category === 'tosefta' || x.category === 'midrash')) {
      const s = byId.get(e.snippetId!) as ExternalSnippet;
      expect(s, e.id).toBeDefined();
      expect(result.files.has(snippetFile(s.snippetId))).toBe(true);
      expect(s.sefariaUrl).toMatch(/^https:\/\/www\.sefaria\.org\//);
    }
  });
});

// ---------------------------------------------------------------- manifest & reproducibility

describe('manifest and reproducibility', () => {
  it('copies every received companion edition and license from raw/snapshot-manifest.json', () => {
    const manifest = result.files.get(MANIFEST_FILE) as DataManifest;
    const snapshot = new RawStore(RAW).manifest();
    expect(Object.keys(manifest.companionEditions).sort()).toEqual(Object.keys(snapshot.companionEditions).sort());
    expect(manifest.companionEditions['Tosefta Berakhot (Lieberman)']!.hebrewEditions[0]!.license).toBe('CC-BY');
    expect(manifest.editions).toEqual(PINNED_EDITIONS);
    expect(manifest.snapshot.exportedAt).toBe(snapshot.finishedAt);
    expect(manifest.sections.bavli.length).toBe(125);
  });

  it('lists only editions actually used by kept snippets for the footer (D-018)', () => {
    const manifest = result.files.get(MANIFEST_FILE) as DataManifest;
    const used = manifest.usedCompanionEditions;
    // Other Bavli tractates use the William Davidson editions the footer already credits for Berakhot (D-026).
    const companions = result.snippets.filter((s) => s.corpus !== 'bavli-other' && s.corpus !== 'yerushalmi-other');
    expect(Object.keys(used).sort()).toEqual([...new Set(companions.map((s) => s.collection))].sort());
    for (const blocked of ['Otzar Midrashim', 'Ein Yaakov', 'Midrash Lekach Tov', 'Shabbat', 'Pesachim']) expect(used[blocked]).toBeUndefined();
    for (const s of companions) {
      if (s.editions.he) expect(used[s.collection]!.hebrewEditions.map((e) => e.versionTitle)).toContain(s.editions.he.versionTitle);
      if (s.editions.en) expect(used[s.collection]!.englishEditions.map((e) => e.versionTitle)).toContain(s.editions.en.versionTitle);
    }
  });

  it('reads only raw/ (no network calls)', () => {
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('is deterministic: a second build produces byte-identical files', () => {
    const again = buildData({ rawDir: RAW });
    expect([...again.files.keys()]).toEqual([...result.files.keys()]);
    for (const [path, data] of result.files) expect(serialize(again.files.get(path)), path).toBe(serialize(data));
  });

  it('fails with a clear error when the snapshot is missing', () => {
    expect(() => buildData({ rawDir: join(RAW, 'does-not-exist') })).toThrow(/raw\/ snapshot not found/);
  });
});
