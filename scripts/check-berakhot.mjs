#!/usr/bin/env node
// Milestone 0 — Berakhot Data Audit & Snapshot
//
// Counts and checks:
//   - Direct Talmud links with BOTH ends in Berakhot (Bavli Berakhot <-> Jerusalem Talmud Berakhot)
//   - Coverage of every Mishnah Berakhot across ALL link types, on both sides
//   - Tosefta and Midrash links originating from Bavli Berakhot and Yerushalmi Berakhot
//     (by collection, unique targets, ranges, link types, edition/license/English coverage)
//   - Missing Guggenheimer English in the Yerushalmi vs. Sefaria Community Translation
//   - Hebrew/English line-count parity for every section on both sides
//
// Saves a reproducible raw Sefaria API snapshot into ./raw so Milestone 1 can build offline.
//
// Node 18+ (built-in fetch). No dependencies.
// Usage (from the project root):  node scripts/check-berakhot.mjs
// Output: ./raw/**, ./report.json, ./report.md

import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

const SCRIPT_VERSION = "0.3.0";
const API = "https://www.sefaria.org/api";
const DELAY_MS = 500; // polite pause before every request
const OUT_RAW = "raw";

const VERSIONS = {
  bavliHe: "William Davidson Edition - Vocalized Aramaic",
  bavliEn: "William Davidson Edition - English",
  yerHe: "The Jerusalem Talmud, edition by Heinrich W. Guggenheimer. Berlin, De Gruyter, 1999-2015",
  yerEn: "The Jerusalem Talmud, translation and commentary by Heinrich W. Guggenheimer. Berlin, De Gruyter, 1999-2015",
  yerCommunity: "Sefaria Community Translation",
};

// Link categories kept in the raw link snapshot (everything else — commentary, halakhah, etc. — is dropped)
const KEPT_CATEGORIES = new Set(["Talmud", "Mishnah", "Tosefta", "Midrash"]);
const COMPANION_CATEGORIES = { Tosefta: "tosefta", Midrash: "midrash" };

// ---------------------------------------------------------------- helpers

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const requestLog = [];

async function get(path) {
  const url = API + path;
  for (let attempt = 1; attempt <= 4; attempt++) {
    await sleep(DELAY_MS);
    const res = await fetch(url, { headers: { "User-Agent": `yefeh-einayim-datacheck/${SCRIPT_VERSION}` } });
    requestLog.push({ url, status: res.status, at: new Date().toISOString() });
    if (res.ok) return res.json();
    if (res.status === 429 || res.status >= 500) {
      const wait = 2000 * attempt;
      console.warn(`\n  ${res.status} on ${path} — waiting ${wait}ms before retry`);
      await sleep(wait);
      continue;
    }
    throw new Error(`${res.status} ${res.statusText} for ${url}`);
  }
  throw new Error(`Gave up after retries: ${url}`);
}

async function save(path, data) {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, typeof data === "string" ? data : JSON.stringify(data, null, 2));
}

const enc = encodeURIComponent;
const safeName = (s) => s.replace(/[^\p{L}\p{N}._-]+/gu, "_");
const isEmpty = (s) => s == null || (typeof s === "string" && s.replace(/<[^>]*>/g, "").trim() === "");
const arr = (x) => (Array.isArray(x) ? x : x == null ? [] : [x]);
const bump = (o, k, n = 1) => (o[k] = (o[k] || 0) + n);
const sortObj = (o) => Object.fromEntries(Object.entries(o).sort((a, b) => b[1] - a[1]));

// v3 texts: request named versions; returns { raw, byTitle: {versionTitle: text} }
async function getTexts(ref, titles) {
  const params = titles.map(([lang, t]) => `version=${enc(`${lang}|${t}`)}`).join("&");
  const raw = await get(`/v3/texts/${enc(ref)}?${params}`);
  if (!Array.isArray(raw.versions)) {
    throw new Error(`Unexpected v3 response shape for ${ref}: ${JSON.stringify(raw).slice(0, 300)}`);
  }
  const byTitle = {};
  for (const v of raw.versions) byTitle[v.versionTitle] = v.text;
  for (const [, t] of titles) if (!(t in byTitle)) byTitle[t] = null;
  return { raw, byTitle };
}

function bavliAmudim() {
  const list = [];
  for (let d = 2; d <= 64; d++) for (const a of ["a", "b"]) if (!(d === 64 && a === "b")) list.push(`${d}${a}`);
  return list;
}

// v0.3 (D-014): titles shaped "X on Y" are no longer excluded here — valid Chazal anthologies such as
// "Yalkut Shimoni on Torah" and "Midrash Tannaim on Deuteronomy" use that pattern. They are counted for
// review, and the build pipeline applies the explicit non-Chazal blocklist instead.
const looksLikeCommentary = (l) => / on /.test(l.index_title ?? "") || / on /.test(l.ref ?? "");

// Split "Book 1:4-6" -> { start: "Book 1:4", end: "6" }
function splitRange(ref) {
  const m = ref.match(/^(.*?)(?:-([\d:]+[ab]?))?$/);
  return { start: m[1], end: m[2] ?? null };
}

// Section (container) ref for a Tosefta/Midrash target, plus the targeted segment numbers within it.
function sectionOfTarget(ref, flags) {
  const { start, end } = splitRange(ref);
  const segMatch = start.match(/^(.*\d):(\d+)$/); // last ":N" is the segment
  if (!segMatch) return { sectionRef: start, segments: null, wholeSection: true, isRange: !!end };
  const sectionRef = segMatch[1];
  const s = Number(segMatch[2]);
  let e = s;
  if (end) {
    if (end.includes(":")) flags.push(`Cross-section range (only first section fetched): ${ref}`);
    else e = Number(end);
  }
  const segments = [];
  for (let i = s; i <= e; i++) segments.push(i);
  return { sectionRef, segments, wholeSection: false, isRange: !!end };
}

// "Mishnah Berakhot 1:1-3" -> ["1:1","1:2","1:3"]
function expandMishnahRef(ref, flags) {
  const m = ref.match(/^Mishnah Berakhot (\d+)(?::(\d+))?(?:-(\d+)(?::(\d+))?)?$/);
  if (!m) { flags.push(`Unparsed Mishnah ref: ${ref}`); return []; }
  const [, c1, m1, x, y] = m;
  if (!m1) { flags.push(`Chapter-level Mishnah ref: ${ref}`); return [`${c1}:*`]; }
  if (x && y) { flags.push(`Cross-chapter Mishnah range: ${ref}`); return [`${c1}:${m1}`, `${x}:${y}`]; }
  const out = [];
  for (let i = Number(m1); i <= (x ? Number(x) : Number(m1)); i++) out.push(`${c1}:${i}`);
  return out;
}

// ---------------------------------------------------------------- link collection

const flags = [];
const directLinks = new Map();
const otherYerTractateLinks = [];
const mishnahToBavli = {};
const mishnahToYer = {};
const mishnahLinkTypes = { bavli: {}, yerushalmi: {} };
const directLinkTypes = {};
const companion = { tosefta: [], midrash: [] }; // {origin, source, target, type, collection}
const excludedCommentary = {};                  // index_title -> count of "X on Y" titles (kept)

function processLinks(origin, links) {
  const kept = [];
  for (const l of links) {
    if (!KEPT_CATEGORIES.has(l.category)) continue;
    if (looksLikeCommentary(l)) bump(excludedCommentary, l.index_title ?? l.ref); // counted, kept
    kept.push(l);

    const ref = l.ref ?? "";
    if (origin === "bavli" && ref.startsWith("Jerusalem Talmud Berakhot ")) {
      bump(directLinkTypes, l.type);
      const key = [l.anchorRef, ref].sort().join(" <> ");
      directLinks.set(key, { bavli: l.anchorRef, yerushalmi: ref, type: l.type, foundFrom: "bavli" });
    } else if (origin === "yerushalmi" && /^Berakhot \d/.test(ref)) {
      bump(directLinkTypes, l.type);
      const key = [l.anchorRef, ref].sort().join(" <> ");
      if (directLinks.has(key)) directLinks.get(key).foundFrom = "both";
      else directLinks.set(key, { bavli: ref, yerushalmi: l.anchorRef, type: l.type, foundFrom: "yerushalmi" });
    } else if (origin === "bavli" && ref.startsWith("Jerusalem Talmud ")) {
      otherYerTractateLinks.push({ bavli: l.anchorRef, yerushalmi: ref, type: l.type });
    } else if (ref.startsWith("Mishnah Berakhot ")) {
      bump(mishnahLinkTypes[origin], l.type);
      const target = origin === "bavli" ? mishnahToBavli : mishnahToYer;
      for (const m of expandMishnahRef(ref, flags)) (target[m] ||= []).push({ anchor: l.anchorRef, type: l.type });
    } else if (COMPANION_CATEGORIES[l.category]) {
      companion[COMPANION_CATEGORIES[l.category]].push({
        origin, source: l.anchorRef, target: ref, type: l.type, collection: l.index_title ?? ref.replace(/ [\d:].*$/, ""),
      });
    }
  }
  return kept;
}

// ---------------------------------------------------------------- main

async function main() {
  const startedAt = new Date().toISOString();
  console.log(`Berakhot data audit v${SCRIPT_VERSION} — polite pacing ${DELAY_MS}ms/request\n`);

  // ---- Mishnah Berakhot structure (read from Sefaria, not hardcoded)
  console.log("Mishnah Berakhot structure...");
  const mishnayot = [];
  for (let c = 1; c <= 9; c++) {
    const raw = await get(`/v3/texts/${enc(`Mishnah Berakhot ${c}`)}`);
    await save(`${OUT_RAW}/texts/mishnah/${c}.json`, raw);
    const text = raw.versions?.[0]?.text ?? [];
    for (let i = 1; i <= text.length; i++) mishnayot.push(`${c}:${i}`);
  }
  if (mishnayot.length !== 57) flags.push(`Mishnah Berakhot has ${mishnayot.length} mishnayot in Sefaria (expected 57)`);

  // ---- Bavli: texts + links per amud
  const bavli = { totals: { he: 0, enMissing: 0 }, mismatches: [] };
  const amudim = bavliAmudim();
  for (const amud of amudim) {
    const ref = `Berakhot ${amud}`;
    process.stdout.write(`\rBavli ${amud}      `);
    const { raw, byTitle } = await getTexts(ref, [["hebrew", VERSIONS.bavliHe], ["english", VERSIONS.bavliEn]]);
    await save(`${OUT_RAW}/texts/bavli/${amud}.json`, raw);
    const he = arr(byTitle[VERSIONS.bavliHe]), en = arr(byTitle[VERSIONS.bavliEn]);
    bavli.totals.he += he.length;
    he.forEach((_, i) => { if (isEmpty(en[i])) bavli.totals.enMissing++; });
    if (he.length !== en.length) bavli.mismatches.push({ section: amud, he: he.length, en: en.length });

    const links = await get(`/links/${enc(`Berakhot.${amud}`)}?with_text=0&with_sheet_links=0`);
    await save(`${OUT_RAW}/links/bavli/${amud}.json`, processLinks("bavli", links));
  }
  console.log();

  // ---- Yerushalmi: texts per chapter (incl. Community Translation), links per halakha
  const yer = { totals: { he: 0, enMissing: 0, communityFills: 0, stillMissing: 0 }, mismatches: [], missingEnRefs: [] };
  const halakhot = [];
  for (let c = 1; c <= 9; c++) {
    process.stdout.write(`\rYerushalmi chapter ${c} texts      `);
    const { raw, byTitle } = await getTexts(`Jerusalem Talmud Berakhot ${c}`, [
      ["hebrew", VERSIONS.yerHe], ["english", VERSIONS.yerEn], ["english", VERSIONS.yerCommunity],
    ]);
    await save(`${OUT_RAW}/texts/yerushalmi/${c}.json`, raw);
    const he = arr(byTitle[VERSIONS.yerHe]), en = arr(byTitle[VERSIONS.yerEn]), cm = arr(byTitle[VERSIONS.yerCommunity]);
    for (let h = 0; h < he.length; h++) {
      const id = `${c}:${h + 1}`;
      halakhot.push(id);
      const hs = arr(he[h]), es = arr(en[h]), cs = arr(cm[h]);
      yer.totals.he += hs.length;
      if (hs.length !== es.length) yer.mismatches.push({ section: id, he: hs.length, en: es.length });
      hs.forEach((_, i) => {
        if (!isEmpty(es[i])) return;
        yer.totals.enMissing++;
        const filled = !isEmpty(cs[i]);
        filled ? yer.totals.communityFills++ : yer.totals.stillMissing++;
        yer.missingEnRefs.push({ ref: `Jerusalem Talmud Berakhot ${id}:${i + 1}`, communityTranslationAvailable: filled });
      });
    }
  }
  console.log();
  for (const id of halakhot) {
    process.stdout.write(`\rYerushalmi ${id} links      `);
    const links = await get(`/links/${enc(`Jerusalem_Talmud_Berakhot.${id.replace(":", ".")}`)}?with_text=0&with_sheet_links=0`);
    await save(`${OUT_RAW}/links/yerushalmi/${id.replace(":", "-")}.json`, processLinks("yerushalmi", links));
  }
  console.log();

  // ---- Tosefta & Midrash: fetch each referenced section once (target + context for Milestone 1 snippets)
  const companionReport = {};
  const collectionMeta = {}; // collection -> { heVersions:Set, enVersions:Set, segments, segmentsWithEn, targetSegs, targetSegsWithEn }
  const sectionCache = new Map(); // sectionRef -> { he: [], en: [], heTitle, enTitle } | { error }

  for (const kind of ["tosefta", "midrash"]) {
    const items = companion[kind];
    for (const it of items) Object.assign(it, sectionOfTarget(it.target, flags));
    const sections = [...new Set(items.map((i) => i.sectionRef))];
    let n = 0;
    for (const sectionRef of sections) {
      process.stdout.write(`\r${kind} sections ${++n}/${sections.length}      `);
      try {
        const raw = await get(`/v3/texts/${enc(sectionRef)}?version=primary&version=english`);
        await save(`${OUT_RAW}/texts/${kind}/${safeName(sectionRef)}.json`, raw);
        const vs = arr(raw.versions);
        const heV = vs.find((v) => v.language === "he") ?? null;
        const enV = vs.find((v) => v.language === "en") ?? null;
        sectionCache.set(sectionRef, {
          he: arr(heV?.text), en: arr(enV?.text),
          heTitle: heV?.versionTitle ?? null, enTitle: enV?.versionTitle ?? null,
        });
      } catch (e) {
        sectionCache.set(sectionRef, { error: String(e.message ?? e) });
        flags.push(`Could not fetch ${kind} section ${sectionRef}: ${e.message ?? e}`);
      }
    }
    if (sections.length) console.log();

    // Per-collection edition + English coverage
    const sectionsByCollection = {};
    for (const it of items) (sectionsByCollection[it.collection] ||= new Set()).add(it.sectionRef);
    for (const [collection, secs] of Object.entries(sectionsByCollection)) {
      const meta = (collectionMeta[collection] ||= { kind, heVersions: new Set(), enVersions: new Set(), segments: 0, segmentsWithEn: 0, targetSegs: 0, targetSegsWithEn: 0, wholeSectionTargets: 0 });
      for (const s of secs) {
        const sec = sectionCache.get(s);
        if (!sec || sec.error) continue;
        if (sec.heTitle) meta.heVersions.add(sec.heTitle);
        if (sec.enTitle) meta.enVersions.add(sec.enTitle);
        meta.segments += sec.he.length;
        meta.segmentsWithEn += sec.he.filter((_, i) => !isEmpty(sec.en[i])).length;
      }
    }
    const seenTargets = new Set();
    for (const it of items) {
      if (seenTargets.has(it.target)) continue;
      seenTargets.add(it.target);
      const meta = collectionMeta[it.collection];
      const sec = sectionCache.get(it.sectionRef);
      if (it.wholeSection) { meta.wholeSectionTargets++; continue; }
      for (const s of it.segments) {
        meta.targetSegs++;
        if (sec && !sec.error && !isEmpty(sec.en[s - 1])) meta.targetSegsWithEn++;
        if (sec && !sec.error && isEmpty(sec.he[s - 1])) flags.push(`Empty Hebrew at ${kind} target ${it.sectionRef}:${s}`);
      }
    }

    // Counts by origin
    const byOrigin = {};
    for (const origin of ["bavli", "yerushalmi"]) {
      const list = items.filter((i) => i.origin === origin);
      const byCollection = {}, byType = {};
      list.forEach((i) => { bump(byCollection, i.collection); bump(byType, i.type); });
      byOrigin[origin] = {
        links: list.length,
        uniqueTargets: new Set(list.map((i) => i.target)).size,
        rangeTargets: list.filter((i) => i.isRange).length,
        wholeSectionTargets: list.filter((i) => i.wholeSection).length,
        byCollection: sortObj(byCollection),
        byLinkType: sortObj(byType),
        sample: list.slice(0, 10).map(({ source, target, type }) => ({ source, target, type })),
      };
    }
    const bavliTargets = new Set(items.filter((i) => i.origin === "bavli").map((i) => i.target));
    const yerTargets = new Set(items.filter((i) => i.origin === "yerushalmi").map((i) => i.target));
    companionReport[kind] = {
      totalLinks: items.length,
      uniqueTargets: new Set(items.map((i) => i.target)).size,
      sectionsFetched: sections.length,
      sectionsFailed: sections.filter((s) => sectionCache.get(s)?.error).length,
      targetsLinkedFromBothTalmuds: [...bavliTargets].filter((t) => yerTargets.has(t)).sort(),
      byOrigin,
    };
  }

  // ---- Look up license for every edition actually received, per collection (one call per collection)
  console.log("Edition licenses...");
  const editions = {};
  for (const [collection, meta] of Object.entries(collectionMeta)) {
    let versionList = [];
    try { versionList = await get(`/texts/versions/${enc(collection.replace(/ /g, "_"))}`); }
    catch (e) { flags.push(`Could not fetch versions for ${collection}: ${e.message ?? e}`); }
    const lic = (title) => arr(versionList).find((v) => v.versionTitle === title)?.license ?? "unknown (not found)";
    editions[collection] = {
      kind: meta.kind,
      hebrewEditions: [...meta.heVersions].map((t) => ({ versionTitle: t, license: lic(t) })),
      englishEditions: [...meta.enVersions].map((t) => ({ versionTitle: t, license: lic(t) })),
      englishCoverage: {
        fetchedSegments: meta.segments,
        fetchedSegmentsWithEnglish: meta.segmentsWithEn,
        targetedSegments: meta.targetSegs,
        targetedSegmentsWithEnglish: meta.targetSegsWithEn,
        wholeSectionTargets: meta.wholeSectionTargets,
      },
    };
  }

  // ---- Assemble report
  const direct = [...directLinks.values()];
  const coverage = mishnayot.map((m) => ({ mishnah: `Mishnah Berakhot ${m}`, bavli: mishnahToBavli[m] ?? [], yerushalmi: mishnahToYer[m] ?? [] }));
  const report = {
    scriptVersion: SCRIPT_VERSION,
    startedAt,
    finishedAt: new Date().toISOString(),
    pinnedEditions: VERSIONS,
    directTalmudLinks: { count: direct.length, byType: sortObj(directLinkTypes), all: direct },
    bavliToOtherYerushalmiTractates: { count: otherYerTractateLinks.length, sample: otherYerTractateLinks.slice(0, 10) },
    mishnahCoverage: {
      total: mishnayot.length,
      withBavli: coverage.filter((c) => c.bavli.length).length,
      withYerushalmi: coverage.filter((c) => c.yerushalmi.length).length,
      withBoth: coverage.filter((c) => c.bavli.length && c.yerushalmi.length).length,
      linkTypes: { bavli: sortObj(mishnahLinkTypes.bavli), yerushalmi: sortObj(mishnahLinkTypes.yerushalmi) },
      missingBavli: coverage.filter((c) => !c.bavli.length).map((c) => c.mishnah),
      missingYerushalmi: coverage.filter((c) => !c.yerushalmi.length).map((c) => c.mishnah),
      multipleAnchors: coverage
        .filter((c) => c.bavli.length > 1 || c.yerushalmi.length > 1)
        .map((c) => ({ mishnah: c.mishnah, bavli: c.bavli.map((x) => x.anchor), yerushalmi: c.yerushalmi.map((x) => x.anchor) })),
      detail: coverage,
    },
    tosefta: companionReport.tosefta,
    midrash: companionReport.midrash,
    companionEditions: editions,
    excludedCommentaryLikeLinks: sortObj(excludedCommentary),
    bavli: { amudim: amudim.length, totals: bavli.totals, heEnLineMismatches: bavli.mismatches },
    yerushalmi: { halakhot: halakhot.length, totals: yer.totals, heEnLineMismatches: yer.mismatches, missingEnglish: yer.missingEnRefs },
    flags: [...new Set(flags)],
    apiRequests: requestLog.length,
  };

  await save("report.json", report);
  await save("report.md", toMarkdown(report));
  await save(`${OUT_RAW}/filtered-links.json`, { direct, mishnahToBavli, mishnahToYer, tosefta: companion.tosefta, midrash: companion.midrash });
  await save(`${OUT_RAW}/snapshot-manifest.json`, {
    scriptVersion: SCRIPT_VERSION, startedAt, finishedAt: report.finishedAt, api: API,
    pinnedEditions: VERSIONS, keptLinkCategories: [...KEPT_CATEGORIES], companionEditions: editions,
    requests: requestLog,
  });
  console.log(`\nDone. ${requestLog.length} API requests. See report.md`);
}

// ---------------------------------------------------------------- markdown

function companionMd(title, c) {
  if (!c) return [];
  const out = [`## ${title}: ${c.totalLinks} links → ${c.uniqueTargets} unique passages`,
    `Sections fetched for snippets: ${c.sectionsFetched} (failed: ${c.sectionsFailed}). Passages linked from both Talmuds: ${c.targetsLinkedFromBothTalmuds.length}`, ""];
  for (const [origin, o] of Object.entries(c.byOrigin)) {
    out.push(`### From ${origin === "bavli" ? "Bavli" : "Yerushalmi"} Berakhot: ${o.links} links, ${o.uniqueTargets} unique targets (${o.rangeTargets} ranges, ${o.wholeSectionTargets} whole-section)`);
    out.push(`- By collection: ${Object.entries(o.byCollection).map(([k, v]) => `${k} ${v}`).join(", ") || "none"}`);
    out.push(`- Link types: ${JSON.stringify(o.byLinkType)}`);
    out.push(...o.sample.map((s) => `  - ${s.source} → ${s.target} (${s.type})`), "");
  }
  return out;
}

function toMarkdown(r) {
  const mc = r.mishnahCoverage;
  const lines = [
    `# Berakhot data audit — ${r.finishedAt} (script v${r.scriptVersion}, ${r.apiRequests} requests)`, "",
    `## Direct Talmud links (both ends in Berakhot): ${r.directTalmudLinks.count}`,
    `Types: ${JSON.stringify(r.directTalmudLinks.byType)}`,
    ...r.directTalmudLinks.all.slice(0, 15).map((l) => `- ${l.bavli} ↔ ${l.yerushalmi} (${l.type}, found from ${l.foundFrom})`), "",
    `Bavli Berakhot → other Yerushalmi tractates (Phase 2 info): ${r.bavliToOtherYerushalmiTractates.count}`, "",
    `## Mishnah coverage (${mc.total} mishnayot, all link types)`,
    `- Linked in Bavli: ${mc.withBavli} | Yerushalmi: ${mc.withYerushalmi} | both: ${mc.withBoth}`,
    `- Link types — Bavli: ${JSON.stringify(mc.linkTypes.bavli)}; Yerushalmi: ${JSON.stringify(mc.linkTypes.yerushalmi)}`,
    `- Missing in Bavli: ${mc.missingBavli.join(", ") || "none"}`,
    `- Missing in Yerushalmi: ${mc.missingYerushalmi.join(", ") || "none"}`,
    `- Mishnayot with more than one anchor: ${mc.multipleAnchors.length}`, "",
    ...companionMd("Tosefta", r.tosefta),
    ...companionMd("Midrash", r.midrash),
    `## Tosefta & Midrash editions (to pin in DECISIONS.md)`,
    ...Object.entries(r.companionEditions).map(([c, e]) => {
      const cov = e.englishCoverage;
      const he = e.hebrewEditions.map((v) => `${v.versionTitle} [${v.license}]`).join("; ") || "none";
      const en = e.englishEditions.map((v) => `${v.versionTitle} [${v.license}]`).join("; ") || "none";
      return `- **${c}** (${e.kind}) — HE: ${he} — EN: ${en} — English on targeted lines: ${cov.targetedSegmentsWithEnglish}/${cov.targetedSegments}`;
    }), "",
    `## Links titled "X on Y" (kept in raw/ for review; the build applies the Midrash blocklist)`,
    ...(Object.keys(r.excludedCommentaryLikeLinks).length ? Object.entries(r.excludedCommentaryLikeLinks).map(([k, v]) => `- ${k}: ${v}`) : ["- none"]), "",
    `## Texts`,
    `- Bavli: ${r.bavli.amudim} amudim, ${r.bavli.totals.he} Hebrew lines, ${r.bavli.totals.enMissing} missing English, he/en line-count mismatches: ${r.bavli.heEnLineMismatches.length}`,
    `- Yerushalmi: ${r.yerushalmi.halakhot} halakhot, ${r.yerushalmi.totals.he} Hebrew lines, ${r.yerushalmi.totals.enMissing} missing Guggenheimer English (${r.yerushalmi.totals.communityFills} filled by Community Translation, ${r.yerushalmi.totals.stillMissing} still missing), he/en line-count mismatches: ${r.yerushalmi.heEnLineMismatches.length}`, "",
    `## Flags`, ...(r.flags.length ? r.flags.map((f) => `- ${f}`) : ["- none"]),
  ];
  return lines.join("\n") + "\n";
}

main().catch((e) => { console.error("\n", e); process.exit(1); });
