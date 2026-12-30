// @vitest-environment jsdom
// The pages around the reader: one header and one footer on `/`, /connections, /updates and /about, and the About page
// itself, whose numbers, editions and dates come from the same data as /updates and the reader.

import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { App } from '../src/App';
import { DataProvider } from '../src/app/DataProvider';
import { editionWithLicense, joinedEditionTitle } from '../src/app/editions';
import { COMMENTARY_ROWS } from '../src/app/indexProgress';
import { STORAGE_KEYS } from '../src/app/preferences';
import { StaticJsonRepository } from '../src/core/repositories/staticJsonRepository';
import type { CoverageReport, DataManifest, Edition } from '../src/core/types';
import { builtFiles, inMemoryLoader } from './helpers/inMemoryData';

const PAGES = ['/', '/connections', '/updates', '/about'] as const;
const manifest = (): DataManifest => JSON.parse(builtFiles().get('manifest.json')!);
const coverage = (): CoverageReport => JSON.parse(builtFiles().get('coverage.json')!);
const path = () => window.location.pathname + window.location.search;
const region = (name: string) => screen.getByRole('region', { name });
const rows = (el: HTMLElement) =>
  within(el)
    .getAllByRole('row')
    .map((r) => [...r.querySelectorAll('th, td')].map((c) => c.textContent));

function open(url: string, lang: 'en' | 'he' = 'en', edit?: (file: string, data: unknown) => unknown) {
  window.localStorage.setItem(STORAGE_KEYS.uiLang, JSON.stringify(lang));
  window.history.replaceState(null, '', url);
  const base = inMemoryLoader();
  const loader = vi.fn(async (file: string) => (edit ? edit(file, structuredClone(await base(file))) : base(file)));
  render(
    <DataProvider repo={new StaticJsonRepository(loader)}>
      <App />
    </DataProvider>,
  );
  return loader;
}

beforeAll(() => {
  builtFiles();
});
beforeEach(() => window.localStorage.clear());
afterEach(() => cleanup());

describe('Site header and footer', () => {
  it.each(['en', 'he'] as const)('are the same on all four pages, apart from the mark on the current page (%s)', (lang) => {
    const bars = PAGES.map((url) => {
      open(url, lang);
      const header = screen.getByRole('banner');
      const current = [...header.querySelectorAll('[aria-current]')];
      expect(current.map((a) => [a.getAttribute('href'), a.getAttribute('aria-current')])).toEqual(url === '/' ? [] : [[url, 'page']]);
      // Only color and underline mark it: the classes that could change a width are the same as on the other links
      const size = (a: Element) => a.className.split(' ').filter((c) => !/^(text-white|text-\[#|decoration-(white|transparent))/.test(c)).join(' ');
      const links = [...header.querySelectorAll('nav a')];
      expect(new Set(links.map(size)).size).toBe(1);
      const bar = links.map((a) => [a.textContent, a.getAttribute('href')]);
      const footer = screen.getByRole('contentinfo').outerHTML;
      const home = header.querySelector('a')!;
      expect(home.getAttribute('href')).toBe('/');
      expect(header.querySelector('h1')).toBeNull();
      expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
      expect(within(header).getAllByRole('button')).toHaveLength(2);
      cleanup();
      return JSON.stringify([bar, home.textContent, footer]);
    });
    expect(new Set(bars).size).toBe(1);
    expect(JSON.parse(bars[0]!)[0]).toEqual(
      lang === 'en'
        ? [['Connections', '/connections'], ['Updates', '/updates'], ['About', '/about']]
        : [['קשרים', '/connections'], ['עדכונים', '/updates'], ['אודות', '/about']],
    );
  });

  it('moves between the pages without a reload, starts each at its top, and adds no history entry for the open page', async () => {
    open('/');
    const top = vi.spyOn(window, 'scrollTo');
    const go = (name: string) => fireEvent.click(within(screen.getByRole('banner')).getByRole('link', { name }));
    const length = window.history.length;
    for (const [name, url] of [['About', '/about'], ['Updates', '/updates'], ['Connections', '/connections'], ['Connections', '/connections']] as const) {
      go(name);
      await waitFor(() => expect(path()).toBe(url));
      expect(top).toHaveBeenLastCalledWith(0, 0);
    }
    expect(window.history.length).toBe(length + 3);
    top.mockRestore();
  });
});

describe('About page', () => {
  it('opens on a direct load, normalizes /about/, and loads only the manifest and the coverage', async () => {
    const loader = open('/about/');
    await waitFor(() => expect(path()).toBe('/about'));
    expect(screen.getByRole('heading', { level: 1, name: 'About Bein haTalmudim' })).toBeTruthy();
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual([
      'What it does',
      'References only',
      'Coverage',
      'How we find parallels',
      'Where we are heading',
      'Sources and licenses',
      'Contact',
    ]);
    await waitFor(() => expect(loader).toHaveBeenCalledTimes(2));
    expect(loader.mock.calls.map((c) => c[0]).sort()).toEqual(['coverage.json', 'manifest.json']);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it.each([['/about', 'en'], ['/about', 'he'], ['/updates', 'en'], ['/updates', 'he']] as const)('shows every letter of each category in its legend, with both Talmuds side by side (%s, %s)', (page, lang) => {
    open(page, lang);
    const cells = [...document.querySelectorAll('[data-legend]')];
    expect(cells.map((c) => [c.getAttribute('data-legend'), [...c.querySelectorAll('svg text')].map((x) => x.textContent)])).toEqual([
      ['shared-mishnah', ['מ']],
      ['direct-talmud', ['ב', 'י']],
      ['tosefta', ['ת']],
      ['midrash', ['מד']],
    ]);
    const talmud = [...cells[1]!.querySelectorAll('svg')];
    expect(new Set(talmud.map((s) => s.querySelector('rect')!.outerHTML)).size).toBe(1);
    expect(new Set(talmud.map((s) => s.getAttribute('width'))).size).toBe(1);
    // Each letter is centred by its own ink: the short yod sits on a lower baseline than the bet, and two letters are set smaller.
    const y = (i: number, n = 0) => Number(cells[i]!.querySelectorAll('svg text')[n]!.getAttribute('y'));
    expect([y(0), y(1), y(1, 1), y(2), y(3)]).toEqual([20.9, 20.9, 23.1, 20.9, 19.6]);
  });

  it('counts the tractates of each index from the data of /updates', async () => {
    open('/updates');
    await waitFor(() => expect(screen.getByRole('main').textContent).toContain('33 / 33'));
    const read = rows(region('Commentaries read in full')).length - 1;
    cleanup();

    open('/about');
    await waitFor(() => expect(region('How we find parallels').textContent).toContain('All 37 Bavli tractates'));
    expect(rows(region('How we find parallels'))).toEqual([
      ['Index', 'Author', 'Read so far'],
      ['Mesoret HaShas', '', 'All 37 Bavli tractates'],
      ['Yefeh Einayim', 'R’ Aryeh Leib Yellin', 'Berakhot and Shabbat'],
      ['Tosefta Kifshutah', 'R’ Saul Lieberman', 'All 33 published tractates'],
      ['Mareh HaPanim', 'R’ Moshe Margolies, author of Pnei Moshe', `${read} tractates`],
      ['Notes on the Yerushalmi', 'Heinrich Guggenheimer', `${read} tractates`],
    ]);
    expect(region('Coverage').textContent).toContain('All 48 tractates of Shas are open. See Updates for progress by Seder and source, and Connections for how the books link to each other.');
  });

  it('follows the data when it changes, with no text to edit', async () => {
    open('/about', 'en', (file, data) => {
      if (file !== 'coverage.json') return data;
      const c = data as CoverageReport;
      c.totals.bySource.mesoratHashas.tractates = 36;
      c.tractates.find((tr) => tr.id === 'eruvin')!.sources.yefehEinayim.progress = { status: 'complete', pages: '2a-105a' };
      return c;
    });
    await waitFor(() => expect(region('How we find parallels').textContent).toContain('36 of 37 Bavli tractates'));
    expect(region('How we find parallels').textContent).toContain('Berakhot, Shabbat and Eruvin');
    expect(coverage().totals.bySource.mesoratHashas.tractates).toBe(37);
  });

  it('credits Sefaria, says the site is independent, and lists every edition with its license (D-010, D-018, D-047)', async () => {
    const m = manifest();
    open('/about');
    const lic = region('Sources and licenses');
    await waitFor(() => expect(lic.textContent).toContain('William Davidson'));
    const badge = within(lic).getByAltText('Powered by Sefaria');
    expect(badge.getAttribute('src')).toBe('/assets/sefaria-badge.png');
    expect(badge.closest('a')?.getAttribute('href')).toBe('https://www.sefaria.org');
    expect(rows(lic)).toEqual([
      ['Text', 'Edition', 'License'],
      ['Talmud Bavli', 'William Davidson Edition: Vocalized Aramaic, and English', 'CC-BY-NCNon-commercial use only'],
      ['Talmud Yerushalmi', 'The Jerusalem Talmud, edition, translation and commentary by Heinrich W. Guggenheimer. Berlin, De Gruyter, 1999–2015', 'CC-BY'],
      ['Tosefta Kifshutah', 'Third Augmented Edition, JTS 2001', 'CC-BY'],
      ['Mareh HaPanim', 'Piotrków, 1898–1900', 'Public domain'],
    ]);
    for (const text of [
      'Bein haTalmudim is an independent project powered by Sefaria data and APIs. It is not built by, endorsed by, or affiliated with Sefaria.',
      'reproduce none of their commentary',
      'Live tractates request these same Talmud editions from the Sefaria API',
      'Individual editions carry their own licenses',
      'CC-BY links data has been modified',
      `Snapshot exported ${m.snapshot.exportedAt.slice(0, 10)}.`,
    ])
      expect(lic.textContent).toContain(text);
    expect(within(lic).getByRole('link', { name: 'Sefaria Name & Logo Usage Guidelines' }).getAttribute('href')).toBe(
      'https://developers.sefaria.org/docs/usage-of-our-name-and-logo',
    );
    expect(lic.textContent).not.toMatch(/unknown/i);
    expect(lic.textContent).not.toMatch(/Otzar Midrashim/);

    const all = Object.entries(m.usedCompanionEditions);
    expect(all.length).toBe(71);
    expect(within(lic).getByText(`Tosefta & Midrash editions (${all.length})`).closest('details')).toBeTruthy();
    expect([...lic.querySelectorAll('details li')].map((li) => li.textContent)).toEqual(
      all.map(([name, info]) => `${name}: ${[...info.hebrewEditions, ...info.englishEditions].map(editionWithLicense).join('; ')}`),
    );
  });

  it('is in Hebrew from right to left, with no Latin letters but the official editions, licenses and the address', async () => {
    open('/about', 'he');
    await waitFor(() => expect(screen.getByRole('main').textContent).toContain('כל 37 מסכתות הבבלי'));
    const main = screen.getByRole('main');
    expect(main.getAttribute('dir')).toBe('rtl');
    expect(main.getAttribute('lang')).toBe('he');
    expect(rows(region('איך אנו מאתרים מקבילות')).map((r) => r[2])).toEqual([
      'נקרא עד כה',
      'כל 37 מסכתות הבבלי',
      'ברכות ושבת',
      'כל 33 המסכתות שיצאו לאור',
      `${COMMENTARY_ROWS.length} מסכתות`,
      `${COMMENTARY_ROWS.length} מסכתות`,
    ]);
    const lic = region('מקורות ורישיונות');
    expect(lic.querySelectorAll('details li')).toHaveLength(71);
    expect(within(lic).getByAltText('מופעל באמצעות ספריא')).toBeTruthy();
    const ids = [...main.querySelectorAll('[lang="en"]')];
    expect(ids.every((e) => e.getAttribute('dir') === 'ltr')).toBe(true);
    ids.forEach((e) => e.remove());
    expect(main.textContent).not.toMatch(/[A-Za-z]/);
    expect(screen.getByRole('banner').textContent!.replace(/E$/, '')).not.toMatch(/[A-Za-z]/);
  });

  it.each([
    ['en', 'Contact', 'Questions, feedback, or corrections? Email'],
    ['he', 'יצירת קשר', 'שאלות, הערות או תיקונים? כתבו ל־'],
  ] as const)('gives the contact address as a link that never reverses (%s)', (lang, heading, lead) => {
    open('/about', lang);
    const contact = region(heading);
    expect(contact.textContent).toContain(lead);
    const link = within(contact).getByRole('link', { name: 'natefein@gmail.com' });
    expect(link.getAttribute('href')).toBe('mailto:natefein@gmail.com');
    expect(link.getAttribute('dir')).toBe('ltr');
    expect(link.getAttribute('lang')).toBe('en');
  });
});

describe('Edition titles', () => {
  const e = (versionTitle: string): Edition => ({ versionTitle, license: 'CC-BY' });
  it('joins the titles of two editions only where they agree', () => {
    expect(joinedEditionTitle(e('A - Hebrew'), e('A - English'))).toBe('A: Hebrew, and English');
    expect(joinedEditionTitle(e('The Book, text by X, 1999-2015'), e('The Book, notes by X, 1999-2015'))).toBe('The Book, text, notes by X, 1999–2015');
    expect(joinedEditionTitle(e('Same'), e('Same'))).toBe('Same');
    expect(joinedEditionTitle(e('One'), e('Two'))).toBe('One; Two');
    expect(joinedEditionTitle(e('The Book'), e('The Book revised'))).toBe('The Book; The Book revised');
  });
});
