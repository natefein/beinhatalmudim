// SharedMishnahStrategy: pairs Bavli and Yerushalmi Mishnah spans strictly through Sefaria's
// Mishnah-to-Talmud links — never by matching chapter/halakha numbers (D-011, D-014, D-016).
//
// Primary anchors:
//   - Bavli: link type "mishnah in talmud" (often a multi-line range, e.g. Berakhot 2a:1-5).
//   - Yerushalmi: link type "related passage", restricted to lines inside the halakha's "משנה:" block.
//     Other "related passage" anchors are Gemara lines quoting the Mishnah (e.g. 1:2:9) and are excluded.
// Chapter-level Mishnah refs ("Mishnah Berakhot 3-4") are dropped.

import type { RefRange, Talmud } from '../../src/core/types';
import type { RawTextResponse } from '../rawStore';
import { type TalmudCorpus, capToFirstSection, parseTalmudRef, segmentRefs, splitIntoPieces, talmudCanonical } from '../refs';
import { type BuildContext, type BuildStrategy, type StrategyOutput, emptyOutput } from './strategy.interface';
import { type TalmudAnchor, pairEntries } from './talmudPairs';

const PRIMARY_TYPE: Record<Talmud, string> = {
  bavli: 'mishnah in talmud',
  yerushalmi: 'related passage',
};

const mishnahSortKey = (k: string) => k.split(':').map(Number) as [number, number];
const compareMishnah = (a: string, b: string) => {
  const [ac, am] = mishnahSortKey(a);
  const [bc, bm] = mishnahSortKey(b);
  return ac - bc || am - bm;
};

export class SharedMishnahStrategy implements BuildStrategy {
  readonly id = 'shared-mishnah' as const;

  run(ctx: BuildContext): StrategyOutput {
    const out = emptyOutput();

    // Mishnah Berakhot structure, read from the snapshot (not hardcoded).
    const chapterLengths = new Map<number, number>();
    for (const f of ctx.raw.list('texts/mishnah')) {
      const resp = ctx.raw.json<RawTextResponse>(`texts/mishnah/${f}`);
      const ch = Number(resp.ref.replace('Mishnah Berakhot ', ''));
      const text = resp.versions[0]?.text;
      chapterLengths.set(ch, Array.isArray(text) ? text.length : 0);
    }
    const allMishnayot: string[] = [];
    for (const ch of [...chapterLengths.keys()].sort((a, b) => a - b)) {
      for (let m = 1; m <= chapterLengths.get(ch)!; m++) allMishnayot.push(`${ch}:${m}`);
    }
    ctx.notes.count('sharedMishnah.mishnayot', allMishnayot.length);

    const anchors = new Map<string, { bavli: Map<string, TalmudAnchor>; yerushalmi: Map<string, TalmudAnchor> }>();
    const slot = (k: string) => {
      let s = anchors.get(k);
      if (!s) anchors.set(k, (s = { bavli: new Map(), yerushalmi: new Map() }));
      return s;
    };

    const chapterLevelRefs = new Set<string>();
    for (const side of ['bavli', 'yerushalmi'] as const) {
      const corpus = ctx[side];
      for (const l of ctx.raw.links(side)) {
        if (l.category !== 'Mishnah' || !l.ref.startsWith('Mishnah Berakhot ')) continue;
        const keys = this.expandMishnahRef(l.ref, chapterLengths);
        if (keys === 'chapter-level') {
          ctx.notes.count('sharedMishnah.droppedChapterLevelLinks');
          chapterLevelRefs.add(l.ref);
          continue;
        }
        if (!keys) {
          ctx.notes.flag(`Unparseable Mishnah ref: ${l.ref}`);
          continue;
        }
        if (l.type !== PRIMARY_TYPE[side]) {
          ctx.notes.count(`sharedMishnah.nonPrimaryIgnored.${side}`);
          continue;
        }
        const span = parseTalmudRef(corpus, l.anchorRef);
        if (!span) {
          ctx.notes.flag(`Mishnah link with unparseable anchor: ${l.anchorRef}`);
          continue;
        }
        let anchor: TalmudAnchor | null = { pieces: splitIntoPieces(corpus, span), cap: capToFirstSection(corpus, span) };
        if (side === 'yerushalmi') {
          anchor = this.restrictToMishnahBlock(corpus, anchor.pieces, ctx.yerushalmiMishnahBlockLines);
          if (!anchor) {
            ctx.notes.count('sharedMishnah.yerushalmiQuotationAnchorsExcluded');
            continue;
          }
        }
        for (const p of anchor.pieces) for (const r of segmentRefs(p)) out.mishnahSegments.add(r);
        for (const k of keys) slot(k)[side].set(anchor.pieces.map((p) => p.canonicalRef).join('|'), anchor);
      }
    }

    ctx.notes.count('sharedMishnah.droppedChapterLevelRefs', chapterLevelRefs.size);

    // Coverage report (expected 57/57 on both sides — asserted in tests/pipeline.test.ts).
    let withBavli = 0;
    let withYer = 0;
    let withBoth = 0;
    for (const k of allMishnayot) {
      const s = anchors.get(k);
      const b = (s?.bavli.size ?? 0) > 0;
      const y = (s?.yerushalmi.size ?? 0) > 0;
      if (b) withBavli++;
      if (y) withYer++;
      if (b && y) withBoth++;
      if (!b) ctx.notes.flag(`Mishnah Berakhot ${k} has no primary Bavli anchor`);
      if (!y) ctx.notes.flag(`Mishnah Berakhot ${k} has no primary Yerushalmi anchor`);
    }
    ctx.notes.count('sharedMishnah.withBavli', withBavli);
    ctx.notes.count('sharedMishnah.withYerushalmi', withYer);
    ctx.notes.count('sharedMishnah.withBoth', withBoth);

    // Pair every Bavli primary anchor with every Yerushalmi primary anchor of the same Mishnah.
    const pairs = new Map<string, { b: TalmudAnchor; y: TalmudAnchor; mishnayot: Set<string> }>();
    for (const [k, s] of anchors) {
      for (const [bk, b] of s.bavli) {
        for (const [yk, y] of s.yerushalmi) {
          const key = `${bk} <> ${yk}`;
          const p = pairs.get(key) ?? { b, y, mishnayot: new Set<string>() };
          p.mishnayot.add(k);
          pairs.set(key, p);
        }
      }
    }
    ctx.notes.count('sharedMishnah.pairs', pairs.size);
    for (const { b, y, mishnayot } of pairs.values()) {
      const note = `Mishnah Berakhot ${[...mishnayot].sort(compareMishnah).join(', ')}`;
      out.entries.push(...pairEntries(this.id, b, y, { linkTypes: [PRIMARY_TYPE.bavli, PRIMARY_TYPE.yerushalmi], note }));
    }
    ctx.notes.count('isMishnah.lines', out.mishnahSegments.size);
    return out;
  }

  /** "Mishnah Berakhot 1:1-3" -> ["1:1","1:2","1:3"]; chapter-level refs -> 'chapter-level'. */
  private expandMishnahRef(ref: string, lengths: Map<number, number>): string[] | 'chapter-level' | null {
    const body = ref.slice('Mishnah Berakhot '.length);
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

  /** Keeps only the lines inside "משנה:" blocks; null if the anchor is entirely Gemara (a quotation). */
  private restrictToMishnahBlock(corpus: TalmudCorpus, pieces: RefRange[], blockLines: ReadonlySet<string>): TalmudAnchor | null {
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
}
