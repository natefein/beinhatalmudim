// The Mesorat HaShas pilot on Seder Kodashim (D-103): single-line links that pass the word test, and links to a whole page
// whose line was found. Sefaria's links only, with exact lines on both sides, in both directions.

import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

import { TRACTATE_META, type TractateId, tractateIdForBookTitle } from '../src/app/tractates';
import type { ParallelEntry } from '../src/core/types';
import { buildData } from '../scripts/build-berakhot-data';
import type { CompactLink } from '../scripts/fetch-live-tractate-links';
import { WORD_TEST, readMesoratLinePairs } from '../scripts/lib/mesoratLinePairs';
import { clusterBavliLinks, isOption1 } from '../scripts/lib/mesoratClusters';

const RAW = resolve(__dirname, '../raw');
const [{ lists }] = readMesoratLinePairs(RAW) as [ReturnType<typeof readMesoratLinePairs>[number]];
const result = buildData({ rawDir: RAW });
const byPair = new Map<string, ParallelEntry>();
// Sefaria's Bavli-to-Bavli links: credited to Mesorat HaShas, or to the link index where Sefaria gives no such type.
const isBavliLink = (e: ParallelEntry) => e.category === 'direct-talmud' && (e.provenance === 'mesorat-hashas' || (!e.provenance && e.targetRef.corpus === 'bavli' && e.sourceRef.corpus === 'bavli'));
for (const e of result.liveEntries) if (isBavliLink(e)) byPair.set(`${e.sourceRef.canonicalRef}|${e.targetRef.canonicalRef}`, e);

const page = (ref: string) => ref.replace(/:.*$/, '');
const book = (ref: string) => ref.replace(/ \d+[ab](:.*)?$/, '');
const cache = new Map<string, CompactLink[]>();
const linksOf = (ref: string) => {
  const p = page(ref);
  if (!cache.has(p)) {
    const file = join(RAW, 'live-tractates', tractateIdForBookTitle(book(ref)) as TractateId, 'links', 'bavli', `${p.split(' ').at(-1)}.json`);
    cache.set(p, existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as CompactLink[]) : []);
  }
  return cache.get(p)!;
};

describe('Mesorat HaShas on Seder Kodashim, line by line (D-103)', () => {
  it('touches one of the nine tractates in every row, never Bavli Berakhot, and names each link once', () => {
    expect(lists.tractates).toEqual(['Zevachim', 'Menachot', 'Chullin', 'Bekhorot', 'Arakhin', 'Temurah', 'Keritot', 'Meilah', 'Tamid']);
    for (const p of lists.pairs) {
      expect([p.from, p.to].some((r) => lists.tractates.includes(book(r))), p.link).toBe(true);
      expect([p.from, p.to].map(book), p.link).not.toContain('Berakhot');
    }
    const ids = [...lists.pairs, ...lists.leftOut].map((r) => r.link);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('holds references and numbers only', () => {
    for (const p of lists.pairs) expect(Object.keys(p)).toEqual(['link', 'from', 'to', 'by', 'phrase', 'words']);
    for (const l of lists.leftOut) expect(Object.keys(l)).toEqual(['link', 'from', 'to', 'code']);
    expect(readFileSync(join(RAW, 'mesorat-hashas', 'kodashim-pairs.json'), 'utf8')).not.toMatch(/[\u0590-\u05FF]/);
  });

  it('keeps the lines of Sefaria where it gives them, and moves to a line only where it names the page alone', () => {
    for (const p of lists.pairs) {
      const link = linksOf(p.from).find((l) => l._id === p.link) ?? linksOf(p.to).find((l) => l._id === p.link);
      expect(link, p.link).toBeDefined();
      // A link that runs over to the next page is anchored on its lines of the first page, as everywhere (one page per side).
      const sefaria = [link!.anchorRef, link!.ref].map((r) => r.replace(/-\d+[ab]:\d+$/, '')).sort();
      const ours = [p.from, p.to].sort();
      if (p.by === 'line-found') {
        expect(sefaria.map(page).sort(), p.link).toEqual(ours.map(page).sort());
        expect(sefaria.filter((r) => !r.includes(':')), p.link).toHaveLength(1);
        expect(ours, p.link).toContain(sefaria.find((r) => r.includes(':')));
      } else {
        expect(ours, p.link).toEqual(sefaria);
        if (p.by === 'word-match') expect(p.phrase >= WORD_TEST.phrase && p.words >= WORD_TEST.words, p.link).toBe(true);
      }
    }
  });

  it('builds every pair in both directions, as the other Mesorat HaShas links are', () => {
    for (const p of lists.pairs) {
      const [there, back] = [byPair.get(`${p.from}|${p.to}`), byPair.get(`${p.to}|${p.from}`)];
      expect(there, `${p.from} -> ${p.to}`).toBeDefined();
      expect(back, `${p.to} -> ${p.from}`).toBeDefined();
      expect([there!.reverseId, back!.reverseId]).toEqual([back!.id, there!.id]);
      for (const e of [there!, back!]) expect([e.category, e.note, e.snippetId, e.provenanceRef], e.id).toEqual(['direct-talmud', null, null, undefined]);
    }
  });

  it('gives no pair that the clusters of D-026 already give', () => {
    const covered = new Set<string>();
    for (const t of lists.tractates) {
      const id = tractateIdForBookTitle(t) as TractateId;
      const dir = join(RAW, 'live-tractates', id, 'links', 'bavli');
      const amudim = new Set([...lists.pairs].flatMap((p) => [p.from, p.to]).filter((r) => book(r) === t).map((r) => page(r).split(' ').at(-1)!));
      const records = [...amudim].flatMap((a) => (existsSync(join(dir, `${a}.json`)) ? JSON.parse(readFileSync(join(dir, `${a}.json`), 'utf8')) : []));
      for (const c of clusterBavliLinks(records, TRACTATE_META[id].bavliBook).clusters) if (isOption1(c) && c.links.every((l) => l.src.start != null && l.tgt.start != null)) for (const l of c.links) covered.add(l.id);
    }
    expect(lists.pairs.filter((p) => covered.has(p.link))).toEqual([]);
  });

  it('credits a link to Mesorat HaShas only where Sefaria marks it so, and to the link index everywhere else', () => {
    const all = [...result.entries, ...result.liveEntries];
    const byId = new Map(all.map((e) => [e.id, e]));
    const credited = all.filter((e) => e.provenance === 'mesorat-hashas');
    expect(credited.filter((e) => !e.linkTypes.includes('mesorat hashas')).map((e) => e.id)).toEqual([]);
    for (const e of credited) if (e.reverseId) expect(byId.get(e.reverseId)?.provenance, e.id).toBe('mesorat-hashas');
    // 100 older entries and 792 of this pilot, both directions counted.
    expect(result.counts['mesorat.creditedToSefariaLinkIndex']).toBe(100 + 792);
    expect(byPair.get('Temurah 8a:4|Yevamot 99a:13')!.provenance).toBeUndefined();
  });

  it('gives Temurah 8a:14 its five parallels: the same baraita of R. Yose HaGelili', () => {
    for (const to of ['Zevachim 114a:3', 'Bekhorot 53b:7', 'Kiddushin 52b:10', 'Bava Batra 123b:10', 'Bava Kamma 12b:7']) {
      expect(byPair.get(`Temurah 8a:14|${to}`)?.provenance, to).toBe('mesorat-hashas');
      expect(byPair.get(`${to}|Temurah 8a:14`)?.provenance, to).toBe('mesorat-hashas');
    }
  });

  it('leaves out the formulas and the general rules of lines with five tractates or more', () => {
    const stock = lists.leftOut.filter((l) => l.code === 'stock-phrase');
    expect(stock).toHaveLength(459);
    for (const l of stock) expect(byPair.has(`${l.from}|${l.to}`), l.link).toBe(false);
  });
});
