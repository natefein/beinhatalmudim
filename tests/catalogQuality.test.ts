// Automated regression invariants for D-034 (Cross-Catalog Data Quality & Segment-Alignment Remediation).
// Runs strictly offline against the in-memory build across all 33 catalog tractates.

import { describe, expect, it } from 'vitest';

import { TRACTATES, TRACTATE_META, type TractateId, isCuratedTractate, tractateIdForBookTitle } from '../src/app/tractates';
import { liveParallelsFile, parallelsFile, snippetFile } from '../src/core/paths';
import type { ExternalSnippet, ParallelEntry, Talmud } from '../src/core/types';
import { evaluateSpanExpansion } from '../scripts/lib/catalogRemediation';
import { parseToseftaRef } from '../scripts/strategies/toseftaStrategy';
import { builtFiles } from './helpers/inMemoryData';

const ANCHORED_COMPANION_REF_RE = /\s\d+(?:[ab])?(?::\d+)*(?:-[\d:]+[ab]?)?$/;

function tractateIdForYerushalmiBook(book: string): TractateId | null {
  for (const id of TRACTATES) {
    if (TRACTATE_META[id].yerushalmiBook === book) return id;
  }
  return null;
}

function parseToseftaDetail(ref: string): { tractate: string; lieberman: boolean; chapter: number; halakha: number | null } | null {
  const base = parseToseftaRef(ref);
  if (!base) return null;
  const hm = ref.match(/^Tosefta .+? (?:\(Lieberman\) )?\d+:(\d+)/);
  return { ...base, halakha: hm ? Number(hm[1]) : null };
}

describe('Cross-catalog data quality & segment alignment (D-034)', () => {
  const files = builtFiles();
  const entriesByFile = new Map<string, ParallelEntry[]>();
  const entryByFileAndId = new Map<string, Map<string, ParallelEntry>>();

  for (const [path, raw] of files) {
    if (!path.startsWith('parallels/') || !path.endsWith('.json')) continue;
    const list = JSON.parse(raw) as ParallelEntry[];
    entriesByFile.set(path, list);
    entryByFileAndId.set(path, new Map(list.map((e) => [e.id, e])));
  }

  it('maintains 100% bidirectional reverseId symmetry across all 48 tractates (including Eruvin 51b <-> JT 4:8:3)', () => {
    const missingReverse: string[] = [];
    const brokenReverse: string[] = [];

    for (const [file, list] of entriesByFile) {
      for (const e of list) {
        if (e.category !== 'direct-talmud' && e.category !== 'shared-mishnah') continue;
        const t = e.targetRef;
        let tgtTractate: TractateId | null = null;
        let tgtTalmud: Talmud = 'bavli';
        let tgtSection = t.sectionId;

        if (t.corpus === 'bavli') {
          tgtTractate = tractateIdForBookTitle(t.book);
          tgtTalmud = 'bavli';
        } else if (t.corpus === 'yerushalmi') {
          tgtTractate = tractateIdForYerushalmiBook(t.book);
          tgtTalmud = 'yerushalmi';
        } else if (t.corpus === 'yerushalmi-other') {
          tgtTractate = tractateIdForYerushalmiBook(t.book);
          tgtTalmud = 'yerushalmi';
          tgtSection = t.sectionId.split(' ').at(-1)!;
        } else if (t.corpus === 'bavli-other') {
          tgtTractate = tractateIdForBookTitle(t.book);
          tgtTalmud = 'bavli';
          tgtSection = t.sectionId.split(' ').at(-1)!;
        }
        if (!tgtTractate) continue;

        if (!e.reverseId) {
          missingReverse.push(`${file}:${e.id}`);
          continue;
        }
        const expectedTargetFile = isCuratedTractate(tgtTractate)
          ? parallelsFile(tgtTalmud, tgtSection)
          : liveParallelsFile(tgtTractate, tgtTalmud, tgtSection);
        const revEntry = entryByFileAndId.get(expectedTargetFile)?.get(e.reverseId);
        if (!revEntry) {
          brokenReverse.push(`${file}:${e.id} -> missing ${e.reverseId} in ${expectedTargetFile}`);
          continue;
        }
        if (revEntry.reverseId !== e.id) {
          // Only valid if revEntry points back to the first-section cap of the same multi-section source pair (D-016)
          const srcTractate =
            e.sourceRef.corpus === 'yerushalmi'
              ? tractateIdForYerushalmiBook(e.sourceRef.book)
              : tractateIdForBookTitle(e.sourceRef.book);
          // A 'bavli-other' target spells its section "Eruvin 47a"
          const capSection = revEntry.targetRef.sectionId.split(' ').at(-1)!;
          const capFile =
            srcTractate && !isCuratedTractate(srcTractate)
              ? liveParallelsFile(srcTractate, e.sourceRef.corpus as Talmud, capSection)
              : parallelsFile(e.sourceRef.corpus as Talmud, capSection);
          const capEntry = revEntry.reverseId ? entryByFileAndId.get(capFile)?.get(revEntry.reverseId) : undefined;
          if (!capEntry || capEntry.targetRef.canonicalRef !== e.targetRef.canonicalRef) {
            brokenReverse.push(`${file}:${e.id} -> ${e.reverseId} points back to ${revEntry.reverseId}`);
          }
        }
      }
    }

    expect(missingReverse).toEqual([]);
    expect(brokenReverse).toEqual([]);

    // Explicit regression check for the D-034 Eruvin 51b <-> JT Eruvin 4:8:3 merge collision
    const eruvin51b = entryByFileAndId
      .get(liveParallelsFile('eruvin', 'bavli', '51b'))
      ?.get('p-eruvin-51b.1_14--jerusalem-talmud-eruvin-4.8.3');
    const jt48 = entryByFileAndId
      .get(liveParallelsFile('eruvin', 'yerushalmi', '4:8'))
      ?.get('p-jerusalem-talmud-eruvin-4.8.3--eruvin-51b.1_14');
    expect(eruvin51b?.reverseId).toBe(jt48?.id);
    expect(jt48?.reverseId).toBe(eruvin51b?.id);
  });

  it('has 0 exact or ±1 adjacent Standard-vs-Lieberman Tosefta collisions across all 48 tractates', () => {
    const exactCollisions: string[] = [];
    const adjacentCollisions: string[] = [];

    for (const [file, list] of entriesByFile) {
      const tos = list
        .filter((e) => e.category === 'tosefta' && e.sourceRef.startSegment != null)
        .map((e) => ({ entry: e, detail: parseToseftaDetail(e.targetRef.canonicalRef), seg: e.sourceRef.startSegment! }))
        .filter((x): x is { entry: ParallelEntry; detail: NonNullable<ReturnType<typeof parseToseftaDetail>>; seg: number } => x.detail !== null);

      for (let i = 0; i < tos.length; i++) {
        for (let j = i + 1; j < tos.length; j++) {
          const a = tos[i]!;
          const b = tos[j]!;
          if (a.detail.lieberman === b.detail.lieberman) continue;
          if (a.detail.tractate !== b.detail.tractate || a.detail.chapter !== b.detail.chapter) continue;
          if (a.seg === b.seg && a.entry.sourceRef.endSegment === b.entry.sourceRef.endSegment) {
            exactCollisions.push(`${file} seg ${a.seg}: ${a.entry.targetRef.canonicalRef} vs ${b.entry.targetRef.canonicalRef}`);
          } else if (
            Math.abs(a.seg - b.seg) === 1 &&
            a.detail.halakha != null &&
            a.detail.halakha === b.detail.halakha
          ) {
            adjacentCollisions.push(`${file} segs ${a.seg}/${b.seg}: ${a.entry.targetRef.canonicalRef} vs ${b.entry.targetRef.canonicalRef}`);
          }
        }
      }
    }

    expect(exactCollisions).toEqual([]);
    expect(adjacentCollisions).toEqual([]);

    // Berakhot 48b should retain the clickable TK Lieberman 6:1 entry and drop the adjacent baseline Standard 6:1
    const ber48b = entriesByFile.get(parallelsFile('bavli', '48b')) ?? [];
    expect(ber48b.some((e) => e.targetRef.canonicalRef === 'Tosefta Berakhot (Lieberman) 6:1' && e.provenance === 'tosefta-kifshutah')).toBe(true);
    expect(ber48b.some((e) => e.targetRef.canonicalRef === 'Tosefta Berakhot 6:1' && e.sourceRef.startSegment === 5)).toBe(false);
  });

  it('has 0 chapterless/unanchored live companion refs while preserving anchored Sifra Baraita DeRabbi Yishmael entries', () => {
    const unanchored: string[] = [];
    let anchoredBaraitaCount = 0;

    for (const [file, list] of entriesByFile) {
      if (!file.startsWith('parallels/live-')) continue;
      for (const e of list) {
        if (!e.snippetId) continue;
        if (!ANCHORED_COMPANION_REF_RE.test(e.snippetId)) {
          unanchored.push(`${file}: ${e.snippetId}`);
        }
        if (/^Sifra, Baraita DeRabbi Yishmael \d+/.test(e.snippetId)) {
          anchoredBaraitaCount++;
        }
      }
    }

    expect(unanchored).toEqual([]);
    expect(anchoredBaraitaCount).toBeGreaterThanOrEqual(5);
  });

  it('guards Mesoret HaShas against 1-word intro stubs (Sukkah 45b:13 snapped cleanly to Sukkah 46a:1 <-> Pesachim 7b:6)', () => {
    const sukkah45b = entriesByFile.get(liveParallelsFile('sukkah', 'bavli', '45b')) ?? [];
    expect(sukkah45b.some((e) => e.provenance === 'mesorat-hashas' && e.sourceRef.startSegment === 13)).toBe(false);

    const sukkah46a = entriesByFile.get(liveParallelsFile('sukkah', 'bavli', '46a')) ?? [];
    const pesachim7b = entriesByFile.get(liveParallelsFile('pesachim', 'bavli', '7b')) ?? [];
    const fwd = sukkah46a.find((e) => e.id === 'p-sukkah-46a.1--pesachim-7b.6');
    const rev = pesachim7b.find((e) => e.id === 'p-pesachim-7b.6--sukkah-46a.1');
    expect(fwd).toBeDefined();
    expect(rev).toBeDefined();
    expect(fwd?.provenance).toBe('mesorat-hashas');
    expect(fwd?.reverseId).toBe(rev?.id);
    expect(rev?.reverseId).toBe(fwd?.id);
  });

  it('applies Tier 2 gated ±1 snap-rescue cleanly on verified Sefaria off-by-one links (both live and curated Berakhot)', () => {
    // Live bidirectional direct-talmud rescues
    const taanit23a = entryByFileAndId
      .get(liveParallelsFile('taanit', 'bavli', '23a'))
      ?.get('p-taanit-23a.6--jerusalem-talmud-taanit-3.9.6');
    const jtTaanit39 = entryByFileAndId
      .get(liveParallelsFile('taanit', 'yerushalmi', '3:9'))
      ?.get('p-jerusalem-talmud-taanit-3.9.6--taanit-23a.6');
    expect(taanit23a).toBeDefined();
    expect(jtTaanit39).toBeDefined();
    expect(taanit23a?.reverseId).toBe(jtTaanit39?.id);
    expect(jtTaanit39?.reverseId).toBe(taanit23a?.id);

    const sukkah51b = entryByFileAndId
      .get(liveParallelsFile('sukkah', 'bavli', '51b'))
      ?.get('p-sukkah-51b.6--jerusalem-talmud-sukkah-5.1.4');
    const jtSukkah51 = entryByFileAndId
      .get(liveParallelsFile('sukkah', 'yerushalmi', '5:1'))
      ?.get('p-jerusalem-talmud-sukkah-5.1.4--sukkah-51b.6');
    expect(sukkah51b).toBeDefined();
    expect(jtSukkah51).toBeDefined();
    expect(sukkah51b?.reverseId).toBe(jtSukkah51?.id);
    expect(jtSukkah51?.reverseId).toBe(sukkah51b?.id);

    // Live Tosefta target snap
    const jtEruvin57 = entryByFileAndId
      .get(liveParallelsFile('eruvin', 'yerushalmi', '5:7'))
      ?.get('p-jerusalem-talmud-eruvin-5.7.3--tosefta-eruvin-lieberman-5.2');
    expect(jtEruvin57).toBeDefined();

    // Curated Berakhot companion target rescues with valid synthesized static snippets
    const jtBer88 = entryByFileAndId
      .get(parallelsFile('yerushalmi', '8:8'))
      ?.get('p-y-8.8.7--bereshit-rabbah-66.6');
    expect(jtBer88).toBeDefined();
    const berR66Raw = files.get(snippetFile('Bereshit Rabbah 66:6'));
    expect(berR66Raw).toBeDefined();
    const berR66 = JSON.parse(berR66Raw!) as ExternalSnippet;
    expect(berR66.segments.length).toBeGreaterThan(0);
    expect(berR66.editions.he?.versionTitle).toBeTruthy();

    // D-034 target snap (:26 -> :27) + D-039 split-baraita expansion (8:3:1-2 -> 8:3:1-3 capturing Beit Hillel's second half)
    const jtBer83 = entryByFileAndId
      .get(parallelsFile('yerushalmi', '8:3'))
      ?.get('p-y-8.3.1_3--tosefta-berakhot-lieberman-5.27');
    expect(jtBer83).toBeDefined();
    expect(files.get(snippetFile('Tosefta Berakhot (Lieberman) 5:27'))).toBeDefined();
  });

  it('applies conservative D-039 ±1 split-baraita span expansion only on genuine split baraitot', () => {
    // Pure predicate regression on exact Moed Katan 7b:6-7 vs Tosefta Negaim 8:7 (note: Tosefta Negaim
    // itself is live-hydrated rather than cached under raw/, so build:data skips it without network calls,
    // while the predicate proves the gating logic widens 7b:7 -> 7b:6-7 whenever both texts are present).
    const mk7b6 =
      'רַבִּי יוֹסֵי בְּרַבִּי יְהוּדָה אוֹמֵר: שִׁבְעָה יְמֵי סְפִירוֹ, קַל וָחוֹמֶר לִימֵי חִלּוּטוֹ.';
    const mk7b7 =
      'וְאָמַר רַבִּי חִיָּיא, דַּנְתִּי לִפְנֵי רַבִּי: לִימַּדְתָּנוּ רַבֵּינוּ, יוֹתָם לֹא הָיָה לוֹ לְעוּזִּיָּהוּ אֶלָּא בִּימֵי חִלּוּטוֹ, אָמַר לוֹ: אַף אֲנִי כָּךְ אָמַרְתִּי.';
    const tosNegaim87 =
      'מצורע מותר בתשמיש המטה במי גמרו ואסור בימי ספרו רבי יוסי ברבי יהודה אומר אף בימי ספרו אסור ק"ו בימי גמרו. אמר רבי חייא אמרתי לפני רבי שלא היה לו יותם לעוזיה אלא בימי חלוטו אמר לו אף אני כך אמרתי.';
    const unrelatedGemara =
      'מַאי טַעְמָא דְּרַבָּנַן, אָמַר רַב הוּנָא מִשּׁוּם דְּכָתוּב בְּתוֹרָה וְיָשַׁב מִחוּץ לְאָהֳלוֹ שִׁבְעַת יָמִים, אָהֳלוֹ זוֹ אִשְׁתּוֹ, שֶׁאֵין מְצוּיִין בְּבֵיתוֹ כְּלָל וְעִיקָּר.';

    const pass = evaluateSpanExpansion(mk7b7, mk7b6, tosNegaim87);
    expect(pass.expand).toBe(true);
    expect(pass.newSharedCw).toBeGreaterThanOrEqual(3);
    expect(pass.newPhraseCw).toBeGreaterThanOrEqual(2);

    const reject = evaluateSpanExpansion(mk7b7, unrelatedGemara, tosNegaim87);
    expect(reject.expand).toBe(false);

    // Offline build output: curated split baraitot expanded cleanly
    expect(
      entryByFileAndId.get(parallelsFile('bavli', '3b'))?.get('p-b-3b.10_11--tosefta-berakhot-1.3'),
    ).toBeDefined();
    expect(
      entryByFileAndId.get(parallelsFile('bavli', '2b'))?.get('p-b-2b.4_5--tosefta-berakhot-1.1'),
    ).toBeDefined();
  });

  it('keeps D-041 alsoAttestedBy entries hygiene-clean, non-duplicating, and symmetric across reverseId pairs', () => {
    const allById = new Map<string, ParallelEntry>();
    for (const list of entriesByFile.values()) {
      for (const e of list) allById.set(e.id, e);
    }
    const issues: string[] = [];
    let multiCount = 0;

    for (const [file, list] of entriesByFile) {
      for (const e of list) {
        if (!e.alsoAttestedBy) continue;
        multiCount++;
        if (e.alsoAttestedBy.length === 0) issues.push(`${file}:${e.id} empty alsoAttestedBy`);
        const primary = e.provenance ?? 'sefaria';
        const seen = new Set<string>();
        for (const att of e.alsoAttestedBy) {
          if (att.source === primary || seen.has(att.source)) {
            issues.push(`${file}:${e.id} duplicate/primary source ${att.source}`);
          }
          seen.add(att.source);
          if (att.source === 'tosefta-kifshutah') {
            if (!att.ref?.startsWith('Tosefta Kifshutah on ')) issues.push(`${file}:${e.id} bad TK ref ${att.ref}`);
            if (!att.url?.startsWith('https://www.sefaria.org/Tosefta_Kifshutah_on_')) {
              issues.push(`${file}:${e.id} bad TK url ${att.url}`);
            }
          }
          if (att.url && !att.url.startsWith('https://www.sefaria.org/')) {
            issues.push(`${file}:${e.id} non-Sefaria url ${att.url}`);
          }
        }
        if (e.reverseId) {
          const rev = allById.get(e.reverseId);
          if (rev && rev.reverseId === e.id) {
            const fwdSet = new Set([e.provenance ?? 'sefaria', ...e.alsoAttestedBy.map((a) => a.source)]);
            const revSet = new Set([rev.provenance ?? 'sefaria', ...(rev.alsoAttestedBy ?? []).map((a) => a.source)]);
            if (fwdSet.size !== revSet.size || [...fwdSet].some((s) => !revSet.has(s))) {
              issues.push(`${file}:${e.id} asymmetric attestations vs ${rev.id}`);
            }
          }
        }
      }
    }

    expect(multiCount).toBeGreaterThan(2000);
    expect(issues).toEqual([]);
  });
});
