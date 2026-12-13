// Milestone 2 golden-set tests: the domain expert's 15 verified Berakhot parallels (tests/goldenSet.json),
// checked end-to-end through StaticJsonRepository + ParallelService — the same path the UI will use.
//
// Matching (D-017): the expected source lies inside a parallel's source range, the expected target
// overlaps the parallel's target, and the expected category is among the parallel's sources.
// Talmud-to-Talmud entries must also match in reverse. expected-gap entries must be ABSENT today.
//
// Per CLAUDE.md §6: never weaken or delete a failing golden entry — fix the pipeline, or flag a
// genuinely missing Sefaria link to the product owner.

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';

import { ParallelService } from '../src/core/parallelService';
import { type ParsedRef, parseRef, rangesOverlap } from '../src/core/refRange';
import { StaticJsonRepository } from '../src/core/repositories/staticJsonRepository';
import { CATEGORY_ORDER, type ParallelCategory, type ParallelEntry, type Talmud } from '../src/core/types';
import { inMemoryLoader } from './helpers/inMemoryData';

interface GoldenEntry {
  id: string;
  source: string;
  target: string;
  category: ParallelCategory;
  status: 'present' | 'expected-gap';
  note?: string;
  gapReason?: string;
}

const golden = JSON.parse(readFileSync(resolve(__dirname, 'goldenSet.json'), 'utf8')) as { entries: GoldenEntry[] };
const TALMUD_CATEGORIES: ParallelCategory[] = ['shared-mishnah', 'direct-talmud'];
const isTalmud = (c: string): c is Talmud => c === 'bavli' || c === 'yerushalmi';

let repo: StaticJsonRepository;
let service: ParallelService;

beforeAll(() => {
  repo = new StaticJsonRepository(inMemoryLoader());
  service = new ParallelService(repo);
});

/** Parallels from `source` whose target overlaps `target` and include `category` among their sources. */
async function findMatches(source: ParsedRef, target: ParsedRef, category: ParallelCategory): Promise<ParallelEntry[]> {
  if (!isTalmud(source.corpus)) throw new Error('golden sources must be Talmud refs');
  const covering = await service.getParallelsCovering(source.corpus, source.sectionId, source.startSegment, source.endSegment);
  return covering.filter((e) => e.sources.includes(category) && rangesOverlap(e.targetRef, target));
}

/** Confirms every line of a Talmud ref exists in the built data (so "absent" is never vacuous). */
async function assertTalmudRefExists(ref: ParsedRef, label: string): Promise<void> {
  if (!isTalmud(ref.corpus)) return;
  const section = await repo.getSection(ref.corpus, ref.sectionId);
  expect(section, `${label}: section ${ref.sectionId} not found`).not.toBeNull();
  if (ref.startSegment !== undefined) {
    expect(ref.endSegment!, `${label}: line out of range`).toBeLessThanOrEqual(section!.segments.length);
  }
}

// ---------------------------------------------------------------- the golden file itself

describe('goldenSet.json is well-formed', () => {
  it('has exactly 15 entries with unique gs-NN ids', () => {
    expect(golden.entries.length).toBe(15);
    const ids = golden.entries.map((g) => g.id);
    expect(new Set(ids).size).toBe(15);
    for (const id of ids) expect(id).toMatch(/^gs-\d{2}$/);
  });

  it.each(golden.entries)('$id uses a valid category, status, and parseable refs', (g) => {
    expect(CATEGORY_ORDER).toContain(g.category);
    expect(['present', 'expected-gap']).toContain(g.status);
    if (g.status === 'expected-gap') expect(g.gapReason?.trim(), `${g.id} needs a gapReason`).toBeTruthy();
    const src = parseRef(g.source);
    const tgt = parseRef(g.target);
    expect(src, `${g.id} source "${g.source}"`).not.toBeNull();
    expect(tgt, `${g.id} target "${g.target}"`).not.toBeNull();
    expect(isTalmud(src!.corpus), `${g.id} source must be in Bavli or Yerushalmi Berakhot`).toBe(true);
    if (TALMUD_CATEGORIES.includes(g.category)) {
      expect(isTalmud(tgt!.corpus) && tgt!.corpus !== src!.corpus, `${g.id} target must be in the other Talmud`).toBe(true);
    } else {
      expect(tgt!.corpus, `${g.id} target corpus`).toBe(g.category);
    }
  });

  it.each(golden.entries)('$id points at Talmud lines that exist in the data', async (g) => {
    await assertTalmudRefExists(parseRef(g.source)!, `${g.id} source`);
    await assertTalmudRefExists(parseRef(g.target)!, `${g.id} target`);
  });
});

// ---------------------------------------------------------------- present entries

describe('present golden parallels', () => {
  const present = golden.entries.filter((g) => g.status === 'present');

  it.each(present)('$id: $source -> $target ($category)', async (g) => {
    const src = parseRef(g.source)!;
    const tgt = parseRef(g.target)!;
    const matches = await findMatches(src, tgt, g.category);
    expect(matches.length, `${g.id}: no ${g.category} parallel from ${g.source} to ${g.target}`).toBeGreaterThan(0);

    // The UI groups it under the expected category (unless a higher-priority source was merged in).
    const grouped = await service.getGroupedParallels(src.corpus as Talmud, src.sectionId, src.startSegment, src.endSegment);
    const inGroups = grouped.flatMap((grp) => grp.entries.map((e) => e.id));
    for (const m of matches) expect(inGroups).toContain(m.id);

    // The target hydrates into readable text.
    const resolved = await service.resolve(matches[0]!);
    expect(resolved.passage, `${g.id}: target did not load`).not.toBeNull();
    if (resolved.passage!.kind === 'talmud') {
      expect(resolved.passage!.segments.length).toBeGreaterThan(0);
      for (const s of resolved.passage!.segments) expect(s.he.trim()).not.toBe('');
    } else {
      expect(resolved.passage!.snippet.segments.length).toBeGreaterThan(0);
      expect(resolved.passage!.snippet.sefariaUrl).toMatch(/^https:\/\/www\.sefaria\.org\//);
    }
  });

  const talmudPresent = present.filter((g) => TALMUD_CATEGORIES.includes(g.category));

  it.each(talmudPresent)('$id also matches in reverse ($target -> $source)', async (g) => {
    const src = parseRef(g.source)!;
    const tgt = parseRef(g.target)!;
    // 1. Independently: some parallel from the target lines points back at the source lines.
    const back = await findMatches(tgt, src, g.category);
    expect(back.length, `${g.id}: no reverse ${g.category} parallel from ${g.target} to ${g.source}`).toBeGreaterThan(0);
    // 2. Via the pivot flow: the forward entry's reverseId resolves and points back at the source.
    const [forward] = await findMatches(src, tgt, g.category);
    const reverse = await service.getReverse(forward!);
    expect(reverse, `${g.id}: pivot reverse entry missing`).not.toBeNull();
    expect(rangesOverlap(reverse!.targetRef, src), `${g.id}: pivot reverse does not return to ${g.source}`).toBe(true);
  });
});

// ---------------------------------------------------------------- expected gaps

describe('expected-gap golden parallels', () => {
  const gaps = golden.entries.filter((g) => g.status === 'expected-gap');

  it('has at least one expected-gap entry to guard', () => {
    expect(gaps.length).toBeGreaterThan(0);
  });

  it.each(gaps)('$id is genuinely absent today: $source -> $target ($category)', async (g) => {
    const src = parseRef(g.source)!;
    const tgt = parseRef(g.target)!;
    // Guard against a vacuous pass: the source line must really exist, and the same matcher must
    // find a known-present golden entry (so "absent" is a property of the data, not a broken lookup).
    await assertTalmudRefExists(src, `${g.id} source`);
    await assertTalmudRefExists(tgt, `${g.id} target`);
    const control = golden.entries.find((c) => c.status === 'present' && c.category === g.category) ?? golden.entries.find((c) => c.status === 'present')!;
    expect((await findMatches(parseRef(control.source)!, parseRef(control.target)!, control.category)).length, `matcher sanity check via ${control.id}`).toBeGreaterThan(0);

    const matches = await findMatches(src, tgt, g.category);
    expect(
      matches.map((m) => m.id),
      `${g.id} is now PRESENT in the data (${matches.map((m) => m.targetRef.canonicalRef).join(', ')}). ` +
        'Ask the product owner to change its status to "present" in tests/goldenSet.json.',
    ).toEqual([]);
    if (TALMUD_CATEGORIES.includes(g.category)) {
      expect((await findMatches(tgt, src, g.category)).map((m) => m.id), `${g.id} is now present in reverse`).toEqual([]);
    }
  });
});
