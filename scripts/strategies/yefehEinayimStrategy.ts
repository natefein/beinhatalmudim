// YefehEinayimStrategy: parallels cited by the Yefeh Einayim, from human-approved batch files
// raw/berakhot-*.approved.json (D-026). Every entry keeps its dibbur hamatchil (sourceAnchor) and note, and is
// tagged provenance 'yefeh-einayim' inside the category of what it points to:
//   - Yerushalmi Berakhot targets -> 'direct-talmud', a pivotable pair (the anchor stays on the Bavli side)
//   - Midrash targets             -> 'midrash', a companion snippet (target + 1 line of context);
//                                    sections missing from the snapshot come from raw/ye-cache/texts/

import type { ExternalSnippet, ParallelEntry } from '../../src/core/types';
import { RawDataError } from '../rawStore';
import { capToFirstSection, parallelId, parseTalmudRef, splitIntoPieces } from '../refs';
import { CompanionResolver } from './companionCommon';
import { type BuildContext, type BuildStrategy, type StrategyOutput, emptyOutput } from './strategy.interface';
import { pairEntries } from './talmudPairs';

export interface ApprovedYefehEinayimEntry {
  id: string;
  sourceRef: { work: string; section: string; startSegment: number; endSegment: number; canonicalRef: string };
  sourceAnchor: string;
  category: 'yefeh-einayim';
  targetCategory: 'midrash' | 'direct-talmud';
  targetRef: { sefariaRef: string; work: string; section: string; startSegment?: number; endSegment?: number };
  rawCitation: string;
  note: string | null;
  /** Hebrew text of the note; every note has one (D-078). */
  noteHe?: string;
}

export interface ApprovedBatch {
  schemaVersion: number;
  status: string;
  entries: ApprovedYefehEinayimEntry[];
}

export const APPROVED_FILE = /^berakhot-.*\.approved\.json$/;

export class YefehEinayimStrategy implements BuildStrategy {
  readonly id = 'yefeh-einayim';

  run(ctx: BuildContext): StrategyOutput {
    const out = emptyOutput();
    const resolver = new CompanionResolver(ctx, 'midrash');
    const snippets = new Map<string, ExternalSnippet>();
    const files = ctx.raw.list('.').filter((f) => APPROVED_FILE.test(f));

    for (const file of files) {
      const batch = ctx.raw.json<ApprovedBatch>(file);
      if (batch.status !== 'approved') throw new RawDataError(`raw/${file}: status is "${batch.status}", expected "approved"`);
      for (const a of batch.entries) {
        if (a.category !== 'yefeh-einayim' || a.sourceRef.work !== 'Berakhot') {
          throw new RawDataError(`raw/${file}: entry ${a.id} is not a Bavli Berakhot Yefeh Einayim entry`);
        }
        const srcSpan = parseTalmudRef(ctx.bavli, a.sourceRef.canonicalRef);
        if (!srcSpan) throw new RawDataError(`raw/${file}: entry ${a.id} source ${a.sourceRef.canonicalRef} is out of bounds`);
        const note = a.note?.trim() || null;
        const noteHe = a.noteHe?.trim() || undefined;
        if (Boolean(note) !== Boolean(noteHe)) throw new RawDataError(`raw/${file}: entry ${a.id} needs its note in English and Hebrew`);
        ctx.notes.count('yefehEinayim.approvedIn');

        if (a.targetCategory === 'direct-talmud') {
          const tgtSpan = parseTalmudRef(ctx.yerushalmi, a.targetRef.sefariaRef);
          if (!tgtSpan) throw new RawDataError(`raw/${file}: entry ${a.id} target ${a.targetRef.sefariaRef} is not in Yerushalmi Berakhot`);
          const bavli = { pieces: splitIntoPieces(ctx.bavli, srcSpan), cap: capToFirstSection(ctx.bavli, srcSpan) };
          const yer = { pieces: splitIntoPieces(ctx.yerushalmi, tgtSpan), cap: capToFirstSection(ctx.yerushalmi, tgtSpan) };
          for (const e of pairEntries('direct-talmud', bavli, yer, { linkTypes: [], note, noteHe, provenance: 'yefeh-einayim' })) {
            // The dibbur hamatchil quotes the Bavli line, so only the Bavli-anchored direction carries it.
            if (e.sourceRef.corpus === 'bavli') e.sourceAnchor = a.sourceAnchor;
            out.entries.push(e);
          }
          ctx.notes.count('yefehEinayim.talmudPairs');
          continue;
        }

        const r = resolver.resolve(a.targetRef.sefariaRef, a.targetRef.work);
        if (!r.ok) {
          ctx.notes.count(`yefehEinayim.dropped.${r.reason}`);
          ctx.notes.flag(`yefeh-einayim: ${a.id} dropped ${a.targetRef.sefariaRef} (${r.reason}) — run scripts/fetch-phase2-texts.ts?`);
          continue;
        }
        snippets.set(r.snippet.snippetId, r.snippet);
        for (const source of splitIntoPieces(ctx.bavli, srcSpan)) {
          const entry: ParallelEntry = {
            id: parallelId(source, r.target),
            sourceRef: source,
            targetRef: r.target,
            category: 'midrash',
            sources: ['midrash'],
            linkTypes: [],
            note,
            ...(noteHe ? { noteHe } : {}),
            sourceAnchor: a.sourceAnchor,
            sefariaUrl: r.snippet.sefariaUrl,
            reverseId: null,
            snippetId: r.snippet.snippetId,
            provenance: 'yefeh-einayim',
          };
          out.entries.push(entry);
        }
        ctx.notes.count('yefehEinayim.midrashEntries');
      }
    }
    out.snippets.push(...snippets.values());
    ctx.notes.count('yefehEinayim.snippets', snippets.size);
    return out;
  }
}
