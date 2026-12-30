// About at /about: what the site does, where its parallels come from, and the full sources and licenses (D-047).
// Every string is in i18n.ts. Counts, editions and the snapshot date come from coverage.json and manifest.json: the
// "Read so far" column uses the same numbers as /updates (indexProgress.ts).

import { Fragment, type ReactNode, useId } from 'react';

import { FILTERABLE, LEGEND_GLYPHS } from '../app/categories';
import { editionWithLicense, joinedEditionTitle, joinedLicense } from '../app/editions';
import { CONTACT_EMAIL, useI18n } from '../app/i18n';
import { COMMENTARY_ROWS, indexProgress } from '../app/indexProgress';
import { TOTAL_SHAS_TRACTATES } from '../app/shasCatalog';
import type { CoverageReport, DataManifest } from '../core/types';
import { CategoryBadge } from './CategoryBadge';
import { SiteLink } from './SiteHeader';
import { SitePageFrame, type SitePageProps, sectionHeadingClass } from './SitePageFrame';

const SEFARIA_USAGE_URL = 'https://developers.sefaria.org/docs/usage-of-our-name-and-logo';

/** Only links come from these two commentaries, so they have no entry in the data manifest. */
const TOSEFTA_KIFSHUTAH_EDITION = 'Third Augmented Edition, JTS 2001';
const MAREH_HAPANIM_EDITION = 'Piotrków, 1898–1900';

const DASH = '—';
const linkClass = 'font-medium text-ink underline decoration-rule underline-offset-4 transition-colors hover:decoration-ink-soft';
const bodyClass = 'max-w-[680px] text-[15px] leading-[1.65]';
const noteClass = 'max-w-[680px] text-sm leading-[1.65] text-ink-soft';

/** Official edition / license identifiers: always English, always LTR, even inside Hebrew prose. */
const Id = ({ children }: { children: ReactNode }) => (
  <bdi dir="ltr" lang="en">
    {children}
  </bdi>
);

/** Text with *emphasis*, for the names of books. */
const Emphasis = ({ text }: { text: string }) => (
  <>
    {text.split('*').map((part, i) => (i % 2 ? <em key={i}>{part}</em> : <Fragment key={i}>{part}</Fragment>))}
  </>
);

/** One row of the page: a rule above, the heading on its own column, the content beside it (below it on phones). */
function Section({ title, children }: { title: string; children: ReactNode }) {
  const { lang } = useI18n();
  const id = useId();
  return (
    <section aria-labelledby={id} className="grid gap-x-12 gap-y-4 border-t border-rule py-8 md:grid-cols-[minmax(0,252px)_minmax(0,820px)]">
      <h2 id={id} className={`${sectionHeadingClass(lang === 'he')} ${lang === 'he' ? '' : 'pt-1'}`}>
        {title}
      </h2>
      <div className="flex min-w-0 flex-col gap-4">{children}</div>
    </section>
  );
}

function Point({ title, text }: { title: string; text: string }) {
  return (
    <div className="flex flex-col gap-1">
      <h3 className="text-[15px] font-semibold leading-[22px] text-ink">{title}</h3>
      <p className={`${bodyClass} text-ink-soft`}>
        <Emphasis text={text} />
      </p>
    </div>
  );
}

/** Same look as the tables of /updates. On a phone it scrolls sideways inside its own box. */
function Table({ columns, widths, rows }: { columns: readonly string[]; widths: readonly string[]; rows: { key: string; cells: readonly ReactNode[] }[] }) {
  return (
    <div className="overflow-x-auto rounded-md border border-rule bg-white">
      <table className="w-full min-w-[560px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-rule bg-chrome text-xs text-muted">
            {columns.map((c, i) => (
              <th key={c} scope="col" className={`px-3.5 py-2 text-start font-medium ${widths[i]}`}>
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-rule/70">
          {rows.map(({ key, cells: [head, ...cells] }) => (
            <tr key={key}>
              <th scope="row" className="px-3.5 py-2 text-start align-top font-medium text-ink">
                {head}
              </th>
              {cells.map((c, i) => (
                <td key={i} className="px-3.5 py-2 align-top text-ink-soft">
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function AboutPage({
  manifest,
  coverage,
  onOpenPage,
  onSetUiLang,
}: SitePageProps & { manifest: DataManifest | undefined; coverage: CoverageReport | null | undefined }) {
  const { t, lang, dir } = useI18n();
  const a = t.aboutPage;
  const progress = indexProgress(coverage);
  const arrow = dir === 'rtl' ? '←' : '→';
  const book = (name: string) => (lang === 'he' ? name : <em>{name}</em>);
  const commentaries = a.readTractates(COMMENTARY_ROWS.length);
  const companions = Object.entries(manifest?.usedCompanionEditions ?? {});
  const pageLink = (page: 'updates' | 'connections', label: string) => (
    <SiteLink page={page} onOpenPage={onOpenPage} className={linkClass}>
      {label}
    </SiteLink>
  );

  return (
    <SitePageFrame current="about" title={t.aboutTitle} subtitle={a.subtitle} onOpenPage={onOpenPage} onSetUiLang={onSetUiLang}>
      <div className="mt-7">
        <Section title={a.whatTitle}>
          <div className="grid gap-x-8 gap-y-5 sm:grid-cols-3">
            {a.features.map((f) => (
              <Point key={f.title} title={f.title} text={f.text} />
            ))}
          </div>
          <div className="mt-2 grid gap-px overflow-hidden rounded-md border border-rule bg-rule sm:grid-cols-2">
            {FILTERABLE.map((category) => (
              <div key={category} className="flex gap-3 bg-white px-4 py-3.5">
                {/* As wide as two badges in every cell, so the texts line up beside one letter or two. */}
                <div className="flex w-14 shrink-0 justify-center gap-1" data-legend={category}>
                  {LEGEND_GLYPHS[category].map((glyph) => (
                    <CategoryBadge key={glyph} category={category} glyph={glyph} size={26} />
                  ))}
                </div>
                <div className="text-sm">
                  <h3 className="font-semibold text-ink">{t.updatesCategoryName[category]}</h3>
                  <p className="mt-0.5 text-ink-soft">{a.categoryNote[category]}</p>
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section title={a.referencesTitle}>
          <p className="max-w-[680px] text-[17px] leading-[1.65]">{a.references}</p>
        </Section>

        <Section title={a.coverageTitle}>
          <p className={bodyClass}>
            {a.coverageOpen(progress.live, TOTAL_SHAS_TRACTATES)} {a.coverageSee[0]}
            {pageLink('updates', t.navUpdates)}
            {a.coverageSee[1]}
            {pageLink('connections', t.navConnections)}
            {a.coverageSee[2]}
          </p>
        </Section>

        <Section title={a.howTitle}>
          <Point title={a.startTitle} text={a.start} />
          <Point title={a.indicesTitle} text={a.indices} />
          <Table
            columns={[a.colIndex, a.colAuthor, a.colRead]}
            widths={['w-[30%]', 'w-[40%]', 'w-[30%]']}
            rows={[
              { key: 'mesorat-hashas', cells: [book(t.updatesColMesorat), '', coverage ? a.readBavli(progress.mesorat.read, progress.mesorat.of) : DASH] },
              {
                key: 'yefeh-einayim',
                cells: [
                  book(t.updatesColYe),
                  a.yellin,
                  coverage
                    ? progress.yefehEinayim.length <= 3
                      ? a.readNames(progress.yefehEinayim.map((id) => t.tractateName[id]))
                      : a.readTractates(progress.yefehEinayim.length)
                    : DASH,
                ],
              },
              {
                key: 'tosefta-kifshutah',
                cells: [book(t.updatesColTk), a.lieberman, coverage ? a.readPublished(progress.toseftaKifshutah.read, progress.toseftaKifshutah.of) : DASH],
              },
              { key: 'mareh-hapanim', cells: [book(t.updatesColMareh), <Emphasis key="author" text={a.margolies} />, commentaries] },
              { key: 'guggenheimer', cells: [a.guggenheimerNotes, a.guggenheimer, commentaries] },
            ]}
          />
          <Point title={a.alignTitle} text={a.align} />
        </Section>

        <Section title={a.aheadTitle}>
          <p className={bodyClass}>{a.ahead}</p>
          <div className="flex flex-wrap gap-x-7 gap-y-2 text-[15px]">
            {(
              [
                ['updates', a.roadmapLink],
                ['connections', a.mapLink],
              ] as const
            ).map(([page, label]) => (
              <SiteLink key={page} page={page} onOpenPage={onOpenPage} className={linkClass}>
                {label} <span aria-hidden>{arrow}</span>
              </SiteLink>
            ))}
          </div>
        </Section>

        <Section title={t.sourcesAndLicenses}>
          <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
            <p className="min-w-0 max-w-[640px] flex-[1_1_280px] text-[15px] leading-[1.65]">{t.independentProject}</p>
            <a href="https://www.sefaria.org" target="_blank" rel="noopener noreferrer" className="shrink-0 transition-opacity hover:opacity-90">
              <img src="/assets/sefaria-badge.png" alt={t.sefariaBadgeAlt} width={139} height={72} className="h-[72px] w-[139px]" />
            </a>
          </div>
          <Table
            columns={[a.colText, a.colEdition, a.colLicense]}
            widths={['w-[23%]', 'w-[50%]', 'w-[27%]']}
            rows={[
              ...(['bavli', 'yerushalmi'] as const).map((talmud) => {
                const e = manifest?.editions[talmud];
                return {
                  key: talmud,
                  cells: [
                    t.licenseTalmud[talmud],
                    e ? <Id key="edition">{joinedEditionTitle(e.he, e.en)}</Id> : DASH,
                    <Fragment key="license">
                      {e ? <Id>{joinedLicense(e.he, e.en)}</Id> : DASH}
                      {talmud === 'bavli' && <strong className="block font-semibold">{t.nonCommercial}</strong>}
                    </Fragment>,
                  ],
                };
              }),
              { key: 'tosefta-kifshutah', cells: [book(t.updatesColTk), <Id key="edition">{TOSEFTA_KIFSHUTAH_EDITION}</Id>, <Id key="license">CC-BY</Id>] },
              { key: 'mareh-hapanim', cells: [book(t.updatesColMareh), <Id key="edition">{MAREH_HAPANIM_EDITION}</Id>, a.publicDomain] },
            ]}
          />
          {companions.length > 0 && (
            <details className="rounded-md border border-rule text-sm">
              <summary className="cursor-pointer select-none px-3.5 py-3 font-medium text-ink">{t.companionEditions(companions.length)}</summary>
              <ul className="space-y-1.5 px-3.5 pb-3.5 text-ink-soft [overflow-wrap:anywhere]">
                {companions.map(([collection, info]) => (
                  <li key={collection}>
                    <span className="text-ink">
                      <Id>{collection}</Id>:
                    </span>{' '}
                    <Id>{[...info.hebrewEditions, ...info.englishEditions].map(editionWithLicense).join('; ')}</Id>
                  </li>
                ))}
              </ul>
            </details>
          )}
          <p className={noteClass}>{a.commentariesNote}</p>
          <p className={noteClass}>
            {t.linksModifiedNotice}{' '}
            <a href={SEFARIA_USAGE_URL} target="_blank" rel="noopener noreferrer" className={linkClass}>
              {t.sefariaUsagePolicy}
            </a>
            .{manifest && ` ${t.snapshotExported(manifest.snapshot.exportedAt.slice(0, 10))}`}
          </p>
        </Section>

        <Section title={t.contactTitle}>
          <p className={bodyClass}>
            {t.contactLead}
            {lang === 'he' ? '' : ' '}
            {/* The address is an LTR island, so it never reverses inside Hebrew text. */}
            <a href={`mailto:${CONTACT_EMAIL}`} dir="ltr" lang="en" className={`${linkClass} [unicode-bidi:isolate]`}>
              {CONTACT_EMAIL}
            </a>
            {lang === 'he' ? '' : '.'}
          </p>
        </Section>
      </div>
    </SitePageFrame>
  );
}
