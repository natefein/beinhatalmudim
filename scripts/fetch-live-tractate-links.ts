// Offline snapshot fetcher for baseline Sefaria parallels across the 7 live catalog tractates (D-030).
// Saves compact, deterministic artifacts into raw/live-tractates/<tractate>/ so npm run build:data and
// npm test remain 100% offline-repeatable (CLAUDE.md §4, D-005).
//
// Usage:
//   npx tsx scripts/fetch-live-tractate-links.ts [--tractate <id>] [--offline] [--refetch-errors]
//
// Per tractate, saves:
//   raw/live-tractates/<tractate>/shape.json
//     - bavliLengths: Record<amud, segmentCount> (from /api/shape/<BavliBook>)
//     - yerushalmiLengths: Record<"ch:hal", segmentCount> (from /api/shape/<YerushalmiBook>)
//     - mishnahChapters: Record<ch, mishnahCount> (from /api/shape/<MishnahBook>)
//     - yerushalmiMishnahBlockLines: string[] (exact lines inside each halakha's "משנה:" block, D-016)
//   raw/live-tractates/<tractate>/yerushalmi-ch/<ch>.json
//     - compact per-chapter Mishnah block & Hadran markers extracted from Guggenheimer Hebrew
//   raw/live-tractates/<tractate>/links/bavli/<amud>.json
//   raw/live-tractates/<tractate>/links/yerushalmi/<ch>-<hal>.json
//     - compact array of kept link categories (Talmud, Mishnah, Tosefta, Midrash) with only the fields
//       used by build strategies (_id, category, type, anchorRef, ref, index_title, sourceHeRef).
//
// Polite pacing: ≥ 300 ms between requests, exponential backoff on 429/5xx, resumable cache (warm re-run = 0 calls).

import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { TRACTATES, TRACTATE_META, type TractateId, amudOrdinal, getTractateSectionIds, hasTalmud, isCuratedTractate, isTractateId } from '../src/app/tractates';
import { cleanText, isHadran, plainText, stripNikud } from '../src/lib/sanitizeSefariaText';
import { sefariaFetchHeaders } from './lib/sefariaHeaders';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const LIVE_RAW = join(ROOT, 'raw', 'live-tractates');
const API = process.env.SEFARIA_API ?? 'https://www.sefaria.org/api';
const DELAY_MS = 320;
const KEPT_CATEGORIES = new Set(['Talmud', 'Mishnah', 'Tosefta', 'Midrash']);
const GUGGENHEIMER_HE = 'The Jerusalem Talmud, edition by Heinrich W. Guggenheimer. Berlin, De Gruyter, 1999-2015';

export interface CompactLink {
  _id: string;
  category: 'Talmud' | 'Mishnah' | 'Tosefta' | 'Midrash';
  type: string;
  anchorRef: string;
  ref: string;
  index_title?: string;
  sourceHeRef?: string;
}

export interface LiveTractateShape {
  tractate: TractateId;
  bavliBook: string;
  yerushalmiBook: string;
  mishnahBook: string;
  bavliLengths: Record<string, number>;
  yerushalmiLengths: Record<string, number>;
  mishnahChapters: Record<string, number>;
  yerushalmiMishnahBlockLines: string[];
  yerushalmiHadranLines: string[];
}

interface ChapterBlockSummary {
  chapter: number;
  mishnahBlockLines: string[];
  hadranLines: string[];
}

const args = process.argv.slice(2);
const OFFLINE = args.includes('--offline');
const REFETCH_ERRORS = args.includes('--refetch-errors');
const tractateArgIdx = args.indexOf('--tractate');
const tractateArg = tractateArgIdx >= 0 ? args[tractateArgIdx + 1] : undefined;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
let lastCall = 0;
let networkCalls = 0;

async function fetchJson(url: string): Promise<unknown> {
  for (let attempt = 1; attempt <= 5; attempt++) {
    const wait = lastCall + DELAY_MS - Date.now();
    if (wait > 0) await sleep(wait);
    networkCalls++;
    let res: Response;
    try {
      res = await fetch(url, { headers: sefariaFetchHeaders('bein-hatalmudim-live-links/1.0') });
    } catch (err) {
      lastCall = Date.now();
      if (attempt === 5) throw err;
      await sleep(1500 * attempt);
      continue;
    }
    if (res.status === 429 || res.status >= 500) {
      lastCall = Date.now();
      await sleep(2000 * attempt);
      continue;
    }
    const body = await res.json();
    lastCall = Date.now();
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
    return body;
  }
  throw new Error(`Gave up after retries: ${url}`);
}

function writeCompact(file: string, data: unknown): void {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `${JSON.stringify(data)}\n`, 'utf8');
}

function compactLinks(rawLinks: unknown): CompactLink[] {
  if (!Array.isArray(rawLinks)) return [];
  const out: CompactLink[] = [];
  for (const l of rawLinks as Record<string, unknown>[]) {
    const cat = l.category;
    if (typeof cat !== 'string' || !KEPT_CATEGORIES.has(cat)) continue;
    if (typeof l.anchorRef !== 'string' || typeof l.ref !== 'string') continue;
    const item: CompactLink = {
      _id: String(l._id ?? ''),
      category: cat as CompactLink['category'],
      type: typeof l.type === 'string' ? l.type : '',
      anchorRef: l.anchorRef,
      ref: l.ref,
    };
    if (typeof l.index_title === 'string' && l.index_title) item.index_title = l.index_title;
    if (typeof l.sourceHeRef === 'string' && l.sourceHeRef) item.sourceHeRef = l.sourceHeRef;
    out.push(item);
  }
  return out;
}

function extractChapterMishnahBlocks(book: string, ch: number, v3: Record<string, unknown>): ChapterBlockSummary {
  const versions = (Array.isArray(v3.versions) ? v3.versions : []) as { language?: string; versionTitle?: string; text?: unknown }[];
  const heVer =
    versions.find((v) => v.language === 'he' && v.versionTitle === GUGGENHEIMER_HE) ??
    versions.find((v) => v.language === 'he');
  const halakhot = Array.isArray(heVer?.text) ? heVer.text : [];
  const mishnahBlockLines: string[] = [];
  const hadranLines: string[] = [];

  halakhot.forEach((halRaw, hIdx) => {
    const segs = Array.isArray(halRaw) ? halRaw : [];
    let inBlock = false;
    segs.forEach((rawLine, sIdx) => {
      const cleaned = cleanText(rawLine);
      const id = `${book} ${ch}:${hIdx + 1}:${sIdx + 1}`;
      if (isHadran(cleaned)) {
        hadranLines.push(id);
        inBlock = false;
        return;
      }
      const plain = stripNikud(plainText(cleaned));
      if (/^משנה(?=[:\s]|$)/.test(plain)) inBlock = true;
      else if (/^הלכה(?=[:\s]|$)/.test(plain)) inBlock = false;
      if (inBlock) mishnahBlockLines.push(id);
    });
  });

  return { chapter: ch, mishnahBlockLines, hadranLines };
}

async function fetchOrLoad<T>(
  file: string,
  loader: () => Promise<T>,
  tally: { cached: number; fetched: number; missing: number; errors: number },
  label: string,
): Promise<T | null> {
  if (existsSync(file)) {
    tally.cached++;
    return JSON.parse(readFileSync(file, 'utf8')) as T;
  }
  const errFile = file.replace(/\.json$/, '.error.json');
  if (existsSync(errFile) && !REFETCH_ERRORS) {
    tally.errors++;
    return null;
  }
  if (OFFLINE) {
    tally.missing++;
    return null;
  }
  try {
    const val = await loader();
    writeCompact(file, val);
    if (existsSync(errFile)) rmSync(errFile, { force: true });
    tally.fetched++;
    return val;
  } catch (err) {
    tally.errors++;
    writeCompact(errFile, { label, error: String((err as Error).message ?? err), at: new Date().toISOString() });
    console.error(`\n  ERROR ${label}: ${(err as Error).message}`);
    return null;
  }
}

async function fetchTractate(tractate: TractateId): Promise<boolean> {
  const meta = TRACTATE_META[tractate];
  const baseDir = join(LIVE_RAW, tractate);
  const tally = { cached: 0, fetched: 0, missing: 0, errors: 0 };
  const callsBefore = networkCalls;

  console.log(`\n=== ${tractate} (${[hasTalmud(tractate, 'bavli') ? meta.bavliBook : null, hasTalmud(tractate, 'yerushalmi') ? meta.yerushalmiBook : null].filter(Boolean).join(' / ')}) ===`);

  // 1. Shapes (Bavli if present, Yerushalmi if present, Mishnah) -> exact segment lengths & chapter structure
  //    (Yerushalmi-only Shekalim/Zeraim, D-035/D-036; Bavli-only Seder Kodashim, D-043)
  const hasBavli = hasTalmud(tractate, 'bavli');
  const hasYerushalmi = hasTalmud(tractate, 'yerushalmi');
  const rawShapesFile = join(baseDir, 'raw-shapes.json');
  const rawShapes = await fetchOrLoad<{
    bavli: { chapters: number[] } | null;
    yerushalmi: { chapters: number[][] } | null;
    mishnah: { chapters: number[] };
  }>(
    rawShapesFile,
    async () => {
      const bArr = hasBavli
        ? ((await fetchJson(`${API}/shape/${encodeURIComponent(meta.bavliBook.replace(/ /g, '_'))}`)) as { chapters: number[] }[])
        : null;
      const yArr = hasYerushalmi
        ? ((await fetchJson(`${API}/shape/${encodeURIComponent(meta.yerushalmiBook.replace(/ /g, '_'))}`)) as { chapters: number[][] }[])
        : null;
      const mArr = (await fetchJson(`${API}/shape/${encodeURIComponent(meta.mishnahBook.replace(/ /g, '_'))}`)) as { chapters: number[] }[];
      return { bavli: bArr ? bArr[0]! : null, yerushalmi: yArr ? yArr[0]! : null, mishnah: mArr[0]! };
    },
    tally,
    `${tractate} shapes`,
  );

  // 2. Yerushalmi chapter texts -> extract exact "משנה:" block lines (D-016)
  const jtChapters = meta.yerushalmiHalakhotPerChapter.length;
  const chapterSummaries: ChapterBlockSummary[] = [];
  for (let ch = 1; ch <= jtChapters; ch++) {
    const chFile = join(baseDir, 'yerushalmi-ch', `${ch}.json`);
    const summary = await fetchOrLoad<ChapterBlockSummary>(
      chFile,
      async () => {
        const tref = `${meta.yerushalmiBook} ${ch}`;
        const v3 = (await fetchJson(`${API}/v3/texts/${encodeURIComponent(tref)}?version=${encodeURIComponent(`hebrew|${GUGGENHEIMER_HE}`)}`)) as Record<string, unknown>;
        return extractChapterMishnahBlocks(meta.yerushalmiBook, ch, v3);
      },
      tally,
      `${meta.yerushalmiBook} ch ${ch}`,
    );
    if (summary) chapterSummaries.push(summary);
  }

  // Write unified shape.json when shapes + chapters are available
  if (rawShapes && chapterSummaries.length === jtChapters) {
    const bavliLengths: Record<string, number> = {};
    if (rawShapes.bavli) {
      for (const amud of getTractateSectionIds('bavli', tractate)) {
        // Sefaria's Bavli shape is indexed from 1a, so Tamid (25b–33b, D-043) maps by absolute ordinal.
        bavliLengths[amud] = rawShapes.bavli.chapters[amudOrdinal(amud)] ?? 0;
      }
    }
    const yerushalmiLengths: Record<string, number> = {};
    (rawShapes.yerushalmi?.chapters ?? []).forEach((halArr, cIdx) => {
      halArr.forEach((segLen, hIdx) => {
        yerushalmiLengths[`${cIdx + 1}:${hIdx + 1}`] = segLen;
      });
    });
    const mishnahChapters: Record<string, number> = {};
    rawShapes.mishnah.chapters.forEach((count, cIdx) => {
      mishnahChapters[String(cIdx + 1)] = count;
    });
    const shape: LiveTractateShape = {
      tractate,
      bavliBook: meta.bavliBook,
      yerushalmiBook: meta.yerushalmiBook,
      mishnahBook: meta.mishnahBook,
      bavliLengths,
      yerushalmiLengths,
      mishnahChapters,
      yerushalmiMishnahBlockLines: chapterSummaries.flatMap((c) => c.mishnahBlockLines),
      yerushalmiHadranLines: chapterSummaries.flatMap((c) => c.hadranLines),
    };
    writeCompact(join(baseDir, 'shape.json'), shape);
  }

  // 3. Bavli links per amud
  const bavliIds = getTractateSectionIds('bavli', tractate);
  for (let i = 0; i < bavliIds.length; i++) {
    const amud = bavliIds[i]!;
    const file = join(baseDir, 'links', 'bavli', `${amud}.json`);
    await fetchOrLoad<CompactLink[]>(
      file,
      async () => {
        const raw = await fetchJson(`${API}/links/${encodeURIComponent(`${meta.bavliBook.replace(/ /g, '_')}.${amud}`)}?with_text=0&with_sheet_links=0`);
        return compactLinks(raw);
      },
      tally,
      `${meta.bavliBook} ${amud} links`,
    );
    if ((i + 1) % 50 === 0 || i === bavliIds.length - 1) {
      process.stdout.write(`  Bavli links: ${i + 1}/${bavliIds.length} (fetched ${tally.fetched}, cached ${tally.cached})\n`);
    }
  }

  // 4. Yerushalmi links per halakha
  const jtIds = getTractateSectionIds('yerushalmi', tractate);
  for (let i = 0; i < jtIds.length; i++) {
    const hal = jtIds[i]!;
    const file = join(baseDir, 'links', 'yerushalmi', `${hal.replace(':', '-')}.json`);
    await fetchOrLoad<CompactLink[]>(
      file,
      async () => {
        const ref = `${meta.yerushalmiBook.replace(/ /g, '_')}.${hal.replace(':', '.')}`;
        const raw = await fetchJson(`${API}/links/${encodeURIComponent(ref)}?with_text=0&with_sheet_links=0`);
        return compactLinks(raw);
      },
      tally,
      `${meta.yerushalmiBook} ${hal} links`,
    );
    if ((i + 1) % 40 === 0 || i === jtIds.length - 1) {
      process.stdout.write(`  Yerushalmi links: ${i + 1}/${jtIds.length} (fetched ${tally.fetched}, cached ${tally.cached})\n`);
    }
  }

  console.log(
    `  Done ${tractate}: cached ${tally.cached} · fetched ${tally.fetched} · missing ${tally.missing} · errors ${tally.errors} · network calls ${networkCalls - callsBefore}`,
  );
  return tally.errors === 0 && tally.missing === 0;
}

async function main() {
  let targets: TractateId[];
  if (tractateArg) {
    if (!isTractateId(tractateArg) || isCuratedTractate(tractateArg)) {
      console.error(`Invalid --tractate "${tractateArg}". Expected one of: ${TRACTATES.filter((t) => !isCuratedTractate(t)).join(', ')}`);
      process.exit(1);
    }
    targets = [tractateArg];
  } else {
    targets = TRACTATES.filter((t) => !isCuratedTractate(t));
  }

  let ok = true;
  for (const t of targets) {
    const res = await fetchTractate(t);
    if (!res) ok = false;
  }
  console.log(`\nTotal network calls: ${networkCalls}`);
  if (!ok) process.exitCode = 1;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main();
}
