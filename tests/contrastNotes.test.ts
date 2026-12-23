// Contrast notes (D-078): one bilingual, neutral note per pair, the same on both sides, and the audit gate that lets a
// verified counterpart in only by name.

import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

import { runCatalogAudit } from '../scripts/audit-catalog-quality';
import { CONTRAST_KINDS, CONTRAST_MAX_WORDS, contrastNoteProblems, readContrastNotes, wordCount } from '../scripts/lib/contrastNotes';
import { type AuditGate, type FlaggedEntry, auditGateViolations, readAuditGate } from '../scripts/lib/yefehEinayimGate';
import { MESSAGES } from '../src/app/i18n';
import type { ParallelEntry } from '../src/core/types';
import { builtFiles } from './helpers/inMemoryData';

const RAW = resolve(__dirname, '..', 'raw');
const notes = readContrastNotes(RAW);
const LEND = 'p-shabbat-149b.2--jerusalem-talmud-bava-metzia-5.5.8';

const byId = new Map<string, ParallelEntry>();
for (const [path, raw] of builtFiles()) {
  if (!path.startsWith('parallels/')) continue;
  for (const e of JSON.parse(raw) as ParallelEntry[]) byId.set(e.id, e);
}

describe('Contrast notes (D-078, D-079)', () => {
  it('has the 51 notes of D-078 and the 42 of D-079', () => {
    expect(notes).toHaveLength(93);
    const count = (k: string) => notes.filter((n) => n.kind === k).length;
    expect(CONTRAST_KINDS.map((k) => [k, count(k)])).toEqual([['ruling', 10], ['names', 18], ['reason', 9], ['details', 56]]);
  });

  it('has both languages, no Latin letters in Hebrew, and at most 40 words', () => {
    for (const n of notes) {
      expect(contrastNoteProblems(n), n.id).toEqual([]);
      expect(n.en, n.id).toMatch(/[A-Za-z]/);
      expect(n.he, n.id).not.toMatch(/[A-Za-z]/);
      expect(Math.max(wordCount(n.en), wordCount(n.he)), n.id).toBeLessThanOrEqual(CONTRAST_MAX_WORDS);
    }
    const long = Array.from({ length: CONTRAST_MAX_WORDS + 1 }, () => 'word').join(' ');
    expect(contrastNoteProblems({ kind: 'ruling', en: long, he: 'טקסט Latin' })).toHaveLength(2);
    expect(contrastNoteProblems({ kind: 'ruling', en: 'The law differs here.', he: '' }).length).toBeGreaterThanOrEqual(2);
  });

  it('names both sources, so the text reads the same from either side', () => {
    for (const n of notes) {
      const e = byId.get(n.id)!;
      const target = e.targetRef.corpus === 'yerushalmi' ? 'Yerushalmi' : e.targetRef.book.replace('Midrash Tanchuma', 'Tanchuma').replace('Mekhilta DeRabbi Yishmael', 'Mekhilta').split(',')[0]!;
      expect(n.en, n.id).toContain(target);
      expect(n.en, n.id).toMatch(/Bavli|Shabbat/);
    }
  });

  it('is identical on both directions of every Talmud pair, and only on approved pairs', () => {
    const approved = new Map(notes.map((n) => [n.id, n]));
    let pairs = 0;
    for (const n of notes) {
      const e = byId.get(n.id)!;
      expect(e, n.id).toBeDefined();
      expect(e.contrast).toEqual({ kind: n.kind, en: n.en, he: n.he });
      if (!e.reverseId) continue;
      pairs++;
      expect(byId.get(e.reverseId)!.contrast, e.reverseId).toEqual(e.contrast);
    }
    expect(pairs).toBeGreaterThan(20);
    // A pair that crosses an amud has a second piece (65b:10 runs on to 66a); it carries the note of its pair.
    for (const e of byId.values()) {
      if (!e.contrast) continue;
      const pair = [e.id, e.reverseId, e.reverseId && byId.get(e.reverseId)?.reverseId];
      expect(pair.some((id) => id && approved.has(id)), e.id).toBe(true);
    }
  });

  it('labels the four kinds in English and in Hebrew', () => {
    expect(MESSAGES.en.contrastLabel).toEqual({ ruling: 'Different ruling', names: 'Different names', reason: 'Different reason', details: 'Different details' });
    expect(MESSAGES.he.contrastLabel).toEqual({ ruling: 'דין שונה', names: 'שמות שונים', reason: 'טעם שונה', details: 'פרטים שונים' });
  });
});

describe('Berakhot Yefeh Einayim notes (D-078)', () => {
  it('has a Hebrew text without Latin letters for every note, and no working notes', () => {
    const withNote = [...byId.values()].filter((e) => e.provenance === 'yefeh-einayim' && e.note);
    expect(withNote).toHaveLength(13);
    for (const e of withNote) {
      expect(e.noteHe, e.id).toMatch(/[\u05D0-\u05EA]/);
      expect(e.noteHe, e.id).not.toMatch(/[A-Za-z]/);
      expect(e.note, e.id).not.toMatch(/candidate|Guggenheimer/);
    }
    expect(byId.get('p-b-5a.2--midrash-tehillim-4.11')!.note).toBeNull();
  });
});

describe('Yefeh Einayim audit gate (D-061, D-078)', () => {
  const gate = readAuditGate(RAW);

  it('passes on the published catalog with 10 low / 4 misaligned pinned and one verified counterpart', () => {
    const audit = runCatalogAudit({ report: false });
    expect(audit.violations).toEqual([]);
    expect(gate.pinned.lowOverlap).toHaveLength(10);
    expect(gate.pinned.misaligned).toHaveLength(4);
    expect(gate.verifiedCounterparts.map((v) => v.id)).toEqual([LEND]);
    // Everything flagged is pinned, except the two directions of the one verified counterpart.
    expect(audit.misaligned.sort()).toEqual([...gate.pinned.misaligned].sort());
    expect(audit.lowOverlap.filter((id) => !gate.pinned.lowOverlap.includes(id)).sort()).toEqual([byId.get(LEND)!.reverseId!, LEND].sort());
  }, 60_000);

  const entry = byId.get(LEND)!;
  const exception = gate.verifiedCounterparts[0]!;
  const only = (over: Partial<AuditGate>): AuditGate => ({ pinned: { lowOverlap: [], misaligned: [] }, verifiedCounterparts: [exception], ...over });
  const flagged: FlaggedEntry = { entry, sourceText: exception.sourceQuote, targetText: exception.targetQuote };

  it('rejects any other flagged pair, and any pin or exception that is no longer needed', () => {
    expect(auditGateViolations(only({}), [flagged], [])).toEqual([]);
    expect(auditGateViolations(only({ verifiedCounterparts: [] }), [flagged], [])).toHaveLength(1);
    expect(auditGateViolations(only({}), [], [])).toHaveLength(1);
    expect(auditGateViolations(only({ pinned: { lowOverlap: ['gone'], misaligned: [] } }), [flagged], [])).toHaveLength(1);
  });

  it('holds a verified counterpart to all of its conditions', () => {
    // Misalignment is never excused.
    expect(auditGateViolations(only({}), [flagged], [flagged])).toHaveLength(1);
    // It needs its contrast note, its decision and question, and quotes that are in the two texts.
    const { contrast: _contrast, ...plain } = entry;
    expect(auditGateViolations(only({}), [{ ...flagged, entry: plain }], [])).toHaveLength(1);
    expect(auditGateViolations(only({ verifiedCounterparts: [{ ...exception, decision: '' }] }), [flagged], [])).toHaveLength(1);
    expect(auditGateViolations(only({}), [{ ...flagged, targetText: 'טקסט אחר' }], [])).toHaveLength(1);
  });
});
