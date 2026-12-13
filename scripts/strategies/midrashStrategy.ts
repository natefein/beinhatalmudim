// MidrashStrategy: Midrash passages linked from Bavli or Yerushalmi Berakhot.
// Non-Chazal collections are excluded by an explicit blocklist (D-014, D-016) — not by title patterns,
// so valid Chazal works such as Yalkut Shimoni and Midrash Tannaim are kept.

import { type BuildContext, type BuildStrategy, type StrategyOutput, emptyOutput } from './strategy.interface';
import { buildCompanionOutput, gatherCompanionLinks } from './companionCommon';

export const MIDRASH_BLOCKLIST = [
  'Learning to Read Midrash',
  'Ein Yaakov',
  'Ein Yaakov (Glick Edition)',
  'Midrash Lekach Tov',
  'Midrash Sekhel Tov',
  'Otzar Midrashim',
] as const;

export class MidrashStrategy implements BuildStrategy {
  readonly id = 'midrash' as const;

  run(ctx: BuildContext): StrategyOutput {
    const out = emptyOutput();
    const links = gatherCompanionLinks(ctx, 'Midrash');
    ctx.notes.count('midrash.linksIn', links.length);
    const blocked = new Set<string>(MIDRASH_BLOCKLIST);
    const kept = links.filter((l) => !blocked.has(l.collection));
    ctx.notes.count('midrash.droppedBlocklist', links.length - kept.length);
    ctx.notes.count('midrash.linksKept', kept.length);
    buildCompanionOutput(ctx, 'midrash', kept, out);
    return out;
  }
}
