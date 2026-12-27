// Mareh HaPanim and Tosefta Kifshutah on Pesachim, read comment by comment (D-092): every comment is settled, every pair
// and mark is built on both sides, the whole-page links that they settle name exact lines, the pairs with Bavli Berakhot
// have a static Yerushalmi snippet on the way back, no Tosefta link is added (D-052), and only references are published (D-081).

import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

import { beforeAll, describe, expect, it } from 'vitest';

import { type BuildResult, PINNED_EDITIONS, buildData } from '../scripts/build-berakhot-data';
import { commentaryCredit } from '../scripts/lib/commentaryPairs';
import { MHP_PLAIN_CODES, MHP_REJECT_CODES, liveMhpPairKeys, readLiveMhpReviewed } from '../scripts/lib/marehHapanimReviewed';
import { TK_REJECT_CODES, liveTkPairKeys, readLiveTkReviewed } from '../scripts/lib/toseftaKifshutahReviewed';
import { citationLabel } from '../src/app/i18n';
import type { ParallelEntry } from '../src/core/types';

const RAW = resolve(__dirname, '..', 'raw');
const JT = 'Jerusalem Talmud Pesachim';
const EXACT = / (\d+[ab]|\d+:\d+):\d+(-\d+)?$/;
/** Links from Pesachim (both Talmuds) to the Tosefta: the same number as before D-092. */
const TOSEFTA_LINKS = 591;
/** Yefeh Einayim on Pesachim (both Talmuds): his own entries, and those with his mark as well. The same as before D-092. */
const YEFEH_EINAYIM = { own: 4, all: 19 };

const mhp = readLiveMhpReviewed(RAW).find((f) => f.lists.tractate === 'pesachim')!;
const tk = readLiveTkReviewed(RAW).find((f) => f.lists.tractate === 'pesachim')!;
const LISTS = [
  {
    ...mhp,
    name: 'mareh-hapanim',
    title: `Mareh HaPanim on ${JT}`,
    comments: 145,
    comment: /^[1-7]:\d+:\d+:\d+$/,
    codes: MHP_REJECT_CODES as readonly string[],
    plain: MHP_PLAIN_CODES,
    keys: liveMhpPairKeys(RAW),
    counts: { pairs: 31, reanchored: 31, corroborated: 57, corroboratedTosefta: 0, rejected: 63, deferred: 0 },
  },
  {
    ...tk,
    name: 'tosefta-kifshutah',
    title: 'Tosefta Kifshutah on Pesachim',
    comments: 296,
    comment: /^([1-9]|10):\d+:\d+$/,
    codes: TK_REJECT_CODES as readonly string[],
    plain: new Set<string>(),
    keys: liveTkPairKeys(RAW),
    counts: { pairs: 48, reanchored: 48, corroborated: 91, corroboratedTosefta: 31, rejected: 127, deferred: 0 },
  },
] as const;

let result: BuildResult;
let all: ParallelEntry[];

beforeAll(() => {
  result = buildData({ rawDir: RAW });
  all = [...result.entries, ...result.liveEntries];
});

const mark = (e: ParallelEntry, name: string) => e.alsoAttestedBy?.find((a) => a.source === name);
const onPesachim = (e: ParallelEntry) => e.sourceRef.book === 'Pesachim' || e.sourceRef.book === JT;
const pairOf = (p: { bavli: string; yerushalmi: string }) => [
  all.find((e) => e.sourceRef.canonicalRef === p.yerushalmi && e.targetRef.canonicalRef === p.bavli),
  all.find((e) => e.sourceRef.canonicalRef === p.bavli && e.targetRef.canonicalRef === p.yerushalmi),
];

describe.each(LISTS)('$title (D-092)', ({ source, lists, name, title, comments, comment, codes, plain, keys, counts }) => {
  it('settles each comment, with a code for each one that gives no link', () => {
    expect(source.title).toBe(title);
    expect(Object.fromEntries(Object.keys(counts).map((k) => [k, (lists[k as keyof typeof lists] as unknown[]).length]))).toEqual(counts);
    const accepted = new Set([...lists.pairs, ...lists.reanchored, ...lists.corroborated, ...lists.corroboratedTosefta].flatMap((r) => r.comments));
    for (const r of lists.rejected) {
      expect(codes).toContain(r.code);
      if (!plain.has(r.code)) expect(r.reason!.length, r.comment).toBeGreaterThan(15);
      expect(accepted.has(r.comment), r.comment).toBe(false);
    }
    const settled = new Set([...accepted, ...lists.rejected.map((r) => r.comment), ...lists.deferred.map((d) => d.comment)]);
    expect(settled.size).toBe(comments);
    for (const c of settled) expect(c).toMatch(comment);
  });

  it('builds every new pair in both directions, with exact lines on both sides', () => {
    for (const p of lists.pairs) {
      const { ref, url } = commentaryCredit(source, p);
      const [e, back] = pairOf(p);
      expect([e?.reverseId, back?.reverseId], `${p.yerushalmi} -> ${p.bavli}`).toEqual([back?.id, e?.id]);
      for (const x of [e!, back!]) {
        expect([x.provenance, x.provenanceRef, x.provenanceUrl, x.category, x.note, x.sourceAnchor]).toEqual([name, ref, url, 'direct-talmud', null, null]);
        for (const r of [x.sourceRef, x.targetRef]) expect(r.canonicalRef, x.id).toMatch(EXACT);
      }
    }
  });

  it('moves each whole-page link that he settles to its lines, still as a Sefaria link', () => {
    for (const r of lists.reanchored) {
      expect(pairOf({ bavli: r.from, yerushalmi: r.yerushalmi }), `${r.from} <> ${r.yerushalmi}`).toEqual([undefined, undefined]);
      const [e, back] = pairOf({ bavli: r.to, yerushalmi: r.yerushalmi });
      expect([e?.reverseId, back?.reverseId], `${r.to} <> ${r.yerushalmi}`).toEqual([back?.id, e?.id]);
      for (const x of [e!, back!]) expect(x.provenance ?? 'sefaria', x.id).toBe('sefaria');
      expect(r.to).toMatch(EXACT);
    }
    expect([...keys].filter((k) => k.includes(`|${JT} `))).toEqual(lists.reanchored.map((r) => `${r.to}|${r.yerushalmi}`));
  });

  it('marks each pair that he confirms on both sides, and each existing Tosefta link', () => {
    for (const p of lists.corroborated) {
      const { ref, url } = commentaryCredit(source, p);
      for (const x of pairOf(p)) expect([x && mark(x, name)?.ref, x && mark(x, name)?.url, x && mark(x, name)?.note], `${p.bavli} <> ${p.yerushalmi}`).toEqual([ref, url, undefined]);
    }
    for (const p of lists.corroboratedTosefta) {
      const found = all.filter((e) => e.sourceRef.canonicalRef === p.talmud && e.targetRef.canonicalRef === p.tosefta);
      expect(found.map((e) => mark(e, name)?.ref), `${p.talmud} -> ${p.tosefta}`).toEqual([commentaryCredit(source, p).ref]);
    }
  });
});

describe('Pesachim after both commentaries (D-092)', () => {
  it('links halakhot of Yerushalmi Pesachim to Bavli Berakhot (with those of D-094), with a static snippet of the exact line on the way back', () => {
    const curated = result.entries.filter((e) => e.targetRef.corpus === 'yerushalmi-other' && e.targetRef.book === JT);
    expect(curated.map((e) => [e.sourceRef.canonicalRef, e.targetRef.canonicalRef, e.provenance, (e.alsoAttestedBy ?? []).map((a) => a.source)]).sort((a, b) => (a[0]! < b[0]! ? -1 : 1))).toEqual([
      ['Berakhot 10b:6-8', `${JT} 9:1:6`, 'guggenheimer', []],
      ['Berakhot 19a:12', `${JT} 7:1:8`, undefined, []],
      ['Berakhot 38b:7', `${JT} 3:1:11`, undefined, []],
      ['Berakhot 38b:9-13', `${JT} 2:5:4`, undefined, []],
      ['Berakhot 45a:5', `${JT} 3:8:4`, undefined, []],
      ['Berakhot 47b:5', `${JT} 1:1:15`, 'tosefta-kifshutah', []],
      ['Berakhot 9a:23-24', `${JT} 5:1:7`, undefined, ['tosefta-kifshutah', 'mareh-hapanim']],
    ]);
    const snippets = new Map(result.snippets.map((s) => [s.snippetId, s]));
    for (const e of curated) {
      const s = snippets.get(e.snippetId!)!;
      expect([s.snippetId, s.corpus, s.collection, s.truncated]).toEqual([e.targetRef.canonicalRef, 'yerushalmi-other', JT, false]);
      expect(s.editions).toEqual(PINNED_EDITIONS.yerushalmi);
      expect(s.segments.map((g) => g.ref)).toEqual([e.targetRef.canonicalRef]);
      for (const seg of [s.prevContext, ...s.segments, s.nextContext]) {
        if (!seg) continue;
        expect(seg.he, seg.ref).toMatch(/[א-ת]/);
        expect(seg.en, seg.ref).toMatch(/[A-Za-z]/);
        expect(`${seg.he}${seg.en}`, seg.ref).not.toMatch(/footnote/);
      }
      expect(citationLabel(e, 'he')).toMatch(/^ירושלמי פסחים [א-ת׳״:]+$/);
    }
  });

  it('keeps every Yefeh Einayim entry and mark, and adds no Tosefta link', () => {
    const own = result.liveEntries.filter((e) => onPesachim(e) && e.provenance === 'yefeh-einayim').length;
    const marked = result.liveEntries.filter((e) => onPesachim(e) && mark(e, 'yefeh-einayim')).length;
    expect({ own, all: own + marked }).toEqual(YEFEH_EINAYIM);
    expect(result.liveEntries.filter((e) => onPesachim(e) && e.category === 'tosefta')).toHaveLength(TOSEFTA_LINKS);
  });

  it('leaves out the spoiled leaven of 45b:17 and the poultice of 2:6:3, and leaves no comment waiting', () => {
    expect(pairOf({ bavli: 'Pesachim 45b:17', yerushalmi: `${JT} 2:6:3` })).toEqual([undefined, undefined]);
    expect(mhp.lists.rejected.find((r) => r.comment === '2:6:3:1')?.code).toBe('not-a-parallel');
    // The two that waited are settled in D-093.
    expect([...mhp.lists.deferred, ...tk.lists.deferred]).toEqual([]);
    for (const x of pairOf({ bavli: 'Avodah Zarah 14b:11', yerushalmi: `${JT} 4:3:2-4` })) expect([x?.provenance ?? 'sefaria', mark(x!, 'mareh-hapanim')?.ref]).toEqual(['sefaria', `Mareh HaPanim on ${JT} 4:3:2:1`]);
    for (const x of pairOf({ bavli: 'Menachot 23b:20-22', yerushalmi: `${JT} 2:4:10` })) expect(x?.provenanceRef).toBe('Tosefta Kifshutah on Pesachim 2:21:1');
  });

  it('gives the audit the local text of every Pesachim page and halakha that it needs', () => {
    for (const f of ['bavli-pesachim-amudim.json', 'yerushalmi-pesachim-halakhot.json']) expect(existsSync(resolve(RAW, 'jt-cache', f)), f).toBe(true);
  });
});
