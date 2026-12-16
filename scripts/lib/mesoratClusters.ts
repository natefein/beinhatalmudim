// Bavli-to-Bavli "mesorat hashas" clustering for Berakhot, from Sefaria link records only (no text, no network).
// Shared by scripts/audit-mesorat-hashas.ts (reporting) and the build's MesoratHashasStrategy (D-026), so the
// audit's numbers and the shipped data come from the same rules.
//
// A cluster merges links from nearby lines of one Berakhot amud (gap ≤ 2) to nearby lines of one target amud
// (gap ≤ 3). Option 1 (D-026) keeps clusters that span ≥ 2 lines on either side, whose source lines link to fewer
// than 5 Bavli tractates (fan-out), and that are not broad cross-references (a whole daf or > 2 amudim).

export const BAVLI = new Set([
  'Berakhot', 'Shabbat', 'Eruvin', 'Pesachim', 'Rosh Hashanah', 'Yoma', 'Sukkah', 'Beitzah', 'Taanit', 'Megillah',
  'Moed Katan', 'Chagigah', 'Yevamot', 'Ketubot', 'Nedarim', 'Nazir', 'Sotah', 'Gittin', 'Kiddushin', 'Bava Kamma',
  'Bava Metzia', 'Bava Batra', 'Sanhedrin', 'Makkot', 'Shevuot', 'Avodah Zarah', 'Horayot', 'Zevachim', 'Menachot',
  'Chullin', 'Bekhorot', 'Arakhin', 'Temurah', 'Keritot', 'Meilah', 'Tamid', 'Niddah',
]);
export const FANOUT_LIMIT = 5;
export const SRC_GAP = 2;
export const TGT_GAP = 3;

export interface MesoratRawLink {
  _id: string;
  category: string;
  type: string;
  index_title?: string;
  ref: string;
  anchorRef: string;
  anchorRefExpanded?: string[];
  sourceHeRef?: string;
}

/** "Shabbat 12b:3", "Shabbat 12b:3-5", "Shabbat 12b:3-13a:2", "Shabbat 12b" → parts (lines null = whole amud). */
export interface Loc {
  tractate: string;
  amud: string;
  start: number | null;
  end: number | null;
  /** True when the ref itself is a range (several lines or amudim). */
  range: boolean;
  /** Spans more than two amudim (e.g. "Berakhot 2a:1-13a:15", a whole chapter): a cross-reference, not a parallel. */
  broad: boolean;
}
export function parseRef(ref: string): Loc | null {
  // Amud ranges ("Berakhot 4a-10a") and whole dapim ("Berakhot 11") are section-level cross-references.
  const ar = ref.match(/^(.+?) (\d+[ab])-(\d+[ab])$/);
  if (ar) return { tractate: ar[1]!, amud: ar[2]!, start: null, end: null, range: true, broad: amudKey(ar[3]!) - amudKey(ar[2]!) >= 2 };
  const daf = ref.match(/^(.+?) (\d+)$/);
  if (daf) return { tractate: daf[1]!, amud: `${daf[2]}a`, start: null, end: null, range: true, broad: true };
  const m = ref.match(/^(.+?) (\d+[ab])(?::(\d+))?(?:-(?:(\d+[ab]):)?(\d+))?$/);
  if (!m) return null;
  const [, tractate, amud, s, endAmud, e] = m;
  const start = s ? Number(s) : null;
  const end = e && !endAmud ? Number(e) : start;
  const broad = Boolean(endAmud) && amudKey(endAmud!) - amudKey(amud!) >= 2;
  return { tractate: tractate!, amud: amud!, start, end, range: Boolean(e) || !s, broad };
}
export function amudKey(a: string) {
  const m = a.match(/^(\d+)([ab])$/)!;
  return Number(m[1]) * 2 + (m[2] === 'b' ? 1 : 0);
}

export interface Link {
  id: string;
  type: string;
  src: Loc; // Berakhot side
  tgt: Loc; // other side (may also be Berakhot)
  within: boolean;
}

export interface Cluster {
  within: boolean;
  srcAmud: string;
  tgtTractate: string;
  tgtAmud: string;
  srcLines: [number, number];
  tgtLines: [number, number];
  links: Link[];
  anyRange: boolean;
  /** A link in the cluster is a broad cross-reference (spans more than two amudim). */
  broad: boolean;
  multiLine: boolean;
  maxFanout: number;
  lowFanout: boolean;
  verbal?: { phrase: number; sharedWords: number };
  verdict: 'parallel' | 'verbal' | 'noise';
}

export interface ClusterResult {
  /** Unique Bavli-to-Bavli links (within-Berakhot links read once, from their earlier end). */
  links: Link[];
  clusters: Cluster[];
  /** Distinct Bavli tractates linked from a Berakhot line ("2a:5"). */
  fanOf: (amud: string, line: number | null) => number;
  fanout: Map<string, Set<string>>;
  /** Link records with a Bavli target (within-Berakhot links counted on both amudim). */
  rawRecords: number;
  unparsedBavli: string[];
  /** Talmud-category targets that are not Bavli tractates (Yerushalmi, minor tractates, introductions). */
  talmudOther: Map<string, number>;
}

/** Clusters every Talmud-category link record anchored in `sourceBook` (defaults to Berakhot). */
export function clusterBavliLinks(records: readonly MesoratRawLink[], sourceBook = 'Berakhot'): ClusterResult {
  const allRecords = records;
  const unparsedBavli: string[] = [];
  const talmudOther = new Map<string, number>();
  const links: Link[] = [];
  const seen = new Set<string>();
  let rawRecords = 0;
  for (const r of allRecords) {
    if (r.category !== 'Talmud') continue;
    const tgt = parseRef(r.ref);
    const src = parseRef(r.anchorRef);
    if (!src || src.tractate !== sourceBook) continue;
    if (!tgt && r.index_title && BAVLI.has(r.index_title)) unparsedBavli.push(r.ref);
    if (!tgt || !BAVLI.has(tgt.tractate)) {
      const k = r.index_title ?? 'unknown';
      talmudOther.set(k, (talmudOther.get(k) ?? 0) + 1);
      continue;
    }
    rawRecords++;
    if (r._id && seen.has(r._id)) continue; // a within-tractate link is stored on both amudim
    if (r._id) seen.add(r._id);
    const within = tgt.tractate === sourceBook;
    // Within the same tractate, read every link from its earlier end so each pair has one direction (but never from a broad end).
    const earlier = amudKey(tgt.amud) * 1000 + (tgt.start ?? 0) < amudKey(src.amud) * 1000 + (src.start ?? 0);
    if (within && !tgt.broad && (earlier || src.broad))
      links.push({ id: r._id, type: r.type || '(none)', src: tgt, tgt: src, within });
    else links.push({ id: r._id, type: r.type || '(none)', src, tgt, within });
  }

  // ---------------------------------------------------------------- fan-out per source line
  // Every Bavli link touching a source line counts (from either end of within-tractate links).
  const fanout = new Map<string, Set<string>>();
  const touch = (loc: Loc, tractate: string) => {
    if (loc.start == null) return;
    for (let n = loc.start; n <= (loc.end ?? loc.start); n++) {
      const k = `${loc.amud}:${n}`;
      if (!fanout.has(k)) fanout.set(k, new Set());
      fanout.get(k)!.add(tractate);
    }
  };
  for (const l of links) {
    touch(l.src, l.tgt.tractate);
    if (l.within) touch(l.tgt, sourceBook);
  }
  const fanOf = (amud: string, line: number | null) => (line == null ? 0 : fanout.get(`${amud}:${line}`)?.size ?? 0);

  // ---------------------------------------------------------------- clusters
  const groups = new Map<string, Link[]>();
  for (const l of links) {
    const k = `${l.src.amud}|${l.tgt.tractate}|${l.tgt.amud}`;
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k)!.push(l);
  }
  const clusters: Cluster[] = [];
  for (const ls of groups.values()) {
    ls.sort((a, b) => (a.src.start ?? 0) - (b.src.start ?? 0) || (a.tgt.start ?? 0) - (b.tgt.start ?? 0));
    const open: Link[][] = [];
    for (const l of ls) {
      // Join any open cluster that has a member within both gaps (single linkage).
      const home = open.find((c) =>
        c.some(
          (m) =>
            Math.abs((l.src.start ?? 0) - (m.src.end ?? m.src.start ?? 0)) <= SRC_GAP &&
            Math.abs((l.tgt.start ?? 0) - (m.tgt.end ?? m.tgt.start ?? 0)) <= TGT_GAP,
        ),
      );
      if (home) home.push(l);
      else open.push([l]);
    }
    for (const c of open) {
      const f = c[0]!;
      const sLo = Math.min(...c.map((l) => l.src.start ?? 1));
      const sHi = Math.max(...c.map((l) => l.src.end ?? l.src.start ?? 1));
      const tLo = Math.min(...c.map((l) => l.tgt.start ?? 1));
      const tHi = Math.max(...c.map((l) => l.tgt.end ?? l.tgt.start ?? 1));
      const broad = c.some((l) => l.src.broad || l.tgt.broad);
      const anyRange = c.some((l) => (l.src.range && !l.src.broad) || (l.tgt.range && !l.tgt.broad));
      const multiLine = !broad && (anyRange || sHi > sLo || tHi > tLo);
      let maxFanout = 0;
      for (let n = sLo; n <= sHi; n++) maxFanout = Math.max(maxFanout, fanOf(f.src.amud, n));
      clusters.push({
        within: f.within,
        srcAmud: f.src.amud,
        tgtTractate: f.tgt.tractate,
        tgtAmud: f.tgt.amud,
        srcLines: [sLo, sHi],
        tgtLines: [tLo, tHi],
        links: c,
        anyRange,
        broad,
        multiLine,
        maxFanout,
        lowFanout: maxFanout < FANOUT_LIMIT,
        verdict: 'noise',
      });
    }
  }
  return { links, clusters, fanOf, fanout, rawRecords, unparsedBavli, talmudOther };
}

/** Option 1 (D-026): multi-line, fan-out < 5, not a broad cross-reference. */
export const isOption1 = (c: Cluster) => c.multiLine && c.lowFanout && !c.broad;
