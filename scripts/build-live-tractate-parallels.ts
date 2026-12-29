// Build-time baseline Sefaria parallel generator for the 7 live catalog tractates (D-030).
// Reads strictly from offline snapshots in raw/live-tractates/<tractate>/ (zero network calls) and emits
// ParallelEntry[] for both Bavli and Yerushalmi sections of all 7 live tractates:
//   - Shared Mishnah (Bavli <-> Yerushalmi via Mishnah links; Yerushalmi restricted to "משנה:" blocks, D-016)
//   - Direct Talmud (Bavli <-> Yerushalmi within each live tractate + across the 7 live tractates)
//   - Mesoret HaShas Option 1 (within-tractate Bavli <-> Bavli, live7 <-> live7 bidirectional, live7 -> other one-way)
//   - Tosefta (index-only with D-016 Lieberman deduplication; hydrated live by SefariaLiveClient.getSnippet())
//   - Midrash (index-only with MIDRASH_BLOCKLIST; hydrated live by SefariaLiveClient.getSnippet())

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { TRACTATES, TRACTATE_META, type TractateId, getTractateSectionIds, hasTalmud, isCuratedTractate, tractateIdForBookTitle } from '../src/app/tractates';
import type { CompanionCorpus, ParallelEntry, RefRange, Talmud } from '../src/core/types';
import type { CompactLink, LiveTractateShape } from './fetch-live-tractate-links';
import { clusterBavliLinks, isOption1, type Cluster, type MesoratRawLink } from './lib/mesoratClusters';
import {
  type TalmudCorpus,
  capToFirstSection,
  parallelId,
  parseTalmudRef,
  sefariaUrl,
  splitIntoPieces,
  talmudCanonical,
} from './refs';
import { MIDRASH_BLOCKLIST } from './strategies/midrashStrategy';
import type { BuildNotes } from './strategies/strategy.interface';
import { type TalmudAnchor, pairEntries } from './strategies/talmudPairs';
import { parseToseftaRef } from './strategies/toseftaStrategy';
import { buildToseftaKifshutahEntries } from './mine-tosefta-kifshutah';
import { BuildOfflineTextLookup, guardMesoratIntroAnchor } from './lib/catalogRemediation';
import { buildMesoratLinePairs } from './lib/mesoratLinePairs';

const ANCHORED_COMPANION_REF_RE = /\s\d+(?:[ab])?(?::\d+)*(?:-[\d:]+[ab]?)?$/;

const PRIMARY_MISHNAH_TYPE: Record<Talmud, string> = {
  bavli: 'mishnah in talmud',
  yerushalmi: 'related passage',
};

const BLOCKED_MIDRASH = new Set<string>(MIDRASH_BLOCKLIST);
/**
 * Single-line Mesoret HaShas links, published one by one after both texts were read (D-079). Option 1 (D-026) leaves
 * single-line links out as a rule; this list is the only way around it. Keyed by Sefaria link id.
 */
export const VERIFIED_SINGLE_LINE_LINKS: ReadonlyMap<string, string> = new Map([
  ['5b225c7a87ca670017e7a2f6', 'Shabbat 45b:2 <> Beitzah 40a:14'], // the mishnah "אין משקין ושוחטין את המדבריות", quoted on 45b
]);
const isVerifiedSingleLine = (c: Cluster) => c.links.length === 1 && VERIFIED_SINGLE_LINE_LINKS.has(c.links[0]!.id);
const isShippable = (c: Cluster) => (isOption1(c) || isVerifiedSingleLine(c)) && c.links.every((l) => l.src.start != null && l.tgt.start != null);
const lines = (amud: string, [lo, hi]: readonly [number, number]) => (lo === hi ? `${amud}:${lo}` : `${amud}:${lo}-${hi}`);

export interface LiveTractateBundle {
  tractate: TractateId;
  shape: LiveTractateShape;
  bavli: TalmudCorpus;
  yerushalmi: TalmudCorpus;
  mishnahBlockLines: ReadonlySet<string>;
  hadranLines: ReadonlySet<string>;
  links: Record<Talmud, CompactLink[]>;
}

function readJson<T>(file: string): T {
  return JSON.parse(readFileSync(file, 'utf8')) as T;
}

function readLinksDir(dir: string): CompactLink[] {
  if (!existsSync(dir)) return [];
  const out: CompactLink[] = [];
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.json') && !x.endsWith('.error.json')).sort()) {
    out.push(...readJson<CompactLink[]>(join(dir, f)));
  }
  return out;
}

export function loadLiveTractateBundles(rawDir: string): Map<TractateId, LiveTractateBundle> {
  const root = join(rawDir, 'live-tractates');
  const bundles = new Map<TractateId, LiveTractateBundle>();
  if (!existsSync(root)) return bundles;

  for (const tractate of TRACTATES) {
    if (isCuratedTractate(tractate)) continue;
    const dir = join(root, tractate);
    const shapeFile = join(dir, 'shape.json');
    if (!existsSync(shapeFile)) continue;

    const shape = readJson<LiveTractateShape>(shapeFile);
    const bavliOrder = getTractateSectionIds('bavli', tractate);
    const jtOrder = getTractateSectionIds('yerushalmi', tractate);
    const bavli: TalmudCorpus = {
      talmud: 'bavli',
      book: shape.bavliBook,
      order: bavliOrder,
      lengths: new Map(bavliOrder.map((id) => [id, shape.bavliLengths[id] ?? 0])),
    };
    const yerushalmi: TalmudCorpus = {
      talmud: 'yerushalmi',
      book: shape.yerushalmiBook,
      order: jtOrder,
      lengths: new Map(jtOrder.map((id) => [id, shape.yerushalmiLengths[id] ?? 0])),
    };
    bundles.set(tractate, {
      tractate,
      shape,
      bavli,
      yerushalmi,
      mishnahBlockLines: new Set(shape.yerushalmiMishnahBlockLines),
      hadranLines: new Set(shape.yerushalmiHadranLines),
      links: {
        bavli: readLinksDir(join(dir, 'links', 'bavli')),
        yerushalmi: readLinksDir(join(dir, 'links', 'yerushalmi')),
      },
    });
  }
  return bundles;
}

const compareMishnah = (a: string, b: string) => {
  const [ac, am] = a.split(':').map(Number) as [number, number];
  const [bc, bm] = b.split(':').map(Number) as [number, number];
  return ac - bc || am - bm;
};

function expandMishnahRef(mishnahBook: string, ref: string, lengths: Map<number, number>): string[] | 'chapter-level' | null {
  const prefix = `${mishnahBook} `;
  if (!ref.startsWith(prefix)) return null;
  const body = ref.slice(prefix.length);
  if (/^\d+(-\d+)?$/.test(body)) return 'chapter-level';
  const m = body.match(/^(\d+):(\d+)(?:-(?:(\d+):)?(\d+))?$/);
  if (!m) return null;
  const c1 = Number(m[1]);
  const m1 = Number(m[2]);
  const c2 = m[3] ? Number(m[3]) : c1;
  const m2 = m[4] ? Number(m[4]) : m1;
  const out: string[] = [];
  for (let c = c1; c <= c2; c++) {
    const from = c === c1 ? m1 : 1;
    const to = c === c2 ? m2 : (lengths.get(c) ?? 0);
    for (let i = from; i <= to; i++) out.push(`${c}:${i}`);
  }
  return out;
}

function restrictToMishnahBlock(corpus: TalmudCorpus, pieces: RefRange[], blockLines: ReadonlySet<string>): TalmudAnchor | null {
  const kept: RefRange[] = [];
  for (const p of pieces) {
    let run: number[] = [];
    const flush = () => {
      if (run.length) {
        const s = run[0]!;
        const e = run.at(-1)!;
        kept.push({ ...p, startSegment: s, endSegment: e, canonicalRef: talmudCanonical(corpus, p.sectionId, s, e) });
      }
      run = [];
    };
    for (let i = p.startSegment!; i <= p.endSegment!; i++) {
      if (blockLines.has(`${corpus.book} ${p.sectionId}:${i}`)) run.push(i);
      else flush();
    }
    flush();
  }
  return kept.length ? { pieces: kept, cap: kept[0]! } : null;
}

function buildSharedMishnah(b: LiveTractateBundle, notes: BuildNotes): ParallelEntry[] {
  if (!hasTalmud(b.tractate, 'bavli') || !hasTalmud(b.tractate, 'yerushalmi')) return [];
  const chapterLengths = new Map(Object.entries(b.shape.mishnahChapters).map(([ch, n]) => [Number(ch), n]));
  const anchors = new Map<string, { bavli: Map<string, TalmudAnchor>; yerushalmi: Map<string, TalmudAnchor> }>();
  const slot = (k: string) => {
    let s = anchors.get(k);
    if (!s) anchors.set(k, (s = { bavli: new Map(), yerushalmi: new Map() }));
    return s;
  };

  for (const side of ['bavli', 'yerushalmi'] as const) {
    const corpus = b[side];
    for (const l of b.links[side]) {
      if (l.category !== 'Mishnah' || !l.ref.startsWith(`${b.shape.mishnahBook} `)) continue;
      const keys = expandMishnahRef(b.shape.mishnahBook, l.ref, chapterLengths);
      if (!keys || keys === 'chapter-level') continue;
      if (l.type !== PRIMARY_MISHNAH_TYPE[side]) continue;
      const span = parseTalmudRef(corpus, l.anchorRef);
      if (!span) continue;
      let anchor: TalmudAnchor | null = { pieces: splitIntoPieces(corpus, span), cap: capToFirstSection(corpus, span) };
      if (side === 'yerushalmi') {
        anchor = restrictToMishnahBlock(corpus, anchor.pieces, b.mishnahBlockLines);
        if (!anchor) continue;
      }
      for (const k of keys) slot(k)[side].set(anchor.pieces.map((p) => p.canonicalRef).join('|'), anchor);
    }
  }

  const pairs = new Map<string, { bavli: TalmudAnchor; yerushalmi: TalmudAnchor; mishnayot: Set<string> }>();
  for (const [k, s] of anchors) {
    for (const [bk, bv] of s.bavli) {
      for (const [yk, yv] of s.yerushalmi) {
        const key = `${bk} <> ${yk}`;
        const p = pairs.get(key) ?? { bavli: bv, yerushalmi: yv, mishnayot: new Set<string>() };
        p.mishnayot.add(k);
        pairs.set(key, p);
      }
    }
  }

  const out: ParallelEntry[] = [];
  for (const { bavli, yerushalmi, mishnayot } of pairs.values()) {
    const note = `${b.shape.mishnahBook} ${[...mishnayot].sort(compareMishnah).join(', ')}`;
    out.push(...pairEntries('shared-mishnah', bavli, yerushalmi, { linkTypes: [PRIMARY_MISHNAH_TYPE.bavli, PRIMARY_MISHNAH_TYPE.yerushalmi], note }));
  }
  notes.count('liveBaseline.sharedMishnahPairs', pairs.size);
  return out;
}

function buildDirectTalmud(bundles: Map<TractateId, LiveTractateBundle>, notes: BuildNotes): ParallelEntry[] {
  // Collect all Bavli <-> Yerushalmi pairs where BOTH books are in the 7 live catalog tractates.
  const bavliByBook = new Map<string, LiveTractateBundle>();
  const jtByBook = new Map<string, LiveTractateBundle>();
  for (const b of bundles.values()) {
    if (hasTalmud(b.tractate, 'bavli')) bavliByBook.set(b.bavli.book, b);
    if (hasTalmud(b.tractate, 'yerushalmi')) jtByBook.set(b.yerushalmi.book, b);
  }

  const pairs = new Map<string, { bBundle: LiveTractateBundle; yBundle: LiveTractateBundle; bavliRef: string; yerRef: string; types: Set<string> }>();
  const add = (bBundle: LiveTractateBundle, yBundle: LiveTractateBundle, bavliRef: string, yerRef: string, type: string) => {
    const key = `${bavliRef} <> ${yerRef}`;
    const p = pairs.get(key) ?? { bBundle, yBundle, bavliRef, yerRef, types: new Set<string>() };
    p.types.add(type);
    pairs.set(key, p);
  };

  for (const b of bundles.values()) {
    for (const l of b.links.bavli) {
      if (l.category !== 'Talmud' || !l.ref.startsWith('Jerusalem Talmud ')) continue;
      const yBook = l.index_title ?? l.ref.replace(/ \d.*$/, '');
      const yBundle = jtByBook.get(yBook);
      if (yBundle) add(b, yBundle, l.anchorRef, l.ref, l.type);
    }
    for (const l of b.links.yerushalmi) {
      if (l.category !== 'Talmud' || l.ref.startsWith('Jerusalem Talmud ')) continue;
      const bBook = l.index_title ?? l.ref.replace(/ \d.*$/, '');
      const bBundle = bavliByBook.get(bBook);
      if (bBundle) add(bBundle, b, l.ref, l.anchorRef, l.type);
    }
  }

  const out: ParallelEntry[] = [];
  for (const { bBundle, yBundle, bavliRef, yerRef, types } of pairs.values()) {
    const bs = parseTalmudRef(bBundle.bavli, bavliRef);
    const ys = parseTalmudRef(yBundle.yerushalmi, yerRef);
    if (!bs || !ys) continue;
    out.push(
      ...pairEntries(
        'direct-talmud',
        { pieces: splitIntoPieces(bBundle.bavli, bs), cap: capToFirstSection(bBundle.bavli, bs) },
        { pieces: splitIntoPieces(yBundle.yerushalmi, ys), cap: capToFirstSection(yBundle.yerushalmi, ys) },
        { linkTypes: [...types], note: null },
      ),
    );
  }
  notes.count('liveBaseline.directTalmudPairs', pairs.size);
  return out;
}

function buildMesoratHashas(
  bundles: Map<TractateId, LiveTractateBundle>,
  lookup: BuildOfflineTextLookup,
  notes: BuildNotes,
): ParallelEntry[] {
  const out: ParallelEntry[] = [];
  const crossLiveSeen = new Set<string>();

  for (const b of bundles.values()) {
    if (!hasTalmud(b.tractate, 'bavli')) continue;
    const heRefByTarget = new Map<string, string>();
    for (const l of b.links.bavli) {
      if (l.category === 'Talmud' && l.sourceHeRef) heRefByTarget.set(l.ref, l.sourceHeRef);
    }

    const clusters = clusterBavliLinks(b.links.bavli as unknown as MesoratRawLink[], b.bavli.book).clusters.filter(isShippable);
    for (const c of clusters) {
      const linkTypes = [...new Set(c.links.map((l) => (l.type === '(none)' ? '' : l.type)))].sort();
      const srcSpan = parseTalmudRef(b.bavli, `${b.bavli.book} ${lines(c.srcAmud, c.srcLines)}`);
      if (!srcSpan) continue;
      const rawSource = splitIntoPieces(b.bavli, srcSpan)[0]!;
      const source = guardMesoratIntroAnchor(b.bavli, b.tractate, rawSource, lookup, notes);
      if (!source) continue;

      // 1. Within-tractate Bavli <-> Bavli pair
      if (c.within) {
        const tgtSpan = parseTalmudRef(b.bavli, `${b.bavli.book} ${lines(c.tgtAmud, c.tgtLines)}`);
        if (!tgtSpan) continue;
        const rawTarget = splitIntoPieces(b.bavli, tgtSpan)[0]!;
        const target = guardMesoratIntroAnchor(b.bavli, b.tractate, rawTarget, lookup, notes);
        if (!target || target.canonicalRef === source.canonicalRef) continue;
        out.push(
          ...pairEntries(
            'direct-talmud',
            { pieces: [source], cap: source },
            { pieces: [target], cap: target },
            { linkTypes, note: null, provenance: 'mesorat-hashas' },
          ),
        );
        notes.count('liveBaseline.mesoratWithinPairs');
        continue;
      }

      const tgtTractate = tractateIdForBookTitle(c.tgtTractate);
      // Berakhot <-> live7 pairs are already built bidirectionally by MesoratHashasStrategy (D-029).
      if (tgtTractate === 'berakhot') continue;

      // 2. Cross-tractate live7 <-> live7 pair (bidirectional, hydrated via live getSection)
      const tgtBundle = tgtTractate ? bundles.get(tgtTractate) : undefined;
      if (tgtBundle) {
        const tgtSpan = parseTalmudRef(tgtBundle.bavli, `${tgtBundle.bavli.book} ${lines(c.tgtAmud, c.tgtLines)}`);
        if (!tgtSpan) continue;
        const rawTarget = splitIntoPieces(tgtBundle.bavli, tgtSpan)[0]!;
        const target = guardMesoratIntroAnchor(tgtBundle.bavli, tgtBundle.tractate, rawTarget, lookup, notes);
        if (!target) continue;
        const pairKey = [source.canonicalRef, target.canonicalRef].sort().join(' <> ');
        if (crossLiveSeen.has(pairKey)) continue;
        crossLiveSeen.add(pairKey);
        out.push(
          ...pairEntries(
            'direct-talmud',
            { pieces: [source], cap: source },
            { pieces: [target], cap: target },
            { linkTypes, note: null, provenance: 'mesorat-hashas' },
          ),
        );
        notes.count('liveBaseline.mesoratCrossCatalogPairs');
        continue;
      }

      // 3. Cross-tractate live7 -> non-catalog Bavli (one-way, hydrated on demand via live getSnippet)
      const tgtCanonical = `${c.tgtTractate} ${lines(c.tgtAmud, c.tgtLines)}`;
      const sampleHeRef = c.links.map((l) => heRefByTarget.get(`${l.tgt.tractate} ${l.tgt.amud}${l.tgt.start ? `:${l.tgt.start}` : ''}`)).find(Boolean)
        ?? heRefByTarget.get(tgtCanonical);
      const target: RefRange = {
        corpus: 'bavli-other',
        book: c.tgtTractate,
        sectionId: `${c.tgtTractate} ${c.tgtAmud}`,
        startSegment: c.tgtLines[0],
        endSegment: c.tgtLines[1],
        canonicalRef: tgtCanonical,
        ...(sampleHeRef && /^[א-ת]/.test(sampleHeRef) && !/[A-Za-z]/.test(sampleHeRef) ? { heRef: sampleHeRef } : {}),
      };
      out.push({
        id: parallelId(source, target),
        sourceRef: source,
        targetRef: target,
        category: 'direct-talmud',
        sources: ['direct-talmud'],
        linkTypes,
        note: null,
        sourceAnchor: null,
        sefariaUrl: sefariaUrl(tgtCanonical),
        reverseId: null,
        snippetId: tgtCanonical,
        provenance: 'mesorat-hashas',
      });
      notes.count('liveBaseline.mesoratOtherEntries');
    }
  }
  return out;
}

function parseCompanionTarget(kind: CompanionCorpus, ref: string, collection: string, heRef?: string): RefRange | null {
  const trimmed = ref.trim();
  if (!trimmed) return null;
  const rm = trimmed.match(/^(.*?)(?:-([\d:]+[ab]?))?$/);
  if (!rm) return null;
  const startStr = rm[1]!;
  const endStr = rm[2] ?? null;
  const segMatch = startStr.match(/^(.*\d[ab]?):(\d+)$/);

  const validHeRef = heRef && /^[א-ת]/.test(heRef) && !/[A-Za-z]/.test(heRef) ? heRef : undefined;

  if (!segMatch) {
    return {
      corpus: kind,
      book: collection,
      sectionId: startStr,
      canonicalRef: trimmed,
      ...(validHeRef ? { heRef: validHeRef } : {}),
    };
  }
  const sectionId = segMatch[1]!;
  const s = Number(segMatch[2]);
  const e = endStr === null ? s : /^\d+$/.test(endStr) ? Number(endStr) : s;
  return {
    corpus: kind,
    book: collection,
    sectionId,
    startSegment: s,
    endSegment: Math.max(s, e),
    canonicalRef: trimmed,
    ...(validHeRef ? { heRef: validHeRef } : {}),
  };
}

function buildIndexOnlyCompanions(b: LiveTractateBundle, kind: 'tosefta' | 'midrash', notes: BuildNotes): ParallelEntry[] {
  const sefariaCat = kind === 'tosefta' ? 'Tosefta' : 'Midrash';
  const rawLinks: { origin: Talmud; link: CompactLink; collection: string }[] = [];
  for (const origin of ['bavli', 'yerushalmi'] as const) {
    for (const link of b.links[origin]) {
      if (link.category !== sefariaCat) continue;
      const collection = link.index_title ?? link.ref.replace(/ [\d:]+.*$/, '');
      if (kind === 'midrash' && BLOCKED_MIDRASH.has(collection)) {
        notes.count('liveBaseline.midrashDroppedBlocklist');
        continue;
      }
      // D-034 Tier 1.3: filter unanchored whole-book / whole-treatise companion refs with no numeric section/segment
      // (e.g. "Sifra, Baraita DeRabbi Yishmael" with no Middah number).
      if (!ANCHORED_COMPANION_REF_RE.test(link.ref.trim())) {
        notes.count(`liveBaseline.${kind}DroppedUnanchored`);
        continue;
      }
      rawLinks.push({ origin, link, collection });
    }
  }

  let kept = rawLinks;
  if (kind === 'tosefta') {
    // D-016 Lieberman deduplication: prefer standard Tosefta over Lieberman on the same source line + tractate + chapter.
    const groups = new Map<string, { item: (typeof rawLinks)[number]; lieberman: boolean }[]>();
    const ungrouped: (typeof rawLinks)[number][] = [];
    for (const item of rawLinks) {
      const key = parseToseftaRef(item.link.ref);
      const span = parseTalmudRef(b[item.origin], item.link.anchorRef);
      if (!key || !span) {
        ungrouped.push(item);
        continue;
      }
      const first = splitIntoPieces(b[item.origin], span)[0]!;
      const g = `${item.origin}|${first.book} ${first.sectionId}:${first.startSegment}|${key.tractate}|${key.chapter}`;
      groups.set(g, [...(groups.get(g) ?? []), { item, lieberman: key.lieberman }]);
    }
    kept = [...ungrouped];
    for (const members of groups.values()) {
      const hasStandard = members.some((m) => !m.lieberman);
      for (const m of members) {
        if (hasStandard && m.lieberman) notes.count('liveBaseline.toseftaDroppedLieberman');
        else kept.push(m.item);
      }
    }
  }

  const out: ParallelEntry[] = [];
  for (const { origin, link, collection } of kept) {
    const corpus = b[origin];
    const span = parseTalmudRef(corpus, link.anchorRef);
    if (!span) continue;
    const target = parseCompanionTarget(kind, link.ref, collection, link.sourceHeRef);
    if (!target) continue;
    for (const source of splitIntoPieces(corpus, span)) {
      out.push({
        id: parallelId(source, target),
        sourceRef: source,
        targetRef: target,
        category: kind,
        sources: [kind],
        linkTypes: [link.type],
        note: null,
        sourceAnchor: null,
        sefariaUrl: sefariaUrl(target.canonicalRef),
        reverseId: null,
        snippetId: target.canonicalRef,
      });
    }
  }
  notes.count(`liveBaseline.${kind}Entries`, out.length);
  return out;
}

export function buildLiveBaselineParallels(
  rawDir: string,
  notes: BuildNotes,
): { entries: ParallelEntry[]; bundles: Map<TractateId, LiveTractateBundle> } {
  const bundles = loadLiveTractateBundles(rawDir);
  if (bundles.size === 0) return { entries: [], bundles };

  const entries: ParallelEntry[] = [];
  for (const b of bundles.values()) {
    entries.push(...buildSharedMishnah(b, notes));
    entries.push(...buildIndexOnlyCompanions(b, 'tosefta', notes));
    entries.push(...buildIndexOnlyCompanions(b, 'midrash', notes));
  }
  entries.push(...buildDirectTalmud(bundles, notes));
  const lookup = new BuildOfflineTextLookup(rawDir);
  entries.push(...buildMesoratHashas(bundles, lookup, notes));
  // D-103: single-line links, and links whose line was found, from the reviewed lists.
  entries.push(...buildMesoratLinePairs(bundles, rawDir, notes));

  // D-032: Tosefta Kifshutah parallels for any live tractate with an offline raw/tk-cache/<tractate>/ snapshot.
  const baselineSnapshot = [...entries];
  for (const b of bundles.values()) {
    entries.push(
      ...buildToseftaKifshutahEntries(b.tractate, {
        rawDir,
        bavli: b.bavli,
        yerushalmi: b.yerushalmi,
        hadranLines: b.hadranLines,
        baselineEntries: baselineSnapshot,
        notes,
      }),
    );
  }

  return { entries, bundles };
}
