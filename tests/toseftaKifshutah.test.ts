// Offline data-integrity & provenance tests for D-032 / D-035 / D-036 / D-038 / D-040 / D-042: Tosefta Kifshutah across all 33 Lieberman tractates
// (and none on the 5 post-Lieberman Nezikin tractates, Sanhedrin–Horayot).
// Verifies:
//   - Net-new Tosefta Kifshutah parallels exist across curated Berakhot (parallels/{bavli,yerushalmi}-*.json),
//     all 10 Yerushalmi-only Seder Zeraim tractates (with 1-chapter Orlah audited at 0 net-new beyond baseline),
//     and all 12 live Seder Moed tractates (parallels/live-<tractate>-*.json) in both `tosefta` and bidirectional `direct-talmud`
//     (with Yerushalmi-only tractates carrying Yerushalmi -> Lieberman Tosefta entries and 0 Bavli / two-hop entries).
//   - Every Berakhot TK Tosefta entry resolves to a pre-baked static snippet in public/data/snippets/.
//   - 100% of TK entries carry structured provenanceRef + provenanceUrl, pure-Hebrew heRef on Tosefta,
//     and zero commentary prose fields.
//   - 100% bidirectional reverseId symmetry on all TK two-hop Bavli <-> Yerushalmi pairs.
//   - ±1 segment snapping rescued drifted links across tractates, and 1-word false positives are rejected.
//   - Localized provenanceCreditLabel formats EN & pure-Hebrew HE credits cleanly.

import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

import { provenanceCreditLabel } from '../src/app/i18n';
import { TRACTATES, hasToseftaKifshutah } from '../src/app/tractates';
import { ParallelService } from '../src/core/parallelService';
import { liveParallelsFile, parallelsFile, snippetFile } from '../src/core/paths';
import { HybridTextRepository } from '../src/core/repositories/hybridTextRepository';
import { StaticJsonRepository } from '../src/core/repositories/staticJsonRepository';
import type { ParallelEntry } from '../src/core/types';
import { MemoryLiveCache, SefariaLiveClient } from '../src/lib/sefariaLiveClient';
import { commentaryCredit } from '../scripts/lib/commentaryPairs';
import { readLiveTkReviewed, readTkReviewed, tkCredit } from '../scripts/lib/toseftaKifshutahReviewed';
import { builtFiles, inMemoryLoader } from './helpers/inMemoryData';

// The pairs that were read by hand (D-084, and D-091 for Shabbat) have their own tests in toseftaKifshutahReviewed.test.ts
// and liveToseftaKifshutah.test.ts. The tests here cover the automatic pass over the 33 tractates, so its entries keep the
// exact limits that they had.
const RAW = resolve(__dirname, '..', 'raw');
const reviewed = readTkReviewed(RAW);
const liveReviewed = readLiveTkReviewed(RAW);
/** The one passage that crosses the page (Pesachim 105a:11-105b:1) is built as the last line of one amud and the first of the next. */
const linesOf = (bavli: string) => bavli.replace(/^(.+) (\d+[ab]:\d+)-(\d+[ab]:\d+)$/, '$1 $2|$1 $3').split('|');
const reviewedPairs = new Set([...reviewed.pairs, ...liveReviewed.flatMap((f) => f.lists.pairs)].flatMap((p) => linesOf(p.bavli).flatMap((b) => [`${p.yerushalmi}|${b}`, `${b}|${p.yerushalmi}`])));
const isReviewed = (e: ParallelEntry) => reviewedPairs.has(`${e.sourceRef.canonicalRef}|${e.targetRef.canonicalRef}`);
const reviewedRefs = new Set([
  ...[...reviewed.pairs, ...reviewed.corroborated].map((p) => tkCredit(p).ref),
  ...liveReviewed.flatMap(({ source, lists }) => [...lists.pairs, ...lists.corroborated].map((p) => commentaryCredit(source, p).ref)),
]);

const ACTIVE_TK_TRACTATES = [
  { id: 'berakhot', book: 'Berakhot', curated: true, hasBavli: true, minTosefta: 28, minDirect: 2 },
  { id: 'peah', book: 'Peah', curated: false, hasBavli: false, minTosefta: 9, minDirect: 0 },
  { id: 'demai', book: 'Demai', curated: false, hasBavli: false, minTosefta: 8, minDirect: 0 },
  { id: 'kilayim', book: 'Kilayim', curated: false, hasBavli: false, minTosefta: 7, minDirect: 0 },
  { id: 'sheviit', book: 'Sheviit', curated: false, hasBavli: false, minTosefta: 8, minDirect: 0 },
  { id: 'terumot', book: 'Terumot', curated: false, hasBavli: false, minTosefta: 11, minDirect: 0 },
  { id: 'maasrot', book: 'Maasrot', curated: false, hasBavli: false, minTosefta: 3, minDirect: 0 },
  { id: 'maaser-sheni', book: 'Maaser Sheni', curated: false, hasBavli: false, minTosefta: 10, minDirect: 0 },
  { id: 'challah', book: 'Challah', curated: false, hasBavli: false, minTosefta: 4, minDirect: 0 },
  { id: 'orlah', book: 'Orlah', curated: false, hasBavli: false, minTosefta: 0, minDirect: 0 },
  { id: 'bikkurim', book: 'Bikkurim', curated: false, hasBavli: false, minTosefta: 1, minDirect: 0 },
  { id: 'shabbat', book: 'Shabbat', curated: false, hasBavli: true, minTosefta: 140, minDirect: 24 },
  { id: 'eruvin', book: 'Eruvin', curated: false, hasBavli: true, minTosefta: 110, minDirect: 36 },
  { id: 'pesachim', book: 'Pesachim', curated: false, hasBavli: true, minTosefta: 90, minDirect: 30 },
  { id: 'shekalim', book: 'Shekalim', curated: false, hasBavli: false, minTosefta: 3, minDirect: 0 },
  { id: 'yoma', book: 'Yoma', curated: false, hasBavli: true, minTosefta: 55, minDirect: 28 },
  { id: 'sukkah', book: 'Sukkah', curated: false, hasBavli: true, minTosefta: 18, minDirect: 2 },
  { id: 'beitzah', book: 'Beitzah', curated: false, hasBavli: true, minTosefta: 55, minDirect: 24 },
  { id: 'rosh-hashanah', book: 'Rosh Hashanah', curated: false, hasBavli: true, minTosefta: 30, minDirect: 14 },
  { id: 'taanit', book: 'Taanit', curated: false, hasBavli: true, minTosefta: 32, minDirect: 6 },
  { id: 'megillah', book: 'Megillah', curated: false, hasBavli: true, minTosefta: 20, minDirect: 2 },
  { id: 'moed-katan', book: 'Moed Katan', curated: false, hasBavli: true, minTosefta: 15, minDirect: 2 },
  { id: 'chagigah', book: 'Chagigah', curated: false, hasBavli: true, minTosefta: 15, minDirect: 10 },
  { id: 'yevamot', book: 'Yevamot', curated: false, hasBavli: true, minTosefta: 110, minDirect: 20 },
  { id: 'ketubot', book: 'Ketubot', curated: false, hasBavli: true, minTosefta: 85, minDirect: 30 },
  { id: 'nedarim', book: 'Nedarim', curated: false, hasBavli: true, minTosefta: 42, minDirect: 22 },
  { id: 'nazir', book: 'Nazir', curated: false, hasBavli: true, minTosefta: 65, minDirect: 24 },
  { id: 'sotah', book: 'Sotah', curated: false, hasBavli: true, minTosefta: 40, minDirect: 28 },
  { id: 'gittin', book: 'Gittin', curated: false, hasBavli: true, minTosefta: 85, minDirect: 30 },
  { id: 'kiddushin', book: 'Kiddushin', curated: false, hasBavli: true, minTosefta: 35, minDirect: 6 },
  { id: 'bava-kamma', book: 'Bava Kamma', curated: false, hasBavli: true, minTosefta: 100, minDirect: 24 },
  { id: 'bava-metzia', book: 'Bava Metzia', curated: false, hasBavli: true, minTosefta: 80, minDirect: 6 },
  { id: 'bava-batra', book: 'Bava Batra', curated: false, hasBavli: true, minTosefta: 60, minDirect: 8 },
] as const;

describe('Tosefta Kifshutah parallels — all 33 Lieberman tractates (D-032, D-035, D-036, D-038, D-040)', () => {
  const files = builtFiles();
  const tkByTractate = new Map<string, ParallelEntry[]>(ACTIVE_TK_TRACTATES.map((t) => [t.id, []]));
  const otherTk: ParallelEntry[] = [];
  const byId = new Map<string, { file: string; entry: ParallelEntry }>();

  for (const [path, raw] of files) {
    if (!path.startsWith('parallels/')) continue;
    const entries = JSON.parse(raw) as ParallelEntry[];
    for (const entry of entries) {
      byId.set(entry.id, { file: path, entry });
      if (entry.provenance === 'tosefta-kifshutah' && !isReviewed(entry)) {
        const matched = ACTIVE_TK_TRACTATES.find((t) =>
          t.curated
            ? path.startsWith('parallels/bavli-') || path.startsWith('parallels/yerushalmi-')
            : path.startsWith(`parallels/live-${t.id}-`),
        );
        if (matched) tkByTractate.get(matched.id)!.push(entry);
        else otherTk.push(entry);
      }
    }
  }

  it('emits net-new TK parallels only on active TK tractates across both tosefta and bidirectional direct-talmud', () => {
    expect(otherTk).toEqual([]);
    for (const t of ACTIVE_TK_TRACTATES) {
      const list = tkByTractate.get(t.id)!;
      const tosefta = list.filter((e) => e.category === 'tosefta');
      const direct = list.filter((e) => e.category === 'direct-talmud');

      expect(tosefta.length, `${t.id} tosefta`).toBeGreaterThanOrEqual(t.minTosefta);
      expect(tosefta.some((e) => e.sourceRef.corpus === 'bavli'), `${t.id} bavli tosefta`).toBe(t.hasBavli);
      expect(tosefta.some((e) => e.sourceRef.corpus === 'yerushalmi'), `${t.id} jt tosefta`).toBe(t.minTosefta > 0);

      if (t.hasBavli) {
        expect(direct.length, `${t.id} direct`).toBeGreaterThanOrEqual(t.minDirect);
        expect(direct.length % 2, `${t.id} direct even`).toBe(0);
        expect(direct.filter((e) => e.sourceRef.corpus === 'bavli').length, `${t.id} symmetric counts`).toBe(
          direct.filter((e) => e.sourceRef.corpus === 'yerushalmi').length,
        );
      } else {
        expect(direct.length, `${t.id} direct (Yerushalmi-only)`).toBe(0);
      }
    }
  });

  it('keeps the Lieberman boundary at 33: post-Lieberman Nezikin, Kodashim & Niddah carry TK credit only from a reviewed comment on Berakhot, Shabbat, Pesachim, Eruvin, Yoma, Sukkah, Beitzah, Rosh Hashanah, Taanit, Megillah, Moed Katan, Chagigah, Shekalim, Yevamot or Ketubot (D-042, D-043, D-084, D-085, D-091, D-092, D-097 – D-102, D-105 – D-108, D-110, D-111)', () => {
    const credited: string[] = [];
    const fromLive: string[] = [];
    const postLieberman = [
      'sanhedrin', 'makkot', 'shevuot', 'avodah-zarah', 'horayot',
      'zevachim', 'menachot', 'chullin', 'bekhorot', 'arakhin', 'temurah', 'keritot', 'meilah', 'tamid', 'niddah',
    ] as const;
    expect(TRACTATES.filter((id) => !hasToseftaKifshutah(id))).toEqual([...postLieberman]);
    expect(ACTIVE_TK_TRACTATES).toHaveLength(33);
    for (const t of postLieberman) {
      expect(ACTIVE_TK_TRACTATES.some((a) => (a.id as string) === t), t).toBe(false);
      const liveFiles = [...files.keys()].filter((p) => p.startsWith(`parallels/live-${t}-`));
      expect(liveFiles.length, t).toBeGreaterThan(t === 'tamid' ? 10 : 30);
      for (const p of liveFiles) {
        for (const e of JSON.parse(files.get(p)!) as ParallelEntry[]) {
          const refs = [e.provenance === 'tosefta-kifshutah' ? e.provenanceRef : undefined, e.alsoAttestedBy?.find((x) => x.source === 'tosefta-kifshutah')?.ref].filter((r) => r != null);
          for (const ref of refs) {
            expect(ref, e.id).toMatch(/^Tosefta Kifshutah on (Berakhot|Shabbat|Pesachim|Eruvin|Yoma|Sukkah|Beitzah|Rosh Hashanah|Taanit|Megillah|Moed Katan|Chagigah|Shekalim|Yevamot|Ketubot|Nedarim|Nazir|Sotah|Gittin) \d+:\d+:\d+$/);
            expect(reviewedRefs.has(ref!), e.id).toBe(true);
            (ref!.includes('on Berakhot ') ? credited : fromLive).push(e.id);
          }
        }
      }
    }
    expect(credited.sort()).toEqual([
      'p-avodah-zarah-20a.10--jerusalem-talmud-avodah-zarah-1.9.5',
      'p-avodah-zarah-20a.10_11--y-9.1.31',
      'p-chullin-105a.15--y-8.2.7',
      'p-chullin-106a.2_4--y-8.2.8',
      'p-jerusalem-talmud-avodah-zarah-1.9.5--avodah-zarah-20a.10',
      'p-menachot-42a.22_23--y-9.3.3',
      'p-menachot-42b.1_3--y-9.3.3',
      'p-menachot-43b.10_15--y-9.5.21',
      'p-menachot-43b.17_18--y-9.1.27',
      'p-niddah-8a.16_17--y-5.2.10',
      'p-zevachim-20b.9_11--jerusalem-talmud-yoma-3.2.6',
    ]);
    // D-091, D-092: the pairs of these tractates that his comments on Shabbat and on Pesachim confirm.
    const book = (b: string) => b.replace(/ \d+[ab]:.*$/, '').toLowerCase().replace(/ /g, '-');
    const expected = liveReviewed.flatMap(({ lists }) => [...lists.pairs, ...lists.corroborated]).filter((p) => (postLieberman as readonly string[]).includes(book(p.bavli)));
    expect(fromLive).toHaveLength(expected.length);
    expect(expected.length).toBeGreaterThan(5);
  });

  it('gives 100% of TK entries structured provenanceRef + provenanceUrl, pure Hebrew heRef on Tosefta, and zero commentary prose', () => {
    for (const t of ACTIVE_TK_TRACTATES) {
      const refRe = new RegExp(`^Tosefta Kifshutah on ${t.book} \\d+:\\d+:\\d+$`);
      const urlRe = new RegExp(`^https:\\/\\/www\\.sefaria\\.org\\/Tosefta_Kifshutah_on_${t.book.replace(/ /g, '_')}\\.\\d+\\.\\d+\\.\\d+$`);
      for (const e of tkByTractate.get(t.id)!) {
        expect(e.provenance).toBe('tosefta-kifshutah');
        expect(e.provenanceRef, e.id).toMatch(refRe);
        expect(e.provenanceUrl, e.id).toMatch(urlRe);
        expect(e.note, e.id).toBeNull();
        expect(e.sourceAnchor, e.id).toBeNull();

        if (e.category === 'tosefta') {
          expect(e.reverseId, e.id).toBeNull();
          expect(e.snippetId, e.id).toBe(e.targetRef.canonicalRef);
          expect(e.targetRef.heRef, e.id).toMatch(/^[א-ת]/);
          expect(e.targetRef.heRef, e.id).not.toMatch(/[A-Za-z]/);
          if (t.curated) {
            expect(files.has(snippetFile(e.snippetId!)), `static snippet for ${e.id}`).toBe(true);
          }
        }
      }
    }
  });

  it('maintains 100% symmetric reverseId links on all two-hop Bavli <-> Yerushalmi pairs and resolves them offline', async () => {
    const hybrid = new HybridTextRepository(
      new StaticJsonRepository(inMemoryLoader()),
      new SefariaLiveClient({ cache: new MemoryLiveCache() }),
    );
    const service = new ParallelService(hybrid);

    for (const t of ACTIVE_TK_TRACTATES) {
      const direct = tkByTractate.get(t.id)!.filter((e) => e.category === 'direct-talmud');
      for (const e of direct) {
        expect(e.reverseId, e.id).toBeTruthy();
        expect(e.snippetId, e.id).toBeNull();
        const rev = byId.get(e.reverseId!);
        expect(rev, e.id).toBeDefined();
        expect(rev!.entry.provenance).toBe('tosefta-kifshutah');
        expect(rev!.entry.reverseId).toBe(e.id);
        expect(rev!.entry.sourceRef.canonicalRef).toBe(e.targetRef.canonicalRef);
        expect(rev!.entry.targetRef.canonicalRef).toBe(e.sourceRef.canonicalRef);
      }

      if (!t.hasBavli) continue;
      const sample = direct.find((e) => e.sourceRef.corpus === 'bavli')!;
      const revResolved = await service.getReverse(sample);
      expect(revResolved?.id).toBe(sample.reverseId);
      expect((await service.getReverse(revResolved!))?.id).toBe(sample.id);
    }
  });

  it('includes ±1 segment-snapped rescues and rejects 1-word false positives', () => {
    const p80a = JSON.parse(files.get(liveParallelsFile('pesachim', 'bavli', '80a'))!) as ParallelEntry[];
    const p2b = JSON.parse(files.get(liveParallelsFile('pesachim', 'bavli', '2b'))!) as ParallelEntry[];
    const s13b = JSON.parse(files.get(liveParallelsFile('shabbat', 'bavli', '13b'))!) as ParallelEntry[];
    const s44a = JSON.parse(files.get(liveParallelsFile('shabbat', 'bavli', '44a'))!) as ParallelEntry[];
    const s2a = JSON.parse(files.get(liveParallelsFile('shabbat', 'bavli', '2a'))!) as ParallelEntry[];
    const e79a = JSON.parse(files.get(liveParallelsFile('eruvin', 'bavli', '79a'))!) as ParallelEntry[];
    const ejt75 = JSON.parse(files.get(liveParallelsFile('eruvin', 'yerushalmi', '7:5'))!) as ParallelEntry[];
    const y62b = JSON.parse(files.get(liveParallelsFile('yoma', 'bavli', '62b'))!) as ParallelEntry[];
    const yjt72 = JSON.parse(files.get(liveParallelsFile('yoma', 'yerushalmi', '7:2'))!) as ParallelEntry[];
    const suk7b = JSON.parse(files.get(liveParallelsFile('sukkah', 'bavli', '7b'))!) as ParallelEntry[];
    const suk43b = JSON.parse(files.get(liveParallelsFile('sukkah', 'bavli', '43b'))!) as ParallelEntry[];
    const meg20a = JSON.parse(files.get(liveParallelsFile('megillah', 'bavli', '20a'))!) as ParallelEntry[];
    const meg24b = JSON.parse(files.get(liveParallelsFile('megillah', 'bavli', '24b'))!) as ParallelEntry[];
    const taa28a = JSON.parse(files.get(liveParallelsFile('taanit', 'bavli', '28a'))!) as ParallelEntry[];
    const ber41a = JSON.parse(files.get(parallelsFile('bavli', '41a'))!) as ParallelEntry[];
    const berJt81 = JSON.parse(files.get(parallelsFile('yerushalmi', '8:1'))!) as ParallelEntry[];
    const shekJt72 = JSON.parse(files.get(liveParallelsFile('shekalim', 'yerushalmi', '7:2'))!) as ParallelEntry[];
    const beit12b = JSON.parse(files.get(liveParallelsFile('beitzah', 'bavli', '12b'))!) as ParallelEntry[];
    const rh34b = JSON.parse(files.get(liveParallelsFile('rosh-hashanah', 'bavli', '34b'))!) as ParallelEntry[];
    const mk17b = JSON.parse(files.get(liveParallelsFile('moed-katan', 'bavli', '17b'))!) as ParallelEntry[];
    const chag8a = JSON.parse(files.get(liveParallelsFile('chagigah', 'bavli', '8a'))!) as ParallelEntry[];
    const peahJt38 = JSON.parse(files.get(liveParallelsFile('peah', 'yerushalmi', '3:8'))!) as ParallelEntry[];
    const shevJt15 = JSON.parse(files.get(liveParallelsFile('sheviit', 'yerushalmi', '1:5'))!) as ParallelEntry[];
    const msJt41 = JSON.parse(files.get(liveParallelsFile('maaser-sheni', 'yerushalmi', '4:1'))!) as ParallelEntry[];
    const bikJt32 = JSON.parse(files.get(liveParallelsFile('bikkurim', 'yerushalmi', '3:2'))!) as ParallelEntry[];
    const yevJt156 = JSON.parse(files.get(liveParallelsFile('yevamot', 'yerushalmi', '15:6'))!) as ParallelEntry[];
    const ketJt28 = JSON.parse(files.get(liveParallelsFile('ketubot', 'yerushalmi', '2:8'))!) as ParallelEntry[];
    const ned10a = JSON.parse(files.get(liveParallelsFile('nedarim', 'bavli', '10a'))!) as ParallelEntry[];
    const naz12b = JSON.parse(files.get(liveParallelsFile('nazir', 'bavli', '12b'))!) as ParallelEntry[];
    const sot13b = JSON.parse(files.get(liveParallelsFile('sotah', 'bavli', '13b'))!) as ParallelEntry[];
    const git75b = JSON.parse(files.get(liveParallelsFile('gittin', 'bavli', '75b'))!) as ParallelEntry[];
    const gitJt27 = JSON.parse(files.get(liveParallelsFile('gittin', 'yerushalmi', '2:7'))!) as ParallelEntry[];
    const kid63a = JSON.parse(files.get(liveParallelsFile('kiddushin', 'bavli', '63a'))!) as ParallelEntry[];
    const kidJt35 = JSON.parse(files.get(liveParallelsFile('kiddushin', 'yerushalmi', '3:5'))!) as ParallelEntry[];
    const bk103b = JSON.parse(files.get(liveParallelsFile('bava-kamma', 'bavli', '103b'))!) as ParallelEntry[];
    const bkJt11 = JSON.parse(files.get(liveParallelsFile('bava-kamma', 'yerushalmi', '1:1'))!) as ParallelEntry[];
    const bm101b = JSON.parse(files.get(liveParallelsFile('bava-metzia', 'bavli', '101b'))!) as ParallelEntry[];
    const bmJt16 = JSON.parse(files.get(liveParallelsFile('bava-metzia', 'yerushalmi', '1:6'))!) as ParallelEntry[];
    const bb100a = JSON.parse(files.get(liveParallelsFile('bava-batra', 'bavli', '100a'))!) as ParallelEntry[];
    const bbJt101 = JSON.parse(files.get(liveParallelsFile('bava-batra', 'yerushalmi', '10:1'))!) as ParallelEntry[];

    expect(
      p80a.some(
        (e) =>
          e.provenance === 'tosefta-kifshutah' &&
          e.sourceRef.canonicalRef === 'Pesachim 80a:1' &&
          e.targetRef.canonicalRef === 'Tosefta Pesachim (Lieberman) 6:2',
      ),
    ).toBe(true);
    expect(
      p2b.some(
        (e) =>
          e.provenance === 'tosefta-kifshutah' &&
          e.sourceRef.canonicalRef === 'Pesachim 2b:6' &&
          e.targetRef.canonicalRef === 'Tosefta Pesachim (Lieberman) 3:18',
      ),
    ).toBe(true);
    expect(
      s13b.some(
        (e) =>
          e.provenance === 'tosefta-kifshutah' &&
          e.sourceRef.canonicalRef === 'Shabbat 13b:2' &&
          e.targetRef.canonicalRef === 'Tosefta Shabbat (Lieberman) 1:16',
      ),
    ).toBe(true);
    expect(
      s44a.some(
        (e) =>
          e.provenance === 'tosefta-kifshutah' &&
          e.sourceRef.canonicalRef === 'Shabbat 44a:3' &&
          e.targetRef.canonicalRef === 'Tosefta Shabbat (Lieberman) 3:13',
      ),
    ).toBe(true);
    // 1-word segment ("כיצד?") on Shabbat 2a:2 must never pass the verbal-overlap guard
    expect(s2a.some((e) => e.provenance === 'tosefta-kifshutah' && e.sourceRef.canonicalRef === 'Shabbat 2a:2')).toBe(false);
    expect(
      e79a.some(
        (e) =>
          e.provenance === 'tosefta-kifshutah' &&
          e.sourceRef.canonicalRef === 'Eruvin 79a:8' &&
          e.targetRef.canonicalRef === 'Tosefta Eruvin (Lieberman) 6:17',
      ),
    ).toBe(true);
    expect(
      ejt75.some(
        (e) =>
          e.provenance === 'tosefta-kifshutah' &&
          e.sourceRef.canonicalRef === 'Jerusalem Talmud Eruvin 7:5:1' &&
          e.targetRef.canonicalRef === 'Tosefta Eruvin (Lieberman) 6:17',
      ),
    ).toBe(true);
    expect(
      y62b.some(
        (e) =>
          e.provenance === 'tosefta-kifshutah' &&
          e.sourceRef.canonicalRef === 'Yoma 62b:16' &&
          e.targetRef.canonicalRef === 'Tosefta Yoma (Lieberman) 3:10',
      ),
    ).toBe(true);
    expect(
      yjt72.some(
        (e) =>
          e.provenance === 'tosefta-kifshutah' &&
          e.sourceRef.canonicalRef === 'Jerusalem Talmud Yoma 7:2:3' &&
          e.targetRef.canonicalRef === 'Tosefta Yoma (Lieberman) 3:19',
      ),
    ).toBe(true);
    expect(
      suk7b.some(
        (e) =>
          e.provenance === 'tosefta-kifshutah' &&
          e.sourceRef.canonicalRef === 'Sukkah 7b:6' &&
          e.targetRef.canonicalRef === 'Tosefta Sukkah (Lieberman) 1:2',
      ),
    ).toBe(true);
    expect(
      suk43b.some(
        (e) =>
          e.provenance === 'tosefta-kifshutah' &&
          e.sourceRef.canonicalRef === 'Sukkah 43b:13' &&
          e.targetRef.canonicalRef === 'Tosefta Sukkah (Lieberman) 3:1',
      ),
    ).toBe(true);
    expect(
      meg20a.some(
        (e) =>
          e.provenance === 'tosefta-kifshutah' &&
          e.sourceRef.canonicalRef === 'Megillah 20a:5' &&
          e.targetRef.canonicalRef === 'Tosefta Megillah (Lieberman) 2:8',
      ),
    ).toBe(true);
    expect(
      meg24b.some(
        (e) =>
          e.provenance === 'tosefta-kifshutah' &&
          e.sourceRef.canonicalRef === 'Megillah 24b:8' &&
          e.targetRef.canonicalRef === 'Tosefta Megillah (Lieberman) 3:29',
      ),
    ).toBe(true);
    expect(
      taa28a.some(
        (e) =>
          e.provenance === 'tosefta-kifshutah' &&
          e.sourceRef.canonicalRef === 'Taanit 28a:2' &&
          e.targetRef.canonicalRef === 'Tosefta Taanit (Lieberman) 3:4',
      ),
    ).toBe(true);
    expect(
      taa28a.some(
        (e) =>
          e.provenance === 'tosefta-kifshutah' &&
          e.sourceRef.canonicalRef === 'Taanit 28a:3' &&
          e.targetRef.canonicalRef === 'Tosefta Taanit (Lieberman) 3:4',
      ),
    ).toBe(true);
    expect(
      ber41a.some(
        (e) =>
          e.provenance === 'tosefta-kifshutah' &&
          e.sourceRef.canonicalRef === 'Berakhot 41a:4' &&
          e.targetRef.canonicalRef === 'Tosefta Berakhot (Lieberman) 4:13',
      ),
    ).toBe(true);
    expect(
      berJt81.some(
        (e) =>
          e.provenance === 'tosefta-kifshutah' &&
          e.sourceRef.canonicalRef === 'Jerusalem Talmud Berakhot 8:1:1' &&
          e.targetRef.canonicalRef === 'Tosefta Berakhot (Lieberman) 5:25',
      ),
    ).toBe(true);
    expect(
      shekJt72.some(
        (e) =>
          e.provenance === 'tosefta-kifshutah' &&
          e.sourceRef.canonicalRef === 'Jerusalem Talmud Shekalim 7:2:1' &&
          e.targetRef.canonicalRef === 'Tosefta Shekalim (Lieberman) 3:9',
      ),
    ).toBe(true);
    expect(
      beit12b.some(
        (e) =>
          e.provenance === 'tosefta-kifshutah' &&
          e.sourceRef.canonicalRef === 'Beitzah 12b:8' &&
          e.targetRef.canonicalRef === 'Tosefta Beitzah (Lieberman) 1:12',
      ),
    ).toBe(true);
    expect(
      rh34b.some(
        (e) =>
          e.provenance === 'tosefta-kifshutah' &&
          e.sourceRef.canonicalRef === 'Rosh Hashanah 34b:14' &&
          e.targetRef.canonicalRef === 'Tosefta Rosh Hashanah (Lieberman) 2:18',
      ),
    ).toBe(true);
    expect(
      mk17b.some(
        (e) =>
          e.provenance === 'tosefta-kifshutah' &&
          e.sourceRef.canonicalRef === 'Moed Katan 17b:13' &&
          e.targetRef.canonicalRef === 'Tosefta Moed Katan (Lieberman) 2:1',
      ),
    ).toBe(true);
    expect(
      chag8a.some(
        (e) =>
          e.provenance === 'tosefta-kifshutah' &&
          e.sourceRef.canonicalRef === 'Chagigah 8a:5' &&
          e.targetRef.canonicalRef === 'Tosefta Chagigah (Lieberman) 1:4',
      ),
    ).toBe(true);
    expect(
      peahJt38.some(
        (e) =>
          e.provenance === 'tosefta-kifshutah' &&
          e.sourceRef.canonicalRef === 'Jerusalem Talmud Peah 3:8:1' &&
          e.targetRef.canonicalRef === 'Tosefta Peah (Lieberman) 1:13',
      ),
    ).toBe(true);
    expect(
      shevJt15.some(
        (e) =>
          e.provenance === 'tosefta-kifshutah' &&
          e.sourceRef.canonicalRef === 'Jerusalem Talmud Sheviit 1:5:1' &&
          e.targetRef.canonicalRef === 'Tosefta Sheviit (Lieberman) 1:1',
      ),
    ).toBe(true);
    expect(
      msJt41.some(
        (e) =>
          e.provenance === 'tosefta-kifshutah' &&
          e.sourceRef.canonicalRef === 'Jerusalem Talmud Maaser Sheni 4:1:1' &&
          e.targetRef.canonicalRef === 'Tosefta Maaser Sheni (Lieberman) 3:1',
      ),
    ).toBe(true);
    expect(
      bikJt32.some(
        (e) =>
          e.provenance === 'tosefta-kifshutah' &&
          e.sourceRef.canonicalRef === 'Jerusalem Talmud Bikkurim 3:2:3' &&
          e.targetRef.canonicalRef === 'Tosefta Bikkurim (Lieberman) 2:8',
      ),
    ).toBe(true);
    expect(
      yevJt156.some(
        (e) =>
          e.provenance === 'tosefta-kifshutah' &&
          e.sourceRef.canonicalRef === 'Jerusalem Talmud Yevamot 15:6:1' &&
          e.targetRef.canonicalRef === 'Tosefta Yevamot (Lieberman) 14:1',
      ),
    ).toBe(true);
    expect(
      ketJt28.some(
        (e) =>
          e.provenance === 'tosefta-kifshutah' &&
          e.sourceRef.canonicalRef === 'Jerusalem Talmud Ketubot 2:8:1' &&
          e.targetRef.canonicalRef === 'Tosefta Ketubot (Lieberman) 2:3',
      ),
    ).toBe(true);
    expect(
      ned10a.some(
        (e) =>
          e.provenance === 'tosefta-kifshutah' &&
          e.sourceRef.canonicalRef === 'Nedarim 10a:9' &&
          e.targetRef.canonicalRef === 'Tosefta Nedarim (Lieberman) 1:1',
      ),
    ).toBe(true);
    expect(
      naz12b.some(
        (e) =>
          e.provenance === 'tosefta-kifshutah' &&
          e.sourceRef.canonicalRef === 'Nazir 12b:7' &&
          e.targetRef.canonicalRef === 'Tosefta Nazir (Lieberman) 2:6',
      ),
    ).toBe(true);
    expect(
      sot13b.some(
        (e) =>
          e.provenance === 'tosefta-kifshutah' &&
          e.sourceRef.canonicalRef === 'Sotah 13b:16' &&
          e.targetRef.canonicalRef === 'Tosefta Sotah (Lieberman) 11:5',
      ),
    ).toBe(true);
    expect(
      git75b.some(
        (e) =>
          e.provenance === 'tosefta-kifshutah' &&
          e.sourceRef.canonicalRef === 'Gittin 75b:20' &&
          e.targetRef.canonicalRef === 'Tosefta Gittin (Lieberman) 5:6',
      ),
    ).toBe(true);
    expect(
      gitJt27.some(
        (e) =>
          e.provenance === 'tosefta-kifshutah' &&
          e.sourceRef.canonicalRef === 'Jerusalem Talmud Gittin 2:7:1' &&
          e.targetRef.canonicalRef === 'Tosefta Gittin (Lieberman) 2:6',
      ),
    ).toBe(true);
    expect(
      kid63a.some(
        (e) =>
          e.provenance === 'tosefta-kifshutah' &&
          e.sourceRef.canonicalRef === 'Kiddushin 63a:7' &&
          e.targetRef.canonicalRef === 'Tosefta Kiddushin (Lieberman) 3:2',
      ),
    ).toBe(true);
    expect(
      kidJt35.some(
        (e) =>
          e.provenance === 'tosefta-kifshutah' &&
          e.sourceRef.canonicalRef === 'Jerusalem Talmud Kiddushin 3:5:1' &&
          e.targetRef.canonicalRef === 'Tosefta Kiddushin (Lieberman) 4:9',
      ),
    ).toBe(true);
    expect(
      bk103b.some(
        (e) =>
          e.provenance === 'tosefta-kifshutah' &&
          e.sourceRef.canonicalRef === 'Bava Kamma 103b:6' &&
          e.targetRef.canonicalRef === 'Tosefta Bava Kamma (Lieberman) 10:11',
      ),
    ).toBe(true);
    expect(
      bkJt11.some(
        (e) =>
          e.provenance === 'tosefta-kifshutah' &&
          e.sourceRef.canonicalRef === 'Jerusalem Talmud Bava Kamma 1:1:8' &&
          e.targetRef.canonicalRef === 'Tosefta Bava Kamma (Lieberman) 1:1',
      ),
    ).toBe(true);
    expect(
      bm101b.some(
        (e) =>
          e.provenance === 'tosefta-kifshutah' &&
          e.sourceRef.canonicalRef === 'Bava Metzia 101b:7' &&
          e.targetRef.canonicalRef === 'Tosefta Bava Metzia (Lieberman) 8:27',
      ),
    ).toBe(true);
    expect(
      bmJt16.some(
        (e) =>
          e.provenance === 'tosefta-kifshutah' &&
          e.sourceRef.canonicalRef === 'Jerusalem Talmud Bava Metzia 1:6:2' &&
          e.targetRef.canonicalRef === 'Tosefta Bava Metzia (Lieberman) 1:5',
      ),
    ).toBe(true);
    expect(
      bb100a.some(
        (e) =>
          e.provenance === 'tosefta-kifshutah' &&
          e.sourceRef.canonicalRef === 'Bava Batra 100a:6' &&
          e.targetRef.canonicalRef === 'Tosefta Bava Batra (Lieberman) 2:11',
      ),
    ).toBe(true);
    expect(
      bbJt101.some(
        (e) =>
          e.provenance === 'tosefta-kifshutah' &&
          e.sourceRef.canonicalRef === 'Jerusalem Talmud Bava Batra 10:1:1' &&
          e.targetRef.canonicalRef === 'Tosefta Bava Batra (Lieberman) 11:1',
      ),
    ).toBe(true);
  });

  it('formats localized EN and pure-Hebrew HE provenance credits with chapter:halakha', () => {
    const pesSample = tkByTractate.get('pesachim')!.find((e) => e.provenanceRef === 'Tosefta Kifshutah on Pesachim 1:1:2')!;
    expect(pesSample).toBeDefined();
    expect(provenanceCreditLabel(pesSample, 'en')).toBe('via Tosefta Kifshutah 1:1');
    const pesHe = provenanceCreditLabel(pesSample, 'he')!;
    expect(pesHe).toBe('עפ״י תוספתא כפשוטה א׳:א׳');
    expect(pesHe).not.toMatch(/[A-Za-z]/);

    const shabSample = tkByTractate.get('shabbat')!.find((e) => e.provenanceRef === 'Tosefta Kifshutah on Shabbat 14:1:4')!;
    expect(shabSample).toBeDefined();
    expect(provenanceCreditLabel(shabSample, 'en')).toBe('via Tosefta Kifshutah 14:1');
    const shabHe = provenanceCreditLabel(shabSample, 'he')!;
    expect(shabHe).toBe('עפ״י תוספתא כפשוטה י״ד:א׳');
    expect(shabHe).not.toMatch(/[A-Za-z]/);

    const eruvSample = tkByTractate.get('eruvin')!.find((e) => e.provenanceRef === 'Tosefta Kifshutah on Eruvin 6:17:2')!;
    expect(eruvSample).toBeDefined();
    expect(provenanceCreditLabel(eruvSample, 'en')).toBe('via Tosefta Kifshutah 6:17');
    const eruvHe = provenanceCreditLabel(eruvSample, 'he')!;
    expect(eruvHe).toBe('עפ״י תוספתא כפשוטה ו׳:י״ז');
    expect(eruvHe).not.toMatch(/[A-Za-z]/);

    const yomaSample = tkByTractate.get('yoma')!.find((e) => e.provenanceRef === 'Tosefta Kifshutah on Yoma 3:19:1')!;
    expect(yomaSample).toBeDefined();
    expect(provenanceCreditLabel(yomaSample, 'en')).toBe('via Tosefta Kifshutah 3:19');
    const yomaHe = provenanceCreditLabel(yomaSample, 'he')!;
    expect(yomaHe).toBe('עפ״י תוספתא כפשוטה ג׳:י״ט');
    expect(yomaHe).not.toMatch(/[A-Za-z]/);

    const sukSample = tkByTractate.get('sukkah')!.find((e) => e.provenanceRef === 'Tosefta Kifshutah on Sukkah 2:3:3')!;
    expect(sukSample).toBeDefined();
    expect(provenanceCreditLabel(sukSample, 'en')).toBe('via Tosefta Kifshutah 2:3');
    const sukHe = provenanceCreditLabel(sukSample, 'he')!;
    expect(sukHe).toBe('עפ״י תוספתא כפשוטה ב׳:ג׳');
    expect(sukHe).not.toMatch(/[A-Za-z]/);

    const megSample = tkByTractate.get('megillah')!.find((e) => e.provenanceRef === 'Tosefta Kifshutah on Megillah 2:12:1')!;
    expect(megSample).toBeDefined();
    expect(provenanceCreditLabel(megSample, 'en')).toBe('via Tosefta Kifshutah 2:12');
    const megHe = provenanceCreditLabel(megSample, 'he')!;
    expect(megHe).toBe('עפ״י תוספתא כפשוטה ב׳:י״ב');
    expect(megHe).not.toMatch(/[A-Za-z]/);

    const taaSample = tkByTractate.get('taanit')!.find((e) => e.provenanceRef === 'Tosefta Kifshutah on Taanit 3:1:3')!;
    expect(taaSample).toBeDefined();
    expect(provenanceCreditLabel(taaSample, 'en')).toBe('via Tosefta Kifshutah 3:1');
    const taaHe = provenanceCreditLabel(taaSample, 'he')!;
    expect(taaHe).toBe('עפ״י תוספתא כפשוטה ג׳:א׳');
    expect(taaHe).not.toMatch(/[A-Za-z]/);

    const berSample = tkByTractate.get('berakhot')!.find((e) => e.provenanceRef === 'Tosefta Kifshutah on Berakhot 3:7:1')!;
    expect(berSample).toBeDefined();
    expect(provenanceCreditLabel(berSample, 'en')).toBe('via Tosefta Kifshutah 3:7');
    const berHe = provenanceCreditLabel(berSample, 'he')!;
    expect(berHe).toBe('עפ״י תוספתא כפשוטה ג׳:ז׳');
    expect(berHe).not.toMatch(/[A-Za-z]/);

    const shekSample = tkByTractate.get('shekalim')!.find((e) => e.provenanceRef === 'Tosefta Kifshutah on Shekalim 3:9:2')!;
    expect(shekSample).toBeDefined();
    expect(provenanceCreditLabel(shekSample, 'en')).toBe('via Tosefta Kifshutah 3:9');
    const shekHe = provenanceCreditLabel(shekSample, 'he')!;
    expect(shekHe).toBe('עפ״י תוספתא כפשוטה ג׳:ט׳');
    expect(shekHe).not.toMatch(/[A-Za-z]/);

    const beitSample = tkByTractate.get('beitzah')!.find((e) => e.provenanceRef === 'Tosefta Kifshutah on Beitzah 1:12:1')!;
    expect(beitSample).toBeDefined();
    expect(provenanceCreditLabel(beitSample, 'en')).toBe('via Tosefta Kifshutah 1:12');
    const beitHe = provenanceCreditLabel(beitSample, 'he')!;
    expect(beitHe).toBe('עפ״י תוספתא כפשוטה א׳:י״ב');
    expect(beitHe).not.toMatch(/[A-Za-z]/);

    const rhSample = tkByTractate.get('rosh-hashanah')!.find((e) => e.provenanceRef === 'Tosefta Kifshutah on Rosh Hashanah 2:18:3')!;
    expect(rhSample).toBeDefined();
    expect(provenanceCreditLabel(rhSample, 'en')).toBe('via Tosefta Kifshutah 2:18');
    const rhHe = provenanceCreditLabel(rhSample, 'he')!;
    expect(rhHe).toBe('עפ״י תוספתא כפשוטה ב׳:י״ח');
    expect(rhHe).not.toMatch(/[A-Za-z]/);

    const mkSample = tkByTractate.get('moed-katan')!.find((e) => e.provenanceRef === 'Tosefta Kifshutah on Moed Katan 2:1:1')!;
    expect(mkSample).toBeDefined();
    expect(provenanceCreditLabel(mkSample, 'en')).toBe('via Tosefta Kifshutah 2:1');
    const mkHe = provenanceCreditLabel(mkSample, 'he')!;
    expect(mkHe).toBe('עפ״י תוספתא כפשוטה ב׳:א׳');
    expect(mkHe).not.toMatch(/[A-Za-z]/);

    const chagSample = tkByTractate.get('chagigah')!.find((e) => e.provenanceRef === 'Tosefta Kifshutah on Chagigah 1:4:11')!;
    expect(chagSample).toBeDefined();
    expect(provenanceCreditLabel(chagSample, 'en')).toBe('via Tosefta Kifshutah 1:4');
    const chagHe = provenanceCreditLabel(chagSample, 'he')!;
    expect(chagHe).toBe('עפ״י תוספתא כפשוטה א׳:ד׳');
    expect(chagHe).not.toMatch(/[A-Za-z]/);

    const peahSample = tkByTractate.get('peah')!.find((e) => e.provenanceRef === 'Tosefta Kifshutah on Peah 1:13:2')!;
    expect(peahSample).toBeDefined();
    expect(provenanceCreditLabel(peahSample, 'en')).toBe('via Tosefta Kifshutah 1:13');
    const peahHe = provenanceCreditLabel(peahSample, 'he')!;
    expect(peahHe).toBe('עפ״י תוספתא כפשוטה א׳:י״ג');
    expect(peahHe).not.toMatch(/[A-Za-z]/);

    const msSample = tkByTractate.get('maaser-sheni')!.find((e) => e.provenanceRef === 'Tosefta Kifshutah on Maaser Sheni 3:1:6')!;
    expect(msSample).toBeDefined();
    expect(provenanceCreditLabel(msSample, 'en')).toBe('via Tosefta Kifshutah 3:1');
    const msHe = provenanceCreditLabel(msSample, 'he')!;
    expect(msHe).toBe('עפ״י תוספתא כפשוטה ג׳:א׳');
    expect(msHe).not.toMatch(/[A-Za-z]/);

    const bikSample = tkByTractate.get('bikkurim')!.find((e) => e.provenanceRef === 'Tosefta Kifshutah on Bikkurim 2:8:11')!;
    expect(bikSample).toBeDefined();
    expect(provenanceCreditLabel(bikSample, 'en')).toBe('via Tosefta Kifshutah 2:8');
    const bikHe = provenanceCreditLabel(bikSample, 'he')!;
    expect(bikHe).toBe('עפ״י תוספתא כפשוטה ב׳:ח׳');
    expect(bikHe).not.toMatch(/[A-Za-z]/);

    const yevSample = tkByTractate.get('yevamot')!.find((e) => e.provenanceRef === 'Tosefta Kifshutah on Yevamot 14:1:5')!;
    expect(yevSample).toBeDefined();
    expect(provenanceCreditLabel(yevSample, 'en')).toBe('via Tosefta Kifshutah 14:1');
    const yevHe = provenanceCreditLabel(yevSample, 'he')!;
    expect(yevHe).toBe('עפ״י תוספתא כפשוטה י״ד:א׳');
    expect(yevHe).not.toMatch(/[A-Za-z]/);

    const ketSample = tkByTractate.get('ketubot')!.find((e) => e.provenanceRef === 'Tosefta Kifshutah on Ketubot 2:3:11')!;
    expect(ketSample).toBeDefined();
    expect(provenanceCreditLabel(ketSample, 'en')).toBe('via Tosefta Kifshutah 2:3');
    const ketHe = provenanceCreditLabel(ketSample, 'he')!;
    expect(ketHe).toBe('עפ״י תוספתא כפשוטה ב׳:ג׳');
    expect(ketHe).not.toMatch(/[A-Za-z]/);

    const nedSample = tkByTractate.get('nedarim')!.find((e) => e.provenanceRef === 'Tosefta Kifshutah on Nedarim 1:1:9')!;
    expect(nedSample).toBeDefined();
    expect(provenanceCreditLabel(nedSample, 'en')).toBe('via Tosefta Kifshutah 1:1');
    const nedHe = provenanceCreditLabel(nedSample, 'he')!;
    expect(nedHe).toBe('עפ״י תוספתא כפשוטה א׳:א׳');
    expect(nedHe).not.toMatch(/[A-Za-z]/);

    const nazSample = tkByTractate.get('nazir')!.find((e) => e.provenanceRef === 'Tosefta Kifshutah on Nazir 2:6:2')!;
    expect(nazSample).toBeDefined();
    expect(provenanceCreditLabel(nazSample, 'en')).toBe('via Tosefta Kifshutah 2:6');
    const nazHe = provenanceCreditLabel(nazSample, 'he')!;
    expect(nazHe).toBe('עפ״י תוספתא כפשוטה ב׳:ו׳');
    expect(nazHe).not.toMatch(/[A-Za-z]/);

    const sotSample = tkByTractate.get('sotah')!.find((e) => e.provenanceRef === 'Tosefta Kifshutah on Sotah 11:5:2')!;
    expect(sotSample).toBeDefined();
    expect(provenanceCreditLabel(sotSample, 'en')).toBe('via Tosefta Kifshutah 11:5');
    const sotHe = provenanceCreditLabel(sotSample, 'he')!;
    expect(sotHe).toBe('עפ״י תוספתא כפשוטה י״א:ה׳');
    expect(sotHe).not.toMatch(/[A-Za-z]/);

    const gitSample = tkByTractate.get('gittin')!.find((e) => e.provenanceRef === 'Tosefta Kifshutah on Gittin 5:6:1')!;
    expect(gitSample).toBeDefined();
    expect(provenanceCreditLabel(gitSample, 'en')).toBe('via Tosefta Kifshutah 5:6');
    const gitHe = provenanceCreditLabel(gitSample, 'he')!;
    expect(gitHe).toBe('עפ״י תוספתא כפשוטה ה׳:ו׳');
    expect(gitHe).not.toMatch(/[A-Za-z]/);

    const kidSample = tkByTractate.get('kiddushin')!.find((e) => e.provenanceRef === 'Tosefta Kifshutah on Kiddushin 4:9:2')!;
    expect(kidSample).toBeDefined();
    expect(provenanceCreditLabel(kidSample, 'en')).toBe('via Tosefta Kifshutah 4:9');
    const kidHe = provenanceCreditLabel(kidSample, 'he')!;
    expect(kidHe).toBe('עפ״י תוספתא כפשוטה ד׳:ט׳');
    expect(kidHe).not.toMatch(/[A-Za-z]/);

    const bkSample = tkByTractate.get('bava-kamma')!.find((e) => e.provenanceRef === 'Tosefta Kifshutah on Bava Kamma 10:11:6')!;
    expect(bkSample).toBeDefined();
    expect(provenanceCreditLabel(bkSample, 'en')).toBe('via Tosefta Kifshutah 10:11');
    const bkHe = provenanceCreditLabel(bkSample, 'he')!;
    expect(bkHe).toBe('עפ״י תוספתא כפשוטה י׳:י״א');
    expect(bkHe).not.toMatch(/[A-Za-z]/);

    const bmSample = tkByTractate.get('bava-metzia')!.find((e) => e.provenanceRef === 'Tosefta Kifshutah on Bava Metzia 8:27:7')!;
    expect(bmSample).toBeDefined();
    expect(provenanceCreditLabel(bmSample, 'en')).toBe('via Tosefta Kifshutah 8:27');
    const bmHe = provenanceCreditLabel(bmSample, 'he')!;
    expect(bmHe).toBe('עפ״י תוספתא כפשוטה ח׳:כ״ז');
    expect(bmHe).not.toMatch(/[A-Za-z]/);

    const bbSample = tkByTractate.get('bava-batra')!.find((e) => e.provenanceRef === 'Tosefta Kifshutah on Bava Batra 11:1:2')!;
    expect(bbSample).toBeDefined();
    expect(provenanceCreditLabel(bbSample, 'en')).toBe('via Tosefta Kifshutah 11:1');
    const bbHe = provenanceCreditLabel(bbSample, 'he')!;
    expect(bbHe).toBe('עפ״י תוספתא כפשוטה י״א:א׳');
    expect(bbHe).not.toMatch(/[A-Za-z]/);
  });

  it('captures corroborating TK and Yefeh Einayim attestations on canonical entries without duplicating cards (D-041)', () => {
    let tkCorroboratedCount = 0;
    for (const { entry } of byId.values()) {
      const tkAtt = entry.alsoAttestedBy?.find((a) => a.source === 'tosefta-kifshutah');
      if (!tkAtt) continue;
      tkCorroboratedCount++;
      expect(entry.provenance, entry.id).not.toBe('tosefta-kifshutah');
      expect(tkAtt.ref, entry.id).toMatch(/^Tosefta Kifshutah on .+ \d+:\d+:\d+$/);
      expect(tkAtt.url, entry.id).toMatch(/^https:\/\/www\.sefaria\.org\/Tosefta_Kifshutah_on_.+\.\d+\.\d+\.\d+$/);
    }
    expect(tkCorroboratedCount).toBeGreaterThan(1500);

    // Triple-corroborated showcase: Berakhot 13a:1-3 -> Tosefta Berakhot (Lieberman) 1:11 (Baseline + TK + Yefeh Einayim)
    const p13a = JSON.parse(files.get(parallelsFile('bavli', '13a'))!) as ParallelEntry[];
    const ber13aTos = p13a.find((e) => e.targetRef.canonicalRef === 'Tosefta Berakhot (Lieberman) 1:11')!;
    expect(ber13aTos).toBeDefined();
    expect(ber13aTos.provenance).toBeUndefined();
    expect(ber13aTos.alsoAttestedBy?.map((a) => a.source)).toEqual(['tosefta-kifshutah', 'yefeh-einayim']);
    expect(ber13aTos.alsoAttestedBy?.[0]?.url).toMatch(/^https:\/\/www\.sefaria\.org\/Tosefta_Kifshutah_on_Berakhot\./);

    // Dual-corroborated showcase: Berakhot 40b:3 -> Tosefta Berakhot (Lieberman) 4:5 (TK primary + Yefeh Einayim corroboration)
    const p40b = JSON.parse(files.get(parallelsFile('bavli', '40b'))!) as ParallelEntry[];
    const ber40bTos = p40b.find((e) => e.targetRef.canonicalRef === 'Tosefta Berakhot (Lieberman) 4:5')!;
    expect(ber40bTos).toBeDefined();
    expect(ber40bTos.provenance).toBe('tosefta-kifshutah');
    expect(ber40bTos.alsoAttestedBy?.map((a) => a.source)).toEqual(['yefeh-einayim']);
  });
});
