// Public Updates & Roadmap page at `/updates` (D-033, streamlined in D-045).
// Concise by design: a stat strip, a two-column "What's live / Coming next" summary, and one
// collapsible "Coverage by Seder" table that replaces the earlier 48-row matrix and Shas checklist.
// Same flat editorial system as HomeScreen.tsx: white page, hairline rules, no shadows. Header, title and footer come
// from SitePageFrame.tsx; the numbers it shares with /about come from indexProgress.ts.

import { type ReactNode, useState } from 'react';

import { LEGEND_GLYPHS } from '../app/categories';
import { formatNumber, useI18n } from '../app/i18n';
import { COMMENTARY_ROWS, indexProgress } from '../app/indexProgress';
import { SHAS_CATALOG, TOTAL_SHAS_TRACTATES, type SederId } from '../app/shasCatalog';
import { TRACTATES, type TractateId, defaultSectionForTractate } from '../app/tractates';
import type { CoverageReport, ParallelCategory, Talmud } from '../core/types';
import { CategoryBadge } from './CategoryBadge';
import { inApp } from './SiteHeader';
import { SitePageFrame, type SitePageProps, sectionHeadingClass } from './SitePageFrame';

interface UpdatesPageProps extends SitePageProps {
  coverage: CoverageReport | null | undefined;
  loading: boolean;
  onOpenTractate: (talmud: Talmud, tractate: TractateId, sectionId: string) => void;
}

type SourceStat = { active: boolean; count: number };
type TractateRow = CoverageReport['tractates'][number];

const CATEGORY_ORDER: { key: ParallelCategory; field: 'sharedMishnah' | 'directTalmud' | 'tosefta' | 'midrash' }[] = [
  { key: 'shared-mishnah', field: 'sharedMishnah' },
  { key: 'direct-talmud', field: 'directTalmud' },
  { key: 'tosefta', field: 'tosefta' },
  { key: 'midrash', field: 'midrash' },
];

function SectionHeading({ id, title, note, hebrew, children }: { id: string; title: string; note?: string; hebrew: boolean; children?: ReactNode }) {
  return (
    <div className="mb-3 flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
      <div className="min-w-0">
        <h2
          id={id}
          className={sectionHeadingClass(hebrew)}
        >
          {title}
        </h2>
        {note && <p className="mt-1 text-sm leading-relaxed text-muted">{note}</p>}
      </div>
      {children}
    </div>
  );
}

export function UpdatesPage({ coverage, loading, onOpenTractate, onOpenPage, onSetUiLang }: UpdatesPageProps) {
  const { t, lang } = useI18n();
  const he = lang === 'he';
  const fmt = (n: number) => formatNumber(n, lang);
  const dash = '—';

  const [openSedarim, setOpenSedarim] = useState<ReadonlySet<SederId>>(() => new Set());
  const allOpen = openSedarim.size === SHAS_CATALOG.length;
  const toggleSeder = (id: SederId) =>
    setOpenSedarim((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const toggleAll = () => setOpenSedarim(allOpen ? new Set() : new Set(SHAS_CATALOG.map((s) => s.id)));

  const catalogIds: readonly string[] = coverage ? coverage.tractates.map((tr) => tr.id) : TRACTATES;
  const liveIds = new Set<string>(catalogIds);
  const progress = indexProgress(coverage);
  const liveTractateCount = progress.live;
  const byCategory = coverage?.totals.byCategory;
  const bySource = coverage?.totals.bySource;
  const rowsById = new Map<string, TractateRow>(coverage ? coverage.tractates.map((tr) => [tr.id, tr]) : []);

  const yeActive = progress.yefehEinayim.length;
  const ratio = (a: number, b: number) => `${fmt(a)} / ${fmt(b)}`;

  const statLabel = he ? 'text-xs font-medium text-muted' : 'text-[11px] font-medium uppercase tracking-[0.12em] text-muted';
  const stats: { key: string; label: string; value: string; note: string }[] = [
    {
      key: 'shas',
      label: t.updatesStatTractates,
      value: ratio(liveTractateCount, TOTAL_SHAS_TRACTATES),
      note: t.updatesStatOfShas(liveTractateCount, TOTAL_SHAS_TRACTATES),
    },
    {
      key: 'parallels',
      label: t.updatesStatParallels,
      value: coverage ? fmt(coverage.totals.totalParallels) : dash,
      note: t.updatesStatCategories,
    },
    {
      key: 'tk',
      label: t.updatesStatTk,
      value: bySource ? ratio(progress.toseftaKifshutah.read, progress.toseftaKifshutah.of) : dash,
      note: bySource ? t.updatesEntriesCount(fmt(bySource.toseftaKifshutah.entries)) : t.updatesLoading,
    },
    {
      key: 'ye',
      label: t.updatesStatYe,
      value: bySource ? ratio(yeActive, liveTractateCount) : dash,
      note: bySource ? t.updatesEntriesCount(fmt(bySource.yefehEinayim.entries)) : t.updatesLoading,
    },
  ];

  const indices: { key: string; label: string; value: string; entries?: number }[] = [
    { key: 'mesorat-hashas', label: t.updatesColMesorat, value: bySource ? ratio(progress.mesorat.read, progress.mesorat.of) : dash, entries: bySource?.mesoratHashas.entries },
    { key: 'tosefta-kifshutah', label: t.updatesColTk, value: bySource ? ratio(progress.toseftaKifshutah.read, progress.toseftaKifshutah.of) : dash, entries: bySource?.toseftaKifshutah.entries },
    { key: 'yefeh-einayim', label: t.updatesColYe, value: bySource ? ratio(yeActive, liveTractateCount) : dash, entries: bySource?.yefehEinayim.entries },
  ];

  const nextItems = [t.updatesNextCommentaries, t.updatesNextYe(Math.max(yeActive, 1), liveTractateCount), t.updatesNextMidrash, t.updatesNextIndices];

  const cell = (stat: SourceStat | undefined) =>
    stat && stat.active ? <span className="tabular-nums text-ink">{fmt(stat.count)}</span> : <span className="text-muted">{dash}</span>;

  return (
    <SitePageFrame current="updates" title={t.updatesTitle} subtitle={t.updatesSubtitle} onOpenPage={onOpenPage} onSetUiLang={onSetUiLang}>
      {/* Stat strip */}
      <div className="border-b border-rule pb-7">
        <dl className="mt-5 grid grid-cols-2 divide-x divide-y divide-rule overflow-hidden rounded-md border border-rule bg-white sm:grid-cols-4 sm:divide-y-0">
          {stats.map((s) => (
            <div key={s.key} className="px-4 py-3.5">
              <dt className={statLabel}>{s.label}</dt>
              <dd className="mt-1 text-2xl font-bold tracking-tight text-ink tabular-nums">
                <span dir="ltr">{s.value}</span>
              </dd>
              <dd className="mt-0.5 text-xs text-muted">{s.note}</dd>
            </div>
          ))}
        </dl>
        {loading && !coverage && <p className="mt-2 text-xs text-muted">{t.updatesLoading}</p>}
      </div>

      {/* What's live / Coming next */}
      <div className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2 sm:gap-10">
        <section aria-labelledby="updates-live">
          <SectionHeading id="updates-live" title={t.updatesSectionLive} hebrew={he} />
          <h3 className="mb-1 text-xs font-medium text-muted">{t.updatesLiveCategories}</h3>
          <ul className="divide-y divide-rule border-y border-rule">
            {CATEGORY_ORDER.map(({ key, field }) => (
              <li key={key} className="flex items-center justify-between gap-3 py-2 text-sm">
                <span className="inline-flex items-center gap-2.5 text-ink">
                  {/* As wide as two badges in every row, so the names line up, as on /about. */}
                  <span className="flex w-11 shrink-0 justify-center gap-1" data-legend={key}>
                    {LEGEND_GLYPHS[key].map((glyph) => (
                      <CategoryBadge key={glyph} category={key} glyph={glyph} size={20} />
                    ))}
                  </span>
                  {t.updatesCategoryName[key]}
                </span>
                <span className="font-medium text-ink-soft tabular-nums">{byCategory ? fmt(byCategory[field]) : dash}</span>
              </li>
            ))}
          </ul>
          <h3 className="mb-1 mt-4 text-xs font-medium text-muted">{t.updatesLiveIndices}</h3>
          <ul className="divide-y divide-rule border-y border-rule">
            {indices.map((ix) => (
              <li key={ix.key} className="flex items-baseline justify-between gap-3 py-2 text-sm">
                <span className="text-ink">{ix.label}</span>
                <span className="flex items-baseline gap-2">
                  {ix.entries !== undefined && <span className="text-xs text-muted tabular-nums">{t.updatesEntriesCount(fmt(ix.entries))}</span>}
                  <span dir="ltr" className="font-medium text-ink-soft tabular-nums">
                    {ix.value}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="updates-next">
          <SectionHeading id="updates-next" title={t.updatesSectionNext} hebrew={he} />
          <ul className="space-y-2.5 border-t border-rule pt-3">
            {nextItems.map((item) => (
              <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-ink">
                <span aria-hidden className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rounded-full bg-ink-soft" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Tractates read in full against Guggenheimer, Mareh HaPanim and Tosefta Kifshutah (D-098) */}
      <section aria-labelledby="updates-commentaries" className="mt-10">
        <SectionHeading id="updates-commentaries" title={t.updatesSectionCommentaries} note={t.updatesSectionCommentariesNote} hebrew={he} />
        <div className="overflow-hidden rounded-md border border-rule bg-white">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-rule bg-chrome text-xs text-muted">
                <th scope="col" className="py-2 pe-2 ps-3.5 text-start font-medium">
                  {t.updatesColTractate}
                </th>
                <th scope="col" className="px-2 py-2 text-end font-medium">
                  {t.updatesColGuggenheimer}
                </th>
                <th scope="col" className="px-2 py-2 text-end font-medium">
                  {t.updatesColMareh}
                </th>
                <th scope="col" className="py-2 pe-3.5 ps-2 text-end font-medium">
                  {t.updatesColTk}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule/70">
              {COMMENTARY_ROWS.map((tr) => {
                const sources = rowsById.get(tr.catalogId!)?.sources;
                return (
                  <tr key={tr.key}>
                    <th scope="row" className={`py-2 pe-2 ps-3.5 text-start font-medium text-ink ${he ? 'font-hebrew text-base' : ''}`}>
                      {he ? tr.he : tr.en}
                    </th>
                    <td className="px-2 py-2 text-end">{cell(sources?.guggenheimer)}</td>
                    <td className="px-2 py-2 text-end">{cell(sources?.marehHapanim)}</td>
                    <td className="py-2 pe-3.5 ps-2 text-end">{cell(sources?.toseftaKifshutah)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Coverage by Seder: one collapsible table for all 48 tractates */}
      <section aria-labelledby="updates-coverage" className="mt-10">
        <SectionHeading id="updates-coverage" title={t.updatesSectionCoverage} note={t.updatesSectionCoverageNote} hebrew={he}>
          <button
            type="button"
            onClick={toggleAll}
            aria-expanded={allOpen}
            className="min-h-9 rounded border border-rule bg-white px-3 text-xs font-medium text-ink-soft transition-colors hover:border-ink-soft hover:text-ink"
          >
            {allOpen ? t.updatesCollapseAll : t.updatesExpandAll}
          </button>
        </SectionHeading>

        <div className="divide-y divide-rule overflow-hidden rounded-md border border-rule bg-white">
          {SHAS_CATALOG.map((seder) => {
            const open = openSedarim.has(seder.id);
            const liveInSeder = seder.tractates.filter((tr) => tr.catalogId && liveIds.has(tr.catalogId)).length;
            const sederTotal = seder.tractates.reduce((sum, tr) => sum + (tr.catalogId ? rowsById.get(tr.catalogId)?.totalParallels ?? 0 : 0), 0);
            const panelId = `updates-seder-${seder.id}`;
            return (
              <div key={seder.id}>
                <h3>
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={panelId}
                    onClick={() => toggleSeder(seder.id)}
                    className="flex w-full items-center gap-3 px-3.5 py-3 text-start transition-colors hover:bg-chrome"
                  >
                    <span aria-hidden className={`inline-block w-3 text-xs text-muted transition-transform ${open ? 'rotate-90' : he ? 'rotate-180' : ''}`}>
                      ▸
                    </span>
                    <span className={he ? 'flex-1 font-hebrew text-base font-semibold text-ink' : 'flex-1 text-sm font-semibold text-ink'}>
                      {he ? seder.he : seder.en}
                    </span>
                    <span dir="ltr" className="text-xs text-muted tabular-nums">
                      {fmt(liveInSeder)} / {fmt(seder.tractates.length)}
                    </span>
                    <span className="w-28 text-end text-xs font-medium text-ink-soft tabular-nums">
                      {coverage ? t.updatesEntriesCount(fmt(sederTotal)) : dash}
                    </span>
                  </button>
                </h3>
                {open && (
                  <div id={panelId} className="overflow-x-auto border-t border-rule">
                    <table className="w-full min-w-[34rem] border-collapse text-sm">
                      <thead>
                        <tr className="border-b border-rule bg-chrome text-xs text-muted">
                          <th scope="col" className="py-2 pe-3 ps-3.5 text-start font-medium">
                            {t.updatesColTractate}
                          </th>
                          <th scope="col" className="px-2.5 py-2 text-end font-medium">
                            {t.updatesColBaseline}
                          </th>
                          <th scope="col" className="px-2.5 py-2 text-end font-medium">
                            {t.updatesColMesorat}
                          </th>
                          <th scope="col" className="px-2.5 py-2 text-end font-medium">
                            {t.updatesColTk}
                          </th>
                          <th scope="col" className="px-2.5 py-2 text-end font-medium">
                            {t.updatesColYe}
                          </th>
                          <th scope="col" className="py-2 pe-3.5 ps-2.5 text-end font-medium">
                            {t.updatesColTotal}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-rule/70">
                        {seder.tractates.map((tr) => {
                          const id = tr.catalogId && liveIds.has(tr.catalogId) ? tr.catalogId : null;
                          const row = id ? rowsById.get(id) : undefined;
                          const onlyLabel = tr.talmuds === 'both' ? null : t.updatesTalmudOnly[tr.talmuds];
                          const name = (
                            <>
                              <span className={he ? 'font-hebrew text-base' : ''}>{he ? tr.he : tr.en}</span>
                              {!he && (
                                <span dir="rtl" lang="he" className="font-hebrew text-sm font-normal text-muted">
                                  {tr.he}
                                </span>
                              )}
                            </>
                          );
                          return (
                            <tr key={tr.key} className="transition-colors hover:bg-chrome/60">
                              <td className="py-2 pe-3 ps-3.5">
                                {id ? (
                                  (() => {
                                    const def = defaultSectionForTractate(id);
                                    return (
                                      <a
                                        href={`/${def.talmud}/${id}/${def.sectionId}`}
                                        onClick={inApp(() => onOpenTractate(def.talmud, id, def.sectionId))}
                                        className="inline-flex items-baseline gap-1.5 font-medium text-ink underline decoration-rule underline-offset-4 hover:decoration-ink"
                                      >
                                        {name}
                                      </a>
                                    );
                                  })()
                                ) : (
                                  <span className="inline-flex items-baseline gap-1.5 text-muted">{name}</span>
                                )}
                                {onlyLabel && <span className="ms-2 whitespace-nowrap text-[11px] text-muted">{onlyLabel}</span>}
                              </td>
                              <td className="px-2.5 py-2 text-end">{cell(row?.sources.baseline)}</td>
                              <td className="px-2.5 py-2 text-end">{cell(row?.sources.mesoratHashas)}</td>
                              <td className="px-2.5 py-2 text-end">{cell(row?.sources.toseftaKifshutah)}</td>
                              <td className="px-2.5 py-2 text-end">
                                {cell(row?.sources.yefehEinayim)}
                                {row?.sources.yefehEinayim.progress?.status === 'in-progress' && (
                                  <span data-ye-progress className="block whitespace-nowrap text-[10px] leading-tight text-muted">
                                    {t.updatesYeInProgress(row.sources.yefehEinayim.progress.pages)}
                                  </span>
                                )}
                              </td>
                              <td className="py-2 pe-3.5 ps-2.5 text-end font-semibold text-ink tabular-nums">{row ? fmt(row.totalParallels) : dash}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </SitePageFrame>
  );
}
