// Deterministic build-time macro book-level connections graph builder (D-037).
// Scans all built parallel files (curated Berakhot + all live catalog tractates), normalizes books across
// all 4 corpora (Bavli, Yerushalmi, Tosefta, Midrash), deduplicates bidirectional pairs so every unique
// parallel relationship is counted once, and emits public/data/connections.json.

import { SHAS_CATALOG } from '../../src/app/shasCatalog';
import {
  TRACTATES,
  TRACTATE_META,
  type TractateId,
  firstSectionId,
  hasTalmud,
  tractateIdForBookTitle,
} from '../../src/app/tractates';
import type {
  ConnectionBookEdge,
  ConnectionBookNode,
  ConnectionCategoryKey,
  ConnectionProvenanceKey,
  ConnectionsGraph,
  ParallelCategory,
  ParallelEntry,
  Provenance,
  Talmud,
} from '../../src/core/types';

const slugify = (s: string): string =>
  s
    .toLowerCase()
    .replace(/['’׳״]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const SHAS_BY_NORM = new Map<string, { key: string; catalogId?: TractateId; en: string; he: string }>(
  SHAS_CATALOG.flatMap((seder) =>
    seder.tractates.map((tr) => [tr.en.toLowerCase().replace(/[^a-z]/g, ''), tr] as const),
  ),
);

/** Extra Tosefta tractates outside the 48 Bavli/Yerushalmi Shas tractates (e.g. Tohorot & Eduyot). */
const EXTRA_TOSEFTA_NAMES: Record<string, { en: string; he: string }> = {
  oholot: { en: 'Oholot', he: 'אהלות' },
  tahorot: { en: 'Tahorot', he: 'טהרות' },
  kelimkamma: { en: 'Kelim Kamma', he: 'כלים קמא' },
  kelimmetzia: { en: 'Kelim Metzia', he: 'כלים מציעא' },
  kelimbatra: { en: 'Kelim Batra', he: 'כלים בתרא' },
  kelim: { en: 'Kelim', he: 'כלים' },
  parah: { en: 'Parah', he: 'פרה' },
  eduyot: { en: 'Eduyot', he: 'עדיות' },
  negaim: { en: 'Negaim', he: 'נגעים' },
  mikvaot: { en: 'Mikvaot', he: 'מקוואות' },
  zavim: { en: 'Zavim', he: 'זבים' },
  tevulyom: { en: 'Tevul Yom', he: 'טבול יום' },
  yadayim: { en: 'Yadayim', he: 'ידיים' },
  makhshirin: { en: 'Makhshirin', he: 'מכשירין' },
  oktsin: { en: 'Oktsin', he: 'עוקצין' },
  kinnim: { en: 'Kinnim', he: 'קינים' },
  middot: { en: 'Middot', he: 'מידות' },
};

const TOSEFTA_ALIASES: Record<string, string> = {
  maaserot: 'maasrot',
  hallah: 'challah',
  bikurim: 'bikkurim',
  kippurim: 'yoma',
  taaniyot: 'taanit',
  yomtov: 'beitzah',
  yebamot: 'yevamot',
  ketubbot: 'ketubot',
  nezirut: 'nazir',
  gitin: 'gittin',
  kidushin: 'kiddushin',
  babakamma: 'bavakamma',
  bavakama: 'bavakamma',
  babakama: 'bavakamma',
  babametzia: 'bavametzia',
  bavametsia: 'bavametzia',
  babametsia: 'bavametzia',
  bababatra: 'bavabatra',
  makot: 'makkot',
  shevuos: 'shevuot',
  shvuot: 'shevuot',
  avodazara: 'avodahzarah',
  avodazarah: 'avodahzarah',
  avodahzara: 'avodahzarah',
  horayos: 'horayot',
  zevahim: 'zevachim',
  menahot: 'menachot',
  hullin: 'chullin',
  chulin: 'chullin',
  bechorot: 'bekhorot',
  bekhorot: 'bekhorot',
  arachin: 'arakhin',
  erachin: 'arakhin',
  kritot: 'keritot',
  kerisos: 'keritot',
  meila: 'meilah',
  nida: 'niddah',
  nidah: 'niddah',
  meilah: 'meilah',
  sheviit: 'sheviit',
};

/** Canonical work-level English & pure-Hebrew names for Midrash works. */
const MIDRASH_WORK_MAP: Record<string, { slug: string; en: string; he: string }> = {
  Sifra: { slug: 'sifra', en: 'Sifra', he: 'ספרא' },
  'Bereshit Rabbah': { slug: 'bereshit-rabbah', en: 'Bereshit Rabbah', he: 'בראשית רבה' },
  'Shemot Rabbah': { slug: 'shemot-rabbah', en: 'Shemot Rabbah', he: 'שמות רבה' },
  'Vayikra Rabbah': { slug: 'vayikra-rabbah', en: 'Vayikra Rabbah', he: 'ויקרא רבה' },
  'Bamidbar Rabbah': { slug: 'bamidbar-rabbah', en: 'Bamidbar Rabbah', he: 'במדבר רבה' },
  'Devarim Rabbah': { slug: 'devarim-rabbah', en: 'Devarim Rabbah', he: 'דברים רבה' },
  'Shir HaShirim Rabbah': { slug: 'shir-hashirim-rabbah', en: 'Shir HaShirim Rabbah', he: 'שיר השירים רבה' },
  'Ruth Rabbah': { slug: 'ruth-rabbah', en: 'Ruth Rabbah', he: 'רות רבה' },
  'Eikhah Rabbah': { slug: 'eikhah-rabbah', en: 'Eikhah Rabbah', he: 'איכה רבה' },
  'Kohelet Rabbah': { slug: 'kohelet-rabbah', en: 'Kohelet Rabbah', he: 'קהלת רבה' },
  'Esther Rabbah': { slug: 'esther-rabbah', en: 'Esther Rabbah', he: 'אסתר רבה' },
  'Sifrei Bamidbar': { slug: 'sifrei-bamidbar', en: 'Sifrei Bamidbar', he: 'ספרי במדבר' },
  'Sifrei Devarim': { slug: 'sifrei-devarim', en: 'Sifrei Devarim', he: 'ספרי דברים' },
  'Sifrei Zuta': { slug: 'sifrei-zuta', en: 'Sifrei Zuta', he: 'ספרי זוטא' },
  'Sifrei Zuta; Midrashah shel Lod': { slug: 'sifrei-zuta', en: 'Sifrei Zuta', he: 'ספרי זוטא' },
  'Mekhilta DeRabbi Yishmael': { slug: 'mekhilta-derabbi-yishmael', en: 'Mekhilta DeRabbi Yishmael', he: 'מכילתא דרבי ישמעאל' },
  'Mekhilta DeRabbi Shimon Ben Yochai': {
    slug: 'mekhilta-derabbi-shimon',
    en: 'Mekhilta DeRabbi Shimon',
    he: 'מכילתא דרבי שמעון בן יוחאי',
  },
  'Midrash Tanchuma': { slug: 'midrash-tanchuma', en: 'Midrash Tanchuma', he: 'מדרש תנחומא' },
  'Midrash Tanchuma Buber': { slug: 'midrash-tanchuma-buber', en: 'Midrash Tanchuma Buber', he: 'מדרש תנחומא בובר' },
  'Midrash Tehillim': { slug: 'midrash-tehillim', en: 'Midrash Tehillim', he: 'מדרש תהילים' },
  'Pesikta Rabbati': { slug: 'pesikta-rabbati', en: 'Pesikta Rabbati', he: 'פסיקתא רבתי' },
  'Pesikta DeRav Kahana': { slug: 'pesikta-derav-kahana', en: 'Pesikta DeRav Kahana', he: 'פסיקתא דרב כהנא' },
  'Tanna DeBei Eliyahu Rabbah': { slug: 'tanna-debei-eliyahu-rabbah', en: 'Tanna DeBei Eliyahu Rabbah', he: 'תנא דבי אליהו רבה' },
  'Tanna DeBei Eliyahu Zuta': { slug: 'tanna-debei-eliyahu-zuta', en: 'Tanna DeBei Eliyahu Zuta', he: 'תנא דבי אליהו זוטא' },
  'Seder Olam Rabbah': { slug: 'seder-olam-rabbah', en: 'Seder Olam Rabbah', he: 'סדר עולם רבה' },
  'Pirkei DeRabbi Eliezer': { slug: 'pirkei-derabbi-eliezer', en: 'Pirkei DeRabbi Eliezer', he: 'פרקי דרבי אליעזר' },
  'Yalkut Shimoni on Torah': { slug: 'yalkut-shimoni-torah', en: 'Yalkut Shimoni on Torah', he: 'ילקוט שמעוני על התורה' },
  'Yalkut Shimoni on Nach': { slug: 'yalkut-shimoni-nach', en: 'Yalkut Shimoni on Nach', he: 'ילקוט שמעוני על נ״ך' },
  'Midrash Aggadah': { slug: 'midrash-aggadah', en: 'Midrash Aggadah', he: 'מדרש אגדה' },
  'Aggadat Bereshit': { slug: 'aggadat-bereshit', en: 'Aggadat Bereshit', he: 'אגדת בראשית' },
  'Legends of the Jews': { slug: 'legends-of-the-jews', en: 'Legends of the Jews', he: 'אגדות היהודים' },
  'Midrash Shmuel': { slug: 'midrash-shmuel', en: 'Midrash Shmuel', he: 'מדרש שמואל' },
  'Midrash Yelamdenu, Selections from Yalkut Talmud Torah': {
    slug: 'midrash-yelamdenu',
    en: 'Midrash Yelamdenu',
    he: 'מדרש ילמדנו',
  },
  'Midrash Lekach Tov on Esther': { slug: 'midrash-lekach-tov-esther', en: 'Midrash Lekach Tov on Esther', he: 'מדרש לקח טוב על אסתר' },
  'Midrash Lekach Tov on Lamentations': { slug: 'midrash-lekach-tov-lamentations', en: 'Midrash Lekach Tov on Lamentations', he: 'מדרש לקח טוב על איכה' },
  'Midrash Lekach Tov on Ruth': { slug: 'midrash-lekach-tov-ruth', en: 'Midrash Lekach Tov on Ruth', he: 'מדרש לקח טוב על רות' },
  'Midrash Lekach Tov on Song of Songs': { slug: 'midrash-lekach-tov-song-of-songs', en: 'Midrash Lekach Tov on Song of Songs', he: 'מדרש לקח טוב על שיר השירים' },
  'Bereshit Rabbati': { slug: 'bereshit-rabbati', en: 'Bereshit Rabbati', he: 'בראשית רבתי' },
  'Mishnat Rabbi Eliezer': { slug: 'mishnat-rabbi-eliezer', en: 'Mishnat Rabbi Eliezer', he: 'משנת רבי אליעזר' },
};

function categoryKey(cat: ParallelCategory): ConnectionCategoryKey {
  if (cat === 'shared-mishnah') return 'sharedMishnah';
  if (cat === 'direct-talmud') return 'directTalmud';
  if (cat === 'tosefta') return 'tosefta';
  return 'midrash';
}

function provenanceKey(prov?: Provenance): ConnectionProvenanceKey {
  if (prov === 'mesorat-hashas') return 'mesoratHashas';
  if (prov === 'tosefta-kifshutah') return 'toseftaKifshutah';
  if (prov === 'yefeh-einayim') return 'yefehEinayim';
  if (prov === 'mareh-hapanim') return 'marehHapanim';
  if (prov === 'guggenheimer') return 'guggenheimer';
  if (prov === 'text-comparison') return 'textComparison';
  return 'baseline';
}

function normalizeToseftaBook(rawBook: string): ConnectionBookNode {
  const stripped = rawBook
    .replace(/^Tosefta\s+/i, '')
    .replace(/\s*\(Lieberman\)\s*$/i, '')
    .trim();
  const normKey = stripped.toLowerCase().replace(/[^a-z]/g, '');
  const canonicalKey = TOSEFTA_ALIASES[normKey] ?? normKey;

  const shas = SHAS_BY_NORM.get(canonicalKey);
  if (shas) {
    return {
      id: `tosefta:${shas.key}`,
      corpus: 'tosefta',
      tractateId: shas.catalogId ?? null,
      titleEn: `Tosefta ${shas.en}`,
      titleHe: `תוספתא ${shas.he}`,
      readerPath: null,
    };
  }
  const extra = EXTRA_TOSEFTA_NAMES[canonicalKey];
  if (extra) {
    return {
      id: `tosefta:${slugify(extra.en)}`,
      corpus: 'tosefta',
      tractateId: null,
      titleEn: `Tosefta ${extra.en}`,
      titleHe: `תוספתא ${extra.he}`,
      readerPath: null,
    };
  }
  return {
    id: `tosefta:${slugify(stripped)}`,
    corpus: 'tosefta',
    tractateId: null,
    titleEn: `Tosefta ${stripped}`,
    titleHe: 'תוספתא',
    readerPath: null,
  };
}

function fallbackMidrashHeTitle(heRef?: string): string {
  if (!heRef) return 'מדרש';
  const cleaned = heRef
    .split(',')[0]!
    .replace(/[A-Za-z0-9]/g, '')
    .replace(/\s+[א-ת״׳]+(?:[:\-–][א-ת״׳]+)*\s*$/u, '')
    .trim();
  return /[א-ת]/.test(cleaned) ? cleaned : 'מדרש';
}

function normalizeMidrashBook(rawBook: string, heRef?: string): ConnectionBookNode {
  const trimmed = rawBook.trim();
  const direct = MIDRASH_WORK_MAP[trimmed];
  if (direct) {
    return {
      id: `midrash:${direct.slug}`,
      corpus: 'midrash',
      tractateId: null,
      titleEn: direct.en,
      titleHe: direct.he,
      readerPath: null,
    };
  }
  // Fallback: collapse comma sub-sections ("Sifra, ..." -> "Sifra")
  const base = trimmed.split(',')[0]!.trim();
  const baseHit = MIDRASH_WORK_MAP[base];
  if (baseHit) {
    return {
      id: `midrash:${baseHit.slug}`,
      corpus: 'midrash',
      tractateId: null,
      titleEn: baseHit.en,
      titleHe: baseHit.he,
      readerPath: null,
    };
  }
  return {
    id: `midrash:${slugify(base)}`,
    corpus: 'midrash',
    tractateId: null,
    titleEn: base,
    titleHe: fallbackMidrashHeTitle(heRef),
    readerPath: null,
  };
}

function buildSampleReaderPath(tractate: TractateId, talmud: Talmud, entry: ParallelEntry): string {
  const sec = encodeURIComponent(entry.sourceRef.sectionId);
  const q = new URLSearchParams();
  if (entry.sourceRef.startSegment != null) {
    const s = entry.sourceRef.startSegment;
    const en = entry.sourceRef.endSegment ?? s;
    q.set('span', s === en ? String(s) : `${s}-${en}`);
  }
  q.set('parallel', entry.id);
  q.set('cat', entry.category);
  return `/${talmud}/${tractate}/${sec}?${q.toString()}`;
}

/**
 * Builds the deterministic macro book-level connections graph across all 4 corpora from built parallel files.
 * - Includes all 12 in-catalog Bavli books, all 23 in-catalog Yerushalmi books, normalized Tosefta books
 *   (collapsing Standard & Lieberman editions), and normalized Midrash work nodes.
 * - Deduplicates bidirectional pairs via reverseId (including multi-section continuation caps) so each
 *   unique parallel relationship is counted once.
 * - Omits one-way links pointing to out-of-catalog Bavli/Yerushalmi tractates (recorded in totals.omittedOutOfCatalogTalmud).
 */
export function buildConnectionsGraph(files: Map<string, unknown>): ConnectionsGraph {
  const nodes = new Map<string, ConnectionBookNode>();

  // Pre-register all 12 in-catalog Bavli books and all 23 in-catalog Yerushalmi books in canonical Shas order.
  const shasById = new Map(
    SHAS_CATALOG.flatMap((s) => s.tractates.filter((tr) => tr.catalogId).map((tr) => [tr.catalogId!, tr] as const)),
  );
  for (const tid of TRACTATES) {
    const meta = TRACTATE_META[tid];
    const shas = shasById.get(tid);
    const displayEn = shas?.en ?? meta.bavliBook;
    if (hasTalmud(tid, 'bavli')) {
      nodes.set(`bavli:${tid}`, {
        id: `bavli:${tid}`,
        corpus: 'bavli',
        tractateId: tid,
        titleEn: `Bavli ${displayEn}`,
        titleHe: `בבלי ${meta.heBook}`,
        readerPath: `/bavli/${tid}/${firstSectionId('bavli', tid)}`,
      });
    }
    if (hasTalmud(tid, 'yerushalmi')) {
      nodes.set(`yerushalmi:${tid}`, {
        id: `yerushalmi:${tid}`,
        corpus: 'yerushalmi',
        tractateId: tid,
        titleEn: `Yerushalmi ${displayEn}`,
        titleHe: `ירושלמי ${meta.heBook}`,
        readerPath: `/yerushalmi/${tid}/${firstSectionId('yerushalmi', tid)}`,
      });
    }
  }

  // Collect all parallel entries in deterministic path order and index by id for reverseId / cap resolution.
  const orderedEntries: { tractate: TractateId; talmud: Talmud; entry: ParallelEntry }[] = [];
  const entryById = new Map<string, ParallelEntry>();
  const parallelPaths = [...files.keys()]
    .filter((p) => p.startsWith('parallels/') && p.endsWith('.json'))
    .sort((a, b) => a.localeCompare(b, 'en'));

  for (const path of parallelPaths) {
    const raw = files.get(path);
    if (!Array.isArray(raw)) continue;
    let tractate: TractateId;
    let talmud: Talmud;
    const liveMatch = path.match(/^parallels\/live-([a-z-]+)-(bavli|yerushalmi)-/);
    if (liveMatch) {
      tractate = liveMatch[1] as TractateId;
      talmud = liveMatch[2] as Talmud;
    } else if (path.startsWith('parallels/bavli-')) {
      tractate = 'berakhot';
      talmud = 'bavli';
    } else if (path.startsWith('parallels/yerushalmi-')) {
      tractate = 'berakhot';
      talmud = 'yerushalmi';
    } else {
      continue;
    }
    for (const entry of raw as ParallelEntry[]) {
      orderedEntries.push({ tractate, talmud, entry });
      entryById.set(entry.id, entry);
    }
  }

  interface EdgeAcc {
    id: string;
    source: string;
    target: string;
    sameTractate: boolean;
    total: number;
    byCategory: Record<ConnectionCategoryKey, number>;
    byProvenance: ConnectionBookEdge['byProvenance'];
    byCell: Partial<Record<`${ConnectionCategoryKey}:${ConnectionProvenanceKey}`, number>>;
    sampleReaderPath: string;
    sampleIsSegmented: boolean;
  }

  const edges = new Map<string, EdgeAcc>();
  const seenPairs = new Set<string>();
  let omittedOutOfCatalogTalmud = 0;

  for (const { tractate, talmud, entry } of orderedEntries) {
    const srcNodeId = `${talmud}:${tractate}`;
    const srcNode = nodes.get(srcNodeId);
    if (!srcNode) continue;

    let tgtNode: ConnectionBookNode | null = null;
    const t = entry.targetRef;
    if (t.corpus === 'bavli' || t.corpus === 'bavli-other') {
      const tid = tractateIdForBookTitle(t.book);
      if (tid && hasTalmud(tid, 'bavli')) {
        tgtNode = nodes.get(`bavli:${tid}`) ?? null;
      } else {
        omittedOutOfCatalogTalmud++;
        continue;
      }
    } else if (t.corpus === 'yerushalmi' || t.corpus === 'yerushalmi-other') {
      const tid = tractateIdForBookTitle(t.book);
      if (tid && hasTalmud(tid, 'yerushalmi')) {
        tgtNode = nodes.get(`yerushalmi:${tid}`) ?? null;
      } else {
        omittedOutOfCatalogTalmud++;
        continue;
      }
    } else if (t.corpus === 'tosefta') {
      const normalized = normalizeToseftaBook(t.book);
      tgtNode = nodes.get(normalized.id) ?? normalized;
      if (!nodes.has(normalized.id)) nodes.set(normalized.id, normalized);
    } else if (t.corpus === 'midrash') {
      const normalized = normalizeMidrashBook(t.book, t.heRef);
      tgtNode = nodes.get(normalized.id) ?? normalized;
      if (!nodes.has(normalized.id)) nodes.set(normalized.id, normalized);
    }
    if (!tgtNode) continue;

    // Deduplicate bidirectional pairs (including multi-section continuation caps pointing to the same reverse anchor).
    let pairKey: string;
    const rev = entry.reverseId ? entryById.get(entry.reverseId) : undefined;
    if (entry.reverseId) {
      const anchorId = rev && rev.reverseId && rev.reverseId !== entry.id ? rev.reverseId : entry.id;
      pairKey = anchorId <= entry.reverseId ? `${anchorId}||${entry.reverseId}` : `${entry.reverseId}||${anchorId}`;
    } else {
      pairKey = entry.id;
    }
    if (seenPairs.has(pairKey)) continue;
    seenPairs.add(pairKey);

    const [aId, bId] = srcNode.id <= tgtNode.id ? [srcNode.id, tgtNode.id] : [tgtNode.id, srcNode.id];
    const edgeId = `${aId}--${bId}`;
    const nodeA = nodes.get(aId)!;
    const nodeB = nodes.get(bId)!;
    const sameTractate = Boolean(nodeA.tractateId && nodeB.tractateId && nodeA.tractateId === nodeB.tractateId);

    const samplePath = buildSampleReaderPath(tractate, talmud, entry);
    const isSeg = entry.sourceRef.startSegment != null;

    let acc = edges.get(edgeId);
    if (!acc) {
      acc = {
        id: edgeId,
        source: aId,
        target: bId,
        sameTractate,
        total: 0,
        byCategory: { sharedMishnah: 0, directTalmud: 0, tosefta: 0, midrash: 0 },
        byProvenance: { baseline: 0, mesoratHashas: 0, toseftaKifshutah: 0, yefehEinayim: 0 },
        byCell: {},
        sampleReaderPath: samplePath,
        sampleIsSegmented: isSeg,
      };
      edges.set(edgeId, acc);
    } else if (!acc.sampleIsSegmented && isSeg) {
      acc.sampleReaderPath = samplePath;
      acc.sampleIsSegmented = true;
    }

    const ck = categoryKey(entry.category);
    // D-041: Track every independent attesting source (primary + corroborating across both directions of a pair)
    // while counting the unique parallel once in `total` and `byCategory`.
    const provKeys = new Set<ConnectionProvenanceKey>([provenanceKey(entry.provenance)]);
    for (const att of entry.alsoAttestedBy ?? []) provKeys.add(provenanceKey(att.source));
    if (rev) {
      provKeys.add(provenanceKey(rev.provenance));
      for (const att of rev.alsoAttestedBy ?? []) provKeys.add(provenanceKey(att.source));
    }
    acc.total++;
    acc.byCategory[ck]++;
    for (const pk of provKeys) {
      const cellKey = `${ck}:${pk}` as const;
      acc.byProvenance[pk] = (acc.byProvenance[pk] ?? 0) + 1;
      acc.byCell[cellKey] = (acc.byCell[cellKey] ?? 0) + 1;
    }
  }

  // Deterministic node ordering: Bavli (Shas order), Yerushalmi (Shas order), Tosefta (degree desc then alpha), Midrash (degree desc then alpha).
  const degree = new Map<string, number>();
  for (const e of edges.values()) {
    degree.set(e.source, (degree.get(e.source) ?? 0) + e.total);
    if (e.target !== e.source) degree.set(e.target, (degree.get(e.target) ?? 0) + e.total);
  }
  const tractateRank = new Map<string, number>(TRACTATES.map((id, i) => [id, i]));
  const corpusOrder = { bavli: 0, yerushalmi: 1, tosefta: 2, midrash: 3 } as const;

  const sortedNodes = [...nodes.values()].sort((a, b) => {
    const co = corpusOrder[a.corpus] - corpusOrder[b.corpus];
    if (co !== 0) return co;
    if (a.corpus === 'bavli' || a.corpus === 'yerushalmi') {
      return (tractateRank.get(a.tractateId ?? '') ?? 999) - (tractateRank.get(b.tractateId ?? '') ?? 999);
    }
    return (degree.get(b.id) ?? 0) - (degree.get(a.id) ?? 0) || a.titleEn.localeCompare(b.titleEn, 'en');
  });

  const sortedEdges: ConnectionBookEdge[] = [...edges.values()]
    .sort((a, b) => b.total - a.total || a.id.localeCompare(b.id, 'en'))
    .map(({ sampleIsSegmented: _, byCell, ...rest }) => {
      const nonZeroCats = Object.values(rest.byCategory).filter((n) => n > 0).length;
      const nonZeroProvs = Object.values(rest.byProvenance).filter((n) => n > 0).length;
      return nonZeroCats > 1 && nonZeroProvs > 1 ? { ...rest, byCell } : rest;
    });

  let connections = 0;
  let withinMasechet = 0;
  let crossBook = 0;
  for (const e of sortedEdges) {
    connections += e.total;
    if (e.sameTractate) withinMasechet += e.total;
    else crossBook += e.total;
  }

  return {
    schemaVersion: 1,
    nodes: sortedNodes,
    edges: sortedEdges,
    totals: {
      books: sortedNodes.length,
      connections,
      withinMasechet,
      crossBook,
      omittedOutOfCatalogTalmud,
    },
  };
}
