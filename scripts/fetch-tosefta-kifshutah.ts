// Offline snapshot fetcher for Tosefta Kifshutah pilot & multi-tractate mining (Pass 1).
// Caches TK shape, TK chapter texts, TK chapter links, Tosefta (Lieberman) chapter texts,
// and ONLY the distinct Bavli amudim / Yerushalmi halakhot cited by TK into raw/tk-cache/<tractate>/.
//
// Usage:
//   npx tsx scripts/fetch-tosefta-kifshutah.ts [--tractate pesachim] [--offline] [--refetch-errors]

import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { TRACTATE_META, type TractateId, hasTalmud, isCuratedTractate, isTractateId } from '../src/app/tractates';
import { sefariaFetchHeaders } from './lib/sefariaHeaders';
import { extractProseYerushalmiRefs } from './lib/tkProseRefs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const TK_RAW = join(ROOT, 'raw', 'tk-cache');
const API = process.env.SEFARIA_API ?? 'https://www.sefaria.org/api';
const DELAY_MS = 340;

const args = process.argv.slice(2);
const OFFLINE = args.includes('--offline');
const REFETCH_ERRORS = args.includes('--refetch-errors');
const tractateArgIdx = args.indexOf('--tractate');
const tractateArg = tractateArgIdx >= 0 ? args[tractateArgIdx + 1] : 'pesachim';

if (!tractateArg || !isTractateId(tractateArg)) {
  console.error(`Unknown --tractate: ${tractateArg}`);
  process.exit(1);
}
const TRACTATE: TractateId = tractateArg;

/** Sefaria title stems for Tosefta Kifshutah and Tosefta (Lieberman) per Lieberman tractate (none for post-Lieberman Nezikin, D-042). */
const TK_BOOK_TITLE: Partial<Record<TractateId, { tk: string; tosefta: string }>> = {
  berakhot: { tk: 'Tosefta Kifshutah on Berakhot', tosefta: 'Tosefta Berakhot (Lieberman)' },
  peah: { tk: 'Tosefta Kifshutah on Peah', tosefta: 'Tosefta Peah (Lieberman)' },
  demai: { tk: 'Tosefta Kifshutah on Demai', tosefta: 'Tosefta Demai (Lieberman)' },
  kilayim: { tk: 'Tosefta Kifshutah on Kilayim', tosefta: 'Tosefta Kilayim (Lieberman)' },
  sheviit: { tk: 'Tosefta Kifshutah on Sheviit', tosefta: 'Tosefta Sheviit (Lieberman)' },
  terumot: { tk: 'Tosefta Kifshutah on Terumot', tosefta: 'Tosefta Terumot (Lieberman)' },
  maasrot: { tk: 'Tosefta Kifshutah on Maasrot', tosefta: 'Tosefta Maasrot (Lieberman)' },
  'maaser-sheni': { tk: 'Tosefta Kifshutah on Maaser Sheni', tosefta: 'Tosefta Maaser Sheni (Lieberman)' },
  challah: { tk: 'Tosefta Kifshutah on Challah', tosefta: 'Tosefta Challah (Lieberman)' },
  orlah: { tk: 'Tosefta Kifshutah on Orlah', tosefta: 'Tosefta Orlah (Lieberman)' },
  bikkurim: { tk: 'Tosefta Kifshutah on Bikkurim', tosefta: 'Tosefta Bikkurim (Lieberman)' },
  shabbat: { tk: 'Tosefta Kifshutah on Shabbat', tosefta: 'Tosefta Shabbat (Lieberman)' },
  eruvin: { tk: 'Tosefta Kifshutah on Eruvin', tosefta: 'Tosefta Eruvin (Lieberman)' },
  pesachim: { tk: 'Tosefta Kifshutah on Pesachim', tosefta: 'Tosefta Pesachim (Lieberman)' },
  shekalim: { tk: 'Tosefta Kifshutah on Shekalim', tosefta: 'Tosefta Shekalim (Lieberman)' },
  yoma: { tk: 'Tosefta Kifshutah on Yoma', tosefta: 'Tosefta Yoma (Lieberman)' },
  sukkah: { tk: 'Tosefta Kifshutah on Sukkah', tosefta: 'Tosefta Sukkah (Lieberman)' },
  beitzah: { tk: 'Tosefta Kifshutah on Beitzah', tosefta: 'Tosefta Beitzah (Lieberman)' },
  'rosh-hashanah': { tk: 'Tosefta Kifshutah on Rosh Hashanah', tosefta: 'Tosefta Rosh Hashanah (Lieberman)' },
  taanit: { tk: 'Tosefta Kifshutah on Taanit', tosefta: 'Tosefta Taanit (Lieberman)' },
  megillah: { tk: 'Tosefta Kifshutah on Megillah', tosefta: 'Tosefta Megillah (Lieberman)' },
  'moed-katan': { tk: 'Tosefta Kifshutah on Moed Katan', tosefta: 'Tosefta Moed Katan (Lieberman)' },
  chagigah: { tk: 'Tosefta Kifshutah on Chagigah', tosefta: 'Tosefta Chagigah (Lieberman)' },
  yevamot: { tk: 'Tosefta Kifshutah on Yevamot', tosefta: 'Tosefta Yevamot (Lieberman)' },
  ketubot: { tk: 'Tosefta Kifshutah on Ketubot', tosefta: 'Tosefta Ketubot (Lieberman)' },
  nedarim: { tk: 'Tosefta Kifshutah on Nedarim', tosefta: 'Tosefta Nedarim (Lieberman)' },
  nazir: { tk: 'Tosefta Kifshutah on Nazir', tosefta: 'Tosefta Nazir (Lieberman)' },
  sotah: { tk: 'Tosefta Kifshutah on Sotah', tosefta: 'Tosefta Sotah (Lieberman)' },
  gittin: { tk: 'Tosefta Kifshutah on Gittin', tosefta: 'Tosefta Gittin (Lieberman)' },
  kiddushin: { tk: 'Tosefta Kifshutah on Kiddushin', tosefta: 'Tosefta Kiddushin (Lieberman)' },
  'bava-kamma': { tk: 'Tosefta Kifshutah on Bava Kamma', tosefta: 'Tosefta Bava Kamma (Lieberman)' },
  'bava-metzia': { tk: 'Tosefta Kifshutah on Bava Metzia', tosefta: 'Tosefta Bava Metzia (Lieberman)' },
  'bava-batra': { tk: 'Tosefta Kifshutah on Bava Batra', tosefta: 'Tosefta Bava Batra (Lieberman)' },
};

export interface TkLinkRecord {
  ref: string;
  anchorRef: string;
  sourceRef?: string;
  type: string;
  category: string;
  sourceHeRef?: string;
}

export interface TkShape {
  title: string;
  heTitle?: string;
  length: number;
  chapters: number[][];
}

export interface CachedV3Text {
  ref: string;
  heRef?: string;
  versions: {
    language?: string;
    actualLanguage?: string;
    versionTitle?: string;
    license?: string;
    text?: unknown;
  }[];
  available_versions?: {
    language?: string;
    actualLanguage?: string;
    versionTitle?: string;
    license?: string;
  }[];
}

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
      res = await fetch(url, { headers: sefariaFetchHeaders('bein-hatalmudim-tk-pilot/1.0') });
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
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
    return body;
  }
  throw new Error(`Gave up after retries: ${url}`);
}

function writeCompact(file: string, data: unknown): void {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `${JSON.stringify(data)}\n`, 'utf8');
}

function compactTkLinks(raw: unknown): TkLinkRecord[] {
  if (!Array.isArray(raw)) return [];
  const out: TkLinkRecord[] = [];
  for (const item of raw as Record<string, unknown>[]) {
    if (typeof item.ref !== 'string' || typeof item.anchorRef !== 'string') continue;
    const rec: TkLinkRecord = {
      ref: item.ref,
      anchorRef: item.anchorRef,
      type: typeof item.type === 'string' ? item.type : '',
      category: typeof item.category === 'string' ? item.category : '',
    };
    if (typeof item.sourceRef === 'string') rec.sourceRef = item.sourceRef;
    if (typeof item.sourceHeRef === 'string') rec.sourceHeRef = item.sourceHeRef;
    out.push(rec);
  }
  return out;
}

function compactV3(raw: unknown): CachedV3Text | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if ('error' in r && r.error) return null;
  const versions = Array.isArray(r.versions)
    ? (r.versions as Record<string, unknown>[]).map((v) => ({
        language: typeof v.language === 'string' ? v.language : undefined,
        actualLanguage: typeof v.actualLanguage === 'string' ? v.actualLanguage : undefined,
        versionTitle: typeof v.versionTitle === 'string' ? v.versionTitle : undefined,
        license: typeof v.license === 'string' ? v.license : undefined,
        text: v.text,
      }))
    : [];
  const available_versions = Array.isArray(r.available_versions)
    ? (r.available_versions as Record<string, unknown>[]).map((v) => ({
        language: typeof v.language === 'string' ? v.language : undefined,
        actualLanguage: typeof v.actualLanguage === 'string' ? v.actualLanguage : undefined,
        versionTitle: typeof v.versionTitle === 'string' ? v.versionTitle : undefined,
        license: typeof v.license === 'string' ? v.license : undefined,
      }))
    : undefined;
  return {
    ref: typeof r.ref === 'string' ? r.ref : '',
    heRef: typeof r.heRef === 'string' ? r.heRef : undefined,
    versions,
    available_versions,
  };
}

const tally = { cached: 0, fetched: 0, missing: 0, empty: 0, errors: 0 };

async function fetchOrLoad<T>(file: string, loader: () => Promise<T | null>, label: string): Promise<T | null> {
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
    if (val === null) {
      tally.empty++;
      return null;
    }
    writeCompact(file, val);
    if (existsSync(errFile)) rmSync(errFile, { force: true });
    tally.fetched++;
    return val;
  } catch (err) {
    tally.errors++;
    writeCompact(errFile, { label, error: String(err), at: new Date().toISOString() });
    console.warn(`  [error] ${label}: ${String(err)}`);
    return null;
  }
}

function extractBavliAmudim(ref: string, bavliBook: string): string[] {
  const prefix = `${bavliBook} `;
  if (!ref.startsWith(prefix)) return [];
  const rest = ref.slice(prefix.length).trim();
  const [startStr, endStr] = rest.split('-');
  if (!startStr) return [];
  const out = new Set<string>();
  const sAmud = startStr.match(/^(\d+[ab])(?::\d+)?$/);
  if (sAmud) {
    out.add(sAmud[1]!);
    if (endStr) {
      const eAmud = endStr.match(/^(\d+[ab])(?::\d+)?$/);
      if (eAmud) out.add(eAmud[1]!);
    }
    return [...out];
  }
  const sDaf = startStr.match(/^(\d+)$/);
  if (sDaf) {
    out.add(`${sDaf[1]}a`);
    out.add(`${sDaf[1]}b`);
    return [...out];
  }
  return [];
}

function extractYerushalmiSections(ref: string, jtBook: string): string[] {
  const prefix = `${jtBook} `;
  if (!ref.startsWith(prefix)) return [];
  const rest = ref.slice(prefix.length).trim();
  const [startStr, endStr] = rest.split('-');
  if (!startStr) return [];
  const out = new Set<string>();
  const s = startStr.match(/^(\d+):(\d+)(?::(\d+))?$/);
  if (!s) return [];
  const ch = s[1]!;
  out.add(`${ch}:${s[2]}`);
  if (endStr) {
    const e3 = endStr.match(/^(\d+):(\d+):\d+$/);
    if (e3) out.add(`${e3[1]}:${e3[2]}`);
    else if (s[3]) {
      // start had segment, so end "h:seg" means same chapter, halakhah h
      const e2 = endStr.match(/^(\d+):\d+$/);
      if (e2) out.add(`${ch}:${e2[1]}`);
    } else {
      // start was ch:hal, so end "ch:hal" or "hal"
      const e2 = endStr.match(/^(\d+):(\d+)$/);
      if (e2) out.add(`${e2[1]}:${e2[2]}`);
      else {
        const e1 = endStr.match(/^(\d+)$/);
        if (e1) out.add(`${ch}:${e1[1]}`);
      }
    }
  }
  return [...out];
}

async function main() {
  const meta = TRACTATE_META[TRACTATE];
  const titles = TK_BOOK_TITLE[TRACTATE];
  if (!titles) {
    console.error(`No Tosefta Kifshutah for ${TRACTATE}: Lieberman's published corpus ends at Bava Batra (D-040, D-042).`);
    process.exit(1);
  }
  const dir = join(TK_RAW, TRACTATE);
  mkdirSync(dir, { recursive: true });

  console.log(`\n=== Tosefta Kifshutah fetch: ${TRACTATE} (${titles.tk} / ${titles.tosefta}) ===`);

  // 1. Shape
  const shapeArr = await fetchOrLoad<TkShape[]>(
    join(dir, 'tk-shape.json'),
    async () => (await fetchJson(`${API}/shape/${encodeURIComponent(titles.tk.replace(/ /g, '_'))}`)) as TkShape[] | null,
    'tk-shape',
  );
  const shape = Array.isArray(shapeArr) ? shapeArr[0] : null;
  if (!shape) {
    console.error('Could not load TK shape.');
    process.exit(1);
  }
  const numChapters = shape.chapters.length;
  console.log(`  TK chapters: ${numChapters}`);

  const bavliAmudim = new Set<string>();
  const jtSections = new Set<string>();
  const emptyChapters: number[] = [];

  // 2. Per-chapter TK texts, TK links, and Tosefta (Lieberman) texts
  for (let ch = 1; ch <= numChapters; ch++) {
    const chShape = shape.chapters[ch - 1] ?? [];
    const totalDh = chShape.reduce((a, b) => a + b, 0);
    if (totalDh === 0) {
      emptyChapters.push(ch);
      continue;
    }

    const tkText = await fetchOrLoad<CachedV3Text>(
      join(dir, 'tk-chapters', `${ch}.json`),
      async () =>
        compactV3(await fetchJson(`${API}/v3/texts/${encodeURIComponent(`${titles.tk} ${ch}`)}?version=primary`)),
      `tk-ch-${ch}`,
    );

    const tkLinks = await fetchOrLoad<TkLinkRecord[]>(
      join(dir, 'tk-links', `${ch}.json`),
      async () =>
        compactTkLinks(await fetchJson(`${API}/links/${encodeURIComponent(`${titles.tk.replace(/ /g, '_')}.${ch}`)}?with_text=0`)),
      `tk-links-${ch}`,
    );

    await fetchOrLoad<CachedV3Text>(
      join(dir, 'tosefta-chapters', `${ch}.json`),
      async () =>
        compactV3(
          await fetchJson(`${API}/v3/texts/${encodeURIComponent(`${titles.tosefta} ${ch}`)}?version=primary&version=english`),
        ),
      `tosefta-ch-${ch}`,
    );

    // Collect distinct Bavli & Yerushalmi sections cited in links
    const tractateHasBavli = hasTalmud(TRACTATE, 'bavli');
    for (const l of tkLinks ?? []) {
      if (l.category !== 'Talmud') continue;
      if (tractateHasBavli) {
        for (const bAmud of extractBavliAmudim(l.ref, meta.bavliBook)) bavliAmudim.add(bAmud);
      }
      for (const ySec of extractYerushalmiSections(l.ref, meta.yerushalmiBook)) jtSections.add(ySec);
    }

    // Also collect distinct Yerushalmi sections recovered from TK Hebrew prose
    const heVer = tkText?.versions.find((v) => v.language === 'he');
    const halArr = Array.isArray(heVer?.text) ? (heVer.text as unknown[]) : [];
    for (const hal of halArr) {
      const dhs = Array.isArray(hal) ? hal : typeof hal === 'string' ? [hal] : [];
      for (const dh of dhs) {
        if (typeof dh !== 'string') continue;
        for (const hit of extractProseYerushalmiRefs(dh, TRACTATE, ch)) {
          jtSections.add(hit.sectionId);
        }
      }
    }
  }

  console.log(
    `  Distinct cited sections for ${TRACTATE}: ${bavliAmudim.size} Bavli amudim, ${jtSections.size} Yerushalmi halakhot`,
  );

  // 3. Fetch ONLY the distinct cited Bavli amudim & Yerushalmi halakhot (curated tractates reuse local raw/texts/)
  if (isCuratedTractate(TRACTATE)) {
    console.log(`  Using local curated raw/texts/ for ${TRACTATE} (0 extra Talmud text fetches)`);
  } else {
    const sortedBavli = [...bavliAmudim].sort();
    let done = 0;
    for (const amud of sortedBavli) {
      await fetchOrLoad<CachedV3Text>(
        join(dir, 'talmud-texts', `bavli-${amud}.json`),
        async () =>
          compactV3(await fetchJson(`${API}/v3/texts/${encodeURIComponent(`${meta.bavliBook} ${amud}`)}?version=primary`)),
        `bavli-${amud}`,
      );
      done++;
      if (done % 40 === 0 || done === sortedBavli.length) {
        console.log(`  Bavli texts: ${done}/${sortedBavli.length} (fetched ${tally.fetched}, cached ${tally.cached})`);
      }
    }

    const sortedJt = [...jtSections].sort();
    done = 0;
    for (const sec of sortedJt) {
      const slug = sec.replace(/:/g, '-');
      await fetchOrLoad<CachedV3Text>(
        join(dir, 'talmud-texts', `yerushalmi-${slug}.json`),
        async () =>
          compactV3(await fetchJson(`${API}/v3/texts/${encodeURIComponent(`${meta.yerushalmiBook} ${sec}`)}?version=primary`)),
        `yerushalmi-${sec}`,
      );
      done++;
      if (done % 25 === 0 || done === sortedJt.length) {
        console.log(`  Yerushalmi texts: ${done}/${sortedJt.length} (fetched ${tally.fetched}, cached ${tally.cached})`);
      }
    }
  }

  console.log(
    `\nDone ${TRACTATE}: cached ${tally.cached} · fetched ${tally.fetched} · emptyChapters ${emptyChapters.length} · missing ${tally.missing} · errors ${tally.errors} · network calls ${networkCalls}`,
  );
  if (emptyChapters.length > 0) console.log(`  Empty chapters: ${emptyChapters.join(', ')}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
