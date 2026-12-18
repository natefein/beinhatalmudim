// MesoratHashasStrategy: Bavli-to-Bavli parallel sugyot linked from Berakhot (D-026, Option 1).
// Emitted as category 'direct-talmud' with provenance 'mesorat-hashas' (a source, not a category of its own).
// Clusters come from Sefaria's Talmud links alone (scripts/lib/mesoratClusters.ts, the same rules as
// the read-only audit). Only multi-line clusters with fan-out < 5 that are not broad cross-references ship:
//   - both ends in Berakhot  -> a pivotable pair (entries in both directions with reverse ids), like direct-talmud
//   - other tractate         -> a companion snippet (target lines + 1 line of context each side, same amud),
//                               William Davidson Hebrew + English from raw/mh-cache/ (CC-BY-NC, D-010)

import { hasTalmud, isCuratedTractate, tractateIdForBookTitle } from '../../src/app/tractates';
import type { ExternalSnippet, ParallelEntry, RefRange } from '../../src/core/types';
import { type MesoratRawLink, clusterBavliLinks, isOption1, type Cluster } from '../lib/mesoratClusters';
import { parallelId, parseTalmudRef, sefariaUrl, splitIntoPieces } from '../refs';
import { CompanionResolver } from './companionCommon';
import { type BuildContext, type BuildStrategy, type StrategyOutput, emptyOutput } from './strategy.interface';
import { pairEntries } from './talmudPairs';

/** The William Davidson pair shown for every other tractate (same editions as Berakhot itself, D-010). */
export const OTHER_BAVLI_EDITIONS = {
  he: { versionTitle: 'William Davidson Edition - Vocalized Aramaic', license: 'CC-BY-NC' },
  en: { versionTitle: 'William Davidson Edition - English', license: 'CC-BY-NC' },
} as const;

const lines = (amud: string, [lo, hi]: readonly [number, number]) => (lo === hi ? `${amud}:${lo}` : `${amud}:${lo}-${hi}`);

/** Option 1 and every line number known (a whole-amud link has no lines to anchor). */
export const isShippable = (c: Cluster) => isOption1(c) && c.links.every((l) => l.src.start != null && l.tgt.start != null);

export class MesoratHashasStrategy implements BuildStrategy {
  readonly id = 'mesorat-hashas';

  run(ctx: BuildContext): StrategyOutput {
    const out = emptyOutput();
    const all = clusterBavliLinks(ctx.raw.links('bavli') as unknown as MesoratRawLink[]).clusters;
    const kept = all.filter(isShippable);
    ctx.notes.count('mesorat.clusters', all.length);
    ctx.notes.count('mesorat.option1Clusters', all.filter(isOption1).length);
    ctx.notes.count('mesorat.droppedWholeAmudClusters', all.filter(isOption1).length - kept.length);

    const resolver = new CompanionResolver(ctx, 'bavli-other', {
      truncate: false, // Option 1 targets are at most a few lines; show them whole
      editions: [OTHER_BAVLI_EDITIONS.he, OTHER_BAVLI_EDITIONS.en],
      heTitle: OTHER_BAVLI_EDITIONS.he.versionTitle,
      enTitle: OTHER_BAVLI_EDITIONS.en.versionTitle,
    });
    const snippets = new Map<string, ExternalSnippet>();

    for (const c of kept) {
      const linkTypes = [...new Set(c.links.map((l) => (l.type === '(none)' ? '' : l.type)))];
      const srcSpan = parseTalmudRef(ctx.bavli, `Berakhot ${lines(c.srcAmud, c.srcLines)}`);
      if (!srcSpan) {
        ctx.notes.count('mesorat.unparsedSources');
        ctx.notes.flag(`mesorat-hashas: source out of bounds Berakhot ${lines(c.srcAmud, c.srcLines)}`);
        continue;
      }
      const source = splitIntoPieces(ctx.bavli, srcSpan)[0]!;

      if (c.within) {
        const tgtSpan = parseTalmudRef(ctx.bavli, `Berakhot ${lines(c.tgtAmud, c.tgtLines)}`);
        if (!tgtSpan) {
          ctx.notes.count('mesorat.unparsedTargets');
          ctx.notes.flag(`mesorat-hashas: target out of bounds Berakhot ${lines(c.tgtAmud, c.tgtLines)}`);
          continue;
        }
        const target = splitIntoPieces(ctx.bavli, tgtSpan)[0]!;
        out.entries.push(
          ...pairEntries('direct-talmud', { pieces: [source], cap: source }, { pieces: [target], cap: target }, { linkTypes, note: null, provenance: 'mesorat-hashas' }),
        );
        ctx.notes.count('mesorat.withinPairs');
        continue;
      }

      const ref = `${c.tgtTractate} ${lines(c.tgtAmud, c.tgtLines)}`;
      const r = resolver.resolve(ref, c.tgtTractate);
      if (!r.ok) {
        ctx.notes.count(`mesorat.dropped.${r.reason}`);
        ctx.notes.flag(`mesorat-hashas: dropped ${ref} (${r.reason}) — run scripts/fetch-phase2-texts.ts?`);
        continue;
      }
      if (!r.snippet.editions.en) ctx.notes.count('mesorat.snippetsWithoutEnglish');
      snippets.set(r.snippet.snippetId, r.snippet);
      const target: RefRange = r.target;
      const entry: ParallelEntry = {
        id: parallelId(source, target),
        sourceRef: source,
        targetRef: target,
        category: 'direct-talmud',
        sources: ['direct-talmud'],
        linkTypes: linkTypes.sort(),
        note: null,
        sourceAnchor: null,
        sefariaUrl: r.snippet.sefariaUrl,
        reverseId: null,
        snippetId: r.snippet.snippetId,
        provenance: 'mesorat-hashas',
      };

      // Bidirectional Mesoret HaShas for the 7 live non-Berakhot catalog tractates (D-029).
      // The remaining 83 cross-tractate Bavli links stay one-way with reverseId: null.
      const targetTractate = tractateIdForBookTitle(target.book);
      if (targetTractate && !isCuratedTractate(targetTractate) && hasTalmud(targetTractate, 'bavli')) {
        const targetAmud = target.sectionId.split(' ').at(-1)!;
        const revSource: RefRange = {
          corpus: 'bavli',
          book: target.book,
          sectionId: targetAmud,
          ...(target.startSegment !== undefined ? { startSegment: target.startSegment } : {}),
          ...(target.endSegment !== undefined ? { endSegment: target.endSegment } : {}),
          canonicalRef: target.canonicalRef,
          ...(target.heRef ? { heRef: target.heRef } : {}),
        };
        const revTarget: RefRange = {
          corpus: 'bavli',
          book: 'Berakhot',
          sectionId: source.sectionId,
          ...(source.startSegment !== undefined ? { startSegment: source.startSegment } : {}),
          ...(source.endSegment !== undefined ? { endSegment: source.endSegment } : {}),
          canonicalRef: source.canonicalRef,
        };
        const reverseId = parallelId(revSource, revTarget);
        entry.reverseId = reverseId;
        out.liveEntries.push({
          id: reverseId,
          sourceRef: revSource,
          targetRef: revTarget,
          category: 'direct-talmud',
          sources: ['direct-talmud'],
          linkTypes: [...entry.linkTypes],
          note: null,
          sourceAnchor: null,
          sefariaUrl: sefariaUrl(source.canonicalRef),
          reverseId: entry.id,
          snippetId: null,
          provenance: 'mesorat-hashas',
        });
        ctx.notes.count('mesorat.liveReverseEntries');
      }

      out.entries.push(entry);
      ctx.notes.count('mesorat.crossEntries');
    }
    out.snippets.push(...snippets.values());
    ctx.notes.count('mesorat.snippets', snippets.size);
    return out;
  }
}
