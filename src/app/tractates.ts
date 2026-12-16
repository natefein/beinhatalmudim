// Tractate catalog & verified section shapes (D-024, D-028).
// Curated tractates (Berakhot) serve prebuilt texts and precomputed parallels from public/data/.
// All other tractates in the catalog are enabled for live reading via Sefaria v3 (D-028).

import { hebrewNumeral } from '../core/hebrewNumerals';
import type { SectionSummary, Talmud } from '../core/types';

export const TRACTATES = ['berakhot', 'shabbat', 'eruvin', 'pesachim', 'yoma', 'sukkah', 'megillah', 'taanit'] as const;
export type TractateId = (typeof TRACTATES)[number];

/** Default tractate (and the first curated tractate with precomputed parallels). */
export const ACTIVE_TRACTATE: TractateId = 'berakhot';

export const isTractateId = (v: string): v is TractateId => (TRACTATES as readonly string[]).includes(v);

/** Tractates served statically from public/data/ with precomputed parallel indexes. */
export const CURATED_TRACTATES: ReadonlySet<TractateId> = new Set(['berakhot']);

export const isCuratedTractate = (id: TractateId): boolean => CURATED_TRACTATES.has(id);

/** All 8 catalog tractates are enabled in the picker (curated static + live Sefaria v3, D-028). */
export const isAvailableTractate = (_id: TractateId): boolean => true;

export interface TractateMeta {
  /** Sefaria English title for Bavli (e.g. "Taanit" without apostrophe). */
  bavliBook: string;
  /** Sefaria English title for Yerushalmi (e.g. "Jerusalem Talmud Taanit"). */
  yerushalmiBook: string;
  /** Sefaria English title for Mishnah (e.g. "Mishnah Ta'anit" — note apostrophe on Ta'anit). */
  mishnahBook: string;
  /** Hebrew tractate name (e.g. "ברכות"). */
  heBook: string;
  /** Last Bavli amud (all 8 tractates start at 2a). */
  bavliLastAmud: string;
  /** Halakha count per chapter, verified against Sefaria /api/shape/Jerusalem_Talmud_<Book>. */
  yerushalmiHalakhotPerChapter: readonly number[];
}

export const TRACTATE_META: Record<TractateId, TractateMeta> = {
  berakhot: {
    bavliBook: 'Berakhot',
    yerushalmiBook: 'Jerusalem Talmud Berakhot',
    mishnahBook: 'Mishnah Berakhot',
    heBook: 'ברכות',
    bavliLastAmud: '64a',
    yerushalmiHalakhotPerChapter: [6, 9, 6, 6, 5, 8, 5, 8, 5],
  },
  shabbat: {
    bavliBook: 'Shabbat',
    yerushalmiBook: 'Jerusalem Talmud Shabbat',
    mishnahBook: 'Mishnah Shabbat',
    heBook: 'שבת',
    bavliLastAmud: '157b',
    yerushalmiHalakhotPerChapter: [11, 7, 8, 3, 4, 9, 4, 7, 7, 6, 6, 6, 7, 4, 3, 9, 7, 3, 6, 5, 3, 6, 5, 5],
  },
  eruvin: {
    bavliBook: 'Eruvin',
    yerushalmiBook: 'Jerusalem Talmud Eruvin',
    mishnahBook: 'Mishnah Eruvin',
    heBook: 'עירובין',
    bavliLastAmud: '105a',
    yerushalmiHalakhotPerChapter: [10, 8, 10, 10, 8, 10, 10, 9, 5, 14],
  },
  pesachim: {
    bavliBook: 'Pesachim',
    yerushalmiBook: 'Jerusalem Talmud Pesachim',
    mishnahBook: 'Mishnah Pesachim',
    heBook: 'פסחים',
    bavliLastAmud: '121b',
    yerushalmiHalakhotPerChapter: [8, 7, 8, 9, 10, 6, 13, 8, 10, 7],
  },
  yoma: {
    bavliBook: 'Yoma',
    yerushalmiBook: 'Jerusalem Talmud Yoma',
    mishnahBook: 'Mishnah Yoma',
    heBook: 'יומא',
    bavliLastAmud: '88a',
    yerushalmiHalakhotPerChapter: [8, 4, 9, 6, 7, 7, 3, 7],
  },
  sukkah: {
    bavliBook: 'Sukkah',
    yerushalmiBook: 'Jerusalem Talmud Sukkah',
    mishnahBook: 'Mishnah Sukkah',
    heBook: 'סוכה',
    bavliLastAmud: '56b',
    yerushalmiHalakhotPerChapter: [12, 10, 12, 7, 8],
  },
  megillah: {
    bavliBook: 'Megillah',
    yerushalmiBook: 'Jerusalem Talmud Megillah',
    mishnahBook: 'Mishnah Megillah',
    heBook: 'מגילה',
    bavliLastAmud: '32a',
    yerushalmiHalakhotPerChapter: [12, 7, 7, 12],
  },
  taanit: {
    bavliBook: 'Taanit',
    yerushalmiBook: 'Jerusalem Talmud Taanit',
    mishnahBook: "Mishnah Ta'anit",
    heBook: 'תענית',
    bavliLastAmud: '31a',
    yerushalmiHalakhotPerChapter: [8, 14, 11, 7],
  },
};

const sectionIdCache = new Map<string, string[]>();

/** Ordered section ids for a tractate: ['2a', '2b', ..., lastAmud] or ['1:1', '1:2', ...]. */
export function getTractateSectionIds(talmud: Talmud, tractate: TractateId): string[] {
  const key = `${talmud}|${tractate}`;
  const cached = sectionIdCache.get(key);
  if (cached) return cached;
  const meta = TRACTATE_META[tractate];
  const ids: string[] = [];
  if (talmud === 'bavli') {
    const m = meta.bavliLastAmud.match(/^(\d+)([ab])$/);
    const lastDaf = m ? Number(m[1]) : 2;
    const lastSide = m?.[2] ?? 'a';
    for (let d = 2; d <= lastDaf; d++) {
      ids.push(`${d}a`);
      if (!(d === lastDaf && lastSide === 'a')) ids.push(`${d}b`);
    }
  } else {
    meta.yerushalmiHalakhotPerChapter.forEach((count, idx) => {
      const ch = idx + 1;
      for (let h = 1; h <= count; h++) ids.push(`${ch}:${h}`);
    });
  }
  sectionIdCache.set(key, ids);
  return ids;
}

/** Synchronous section summaries (segmentCount: 0) so the location picker populates immediately. */
export function getTractateSectionSummaries(talmud: Talmud, tractate: TractateId): SectionSummary[] {
  const meta = TRACTATE_META[tractate];
  return getTractateSectionIds(talmud, tractate).map((sectionId) => {
    if (talmud === 'bavli') {
      const m = sectionId.match(/^(\d+)([ab])$/);
      const heAmud = m ? `${hebrewNumeral(Number(m[1]))} ${m[2] === 'a' ? 'א' : 'ב'}` : sectionId;
      return {
        sectionId,
        displayTitle: `${meta.bavliBook} ${sectionId}`,
        hebrewTitle: `${meta.heBook} ${heAmud}`,
        segmentCount: 0,
      };
    }
    const [ch, hal] = sectionId.split(':').map(Number);
    return {
      sectionId,
      displayTitle: `Yerushalmi ${meta.bavliBook} ${sectionId}`,
      hebrewTitle: `ירושלמי ${meta.heBook} ${hebrewNumeral(ch!)}:${hebrewNumeral(hal!)}`,
      segmentCount: 0,
    };
  });
}

export function firstSectionId(talmud: Talmud, _tractate: TractateId = ACTIVE_TRACTATE): string {
  return talmud === 'bavli' ? '2a' : '1:1';
}

const BOOK_TITLE_TO_TRACTATE = new Map<string, TractateId>(
  TRACTATES.flatMap((id) => [
    [TRACTATE_META[id].bavliBook, id] as const,
    [TRACTATE_META[id].yerushalmiBook, id] as const,
  ]),
);

/** Maps a Sefaria book title (e.g. "Shabbat", "Taanit", "Berakhot") to its catalog TractateId, or null if outside the 8-tractate picker. */
export function tractateIdForBookTitle(book: string): TractateId | null {
  return BOOK_TITLE_TO_TRACTATE.get(book.trim()) ?? null;
}
