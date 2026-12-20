// D-045: the Home preview's bundled texts, counts and ids must match the built Berakhot 30a data exactly,
// so the card never shows a passage, a count or a deep link the reader cannot back up.

import { describe, expect, it } from 'vitest';

import { HOME_PREVIEW, type PreviewRun } from '../src/app/homePreview';
import type { ParallelEntry } from '../src/core/types';
import { builtFiles } from './helpers/inMemoryData';

const json = (path: string) => {
  const text = builtFiles().get(path);
  if (text === undefined) throw new Error(`missing built file ${path}`);
  return JSON.parse(text);
};
const strip = (html: string) => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().normalize('NFC');
const segmentText = (path: string, indexes: number[]) =>
  strip((json(path).segments as { index: number; he: string }[]).filter((s) => indexes.includes(s.index)).map((s) => s.he).join(' '));
/** Every stretch between "…" ellipses, with outer punctuation trimmed, must occur verbatim in the source
 * (compared in NFC: the cantillation-free points are the same, only their stored order may differ). */
const fragments = (runs: PreviewRun[]) =>
  runs
    .map((r) => r.text)
    .join('')
    .normalize('NFC')
    .split('…')
    .map((f) => f.trim().replace(/^[\s.,:—-]+|[\s.,:—-]+$/g, ''))
    .filter(Boolean);

describe('Home preview data (D-045)', () => {
  const entries = json('parallels/bavli-30a.json') as ParallelEntry[];

  it('uses real Berakhot 30a parallel ids with matching categories, spans and reader paths', () => {
    for (const p of HOME_PREVIEW.parallels) {
      const entry = entries.find((e) => e.id === p.parallelId);
      expect(entry, p.parallelId).toBeTruthy();
      expect(entry!.category).toBe(p.category);
      const span = p.line === 'mishnah' ? 17 : 9;
      expect(entry!.sourceRef.startSegment).toBeLessThanOrEqual(span);
      expect(entry!.sourceRef.endSegment).toBeGreaterThanOrEqual(span);
      expect(p.readerPath).toBe(`/bavli/berakhot/30a?span=${span}&parallel=${p.parallelId}&cat=${p.category}`);
    }
    // Source lines are honest: Yefeh Einayim only where the entry carries that provenance
    const y = entries.find((e) => e.id === 'p-b-30a.9--y-4.5.4_5')!;
    expect(y.provenance).toBe('yefeh-einayim');
    for (const id of ['p-b-30a.8_9--tosefta-berakhot-3.16', 'p-b-30a.9--shir-hashirim-rabbah-4.4.8']) {
      const e = entries.find((x) => x.id === id)!;
      expect(e.provenance ?? 'sefaria').toBe('sefaria');
      expect(e.linkTypes).toContain('mesorat hashas');
    }
    const m = entries.find((e) => e.id === 'p-b-30a.17--y-4.6.1')!;
    expect(m.linkTypes).toContain('mishnah in talmud');
    expect(m.note).toBe('Mishnah Berakhot 4:7');
  });

  it("counts every precomputed parallel on the amud by category", () => {
    const counts: Record<string, number> = {};
    for (const e of entries) counts[e.category] = (counts[e.category] ?? 0) + 1;
    expect(counts).toEqual(HOME_PREVIEW.counts);
  });

  it('quotes every Hebrew excerpt verbatim from the editions the reader shows', () => {
    const sources: Record<string, string> = {
      baraita: segmentText('bavli/30a.json', [9]),
      mishnahLine: segmentText('bavli/30a.json', [17]),
      yerushalmi: segmentText('yerushalmi/4-5.json', [4, 5]),
      tosefta: segmentText('snippets/Tosefta_Berakhot_3.16.json', [16]),
      midrash: segmentText('snippets/Shir_HaShirim_Rabbah_4.4.8.json', [8]),
      mishnah: segmentText('yerushalmi/4-6.json', [1]),
    };
    const check = (runs: PreviewRun[], src: string) => {
      for (const f of fragments(runs)) expect(src, f).toContain(f);
    };
    check(HOME_PREVIEW.lines.baraita.he, sources.baraita!);
    check(HOME_PREVIEW.lines.mishnah.he, sources.mishnahLine!);
    for (const p of HOME_PREVIEW.parallels) check(p.he, sources[p.id]!);
  });

  it('keeps every Hebrew-interface string in the preview Latin-free', () => {
    const he = [
      HOME_PREVIEW.title.he,
      HOME_PREVIEW.sourceLabel.he,
      ...Object.values(HOME_PREVIEW.lines).map((l) => l.lineLabel.he),
      ...HOME_PREVIEW.parallels.flatMap((p) => [p.pill.he, p.heading.he, p.source.he]),
    ];
    for (const s of he) expect(s).not.toMatch(/[A-Za-z]/);
  });
});
