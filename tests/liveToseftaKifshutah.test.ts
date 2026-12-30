// Tosefta Kifshutah on Shabbat, read comment by comment (D-091): every comment that names both Talmuds is settled, every
// pair and mark is built on both sides, four off-by-one Sefaria links to the Tosefta name the halakhah that the passage
// quotes, no Tosefta link is added (D-052), and only references are published (D-081).

import { resolve } from 'node:path';

import { beforeAll, describe, expect, it } from 'vitest';

import { buildData } from '../scripts/build-berakhot-data';
import { REVIEWED_TOSEFTA_SNAPS } from '../scripts/lib/catalogRemediation';
import { commentaryCredit } from '../scripts/lib/commentaryPairs';
import { TK_REJECT_CODES, liveTkPairKeys, readLiveTkReviewed } from '../scripts/lib/toseftaKifshutahReviewed';
import type { ParallelEntry } from '../src/core/types';

/** His comments on Shabbat that name both Talmuds. */
const COMMENTS = 530;
/** Links from Shabbat (both Talmuds) to the Tosefta: the same number as before D-091. */
const TOSEFTA_LINKS = 981;
/** Yefeh Einayim on Shabbat (both Talmuds): his own entries, and those with his mark as well. The same as before D-091. */
const YEFEH_EINAYIM = { own: 646, all: 1_270 }; // 1,271 until D-110: his mark on 136b:5 <> Yevamot 8:1:15 had a second, one-way copy on the whole page 137a
const RAW = resolve(__dirname, '..', 'raw');
const JT = 'Jerusalem Talmud Shabbat';
const T = 'Tosefta Shabbat (Lieberman)';
const { source, lists } = readLiveTkReviewed(RAW).find((f) => f.lists.tractate === 'shabbat')!;
let live: ParallelEntry[];
let berakhot: ParallelEntry[];
let all: ParallelEntry[];

beforeAll(() => {
  const result = buildData({ rawDir: RAW });
  live = result.liveEntries;
  berakhot = result.entries;
  all = [...berakhot, ...live];
});

const mark = (e: ParallelEntry) => e.alsoAttestedBy?.find((a) => a.source === 'tosefta-kifshutah');
const onShabbat = (e: ParallelEntry) => e.sourceRef.book === 'Shabbat' || e.sourceRef.book === JT;
const pairOf = (p: { bavli: string; yerushalmi: string }) => [
  all.find((e) => e.sourceRef.canonicalRef === p.yerushalmi && e.targetRef.canonicalRef === p.bavli),
  all.find((e) => e.sourceRef.canonicalRef === p.bavli && e.targetRef.canonicalRef === p.yerushalmi),
];

describe('Tosefta Kifshutah on Shabbat (D-091)', () => {
  it('settles each of his 530 comments that name both Talmuds, with a code and a reason for each one that gives no link', () => {
    expect(source.title).toBe('Tosefta Kifshutah on Shabbat');
    expect({
      pairs: lists.pairs.length,
      reanchored: lists.reanchored.length,
      corroborated: lists.corroborated.length,
      corroboratedTosefta: lists.corroboratedTosefta.length,
      rejected: lists.rejected.length,
      deferred: lists.deferred.length,
    }).toEqual({ pairs: 37, reanchored: 0, corroborated: 192, corroboratedTosefta: 117, rejected: 249, deferred: 0 });
    const accepted = new Set([...lists.pairs, ...lists.corroborated, ...lists.corroboratedTosefta].flatMap((r) => r.comments));
    for (const r of lists.rejected) {
      expect(TK_REJECT_CODES).toContain(r.code);
      expect(r.reason.length, r.comment).toBeGreaterThan(15);
      expect(accepted.has(r.comment), r.comment).toBe(false);
    }
    const settled = new Set([...accepted, ...lists.rejected.map((r) => r.comment), ...lists.deferred.map((d) => d.comment)]);
    expect(settled.size).toBe(COMMENTS);
    for (const c of settled) expect(c).toMatch(/^([1-9]|1[0-7]):\d+:\d+$/);
  });

  it('builds every new pair in both directions, inside Shabbat and to the other live tractates', () => {
    for (const p of lists.pairs) {
      const { ref, url } = commentaryCredit(source, p);
      expect(url).toMatch(/^https:\/\/www\.sefaria\.org\/Tosefta_Kifshutah_on_Shabbat\.\d+\.\d+\.\d+$/);
      const [e, back] = pairOf(p);
      expect([e?.reverseId, back?.reverseId], `${p.yerushalmi} -> ${p.bavli}`).toEqual([back?.id, e?.id]);
      for (const x of [e!, back!]) {
        expect([x.provenance, x.provenanceRef, x.provenanceUrl, x.category]).toEqual(['tosefta-kifshutah', ref, url, 'direct-talmud']);
        expect([x.note, x.sourceAnchor, x.snippetId], x.id).toEqual([null, null, null]);
        // Exact lines on both sides.
        for (const r of [x.sourceRef, x.targetRef]) expect(r.canonicalRef, x.id).toMatch(/ (\d+[ab]|\d+:\d+):\d+(-\d+)?$/);
      }
    }
  });

  it('marks each pair that he confirms on both sides, whoever found it, and each existing Tosefta link', () => {
    const primaries = new Set<string>();
    for (const p of lists.corroborated) {
      const { ref, url } = commentaryCredit(source, p);
      for (const x of pairOf(p)) {
        expect([x && mark(x)?.ref, x && mark(x)?.url], `${p.bavli} <> ${p.yerushalmi}`).toEqual([ref, url]);
        primaries.add(x!.provenance ?? 'sefaria');
      }
    }
    expect([...primaries].sort()).toEqual(['guggenheimer', 'mareh-hapanim', 'sefaria', 'yefeh-einayim']);
    for (const p of lists.corroboratedTosefta) {
      const found = live.filter((e) => e.sourceRef.canonicalRef === p.talmud && e.targetRef.canonicalRef === p.tosefta);
      expect(found.map((e) => mark(e)?.ref), `${p.talmud} -> ${p.tosefta}`).toEqual([commentaryCredit(source, p).ref]);
      // The mark names a comment on the same halakhah.
      for (const c of p.comments) expect(p.tosefta, c).toBe(`${T} ${c.replace(/:\d+$/, '')}`);
    }
  });

  it('marks the one pair with Bavli Berakhot on both sides, and the curated side keeps its static Yerushalmi snippet', () => {
    const here = lists.corroborated.filter((p) => p.bavli.startsWith('Berakhot '));
    expect(here.map((p) => [p.bavli, p.yerushalmi])).toEqual([['Berakhot 31b:15', `${JT} 2:6:12`]]);
    expect(lists.pairs.some((p) => p.bavli.startsWith('Berakhot '))).toBe(false);
    const curated = berakhot.filter((e) => mark(e)?.ref?.startsWith('Tosefta Kifshutah on Shabbat'));
    expect(curated.map((e) => [e.sourceRef.canonicalRef, e.snippetId])).toEqual([['Berakhot 31b:15', `${JT} 2:6:12`]]);
  });

  it('moves four off-by-one Sefaria links to the halakhah that the passage quotes, with their marks', () => {
    const rows = REVIEWED_TOSEFTA_SNAPS.filter((r) => r.talmud.startsWith(JT));
    expect(rows.map((r) => [r.talmud, r.from, r.to].map((x) => x.split(' ').pop()))).toEqual([
      ['1:1:2', '9:11', '9:10'],
      ['1:1:7', '9:11', '9:10'],
      ['1:1:9', '9:11', '9:10'],
      ['7:2:44', '9:18', '9:17'],
    ]);
    const marks: Record<string, string> = { '1:1:2': '9:10:1', '1:1:7': '9:10:1', '1:1:9': '9:10:3', '7:2:44': '9:17:1' };
    for (const { talmud, from, to } of rows) {
      const links = live.filter((e) => e.sourceRef.canonicalRef === talmud && e.category === 'tosefta');
      expect(links.some((e) => e.targetRef.canonicalRef === from), talmud).toBe(false);
      const [link, ...more] = links.filter((e) => e.targetRef.canonicalRef === to);
      expect(more).toEqual([]);
      // Still Sefaria's link.
      expect([link!.provenance ?? 'sefaria', link!.sources, link!.snippetId, link!.reverseId]).toEqual(['sefaria', ['tosefta'], to, null]);
      expect(link!.sefariaUrl).toBe(`https://www.sefaria.org/${to.replace(/ /g, '_').replace(/_(\d+):(\d+)$/, '.$1.$2')}`);
      expect(link!.targetRef.heRef).toBe(to.endsWith('9:10') ? 'תוספתא שבת (ליברמן) ט׳:י׳' : 'תוספתא שבת (ליברמן) ט׳:י״ז');
      expect(mark(link!)?.ref).toBe(`Tosefta Kifshutah on Shabbat ${marks[talmud.split(' ').pop()!]}`);
    }
    // The link from the Bavli to the shears stays.
    expect(live.some((e) => e.sourceRef.canonicalRef === 'Shabbat 94b:9' && e.targetRef.canonicalRef === `${T} 9:11`)).toBe(true);
  });

  it('keeps every mark of the other commentaries', () => {
    const own = live.filter((e) => onShabbat(e) && e.provenance === 'yefeh-einayim');
    const marked = live.filter((e) => onShabbat(e) && e.alsoAttestedBy?.some((a) => a.source === 'yefeh-einayim'));
    expect({ own: own.length, all: own.length + marked.length }).toEqual(YEFEH_EINAYIM);
  });

  it('adds no net-new Tosefta target (D-052), and publishes references only (D-081)', () => {
    expect(live.filter((e) => onShabbat(e) && e.category === 'tosefta')).toHaveLength(TOSEFTA_LINKS);
    for (const e of all) if (mark(e)?.ref?.startsWith('Tosefta Kifshutah on Shabbat')) expect(mark(e)!.note, e.id).toBeUndefined();
  });

  it('gives the audit the links whose lines he fixes', () => {
    expect([...liveTkPairKeys(RAW)].filter((k) => k.includes(`|${JT} `))).toEqual(lists.reanchored.map((r) => `${r.to}|${r.yerushalmi}`));
  });
});
