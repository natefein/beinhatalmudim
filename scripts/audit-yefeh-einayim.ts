// Read-only audit: a Yefeh Einayim extraction batch (raw/berakhot-<range>.yefeh-einayim.json) vs. the app data and
// the Sefaria snapshot.
//
//   npx tsx scripts/audit-yefeh-einayim.ts [--range 2a-5b] [--json out.json] [--verbose]
//
// 1. Resolves each entry's dibbur-hamatchil `sourceAnchor` to Bavli line number(s) in public/data/bavli/*.json
//    (nikud and punctuation stripped; rabbinic abbreviations such as א"ר, בנ"א, מ"ט matched letter-by-letter
//    against the fully spelled-out Sefaria text; "כו'" = gap). Flags anchors that don't match cleanly.
// 2. Compares the batch's entries with public/data/parallels/bavli-*.json and with raw/links (Sefaria's graph as
//    snapshotted), by targetCategory. Anchors not found on their amud are also searched on the amud before and after
//    (also outside the range), which catches misprinted daf headers.
// 3. Prints a summary: already present, net-new, and refs that need manual resolution.
//
// Reads only; writes nothing unless --json is given. Zero network calls.

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { diffHebrewLines, normalizeHebrewWord } from "../src/core/hebrewDiff";
import type { ParallelEntry, Section } from "../src/core/types";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const VERBOSE = args.includes("--verbose");
const JSON_OUT = args.includes("--json")
  ? args[args.indexOf("--json") + 1]
  : null;

/** The batch, e.g. "11a-20b" (default: the first batch, 2a-5b). */
export const RANGE = args.includes("--range")
  ? args[args.indexOf("--range") + 1]!
  : "2a-5b";
const amudList = (from: string, to: string) => {
  const ord = (a: string) => {
    const m = a.match(/^(\d+)([ab])$/);
    if (!m) throw new Error(`bad amud "${a}" in --range ${RANGE}`);
    return Number(m[1]) * 2 + (m[2] === "b" ? 1 : 0);
  };
  const out: string[] = [];
  for (let o = ord(from); o <= ord(to); o++)
    out.push(`${Math.floor(o / 2)}${o % 2 ? "b" : "a"}`);
  return out;
};
const [RANGE_FROM, RANGE_TO] = RANGE.split("-") as [string, string];
/** Amudim of the batch. */
export const BATCH_AMUDIM = amudList(RANGE_FROM, RANGE_TO);
/** Batch amudim plus one on each side (Berakhot runs 2a-64a), for the neighbour-amud anchor search. */
const AMUDIM = amudList(RANGE_FROM, RANGE_TO).flatMap((a, i, xs) => {
  const all = amudList("2a", "64a");
  const k = all.indexOf(a);
  return [
    ...(i === 0 && k > 0 ? [all[k - 1]!] : []),
    a,
    ...(i === xs.length - 1 && k < all.length - 1 ? [all[k + 1]!] : []),
  ];
});
export const SEED_FILE = `raw/berakhot-${RANGE}.yefeh-einayim.json`;
export const CATS = [
  "direct-talmud",
  "tosefta",
  "midrash",
  "yalkut-shimoni",
] as const;
export type Cat = (typeof CATS)[number];

interface YeRef {
  sefariaRef: string;
  work: string;
  section: string | null;
  lines: string | number | null;
}
export interface YeEntry {
  id: string;
  transcriptionLine?: number;
  headerNote?: string;
  sourceRef: { work: string; section: string; lines: unknown };
  sourceAnchor: string;
  targetCategory: Cat;
  targetRef: YeRef;
  rawCitation: string;
  note: string;
  verificationFlag?: string;
}
interface RawLink {
  category: string;
  index_title: string;
  ref: string;
  anchorRef: string;
  anchorRefExpanded?: string[];
}

export const readJson = <T>(p: string): T =>
  JSON.parse(readFileSync(join(ROOT, p), "utf8")) as T;
export const ye = readJson<{
  entries: YeEntry[];
  phase2CrossTractate?: unknown[];
  outOfScopeCommentaryAnchors?: unknown[];
  parseIssues?: { amud: string; sourceAnchor: string; text: string; problem: string; line: number }[];
}>(SEED_FILE);

// ---------------------------------------------------------------- Hebrew text
const FINALS: Record<string, string> = {
  ך: "כ",
  ם: "מ",
  ן: "נ",
  ף: "פ",
  ץ: "צ",
};
/** Letters only: no nikud, punctuation, quotes; final forms folded. */
const bare = (s: string) =>
  s
    .replace(/<[^>]+>/g, " ")
    .replace(/[֑-ׇ]/g, "")
    .replace(/[^א-ת]/g, "")
    .replace(/[ךםןףץ]/g, (c) => FINALS[c]!);
const words = (html: string) =>
  html
    .replace(/<[^>]+>/g, " ")
    .split(/[\s־]+/)
    .filter(Boolean);
export const plain = (html: string) =>
  html.replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, "");

export interface Word {
  amud: string;
  line: number;
  /** The word as printed (with nikud), for building comparison windows. */
  raw: string;
  bare: string;
  norm: string;
}
export const sections = new Map<string, Section>();
/** Every Bavli word of each amud in order (amud → words). */
export const stream = new Map<string, Word[]>();
for (const a of AMUDIM) {
  const s = readJson<Section>(`public/data/bavli/${a}.json`);
  sections.set(a, s);
  const ws: Word[] = [];
  for (const seg of s.segments)
    for (const w of words(seg.he)) {
      const b = bare(w);
      if (b)
        ws.push({
          amud: a,
          line: seg.index,
          raw: w,
          bare: b,
          norm: normalizeHebrewWord(w),
        });
    }
  stream.set(a, ws);
}

// ---------------------------------------------------------------- anchor matcher
type Tok =
  | { kind: "word"; raw: string; bare: string; norm: string }
  | { kind: "acro"; raw: string; letters: string }
  | { kind: "abbr"; raw: string; prefix: string }
  | { kind: "gap"; raw: string };

const PREFIX = /^[ודהבלכמש]/;
/** Abbreviations the Sefaria (Steinsaltz-vocalized) text spells out differently from their letters. */
const ACRO_EXPANSIONS: Record<string, string[][]> = {
  רל: [
    ["ריש", "לקיש"],
    ["רבי", "שמעון", "בן", "לקיש"],
  ],
  ורל: [
    ["וריש", "לקיש"],
    ["ורבי", "שמעון", "בן", "לקיש"],
  ],
};

function tokenize(anchor: string): Tok[] {
  const toks = anchor
    .replace(/\//g, " כו' ")
    .split(/\s+/)
    .filter(Boolean)
    .map((raw): Tok => {
      if (/^ו?כו['׳]$/.test(raw) || raw === "וגו'" || raw === "וגו׳")
        return { kind: "gap", raw };
      if (/["״]/.test(raw)) return { kind: "acro", raw, letters: bare(raw) };
      if (/['׳]$/.test(raw)) return { kind: "abbr", raw, prefix: bare(raw) };
      return {
        kind: "word",
        raw,
        bare: bare(raw),
        norm: normalizeHebrewWord(raw),
      };
    })
    .filter(
      (t) =>
        t.kind === "gap" ||
        (t.kind === "word" ? t.bare : t.kind === "acro" ? t.letters : t.prefix),
    );
  while (toks.length && toks[toks.length - 1]!.kind === "gap") toks.pop(); // trailing "כו'" adds nothing
  while (toks.length && toks[0]!.kind === "gap") toks.shift();
  return toks;
}

const GAP_MAX = 60;
/** Can `letters` be cut into chunks, each a prefix of consecutive words starting at i? Returns end indices. */
function acroEnds(letters: string, ws: Word[], i: number): number[] {
  const out: number[] = [];
  for (const exp of ACRO_EXPANSIONS[letters] ?? [])
    if (exp.every((w, k) => ws[i + k]?.bare === bare(w)))
      out.push(i + exp.length);
  const rec = (li: number, wi: number) => {
    if (li === letters.length) return void out.push(wi);
    if (wi >= ws.length || wi - i > 6) return;
    const w = ws[wi]!.bare;
    for (let k = 1; li + k <= letters.length && k <= w.length; k++) {
      if (w.startsWith(letters.slice(li, li + k))) rec(li + k, wi + 1);
      else break;
    }
  };
  rec(0, i);
  return [...new Set(out)];
}

/** Word equality: strict = normalized (matres-folded) equality; loose also forgives one prefix letter. */
function wordEq(
  t: { bare: string; norm: string },
  w: Word,
  loose: boolean,
): boolean {
  if (t.norm && t.norm === w.norm) return true;
  if (!loose) return false;
  const strip = (s: string) =>
    s.length > 2 && PREFIX.test(s) ? s.slice(1) : s;
  // Plural/ending spelling on words of 4+ letters: אומרים ≈ אומרין, לוקי ≈ לוקים (finals are already folded: ם→מ, ן→נ).
  const end = (s: string) =>
    s.length >= 4 ? s.replace(/[מנ]$/, "").replace(/י$/, "") : s;
  const endEq = (x: string, y: string) =>
    end(x).length >= 3 && end(x) === end(y);
  return (
    strip(t.bare) === strip(w.bare) ||
    strip(t.norm) === w.norm ||
    t.norm === strip(w.norm) ||
    endEq(t.bare, w.bare) ||
    endEq(strip(t.bare), strip(w.bare))
  );
}
/** Titles the anchor may omit ("אמר ר' אלעזר אמר אבינא" for "… אמר רבי אבינא"). */
const SKIPPABLE = new Set(["רבי", "רב", "רבן"]);

export interface Match {
  amud: string;
  startLine: number;
  endLine: number;
  loose: boolean;
  /** Index into stream.get(amud) of the anchor's first word. */
  startWord: number;
}
export function matchAnchor(
  anchor: string,
  amud: string,
): {
  matches: Match[];
  scope: "amud" | "neighbour" | "none";
  partial?: string;
} {
  const toks = tokenize(anchor);
  const tryIn = (a: string, loose: boolean): Match[] => {
    const ws = stream.get(a);
    if (!ws) return [];
    const found: Match[] = [];
    const step = (ti: number, wi: number, start: number) => {
      if (ti === toks.length) {
        found.push({
          amud: a,
          startLine: ws[start]!.line,
          endLine: ws[Math.max(start, wi - 1)]!.line,
          loose,
          startWord: start,
        });
        return;
      }
      const t = toks[ti]!;
      if (t.kind === "gap") {
        for (let g = 0; g <= GAP_MAX && wi + g <= ws.length; g++)
          step(ti + 1, wi + g, start);
        return;
      }
      if (wi >= ws.length) return;
      if (t.kind === "word") {
        if (wordEq(t, ws[wi]!, loose)) step(ti + 1, wi + 1, start);
        else if (
          loose &&
          wi > start &&
          SKIPPABLE.has(ws[wi]!.bare) &&
          wi + 1 < ws.length &&
          wordEq(t, ws[wi + 1]!, loose)
        )
          step(ti + 1, wi + 2, start);
      } else if (t.kind === "abbr") {
        if (
          ws[wi]!.bare.startsWith(t.prefix) ||
          (loose &&
            PREFIX.test(ws[wi]!.bare) &&
            ws[wi]!.bare.slice(1).startsWith(t.prefix))
        )
          step(ti + 1, wi + 1, start);
      } else {
        for (const e of acroEnds(t.letters, ws, wi)) step(ti + 1, e, start);
      }
    };
    for (let i = 0; i < ws.length; i++) step(0, i, i);
    // de-duplicate by line span; drop spans that merely extend another match from the same start line
    const key = (m: Match) => `${m.amud}:${m.startLine}-${m.endLine}`;
    const uniq = [...new Map(found.map((m) => [key(m), m])).values()];
    return uniq.filter(
      (m) =>
        !uniq.some(
          (o) =>
            o !== m &&
            o.amud === m.amud &&
            o.startLine === m.startLine &&
            o.endLine < m.endLine,
        ),
    );
  };
  const idx = AMUDIM.indexOf(amud);
  const neighbours = [AMUDIM[idx - 1], AMUDIM[idx + 1]].filter(
    Boolean,
  ) as string[];
  for (const loose of [false, true]) {
    const m = tryIn(amud, loose);
    if (m.length) return { matches: m, scope: "amud" };
  }
  for (const loose of [false, true]) {
    const m = neighbours.flatMap((n) => tryIn(n, loose));
    if (m.length) return { matches: m, scope: "neighbour" };
  }
  // Partial: longest leading run of real tokens found on the amud (helps manual resolution).
  for (let n = toks.length - 1; n >= 1; n--) {
    const head = toks
      .slice(0, n)
      .map((t) => t.raw)
      .join(" ");
    const sub = tokenize(head);
    if (sub.filter((t) => t.kind !== "gap").length < 1) break;
    const r = matchLooseOnAmud(head, amud);
    if (r.length) return { matches: r, scope: "none", partial: head };
  }
  return { matches: [], scope: "none" };
}
/** Single-amud loose match with no partial fallback (used to report the longest matching head of an anchor). */
function matchLooseOnAmud(anchor: string, amud: string): Match[] {
  const toks = tokenize(anchor);
  const ws = stream.get(amud)!;
  const found: Match[] = [];
  const step = (ti: number, wi: number, start: number) => {
    if (ti === toks.length)
      return void found.push({
        amud,
        startLine: ws[start]!.line,
        endLine: ws[Math.max(start, wi - 1)]!.line,
        loose: true,
        startWord: start,
      });
    const t = toks[ti]!;
    if (t.kind === "gap") {
      for (let g = 0; g <= GAP_MAX && wi + g <= ws.length; g++)
        step(ti + 1, wi + g, start);
      return;
    }
    if (wi >= ws.length) return;
    if (
      t.kind === "word"
        ? wordEq(t, ws[wi]!, true)
        : t.kind === "abbr"
          ? ws[wi]!.bare.startsWith(t.prefix)
          : false
    )
      step(ti + 1, wi + 1, start);
    else if (t.kind === "acro")
      for (const e of acroEnds(t.letters, ws, wi)) step(ti + 1, e, start);
  };
  for (let i = 0; i < ws.length; i++) step(0, i, i);
  return [
    ...new Map(found.map((m) => [`${m.startLine}-${m.endLine}`, m])).values(),
  ];
}

// ---------------------------------------------------------------- existing links
const appEntries = new Map<string, ParallelEntry[]>();
const rawLinks = new Map<string, RawLink[]>();
for (const a of AMUDIM) {
  appEntries.set(
    a,
    readJson<ParallelEntry[]>(`public/data/parallels/bavli-${a}.json`),
  );
  rawLinks.set(a, readJson<RawLink[]>(`raw/links/bavli/${a}.json`));
}

/** Canonical form for comparing work titles across spellings (d' / De, punctuation, case). */
const canon = (ref: string) =>
  ref
    .toLowerCase()
    .replace(/\(lieberman\)/g, "")
    .replace(/\bd['’]\s*|\bde(?=rabbi|rav)/g, "de")
    .replace(/eichah/g, "eikhah")
    .replace(/kahanna/g, "kahana")
    .replace(/[^a-z0-9: ]/g, "")
    .replace(/\s+/g, " ")
    .trim();
/** Does an existing (finer) ref fall under the Yefeh Einayim ref? "Vayikra Rabbah 21:4" under "Vayikra Rabbah 21". */
const under = (existing: string, yeRef: string) => {
  const e = canon(existing);
  const y = canon(yeRef);
  return (
    e === y ||
    e.startsWith(`${y} `) ||
    e.startsWith(`${y}:`) ||
    e.startsWith(`${y}.`)
  );
};

/** Bavli lines a raw link anchors to on this amud. */
function rawLines(l: RawLink, amud: string): [number, number] | null {
  const refs = l.anchorRefExpanded?.length
    ? l.anchorRefExpanded
    : [l.anchorRef];
  const nums = refs
    .map((r) => r.match(new RegExp(`^Berakhot ${amud}:(\\d+)`))?.[1])
    .filter(Boolean)
    .map(Number);
  if (!nums.length)
    return refs.some((r) => r === `Berakhot ${amud}`) ? [1, 9999] : null;
  return [Math.min(...nums), Math.max(...nums)];
}
const overlaps = (a: [number, number], b: [number, number]) =>
  a[0] <= b[1] && b[0] <= a[1];

type Status =
  | "present-same-lines"
  | "present-other-lines"
  | "same-work-only"
  | "snapshot-not-in-app"
  | "net-new"
  | "unverifiable";
export interface Row {
  id: string;
  cat: Cat;
  amud: string;
  anchor: string;
  lines: string;
  anchorStatus: string;
  target: string;
  status: Status;
  evidence: string[];
  precision: "precise" | "chapter-only" | "unnumbered";
  manual: string[];
  rawCitation: string;
  /** Matched Bavli line spans on the entry's own amud ([] if the anchor didn't match there). */
  spans: [number, number][];
  jtSuggestion?: string;
}

function precisionOf(e: YeEntry): Row["precision"] {
  const r = e.targetRef.sefariaRef;
  if (!/\d/.test(r)) return "unnumbered";
  if (e.targetCategory === "yalkut-shimoni") return "precise"; // the remez number is the unit
  if (e.targetCategory === "direct-talmud") return "chapter-only"; // chapter:halakha without segment
  return r.includes(":") ? "precise" : "chapter-only";
}

// ---------------------------------------------------------------- run
/** Per-entry audit results (anchor lines, comparison status, precision). Reused by resolve-yefeh-einayim.ts. */
export function auditRows(): Row[] {
  const rows: Row[] = [];
  for (const e of ye.entries) {
    const amud = e.sourceRef.section;
    const { matches, scope, partial } = matchAnchor(e.sourceAnchor, amud);
    const onAmud = matches.filter((m) => m.amud === amud);
    // Ambiguous: propose the first occurrence (listed with the others for review).
    const spans: [number, number][] = (onAmud.length ? onAmud : []).map((m) => [
      m.startLine,
      m.endLine,
    ]);
    const fmt = (m: Match) =>
      `${m.amud === amud ? "" : `${m.amud}:`}${m.startLine}${m.endLine !== m.startLine ? `-${m.endLine}` : ""}`;
    const anchorStatus =
      scope === "amud"
        ? `${matches.length > 1 ? "ambiguous" : matches[0]!.loose ? "loose" : "exact"}`
        : scope === "neighbour"
          ? "neighbour-amud"
          : partial
            ? tokenize(partial).filter((x) => x.kind !== "gap").length >=
                tokenize(e.sourceAnchor).filter((x) => x.kind !== "gap")
                  .length -
                  1 && matches.length === 1
              ? `near (all but the last word: "${partial}")`
              : `partial ("${partial}")`
            : "no-match";
    const lineText = matches.length ? matches.map(fmt).join(", ") : "—";
    const searchSpans: [number, number][] = spans.length ? spans : [[1, 9999]];

    const app = appEntries.get(amud) ?? [];
    const raw = rawLinks.get(amud) ?? [];
    const evidence: string[] = [];
    let status: Status = "net-new";
    const manual: string[] = [];
    const precision = precisionOf(e);
    const t = e.targetRef;
    let jtSuggestion: string | undefined;

    if (e.targetCategory === "direct-talmud") {
      const sec =
        t.section ?? t.sefariaRef.replace(/^Jerusalem Talmud Berakhot /, "");
      const hits = app.filter(
        (p) =>
          p.targetRef.corpus === "yerushalmi" && p.targetRef.sectionId === sec,
      );
      for (const h of hits) {
        const sp: [number, number] = [
          h.sourceRef.startSegment ?? 1,
          h.sourceRef.endSegment ?? h.sourceRef.startSegment ?? 9999,
        ];
        evidence.push(
          `${h.category} ${h.sourceRef.canonicalRef} → ${h.targetRef.canonicalRef}`,
        );
        if (searchSpans.some((s) => overlaps(s, sp)))
          status = "present-same-lines";
        else if (status !== "present-same-lines")
          status = "present-other-lines";
      }
      manual.push("Yerushalmi segment within the halakha");
      if (e.verificationFlag)
        manual.push(`verificationFlag: ${e.verificationFlag}`);
      // Suggest the closest JT segment by phrase overlap with the matched Bavli lines (resolution aid only).
      if (spans.length) {
        const sect = sections.get(amud)!;
        const [a0, a1] = spans[0]!;
        const aLines = sect.segments
          .filter((s) => s.index >= a0 - 1 && s.index <= a1 + 1)
          .map((s) => plain(s.he));
        try {
          const jt = readJson<Section>(
            `public/data/yerushalmi/${sec.replace(":", "-")}.json`,
          );
          let best = { idx: 0, ov: 0 };
          for (const seg of jt.segments) {
            const d = diffHebrewLines(aLines, [plain(seg.he)]);
            if (d.overlap > best.ov) best = { idx: seg.index, ov: d.overlap };
          }
          if (best.idx)
            jtSuggestion = `JT ${sec}:${best.idx} (${Math.round(best.ov * 100)}% phrase overlap)`;
        } catch {
          /* section file missing */
        }
      }
    } else if (
      e.targetCategory === "tosefta" ||
      e.targetCategory === "midrash"
    ) {
      const appHits = app.filter(
        (p) =>
          (p.category === "tosefta" || p.category === "midrash") &&
          under(p.targetRef.canonicalRef, t.sefariaRef),
      );
      for (const h of appHits) {
        const sp: [number, number] = [
          h.sourceRef.startSegment ?? 1,
          h.sourceRef.endSegment ?? h.sourceRef.startSegment ?? 9999,
        ];
        evidence.push(
          `app: ${h.sourceRef.canonicalRef} → ${h.targetRef.canonicalRef}`,
        );
        if (searchSpans.some((s) => overlaps(s, sp)))
          status = "present-same-lines";
        else if (status !== "present-same-lines")
          status = "present-other-lines";
      }
      if (status === "net-new") {
        const rawHits = raw.filter((l) => under(l.ref, t.sefariaRef));
        for (const l of rawHits)
          evidence.push(
            `snapshot only (${l.category}: ${l.index_title}): ${l.anchorRef} → ${l.ref}`,
          );
        if (rawHits.length) status = "snapshot-not-in-app";
      }
      // A work-only ref ("Shemot Rabbah") can't be confirmed by some other passage of that work on the amud.
      if (
        precision === "unnumbered" &&
        (status === "present-same-lines" || status === "present-other-lines")
      )
        status = "same-work-only";
      if (precision === "chapter-only")
        manual.push("chapter-only ref: pick the section/line");
      if (precision === "unnumbered")
        manual.push("unnumbered ref: locate chapter and section");
    } else {
      status = "unverifiable";
      if (precision === "unnumbered")
        manual.push("unnumbered Yalkut ref: find the remez");
    }
    if (scope !== "amud" || matches.length !== 1)
      manual.unshift(`anchor ${anchorStatus}`);

    const row: Row = {
      id: e.id,
      cat: e.targetCategory,
      amud,
      anchor: e.sourceAnchor,
      lines: lineText,
      anchorStatus,
      target: t.sefariaRef,
      status,
      evidence,
      precision,
      manual,
      rawCitation: e.rawCitation,
      spans,
    };
    if (jtSuggestion) row.jtSuggestion = jtSuggestion;
    rows.push(row);
  }
  return rows;
}

// ---------------------------------------------------------------- report
function main() {
  const rows = auditRows();
  const by = <K extends string>(xs: Row[], f: (r: Row) => K) =>
    xs.reduce((m, r) => ((m[f(r)] ??= []).push(r), m), {} as Record<K, Row[]>);
  const n = (xs?: unknown[]) => xs?.length ?? 0;
  const out: string[] = [];
  const p = (s = "") => out.push(s);

  p(`YEFEH EINAYIM AUDIT — Berakhot ${RANGE.replace("-", "–")} (read-only)`);
  p(
    `Entries: ${ye.entries.length} · phase-2 cross-tractate: ${n(ye.phase2CrossTractate)} · out-of-scope commentary anchors: ${n(ye.outOfScopeCommentaryAnchors)}`,
  );
  p();
  p("1. ANCHOR → BAVLI LINE");
  const anc = by(rows, (r) => r.anchorStatus.replace(/ \(.*/, ""));
  p(
    `   exact ${n(anc.exact)} · loose (prefix letter / spelling / omitted רבי) ${n(anc.loose)} · near ${n(anc.near)} · ambiguous ${n(anc.ambiguous)} · on neighbouring amud ${n(anc["neighbour-amud"])} · partial ${n(anc.partial)} · no match ${n(anc["no-match"])}`,
  );
  const flagged = rows.filter((r) => r.anchorStatus !== "exact");
  const seen = new Set<string>();
  for (const r of flagged) {
    const k = `${r.amud}|${r.anchor}`;
    if (seen.has(k)) continue;
    seen.add(k);
    p(`   ⚑ ${r.amud} "${r.anchor}" → ${r.anchorStatus}; lines ${r.lines}`);
  }
  p();
  p("2. BY TARGET CATEGORY");
  for (const c of CATS) {
    const rs = rows.filter((r) => r.cat === c);
    const st = by(rs, (r) => r.status);
    p(
      `   ${c.padEnd(15)} ${String(rs.length).padStart(3)}  | same lines ${n(st["present-same-lines"])} · other lines on amud ${n(st["present-other-lines"])} · same work only ${n(st["same-work-only"])} · in snapshot, not in app ${n(st["snapshot-not-in-app"])} · net-new ${n(st["net-new"])}${st.unverifiable ? ` · unverifiable ${n(st.unverifiable)}` : ""}`,
    );
  }
  p();
  p("3a. ALREADY PRESENT");
  for (const r of rows.filter((r) => r.status.startsWith("present")))
    p(
      `   ${r.amud}:${r.lines.padEnd(8)} ${r.target.padEnd(34)} ${r.status === "present-same-lines" ? "same lines" : "OTHER lines"} · ${r.evidence[0]}`,
    );
  p();
  for (const r of rows.filter((r) => r.status === "same-work-only"))
    p(
      `   ${r.amud}:${r.lines.padEnd(8)} ${r.target.padEnd(34)} same work only (unnumbered) · ${r.evidence[0]}`,
    );
  p();
  p("3b. NET-NEW (Yefeh Einayim adds)");
  for (const c of ["direct-talmud", "tosefta", "midrash"] as const) {
    const rs = rows.filter(
      (r) =>
        r.cat === c &&
        (r.status === "net-new" || r.status === "snapshot-not-in-app"),
    );
    if (!rs.length) continue;
    p(`   ${c} (${rs.length})`);
    for (const r of rs)
      p(
        `     ${r.amud}:${r.lines.padEnd(8)} "${r.anchor}" → ${r.target}${r.status === "snapshot-not-in-app" ? `  [in snapshot but not in app: ${r.evidence[0]}]` : ""}${r.jtSuggestion ? `  ⇢ ${r.jtSuggestion}` : ""}`,
      );
  }
  p();
  p("3c. NEEDS MANUAL RESOLUTION");
  const prec = by(rows, (r) => `${r.cat}|${r.precision}`);
  for (const c of CATS)
    p(
      `   ${c.padEnd(15)} precise ${n(prec[`${c}|precise`])} · chapter-only ${n(prec[`${c}|chapter-only`])} · unnumbered ${n(prec[`${c}|unnumbered`])}`,
    );
  p("   Chapter-only / unnumbered Tosefta & Midrash:");
  for (const r of rows.filter(
    (r) =>
      (r.cat === "tosefta" || r.cat === "midrash") && r.precision !== "precise",
  ))
    p(
      `     ${r.id.padEnd(18)} ${r.target.padEnd(36)} ${r.precision}  (${r.rawCitation})`,
    );
  p("   Unnumbered Yalkut:");
  for (const r of rows.filter(
    (r) => r.cat === "yalkut-shimoni" && r.precision === "unnumbered",
  ))
    p(`     ${r.id.padEnd(18)} ${r.target}`);
  p();
  p(
    `4. REVERSE: app parallels on ${RANGE.replace("-", "–")} with no Yefeh Einayim entry for the same target (by category)`,
  );
  {
    const yeKeys = ye.entries.map((e) => ({
      amud: e.sourceRef.section,
      ref: e.targetRef.sefariaRef,
      cat: e.targetCategory,
    }));
    const counts: Record<
      string,
      { total: number; uncovered: number; examples: string[] }
    > = {};
    for (const a of BATCH_AMUDIM)
      for (const pe of appEntries.get(a) ?? []) {
        const c = (counts[pe.category] ??= {
          total: 0,
          uncovered: 0,
          examples: [],
        });
        c.total++;
        const covered = yeKeys.some(
          (k) =>
            k.amud === a &&
            (pe.targetRef.corpus === "yerushalmi"
              ? k.ref === `Jerusalem Talmud Berakhot ${pe.targetRef.sectionId}`
              : under(pe.targetRef.canonicalRef, k.ref)),
        );
        if (!covered) {
          c.uncovered++;
          if (c.examples.length < 4)
            c.examples.push(
              `${pe.sourceRef.canonicalRef} → ${pe.targetRef.canonicalRef}`,
            );
        }
      }
    for (const [c, v] of Object.entries(counts))
      p(
        `   ${c.padEnd(15)} ${v.uncovered}/${v.total} not mentioned · e.g. ${v.examples.slice(0, 3).join("; ")}`,
      );
  }
  p();
  p(
    "   NOTE: Yalkut Shimoni cannot be checked offline: raw/ was snapshotted with check-berakhot v0.2, which dropped",
  );
  p(
    '   every "X on Y" title (incl. "Yalkut Shimoni on Torah/Nach"); v0.3 (D-014) keeps them but has not been re-run.',
  );

  console.log(out.join("\n"));
  if (VERBOSE) for (const r of rows) console.log(JSON.stringify(r));
  if (JSON_OUT)
    writeFileSync(
      JSON_OUT,
      JSON.stringify({ generated: new Date().toISOString(), rows }, null, 2),
    );
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
)
  main();
