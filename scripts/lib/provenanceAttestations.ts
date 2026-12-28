// Multi-source provenance attestation helpers (D-041).
// Preserves one canonical ParallelEntry per parallel pair while recording every independent source
// that corroborates that pair (Baseline / Mesoret HaShas / Tosefta Kifshutah / Yefeh Einayim).

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { normalizeHebrewWord } from '../../src/core/hebrewDiff';
import type { CorroboratingAttestation, ParallelEntry, Provenance, Section } from '../../src/core/types';
import { parseToseftaRef } from '../strategies/toseftaStrategy';
import type { BuildNotes } from '../strategies/strategy.interface';

export const PROVENANCE_ORDER: readonly Provenance[] = [
  'sefaria',
  'mesorat-hashas',
  'tosefta-kifshutah',
  'yefeh-einayim',
  'mareh-hapanim',
  'guggenheimer',
  'text-comparison',
];

const provRank = (p: Provenance): number => {
  const idx = PROVENANCE_ORDER.indexOf(p);
  return idx === -1 ? 99 : idx;
};

/** Clean metadata string (no HTML tags or excess whitespace). */
function cleanMeta(s: string | null | undefined): string | undefined {
  if (!s) return undefined;
  const cleaned = s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  return cleaned.length > 0 ? cleaned : undefined;
}

/** Extract the primary attestation represented by an entry's top-level provenance fields. */
export function entryPrimaryAttestation(entry: ParallelEntry): CorroboratingAttestation {
  const source: Provenance = entry.provenance ?? 'sefaria';
  const ref = cleanMeta(entry.provenanceRef);
  const url = entry.provenanceUrl?.trim() || undefined;
  // Yefeh Einayim's dibbur hamatchil stays with his mark when the pair merges into one that Sefaria already links (D-081).
  const note = source === 'yefeh-einayim' ? cleanMeta(entry.sourceAnchor) : undefined;
  return {
    source,
    ...(ref ? { ref } : {}),
    ...(url ? { url } : {}),
    ...(note ? { note } : {}),
  };
}

/** Return all distinct attesting Provenance values on an entry (primary + corroborating), in canonical order. */
export function allEntryProvenances(entry: ParallelEntry): Provenance[] {
  const set = new Set<Provenance>([entry.provenance ?? 'sefaria']);
  for (const att of entry.alsoAttestedBy ?? []) set.add(att.source);
  return [...set].sort((a, b) => provRank(a) - provRank(b));
}

/**
 * Attach a corroborating attestation onto an existing canonical ParallelEntry without ever
 * duplicating its primary provenance or storing commentary prose.
 */
export function attachAttestation(entry: ParallelEntry, raw: CorroboratingAttestation): boolean {
  const primary: Provenance = entry.provenance ?? 'sefaria';
  const ref = cleanMeta(raw.ref);
  const url = raw.url?.trim() || undefined;
  const note = cleanMeta(raw.note);

  if (raw.source === primary) {
    if (primary === 'tosefta-kifshutah') {
      if (ref && (!entry.provenanceRef || ref.localeCompare(entry.provenanceRef, 'en') < 0)) {
        entry.provenanceRef = ref;
        if (url) entry.provenanceUrl = url;
      } else if (url && !entry.provenanceUrl) {
        entry.provenanceUrl = url;
      }
    }
    return false;
  }

  const list = entry.alsoAttestedBy ?? [];
  const existing = list.find((a) => a.source === raw.source);
  if (existing) {
    if (ref && (!existing.ref || ref.localeCompare(existing.ref, 'en') < 0)) {
      existing.ref = ref;
      if (url) existing.url = url;
    } else if (url && !existing.url) {
      existing.url = url;
    }
    if (note && !existing.note) existing.note = note;
    return false;
  }

  const next: CorroboratingAttestation = {
    source: raw.source,
    ...(ref ? { ref } : {}),
    ...(url ? { url } : {}),
    ...(note ? { note } : {}),
  };
  entry.alsoAttestedBy = [...list, next].sort((a, b) => provRank(a.source) - provRank(b.source));
  return true;
}

/**
 * Merge provenance + corroborating attestations when two strategies emit the exact same
 * `(sourceRef, targetRef)` pair inside `mergeEntries()`.
 * Preserves existing primary precedence (`sefaria` baseline stays primary when present)
 * while retaining every other source in `alsoAttestedBy`.
 */
export function mergeEntryProvenance(
  prev: ParallelEntry,
  incoming: ParallelEntry,
  notes: BuildNotes,
  key: string,
): void {
  const prevPrimary: Provenance = prev.provenance ?? 'sefaria';
  const incPrimary: Provenance = incoming.provenance ?? 'sefaria';

  // Snapshot all attestations from both entries before updating primary.
  const allAtts: CorroboratingAttestation[] = [
    entryPrimaryAttestation(prev),
    ...(prev.alsoAttestedBy ?? []).map((a) => ({ ...a })),
    entryPrimaryAttestation(incoming),
    ...(incoming.alsoAttestedBy ?? []).map((a) => ({ ...a })),
  ];

  if (prevPrimary !== incPrimary) {
    notes.count('entries.mergedAcrossProvenance');
    notes.flag(`Curated and Sefaria sources found the same pair: ${key} (${prevPrimary} + ${incPrimary})`);
    if (prevPrimary === 'sefaria' || incPrimary === 'sefaria') {
      delete prev.provenance;
      delete prev.provenanceRef;
      delete prev.provenanceUrl;
    }
  } else if (prev.provenance) {
    if (incoming.provenanceRef && !prev.provenanceRef) prev.provenanceRef = incoming.provenanceRef;
    if (incoming.provenanceUrl && !prev.provenanceUrl) prev.provenanceUrl = incoming.provenanceUrl;
  }

  delete prev.alsoAttestedBy;
  for (const att of allAtts) {
    attachAttestation(prev, att);
  }
}

/**
 * When deduplication drops an overlapping/adjacent duplicate entry (e.g. Standard vs Lieberman Tosefta),
 * transfer its primary provenance and any corroborating attestations onto the surviving canonical entry.
 */
export function absorbDroppedProvenance(winner: ParallelEntry, dropped: ParallelEntry): void {
  attachAttestation(winner, entryPrimaryAttestation(dropped));
  for (const att of dropped.alsoAttestedBy ?? []) {
    attachAttestation(winner, att);
  }
}

/**
 * Ensure bidirectional pairs (`reverseId`) share the exact same set of corroborating sources
 * on both directions (keeping Bavli-specific dibbur hamatchil notes only where appropriate).
 */
export function symmetrizeCorroboratingAttestations(entries: ParallelEntry[], notes?: BuildNotes): void {
  const byId = new Map<string, ParallelEntry>();
  for (const e of entries) byId.set(e.id, e);

  // Run to fixed point (typically 2 passes) so multi-section continuation caps propagate
  // transitively to both sides of the primary bidirectional pair.
  let changed = true;
  while (changed) {
    changed = false;
    for (const e of entries) {
      if (!e.reverseId) continue;
      const rev = byId.get(e.reverseId);
      if (!rev) continue;

      // Copy both primary provenance (when asymmetric) and corroborating attestations both ways
      // (excluding Bavli-only dibbur hamatchil notes on the reverse side).
      if (attachAttestation(rev, entryPrimaryAttestation(e))) {
        changed = true;
        notes?.count('provenance.symmetrizedCorroborations');
      }
      if (attachAttestation(e, entryPrimaryAttestation(rev))) {
        changed = true;
        notes?.count('provenance.symmetrizedCorroborations');
      }
      for (const att of e.alsoAttestedBy ?? []) {
        const copy: CorroboratingAttestation = {
          source: att.source,
          ...(att.ref ? { ref: att.ref } : {}),
          ...(att.url ? { url: att.url } : {}),
        };
        if (attachAttestation(rev, copy)) {
          changed = true;
          notes?.count('provenance.symmetrizedCorroborations');
        }
      }
      for (const att of rev.alsoAttestedBy ?? []) {
        const copy: CorroboratingAttestation = {
          source: att.source,
          ...(att.ref ? { ref: att.ref } : {}),
          ...(att.url ? { url: att.url } : {}),
        };
        if (attachAttestation(e, copy)) {
          changed = true;
          notes?.count('provenance.symmetrizedCorroborations');
        }
      }
    }
  }
}

// =============================================================================
// Yefeh Einayim Corroborating Attestations on Curated Berakhot (D-041)
// =============================================================================

interface YeSeedEntry {
  id: string;
  sourceRef: { work: string; section: string };
  sourceAnchor: string;
  targetCategory: 'direct-talmud' | 'tosefta' | 'midrash' | 'yalkut-shimoni';
  targetRef: { sefariaRef: string; work: string; section: string | null };
}

interface YeSeedFile {
  entries?: YeSeedEntry[];
}

const YE_SEED_RE = /^berakhot-.*\.yefeh-einayim\.json$/;

const FINALS: Record<string, string> = { ך: 'כ', ם: 'מ', ן: 'נ', ף: 'פ', ץ: 'צ' };
const bare = (s: string) =>
  s
    .replace(/<[^>]+>/g, ' ')
    .replace(/[\u0591-\u05C7]/g, '')
    .replace(/[^א-ת]/g, '')
    .replace(/[ךםןףץ]/g, (c) => FINALS[c]!);

interface AnchorWord {
  line: number;
  bare: string;
  norm: string;
}

type AnchorTok =
  | { kind: 'word'; bare: string; norm: string }
  | { kind: 'acro'; letters: string }
  | { kind: 'abbr'; prefix: string }
  | { kind: 'gap' };

const ANCHOR_PREFIX = /^[ודהבלכמש]/;
const SKIPPABLE_TITLES = new Set(['רבי', 'רב', 'רבן']);
const ACRO_EXPANSIONS: Record<string, string[][]> = {
  רל: [
    ['ריש', 'לקיש'],
    ['רבי', 'שמעון', 'בן', 'לקיש'],
  ],
  ורל: [
    ['וריש', 'לקיש'],
    ['ורבי', 'שמעון', 'בן', 'לקיש'],
  ],
};

/** Reviewed anchor line overrides from scripts/resolve-yefeh-einayim.ts. */
const ANCHOR_OVERRIDES: Record<string, [number, number]> = {
  [`3b|ור' נתן מ"ט`]: [11, 11],
  ['3b|ארבע משמרות']: [10, 14],
  ['4a|שמא יגרום החטא']: [15, 16],
};

function tokenizeAnchor(anchor: string): AnchorTok[] {
  const toks: AnchorTok[] = anchor
    .replace(/\//g, " כו' ")
    .split(/\s+/)
    .filter(Boolean)
    .map((raw): AnchorTok => {
      if (/^ו?כו['׳]$/.test(raw) || raw === "וגו'" || raw === 'וגו׳') return { kind: 'gap' };
      if (/["״]/.test(raw)) return { kind: 'acro', letters: bare(raw) };
      if (/['׳]$/.test(raw)) return { kind: 'abbr', prefix: bare(raw) };
      return { kind: 'word', bare: bare(raw), norm: normalizeHebrewWord(raw) };
    })
    .filter((t) => t.kind === 'gap' || (t.kind === 'word' ? Boolean(t.bare) : t.kind === 'acro' ? Boolean(t.letters) : Boolean(t.prefix)));
  while (toks.length && toks[toks.length - 1]!.kind === 'gap') toks.pop();
  while (toks.length && toks[0]!.kind === 'gap') toks.shift();
  return toks;
}

function acroEnds(letters: string, ws: AnchorWord[], i: number): number[] {
  const out: number[] = [];
  for (const exp of ACRO_EXPANSIONS[letters] ?? []) {
    if (exp.every((w, k) => ws[i + k]?.bare === bare(w))) out.push(i + exp.length);
  }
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

function anchorWordEq(t: { bare: string; norm: string }, w: AnchorWord, loose: boolean): boolean {
  if (t.norm && t.norm === w.norm) return true;
  if (!loose) return false;
  const strip = (s: string) => (s.length > 2 && ANCHOR_PREFIX.test(s) ? s.slice(1) : s);
  const end = (s: string) => (s.length >= 4 ? s.replace(/[מנה]$/, '').replace(/י$/, '') : s);
  return (
    strip(t.bare) === strip(w.bare) ||
    strip(t.norm) === w.norm ||
    t.norm === strip(w.norm) ||
    (end(t.bare).length >= 3 && end(t.bare) === end(w.bare)) ||
    (end(strip(t.bare)).length >= 3 && end(strip(t.bare)) === end(strip(w.bare)))
  );
}

function matchAnchorInWords(anchor: string, ws: AnchorWord[]): Array<[number, number]> {
  const toks = tokenizeAnchor(anchor);
  if (toks.length === 0 || ws.length === 0) return [];

  const tryPass = (loose: boolean): Array<[number, number]> => {
    const found: Array<[number, number]> = [];
    const step = (ti: number, wi: number, start: number) => {
      if (ti === toks.length) {
        found.push([ws[start]!.line, ws[Math.max(start, wi - 1)]!.line]);
        return;
      }
      const t = toks[ti]!;
      if (t.kind === 'gap') {
        const limit = Math.min(ws.length, wi + 60);
        for (let k = wi; k < limit; k++) step(ti + 1, k, start);
        return;
      }
      if (wi >= ws.length) return;
      if (t.kind === 'word') {
        if (anchorWordEq(t, ws[wi]!, loose)) step(ti + 1, wi + 1, start);
        else if (loose && SKIPPABLE_TITLES.has(ws[wi]!.bare) && wi + 1 < ws.length && anchorWordEq(t, ws[wi + 1]!, loose)) {
          step(ti + 1, wi + 2, start);
        }
      } else if (t.kind === 'abbr') {
        if (ws[wi]!.bare.startsWith(t.prefix)) step(ti + 1, wi + 1, start);
      } else {
        for (const end of acroEnds(t.letters, ws, wi)) step(ti + 1, end, start);
      }
    };
    for (let i = 0; i < ws.length; i++) step(0, i, i);
    // Deduplicate identical line ranges
    const uniq = new Map<string, [number, number]>();
    for (const r of found) uniq.set(`${r[0]}-${r[1]}`, r);
    return [...uniq.values()];
  };

  const strict = tryPass(false);
  return strict.length > 0 ? strict : tryPass(true);
}

const rangesOverlap = (a1: number, a2: number, b1: number, b2: number, pad = 0) =>
  a1 - pad <= b2 && b1 <= a2 + pad;

/**
 * Offline pass over the 7 Yefeh Einayim seed files (`raw/berakhot-*.yefeh-einayim.json`):
 * attaches `yefeh-einayim` as a corroborating attestation onto already-emitted Berakhot parallels
 * (Baseline or Tosefta Kifshutah) that Yefeh Einayim independently cites — including Tosefta,
 * Yerushalmi Berakhot, and Midrash parallels that were previously deduplicated out of approved batches.
 */
export function attachYefehEinayimCorroborations(
  berakhotEntries: ParallelEntry[],
  bavliSections: Section[],
  rawDir: string,
  notes: BuildNotes,
): void {
  if (!existsSync(rawDir)) return;
  const seedFiles = readdirSync(rawDir).filter((f) => YE_SEED_RE.test(f)).sort();
  if (seedFiles.length === 0) return;

  // Build word streams per Bavli Berakhot amud + ordered amud index for ±1 neighbor lookup.
  const amudOrder = bavliSections.map((s) => s.sectionId);
  const amudIdx = new Map(amudOrder.map((a, i) => [a, i]));
  const wordsByAmud = new Map<string, AnchorWord[]>();
  for (const s of bavliSections) {
    const ws: AnchorWord[] = [];
    for (const seg of s.segments) {
      const tokens = seg.he
        .replace(/<[^>]+>/g, ' ')
        .split(/[\s־]+/)
        .filter(Boolean);
      for (const w of tokens) {
        const b = bare(w);
        if (b) ws.push({ line: seg.index, bare: b, norm: normalizeHebrewWord(w) });
      }
    }
    wordsByAmud.set(s.sectionId, ws);
  }

  // Index Bavli Berakhot entries by amud.
  const bavliEntriesByAmud = new Map<string, ParallelEntry[]>();
  for (const e of berakhotEntries) {
    if (e.sourceRef.corpus !== 'bavli') continue;
    const arr = bavliEntriesByAmud.get(e.sourceRef.sectionId) ?? [];
    arr.push(e);
    bavliEntriesByAmud.set(e.sourceRef.sectionId, arr);
  }

  const resolveAnchorSpans = (amud: string, anchor: string): Array<{ amud: string; start: number; end: number }> => {
    const ov = ANCHOR_OVERRIDES[`${amud}|${anchor}`];
    if (ov) return [{ amud, start: ov[0], end: ov[1] }];
    const primaryHits = matchAnchorInWords(anchor, wordsByAmud.get(amud) ?? []);
    if (primaryHits.length > 0) {
      return primaryHits.map(([start, end]) => ({ amud, start, end }));
    }
    // Check ±1 neighboring amud (Vilna vs Sefaria amud boundary shifts)
    const idx = amudIdx.get(amud);
    if (idx === undefined) return [];
    const out: Array<{ amud: string; start: number; end: number }> = [];
    for (const neighbor of [amudOrder[idx - 1], amudOrder[idx + 1]]) {
      if (!neighbor) continue;
      for (const [start, end] of matchAnchorInWords(anchor, wordsByAmud.get(neighbor) ?? [])) {
        out.push({ amud: neighbor, start, end });
      }
    }
    return out;
  };

  for (const file of seedFiles) {
    const seed = JSON.parse(readFileSync(join(rawDir, file), 'utf8')) as YeSeedFile;
    for (const item of seed.entries ?? []) {
      if (item.targetCategory === 'yalkut-shimoni') continue;
      const statedAmud = item.sourceRef?.section;
      if (!statedAmud || !item.sourceAnchor) continue;
      const anchorSpans = resolveAnchorSpans(statedAmud, item.sourceAnchor);
      if (anchorSpans.length === 0) continue;

      const att: CorroboratingAttestation = {
        source: 'yefeh-einayim',
        note: cleanMeta(item.sourceAnchor),
      };

      if (item.targetCategory === 'tosefta') {
        const parsedSeed = parseToseftaRef(item.targetRef.sefariaRef);
        if (!parsedSeed) continue;

        const matchOnAmud = (amud: string, spans: Array<{ start: number; end: number }>, pad: number): ParallelEntry[] => {
          const list = bavliEntriesByAmud.get(amud) ?? [];
          return list.filter((e) => {
            if (e.category !== 'tosefta' || e.provenance === 'yefeh-einayim') return false;
            const parsedTarget = parseToseftaRef(e.targetRef.canonicalRef);
            if (!parsedTarget || parsedTarget.tractate !== parsedSeed.tractate || parsedTarget.chapter !== parsedSeed.chapter) {
              return false;
            }
            const es = e.sourceRef.startSegment ?? 1;
            const ee = e.sourceRef.endSegment ?? es;
            return spans.some((sp) => rangesOverlap(sp.start, sp.end, es, ee, pad));
          });
        };

        // Group anchor spans by amud; prefer exact overlap, then ±1 segment (e.g. Rava's halakha on 22b:5 right before the Tosefta baraita on 22b:6).
        const byAmud = new Map<string, Array<{ start: number; end: number }>>();
        for (const sp of anchorSpans) {
          const arr = byAmud.get(sp.amud) ?? [];
          arr.push({ start: sp.start, end: sp.end });
          byAmud.set(sp.amud, arr);
        }

        let matched: ParallelEntry[] = [];
        for (const [amud, spans] of byAmud) {
          matched.push(...matchOnAmud(amud, spans, 0));
        }
        if (matched.length === 0) {
          for (const [amud, spans] of byAmud) {
            matched.push(...matchOnAmud(amud, spans, 1));
          }
        }
        // Vilna/Sefaria daf-break fallback (e.g. Berakhot 22a:16 vs 22b:6 opening the exact same baraita):
        if (matched.length === 0) {
          const idx = amudIdx.get(statedAmud);
          const neighbors = idx !== undefined ? [amudOrder[idx - 1], amudOrder[idx + 1]].filter((x): x is string => Boolean(x)) : [];
          for (const nb of neighbors) {
            const nbSpans = matchAnchorInWords(item.sourceAnchor, wordsByAmud.get(nb) ?? []).map(([start, end]) => ({ start, end }));
            if (nbSpans.length > 0) matched.push(...matchOnAmud(nb, nbSpans, 1));
          }
        }

        for (const entry of matched) {
          if (attachAttestation(entry, att)) {
            notes.count('provenance.corroborated.yefehEinayim.tosefta');
          }
        }
        continue;
      }

      if (item.targetCategory === 'direct-talmud') {
        const jtSection = item.targetRef.section;
        if (!jtSection || !/^\d+:\d+$/.test(jtSection)) continue;
        for (const sp of anchorSpans) {
          const list = bavliEntriesByAmud.get(sp.amud) ?? [];
          for (const e of list) {
            if (e.provenance === 'yefeh-einayim') continue;
            if (e.category !== 'direct-talmud' && e.category !== 'shared-mishnah') continue;
            if (e.targetRef.corpus !== 'yerushalmi' || e.targetRef.book !== 'Jerusalem Talmud Berakhot') continue;
            if (e.targetRef.sectionId !== jtSection) continue;
            const es = e.sourceRef.startSegment ?? 1;
            const ee = e.sourceRef.endSegment ?? es;
            if (!rangesOverlap(sp.start, sp.end, es, ee, 0)) continue;
            if (attachAttestation(e, att)) {
              notes.count('provenance.corroborated.yefehEinayim.directTalmud');
            }
          }
        }
        continue;
      }

      if (item.targetCategory === 'midrash') {
        const ref = item.targetRef.sefariaRef;
        if (!ref) continue;
        for (const sp of anchorSpans) {
          const list = bavliEntriesByAmud.get(sp.amud) ?? [];
          for (const e of list) {
            if (e.category !== 'midrash' || e.provenance === 'yefeh-einayim') continue;
            const tRef = e.targetRef.canonicalRef;
            const sameTarget = tRef === ref || tRef.startsWith(`${ref}:`) || e.targetRef.sectionId === ref;
            if (!sameTarget) continue;
            const es = e.sourceRef.startSegment ?? 1;
            const ee = e.sourceRef.endSegment ?? es;
            if (!rangesOverlap(sp.start, sp.end, es, ee, 0)) continue;
            if (attachAttestation(e, att)) {
              notes.count('provenance.corroborated.yefehEinayim.midrash');
            }
          }
        }
      }
    }
  }
}
