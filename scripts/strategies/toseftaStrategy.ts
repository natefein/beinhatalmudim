// ToseftaStrategy: Tosefta passages linked from Bavli or Yerushalmi Berakhot.
//
// Lieberman deduplication (D-014, refined in D-016): Lieberman numbers halakhot differently from the
// standard edition, so duplicates are matched on the same SOURCE LINE + same Tosefta TRACTATE + same
// CHAPTER. When both editions appear in such a group, the standard edition wins; Lieberman is kept only
// when it is the only Tosefta link for that line and chapter.

import { type BuildContext, type BuildStrategy, type StrategyOutput, emptyOutput } from './strategy.interface';
import { type CompanionLink, buildCompanionOutput, gatherCompanionLinks } from './companionCommon';
import { parseTalmudRef, splitIntoPieces } from '../refs';

interface ToseftaKey {
  tractate: string;
  lieberman: boolean;
  chapter: number;
}

const TOSEFTA_TRACTATE_ALIASES: Record<string, string> = {
  maaserot: 'maasrot',
  hallah: 'challah',
  bikurim: 'bikkurim',
  kippurim: 'yoma',
  taaniyot: 'taanit',
  yomtov: 'beitzah',
  yebamot: 'yevamot',
  ketubbot: 'ketubot',
  nezirut: 'nazir',
  gitin: 'gittin',
  kidushin: 'kiddushin',
  babakamma: 'bavakamma',
  bavakama: 'bavakamma',
  babakama: 'bavakamma',
  babametzia: 'bavametzia',
  bavametsia: 'bavametzia',
  babametsia: 'bavametzia',
  bababatra: 'bavabatra',
  makot: 'makkot',
  shevuos: 'shevuot',
  shvuot: 'shevuot',
  avodazara: 'avodahzarah',
  avodazarah: 'avodahzarah',
  avodahzara: 'avodahzarah',
  horayos: 'horayot',
  zevahim: 'zevachim',
  menahot: 'menachot',
  hullin: 'chullin',
  chulin: 'chullin',
  bechorot: 'bekhorot',
  bekhorot: 'bekhorot',
  arachin: 'arakhin',
  erachin: 'arakhin',
  kritot: 'keritot',
  kerisos: 'keritot',
  meila: 'meilah',
  meilah: 'meilah',
  nida: 'niddah',
  nidah: 'niddah',
};

/** "Tosefta Ta'anit 2:4" and "Tosefta Taanit (Lieberman) 2:4" -> same tractate key "taanit". */
export function parseToseftaRef(ref: string): ToseftaKey | null {
  const m = ref.match(/^Tosefta (.+?)( \(Lieberman\))? (\d+)(?::|$|-)/);
  if (!m) return null;
  const rawKey = m[1]!.toLowerCase().replace(/[^a-z]/g, '');
  return {
    tractate: TOSEFTA_TRACTATE_ALIASES[rawKey] ?? rawKey,
    lieberman: Boolean(m[2]),
    chapter: Number(m[3]),
  };
}

export class ToseftaStrategy implements BuildStrategy {
  readonly id = 'tosefta' as const;

  run(ctx: BuildContext): StrategyOutput {
    const out = emptyOutput();
    const links = gatherCompanionLinks(ctx, 'Tosefta');
    ctx.notes.count('tosefta.linksIn', links.length);

    const groups = new Map<string, { link: CompanionLink; key: ToseftaKey }[]>();
    const ungrouped: CompanionLink[] = [];
    for (const link of links) {
      const key = parseToseftaRef(link.ref);
      const span = parseTalmudRef(ctx[link.origin], link.anchorRef);
      if (!key || !span) {
        ungrouped.push(link);
        continue;
      }
      const firstLine = splitIntoPieces(ctx[link.origin], span)[0]!;
      const sourceLine = `${firstLine.book} ${firstLine.sectionId}:${firstLine.startSegment}`;
      const g = `${link.origin}|${sourceLine}|${key.tractate}|${key.chapter}`;
      groups.set(g, [...(groups.get(g) ?? []), { link, key }]);
    }

    const kept: CompanionLink[] = [...ungrouped];
    let dropped = 0;
    for (const members of groups.values()) {
      const hasStandard = members.some((m) => !m.key.lieberman);
      for (const m of members) {
        if (hasStandard && m.key.lieberman) dropped++;
        else kept.push(m.link);
      }
    }
    ctx.notes.count('tosefta.droppedLiebermanDuplicates', dropped);
    ctx.notes.count('tosefta.linksKept', kept.length);

    buildCompanionOutput(ctx, 'tosefta', kept, out);
    return out;
  }
}
