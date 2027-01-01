// The commentary audit gate (D-061, D-081), the reviewed Berakhot pairs (D-081), and the rule behind both: the catalog holds
// references, exact lines and sources, and no prose about what a parallel or a difference means.

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

import { AUDIT_ONLY_MIDRASH, AUDIT_ONLY_TEXTS, runCatalogAudit } from '../scripts/audit-catalog-quality';
import { DROP_CODES, readReviewedPairs, reviewedPairKeys } from '../scripts/lib/reviewedPairs';
import { type AuditGate, type FlaggedEntry, auditGateViolations, isGated, readAuditGate } from '../scripts/lib/yefehEinayimGate';
import type { ParallelEntry } from '../src/core/types';
import { builtFiles } from './helpers/inMemoryData';

const ROOT = resolve(__dirname, '..');
const RAW = join(ROOT, 'raw');
const LEND = 'p-shabbat-149b.2--jerusalem-talmud-bava-metzia-5.5.8';
const ALIGNED = 'p-b-52b.18_19--y-8.4.2';
/** D-087: 19a:8, the baraita on setting out by boat; the next segment, 1:8:6, opens with the same words. */
const ALIGNED_SHABBAT = 'p-jerusalem-talmud-shabbat-1.8.5--shabbat-19a.8';
/** D-091: 17:1:4 lists the three vessels that were first permitted; 17:1:3 tells how the rest were, and is linked to the same line. */
const ALIGNED_D091 = ['p-shabbat-123b.8--jerusalem-talmud-shabbat-17.1.4', 'p-jerusalem-talmud-shabbat-17.1.4--shabbat-123b.8'];
/** D-092: the better neighbour is the mishnah that both passages discuss, or (1:1:4) is linked to the same line. */
const ALIGNED_D092 = [
  ['p-pesachim-8a.1--jerusalem-talmud-pesachim-1.1.3', 'p-jerusalem-talmud-pesachim-1.1.3--pesachim-8a.1'],
  ['p-pesachim-73b.2_3--jerusalem-talmud-pesachim-7.9.2', 'p-jerusalem-talmud-pesachim-7.9.2--pesachim-73b.2_3'],
  ['p-pesachim-82b.12_13--jerusalem-talmud-pesachim-7.9.2'], // the other direction stays below the limit
  ['p-pesachim-96a.4_5--jerusalem-talmud-pesachim-9.5.2', 'p-jerusalem-talmud-pesachim-9.5.2--pesachim-96a.4_5'],
  ['p-pesachim-98a.4_6--jerusalem-talmud-pesachim-9.7.2', 'p-jerusalem-talmud-pesachim-9.7.2--pesachim-98a.4_6'],
];
/** D-093: work on the eve of Passover, law or custom; the better neighbour, 4:6:1, is the mishnah that both passages discuss. */
const ALIGNED_D093 = ['p-pesachim-55a.6_7--jerusalem-talmud-pesachim-4.6.2', 'p-jerusalem-talmud-pesachim-4.6.2--pesachim-55a.6_7'];
/** D-095: five pairs inside Eruvin, each flagged from both sides. */
const ALIGNED_D095 = [
  ['p-eruvin-3a.4--jerusalem-talmud-eruvin-1.1.2', 'p-jerusalem-talmud-eruvin-1.1.2--eruvin-3a.4'],
  ['p-eruvin-16b.27--jerusalem-talmud-eruvin-1.10.3', 'p-jerusalem-talmud-eruvin-1.10.3--eruvin-16b.27'],
  ['p-eruvin-71b.11--jerusalem-talmud-eruvin-6.8.3', 'p-jerusalem-talmud-eruvin-6.8.3--eruvin-71b.11'],
  ['p-eruvin-89a.14_16--jerusalem-talmud-eruvin-9.1.2', 'p-jerusalem-talmud-eruvin-9.1.2--eruvin-89a.14_16'],
  ['p-eruvin-102b.15--jerusalem-talmud-eruvin-10.12.2', 'p-jerusalem-talmud-eruvin-10.12.2--eruvin-102b.15'],
];
/** D-097: two commentaries on Eruvin; the better neighbour is the mishnah or baraita beside it, or is linked to the same line. */
const ALIGNED_D097 = [
  ['p-eruvin-38b.3--jerusalem-talmud-eruvin-3.8.3', 'p-jerusalem-talmud-eruvin-3.8.3--eruvin-38b.3'],
  ['p-eruvin-77b.6_7--jerusalem-talmud-eruvin-7.2.3', 'p-jerusalem-talmud-eruvin-7.2.3--eruvin-77b.6_7'],
  ['p-eruvin-85b.11--jerusalem-talmud-eruvin-8.4.2', 'p-jerusalem-talmud-eruvin-8.4.2--eruvin-85b.11'],
  ['p-eruvin-87a.13--jerusalem-talmud-eruvin-8.7.2', 'p-jerusalem-talmud-eruvin-8.7.2--eruvin-87a.13'],
];
/** D-098: Yoma; the better neighbour is the mishnah or the reason beside it, and is linked to the same line. */
const ALIGNED_D098 = [
  ['p-yoma-28b.1--jerusalem-talmud-yoma-3.1.2', 'p-jerusalem-talmud-yoma-3.1.2--yoma-28b.1'],
  ['p-yoma-54b.7--jerusalem-talmud-yoma-5.4.2', 'p-jerusalem-talmud-yoma-5.4.2--yoma-54b.7'],
  ['p-yoma-78b.9--jerusalem-talmud-yoma-8.1.12', 'p-jerusalem-talmud-yoma-8.1.12--yoma-78b.9'],
];
/** D-099: Sukkah; the better neighbour is the mishnah or the line beside it. */
const ALIGNED_D099 = [
  ['p-sukkah-48a.6--jerusalem-talmud-sukkah-4.5.4', 'p-jerusalem-talmud-sukkah-4.5.4--sukkah-48a.6'],
  ['p-sukkah-51b.8--jerusalem-talmud-sukkah-5.1.4', 'p-jerusalem-talmud-sukkah-5.1.4--sukkah-51b.8'],
  ['p-sanhedrin-4a.11_13--jerusalem-talmud-sukkah-1.1.9', 'p-jerusalem-talmud-sukkah-1.1.9--sanhedrin-4a.11_13'],
  ['p-sukkah-12a.11--jerusalem-talmud-sukkah-1.6.2', 'p-jerusalem-talmud-sukkah-1.6.2--sukkah-12a.11'],
  ['p-sukkah-18b.3--jerusalem-talmud-sukkah-1.1.3', 'p-jerusalem-talmud-sukkah-1.1.3--sukkah-18b.3'],
  ['p-sukkah-32a.7--jerusalem-talmud-sukkah-3.1.6', 'p-jerusalem-talmud-sukkah-3.1.6--sukkah-32a.7'],
  ['p-sukkah-52b.14--jerusalem-talmud-sukkah-5.2.4', 'p-jerusalem-talmud-sukkah-5.2.4--sukkah-52b.14'],
  ['p-sukkah-51b.7--jerusalem-talmud-sukkah-5.1.4'],
  ['p-zevachim-110b.4--jerusalem-talmud-sukkah-4.6.2', 'p-jerusalem-talmud-sukkah-4.6.2--zevachim-110b.4'],
];
/** D-100: Beitzah; the better neighbour is the mishnah or the line beside it. */
const ALIGNED_D100 = [
  ['p-beitzah-12b.18--jerusalem-talmud-beitzah-1.8.3', 'p-jerusalem-talmud-beitzah-1.8.3--beitzah-12b.18'],
  ['p-beitzah-33b.10--jerusalem-talmud-beitzah-4.6.2', 'p-jerusalem-talmud-beitzah-4.6.2--beitzah-33b.10'],
];
/** D-101: Rosh Hashanah; the better neighbour is the mishnah that both explain. */
const ALIGNED_D101 = [
  ['p-rosh-hashanah-29a.2--jerusalem-talmud-rosh-hashanah-3.7.2', 'p-jerusalem-talmud-rosh-hashanah-3.7.2--rosh-hashanah-29a.2'],
  ['p-rosh-hashanah-30b.9_10--jerusalem-talmud-rosh-hashanah-4.4.2', 'p-jerusalem-talmud-rosh-hashanah-4.4.2--rosh-hashanah-30b.9_10'],
];
/** D-105: Megillah; the better neighbour is a mishnah that both explain. */
const ALIGNED_D105 = ['p-b-15a.25--jerusalem-talmud-megillah-2.5.2', 'p-beitzah-28b.5--jerusalem-talmud-megillah-1.6.2'];
/** D-110: a pair of Yefeh Einayim that the audit measures for the first time, and Yevamot, where the better neighbour is a mishnah, a baraita beside the line, or a line that has its own link. */
const ALIGNED_D110 = [
  'p-shabbat-87b.1--seder-olam-rabbah-5.1',
  'p-yevamot-101a.1--jerusalem-talmud-yevamot-11.7.7',
  'p-jerusalem-talmud-yevamot-11.7.7--yevamot-101a.1',
  'p-yevamot-104b.6_8--jerusalem-talmud-yevamot-12.4.2',
  'p-jerusalem-talmud-yevamot-12.4.2--yevamot-104b.6_8',
  'p-yevamot-20a.6--jerusalem-talmud-yevamot-2.3.3',
  'p-jerusalem-talmud-yevamot-2.3.3--yevamot-20a.6',
  'p-yevamot-31b.13--jerusalem-talmud-yevamot-3.10.2',
  'p-jerusalem-talmud-yevamot-3.10.2--yevamot-31b.13',
  'p-yevamot-38b.22--jerusalem-talmud-yevamot-4.3.2',
  'p-jerusalem-talmud-yevamot-4.3.2--yevamot-38b.22',
  'p-yevamot-61a.13--jerusalem-talmud-yevamot-6.5.2',
  'p-jerusalem-talmud-yevamot-6.5.2--yevamot-61a.13',
  'p-yevamot-67a.13--jerusalem-talmud-yevamot-7.3.2',
  'p-jerusalem-talmud-yevamot-7.3.2--yevamot-67a.13',
  'p-jerusalem-talmud-yevamot-16.4.3--yevamot-121a.10',
  'p-jerusalem-talmud-yevamot-3.1.3--yevamot-27b.6',
];
/** D-111: Ketubot; the better neighbour is a mishnah, a line that has its own link, or the baraita after the line. */
const ALIGNED_D111 = [
  'p-ketubot-3b.1--jerusalem-talmud-ketubot-1.1.5',
  'p-jerusalem-talmud-ketubot-1.1.5--ketubot-3b.1',
  'p-ketubot-86b.10_11--jerusalem-talmud-ketubot-9.4.2',
  'p-jerusalem-talmud-ketubot-9.4.2--ketubot-86b.10_11',
  'p-ketubot-90a.1--jerusalem-talmud-ketubot-9.10.2',
  'p-jerusalem-talmud-ketubot-9.10.2--ketubot-90a.1',
  'p-jerusalem-talmud-ketubot-2.2.3--bava-batra-31b.5',
];
/** D-112: Nedarim; the better neighbour is the mishnah that both explain, or a short adjacent formula line. */
const ALIGNED_D112 = [
  'p-nedarim-43a.7--jerusalem-talmud-nedarim-4.10.2',
  'p-jerusalem-talmud-nedarim-4.10.2--nedarim-43a.7',
  'p-nedarim-66b.1--jerusalem-talmud-nedarim-9.8.2',
  'p-jerusalem-talmud-nedarim-9.8.2--nedarim-66b.1',
  'p-jerusalem-talmud-nedarim-1.4.2--nedarim-13a.15',
  'p-jerusalem-talmud-nedarim-8.5.2--nedarim-62b.8',
];
/** D-113: Nazir; the better neighbour is a mishnah or an adjacent baraita already linked. */
const ALIGNED_D113 = [
  'p-nazir-15a.3_5--jerusalem-talmud-nazir-2.10.2',
  'p-jerusalem-talmud-nazir-2.10.2--nazir-15a.3_5',
  'p-nazir-20a.2_3--jerusalem-talmud-nazir-3.6.2',
  'p-jerusalem-talmud-nazir-3.6.2--nazir-20a.2_3',
  'p-nazir-22b.8_9--jerusalem-talmud-nazir-4.2.2',
  'p-jerusalem-talmud-nazir-4.2.2--nazir-22b.8_9',
  'p-nazir-45b.5_6--jerusalem-talmud-nazir-6.8.3',
  'p-jerusalem-talmud-nazir-6.8.3--nazir-45b.5_6',
  'p-nazir-46b.12--jerusalem-talmud-nazir-6.10.2',
  'p-nazir-57b.2_4--jerusalem-talmud-nazir-8.2.13',
  'p-jerusalem-talmud-nazir-8.2.13--nazir-57b.2_4',
];
/** D-114: Sotah; the better neighbour is the mishnah that both passages discuss. */
const ALIGNED_D114 = [
  'p-sotah-28a.1--jerusalem-talmud-sotah-5.1.1',
  'p-jerusalem-talmud-sotah-5.1.1--sotah-28a.1',
  'p-sotah-45b.5_6--jerusalem-talmud-sotah-9.2.2',
  'p-jerusalem-talmud-sotah-9.2.2--sotah-45b.5_6',
  'p-sotah-45b.13_14--jerusalem-talmud-sotah-9.4.2',
  'p-jerusalem-talmud-sotah-1.3.4--sotah-7a.4',
];
/** D-115: Gittin; the better neighbour is the mishnah or an adjacent lemma line. */
const ALIGNED_D115 = [
  'p-gittin-46b.15--jerusalem-talmud-gittin-4.9.2',
  'p-jerusalem-talmud-gittin-4.9.2--gittin-46b.15',
  'p-gittin-65b.11--jerusalem-talmud-gittin-6.5.2',
  'p-jerusalem-talmud-gittin-6.5.2--gittin-65b.11',
  'p-gittin-78b.10--jerusalem-talmud-gittin-8.3.6',
  'p-jerusalem-talmud-gittin-8.3.6--gittin-78b.10',
  'p-jerusalem-talmud-gittin-5.1.5--bava-kamma-7a.10_11',
];
/** D-116: Kiddushin; the better neighbour is an opening question or shared baraita clause. */
const ALIGNED_D116 = [
  'p-bava-metzia-94a.5--jerusalem-talmud-kiddushin-1.2.25',
  'p-kiddushin-72b.15--jerusalem-talmud-kiddushin-3.12.2',
  'p-jerusalem-talmud-kiddushin-3.12.2--kiddushin-72b.15',
];
const ALIGNED_D117 = [
  'p-bava-kamma-30b.16_17--jerusalem-talmud-bava-kamma-3.4.2',
  'p-jerusalem-talmud-bava-kamma-3.4.2--bava-kamma-30b.16_17',
];
const ALIGNED_D118 = [
  'p-bava-metzia-25a.9--jerusalem-talmud-bava-metzia-2.3.2',
  'p-jerusalem-talmud-bava-metzia-2.3.2--bava-metzia-25a.9',
  'p-bava-metzia-105b.14_15--jerusalem-talmud-bava-metzia-9.5.2',
  'p-jerusalem-talmud-bava-metzia-9.5.2--bava-metzia-105b.14_15',
  'p-arakhin-31a.12--jerusalem-talmud-bava-metzia-5.2.1',
  'p-jerusalem-talmud-bava-metzia-5.2.1--arakhin-31a.12',
];
/** D-108: Shekalim. */
const ALIGNED_D108 = ['p-chullin-95a.6--jerusalem-talmud-shekalim-7.2.7', 'p-jerusalem-talmud-shekalim-7.2.7--chullin-95a.6'];
/** D-107: Chagigah; the better neighbour is the mishnah that both sides explain. */
const ALIGNED_D107 = [
  'p-beitzah-11b.12_13--jerusalem-talmud-chagigah-3.7.2',
  'p-jerusalem-talmud-chagigah-3.7.2--beitzah-11b.12_13',
  'p-chagigah-19a.10_11--jerusalem-talmud-chagigah-2.6.2',
  'p-jerusalem-talmud-chagigah-2.6.2--chagigah-19a.10_11',
];
/** D-106: Moed Katan, and the pairs of D-105 that the audit had skipped; the better neighbour is a mishnah, or the line that the other side discusses. */
const ALIGNED_D106 = [
  'p-megillah-18a.30--jerusalem-talmud-megillah-2.2.2',
  'p-jerusalem-talmud-megillah-2.2.2--megillah-18a.30',
  'p-megillah-20a.8--jerusalem-talmud-megillah-2.5.4',
  'p-jerusalem-talmud-megillah-2.5.4--megillah-20a.8',
  'p-megillah-7a.21--jerusalem-talmud-megillah-1.4.14',
  'p-jerusalem-talmud-megillah-1.4.14--megillah-7a.21',
  'p-jerusalem-talmud-megillah-2.5.2--b-15a.25',
  'p-moed-katan-16a.17_19--jerusalem-talmud-moed-katan-3.1.12',
  'p-moed-katan-17a.1_2--jerusalem-talmud-moed-katan-3.1.12',
  'p-jerusalem-talmud-moed-katan-3.1.12--moed-katan-17a.1_2',
  'p-jerusalem-talmud-moed-katan-1.8.2--moed-katan-10a.1_2',
];
/** D-102: Taanit; the better neighbour is a mishnah that both explain, or the next line of the same discussion. */
const ALIGNED_D102 = [
  ['p-shabbat-24a.5--jerusalem-talmud-taanit-4.1.10', 'p-jerusalem-talmud-taanit-4.1.10--shabbat-24a.5'],
  ['p-yoma-87b.9--jerusalem-talmud-taanit-4.1.7', 'p-jerusalem-talmud-taanit-4.1.7--yoma-87b.9'],
  ['p-taanit-18b.11--jerusalem-talmud-taanit-2.14.2'],
  ['p-jerusalem-talmud-taanit-2.2.2--taanit-16a.16_17'],
  ['p-jerusalem-talmud-taanit-2.9.2--taanit-17a.4'],
];
/** D-089: the pairs whose neighbouring line repeats the mishnah or has its own link. Each is flagged in both directions. */
const ALIGNED_D089 = [
  ['p-shabbat-17a.6--jerusalem-talmud-shabbat-1.4.3', 'p-jerusalem-talmud-shabbat-1.4.3--shabbat-17a.6'],
  ['p-shabbat-124b.11--jerusalem-talmud-shabbat-17.5.2', 'p-jerusalem-talmud-shabbat-17.5.2--shabbat-124b.11'],
  ['p-shabbat-47b.4--jerusalem-talmud-shabbat-3.8.2', 'p-jerusalem-talmud-shabbat-3.8.2--shabbat-47b.4'],
  ['p-shabbat-99a.7--jerusalem-talmud-shabbat-11.2.3', 'p-jerusalem-talmud-shabbat-11.2.3--shabbat-99a.7'],
  ['p-shabbat-100b.2--jerusalem-talmud-shabbat-11.4.2', 'p-jerusalem-talmud-shabbat-11.4.2--shabbat-100b.2'],
  ['p-shabbat-31b.10--jerusalem-talmud-shabbat-2.6.10', 'p-jerusalem-talmud-shabbat-2.6.10--shabbat-31b.10'],
  ['p-shabbat-38b.6--jerusalem-talmud-shabbat-3.2.2', 'p-jerusalem-talmud-shabbat-3.2.2--shabbat-38b.6'],
  ['p-shabbat-156b.8_10--jerusalem-talmud-beitzah-3.5.2'], // the other direction stays below the limit
];

const byId = new Map<string, ParallelEntry>();
for (const [path, raw] of builtFiles()) {
  if (!path.startsWith('parallels/')) continue;
  for (const e of JSON.parse(raw) as ParallelEntry[]) byId.set(e.id, e);
}

describe('References only: no editorial prose anywhere (D-081)', () => {
  /** Every field a parallel may have. A new one must be a reference, a source or an id, never a text of ours. */
  const FIELDS = new Set([
    'id', 'sourceRef', 'targetRef', 'category', 'sources', 'linkTypes', 'note', 'sourceAnchor', 'provenance', 'provenanceRef', 'provenanceUrl',
    'alsoAttestedBy', 'sefariaUrl', 'reverseId', 'snippetId',
  ]);
  const REF_FIELDS = new Set(['corpus', 'book', 'sectionId', 'startSegment', 'endSegment', 'canonicalRef', 'heRef']);
  const MISHNAH_REF = /^Mishnah [A-Z][A-Za-z' ]+ \d+:\d+(-\d+)?(, \d+:\d+(-\d+)?)*$/;

  it('gives a parallel only references, sources and ids', () => {
    expect(byId.size).toBeGreaterThan(54_000);
    const extra = new Set<string>();
    for (const e of byId.values()) {
      for (const k of Object.keys(e)) if (!FIELDS.has(k)) extra.add(k);
      for (const r of [e.sourceRef, e.targetRef]) for (const k of Object.keys(r)) if (!REF_FIELDS.has(k)) extra.add(`ref.${k}`);
      for (const a of e.alsoAttestedBy ?? []) for (const k of Object.keys(a)) if (!['source', 'ref', 'url', 'note'].includes(k)) extra.add(`attestation.${k}`);
    }
    expect([...extra]).toEqual([]);
  });

  it('keeps `note` to a bare Mishnah reference, and a dibbur hamatchil to the Hebrew words it quotes', () => {
    const prose: string[] = [];
    for (const e of byId.values()) {
      if (e.note !== null && !(e.sources.includes('shared-mishnah') && e.note.split('; ').every((n) => MISHNAH_REF.test(n)))) prose.push(`${e.id}: ${e.note}`);
      for (const quote of [e.sourceAnchor, ...(e.alsoAttestedBy ?? []).map((a) => a.note)]) {
        if (quote && (/[A-Za-z]/.test(quote) || quote.split(/\s+/).length > 12)) prose.push(`${e.id}: ${quote}`);
      }
    }
    expect(prose).toEqual([]);
  });

  it('has no note files, note code or note labels left', () => {
    for (const dir of ['raw/yefeh-einayim', 'raw/guggenheimer', 'scripts/lib']) {
      expect(readdirSync(join(ROOT, dir)).filter((f) => /contrast/i.test(f)), dir).toEqual([]);
    }
    const walk = (dir: string): string[] =>
      readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? walk(join(dir, d.name)) : [join(dir, d.name)]));
    for (const f of walk(join(ROOT, 'src'))) {
      if (/\.(ts|tsx)$/.test(f)) expect(readFileSync(f, 'utf8'), f).not.toMatch(/contrastLabel|contrastCredit|data-contrast|ContrastNote|noteHe|≠/);
    }
  });

  it('refuses a prose note in any reviewed batch', () => {
    const batches = readdirSync(RAW).filter((f) => f.endsWith('.approved.json'));
    expect(batches.length).toBeGreaterThan(10);
    for (const f of batches) {
      const batch = JSON.parse(readFileSync(join(RAW, f), 'utf8')) as { entries: { id: string; note: string | null }[] };
      expect(batch.entries.filter((e) => e.note !== null || 'noteHe' in e).map((e) => e.id), f).toEqual([]);
    }
    expect(existsSync(join(RAW, 'berakhot-d081.approved.json'))).toBe(true);
  });
});

describe('Reviewed Berakhot pairs (D-081)', () => {
  const pairs = readReviewedPairs(RAW);
  const find = (bavli: string, yerushalmi: string) =>
    [...byId.values()].filter((e) => {
      const [b, y] = e.sourceRef.corpus === 'bavli' ? [e.sourceRef, e.targetRef] : [e.targetRef, e.sourceRef];
      return b.canonicalRef === bavli && y.canonicalRef === yerushalmi;
    });

  it('gives a code and a reason for every dropped pair, and none of them is built', () => {
    expect(pairs.dropped).toHaveLength(26);
    for (const d of pairs.dropped) {
      expect(DROP_CODES).toContain(d.code);
      expect(d.reason.length, d.bavli).toBeGreaterThan(40);
      expect(find(d.bavli, d.yerushalmi), `${d.bavli} <> ${d.yerushalmi}`).toEqual([]);
    }
    // Guggenheimer's "5b" is Horayot 5b; his note on 3:2:3 says that the baraita of 19a has nothing in common with it.
    expect(pairs.dropped.find((d) => d.bavli === 'Berakhot 5b:1-27')).toMatchObject({ yerushalmi: 'Jerusalem Talmud Berakhot 9:1:3', code: 'wrong-page' });
    expect(pairs.dropped.find((d) => d.yerushalmi.endsWith(' 3:2:3'))).toMatchObject({ bavli: 'Berakhot 19a:1-23', code: 'not-a-parallel' });
  });

  it('moves every re-anchored pair to its exact lines, on both sides', () => {
    expect(pairs.reanchored).toHaveLength(236);
    for (const r of pairs.reanchored) {
      expect(find(r.from, r.yerushalmi), `${r.from} <> ${r.yerushalmi}`).toEqual([]);
      const built = find(r.to, r.yerushalmi);
      expect(built, `${r.to} <> ${r.yerushalmi}`).toHaveLength(2);
      expect(built.map((e) => e.reverseId).sort()).toEqual(built.map((e) => e.id).sort());
    }
  });

  it('credits Guggenheimer inside Berakhot only on the 8 pairs that no other source has', () => {
    const inside = [...byId.values()].filter((e) => e.sourceRef.book.endsWith('Berakhot') && e.targetRef.book.endsWith('Berakhot'));
    const credited = inside.filter((e) => e.provenance === 'guggenheimer');
    expect(credited).toHaveLength(16);
    for (const a of pairs.added) for (const e of find(a.bavli, a.yerushalmi)) expect(e.provenance, e.id).toBe('guggenheimer');
    for (const e of credited) expect(e.provenanceRef, e.id).toMatch(/^Guggenheimer on Jerusalem Talmud Berakhot \d+:\d+:\d+$/);
    // He is not counted as a second witness on a pair that Sefaria already links (his references to other tractates: D-083).
    expect(inside.some((e) => e.alsoAttestedBy?.some((x) => x.source === 'guggenheimer'))).toBe(false);
  });
});

describe('Yefeh Einayim comments behind a narrowed link (D-081)', () => {
  const batch = JSON.parse(readFileSync(join(RAW, 'berakhot-d081.approved.json'), 'utf8')) as {
    entries: { id: string; sourceAnchor: string; sourceRef: { canonicalRef: string }; targetRef: { sefariaRef: string } }[];
    rejectedFromAutoResolve: { id: string; reason: string }[];
  };
  const marked = (e: ParallelEntry) => e.provenance === 'yefeh-einayim' || Boolean(e.alsoAttestedBy?.some((a) => a.source === 'yefeh-einayim'));

  it('keeps his mark on the exact lines of every comment, on both sides', () => {
    expect(batch.entries).toHaveLength(32);
    const all = [...byId.values()];
    for (const b of batch.entries) {
      const pair = all.filter(
        (e) =>
          (e.sourceRef.canonicalRef === b.sourceRef.canonicalRef && e.targetRef.canonicalRef === b.targetRef.sefariaRef) ||
          (e.targetRef.canonicalRef === b.sourceRef.canonicalRef && e.sourceRef.canonicalRef === b.targetRef.sefariaRef),
      );
      expect(pair, b.id).toHaveLength(2);
      expect(pair.every(marked), b.id).toBe(true);
    }
  });

  it('says why each remaining comment has no line of its own', () => {
    expect(batch.rejectedFromAutoResolve.map((r) => r.id)).toEqual(['ye-ber-15b-yt-01', 'ye-ber-33b-yt-02', 'ye-ber-46a-yt-06', 'ye-ber-63b-yt-01', 'ye-ber-9b-yt-07']);
    for (const r of batch.rejectedFromAutoResolve) expect(r.reason.length, r.id).toBeGreaterThan(40);
  });
});

describe('Commentary audit gate (D-061, D-081)', () => {
  const gate = readAuditGate(RAW);

  it('passes on the published catalog with 10 low / 4 misaligned pinned and 351 verified counterparts', () => {
    const audit = runCatalogAudit({ report: false });
    expect(audit.violations).toEqual([]);
    expect(gate.pinned.lowOverlap).toHaveLength(10);
    expect(gate.pinned.misaligned).toHaveLength(4);
    expect(gate.verifiedCounterparts).toHaveLength(351);
    expect(gate.verifiedCounterparts[0]!.id).toBe(LEND);
    expect(gate.verifiedCounterparts.slice(1).map((v) => v.decision)).toEqual([...Array<string>(19).fill('D-081'), ...Array<string>(9).fill('D-083'), 'D-084', 'D-084', ...Array<string>(4).fill('D-085'), 'D-086', 'D-086', ...Array<string>(9).fill('D-087'), ...Array<string>(10).fill('D-088'), ...Array<string>(14).fill('D-089'), ...Array<string>(4).fill('D-090'), ...Array<string>(4).fill('D-091'), ...Array<string>(9).fill('D-092'), ...Array<string>(6).fill('D-093'), ...Array<string>(8).fill('D-094'), ...Array<string>(9).fill('D-095'), ...Array<string>(5).fill('D-096'), ...Array<string>(10).fill('D-097'), ...Array<string>(19).fill('D-098'), ...Array<string>(14).fill('D-099'), ...Array<string>(18).fill('D-100'), ...Array<string>(9).fill('D-101'), ...Array<string>(7).fill('D-102'), ...Array<string>(8).fill('D-105'), ...Array<string>(10).fill('D-106'), ...Array<string>(9).fill('D-107'), ...Array<string>(8).fill('D-108'), ...Array<string>(56).fill('D-110'), ...Array<string>(42).fill('D-111'), ...Array<string>(7).fill('D-112'), ...Array<string>(2).fill('D-113'), ...Array<string>(10).fill('D-114'), ...Array<string>(7).fill('D-115')]);
    // Everything flagged is pinned, except the two directions of each verified counterpart and the verified alignments.
    expect(audit.misaligned.sort()).toEqual([...gate.pinned.misaligned, ALIGNED, ALIGNED_SHABBAT, ...ALIGNED_D089.flat(), ...ALIGNED_D091, ...ALIGNED_D092.flat(), ...ALIGNED_D093, ...ALIGNED_D095.flat(), ...ALIGNED_D097.flat(), ...ALIGNED_D098.flat(), ...ALIGNED_D099.flat(), ...ALIGNED_D100.flat(), ...ALIGNED_D101.flat(), ...ALIGNED_D102.flat(), ...ALIGNED_D105, ...ALIGNED_D106, ...ALIGNED_D107, ...ALIGNED_D108, ...ALIGNED_D110, ...ALIGNED_D111, ...ALIGNED_D112, ...ALIGNED_D113, ...ALIGNED_D114, ...ALIGNED_D115, ...ALIGNED_D116, ...ALIGNED_D117, ...ALIGNED_D118].sort());
    expect(gate.verifiedAlignments!.map((v) => v.id).sort()).toEqual([ALIGNED, ALIGNED_SHABBAT, ...ALIGNED_D089.flat(), ...ALIGNED_D091, ...ALIGNED_D092.flat(), ...ALIGNED_D093, ...ALIGNED_D095.flat(), ...ALIGNED_D097.flat(), ...ALIGNED_D098.flat(), ...ALIGNED_D099.flat(), ...ALIGNED_D100.flat(), ...ALIGNED_D101.flat(), ...ALIGNED_D102.flat(), ...ALIGNED_D105, ...ALIGNED_D106, ...ALIGNED_D107, ...ALIGNED_D108, ...ALIGNED_D110, ...ALIGNED_D111, ...ALIGNED_D112, ...ALIGNED_D113, ...ALIGNED_D114, ...ALIGNED_D115, ...ALIGNED_D116, ...ALIGNED_D117, ...ALIGNED_D118].sort());
    // Only six pairs carry both flags (D-089, D-098 – D-100). In each, the better neighbour is linked to the same line.
    const counterparts = new Set(gate.verifiedCounterparts.map((v) => v.id));
    expect(gate.verifiedAlignments!.map((v) => v.id).filter((id) => counterparts.has(id)).sort()).toEqual([ALIGNED_D089[0]![0], ALIGNED_D089[1]![0], ALIGNED_D098[1]![0], ALIGNED_D098[2]![0], ALIGNED_D099[1]![0], ALIGNED_D100[1]![0]].sort());
    // A pair of two Talmud passages is flagged in both directions; a Midrash target has no reverse entry.
    // Ketubot 7a:1 goes back to 6b:13, where the question starts, and that line shares enough words (D-083).
    // Yerushalmi Ketubot 1:6:2 is flagged only from its own side (D-111).
    const verified = gate.verifiedCounterparts.flatMap((v) => [v.id, byId.get(v.id)!.reverseId]).filter((id) => id !== null && !['p-y-2.6.3--ketubot-6b.13', 'p-ketubot-9a.1--jerusalem-talmud-ketubot-1.6.2'].includes(id));
    expect(gate.verifiedCounterparts.filter((v) => byId.get(v.id)!.reverseId === null).map((v) => v.id)).toEqual([
      'p-shabbat-35a.6--bamidbar-rabbah-19.26',
      'p-shabbat-108a.7--midrash-tanchuma-lech-lecha-18.3',
      'p-shabbat-114a.1--midrash-tanchuma-bereshit-2.2',
      'p-shabbat-114a.1--shir-hashirim-rabbah-5.16.4',
      'p-shabbat-115a.5--tractate-soferim-5.14',
      'p-shabbat-116a.1--sifrei-bamidbar-84.1',
      'p-shabbat-138b.9--midrash-lekach-tov-exodus-12.26.1',
      'p-shabbat-13a.10--sifra-acharei-mot-chapter-13.15',
      'p-shabbat-65b.4--sifra-shemini-section-9.3',
      'p-shabbat-87a.9--mekhilta-derabbi-yishmael-tractate-bachodesh-3.7',
      'p-shabbat-98b.1--bamidbar-rabbah-6.4',
    ]);
    expect(audit.lowOverlap.filter((id) => !gate.pinned.lowOverlap.includes(id)).sort()).toEqual(verified.sort());
  }, 60_000);

  it('reads every file of audit-only texts, so no pair is skipped in silence (D-106)', () => {
    const files = readdirSync(join(RAW, 'jt-cache')).filter((f) => /^(bavli|yerushalmi)-.*\.json$/.test(f));
    expect([...AUDIT_ONLY_TEXTS].sort()).toEqual(files.sort());
    expect(readdirSync(join(RAW, 'jt-cache'))).toContain(AUDIT_ONLY_MIDRASH);
  });

  it('covers Guggenheimer, Tosefta Kifshutah, Mareh HaPanim and every pair set by hand, not only Yefeh Einayim', () => {
    const reviewed = reviewedPairKeys(readReviewedPairs(RAW));
    const all = [...byId.values()];
    for (const p of ['yefeh-einayim', 'tosefta-kifshutah', 'mareh-hapanim', 'guggenheimer', 'text-comparison'] as const) {
      const some = all.filter((e) => e.provenance === p);
      expect(some.length, p).toBeGreaterThan(0);
      expect(some.every((e) => isGated(e, new Set())), p).toBe(true);
    }
    const handSet = all.find((e) => e.id === 'p-b-7a.8--y-1.1.26')!;
    expect(isGated(handSet, reviewed)).toBe(true);
    expect(isGated(handSet, new Set())).toBe(false);
  });

  const entry = byId.get(LEND)!;
  const exception = gate.verifiedCounterparts[0]!;
  const only = (over: Partial<AuditGate>): AuditGate => ({ pinned: { lowOverlap: [], misaligned: [] }, verifiedCounterparts: [exception], ...over });
  const flagged: FlaggedEntry = { entry, sourceText: exception.sourceQuote, targetText: exception.targetQuote };

  it('rejects any other flagged pair, and any pin or exception that is no longer needed', () => {
    expect(auditGateViolations(only({}), [flagged], [])).toEqual([]);
    // A reviewed pair whose text the audit does not have fails, instead of being skipped (D-110)
    expect(auditGateViolations(only({}), [flagged], [], ['p-x--y'])).toEqual([expect.stringContaining('p-x--y')]);
    expect(auditGateViolations(only({ verifiedCounterparts: [] }), [flagged], [])).toHaveLength(1);
    expect(auditGateViolations(only({}), [], [])).toHaveLength(1);
    expect(auditGateViolations(only({ pinned: { lowOverlap: ['gone'], misaligned: [] } }), [flagged], [])).toHaveLength(1);
  });

  it('holds a verified counterpart to all of its conditions', () => {
    // An exception for few shared words does not excuse a misalignment.
    expect(auditGateViolations(only({}), [flagged], [flagged])).toHaveLength(1);
    // It needs its decision, citation and question, and quotes that are in the two texts.
    expect(auditGateViolations(only({ verifiedCounterparts: [{ ...exception, citation: '' }] }), [flagged], [])).toHaveLength(1);
    expect(auditGateViolations(only({ verifiedCounterparts: [{ ...exception, decision: '' }] }), [flagged], [])).toHaveLength(1);
    expect(auditGateViolations(only({}), [{ ...flagged, targetText: 'טקסט אחר' }], [])).toHaveLength(1);
  });

  it('allows both exceptions on one pair only when the better neighbour is linked to the same Bavli line (D-089)', () => {
    const alignment = { id: entry.id, decision: 'D-089', neighbour: 'Jerusalem Talmud Shabbat 1:4:2', reason: 'reason' };
    const both = only({ verifiedAlignments: [alignment] });
    const shifted: FlaggedEntry = { ...flagged, betterRef: alignment.neighbour };
    expect(auditGateViolations(both, [flagged], [{ ...shifted, betterIsLinked: true }])).toEqual([]);
    expect(auditGateViolations(both, [flagged], [{ ...shifted, betterIsLinked: false }])).toHaveLength(1);
    expect(auditGateViolations(both, [flagged], [shifted])).toHaveLength(1);
  });

  it('excuses a better-matching neighbour only when that very line is named, with a reason', () => {
    const alignment = gate.verifiedAlignments![0]!;
    const shifted: FlaggedEntry = { entry: byId.get(ALIGNED)!, sourceText: '', targetText: '', betterRef: alignment.neighbour };
    const with_ = (v: typeof alignment) => ({ ...only({ verifiedCounterparts: [] }), verifiedAlignments: [v] });
    expect(auditGateViolations(with_(alignment), [], [shifted])).toEqual([]);
    expect(auditGateViolations(with_(alignment), [], [{ ...shifted, betterRef: 'Jerusalem Talmud Berakhot 8:4:3' }])).toHaveLength(1);
    expect(auditGateViolations(with_({ ...alignment, reason: '' }), [], [shifted])).toHaveLength(1);
    expect(auditGateViolations(with_(alignment), [], [])).toHaveLength(1);
  });
});
