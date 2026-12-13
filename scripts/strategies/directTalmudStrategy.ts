// DirectTalmudStrategy: Gemara-to-Gemara links with BOTH ends in Berakhot (D-001, D-014).
// Keeps every pair regardless of Sefaria link type, including blank types.

import type { RawLink } from '../rawStore';
import { capToFirstSection, isBavliRef, isYerushalmiRef, parseTalmudRef, splitIntoPieces } from '../refs';
import { type BuildContext, type BuildStrategy, type StrategyOutput, emptyOutput } from './strategy.interface';
import { pairEntries } from './talmudPairs';

export class DirectTalmudStrategy implements BuildStrategy {
  readonly id = 'direct-talmud' as const;

  run(ctx: BuildContext): StrategyOutput {
    const out = emptyOutput();
    const pairs = new Map<string, { bavliRef: string; yerRef: string; types: Set<string> }>();
    const add = (bavliRef: string, yerRef: string, l: RawLink) => {
      const key = `${bavliRef} <> ${yerRef}`;
      const pair = pairs.get(key) ?? { bavliRef, yerRef, types: new Set<string>() };
      pair.types.add(l.type ?? '');
      pairs.set(key, pair);
    };
    for (const l of ctx.raw.links('bavli')) {
      if (l.category === 'Talmud' && isYerushalmiRef(l.ref)) add(l.anchorRef, l.ref, l);
    }
    for (const l of ctx.raw.links('yerushalmi')) {
      if (l.category === 'Talmud' && isBavliRef(l.ref)) add(l.ref, l.anchorRef, l);
    }
    ctx.notes.count('direct.pairs', pairs.size);

    for (const { bavliRef, yerRef, types } of pairs.values()) {
      const b = parseTalmudRef(ctx.bavli, bavliRef);
      const y = parseTalmudRef(ctx.yerushalmi, yerRef);
      if (!b || !y) {
        ctx.notes.count('direct.unparsedPairs');
        ctx.notes.flag(`Direct link with unparseable ref: ${bavliRef} <> ${yerRef}`);
        continue;
      }
      const entries = pairEntries(
        this.id,
        { pieces: splitIntoPieces(ctx.bavli, b), cap: capToFirstSection(ctx.bavli, b) },
        { pieces: splitIntoPieces(ctx.yerushalmi, y), cap: capToFirstSection(ctx.yerushalmi, y) },
        { linkTypes: [...types], note: null },
      );
      out.entries.push(...entries);
    }
    return out;
  }
}
