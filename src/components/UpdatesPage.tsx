// Dedicated Public Progress Checklist & Updates Page at `/updates` (D-033).
// Matches the exact flat editorial design system of HomeScreen.tsx, TopBar.tsx, and ReaderPane.tsx:
// crisp white bg-page, hairline border-rule dividers, geometric sans-serif UI typography, Hebrew serif
// for Hebrew titles/names, zero drop shadows, and no Reader TopBar.

import type { MouseEvent } from 'react';

import { type UiLang, formatNumber, useI18n } from '../app/i18n';
import { SHAS_CATALOG, TOTAL_SHAS_TRACTATES } from '../app/shasCatalog';
import { TRACTATES, TRACTATE_META, type TractateId, defaultSectionForTractate, hasTalmud, hasToseftaKifshutah, isCuratedTractate, isTractateId } from '../app/tractates';
import type { CoverageReport, Talmud } from '../core/types';

interface UpdatesPageProps {
  coverage: CoverageReport | null | undefined;
  loading: boolean;
  onGoHome: () => void;
  onOpenConnections: () => void;
  onOpenTractate: (talmud: Talmud, tractate: TractateId, sectionId: string) => void;
  onOpenAbout: () => void;
  onSetUiLang: (lang: UiLang) => void;
}

type ItemStatus = 'done' | 'in-progress' | 'planned';

const quietLetter =
  'grid min-h-9 min-w-7 place-items-center rounded px-1 text-sm text-muted underline-offset-[6px] decoration-[1.5px] transition-colors hover:text-ink aria-pressed:text-ink aria-pressed:font-semibold aria-pressed:underline';

function isPlainLeftClick(e: MouseEvent): boolean {
  return e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
}

function StatusMark({ status, label }: { status: ItemStatus; label: string }) {
  if (status === 'done') {
    return (
      <span
        aria-label={label}
        title={label}
        className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded border border-ink bg-ink text-[11px] font-semibold leading-none text-white"
      >
        ✓
      </span>
    );
  }
  if (status === 'in-progress') {
    return (
      <span
        aria-label={label}
        title={label}
        className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded border border-ink-soft bg-chrome text-[11px] font-semibold leading-none text-ink"
      >
        ◐
      </span>
    );
  }
  return (
    <span
      aria-label={label}
      title={label}
      className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded border border-rule bg-white text-[11px] leading-none text-muted"
    >
      <span aria-hidden className="sr-only">
        ☐
      </span>
    </span>
  );
}

function SectionHeading({ id, title, note, hebrew }: { id: string; title: string; note?: string; hebrew: boolean }) {
  return (
    <div className="mb-4">
      <h2
        id={id}
        className={
          hebrew
            ? 'font-hebrew text-xl font-semibold text-ink'
            : 'text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft'
        }
      >
        {title}
      </h2>
      {note && <p className="mt-1 text-sm leading-relaxed text-muted">{note}</p>}
    </div>
  );
}

export function UpdatesPage({ coverage, loading, onGoHome, onOpenConnections, onOpenTractate, onOpenAbout, onSetUiLang }: UpdatesPageProps) {
  const { t, lang, dir } = useI18n();
  const he = lang === 'he';
  const fmt = (n: number) => formatNumber(n, lang);

  const liveTractateCount = coverage?.totals.tractatesLive ?? TRACTATES.length;
  const liveIds = new Set<string>(coverage ? coverage.tractates.map((tr) => tr.id) : TRACTATES);
  const catalogIds = coverage ? coverage.tractates.map((tr) => tr.id) : TRACTATES;
  const bavliTractateCount =
    coverage?.totals.bySource.mesoratHashas.applicable ??
    catalogIds.filter((id) => isTractateId(id) && hasTalmud(id, 'bavli')).length;
  const tkApplicableCount =
    coverage?.totals.bySource.toseftaKifshutah.applicable ??
    catalogIds.filter((id) => isTractateId(id) && hasToseftaKifshutah(id)).length;
  const totalParallels = coverage?.totals.totalParallels ?? null;
  const byCategory = coverage?.totals.byCategory;
  const bySource = coverage?.totals.bySource;

  const mhActive = bySource?.mesoratHashas.tractates ?? 0;
  const tkActive = bySource?.toseftaKifshutah.tractates ?? 0;
  const tkEntries = bySource?.toseftaKifshutah.entries ?? 0;
  const yeActive = bySource?.yefehEinayim.tractates ?? 0;
  const yeEntries = bySource?.yefehEinayim.entries ?? 0;

  const mhStatus: ItemStatus =
    !bySource || (mhActive >= bavliTractateCount && bavliTractateCount > 0) ? 'done' : mhActive > 0 ? 'in-progress' : 'planned';
  const tkStatus: ItemStatus = tkActive >= tkApplicableCount && tkApplicableCount > 0 ? 'done' : tkActive > 0 ? 'in-progress' : 'planned';
  const yeStatus: ItemStatus = yeActive >= liveTractateCount && liveTractateCount > 0 ? 'done' : yeActive > 0 ? 'in-progress' : 'planned';

  const statusLabel = (s: ItemStatus) =>
    s === 'done' ? t.updatesStatusDone : s === 'in-progress' ? t.updatesStatusInProgress : t.updatesStatusPlanned;

  const dash = '—';
  const countOrDash = (n: number | undefined) => (n !== undefined ? fmt(n) : dash);

  const sourceChecklist: { key: string; status: ItemStatus; title: string; desc: string; countBadge?: string }[] = [
    {
      key: 'mishnah',
      status: 'done',
      title: t.updatesSourceMishnahTitle,
      desc: t.updatesSourceMishnahDesc(countOrDash(byCategory?.sharedMishnah), liveTractateCount),
      countBadge: byCategory ? fmt(byCategory.sharedMishnah) : undefined,
    },
    {
      key: 'direct-talmud',
      status: 'done',
      title: t.updatesSourceDirectTitle,
      desc: t.updatesSourceDirectDesc(countOrDash(byCategory?.directTalmud), liveTractateCount),
      countBadge: byCategory ? fmt(byCategory.directTalmud) : undefined,
    },
    {
      key: 'tosefta',
      status: 'done',
      title: t.updatesSourceToseftaTitle,
      desc: t.updatesSourceToseftaDesc(countOrDash(byCategory?.tosefta), liveTractateCount),
      countBadge: byCategory ? fmt(byCategory.tosefta) : undefined,
    },
    {
      key: 'midrash',
      status: 'done',
      title: t.updatesSourceMidrashTitle,
      desc: t.updatesSourceMidrashDesc(countOrDash(byCategory?.midrash), liveTractateCount),
      countBadge: byCategory ? fmt(byCategory.midrash) : undefined,
    },
    {
      key: 'mesorat-hashas',
      status: mhStatus,
      title: t.updatesSourceMesoratTitle,
      desc: t.updatesSourceMesoratDesc(countOrDash(bySource?.mesoratHashas.entries), bavliTractateCount),
      countBadge: bySource ? fmt(bySource.mesoratHashas.entries) : undefined,
    },
    {
      key: 'tosefta-kifshutah',
      status: tkStatus,
      title: t.updatesSourceTkTitle,
      desc: t.updatesSourceTkDesc(countOrDash(bySource?.toseftaKifshutah.entries), tkActive, tkApplicableCount),
      countBadge: bySource ? `${fmt(tkActive)}/${fmt(tkApplicableCount)}` : undefined,
    },
    {
      key: 'yefeh-einayim',
      status: yeStatus,
      title: t.updatesSourceYeTitle,
      desc: t.updatesSourceYeDesc(countOrDash(bySource?.yefehEinayim.entries), yeActive, liveTractateCount),
      countBadge: bySource ? `${fmt(yeActive)}/${fmt(liveTractateCount)}` : undefined,
    },
    {
      key: 'classical-indices',
      status: 'planned',
      title: t.updatesSourceClassicalTitle,
      desc: t.updatesSourceClassicalDesc,
    },
  ];

  const featureChecklist: { key: string; status: ItemStatus; label: string }[] = [
    { key: 'side-by-side', status: 'done', label: t.updatesFeatureSideBySide },
    { key: 'diff', status: 'done', label: t.updatesFeatureDiff },
    { key: 'filters', status: 'done', label: t.updatesFeatureFilters },
    { key: 'pivot', status: 'done', label: t.updatesFeaturePivot },
    { key: 'provenance', status: 'done', label: t.updatesFeatureProvenance },
    { key: 'bilingual-ui', status: 'done', label: t.updatesFeatureBilingualUi },
    { key: 'search', status: 'planned', label: t.updatesFeatureSearch },
    { key: 'audit', status: 'planned', label: t.updatesFeatureAudit },
    { key: 'polish', status: 'planned', label: t.updatesFeaturePolish },
  ];

  const handleHomeClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (!isPlainLeftClick(e)) return;
    e.preventDefault();
    onGoHome();
  };

  const handleTractateClick = (e: MouseEvent<HTMLAnchorElement>, id: TractateId) => {
    if (!isPlainLeftClick(e)) return;
    e.preventDefault();
    const def = defaultSectionForTractate(id);
    onOpenTractate(def.talmud, id, def.sectionId);
  };

  const matrixRows = coverage
    ? coverage.tractates
    : TRACTATES.map((id) => ({
        id,
        mode: (isCuratedTractate(id) ? 'curated' : 'live') as 'curated' | 'live',
        totalParallels: 0,
        categories: { sharedMishnah: 0, directTalmud: 0, tosefta: 0, midrash: 0 },
        sources: {
          baseline: { active: false, count: 0 },
          mesoratHashas: { active: false, count: 0 },
          toseftaKifshutah: { active: false, count: 0 },
          yefehEinayim: { active: false, count: 0 },
        },
      }));

  return (
    <div className="flex min-h-full flex-col bg-page text-ink" dir="ltr" lang={lang}>
      {/* Minimal top row: back to Home + Connections link + quiet ע · E toggle (no Reader TopBar). */}
      <nav aria-label={t.goHome} className="mx-auto flex w-full max-w-3xl shrink-0 items-center justify-between px-5 pt-3.5 sm:px-6">
        <div className="flex items-center gap-3">
          <a
            href="/"
            dir={dir}
            onClick={handleHomeClick}
            className="inline-flex min-h-9 items-center gap-1.5 rounded px-1 text-sm font-medium text-ink-soft transition-colors hover:text-ink"
          >
            <span aria-hidden>{he ? '→' : '←'}</span>
            <span className={he ? 'font-hebrew text-base font-semibold text-ink' : 'font-sans font-semibold tracking-tight text-ink'}>
              {t.brand}
            </span>
          </a>
          <span aria-hidden className="text-rule">
            ·
          </span>
          <a
            href="/connections"
            dir={dir}
            onClick={(e) => {
              if (!isPlainLeftClick(e)) return;
              e.preventDefault();
              onOpenConnections();
            }}
            className="inline-flex min-h-9 items-center rounded px-1 text-sm font-medium text-ink-soft underline decoration-rule underline-offset-4 transition-colors hover:text-ink hover:decoration-ink-soft"
          >
            {t.connectionsLink}
          </a>
        </div>

        <div role="group" aria-label={t.uiLanguage} title={t.uiLanguage} className="flex items-center">
          <button
            type="button"
            className={`${quietLetter} font-hebrew text-[15px]`}
            aria-pressed={lang === 'he'}
            aria-label="ממשק בעברית"
            title="ממשק בעברית"
            lang="he"
            onClick={() => onSetUiLang('he')}
          >
            ע
          </button>
          <span aria-hidden className="px-0.5 text-[11px] text-rule">
            ·
          </span>
          <button
            type="button"
            className={quietLetter}
            aria-pressed={lang === 'en'}
            aria-label="English interface"
            title="English interface"
            lang="en"
            onClick={() => onSetUiLang('en')}
          >
            E
          </button>
        </div>
      </nav>

      <main dir={dir} lang={lang} className="mx-auto w-full max-w-3xl flex-1 px-5 pb-16 pt-6 sm:px-6 sm:pt-10">
        {/* Header & Milestone Celebration Strip */}
        <div className="border-b border-rule pb-8">
          <h1 className={he ? 'font-hebrew text-3xl font-semibold leading-tight text-ink sm:text-4xl' : 'font-sans text-3xl font-bold tracking-tight text-ink sm:text-4xl'}>
            {t.updatesTitle}
          </h1>
          <p className="mt-2.5 max-w-2xl text-[15px] leading-relaxed text-ink-soft">{t.updatesSubtitle}</p>

          <dl className="mt-6 grid grid-cols-2 divide-x divide-y divide-rule overflow-hidden rounded-md border border-rule bg-white sm:grid-cols-4 sm:divide-y-0">
            <div className="px-4 py-3.5">
              <dt className={he ? 'text-xs font-medium text-muted' : 'text-[11px] font-medium uppercase tracking-[0.12em] text-muted'}>
                {t.updatesStatTractates}
              </dt>
              <dd className="mt-1 text-2xl font-bold tracking-tight text-ink tabular-nums">{fmt(liveTractateCount)}</dd>
              <dd className="mt-0.5 text-xs text-muted">{t.updatesStatOfShas(liveTractateCount, TOTAL_SHAS_TRACTATES)}</dd>
            </div>
            <div className="px-4 py-3.5">
              <dt className={he ? 'text-xs font-medium text-muted' : 'text-[11px] font-medium uppercase tracking-[0.12em] text-muted'}>
                {t.updatesStatParallels}
              </dt>
              <dd className="mt-1 text-2xl font-bold tracking-tight text-ink tabular-nums">
                {totalParallels !== null ? fmt(totalParallels) : dash}
              </dd>
              <dd className="mt-0.5 text-xs text-muted">{t.updatesStatCategories}</dd>
            </div>
            <div className="px-4 py-3.5">
              <dt className={he ? 'text-xs font-medium text-muted' : 'text-[11px] font-medium uppercase tracking-[0.12em] text-muted'}>
                {t.updatesStatTk}
              </dt>
              <dd className="mt-1 text-2xl font-bold tracking-tight text-ink tabular-nums">
                {bySource ? `${fmt(tkActive)} / ${fmt(tkApplicableCount)}` : dash}
              </dd>
              <dd className="mt-0.5 text-xs text-muted">{bySource ? t.updatesEntriesCount(fmt(tkEntries)) : t.updatesLoading}</dd>
            </div>
            <div className="px-4 py-3.5">
              <dt className={he ? 'text-xs font-medium text-muted' : 'text-[11px] font-medium uppercase tracking-[0.12em] text-muted'}>
                {t.updatesStatYe}
              </dt>
              <dd className="mt-1 text-2xl font-bold tracking-tight text-ink tabular-nums">
                {bySource ? `${fmt(yeActive)} / ${fmt(liveTractateCount)}` : dash}
              </dd>
              <dd className="mt-0.5 text-xs text-muted">{bySource ? t.updatesEntriesCount(fmt(yeEntries)) : t.updatesLoading}</dd>
            </div>
          </dl>
          {loading && !coverage && <p className="mt-2 text-xs text-muted">{t.updatesLoading}</p>}
        </div>

        {/* Section 1: Parallel Corpora & Classical Sources Checklist */}
        <section aria-labelledby="updates-sources" className="mt-10">
          <SectionHeading id="updates-sources" title={t.updatesSectionSources} hebrew={he} />
          <ul className="divide-y divide-rule border-y border-rule">
            {sourceChecklist.map((item) => (
              <li key={item.key} className="flex items-start gap-3 py-3.5">
                <StatusMark status={item.status} label={statusLabel(item.status)} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className={`text-sm font-medium ${item.status === 'planned' ? 'text-muted' : 'text-ink'}`}>{item.title}</span>
                    <div className="flex items-center gap-2 text-xs">
                      {item.countBadge && <span className="font-medium text-ink-soft tabular-nums">{item.countBadge}</span>}
                      <span
                        className={`rounded border px-1.5 py-0.5 text-[11px] ${
                          item.status === 'done'
                            ? 'border-rule bg-chrome text-ink-soft'
                            : item.status === 'in-progress'
                              ? 'border-ink-soft/30 bg-chrome text-ink'
                              : 'border-rule bg-white text-muted'
                        }`}
                      >
                        {statusLabel(item.status)}
                      </span>
                    </div>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{item.desc}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* Section 2: Live Tractate Detail Matrix */}
        <section aria-labelledby="updates-matrix" className="mt-10">
          <SectionHeading id="updates-matrix" title={t.updatesSectionMatrix} hebrew={he} />
          <div className="overflow-x-auto border-y border-rule">
            <table className="w-full min-w-[34rem] border-collapse text-sm">
              <thead>
                <tr className="border-b border-rule bg-chrome text-xs text-muted">
                  <th scope="col" className="py-2.5 pe-3 ps-2 text-start font-medium">
                    {t.updatesColTractate}
                  </th>
                  <th scope="col" className="px-2.5 py-2.5 text-end font-medium">
                    {t.updatesColBaseline}
                  </th>
                  <th scope="col" className="px-2.5 py-2.5 text-end font-medium">
                    {t.updatesColMesorat}
                  </th>
                  <th scope="col" className="px-2.5 py-2.5 text-end font-medium">
                    {t.updatesColTk}
                  </th>
                  <th scope="col" className="px-2.5 py-2.5 text-end font-medium">
                    {t.updatesColYe}
                  </th>
                  <th scope="col" className="py-2.5 pe-2 ps-2.5 text-end font-medium">
                    {t.updatesColTotal}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule">
                {matrixRows.map((row) => {
                  const id = isTractateId(row.id) ? row.id : null;
                  const label = id ? t.tractateName[id] : row.id;
                  const heBook = id ? TRACTATE_META[id].heBook : null;
                  const renderCell = (stat: { active: boolean; count: number }) =>
                    coverage ? (
                      stat.active ? (
                        <span className="text-ink tabular-nums">
                          <span aria-hidden className="me-1 text-xs text-ink-soft">
                            ✓
                          </span>
                          {fmt(stat.count)}
                        </span>
                      ) : (
                        <span className="text-muted">{dash}</span>
                      )
                    ) : (
                      <span className="text-muted">{dash}</span>
                    );

                  return (
                    <tr key={row.id} className="transition-colors hover:bg-chrome/60">
                      <td className="py-2.5 pe-3 ps-2">
                        {id ? (
                          (() => {
                            const def = defaultSectionForTractate(id);
                            return (
                              <a
                                href={`/${def.talmud}/${id}/${def.sectionId}`}
                                onClick={(e) => handleTractateClick(e, id)}
                                className="inline-flex items-baseline gap-2 font-medium text-ink underline decoration-rule underline-offset-4 hover:decoration-ink"
                              >
                                <span className={he ? 'font-hebrew text-base' : ''}>{label}</span>
                                {!he && heBook && (
                                  <span dir="rtl" lang="he" className="font-hebrew text-sm font-normal text-muted">
                                    {heBook}
                                  </span>
                                )}
                              </a>
                            );
                          })()
                        ) : (
                          <span className="font-medium text-ink">{label}</span>
                        )}
                        <span className="ms-2 rounded border border-rule px-1.5 py-0.5 text-[10px] text-muted">
                          {row.mode === 'curated' ? t.updatesModeCurated : t.updatesModeLive}
                        </span>
                      </td>
                      <td className="px-2.5 py-2.5 text-end">{renderCell(row.sources.baseline)}</td>
                      <td className="px-2.5 py-2.5 text-end">{renderCell(row.sources.mesoratHashas)}</td>
                      <td className="px-2.5 py-2.5 text-end">{renderCell(row.sources.toseftaKifshutah)}</td>
                      <td className="px-2.5 py-2.5 text-end">{renderCell(row.sources.yefehEinayim)}</td>
                      <td className="py-2.5 pe-2 ps-2.5 text-end font-semibold text-ink tabular-nums">
                        {coverage ? fmt(row.totalParallels) : dash}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              {coverage && (
                <tfoot>
                  <tr className="border-t border-rule bg-chrome font-semibold text-ink">
                    <td className="py-2.5 pe-3 ps-2">{t.updatesColTotal}</td>
                    <td className="px-2.5 py-2.5 text-end tabular-nums">{fmt(coverage.totals.bySource.baseline.entries)}</td>
                    <td className="px-2.5 py-2.5 text-end tabular-nums">{fmt(coverage.totals.bySource.mesoratHashas.entries)}</td>
                    <td className="px-2.5 py-2.5 text-end tabular-nums">{fmt(coverage.totals.bySource.toseftaKifshutah.entries)}</td>
                    <td className="px-2.5 py-2.5 text-end tabular-nums">{fmt(coverage.totals.bySource.yefehEinayim.entries)}</td>
                    <td className="py-2.5 pe-2 ps-2.5 text-end tabular-nums">{fmt(coverage.totals.totalParallels)}</td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        </section>

        {/* Section 3: Full Shas Checklist (6 Sedarim, 48 Tractates) */}
        <section aria-labelledby="updates-shas" className="mt-10">
          <SectionHeading
            id="updates-shas"
            title={t.updatesSectionShas}
            note={t.updatesSectionShasNote(TOTAL_SHAS_TRACTATES)}
            hebrew={he}
          />
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {SHAS_CATALOG.map((seder) => {
              const liveInSeder = seder.tractates.filter((tr) => tr.catalogId && liveIds.has(tr.catalogId)).length;
              return (
                <div key={seder.id} className="rounded-md border border-rule bg-white">
                  <div className="flex items-baseline justify-between border-b border-rule bg-chrome px-3.5 py-2.5">
                    <h3 className={he ? 'font-hebrew text-base font-semibold text-ink' : 'text-xs font-semibold uppercase tracking-[0.12em] text-ink'}>
                      {he ? seder.he : seder.en}
                    </h3>
                    <span className="text-xs text-muted tabular-nums">
                      {fmt(liveInSeder)} / {fmt(seder.tractates.length)}
                    </span>
                  </div>
                  <ul className="divide-y divide-rule/70 px-3.5 py-1">
                    {seder.tractates.map((tr) => {
                      const isLive = Boolean(tr.catalogId && liveIds.has(tr.catalogId));
                      const onlyLabel = tr.talmuds === 'both' ? null : t.updatesTalmudOnly[tr.talmuds];
                      return (
                        <li key={tr.key} className="flex items-center justify-between gap-2 py-2 text-sm">
                          <div className="flex min-w-0 items-center gap-2.5">
                            {isLive ? (
                              <span
                                aria-label={t.updatesStatusDone}
                                className="grid h-4 w-4 shrink-0 place-items-center rounded border border-ink bg-ink text-[10px] font-semibold leading-none text-white"
                              >
                                ✓
                              </span>
                            ) : (
                              <span
                                aria-label={t.updatesStatusPlanned}
                                className="grid h-4 w-4 shrink-0 place-items-center rounded border border-rule bg-white text-[10px] leading-none text-muted"
                              >
                                <span aria-hidden className="sr-only">
                                  ☐
                                </span>
                              </span>
                            )}
                            {isLive && tr.catalogId ? (
                              (() => {
                                const def = defaultSectionForTractate(tr.catalogId);
                                return (
                                  <a
                                    href={`/${def.talmud}/${tr.catalogId}/${def.sectionId}`}
                                    onClick={(e) => handleTractateClick(e, tr.catalogId!)}
                                    className="inline-flex min-w-0 items-baseline gap-1.5 font-medium text-ink underline decoration-rule underline-offset-4 hover:decoration-ink"
                                  >
                                    <span className={he ? 'font-hebrew text-base' : ''}>{he ? tr.he : tr.en}</span>
                                    {!he && (
                                      <span dir="rtl" lang="he" className="font-hebrew text-sm font-normal text-muted">
                                        {tr.he}
                                      </span>
                                    )}
                                  </a>
                                );
                              })()
                            ) : (
                              <span className="inline-flex min-w-0 items-baseline gap-1.5 text-muted">
                                <span className={he ? 'font-hebrew text-base' : ''}>{he ? tr.he : tr.en}</span>
                                {!he && (
                                  <span dir="rtl" lang="he" className="font-hebrew text-sm text-muted/80">
                                    {tr.he}
                                  </span>
                                )}
                              </span>
                            )}
                          </div>
                          {onlyLabel && <span className="shrink-0 text-[11px] text-muted">{onlyLabel}</span>}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        </section>

        {/* Section 4: Reader Features Checklist */}
        <section aria-labelledby="updates-features" className="mt-10">
          <SectionHeading id="updates-features" title={t.updatesSectionFeatures} hebrew={he} />
          <ul className="divide-y divide-rule border-y border-rule">
            {featureChecklist.map((feat) => (
              <li key={feat.key} className="flex items-start gap-3 py-3">
                <StatusMark status={feat.status} label={statusLabel(feat.status)} />
                <span className={`text-sm leading-relaxed ${feat.status === 'planned' ? 'text-muted' : 'text-ink'}`}>{feat.label}</span>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer dir={dir} lang={lang} className="shrink-0 border-t border-rule px-4 py-5 text-center text-xs text-muted">
        {t.courtesyOf}{' '}
        <a href="https://www.sefaria.org" target="_blank" rel="noopener noreferrer" className="underline decoration-rule underline-offset-4 hover:text-ink">
          {t.sefaria}
        </a>
        . ·{' '}
        <button type="button" onClick={onOpenAbout} className="underline decoration-rule underline-offset-4 hover:text-ink">
          {t.aboutLink}
        </button>
      </footer>
    </div>
  );
}
