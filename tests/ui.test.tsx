// @vitest-environment jsdom
// Milestone 3 UI tests, written against SPEC.md requirements (rendered with the real data layer
// over an in-memory build of raw/, so they never depend on public/data on disk).

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { App } from '../src/App';
import { DataProvider } from '../src/app/DataProvider';
import { STORAGE_KEYS } from '../src/app/preferences';
import { tractatesForTalmud } from '../src/app/tractates';
import { captureAnchor, restoreAnchor } from '../src/app/scrollAnchor';
import { DEFAULT_LOCATION, formatLocation, parseLocation } from '../src/app/urlState';
import { AboutDialog } from '../src/components/AboutDialog';
import { SafeDiffHtml, SafeHtml, plainTextOf, sanitize } from '../src/components/SafeHtml';
import { SegmentRow, TRANSLATION_UNAVAILABLE } from '../src/components/SegmentRow';
import { SectionNotes } from '../src/components/SectionNotes';
import { HybridTextRepository } from '../src/core/repositories/hybridTextRepository';
import { StaticJsonRepository } from '../src/core/repositories/staticJsonRepository';
import type { CoverageReport, DataManifest, Segment } from '../src/core/types';
import { MemoryLiveCache, SefariaLiveClient } from '../src/lib/sefariaLiveClient';
import { builtFiles, inMemoryLoader } from './helpers/inMemoryData';

const manifest = (): DataManifest => JSON.parse(builtFiles().get('manifest.json')!);

function renderAt(url: string) {
  window.history.replaceState(null, '', url);
  const repo = new StaticJsonRepository(inMemoryLoader());
  return render(
    <DataProvider repo={repo}>
      <App />
    </DataProvider>,
  );
}

const path = () => window.location.pathname + window.location.search;
const primary = () => screen.getByRole('main', { name: 'Primary text' });

beforeAll(() => {
  builtFiles();
});
beforeEach(() => {
  window.localStorage.clear();
  (globalThis as { __desktop?: boolean }).__desktop = true;
});
afterEach(() => cleanup());

// ---------------------------------------------------------------- sanitizing (CLAUDE.md §5)
describe('SafeHtml', () => {
  it('keeps only b, i, em, strong, br and strips every attribute', () => {
    const out = sanitize('<b onclick="x()">a</b><i>b</i><em>c</em><strong>d</strong><br><span style="color:red">e</span><script>alert(1)</script><a href="javascript:x">f</a><img src=x onerror=y>');
    expect(out).toBe('<b>a</b><i>b</i><em>c</em><strong>d</strong><br>ef');
  });

  it('never renders a script or link element', () => {
    const { container } = render(<SafeHtml html={'<sup class="footnote">1</sup><script>x</script><a href="https://x">y</a>'} />);
    expect(container.querySelector('script, a, sup, [class]')).toBeNull();
  });
});

// ---------------------------------------------------------------- segment rows (D-002, D-015)
describe('SegmentRow', () => {
  const text: Segment = { index: 3, id: 'Berakhot 2a:3', he: 'מֵאֵימָתַי', en: 'From when', kind: 'text', isMishnah: false } as Segment;

  it('marks Hebrew with dir="rtl" lang="he" and stacks English below in bilingual mode', () => {
    const { container } = render(<SegmentRow segment={text} mode="bilingual" />);
    const he = container.querySelector('[lang="he"]')!;
    expect(he.getAttribute('dir')).toBe('rtl');
    expect(he.textContent).toBe('מֵאֵימָתַי');
    expect(screen.getByText('From when')).toBeTruthy();
    expect(he.compareDocumentPosition(screen.getByText('From when')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('hides English in Hebrew-only mode', () => {
    render(<SegmentRow segment={text} mode="hebrew" />);
    expect(screen.queryByText('From when')).toBeNull();
  });

  it('labels a genuinely missing translation, but renders the hadran as a quiet divider', () => {
    const missing = { ...text, en: '' } as Segment;
    const { unmount } = render(<SegmentRow segment={missing} mode="bilingual" />);
    expect(screen.getByText(TRANSLATION_UNAVAILABLE)).toBeTruthy();
    unmount();

    const hadran = { ...text, en: '', kind: 'hadran', he: 'הדרן עלך מאימתי' } as Segment;
    render(<SegmentRow segment={hadran} mode="bilingual" />);
    expect(screen.getByRole('separator', { name: 'End of chapter' })).toBeTruthy();
    expect(screen.queryByText(TRANSLATION_UNAVAILABLE)).toBeNull();
  });

  it('never renders bold tags in Hebrew text (with or without Diff), while preserving bold in English translations', () => {
    const boldSeg: Segment = {
      index: 1,
      id: 'Berakhot 2a:1',
      he: '<b>מַתְנִי׳</b> <strong>מֵאֵימָתַי</strong> קוֹרִין',
      en: '<strong>MISHNA:</strong> <b>From when</b> does one recite',
      kind: 'text',
      isMishnah: true,
    };

    const { container, rerender } = render(<SegmentRow segment={boldSeg} mode="bilingual" />);
    const he = container.querySelector('[lang="he"]')!;
    const en = container.querySelector('[lang="en"]')!;
    expect(he.querySelector('b, strong')).toBeNull();
    expect(he.textContent).toBe('מַתְנִי׳ מֵאֵימָתַי קוֹרִין');
    expect(en.querySelector('strong')?.textContent).toBe('MISHNA:');
    expect(en.querySelector('b')?.textContent).toBe('From when');

    // Diff highlights still work cleanly with bold stripped from Hebrew
    rerender(<SegmentRow segment={boldSeg} mode="bilingual" heUnique={[false, true, false]} />);
    const heDiff = container.querySelector('[lang="he"]')!;
    expect(heDiff.querySelector('b, strong')).toBeNull();
    expect(heDiff.querySelector('[data-diff="unique"]')?.textContent).toBe('מֵאֵימָתַי');
  });
});

// ---------------------------------------------------------------- URL state (D-009, D-028)
describe('URL state', () => {
  it('round-trips every reader parameter in canonical 3-segment form and supports legacy 2-segment Berakhot routes', () => {
    const loc = parseLocation('/yerushalmi/berakhot/1:1', '?span=1-5&parallel=p-y-1.1.1--b-2a.1_5&cat=shared-mishnah&highlight=3&compare=Shabbat+2a')!;
    expect(loc).toEqual({
      talmud: 'yerushalmi',
      tractate: 'berakhot',
      sectionId: '1:1',
      span: [1, 5],
      parallel: 'p-y-1.1.1--b-2a.1_5',
      cat: 'shared-mishnah',
      highlight: [3, 3],
      compare: 'Shabbat 2a',
    });
    expect(formatLocation(loc)).toBe(
      '/yerushalmi/berakhot/1:1?span=1-5&parallel=p-y-1.1.1--b-2a.1_5&cat=shared-mishnah&highlight=3&compare=Shabbat+2a',
    );
    expect(formatLocation(DEFAULT_LOCATION)).toBe('/bavli/berakhot/2a');

    // Legacy 2-segment URLs parse to Berakhot
    expect(parseLocation('/bavli/2a', '')).toEqual(DEFAULT_LOCATION);
    expect(parseLocation('/yerushalmi/1:1', '?span=1-5')).toMatchObject({
      talmud: 'yerushalmi',
      tractate: 'berakhot',
      sectionId: '1:1',
      span: [1, 5],
    });
  });

  it('rejects malformed paths and unknown tractates, and ignores malformed parameters', () => {
    expect(parseLocation('/bavli/1:1', '')).toBeNull();
    expect(parseLocation('/yerushalmi/2a', '')).toBeNull();
    expect(parseLocation('/mishnah/1:1', '')).toBeNull();
    expect(parseLocation('/bavli/unknown/2a', '')).toBeNull();
    const loc = parseLocation('/bavli/shabbat/2a', '?span=5-2&cat=commentary&highlight=x')!;
    expect(loc.tractate).toBe('shabbat');
    expect(loc.span).toBeNull();
    expect(loc.cat).toBeNull();
    expect(loc.highlight).toBeNull();
  });
});

// ---------------------------------------------------------------- scroll anchoring (SPEC §6)
describe('scroll anchor', () => {
  it('puts the first visible line back at the same offset after a reflow', () => {
    const box = document.createElement('div');
    box.innerHTML = '<div data-anchor="a"></div><div data-anchor="b"></div>';
    document.body.appendChild(box);
    const [a, b] = Array.from(box.children) as HTMLElement[];
    let bTop = 40;
    const rect = (top: number, h: number) => ({ top, bottom: top + h, left: 0, right: 0, width: 0, height: h, x: 0, y: top, toJSON() {} });
    box.getBoundingClientRect = () => rect(0, 500);
    a!.getBoundingClientRect = () => rect(bTop - 100 - box.scrollTop, 100);
    b!.getBoundingClientRect = () => rect(bTop - box.scrollTop, 100);

    const anchor = captureAnchor(box);
    expect(anchor).toEqual({ id: 'a', offset: -60 });
    bTop = 240; // English lines removed/added above: everything shifts down 200px
    restoreAnchor(box, anchor);
    expect(box.scrollTop).toBe(200);
    box.remove();
  });
});

// ---------------------------------------------------------------- attribution (D-010, D-018, D-047: in About, not a page footer)
describe('Sources and licenses in About (D-047)', () => {
  it('credits Sefaria, renders the local badge, discloses non-affiliation, CC-BY link modifications, edition licenses, and the itemised CC-BY-NC William Davidson edition', () => {
    const m = manifest();
    render(<AboutDialog open onClose={() => {}} manifest={m} />);
    const d = screen.getByRole('dialog', { name: 'About Bein haTalmudim' });
    const badge = within(d).getByAltText('Powered by Sefaria') as HTMLImageElement;
    expect(badge.getAttribute('src')).toBe('/assets/sefaria-badge.png');
    expect(badge.closest('a')?.getAttribute('href')).toBe('https://www.sefaria.org');
    expect(d.textContent).toContain('independent project powered by Sefaria data and APIs');
    expect(d.textContent).toContain('not built by, endorsed by, or affiliated with Sefaria');
    expect(d.textContent).toContain('CC-BY links data has been modified');
    expect(d.textContent).toContain('Individual text editions carry their own licenses');
    expect(d.textContent).toContain('Full sources and licenses are listed below.');
    expect(d.textContent).not.toContain('bottom of every page');
    expect(within(d).getByRole('link', { name: 'Sefaria Name & Logo Usage Guidelines' }).getAttribute('href')).toBe(
      'https://developers.sefaria.org/docs/usage-of-our-name-and-logo',
    );
    const lic = within(d).getByRole('region', { name: 'Sources and licenses' });
    expect(lic.textContent).toContain('Talmud Bavli: William Davidson Edition - Vocalized Aramaic (CC-BY-NC); William Davidson Edition - English (CC-BY-NC). Non-commercial use only.');
    expect(lic.textContent).toContain('Talmud Yerushalmi:');
    expect(lic.textContent).toContain('Guggenheimer');
    expect(lic.textContent).toContain('(CC-BY)');
    // D-081: the two CC-BY commentaries, by their exact edition titles. D-085: and Mareh HaPanim, in the public domain
    expect(lic.textContent).toContain('The Jerusalem Talmud, translation and commentary by Heinrich W. Guggenheimer. Berlin, De Gruyter, 1999-2015 (CC-BY); Tosefta Kifshuta. Third Augmented Edition, JTS 2001 (CC-BY); Mareh HaPanim, Piotrków, 1898-1900 (Public Domain)');
    expect(lic.textContent).toContain('reproduce none of their commentary');
    expect(lic.textContent).toContain('Live tractates request these same Talmud editions from the Sefaria API');
    expect(lic.textContent).toMatch(/Snapshot exported \d{4}-\d{2}-\d{2}\./);
    expect(lic.textContent).not.toMatch(/unknown/i);
    expect(lic.textContent).not.toMatch(/Otzar Midrashim/);
    const items = within(lic).getAllByRole('listitem');
    expect(items).toHaveLength(Object.keys(m.usedCompanionEditions).length);
    expect(items.length).toBeGreaterThan(0);
  });
});

// ---------------------------------------------------------------- Home Screen at `/` (D-031)
describe('HomeScreen', () => {
  it('renders at `/` with zero network requests, no reader TopBar, bold title, one-sentence description, and working About dialog', async () => {
    const loader = vi.fn(inMemoryLoader());
    window.history.replaceState(null, '', '/');
    render(
      <DataProvider repo={new StaticJsonRepository(loader)}>
        <App />
      </DataProvider>,
    );

    expect(path()).toBe('/');
    expect(screen.getByRole('heading', { level: 1, name: 'Bein haTalmudim' })).toBeTruthy();
    expect(screen.getByText('Read the Bavli and the Yerushalmi together.')).toBeTruthy();
    // No Reader TopBar on `/` (no filter pills); the only display toggles belong to the static reader preview (D-044)
    expect(document.querySelector('header')).toBeNull();
    expect(screen.getAllByRole('button', { name: 'Bilingual' }).every((b) => b.closest('[data-home-preview]'))).toBe(true);
    expect(screen.queryByRole('button', { name: 'Tosefta' })).toBeNull();
    // Zero network / repository requests on `/` initial render; footer renders local Sefaria badge only
    expect(loader).not.toHaveBeenCalled();
    const footer = screen.getByRole('contentinfo');
    const badge = within(footer).getByAltText('Powered by Sefaria');
    expect(badge.getAttribute('src')).toBe('/assets/sefaria-badge.png');
    expect(badge.closest('a')?.getAttribute('href')).toBe('https://www.sefaria.org');
    for (const img of Array.from(document.querySelectorAll('img'))) {
      expect(img.getAttribute('src')).toMatch(/^\/assets\//);
    }

    // Clicking About opens AboutDialog cleanly without changing the URL
    fireEvent.click(screen.getByRole('button', { name: 'About Bein haTalmudim' }));
    const d = await screen.findByRole('dialog', { name: 'About Bein haTalmudim' });
    expect(d).toBeTruthy();
    expect(path()).toBe('/');
    fireEvent.click(within(d).getByRole('button', { name: 'Close About' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('normalizes malformed non-root paths to `/` via replaceState', async () => {
    const beforeLen = window.history.length;
    renderAt('/unknown/not-a-route');
    await waitFor(() => expect(path()).toBe('/'));
    expect(window.history.length).toBe(beforeLen);
    expect(screen.getByRole('heading', { level: 1, name: 'Bein haTalmudim' })).toBeTruthy();
  });

  it('submits the single dynamic form to Bavli Berakhot 2a by default, to a specific Bavli daf, or to a Yerushalmi halakha', async () => {
    // 1. Default form (Bavli + Berakhot + Daf 2a) submits straight to /bavli/berakhot/2a
    renderAt('/');
    const tractateSelect = () => screen.getByLabelText('Tractate') as HTMLSelectElement;
    const dafSelect = () => screen.getByLabelText('Daf') as HTMLSelectElement;
    expect(tractateSelect().value).toBe('berakhot');
    expect(dafSelect().value).toBe('2a');
    fireEvent.click(screen.getByRole('button', { name: /Open/ }));
    await waitFor(() => expect(path()).toBe('/bavli/berakhot/2a'));
    await screen.findByRole('heading', { name: 'Berakhot 2a' });

    // Return Home by clicking the brand button in TopBar
    const bar = document.querySelector('header')!;
    fireEvent.click(within(bar).getByRole('button', { name: /^Bein haTalmudim/ }));
    await waitFor(() => expect(path()).toBe('/'));
    expect(screen.getByRole('heading', { level: 1, name: 'Bein haTalmudim' })).toBeTruthy();

    // 2. Selecting a specific Bavli tractate & daf (Berakhot 25b) and submitting jumps straight there
    fireEvent.change(tractateSelect(), { target: { value: 'berakhot' } });
    fireEvent.change(dafSelect(), { target: { value: '25b' } });
    fireEvent.click(screen.getByRole('button', { name: /Open/ }));
    await waitFor(() => expect(path()).toBe('/bavli/berakhot/25b'));
    await screen.findByRole('heading', { name: 'Berakhot 25b' });

    // 3. Return Home, switch to Yerushalmi, change tractate, verify dynamic Halakhah reset & jump to 1:2
    fireEvent.click(within(document.querySelector('header')!).getByRole('button', { name: /^Bein haTalmudim/ }));
    await waitFor(() => expect(path()).toBe('/'));
    fireEvent.click(screen.getByRole('button', { name: 'Yerushalmi' }));
    const halSelect = () => screen.getByLabelText('Chapter & Halakhah') as HTMLSelectElement;
    expect(halSelect().value).toBe('1:1');
    // Switching tractate updates section count and resets to 1:1
    fireEvent.change(tractateSelect(), { target: { value: 'sukkah' } });
    expect(halSelect().value).toBe('1:1');
    expect(halSelect().options.length).toBe(49);
    fireEvent.change(tractateSelect(), { target: { value: 'berakhot' } });
    fireEvent.change(halSelect(), { target: { value: '1:2' } });
    fireEvent.click(screen.getByRole('button', { name: /Open/ }));
    await waitFor(() => expect(path()).toBe('/yerushalmi/berakhot/1:2'));
    await screen.findByRole('heading', { name: 'Yerushalmi Berakhot 1:2' });
  });

  it('switches the Home Screen to pure Hebrew (RTL) via the corner ע · E toggle', async () => {
    renderAt('/');
    fireEvent.click(screen.getByRole('button', { name: 'ממשק בעברית' }));
    const h1 = await screen.findByRole('heading', { level: 1, name: 'בין התלמודים' });
    expect(h1.getAttribute('dir')).toBe('rtl');
    expect(screen.getByRole('button', { name: 'ירושלמי' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'אודות בין התלמודים' })).toBeTruthy();
    expect(screen.getByLabelText('מסכת')).toBeTruthy();
    expect(screen.getByLabelText('דף')).toBeTruthy();
    expect(screen.getByRole('button', { name: /פתח/ })).toBeTruthy();
    // Main home surface has zero Latin letters in Hebrew UI mode, and footer shows localized Sefaria badge
    expect(screen.getByRole('main').textContent).not.toMatch(/[A-Za-z]/);
    const footer = screen.getByRole('contentinfo');
    expect((footer.textContent ?? '').replace(/\(Sefaria\)/g, '')).not.toMatch(/[A-Za-z]/);
    const badge = within(footer).getByAltText('מופעל באמצעות ספריא');
    expect(badge.getAttribute('src')).toBe('/assets/sefaria-badge.png');
    expect(badge.getAttribute('alt')).not.toMatch(/[A-Za-z]/);
  });
});

// ---------------------------------------------------------------- Public Updates & Progress Checklist at `/updates` (D-033)
describe('UpdatesPage at /updates (D-033)', () => {
  it('navigates from HomeScreen to /updates with zero Reader TopBar, fetches coverage.json only on /updates, and renders all checklists', async () => {
    const loader = vi.fn(inMemoryLoader());
    window.history.replaceState(null, '', '/');
    render(
      <DataProvider repo={new StaticJsonRepository(loader)}>
        <App />
      </DataProvider>,
    );

    // Zero network requests on `/`
    expect(loader).not.toHaveBeenCalled();

    // Click the Updates link on the Home Screen
    const updatesLink = screen.getByRole('link', { name: /What’s new/ });
    expect(updatesLink.getAttribute('href')).toBe('/updates');
    fireEvent.click(updatesLink);

    await waitFor(() => expect(path()).toBe('/updates'));
    expect(screen.getByRole('heading', { level: 1, name: 'Updates & Roadmap' })).toBeTruthy();
    // No Reader TopBar on `/updates`
    expect(document.querySelector('header')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Bilingual' })).toBeNull();

    // Only coverage.json was fetched
    await waitFor(() => expect(loader).toHaveBeenCalledWith('coverage.json'));
    expect(loader.mock.calls.map((c) => c[0])).toEqual(['coverage.json']);

    // Stat strip (D-045): 48 / 48 Shas, total parallels, TK 33 / 33, YE 2 / 48
    const main = screen.getByRole('main');
    await waitFor(() => expect(main.textContent).toContain('33 / 33'));
    expect(main.textContent).toContain('48 / 48');
    expect(main.textContent).toContain('Shas complete');
    expect(main.textContent).toContain('2 / 48');

    // What's live: 4 categories + 3 classical indices
    const liveSec = screen.getByRole('region', { name: 'What’s live' });
    for (const label of ['Shared Mishnah', 'Talmud', 'Tosefta', 'Midrash', 'Mesoret HaShas', 'Tosefta Kifshutah', 'Yefeh Einayim']) {
      expect(liveSec.textContent).toContain(label);
    }
    expect(liveSec.textContent).toContain('37 / 37');
    expect(liveSec.textContent).toContain('33 / 33');
    expect(liveSec.textContent).toContain('2 / 48');

    // Coming next: exactly four roadmap bullets, no search, no completed checkboxes
    const nextSec = screen.getByRole('region', { name: 'Coming next' });
    expect(within(nextSec).getAllByRole('listitem')).toHaveLength(4);
    expect(nextSec.textContent).toContain('Guggenheimer, Mareh HaPanim and Tosefta Kifshutah on Shekalim');
    expect(nextSec.textContent).toContain('Expanding Yefeh Einayim beyond Berakhot and Shabbat (2/48 → full Shas)');
    expect(nextSec.textContent).toContain('Deeper Midrash Halakhah and Aggadah parallel mining');
    expect(nextSec.textContent).toContain('Masoret HaTosefta, Gilyon HaShas');
    expect(main.textContent).not.toContain('search');
    expect(main.textContent).not.toContain('✓');

    // The old stacks are gone
    for (const old of ['Parallel Corpora & Classical Sources', 'Live Tractate Coverage', 'Full Shas Checklist', 'Reader Features']) {
      expect(screen.queryByRole('region', { name: old })).toBeNull();
    }

    // Coverage by Seder: six accordions, collapsed by default
    const covSec = screen.getByRole('region', { name: 'Coverage by Seder' });
    const sederButtons = within(covSec)
      .getAllByRole('button')
      .filter((b) => b.hasAttribute('aria-controls'));
    expect(sederButtons).toHaveLength(6);
    expect(sederButtons.every((b) => b.getAttribute('aria-expanded') === 'false')).toBe(true);
    expect(within(covSec).queryAllByRole('link')).toHaveLength(0);
    for (const [name, count] of [
      ['Seder Zeraim', '11 / 11'],
      ['Seder Moed', '12 / 12'],
      ['Seder Nashim', '7 / 7'],
      ['Seder Nezikin', '8 / 8'],
      ['Seder Kodashim', '9 / 9'],
      ['Seder Tohorot', '1 / 1'],
    ] as const) {
      const btn = within(covSec).getByRole('button', { name: new RegExp(name) });
      expect(btn.textContent).toContain(count);
      expect(btn.textContent).toMatch(/[\d,]+ parallels/);
    }

    // Expanding one Seder shows its compact table with reader links and Talmud-only notes
    fireEvent.click(within(covSec).getByRole('button', { name: /Seder Moed/ }));
    expect(within(covSec).getByRole('button', { name: /Seder Moed/ }).getAttribute('aria-expanded')).toBe('true');
    const shekalimLink = within(covSec).getByRole('link', { name: /Shekalim/ });
    expect(shekalimLink.getAttribute('href')).toBe('/yerushalmi/shekalim/1:1');
    const shekalimCells = [...shekalimLink.closest('tr')!.querySelectorAll('td')];
    expect(shekalimCells[0]!.textContent).toContain('Yerushalmi only');
    expect(shekalimCells[2]!.textContent).toBe('—'); // no Mesoret HaShas on a Yerushalmi-only tractate
    expect(shekalimCells[3]!.textContent).toMatch(/\d/); // Tosefta Kifshutah count
    expect(within(covSec).getByRole('link', { name: /Sukkah/ }).getAttribute('href')).toBe('/bavli/sukkah/2a');
    expect(within(covSec).getByRole('link', { name: /Rosh Hashanah/ }).getAttribute('href')).toBe('/bavli/rosh-hashanah/2a');
    expect(within(covSec).getAllByRole('link')).toHaveLength(12);

    // Expand all → all 48 tractates link into the reader (Bavli-only Kodashim, Tamid 25b, Niddah)
    fireEvent.click(within(covSec).getByRole('button', { name: 'Expand all' }));
    expect(within(covSec).getAllByRole('link')).toHaveLength(48);
    expect(within(covSec).getByRole('link', { name: /Berakhot/ }).getAttribute('href')).toBe('/bavli/berakhot/2a');
    expect(within(covSec).getByRole('link', { name: /Peah/ }).getAttribute('href')).toBe('/yerushalmi/peah/1:1');
    expect(within(covSec).getByRole('link', { name: /Ma'aser Sheni/ }).getAttribute('href')).toBe('/yerushalmi/maaser-sheni/1:1');
    expect(within(covSec).getByRole('link', { name: /Bava Batra/ }).getAttribute('href')).toBe('/bavli/bava-batra/2a');
    expect(within(covSec).getByRole('link', { name: /Zevachim/ }).getAttribute('href')).toBe('/bavli/zevachim/2a');
    expect(within(covSec).getByRole('link', { name: /Zevachim/ }).closest('td')!.textContent).toContain('Bavli only');
    expect(within(covSec).getByRole('link', { name: /Tamid/ }).getAttribute('href')).toBe('/bavli/tamid/25b');
    expect(within(covSec).getByRole('link', { name: /Niddah/ }).getAttribute('href')).toBe('/bavli/niddah/2a');
    fireEvent.click(within(covSec).getByRole('button', { name: 'Collapse all' }));
    expect(within(covSec).queryAllByRole('link')).toHaveLength(0);

    // Clicking ← Bein haTalmudim returns cleanly to `/`
    fireEvent.click(screen.getByRole('link', { name: /Bein haTalmudim/ }));
    await waitFor(() => expect(path()).toBe('/'));
    expect(screen.getByRole('heading', { level: 1, name: 'Bein haTalmudim' })).toBeTruthy();
  });

  it('jumps straight into the reader when clicking a live tractate on /updates, and normalizes /updates/', async () => {
    renderAt('/updates/');
    await waitFor(() => expect(path()).toBe('/updates'));
    const covSec = await screen.findByRole('region', { name: 'Coverage by Seder' });
    fireEvent.click(within(covSec).getByRole('button', { name: /Seder Zeraim/ }));
    fireEvent.click(within(covSec).getByRole('link', { name: /Berakhot/ }));
    await waitFor(() => expect(path()).toBe('/bavli/berakhot/2a'));
    await screen.findByRole('heading', { name: 'Berakhot 2a' });
  });

  it('lists the tractates read against all three commentaries, with the counts of coverage.json, in English and in Hebrew (D-098 – D-102, D-105 – D-107)', async () => {
    const coverage = (await inMemoryLoader()('coverage.json')) as CoverageReport;
    const counts = (id: string) => {
      const s = coverage.tractates.find((tr) => tr.id === id)!.sources;
      return [s.guggenheimer, s.marehHapanim, s.toseftaKifshutah].map((x) => String(x!.count));
    };
    const rows = (region: string) =>
      within(screen.getByRole('region', { name: region }))
        .getAllByRole('row')
        .map((r) => [...r.querySelectorAll('th, td')].map((c) => c.textContent));
    renderAt('/updates');
    await waitFor(() => expect(screen.getByRole('main').textContent).toContain('33 / 33'));
    expect(rows('Commentaries read in full')).toEqual([
      ['Tractate', 'Guggenheimer', 'Mareh HaPanim', 'Tosefta Kifshutah'],
      ['Berakhot', ...counts('berakhot')],
      ['Shabbat', ...counts('shabbat')],
      ['Eruvin', ...counts('eruvin')],
      ['Pesachim', ...counts('pesachim')],
      ['Yoma', ...counts('yoma')],
      ['Sukkah', ...counts('sukkah')],
      ['Beitzah', ...counts('beitzah')],
      ['Rosh Hashanah', ...counts('rosh-hashanah')],
      ["Ta'anit", ...counts('taanit')],
      ['Megillah', ...counts('megillah')],
      ['Moed Katan', ...counts('moed-katan')],
      ['Chagigah', ...counts('chagigah')],
    ]);
    fireEvent.click(screen.getByRole('button', { name: 'ממשק בעברית' }));
    const he = rows('פירושים שנקראו במלואם');
    expect(he.map((r) => r[0])).toEqual(['מסכת', 'ברכות', 'שבת', 'עירובין', 'פסחים', 'יומא', 'סוכה', 'ביצה', 'ראש השנה', 'תענית', 'מגילה', 'מועד קטן', 'חגיגה']);
    expect(he[0]!.slice(1)).toEqual(['גוגנהיימר', 'מראה הפנים', 'תוספתא כפשוטה']);
    expect(he[12]!.slice(1)).toEqual(counts('chagigah'));
    expect(screen.getByRole('main').textContent).toContain('מראה הפנים ותוספתא כפשוטה על מסכת שקלים');
  });

  it('switches /updates to pure Hebrew (RTL) with zero Latin letters in main content', async () => {
    renderAt('/updates');
    await screen.findByRole('heading', { level: 1, name: 'Updates & Roadmap' });
    fireEvent.click(screen.getByRole('button', { name: 'ממשק בעברית' }));

    const h1 = await screen.findByRole('heading', { level: 1, name: 'עדכונים ומפת דרכים' });
    expect(h1).toBeTruthy();
    const main = screen.getByRole('main');
    expect(main.getAttribute('dir')).toBe('rtl');
    expect(main.textContent).toContain('מה כבר זמין');
    expect(main.textContent).toContain('משנה משותפת');
    expect(main.textContent).toContain('מסורת הש״ס');
    expect(main.textContent).toContain('הש״ס הושלם');
    expect(main.textContent).toContain('בקרוב');
    expect(main.textContent).toContain('הרחבת יפה עיניים מעבר למסכתות ברכות ושבת');
    expect(main.textContent).toContain('כיסוי לפי סדר');
    expect(main.textContent).toContain('סדר זרעים');
    expect(main.textContent).toContain('11 / 11');
    expect(main.textContent).toContain('12 / 12');
    expect(main.textContent).toContain('7 / 7');
    expect(main.textContent).toContain('8 / 8');
    fireEvent.click(screen.getByRole('button', { name: 'פתח הכול' }));
    expect(within(main).getAllByRole('link')).toHaveLength(48);
    expect(main.textContent).toContain('ירושלמי בלבד');
    expect(main.textContent).toContain('בבלי בלבד');
    expect(main.textContent).not.toMatch(/[A-Za-z]/);
  });
});

// ---------------------------------------------------------------- the reader (SPEC §4–6)
describe('Reader', () => {
  it('renders Berakhot 2a Hebrew blocks with explicit RTL inside an LTR frame', async () => {
    renderAt('/bavli/berakhot/2a');
    await screen.findByRole('heading', { name: 'Berakhot 2a' });
    const blocks = primary().querySelectorAll('[data-kind="text"] [lang="he"]');
    expect(blocks.length).toBeGreaterThan(5);
    blocks.forEach((b) => expect(b.getAttribute('dir')).toBe('rtl'));
    expect(primary().closest('[dir="rtl"]')).toBeNull();
  });

  it('normalizes legacy 2-segment /bavli/2a and /yerushalmi/1:1 links to canonical Berakhot paths via replaceState', async () => {
    const beforeLen = window.history.length;
    renderAt('/bavli/2a');
    await screen.findByRole('heading', { name: 'Berakhot 2a' });
    await waitFor(() => expect(path()).toBe('/bavli/berakhot/2a'));
    expect(window.history.length).toBe(beforeLen);
    cleanup();

    renderAt('/yerushalmi/1:1');
    await screen.findByRole('heading', { name: 'Yerushalmi Berakhot 1:1' });
    await waitFor(() => expect(path()).toBe('/yerushalmi/berakhot/1:1'));
  });

  it('shows margin icons with a count for multi-target spans; only the icons are clickable', async () => {
    renderAt('/bavli/berakhot/2b');
    const icons = await waitFor(() => {
      const found = primary().querySelectorAll<HTMLButtonElement>('button[data-category]');
      expect(found.length).toBeGreaterThan(0);
      return found;
    });
    const multi = Array.from(icons).find((b) => b.querySelector('sup'));
    expect(multi).toBeTruthy();
    expect(multi!.getAttribute('aria-label')).toMatch(/\(\d+ passages\)/);
    // Text rows are not interactive: clicking a line opens nothing.
    fireEvent.click(primary().querySelector('[data-kind="text"]')!);
    expect(path()).toBe('/bavli/berakhot/2b');
  });

  it('opens a shared-mishnah parallel, pivots to the Yerushalmi with the reverse link, and Back returns', async () => {
    renderAt('/bavli/berakhot/2a');
    const icon = await waitFor(() => {
      const b = primary().querySelector<HTMLButtonElement>('button[data-category="shared-mishnah"]');
      expect(b).toBeTruthy();
      return b!;
    });
    fireEvent.click(icon);
    await waitFor(() => expect(path()).toBe('/bavli/berakhot/2a?span=1-5&parallel=p-b-2a.1_5--y-1.1.1&cat=shared-mishnah'));
    const companion = await screen.findByRole('complementary');
    expect(within(companion).getByText('Yerushalmi Berakhot 1:1:1')).toBeTruthy();

    fireEvent.click(await within(companion).findByRole('button', { name: /Open as Primary/ }));
    await waitFor(() =>
      expect(path()).toBe('/yerushalmi/berakhot/1:1?span=1&parallel=p-y-1.1.1--b-2a.1_5&cat=shared-mishnah&highlight=1'),
    );
    await screen.findByRole('heading', { name: 'Yerushalmi Berakhot 1:1' });

    act(() => window.history.back());
    await waitFor(() => expect(path()).toBe('/bavli/berakhot/2a?span=1-5&parallel=p-b-2a.1_5--y-1.1.1&cat=shared-mishnah'));
  });

  it('closes the companion with X back to the clean section URL', async () => {
    renderAt('/bavli/berakhot/2b');
    const icon = await waitFor(() => {
      const b = primary().querySelector<HTMLButtonElement>('button[data-category="tosefta"]');
      expect(b).toBeTruthy();
      return b!;
    });
    fireEvent.click(icon);
    await waitFor(() => expect(window.location.search).toContain('cat=tosefta'));
    fireEvent.click(within(await screen.findByRole('complementary')).getByRole('button', { name: /close/i }));
    await waitFor(() => expect(path()).toBe('/bavli/berakhot/2b'));
  });

  it('puts a whole-section parallel in the right margin rail beside line 1, never above the text (17b, D-046)', async () => {
    renderAt('/bavli/17b');
    const badge = await waitFor(() => {
      const b = primary().querySelector<HTMLButtonElement>('button[data-whole="true"]');
      expect(b).toBeTruthy();
      return b!;
    });
    // In the margin rail, labelled for the whole amud, with no full-page bracket
    expect(badge.closest('[data-testid="margin-rail"]')).toBeTruthy();
    expect(badge.getAttribute('aria-label')).toMatch(/for the whole amud$/);
    expect(primary().querySelector(`[data-bracket="${badge.dataset.span}"]`)).toBeNull();
    // Nothing clickable in the section header above the text
    expect(primary().querySelector('header')!.querySelectorAll('button[data-category], button[data-whole]')).toHaveLength(0);
    expect(screen.queryByText(/Whole-section parallel/)).toBeNull();
    // Every other bracket is shorter than the amud
    const rows = primary().querySelectorAll('[data-kind]').length;
    primary().querySelectorAll<HTMLButtonElement>('button[data-span]:not([data-whole])').forEach((b) => {
      const m = b.dataset.span!.match(/:(\d+)(?:-(\d+))?$/);
      if (m) expect(Number(m[2] ?? m[1]) - Number(m[1]) + 1).toBeLessThan(rows);
    });
    // Opening it names the whole amud in the companion
    fireEvent.click(badge);
    const companion = await screen.findByRole('complementary');
    await waitFor(() => expect(companion.querySelector('[data-companion-header]')!.textContent).toContain('Berakhot 17b (whole amud)'));
    // and the chapter ends with the hadran divider
    expect(screen.getByRole('separator', { name: 'End of chapter' })).toBeTruthy();
  });

  it('states plainly when an amud has no mapped parallels (3a)', async () => {
    renderAt('/bavli/3a');
    expect(await screen.findByText('No mapped parallels on this amud')).toBeTruthy();
    expect(primary().querySelector('button[data-category]')).toBeNull();
  });

  it('remembers Hebrew-only mode and hidden categories in localStorage, not the URL', async () => {
    renderAt('/bavli/berakhot/2b');
    await screen.findByRole('heading', { name: 'Berakhot 2b' });
    fireEvent.click(screen.getByRole('button', { name: 'עברית' }));
    await waitFor(() => expect(primary().querySelector('.en-text')).toBeNull());
    fireEvent.click(screen.getByRole('button', { name: /Tosefta/, pressed: true }));
    await waitFor(() => expect(primary().querySelector('button[data-category="tosefta"]')).toBeNull());
    expect(window.localStorage.getItem(STORAGE_KEYS.displayMode)).toBe('"hebrew"');
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEYS.hidden)!)).toEqual(['tosefta']);
    expect(path()).toBe('/bavli/berakhot/2b');

    cleanup();
    renderAt('/bavli/berakhot/2b');
    await screen.findByRole('heading', { name: 'Berakhot 2b' });
    expect(primary().querySelector('.en-text')).toBeNull();
    expect(screen.getByRole('button', { name: /Tosefta/, pressed: false })).toBeTruthy();
  });

  it('uses a bottom drawer on mobile that closes with the back gesture', async () => {
    (globalThis as { __desktop?: boolean }).__desktop = false;
    renderAt('/bavli/berakhot/2b');
    const icon = await waitFor(() => {
      const b = primary().querySelector<HTMLButtonElement>('button[data-category="direct-talmud"]');
      expect(b).toBeTruthy();
      return b!;
    });
    fireEvent.click(icon);
    const drawer = await screen.findByRole('dialog');
    expect(drawer).toBeTruthy();
    act(() => window.history.back());
    await waitFor(() => expect(path()).toBe('/bavli/berakhot/2b'));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });
});

// ---------------------------------------------------------------- highlight differences (D-020)
describe('SafeDiffHtml', () => {
  it('wraps unique words while keeping b/i/br and stripping everything else', () => {
    const html = '<b>מֵאֵימָתַי</b> קוֹרִין<br>אֶת <i>שְׁמַע</i><script>alert(1)</script><span style="x">!</span>';
    expect(plainTextOf(html)).toBe('מֵאֵימָתַי קוֹרִין\nאֶת שְׁמַע!');
    const { container } = render(<SafeDiffHtml html={html} unique={[true, false, false, true]} />);
    const marks = Array.from(container.querySelectorAll('.diff-word')).map((m) => m.textContent);
    // "שְׁמַע!" is one word whose "!" sits outside the <i>: both fragments are marked
    expect(marks).toEqual(['מֵאֵימָתַי', 'שְׁמַע', '!']);
    expect(container.querySelector('b .diff-word')).toBeTruthy();
    expect(container.querySelector('i .diff-word')).toBeTruthy();
    expect(container.querySelectorAll('br')).toHaveLength(1);
    expect(container.querySelector('script, span[style], [onclick]')).toBeNull();
    expect(container.textContent).toBe('מֵאֵימָתַי קוֹרִיןאֶת שְׁמַע!');
  });

  it('marks a word split across tags in every fragment, and joins adjacent marked words', () => {
    const { container } = render(<SafeDiffHtml html={'<b>שְׁ</b>מַע יִשְׂרָאֵל &amp; עוֹד'} unique={[true, true, false, false]} />);
    const marks = Array.from(container.querySelectorAll('.diff-word')).map((m) => m.textContent);
    expect(marks).toEqual(['שְׁ', 'מַע יִשְׂרָאֵל']); // the space between two marked words is one run
    expect(container.textContent).toBe('שְׁמַע יִשְׂרָאֵל & עוֹד');
  });
});

describe('Highlight differences toggle', () => {
  const MISHNAH = '/bavli/berakhot/2a?span=1-5&parallel=p-b-2a.1_5--y-1.1.1&cat=shared-mishnah';
  const diffButton = () => screen.queryByRole('button', { name: 'Diff' });
  const companion = () => screen.getByRole('complementary');
  const openReady = async (url: string) => {
    renderAt(url);
    await waitFor(() => expect(within(companion()).queryAllByText(/./, { selector: '.he-text' }).length).toBeGreaterThan(0));
    await waitFor(() => expect(diffButton()).toBeTruthy());
  };

  it('is hidden in the grouped list view', async () => {
    renderAt('/bavli/2b?span=8&cat=tosefta');
    await waitFor(() => expect(within(companion()).getAllByRole('button').length).toBeGreaterThan(2));
    expect(diffButton()).toBeNull();
  });

  it('is off by default, highlights only the Hebrew of the open span and target, and stays out of the URL', async () => {
    await openReady(MISHNAH);
    expect(diffButton()!.getAttribute('aria-pressed')).toBe('false');
    expect(document.querySelector('.diff-word')).toBeNull();

    fireEvent.click(diffButton()!);
    expect(diffButton()!.getAttribute('aria-pressed')).toBe('true');
    await waitFor(() => expect(primary().querySelector('.diff-word')).toBeTruthy());
    expect(companion().querySelector('.diff-word')).toBeTruthy();
    // primary marks only inside the open span (lines 1-5)
    primary().querySelectorAll('.diff-word').forEach((m) => {
      const row = m.closest<HTMLElement>('[data-segment]')!;
      expect(Number(row.dataset.segment)).toBeGreaterThanOrEqual(1);
      expect(Number(row.dataset.segment)).toBeLessThanOrEqual(5);
    });
    // never in English, never in muted context lines
    expect(document.querySelector('.en-text .diff-word')).toBeNull();
    expect(document.querySelector('.opacity-55 .diff-word')).toBeNull();
    expect(path()).toBe(MISHNAH);

    fireEvent.click(diffButton()!);
    await waitFor(() => expect(document.querySelector('.diff-word')).toBeNull());
    expect(path()).toBe(MISHNAH);
  });

  it('pins the low-overlap note in the companion title bar, not the scrolling body', async () => {
    await openReady('/bavli/13b?span=1-29&parallel=p-b-13b.1_29--y-2.3.4&cat=direct-talmud');
    expect(within(companion()).queryByRole('note')).toBeNull();
    fireEvent.click(diffButton()!);
    const note = await within(companion()).findByRole('note');
    expect(note.textContent).toBe('Few words in common, so differences are not highlighted');
    // inside the fixed header with the citation, outside the scrollable body
    const header = note.closest('[data-companion-header]')!;
    expect(header).toBeTruthy();
    expect(within(header as HTMLElement).getByRole('heading', { level: 2 })).toBeTruthy();
    expect(note.closest('.overflow-y-auto')).toBeNull();
    expect(document.querySelector('.diff-word')).toBeNull();
    fireEvent.click(diffButton()!);
    await waitFor(() => expect(within(companion()).queryByRole('note')).toBeNull());
  });

  it('does not move the margin-rail badges when turned on and off', async () => {
    // Give every line a real position so the rail has something to measure.
    const rect = (top: number, h: number) => ({ top, bottom: top + h, left: 0, right: 600, width: 600, height: h, x: 0, y: top, toJSON() {} });
    const spy = vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      const seg = (this as HTMLElement).dataset?.segment;
      return seg ? rect(Number(seg) * 120, 110) : rect(0, 0);
    });
    try {
      await openReady('/bavli/2a?span=13&parallel=p-b-2a.13--sifra-emor-chapter-4-8&cat=midrash');
      const tops = () => Array.from(primary().querySelectorAll<HTMLElement>('button[data-category]')).map((b) => `${b.dataset.span}@${b.parentElement!.style.top}`);
      await waitFor(() => expect(new Set(tops().map((t) => t.split('@')[1])).size).toBeGreaterThan(1));
      const before = tops();
      fireEvent.click(diffButton()!);
      await waitFor(() => expect(primary().querySelector('.diff-word')).toBeTruthy());
      expect(tops()).toEqual(before);
      fireEvent.click(diffButton()!);
      await waitFor(() => expect(document.querySelector('.diff-word')).toBeNull());
      expect(tops()).toEqual(before);
    } finally {
      spy.mockRestore();
    }
  });
});

// ---------------------------------------------------------------- Bein haTalmudim branding + About (D-021)
describe('Bein haTalmudim branding', () => {
  it('names the app Bein haTalmudim in the page title and the top bar', async () => {
    const { readFileSync } = await import('node:fs');
    const { resolve } = await import('node:path');
    const html = readFileSync(resolve(__dirname, '..', 'index.html'), 'utf8');
    expect(html).toMatch(/<title>Bein haTalmudim[^<]*<\/title>/);
    expect(html).not.toMatch(/Yefeh Einayim/);

    renderAt('/bavli/2a');
    await screen.findByRole('heading', { name: 'Berakhot 2a' });
    const bar = document.querySelector('header')!;
    expect(within(bar).getByText('Bein haTalmudim')).toBeTruthy();
    expect(within(bar).getByText('Bavli · Yerushalmi Parallels')).toBeTruthy();
    expect(bar.textContent).not.toMatch(/Berakhot Parallels|יפה עינים/);
    expect(html).toMatch(/<title>[^<]*בין התלמודים[^<]*<\/title>/);
  });

  it('shows the Hebrew name and subtitle in Hebrew mode', async () => {
    window.localStorage.setItem(STORAGE_KEYS.uiLang, '"he"');
    renderAt('/bavli/2a');
    await screen.findByRole('heading', { name: 'ברכות דף ב׳ ע״א' });
    const bar = within(document.querySelector('header')!);
    const name = bar.getByText('בין התלמודים');
    expect(name.closest('[lang="he"]')).toBeTruthy();
    expect(name.getAttribute('dir')).toBe('rtl');
    const sub = bar.getByText('מקבילות בבלי · ירושלמי');
    expect(sub.getAttribute('dir')).toBe('rtl');
  });
});

describe('About dialog', () => {
  const aboutButtons = () => screen.getAllByRole('button', { name: 'About Bein haTalmudim' });
  const dialog = () => screen.queryByRole('dialog', { name: 'About Bein haTalmudim' });

  it('opens from the top bar, shows the three sections with live counts, and closes with ×', async () => {
    renderAt('/bavli/2a');
    await screen.findByRole('heading', { name: 'Berakhot 2a' });
    expect(dialog()).toBeNull();
    fireEvent.click(aboutButtons()[0]!);
    const d = (await waitFor(() => dialog()))!;
    expect(d.getAttribute('aria-modal')).toBe('true');
    for (const h of ['What is Bein haTalmudim', 'How we find and verify parallels', 'Where we are heading'])
      expect(within(d).getByRole('heading', { name: h })).toBeTruthy();
    expect(d.textContent).toContain('125 Bavli amudim (2,749 lines)');
    expect(d.textContent).toContain('58 Yerushalmi halakhot (655 lines)');
    expect(d.textContent).toMatch(/Yefeh Einayim/);
    expect(d.textContent).toMatch(/Tosefta Kifshutah/);
    expect(d.textContent).toMatch(/all parallels between Talmud Bavli and Talmud Yerushalmi/);
    expect(d.textContent).toContain('independent project powered by Sefaria data and APIs');
    expect(d.textContent).toContain('CC-BY links data has been modified');
    expect(within(d).getByAltText('Powered by Sefaria').getAttribute('src')).toBe('/assets/sefaria-badge.png');
    expect(within(d).getByRole('link', { name: 'Sefaria Name & Logo Usage Guidelines' }).getAttribute('href')).toBe(
      'https://developers.sefaria.org/docs/usage-of-our-name-and-logo',
    );
    within(d).getAllByText('בין התלמודים').forEach((el) => {
      expect(el.getAttribute('dir')).toBe('rtl');
      expect(el.getAttribute('lang')).toBe('he');
    });
    expect(d.closest('[dir="rtl"]')).toBeNull(); // LTR frame
    fireEvent.click(within(d).getByRole('button', { name: 'Close About' }));
    await waitFor(() => expect(dialog()).toBeNull());
    expect(path()).toBe('/bavli/berakhot/2a'); // not in the URL
  });

  it('ends the reader page at Prev / Next with no attribution footer, and About closes with Escape or a backdrop click (D-047)', async () => {
    renderAt('/bavli/2a');
    await screen.findByRole('heading', { name: 'Berakhot 2a' });
    // No multi-paragraph Sefaria footer under the pagination row
    expect(screen.queryByRole('contentinfo')).toBeNull();
    expect(primary().textContent).not.toMatch(/independent project powered by Sefaria|CC-BY links data has been modified|Snapshot exported|Fetched live/);
    expect(primary().querySelector('img[src="/assets/sefaria-badge.png"]')).toBeNull();
    const nav = primary().querySelectorAll('nav');
    const lastNav = nav[nav.length - 1]!;
    expect(lastNav.textContent).toMatch(/Next/);
    // About is still one click away in the top bar
    expect(aboutButtons()).toHaveLength(1);
    fireEvent.click(aboutButtons()[0]!);
    await waitFor(() => expect(dialog()).toBeTruthy());
    fireEvent.keyDown(window, { key: 'Escape' });
    await waitFor(() => expect(dialog()).toBeNull());

    fireEvent.click(aboutButtons()[0]!);
    await waitFor(() => expect(dialog()).toBeTruthy());
    fireEvent.mouseDown(dialog()!); // clicks inside the panel do not close it
    expect(dialog()).toBeTruthy();
    fireEvent.mouseDown(screen.getByTestId('about-backdrop'));
    await waitFor(() => expect(dialog()).toBeNull());
  });

  it('Escape closes only About when a parallel is open underneath', async () => {
    const url = '/bavli/berakhot/2a?span=1-5&parallel=p-b-2a.1_5--y-1.1.1&cat=shared-mishnah';
    renderAt(url);
    await screen.findByRole('complementary');
    fireEvent.click(aboutButtons()[0]!);
    await waitFor(() => expect(dialog()).toBeTruthy());
    fireEvent.keyDown(window, { key: 'Escape' });
    await waitFor(() => expect(dialog()).toBeNull());
    expect(path()).toBe(url);
    expect(screen.getByRole('complementary')).toBeTruthy();
  });
});

// ---------------------------------------------------------------- interface language ע / E (D-022)
describe('Interface language (ע / E)', () => {
  const toHebrew = () => fireEvent.click(screen.getByRole('button', { name: 'ממשק בעברית' }));
  const toEnglish = () => fireEvent.click(screen.getByRole('button', { name: 'English interface' }));
  const bar = () => document.querySelector('header')!;
  const primaryHe = () => screen.getByRole('main', { name: 'הטקסט הראשי' });

  it('defaults to English, switches every top-bar control to Hebrew, persists across reload, and switches back', async () => {
    renderAt('/bavli/2a');
    await screen.findByRole('heading', { name: 'Berakhot 2a' });
    expect(screen.getByRole('button', { name: 'English interface' }).getAttribute('aria-pressed')).toBe('true');
    expect(window.localStorage.getItem(STORAGE_KEYS.uiLang)).toBe('"en"');

    toHebrew();
    await screen.findByRole('heading', { name: 'ברכות דף ב׳ ע״א' });
    const b = within(bar());
    for (const name of ['בבלי', 'ירושלמי', 'דו-לשוני', 'עברית בלבד', 'הקטע הקודם', 'הקטע הבא', 'חזרה', 'אודות בין התלמודים'])
      expect(b.getByRole('button', { name })).toBeTruthy();
    for (const pill of ['משנה', 'תלמוד', 'תוספתא', 'מדרש']) expect(b.getByRole('button', { name: pill })).toBeTruthy();
    expect(b.getByRole('button', { name: 'תוספתא' }).getAttribute('title')).toBe('הסתרת תוספתא');
    expect((b.getByRole('combobox', { name: 'מעבר לדף ולעמוד' }) as HTMLSelectElement).selectedOptions[0]!.textContent).toBe('דף ב׳ ע״א');
    expect(b.getByText('בין התלמודים')).toBeTruthy();
    expect(bar().textContent).not.toMatch(/Bavli|Yerushalmi|Bilingual|About|Mishnah|Midrash/);

    // Hebrew chrome is marked lang="he"; the frame stays LTR (primary left, companion right).
    const root = bar().parentElement!;
    expect(root.getAttribute('lang')).toBe('he');
    expect(root.getAttribute('dir')).toBe('ltr');
    expect(document.documentElement.lang).toBe('he');
    expect(primaryHe().closest('[dir="rtl"]')).toBeNull();
    // Reader chrome
    expect(screen.getByRole('main', { name: 'הטקסט הראשי' })).toBeTruthy();
    expect(screen.getAllByRole('button', { name: /הבא · ב׳ ע״ב/ }).length).toBe(2);
    expect(window.localStorage.getItem(STORAGE_KEYS.uiLang)).toBe('"he"');

    // Reload: the preference survives.
    cleanup();
    renderAt('/bavli/2a');
    await screen.findByRole('heading', { name: 'ברכות דף ב׳ ע״א' });
    expect(screen.getByRole('button', { name: 'ממשק בעברית' }).getAttribute('aria-pressed')).toBe('true');

    toEnglish();
    await screen.findByRole('heading', { name: 'Berakhot 2a' });
    expect(within(bar()).getByRole('button', { name: 'Bilingual' })).toBeTruthy();
    expect(within(bar()).getByText('Bein haTalmudim')).toBeTruthy();
    expect(document.documentElement.lang).toBe('en');
    expect(window.localStorage.getItem(STORAGE_KEYS.uiLang)).toBe('"en"');
  });

  it('keeps the text display mode separate: Hebrew interface can still show the English translation', async () => {
    window.localStorage.setItem(STORAGE_KEYS.uiLang, '"he"');
    renderAt('/bavli/2a');
    await screen.findByRole('heading', { name: 'ברכות דף ב׳ ע״א' });
    expect(primaryHe().querySelector('.en-text')).toBeTruthy(); // bilingual is still the default
    fireEvent.click(screen.getByRole('button', { name: 'עברית בלבד' }));
    await waitFor(() => expect(primaryHe().querySelector('.en-text')).toBeNull());
    expect(screen.getByRole('button', { name: 'ממשק בעברית' }).getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(screen.getByRole('button', { name: 'דו-לשוני' }));
    await waitFor(() => expect(primaryHe().querySelector('.en-text')).toBeTruthy());
  });

  it('translates the companion pane: citation, subtitle, Diff toggle, thematic note, close button', async () => {
    window.localStorage.setItem(STORAGE_KEYS.uiLang, '"he"');
    renderAt('/bavli/13b?span=1-29&parallel=p-b-13b.1_29--y-2.3.4&cat=direct-talmud');
    const header = (await waitFor(() => document.querySelector<HTMLElement>('[data-companion-header]')))!;
    await waitFor(() => expect(header.textContent).toContain('ירושלמי ברכות ב׳:ג׳:ד׳'));
    // Target-aware label (D-027): a Yerushalmi target reads "parallel in the Yerushalmi".
    // 13b:1-29 covers the whole amud, so the citation names it (D-046)
    expect(header.textContent).toContain('מקבילה בירושלמי · מתוך ברכות י״ג ע״ב (כל העמוד)');
    expect(within(header).getByRole('button', { name: 'סגירת המקבילה' })).toBeTruthy();
    const diff = await within(header).findByRole('button', { name: /השוואה/ });
    expect(diff.getAttribute('title')).toBe('הדגשת המילים השונות בין שני הקטעים בעברית ובארמית');
    fireEvent.click(diff);
    const note = await within(header).findByRole('note');
    expect(note.textContent).toBe('מעט מילים משותפות, ולכן ההבדלים אינם מודגשים');
    expect(note.getAttribute('dir')).toBe('rtl');
    expect(screen.getByRole('button', { name: 'פתח כטקסט ראשי' })).toBeTruthy();
    expect(screen.getByRole('link', { name: /צפייה בספריא/ })).toBeTruthy();
    expect(header.textContent).not.toMatch(/[A-Za-z]/);
  });

  it('credits Guggenheimer only on a pair that no other source has, by a link, and adds no note to any pair (D-081)', async () => {
    // A pair that Sefaria links: his references set its lines, but he gets no second-witness credit.
    renderAt('/bavli/7a?span=8&parallel=p-b-7a.8--y-1.1.26&cat=direct-talmud');
    await waitFor(() => expect(document.querySelector('[data-companion-header]')?.textContent).toContain('Yerushalmi Berakhot 1:1:26'));
    expect(document.querySelector('[data-contrast]')).toBeNull();
    expect(document.body.textContent).not.toContain('≠');
    expect(document.querySelector('[data-companion-header] [data-provenance="guggenheimer"]')).toBeNull();
    cleanup();
    // A pair that only he points out: the badge links to his note's passage on Sefaria.
    renderAt('/bavli/61b?span=9&parallel=p-b-61b.9--y-9.5.9&cat=direct-talmud');
    const badge = await waitFor(() => {
      const b = document.querySelector<HTMLAnchorElement>('[data-companion-header] a[data-provenance="guggenheimer"]');
      expect(b).toBeTruthy();
      return b!;
    });
    expect(badge.textContent).toContain('Guggenheimer 9:5');
    expect(badge.getAttribute('href')).toBe('https://www.sefaria.org/Jerusalem_Talmud_Berakhot.9.5.9');
    cleanup();
    window.localStorage.setItem(STORAGE_KEYS.uiLang, '"he"');
    renderAt('/bavli/61b?span=9&parallel=p-b-61b.9--y-9.5.9&cat=direct-talmud');
    await waitFor(() => expect(document.querySelector('[data-companion-header]')?.textContent).toContain('גוגנהיימר ט׳:ה׳'));
    expect(document.querySelector('[data-companion-header]')!.textContent).not.toMatch(/[A-Za-z]/);
  });

  it('credits Mareh HaPanim by a link to the comment, alone on his own pair and beside the others on a shared one (D-085)', async () => {
    const at = async (path: string) => {
      renderAt(path);
      return waitFor(() => {
        const b = document.querySelector<HTMLAnchorElement>('[data-companion-header] a[data-provenance="mareh-hapanim"]');
        expect(b).toBeTruthy();
        return b!;
      });
    };
    const own = '/bavli/42b?span=3&parallel=p-b-42b.3--y-6.5.2&cat=direct-talmud';
    const alone = await at(own);
    expect(alone.textContent).toContain('via Mareh HaPanim 6:5');
    expect(alone.getAttribute('href')).toBe('https://www.sefaria.org/Mareh_HaPanim_on_Jerusalem_Talmud_Berakhot.6.5.2.2');
    expect(alone.hasAttribute('data-corroborating')).toBe(false);
    cleanup();
    const shared = await at('/bavli/21a?span=13&parallel=p-b-21a.13--y-1.1.4&cat=direct-talmud');
    expect([shared.textContent, shared.getAttribute('data-corroborating')]).toEqual(['Mareh HaPanim 1:1↗', 'true']);
    cleanup();
    window.localStorage.setItem(STORAGE_KEYS.uiLang, '"he"');
    expect((await at(own)).textContent).toContain('עפ״י מראה הפנים ו׳:ה׳');
    expect(document.querySelector('[data-companion-header]')!.textContent).not.toMatch(/[A-Za-z]/);
  });

  it('uses Sefaria’s Hebrew citation for Midrash and translates the list view and Sefaria link', async () => {
    window.localStorage.setItem(STORAGE_KEYS.uiLang, '"he"');
    renderAt('/bavli/2a?span=13-13&cat=midrash');
    const header = (await waitFor(() => document.querySelector<HTMLElement>('[data-companion-header]')))!;
    await waitFor(() => expect(header.textContent).toContain('מקבילות · ברכות ב׳ ע״א:י״ג'));
    const card = await screen.findByRole('button', { name: /ספרא, אמור/ });
    fireEvent.click(card);
    await waitFor(() => expect(header.textContent).toContain('ספרא, אמור'));
    expect(header.textContent).toContain('מדרש · מתוך ברכות ב׳ ע״א:י״ג');
    expect(await screen.findByRole('link', { name: /המשך בספריא/ })).toBeTruthy();
  });

  it('translates the About dialog (RTL Hebrew prose, live counts, full sources and licenses) with no reader footer (D-047)', async () => {
    window.localStorage.setItem(STORAGE_KEYS.uiLang, '"he"');
    renderAt('/bavli/2a');
    await screen.findByRole('heading', { name: 'ברכות דף ב׳ ע״א' });
    expect(screen.queryByRole('contentinfo')).toBeNull();
    expect(screen.queryByText(/מקורות ורישיונות/)).toBeNull();

    fireEvent.click(screen.getAllByRole('button', { name: 'אודות בין התלמודים' })[0]!);
    const d = await screen.findByRole('dialog', { name: 'אודות בין התלמודים' });
    expect(d.getAttribute('dir')).toBe('rtl');
    expect(d.getAttribute('lang')).toBe('he');
    for (const h of ['מהו בין התלמודים', 'איך אנו מאתרים ומאמתים מקבילות', 'לאן אנו שואפים להגיע']) expect(within(d).getByRole('heading', { name: h })).toBeTruthy();
    expect(d.textContent).toContain('125 עמודים בבבלי (2,749 שורות)');
    expect(d.textContent).toContain('58 הלכות בירושלמי (655 שורות)');
    expect(d.textContent).toContain('יפה עיניים');
    expect(d.textContent).toContain('תוספתא כפשוטה');
    // Hebrew About prose itself contains zero stray Latin letters, and badge alt is pure Hebrew
    expect(within(d).getByAltText('מופעל באמצעות ספריא').getAttribute('src')).toBe('/assets/sefaria-badge.png');
    expect(within(d).getByRole('link', { name: 'הנחיות השימוש בשם ובסמליל של ספריא' }).getAttribute('href')).toBe(
      'https://developers.sefaria.org/docs/usage-of-our-name-and-logo',
    );
    // Full disclosures in Hebrew: non-affiliation, CC-BY link modification, edition licenses, CC-BY-NC non-commercial
    expect(d.textContent).toContain('מיזם עצמאי המופעל באמצעות נתוני ספריא');
    expect(d.textContent).toContain('נתוני הקישורים של ספריא ברישיון ייחוס פתוח עברו התאמות');
    expect(d.textContent).toContain('למהדורות הטקסט השונות רישיונות משלהן');
    expect(d.textContent).toContain('פירוט מלא של המקורות והרישיונות מופיע להלן');
    const lic = within(d).getByRole('region', { name: 'מקורות ורישיונות' });
    expect(lic.textContent).toContain('תלמוד בבלי:');
    expect(lic.textContent).toContain('לשימוש לא מסחרי בלבד');
    expect(lic.textContent).toContain('תלמוד ירושלמי:');
    // Official edition and license identifiers stay exact, isolated as LTR English.
    const ids = [...lic.querySelectorAll('bdi[lang="en"][dir="ltr"]')].map((e) => e.textContent).join(' ');
    expect(ids).toContain('William Davidson');
    expect(ids).toContain('CC-BY-NC');
    expect(ids).toContain('Guggenheimer');
    expect(ids).toContain('(CC-BY)');
    expect(ids).toContain('Tosefta Kifshuta. Third Augmented Edition, JTS 2001 (CC-BY)');
    expect(lic.textContent).toContain('פירושים (גוגנהיימר, תוספתא כפשוטה, מראה הפנים)');
    // Outside those LTR identifiers, the Hebrew About contains zero Latin letters
    const body = d.querySelector('[data-about-body="he"]')!.cloneNode(true) as HTMLElement;
    body.querySelectorAll('bdi[lang="en"]').forEach((e) => e.remove());
    expect(body.textContent).not.toMatch(/[A-Za-z]/);
    fireEvent.click(within(d).getByRole('button', { name: 'סגירת חלון האודות' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });
});

describe('About dialog contact link', () => {
  for (const [lang, title, heading] of [
    ['en', 'About Bein haTalmudim', 'Contact'],
    ['he', 'אודות בין התלמודים', 'יצירת קשר'],
  ] as const) {
    it(`shows a mailto link to natefein@gmail.com in ${lang === 'en' ? 'English' : 'Hebrew'} mode`, async () => {
      window.localStorage.setItem(STORAGE_KEYS.uiLang, JSON.stringify(lang));
      renderAt('/bavli/2a');
      fireEvent.click((await screen.findAllByRole('button', { name: title }))[0]!);
      const d = await screen.findByRole('dialog', { name: title });
      expect(within(d).getByRole('heading', { name: heading })).toBeTruthy();
      const link = within(d).getByRole('link', { name: 'natefein@gmail.com' });
      expect(link.getAttribute('href')).toBe('mailto:natefein@gmail.com');
      // The address is an isolated LTR run, so it never reverses inside Hebrew text.
      expect(link.getAttribute('dir')).toBe('ltr');
      expect(link.getAttribute('lang')).toBe('en');
      expect(link.parentElement!.textContent).toContain(lang === 'en' ? 'Questions, feedback, or corrections? Email' : 'שאלות, הערות או תיקונים? כתבו ל־');
    });
  }
});

// ---------------------------------------------------------------- tractate + daf/halakha pickers (D-024, D-028)
describe('Tractate and daf / halakha pickers', () => {
  const ALL_EN = [
    'Berakhot',
    'Peah',
    'Demai',
    'Kilayim',
    "Shevi'it",
    'Terumot',
    "Ma'asrot",
    "Ma'aser Sheni",
    'Challah',
    'Orlah',
    'Bikkurim',
    'Shabbat',
    'Eruvin',
    'Pesachim',
    'Shekalim',
    'Yoma',
    'Sukkah',
    'Beitzah',
    'Rosh Hashanah',
    "Ta'anit",
    'Megillah',
    'Moed Katan',
    'Chagigah',
    'Yevamot',
    'Ketubot',
    'Nedarim',
    'Nazir',
    'Sotah',
    'Gittin',
    'Kiddushin',
    'Bava Kamma',
    'Bava Metzia',
    'Bava Batra',
    'Sanhedrin',
    'Makkot',
    'Shevuot',
    'Avodah Zarah',
    'Horayot',
    'Zevachim',
    'Menachot',
    'Chullin',
    'Bekhorot',
    'Arakhin',
    'Temurah',
    'Keritot',
    "Me'ilah",
    'Tamid',
    'Niddah',
  ];
  const ALL_HE = [
    'ברכות',
    'פאה',
    'דמאי',
    'כלאים',
    'שביעית',
    'תרומות',
    'מעשרות',
    'מעשר שני',
    'חלה',
    'ערלה',
    'ביכורים',
    'שבת',
    'עירובין',
    'פסחים',
    'שקלים',
    'יומא',
    'סוכה',
    'ביצה',
    'ראש השנה',
    'תענית',
    'מגילה',
    'מועד קטן',
    'חגיגה',
    'יבמות',
    'כתובות',
    'נדרים',
    'נזיר',
    'סוטה',
    'גיטין',
    'קידושין',
    'בבא קמא',
    'בבא מציעא',
    'בבא בתרא',
    'סנהדרין',
    'מכות',
    'שבועות',
    'עבודה זרה',
    'הוריות',
    'זבחים',
    'מנחות',
    'חולין',
    'בכורות',
    'ערכין',
    'תמורה',
    'כריתות',
    'מעילה',
    'תמיד',
    'נידה',
  ];
  const bar = () => within(document.querySelector('header')!);
  const select = (name: string) => bar().getByRole('combobox', { name }) as HTMLSelectElement;
  const optionTexts = (s: HTMLSelectElement) => [...s.options].map((o) => o.textContent);

  it('English: all 48 tractates are enabled with Berakhot active by default', async () => {
    renderAt('/bavli/berakhot/2a');
    await screen.findByRole('heading', { name: 'Berakhot 2a' });
    const t = select('Tractate');
    expect(t.value).toBe('berakhot');
    expect(t.selectedOptions[0]!.textContent).toBe('Berakhot');
    expect(optionTexts(t)).toEqual(ALL_EN);
    [...t.options].forEach((o) => expect(o.disabled).toBe(false));
  });

  it('Hebrew: all 48 tractates are enabled in Hebrew with ברכות active', async () => {
    window.localStorage.setItem(STORAGE_KEYS.uiLang, '"he"');
    renderAt('/bavli/berakhot/2a');
    await screen.findByRole('heading', { name: 'ברכות דף ב׳ ע״א' });
    const t = select('מסכת');
    expect(t.value).toBe('berakhot');
    expect(t.selectedOptions[0]!.textContent).toBe('ברכות');
    expect(t.getAttribute('dir')).toBe('rtl');
    expect(optionTexts(t)).toEqual(ALL_HE);
    [...t.options].forEach((o) => expect(o.disabled).toBe(false));
  });

  it('English: jumps straight to any amud and any halakha, updating the URL and loading the section', async () => {
    renderAt('/bavli/berakhot/2a');
    await screen.findByRole('heading', { name: 'Berakhot 2a' });
    const daf = select('Go to daf and amud');
    expect(daf.options).toHaveLength(125);
    expect([optionTexts(daf)[0], optionTexts(daf).at(-1)]).toEqual(['Daf 2a', 'Daf 64a']);
    fireEvent.change(daf, { target: { value: '34b' } });
    await screen.findByRole('heading', { name: 'Berakhot 34b' });
    expect(path()).toBe('/bavli/berakhot/34b');
    expect(select('Go to daf and amud').value).toBe('34b');

    fireEvent.click(bar().getByRole('button', { name: 'Yerushalmi' }));
    await screen.findByRole('heading', { name: 'Yerushalmi Berakhot 1:1' });
    const hal = select('Go to chapter and halakha');
    expect(hal.options).toHaveLength(58);
    expect([optionTexts(hal)[0], optionTexts(hal).at(-1)]).toEqual(['Ch. 1 · Hal. 1', 'Ch. 9 · Hal. 5']);
    fireEvent.change(hal, { target: { value: '9:5' } });
    await screen.findByRole('heading', { name: 'Yerushalmi Berakhot 9:5' });
    expect(path()).toBe('/yerushalmi/berakhot/9:5');
    expect(select('Tractate').value).toBe('berakhot'); // stays on Berakhot throughout
  });

  it('Hebrew: the same one-step jump works with Hebrew labels', async () => {
    window.localStorage.setItem(STORAGE_KEYS.uiLang, '"he"');
    renderAt('/bavli/berakhot/2a');
    await screen.findByRole('heading', { name: 'ברכות דף ב׳ ע״א' });
    const daf = select('מעבר לדף ולעמוד');
    expect([optionTexts(daf)[0], optionTexts(daf).at(-1)]).toEqual(['דף ב׳ ע״א', 'דף ס״ד ע״א']);
    fireEvent.change(daf, { target: { value: '64a' } });
    await screen.findByRole('heading', { name: 'ברכות דף ס״ד ע״א' });
    expect(path()).toBe('/bavli/berakhot/64a');

    fireEvent.click(bar().getByRole('button', { name: 'ירושלמי' }));
    await screen.findByRole('heading', { name: 'ירושלמי ברכות פרק א׳ הלכה א׳' });
    const hal = select('מעבר לפרק ולהלכה');
    expect([optionTexts(hal)[0], optionTexts(hal).at(-1)]).toEqual(['פרק א׳ · הלכה א׳', 'פרק ט׳ · הלכה ה׳']);
    fireEvent.change(hal, { target: { value: '3:2' } });
    await screen.findByRole('heading', { name: 'ירושלמי ברכות פרק ג׳ הלכה ב׳' });
    expect(path()).toBe('/yerushalmi/berakhot/3:2');
  });

  it('switches to a live tractate (Shabbat), renders live status pill & attribution, and switches to Yerushalmi Shabbat', async () => {
    const fetchFn = vi.fn(async (url: string) => {
      if (url.includes('Shabbat%202a')) {
        return new Response(
          JSON.stringify({
            ref: 'Shabbat 2a',
            heRef: 'שבת ב׳ א',
            versions: [
              { language: 'he', versionTitle: 'William Davidson Edition - Vocalized Aramaic', license: 'CC-BY-NC', text: ['<b>מתני׳</b> יציאות השבת'] },
              { language: 'en', versionTitle: 'William Davidson Edition - English', license: 'CC-BY-NC', text: ['<b>MISHNA:</b> The acts of carrying out on Shabbat'] },
            ],
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );
      }
      if (url.includes('Jerusalem%20Talmud%20Shabbat%201%3A1')) {
        return new Response(
          JSON.stringify({
            ref: 'Jerusalem Talmud Shabbat 1:1',
            versions: [
              { language: 'he', versionTitle: 'The Jerusalem Talmud, edition by Heinrich W. Guggenheimer. Berlin, De Gruyter, 1999-2015', license: 'CC-BY', text: ['<b>משנה:</b> יציאות השבת'] },
              { language: 'en', versionTitle: 'The Jerusalem Talmud, translation and commentary by Heinrich W. Guggenheimer. Berlin, De Gruyter, 1999-2015', license: 'CC-BY', text: ['Mishnah: Carryings on Shabbat'] },
            ],
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );
      }
      return new Response('Not found', { status: 404 });
    });

    const repo = new HybridTextRepository(
      new StaticJsonRepository(inMemoryLoader()),
      new SefariaLiveClient({ fetchFn: fetchFn as unknown as typeof fetch, cache: new MemoryLiveCache() }),
    );
    window.history.replaceState(null, '', '/bavli/berakhot/2a');
    render(
      <DataProvider repo={repo}>
        <App />
      </DataProvider>,
    );

    await screen.findByRole('heading', { name: 'Berakhot 2a' });
    fireEvent.change(select('Tractate'), { target: { value: 'shabbat' } });

    await waitFor(() => expect(path()).toBe('/bavli/shabbat/2a'));
    await screen.findByRole('heading', { name: 'Shabbat 2a' });
    expect(screen.queryByRole('status')).toBeNull();
    // No attribution footer on live pages either (D-047): sources and licenses live in About
    expect(screen.queryByRole('contentinfo')).toBeNull();

    // Switch to Yerushalmi while staying in Shabbat
    fireEvent.click(bar().getByRole('button', { name: 'Yerushalmi' }));
    await waitFor(() => expect(path()).toBe('/yerushalmi/shabbat/1:1'));
    await screen.findByRole('heading', { name: 'Yerushalmi Shabbat 1:1' });
    expect(select('Tractate').value).toBe('shabbat');
    expect(screen.queryByRole('contentinfo')).toBeNull();
  });
});

// ---------------------------------------------------------------- Phase 2 sources in the reader (D-026, D-027)
describe('Mesoret HaShas and Yefeh Einayim in the reader', () => {
  const companion = () => screen.getByRole('complementary');
  const header = async () => (await waitFor(() => document.querySelector<HTMLElement>('[data-companion-header]')))!;
  const railIcon = async (span: string) =>
    waitFor(() => {
      const b = primary().querySelector<HTMLButtonElement>(`button[data-category="direct-talmud"][data-span="${span}"]`);
      expect(b).toBeTruthy();
      return b!;
    });

  it('picks the direct-talmud badge letter from the target: ב for the Bavli, י for the Yerushalmi, י for a mixed icon', async () => {
    renderAt('/bavli/11a');
    const bavli = await railIcon('Berakhot 11a:4-7'); // -> Berakhot 16a:20-23 (Mesoret HaShas)
    expect(bavli.querySelector('text')!.textContent).toBe('ב');
    expect(bavli.getAttribute('aria-label')).toMatch(/^Direct parallel in the Bavli/);
    cleanup();

    renderAt('/bavli/2b');
    expect((await railIcon('Berakhot 2b:8')).querySelector('text')!.textContent).toBe('י'); // Yerushalmi only
    expect((await railIcon('Berakhot 2b:8-10')).querySelector('text')!.textContent).toBe('ב'); // -> Megillah 20b
    cleanup();

    renderAt('/bavli/17b');
    const mixed = await railIcon('Berakhot 17b:17');
    expect(mixed.querySelector('text')!.textContent).toBe('י');
    expect(mixed.getAttribute('aria-label')).toMatch(/^Direct parallels in the Yerushalmi and the Bavli/);
  });

  it('opens a within-Berakhot Bavli parallel with a ב header, a Mesoret HaShas credit, and pivots to it', async () => {
    renderAt('/bavli/11a?span=4-7&parallel=p-b-11a.4_7--b-16a.20_23&cat=direct-talmud');
    const h = await header();
    await waitFor(() => expect(h.textContent).toContain('Berakhot 16a:20-23'));
    expect(h.querySelector('h2 text')!.textContent).toBe('ב');
    expect(h.textContent).toContain('Bavli parallel · from Berakhot 11a:4-7');
    expect(h.querySelector('[data-provenance="mesorat-hashas"]')!.textContent).toBe('· via Mesoret HaShas');
    expect(within(h).getByRole('button', { name: 'Diff' })).toBeTruthy();

    fireEvent.click(await within(companion()).findByRole('button', { name: /Open as Primary/ }));
    await waitFor(() =>
      expect(path()).toBe('/bavli/berakhot/16a?span=20-23&parallel=p-b-16a.20_23--b-11a.4_7&cat=direct-talmud&highlight=20-23'),
    );
    await screen.findByRole('heading', { name: 'Berakhot 16a' });
    await waitFor(() => expect((document.querySelector('[data-companion-header]') as HTMLElement).textContent).toContain('Berakhot 11a:4-7'));
  });

  it('shows a Kodashim Bavli parallel (Chullin) as a snippet with context, Sefaria link and working Diff, now pivotable in-app (D-029, D-043)', async () => {
    renderAt('/bavli/berakhot/15a?span=21-22&parallel=p-b-15a.21_22--chullin-15b.11_12&cat=direct-talmud');
    const h = await header();
    await waitFor(() => expect(h.textContent).toContain('Chullin 15b:11-12'));
    expect(h.querySelector('h2 text')!.textContent).toBe('ב');
    expect(h.textContent).toContain('Bavli parallel · from Berakhot 15a:21-22');
    expect(h.querySelector('[data-provenance="mesorat-hashas"]')).toBeTruthy();
    const link = await within(companion()).findByRole('link', { name: /Continue on Sefaria/ });
    expect(link.getAttribute('href')).toBe('https://www.sefaria.org/Chullin.15b.11-12');
    // target lines plus one muted context line on each side
    await waitFor(() => expect(companion().querySelectorAll('.opacity-55').length).toBe(2));
    // With all 48 Shas tractates in the catalog, every Berakhot Mesoret HaShas link pivots in-app (D-043)
    expect(await within(companion()).findByRole('button', { name: /Open as Primary/ })).toBeTruthy();

    const diff = within(h).getByRole('button', { name: 'Diff' });
    fireEvent.click(diff);
    expect(diff.getAttribute('aria-pressed')).toBe('true');
    await waitFor(() => expect(companion().querySelector('.diff-word') ?? within(h).queryByRole('note')).toBeTruthy());
  });

  it('pivots bidirectionally from Berakhot to a live catalog tractate (Shabbat 150a) with the reverse margin icon and Berakhot companion (D-029)', async () => {
    const shabbatLines = Array.from({ length: 10 }, (_, i) => `שורה ${i + 1} בשבת קנ עא`);
    const shabbatEn = Array.from({ length: 10 }, (_, i) => `Shabbat 150a line ${i + 1}`);
    const fetchFn = vi.fn(async (url: string) => {
      if (url.includes('Shabbat%20150a')) {
        return new Response(
          JSON.stringify({
            ref: 'Shabbat 150a',
            heRef: 'שבת ק״נ א',
            versions: [
              { language: 'he', versionTitle: 'William Davidson Edition - Vocalized Aramaic', license: 'CC-BY-NC', text: shabbatLines },
              { language: 'en', versionTitle: 'William Davidson Edition - English', license: 'CC-BY-NC', text: shabbatEn },
            ],
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );
      }
      return new Response('Not found', { status: 404 });
    });

    const repo = new HybridTextRepository(
      new StaticJsonRepository(inMemoryLoader()),
      new SefariaLiveClient({ fetchFn: fetchFn as unknown as typeof fetch, cache: new MemoryLiveCache() }),
    );
    window.history.replaceState(null, '', '/bavli/berakhot/25b?span=11&parallel=p-b-25b.11--shabbat-150a.8_9&cat=direct-talmud');
    render(
      <DataProvider repo={repo}>
        <App />
      </DataProvider>,
    );

    const h = await header();
    await waitFor(() => expect(h.textContent).toContain('Shabbat 150a:8-9'));
    expect(await within(companion()).findByRole('link', { name: /Continue on Sefaria/ })).toBeTruthy();
    const pivotBtn = await within(companion()).findByRole('button', { name: /Open as Primary/ });
    fireEvent.click(pivotBtn);

    await waitFor(() =>
      expect(path()).toBe('/bavli/shabbat/150a?span=8-9&parallel=p-shabbat-150a.8_9--b-25b.11&cat=direct-talmud&highlight=8-9'),
    );
    await screen.findByRole('heading', { name: 'Shabbat 150a' });
    // Reverse margin icon is present on Shabbat 150a lines 8-9, and Berakhot 25b:11 opens in the companion pane
    const revIcon = await railIcon('Shabbat 150a:8-9');
    expect(revIcon.querySelector('text')!.textContent).toBe('ב');
    await waitFor(() =>
      expect((document.querySelector('[data-companion-header]') as HTMLElement).textContent).toContain('Berakhot 25b:11'),
    );
  });

  it('credits Yefeh Einayim and shows only its dibbur hamatchil below the title bar (English and Hebrew)', async () => {
    const url = '/bavli/3b?span=29&parallel=p-b-3b.29--ruth-rabbah-6.1&cat=midrash';
    renderAt(url);
    let h = await header();
    await waitFor(() => expect(h.textContent).toContain('Ruth Rabbah 6:1'));
    expect(h.textContent).toContain('Midrash · from Berakhot 3b:29');
    expect(h.querySelector('[data-provenance="yefeh-einayim"]')!.textContent).toBe('· via Yefeh Einayim');
    let note = await waitFor(() => companion().querySelector<HTMLElement>('[data-dibbur-hamatchil]')!);
    expect(note.closest('[data-companion-header]')).toBeNull(); // in the scrolling body, not the sticky bar
    expect(note.textContent).toBe('s.v. דא"ר אחא'); // the words he comments on, and no summary of ours (D-081)
    expect(note.querySelector('[lang="he"]')!.getAttribute('dir')).toBe('rtl');
    cleanup();

    window.localStorage.setItem(STORAGE_KEYS.uiLang, '"he"');
    renderAt(url);
    h = await header();
    await waitFor(() => expect(h.textContent).toContain('רות רבה'));
    expect(h.querySelector('[data-provenance="yefeh-einayim"]')!.textContent).toBe('· עפ״י יפה עיניים');
    note = await waitFor(() => companion().querySelector<HTMLElement>('[data-dibbur-hamatchil]')!);
    expect(note.textContent).toBe('ד״ה דא"ר אחא');
    expect(note.getAttribute('dir')).toBe('rtl');
  });

  it('credits Mesoret HaShas in Hebrew, and names the Shared Mishnah mapping as the source of a Sefaria-graph pair (D-046)', async () => {
    window.localStorage.setItem(STORAGE_KEYS.uiLang, '"he"');
    renderAt('/bavli/2b?span=8-10&parallel=p-b-2b.8_10--megillah-20b.4_5&cat=direct-talmud');
    const h = await header();
    await waitFor(() => expect(h.querySelector('[data-provenance]')).toBeTruthy());
    expect(h.querySelector('[data-provenance]')!.textContent).toBe('· עפ״י מסורת הש״ס');
    expect(h.textContent).toContain('מקבילה בבבלי · מתוך ברכות ב׳ ע״ב:ח׳–י׳');
    cleanup();

    window.localStorage.clear();
    renderAt('/bavli/2a?span=1-5&parallel=p-b-2a.1_5--y-1.1.1&cat=shared-mishnah');
    const plain = await header();
    await waitFor(() => expect(plain.textContent).toContain('Yerushalmi Berakhot 1:1:1'));
    expect(plain.querySelector('[data-provenance="sefaria"]')!.textContent).toBe('· Source: Shared Mishnah mapping');
    expect(document.querySelector('[data-dibbur-hamatchil]')).toBeNull();
  });
});

// ---------------------------------------------------------------- Live catalog baseline parallels (D-030)
describe('Live catalog baseline parallels in the reader (D-030)', () => {
  const companion = () => screen.getByRole('complementary');
  const header = async () => (await waitFor(() => document.querySelector<HTMLElement>('[data-companion-header]')))!;

  it('renders Sukkah 2a margin badges, pivots Shared Mishnah to Yerushalmi Sukkah 1:1, and hydrates Tosefta snippets on demand', async () => {
    const fetchFn = vi.fn(async (url: string) => {
      if (url.includes('Sukkah%202a')) {
        return new Response(
          JSON.stringify({
            ref: 'Sukkah 2a',
            heRef: 'סוכה ב׳ א',
            versions: [
              {
                language: 'he',
                versionTitle: 'William Davidson Edition - Vocalized Aramaic',
                license: 'CC-BY-NC',
                text: Array.from({ length: 12 }, (_, i) => (i === 0 ? 'סוכה שהיא גבוהה למעלה מעשרים אמה' : `שורה ${i + 1}`)),
              },
              {
                language: 'en',
                actualLanguage: 'en',
                versionTitle: 'William Davidson Edition - English',
                license: 'CC-BY-NC',
                text: Array.from({ length: 12 }, (_, i) => (i === 0 ? 'MISHNA: A sukka that is higher than twenty cubits' : `Line ${i + 1}`)),
              },
            ],
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );
      }
      if (url.includes('Jerusalem%20Talmud%20Sukkah%201%3A1')) {
        return new Response(
          JSON.stringify({
            ref: 'Jerusalem Talmud Sukkah 1:1',
            versions: [
              {
                language: 'he',
                versionTitle: 'The Jerusalem Talmud, edition by Heinrich W. Guggenheimer. Berlin, De Gruyter, 1999-2015',
                license: 'CC-BY',
                text: ['משנה: סוכה שהיא גבוהה', 'הלכה: גמרא ירושלמי', 'עוד קטע בירושלמי'],
              },
              {
                language: 'en',
                actualLanguage: 'en',
                versionTitle: 'The Jerusalem Talmud, translation and commentary by Heinrich W. Guggenheimer. Berlin, De Gruyter, 1999-2015',
                license: 'CC-BY',
                text: ['Mishnah: A sukkah that is tall', 'Halakhah: Yerushalmi discussion', 'More Yerushalmi text'],
              },
            ],
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );
      }
      if (url.includes('Jerusalem%20Talmud%20Sukkah%201%3A2')) {
        return new Response(
          JSON.stringify({
            ref: 'Jerusalem Talmud Sukkah 1:2',
            versions: [
              {
                language: 'he',
                versionTitle: 'The Jerusalem Talmud, edition by Heinrich W. Guggenheimer. Berlin, De Gruyter, 1999-2015',
                license: 'CC-BY',
                text: ['משנה: והשאינה גבוהה'],
              },
            ],
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );
      }
      if (url.includes('Tosefta%20Eruvin%201')) {
        return new Response(
          JSON.stringify({
            ref: 'Tosefta Eruvin 1',
            indexTitle: 'Tosefta Eruvin',
            versions: [
              { language: 'he', versionTitle: 'Vilna Edition', license: 'Public Domain', text: ['מבוי שהוא גבוה מעשרים אמה', 'שורה שנייה'] },
              { language: 'en', actualLanguage: 'en', versionTitle: 'Sefaria Community Translation', license: 'CC0', text: ['An alleyway higher than twenty cubits', 'Second line'] },
            ],
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );
      }
      return new Response('Not found', { status: 404 });
    });

    const repo = new HybridTextRepository(
      new StaticJsonRepository(inMemoryLoader()),
      new SefariaLiveClient({ fetchFn: fetchFn as unknown as typeof fetch, cache: new MemoryLiveCache() }),
    );
    window.history.replaceState(null, '', '/bavli/sukkah/2a');
    render(
      <DataProvider repo={repo}>
        <App />
      </DataProvider>,
    );

    await screen.findByRole('heading', { name: 'Sukkah 2a' });

    // Margin badges render from precomputed parallels/live-sukkah-bavli-2a.json (zero link API calls)
    const mishnahBtn = await waitFor(() => {
      const b = primary().querySelector<HTMLButtonElement>('button[data-category="shared-mishnah"][data-span="Sukkah 2a:1-2"]');
      expect(b).toBeTruthy();
      return b!;
    });
    expect(mishnahBtn.querySelector('text')!.textContent).toBe('מ');

    const toseftaBtn = await waitFor(() => {
      const b = primary().querySelector<HTMLButtonElement>('button[data-category="tosefta"][data-span="Sukkah 2a:3-4"]');
      expect(b).toBeTruthy();
      return b!;
    });
    expect(toseftaBtn.querySelector('text')!.textContent).toBe('ת');

    // Clicking Tosefta badge hydrates Tosefta Eruvin 1:1 on demand via SefariaLiveClient.getSnippet()
    fireEvent.click(toseftaBtn);
    const hTosefta = await header();
    await waitFor(() => expect(hTosefta.textContent).toContain('Tosefta Eruvin 1:1'));
    await waitFor(() => expect(companion().textContent).toContain('מבוי שהוא גבוה מעשרים אמה'));
    expect(companion().textContent).toContain('An alleyway higher than twenty cubits');
    expect(companion().textContent).toContain('Vilna Edition (Public Domain)');

    // Clicking Shared Mishnah badge opens the Shared Mishnah group; selecting Yerushalmi Sukkah 1:1:1 allows pivoting
    fireEvent.click(mishnahBtn);
    const jt11Btn = await within(companion()).findByRole('button', { name: /Yerushalmi Sukkah 1:1:1/ });
    fireEvent.click(jt11Btn);
    await waitFor(() => expect(companion().textContent).toContain('Mishnah: A sukkah that is tall'));
    fireEvent.click(within(companion()).getByRole('button', { name: /Open as Primary/ }));

    await waitFor(() => expect(path()).toContain('/yerushalmi/sukkah/1:1'));
    await screen.findByRole('heading', { name: 'Yerushalmi Sukkah 1:1' });
  });

  it('renders only quiet text notes in SectionNotes: no parallel buttons and no live status pill (D-046)', () => {
    const { rerender } = render(<SectionNotes talmud="bavli" empty={false} allFiltered={true} />);
    expect(screen.queryByRole('status')).toBeNull();
    expect(screen.queryAllByRole('button')).toHaveLength(0);
    expect(screen.getByText(/hidden by your filters/i)).toBeTruthy();
    rerender(<SectionNotes talmud="yerushalmi" empty={true} allFiltered={false} />);
    expect(screen.getByText('No mapped parallels on this halakha')).toBeTruthy();
    rerender(<SectionNotes talmud="bavli" empty={false} allFiltered={false} />);
    expect(document.body.textContent).toBe('');
  });

  it('shows an outbound Sefaria link in the companion pane when a live snippet truly fails to load (e.g. offline)', async () => {
    let offline = true;
    const fetchFn = vi.fn(async (url: string) => {
      if (url.includes('Taanit%202a')) {
        return new Response(
          JSON.stringify({
            ref: 'Taanit 2a',
            heRef: 'תענית ב׳ א',
            versions: [
              {
                language: 'he',
                versionTitle: 'William Davidson Edition - Vocalized Aramaic',
                license: 'CC-BY-NC',
                text: Array.from({ length: 12 }, (_, i) => `שורה ${i + 1}`),
              },
            ],
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );
      }
      if (offline) return new Response('Offline', { status: 503 });
      return new Response(
        JSON.stringify({ ref: 'Sifrei Devarim 41', indexTitle: 'Sifrei Devarim', versions: [{ language: 'he', versionTitle: 'Hebrew', license: 'Public Domain', text: Array.from({ length: 25 }, () => 'והיה אם שמע') }] }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      );
    });

    const repo = new HybridTextRepository(
      new StaticJsonRepository(inMemoryLoader()),
      new SefariaLiveClient({ fetchFn: fetchFn as unknown as typeof fetch, cache: new MemoryLiveCache(), retryDelaysMs: [] }),
    );
    window.history.replaceState(null, '', '/bavli/taanit/2a?span=11&parallel=p-taanit-2a.11--sifrei-devarim-41.25&cat=midrash');
    render(
      <DataProvider repo={repo}>
        <App />
      </DataProvider>,
    );

    await screen.findByRole('heading', { name: 'Taanit 2a' });
    await waitFor(() => expect(companion().textContent).toContain('This passage could not be loaded.'));
    const link = within(companion()).getByRole('link', { name: /View on Sefaria/ });
    expect(link.getAttribute('href')).toBe('https://www.sefaria.org/Sifrei_Devarim.41.25');

    // "Try again" loads the passage without leaving the page (D-103).
    offline = false;
    fireEvent.click(within(companion()).getByRole('button', { name: 'Try again' }));
    await waitFor(() => expect(companion().textContent).toContain('והיה אם שמע'));
    expect(companion().textContent).not.toContain('could not be loaded');
    expect(within(companion()).queryByRole('button', { name: 'Try again' })).toBeNull();
  });

  it('renders clickable Tosefta Kifshutah provenance links in both EN and pure HE (header and list view, D-032)', async () => {
    const fetchFn = vi.fn(async (url: string) => {
      if (url.includes('Pesachim%2020b')) {
        return new Response(
          JSON.stringify({
            ref: 'Pesachim 20b',
            heRef: 'פסחים כ׳ ב',
            versions: [
              {
                language: 'he',
                versionTitle: 'William Davidson Edition - Vocalized Aramaic',
                license: 'CC-BY-NC',
                text: Array.from({ length: 12 }, (_, i) => `שורה ${i + 1} ארבעה עשר שחל להיות בשבת מבערין`),
              },
              {
                language: 'en',
                actualLanguage: 'en',
                versionTitle: 'William Davidson Edition - English',
                license: 'CC-BY-NC',
                text: Array.from({ length: 12 }, (_, i) => `Line ${i + 1}`),
              },
            ],
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );
      }
      if (url.includes('Jerusalem%20Talmud%20Pesachim%203%3A6')) {
        return new Response(
          JSON.stringify({
            ref: 'Jerusalem Talmud Pesachim 3:6',
            heRef: 'ירושלמי פסחים ג׳:ו׳',
            versions: [
              {
                language: 'he',
                versionTitle: 'Jerusalem Talmud, Guggenheimer',
                license: 'CC-BY-NC',
                text: ['משנה: ארבעה עשר שחל להיות בשבת מבערין את הכל מלפני השבת'],
              },
            ],
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );
      }
      if (url.includes('Tosefta%20Pesachim%20(Lieberman)%203')) {
        return new Response(
          JSON.stringify({
            ref: 'Tosefta Pesachim (Lieberman) 3',
            heRef: 'תוספתא פסחים (ליברמן) ג׳',
            versions: [
              {
                language: 'he',
                versionTitle: 'The Tosefta according to to codex Vienna. Third Augmented Edition, JTS 2001',
                license: 'CC-BY',
                text: Array.from({ length: 12 }, (_, i) => `הלכה ${i + 1} ארבעה עשר שחל להיות בשבת מבערין`),
              },
            ],
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );
      }
      return new Response('Not found', { status: 404 });
    });

    const repo = new HybridTextRepository(
      new StaticJsonRepository(inMemoryLoader()),
      new SefariaLiveClient({ fetchFn: fetchFn as unknown as typeof fetch, cache: new MemoryLiveCache() }),
    );

    // 1. Multi-parallel list view on Pesachim 20b:6 shows clickable TK provenance links on cards
    window.history.replaceState(null, '', '/bavli/pesachim/20b?span=6');
    render(
      <DataProvider repo={repo}>
        <App />
      </DataProvider>,
    );
    await screen.findByRole('heading', { name: 'Pesachim 20b' });
    const listLink = await waitFor(() => {
      const a = companion().querySelector<HTMLAnchorElement>('a[data-provenance="tosefta-kifshutah"]');
      expect(a).toBeTruthy();
      return a!;
    });
    expect(listLink.getAttribute('href')).toMatch(/^https:\/\/www\.sefaria\.org\/Tosefta_Kifshutah_on_Pesachim\./);
    expect(listLink.getAttribute('target')).toBe('_blank');
    expect(listLink.textContent).toMatch(/via Tosefta Kifshutah \d+:\d+/);

    // 2. Open the specific two-hop parallel: header displays clickable EN credit
    cleanup();
    window.history.replaceState(
      null,
      '',
      '/bavli/pesachim/20b?span=6&parallel=p-pesachim-20b.6--jerusalem-talmud-pesachim-3.6.1&cat=direct-talmud',
    );
    render(
      <DataProvider repo={repo}>
        <App />
      </DataProvider>,
    );
    await screen.findByRole('heading', { name: 'Pesachim 20b' });
    const headerLinkEn = await waitFor(() => {
      const a = companion().querySelector<HTMLAnchorElement>('[data-companion-header] a[data-provenance="tosefta-kifshutah"]');
      expect(a).toBeTruthy();
      return a!;
    });
    expect(headerLinkEn.getAttribute('href')).toBe('https://www.sefaria.org/Tosefta_Kifshutah_on_Pesachim.3.10.1');
    expect(headerLinkEn.getAttribute('target')).toBe('_blank');
    expect(headerLinkEn.textContent).toContain('via Tosefta Kifshutah 3:10');

    // 3. Switch UI language to Hebrew: renders pure Hebrew credit with gematria ref and zero Latin letters
    fireEvent.click(screen.getByRole('button', { name: 'ממשק בעברית' }));
    await waitFor(() => {
      const a = companion().querySelector<HTMLAnchorElement>('[data-companion-header] a[data-provenance="tosefta-kifshutah"]');
      expect(a).toBeTruthy();
      expect(a!.textContent).toContain('עפ״י תוספתא כפשוטה ג׳:י׳');
      expect(a!.textContent).not.toMatch(/[A-Za-z]/);
      expect(a!.getAttribute('href')).toBe('https://www.sefaria.org/Tosefta_Kifshutah_on_Pesachim.3.10.1');
    });
  });
});

// ---------------------------------------------------------------- D-035: Seder Moed 12/12 + single-Talmud Shekalim + hyphenated routes
describe('Seder Moed 12/12: single-Talmud Shekalim & hyphenated tractate routes (D-035)', () => {
  const mockLiveFetch = () =>
    vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes('Jerusalem%20Talmud%20Shekalim%201%3A1')) {
        return new Response(
          JSON.stringify({
            ref: 'Jerusalem Talmud Shekalim 1:1',
            heRef: 'ירושלמי שקלים א׳:א׳',
            versions: [
              {
                language: 'he',
                versionTitle: 'The Jerusalem Talmud, edition by Heinrich W. Guggenheimer. Berlin, De Gruyter, 1999-2015',
                license: 'CC-BY',
                text: ['משנה: באחד באדר משמיעין על השקלים ועל הכלאים', 'הלכה: באחד באדר משמיעין על השקלים'],
              },
              {
                language: 'en',
                versionTitle: 'The Jerusalem Talmud, translation and commentary by Heinrich W. Guggenheimer. Berlin, De Gruyter, 1999-2015',
                license: 'CC-BY',
                text: ['MISHNAH: On the first of Adar one announces about the shekels.', 'HALAKHAH: On the first of Adar...'],
              },
            ],
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );
      }
      if (url.includes('Rosh%20Hashanah%202a') || url.includes('Moed%20Katan%202a') || url.includes('Jerusalem%20Talmud%20Rosh%20Hashanah%201%3A1')) {
        const isJt = url.includes('Jerusalem%20Talmud');
        const isMk = url.includes('Moed%20Katan');
        return new Response(
          JSON.stringify({
            ref: isJt ? 'Jerusalem Talmud Rosh Hashanah 1:1' : isMk ? 'Moed Katan 2a' : 'Rosh Hashanah 2a',
            versions: [
              {
                language: 'he',
                versionTitle: isJt
                  ? 'The Jerusalem Talmud, edition by Heinrich W. Guggenheimer. Berlin, De Gruyter, 1999-2015'
                  : 'William Davidson Edition - Vocalized Aramaic',
                license: isJt ? 'CC-BY' : 'CC-BY-NC',
                text: ['מתני׳ ארבעה ראשי שנים הם', 'גמ׳ לשטרות מאי היא'],
              },
              {
                language: 'en',
                versionTitle: isJt
                  ? 'The Jerusalem Talmud, translation and commentary by Heinrich W. Guggenheimer. Berlin, De Gruyter, 1999-2015'
                  : 'William Davidson Edition - English',
                license: isJt ? 'CC-BY' : 'CC-BY-NC',
                text: ['MISHNA: There are four New Years.', 'GEMARA: Regarding documents, what is it?'],
              },
            ],
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );
      }
      return new Response('Not found', { status: 404 });
    });

  it('normalizes /bavli/shekalim/2a -> /yerushalmi/shekalim/1:1 and disables the Bavli toggle in TopBar', async () => {
    const fetchFn = mockLiveFetch();
    const repo = new HybridTextRepository(
      new StaticJsonRepository(inMemoryLoader()),
      new SefariaLiveClient({ fetchFn: fetchFn as unknown as typeof fetch, cache: new MemoryLiveCache() }),
    );

    window.history.replaceState(null, '', '/bavli/shekalim/2a');
    render(
      <DataProvider repo={repo}>
        <App />
      </DataProvider>,
    );

    await screen.findByRole('heading', { name: 'Yerushalmi Shekalim 1:1' });
    await waitFor(() => expect(path()).toBe('/yerushalmi/shekalim/1:1'));

    const header = document.querySelector('header')!;
    const bavliBtn = within(header).getByRole('button', { name: 'Bavli' }) as HTMLButtonElement;
    const jtBtn = within(header).getByRole('button', { name: 'Yerushalmi' }) as HTMLButtonElement;
    expect(bavliBtn.disabled).toBe(true);
    expect(bavliBtn.title).toBe('No Bavli Gemara for Shekalim');
    expect(jtBtn.disabled).toBe(false);
    expect(jtBtn.getAttribute('aria-pressed')).toBe('true');
  });

  it('lists Shekalim only under Yerushalmi on the HomeScreen, falls back to Berakhot when Bavli is clicked, and opens /yerushalmi/shekalim/1:1', async () => {
    const fetchFn = mockLiveFetch();
    const repo = new HybridTextRepository(
      new StaticJsonRepository(inMemoryLoader()),
      new SefariaLiveClient({ fetchFn: fetchFn as unknown as typeof fetch, cache: new MemoryLiveCache() }),
    );

    window.history.replaceState(null, '', '/');
    render(
      <DataProvider repo={repo}>
        <App />
      </DataProvider>,
    );

    const tractateSel = screen.getByLabelText('Tractate') as HTMLSelectElement;
    const values = () => [...tractateSel.options].map((o) => o.value);
    expect(values()).not.toContain('shekalim');

    fireEvent.click(screen.getByRole('button', { name: 'Yerushalmi' }));
    expect(values()).toContain('shekalim');
    fireEvent.change(tractateSel, { target: { value: 'shekalim' } });
    expect(tractateSel.value).toBe('shekalim');
    expect((screen.getByLabelText('Chapter & Halakhah') as HTMLSelectElement).value).toBe('1:1');

    // Clicking Bavli while Yerushalmi-only Shekalim is selected falls back smoothly to Berakhot 2a
    fireEvent.click(screen.getByRole('button', { name: 'Bavli' }));
    expect(tractateSel.value).toBe('berakhot');
    expect(values()).not.toContain('shekalim');
    expect((screen.getByLabelText('Daf') as HTMLSelectElement).value).toBe('2a');

    // Back to Yerushalmi, select Shekalim again and submit: opens /yerushalmi/shekalim/1:1
    fireEvent.click(screen.getByRole('button', { name: 'Yerushalmi' }));
    fireEvent.change(tractateSel, { target: { value: 'shekalim' } });
    fireEvent.click(screen.getByRole('button', { name: /Open/ }));
    await screen.findByRole('heading', { name: 'Yerushalmi Shekalim 1:1' });
    expect(path()).toBe('/yerushalmi/shekalim/1:1');
  });

  it('routes and renders hyphenated multi-word tractates (/bavli/rosh-hashanah/2a, /bavli/moed-katan/2a, /yerushalmi/rosh-hashanah/1:1)', async () => {
    const fetchFn = mockLiveFetch();
    const repo = new HybridTextRepository(
      new StaticJsonRepository(inMemoryLoader()),
      new SefariaLiveClient({ fetchFn: fetchFn as unknown as typeof fetch, cache: new MemoryLiveCache() }),
    );

    for (const [route, heading] of [
      ['/bavli/rosh-hashanah/2a', 'Rosh Hashanah 2a'],
      ['/bavli/moed-katan/2a', 'Moed Katan 2a'],
      ['/yerushalmi/rosh-hashanah/1:1', 'Yerushalmi Rosh Hashanah 1:1'],
    ] as const) {
      cleanup();
      window.history.replaceState(null, '', route);
      render(
        <DataProvider repo={repo}>
          <App />
        </DataProvider>,
      );
      await screen.findByRole('heading', { name: heading });
      expect(path()).toBe(route);
    }
  });

  it('routes Yerushalmi-only Zeraim tractates (peah, sheviit, bikkurim, hyphenated maaser-sheni) and normalizes /bavli/maaser-sheni/2a (D-036)', async () => {
    const fetchFn = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      const match = url.match(/Jerusalem%20Talmud%20([A-Za-z%20]+)%201%3A1/);
      if (match) {
        const book = decodeURIComponent(match[1]!);
        return new Response(
          JSON.stringify({
            ref: `Jerusalem Talmud ${book} 1:1`,
            versions: [
              {
                language: 'he',
                versionTitle: 'The Jerusalem Talmud, edition by Heinrich W. Guggenheimer. Berlin, De Gruyter, 1999-2015',
                license: 'CC-BY',
                text: ['משנה: אלו דברים שאין להם שיעור', 'הלכה: אלו דברים'],
              },
              {
                language: 'en',
                versionTitle: 'The Jerusalem Talmud, translation and commentary by Heinrich W. Guggenheimer. Berlin, De Gruyter, 1999-2015',
                license: 'CC-BY',
                text: ['MISHNAH: These are things without measure.', 'HALAKHAH: These are things.'],
              },
            ],
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );
      }
      return new Response('Not found', { status: 404 });
    });

    const repo = new HybridTextRepository(
      new StaticJsonRepository(inMemoryLoader()),
      new SefariaLiveClient({ fetchFn: fetchFn as unknown as typeof fetch, cache: new MemoryLiveCache() }),
    );

    // 1. /bavli/maaser-sheni/2a normalizes to /yerushalmi/maaser-sheni/1:1 with Bavli toggle disabled
    window.history.replaceState(null, '', '/bavli/maaser-sheni/2a');
    render(
      <DataProvider repo={repo}>
        <App />
      </DataProvider>,
    );
    await screen.findByRole('heading', { name: 'Yerushalmi Maaser Sheni 1:1' });
    await waitFor(() => expect(path()).toBe('/yerushalmi/maaser-sheni/1:1'));
    const header = document.querySelector('header')!;
    const bavliBtn = within(header).getByRole('button', { name: 'Bavli' }) as HTMLButtonElement;
    expect(bavliBtn.disabled).toBe(true);
    expect(bavliBtn.title).toBe("No Bavli Gemara for Ma'aser Sheni");

    // 2. Direct routes for peah, sheviit, and bikkurim render cleanly
    for (const [route, heading] of [
      ['/yerushalmi/peah/1:1', 'Yerushalmi Peah 1:1'],
      ['/yerushalmi/sheviit/1:1', 'Yerushalmi Sheviit 1:1'],
      ['/yerushalmi/bikkurim/1:1', 'Yerushalmi Bikkurim 1:1'],
    ] as const) {
      cleanup();
      window.history.replaceState(null, '', route);
      render(
        <DataProvider repo={repo}>
          <App />
        </DataProvider>,
      );
      await screen.findByRole('heading', { name: heading });
      expect(path()).toBe(route);
    }
  });
});

// ---------------------------------------------------------------- D-037: Macro Book-Level Connections Explorer (/connections)
describe('ConnectionsPage at /connections (D-037)', () => {
  it('stays network-free on /, navigates to /connections fetching only connections.json, and normalizes /connections/', async () => {
    const loader = vi.fn(inMemoryLoader());
    const repo = new StaticJsonRepository(loader);
    window.history.replaceState(null, '', '/');
    render(
      <DataProvider repo={repo}>
        <App />
      </DataProvider>,
    );

    // Home screen stays 100% network-free and exposes the Connections Map link
    expect(loader).not.toHaveBeenCalled();
    const link = screen.getByRole('link', { name: /Connections Map/ });
    expect(link.getAttribute('href')).toBe('/connections');

    fireEvent.click(link);
    await screen.findByRole('heading', { name: 'Connections Across the Rabbinic Corpus' });
    expect(path()).toBe('/connections');
    expect(document.querySelector('header')).toBeNull(); // no Reader TopBar on /connections
    await waitFor(() => expect(screen.getByTestId('stat-visible').textContent).not.toBe('—'));
    expect(loader.mock.calls.map((c) => c[0])).toEqual(['connections.json']);

    // Trailing slash /connections/ normalizes via replaceState to /connections
    cleanup();
    window.history.replaceState(null, '', '/connections/');
    render(
      <DataProvider repo={new StaticJsonRepository(inMemoryLoader())}>
        <App />
      </DataProvider>,
    );
    await screen.findByRole('heading', { name: 'Connections Across the Rabbinic Corpus' });
    expect(path()).toBe('/connections');
  });

  it('filters dynamically by Category, Provenance, Scope, and Book selection, and navigates into the reader', async () => {
    renderAt('/connections');
    await screen.findByRole('heading', { name: 'Connections Across the Rabbinic Corpus' });
    await waitFor(() => expect(screen.getByTestId('stat-visible').textContent).not.toBe('—'));

    const parseNum = (id: string) => Number(screen.getByTestId(id).textContent!.replace(/,/g, ''));
    const totalAll = parseNum('stat-visible');
    const withinAll = parseNum('stat-within');
    const crossAll = parseNum('stat-cross');
    expect(totalAll).toBeGreaterThan(10000);
    expect(withinAll + crossAll).toBe(totalAll);

    // SVG ring renders all 4 corpora and within-book self-loop petals
    const svg = screen.getByRole('img', { name: 'Macro book-level connections ring across Bavli, Yerushalmi, Tosefta, and Midrash' });
    expect(svg.querySelector('path[data-self-loop="bavli:berakhot"]')).toBeTruthy();
    expect(svg.querySelector('g[data-node-id="bavli:berakhot"]')).toBeTruthy();

    // Filter by Scope: Within masechet
    const scopeGroup = screen.getByRole('group', { name: 'Scope' });
    fireEvent.click(within(scopeGroup).getByRole('button', { name: 'Within masechet' }));
    expect(parseNum('stat-visible')).toBe(withinAll);
    expect(parseNum('stat-cross')).toBe(0);

    // Filter by Scope: Across books
    fireEvent.click(within(scopeGroup).getByRole('button', { name: 'Across books' }));
    expect(parseNum('stat-visible')).toBe(crossAll);
    expect(parseNum('stat-within')).toBe(0);

    // Combine Category: Tosefta + Provenance: Tosefta Kifshutah (after resetting scope to All)
    fireEvent.click(within(scopeGroup).getByRole('button', { name: 'All' }));
    const catGroup = screen.getByRole('group', { name: 'Category' });
    const provGroup = screen.getByRole('group', { name: 'Source' });
    fireEvent.click(within(catGroup).getByRole('button', { name: 'Tosefta' }));
    const toseftaAll = parseNum('stat-visible');
    expect(toseftaAll).toBeGreaterThan(0);
    expect(toseftaAll).toBeLessThan(totalAll);

    fireEvent.click(within(provGroup).getByRole('button', { name: 'Tosefta Kifshutah' }));
    const toseftaTk = parseNum('stat-visible');
    expect(toseftaTk).toBeGreaterThan(0);
    expect(toseftaTk).toBeLessThan(toseftaAll);

    // D-041: Category: Tosefta + Source: Yefeh Einayim now reflects corroborated Berakhot Tosefta citations (> 0)
    fireEvent.click(within(provGroup).getByRole('button', { name: 'Yefeh Einayim' }));
    const toseftaYe = parseNum('stat-visible');
    expect(toseftaYe).toBeGreaterThanOrEqual(5);
    expect(screen.getByText(/multiple independent sources/i)).toBeTruthy();

    // Reset restores full totals
    fireEvent.click(screen.getByRole('button', { name: 'Reset filters' }));
    expect(parseNum('stat-visible')).toBe(totalAll);

    // Select Bavli Berakhot on the ring -> shows within-book self-parallels and Open in Reader link
    fireEvent.click(svg.querySelector('g[data-node-id="bavli:berakhot"]')!);
    const inspector = screen.getByRole('region', { name: 'Bavli Berakhot' });
    expect(within(inspector).getByText('Within-book self-parallels')).toBeTruthy();
    const openLink = within(inspector).getByRole('link', { name: /Open in Reader/ });
    expect(openLink.getAttribute('href')).toBe('/bavli/berakhot/2a');

    // Clicking Open in Reader navigates straight into the reader
    fireEvent.click(openLink);
    await screen.findByRole('heading', { name: 'Berakhot 2a' });
    expect(path()).toBe('/bavli/berakhot/2a');
  });

  it('renders multi-source provenance badges in the reader header for corroborated parallels in EN and pure HE (D-041)', async () => {
    // Triple-corroborated Berakhot 13a:1-3 -> Tosefta Berakhot (Lieberman) 1:11 (Baseline + TK 1:11 + Yefeh Einayim)
    const url = '/bavli/berakhot/13a?span=1-3&parallel=p-b-13a.1_3--tosefta-berakhot-lieberman-1.11&cat=tosefta';
    renderAt(url);
    const hEn = await waitFor(() => document.querySelector<HTMLElement>('[data-companion-header]')!);
    await waitFor(() => expect(hEn.querySelector('[data-multi-provenance]')).toBeTruthy());
    expect(hEn.querySelector('[data-provenance="sefaria"]')?.textContent).toMatch(/^Sefaria link index/);
    const tkLinkEn = hEn.querySelector<HTMLAnchorElement>('a[data-provenance="tosefta-kifshutah"]')!;
    expect(tkLinkEn).toBeTruthy();
    expect(tkLinkEn.textContent).toContain('Tosefta Kifshutah 1:11');
    expect(tkLinkEn.getAttribute('href')).toMatch(/^https:\/\/www\.sefaria\.org\/Tosefta_Kifshutah_on_Berakhot\./);
    expect(hEn.querySelector('[data-provenance="yefeh-einayim"]')?.textContent).toBe('Yefeh Einayim');
    cleanup();

    window.localStorage.setItem(STORAGE_KEYS.uiLang, '"he"');
    renderAt(url);
    const hHe = await waitFor(() => document.querySelector<HTMLElement>('[data-companion-header]')!);
    await waitFor(() => expect(hHe.querySelector('[data-multi-provenance]')).toBeTruthy());
    const multiHe = hHe.querySelector('[data-multi-provenance]')!;
    expect(multiHe.textContent).not.toMatch(/[A-Za-z]/);
    expect(hHe.querySelector('[data-provenance="sefaria"]')?.textContent).toMatch(/^מפתח הקישורים של ספריא/);
    expect(hHe.querySelector('a[data-provenance="tosefta-kifshutah"]')?.textContent).toContain('תוספתא כפשוטה א׳:י״א');
    expect(hHe.querySelector('[data-provenance="yefeh-einayim"]')?.textContent).toBe('יפה עיניים');
  });

  it('renders pure Hebrew RTL content on /connections with zero Latin characters', async () => {
    window.localStorage.setItem(STORAGE_KEYS.uiLang, '"he"');
    renderAt('/connections');
    await screen.findByRole('heading', { name: 'מפת הקשרים בין ספרי חז״ל' });
    await waitFor(() => expect(screen.getByTestId('stat-visible').textContent).not.toBe('—'));

    const main = screen.getByRole('main');
    expect(main.getAttribute('dir')).toBe('rtl');
    expect(main.getAttribute('lang')).toBe('he');
    expect(main.textContent).not.toMatch(/[A-Za-z]/);
  });
});

// ---------------------------------------------------------------- D-038: Seder Nashim Batch 1 (Yevamot & Ketubot)
describe('Seder Nashim Batch 1: Yevamot & Ketubot routes (D-038)', () => {
  it('routes and renders /bavli/yevamot/2a, /yerushalmi/yevamot/1:1, and /bavli/ketubot/2a with both Talmud toggles enabled', async () => {
    const fetchFn = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes('Jerusalem%20Talmud%20Yevamot%201%3A1')) {
        return new Response(
          JSON.stringify({
            ref: 'Jerusalem Talmud Yevamot 1:1',
            heRef: 'ירושלמי יבמות א׳:א׳',
            versions: [
              {
                language: 'he',
                versionTitle: 'The Jerusalem Talmud, edition by Heinrich W. Guggenheimer. Berlin, De Gruyter, 1999-2015',
                license: 'CC-BY',
                text: ['משנה: חמש עשרה נשים פוטרות צרותיהן', 'הלכה: חמש עשרה נשים'],
              },
              {
                language: 'en',
                versionTitle: 'The Jerusalem Talmud, translation and commentary by Heinrich W. Guggenheimer. Berlin, De Gruyter, 1999-2015',
                license: 'CC-BY',
                text: ['MISHNAH: Fifteen women exempt their co-wives.', 'HALAKHAH: Fifteen women.'],
              },
            ],
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );
      }
      if (url.includes('Yevamot%202a') || url.includes('Ketubot%202a')) {
        const isKet = url.includes('Ketubot');
        return new Response(
          JSON.stringify({
            ref: isKet ? 'Ketubot 2a' : 'Yevamot 2a',
            versions: [
              {
                language: 'he',
                versionTitle: 'William Davidson Edition - Vocalized Aramaic',
                license: 'CC-BY-NC',
                text: [isKet ? 'מתני׳ בתולה נשאת ליום הרביעי' : 'מתני׳ חמש עשרה נשים פוטרות צרותיהן', 'גמ׳ מאי טעמא'],
              },
              {
                language: 'en',
                versionTitle: 'William Davidson Edition - English',
                license: 'CC-BY-NC',
                text: [isKet ? 'MISHNA: A virgin is married on Wednesday.' : 'MISHNA: Fifteen women exempt their rival wives.', 'GEMARA: What is the reason?'],
              },
            ],
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );
      }
      return new Response('Not found', { status: 404 });
    });

    const repo = new HybridTextRepository(
      new StaticJsonRepository(inMemoryLoader()),
      new SefariaLiveClient({ fetchFn: fetchFn as unknown as typeof fetch, cache: new MemoryLiveCache() }),
    );

    for (const [route, heading] of [
      ['/bavli/yevamot/2a', 'Yevamot 2a'],
      ['/yerushalmi/yevamot/1:1', 'Yerushalmi Yevamot 1:1'],
      ['/bavli/ketubot/2a', 'Ketubot 2a'],
    ] as const) {
      cleanup();
      window.history.replaceState(null, '', route);
      render(
        <DataProvider repo={repo}>
          <App />
        </DataProvider>,
      );
      await screen.findByRole('heading', { name: heading });
      expect(path()).toBe(route);
      const header = document.querySelector('header')!;
      expect((within(header).getByRole('button', { name: 'Bavli' }) as HTMLButtonElement).disabled).toBe(false);
      expect((within(header).getByRole('button', { name: 'Yerushalmi' }) as HTMLButtonElement).disabled).toBe(false);
    }
  });

  it('routes and renders Nedarim, Nazir, and Sotah (Bavli and Yerushalmi) with both Talmud toggles enabled (D-038 Batch 2)', async () => {
    const fetchFn = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      const jtMatch = url.match(/Jerusalem%20Talmud%20(Nedarim|Nazir|Sotah|Gittin|Kiddushin|Bava%20Kamma|Bava%20Metzia|Bava%20Batra)%201%3A1/);
      if (jtMatch) {
        const book = decodeURIComponent(jtMatch[1]!);
        return new Response(
          JSON.stringify({
            ref: `Jerusalem Talmud ${book} 1:1`,
            versions: [
              {
                language: 'he',
                versionTitle: 'The Jerusalem Talmud, edition by Heinrich W. Guggenheimer. Berlin, De Gruyter, 1999-2015',
                license: 'CC-BY',
                text: ['משנה: כל כינויי נדרים', 'הלכה: כל כינויי נדרים'],
              },
              {
                language: 'en',
                versionTitle: 'The Jerusalem Talmud, translation and commentary by Heinrich W. Guggenheimer. Berlin, De Gruyter, 1999-2015',
                license: 'CC-BY',
                text: ['MISHNAH: All substitutes for vows.', 'HALAKHAH: All substitutes.'],
              },
            ],
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );
      }
      const bvMatch = url.match(/(Nedarim|Nazir|Sotah|Gittin|Kiddushin|Bava%20Kamma|Bava%20Metzia|Bava%20Batra)%20(2a|119a)/);
      if (bvMatch) {
        const book = decodeURIComponent(bvMatch[1]!);
        const amud = bvMatch[2]!;
        return new Response(
          JSON.stringify({
            ref: `${book} ${amud}`,
            versions: [
              {
                language: 'he',
                versionTitle: 'William Davidson Edition - Vocalized Aramaic',
                license: 'CC-BY-NC',
                text: ['מתני׳ כל כינויי נדרים', 'גמ׳ מאי טעמא'],
              },
              {
                language: 'en',
                versionTitle: 'William Davidson Edition - English',
                license: 'CC-BY-NC',
                text: ['MISHNA: All substitutes.', 'GEMARA: What is the reason?'],
              },
            ],
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );
      }
      return new Response('Not found', { status: 404 });
    });

    const repo = new HybridTextRepository(
      new StaticJsonRepository(inMemoryLoader()),
      new SefariaLiveClient({ fetchFn: fetchFn as unknown as typeof fetch, cache: new MemoryLiveCache() }),
    );

    for (const [route, heading] of [
      ['/bavli/nedarim/2a', 'Nedarim 2a'],
      ['/yerushalmi/nedarim/1:1', 'Yerushalmi Nedarim 1:1'],
      ['/bavli/nazir/2a', 'Nazir 2a'],
      ['/yerushalmi/nazir/1:1', 'Yerushalmi Nazir 1:1'],
      ['/bavli/sotah/2a', 'Sotah 2a'],
      ['/yerushalmi/sotah/1:1', 'Yerushalmi Sotah 1:1'],
      ['/bavli/gittin/2a', 'Gittin 2a'],
      ['/yerushalmi/gittin/1:1', 'Yerushalmi Gittin 1:1'],
      ['/bavli/kiddushin/2a', 'Kiddushin 2a'],
      ['/yerushalmi/kiddushin/1:1', 'Yerushalmi Kiddushin 1:1'],
      ['/bavli/bava-kamma/2a', 'Bava Kamma 2a'],
      ['/yerushalmi/bava-kamma/1:1', 'Yerushalmi Bava Kamma 1:1'],
      ['/bavli/bava-metzia/2a', 'Bava Metzia 2a'],
      ['/bavli/bava-metzia/119a', 'Bava Metzia 119a'],
      ['/bavli/bava-batra/2a', 'Bava Batra 2a'],
      ['/yerushalmi/bava-batra/1:1', 'Yerushalmi Bava Batra 1:1'],
    ] as const) {
      cleanup();
      window.history.replaceState(null, '', route);
      render(
        <DataProvider repo={repo}>
          <App />
        </DataProvider>,
      );
      await screen.findByRole('heading', { name: heading });
      expect(path()).toBe(route);
      const header = document.querySelector('header')!;
      expect((within(header).getByRole('button', { name: 'Bavli' }) as HTMLButtonElement).disabled).toBe(false);
      expect((within(header).getByRole('button', { name: 'Yerushalmi' }) as HTMLButtonElement).disabled).toBe(false);
    }
  });
});

// ---------------------------------------------------------------- D-043: Seder Kodashim (Bavli-only), Tamid 25b & Niddah
describe('48 / 48 Shas: Bavli-only Kodashim, Tamid from 25b & Yerushalmi Niddah (D-043)', () => {
  const mockLiveFetch = () =>
    vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      const jt = url.match(/Jerusalem%20Talmud%20Niddah%20(\d+)%3A(\d+)/);
      if (jt) {
        return new Response(
          JSON.stringify({
            ref: `Jerusalem Talmud Niddah ${jt[1]}:${jt[2]}`,
            versions: [
              {
                language: 'he',
                versionTitle: 'The Jerusalem Talmud, edition by Heinrich W. Guggenheimer. Berlin, De Gruyter, 1999-2015',
                license: 'CC-BY',
                text: ['הלכה: שורה ראשונה', 'שורה שנייה'],
              },
              {
                language: 'en',
                versionTitle: 'The Jerusalem Talmud, translation and commentary by Heinrich W. Guggenheimer. Berlin, De Gruyter, 1999-2015',
                license: 'CC-BY',
                text: ['HALAKHAH: First line.', 'Second line.'],
              },
            ],
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );
      }
      const bv = url.match(/\/(Zevachim|Tamid|Niddah)%20(\d+[ab])/);
      if (bv) {
        return new Response(
          JSON.stringify({
            ref: `${bv[1]} ${bv[2]}`,
            versions: [
              { language: 'he', versionTitle: 'William Davidson Edition - Vocalized Aramaic', license: 'CC-BY-NC', text: ['מתני׳ שורה ראשונה', 'גמ׳ שורה שנייה'] },
              { language: 'en', versionTitle: 'William Davidson Edition - English', license: 'CC-BY-NC', text: ['MISHNA: First line.', 'GEMARA: Second line.'] },
            ],
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );
      }
      return new Response('Not found', { status: 404 });
    });

  const renderLive = (route: string) => {
    const repo = new HybridTextRepository(
      new StaticJsonRepository(inMemoryLoader()),
      new SefariaLiveClient({ fetchFn: mockLiveFetch() as unknown as typeof fetch, cache: new MemoryLiveCache() }),
    );
    window.history.replaceState(null, '', route);
    render(
      <DataProvider repo={repo}>
        <App />
      </DataProvider>,
    );
  };

  it('normalizes /yerushalmi/zevachim/1:1 -> /bavli/zevachim/2a and disables the Yerushalmi toggle for Bavli-only Kodashim', async () => {
    renderLive('/yerushalmi/zevachim/1:1');
    await screen.findByRole('heading', { name: 'Zevachim 2a' });
    await waitFor(() => expect(path()).toBe('/bavli/zevachim/2a'));
    const header = document.querySelector('header')!;
    const bavliBtn = within(header).getByRole('button', { name: 'Bavli' }) as HTMLButtonElement;
    const jtBtn = within(header).getByRole('button', { name: 'Yerushalmi' }) as HTMLButtonElement;
    expect(jtBtn.disabled).toBe(true);
    expect(bavliBtn.disabled).toBe(false);
    expect(bavliBtn.getAttribute('aria-pressed')).toBe('true');
  });

  it('opens Tamid on 25b: /bavli/tamid/2a normalizes to 25b and the daf picker lists only 25b–33b', async () => {
    renderLive('/bavli/tamid/2a');
    await screen.findByRole('heading', { name: 'Tamid 25b' });
    await waitFor(() => expect(path()).toBe('/bavli/tamid/25b'));
    const daf = within(document.querySelector('header')!).getByRole('combobox', { name: 'Go to daf and amud' }) as HTMLSelectElement;
    expect(daf.options).toHaveLength(17);
    expect([daf.options[0]!.textContent, daf.options[16]!.textContent]).toEqual(['Daf 25b', 'Daf 33b']);
  });

  it('routes /yerushalmi/niddah/4:7 (the last Yerushalmi Niddah halakha) with both Talmud toggles enabled', async () => {
    renderLive('/yerushalmi/niddah/4:7');
    await screen.findByRole('heading', { name: 'Yerushalmi Niddah 4:7' });
    expect(path()).toBe('/yerushalmi/niddah/4:7');
    const header = document.querySelector('header')!;
    expect((within(header).getByRole('button', { name: 'Bavli' }) as HTMLButtonElement).disabled).toBe(false);
    expect((within(header).getByRole('button', { name: 'Yerushalmi' }) as HTMLButtonElement).disabled).toBe(false);
  });
});

// ---------------------------------------------------------------- HomeScreen tractate list filtered by Talmud
describe('HomeScreen tractate dropdown lists only tractates in the selected Talmud', () => {
  const tractateValues = () => [...(screen.getByLabelText('Tractate') as HTMLSelectElement).options].map((o) => o.value);

  it('Bavli lists the 37 Bavli tractates (no Peah–Bikkurim or Shekalim) with no single-Talmud suffixes', () => {
    renderAt('/');
    expect(tractateValues()).toEqual(tractatesForTalmud('bavli'));
    expect(tractateValues()).toHaveLength(37);
    for (const jtOnly of ['peah', 'bikkurim', 'shekalim']) expect(tractateValues()).not.toContain(jtOnly);
    expect(tractateValues()).toContain('zevachim');
    expect(tractateValues()).toContain('tamid');
    const sel = screen.getByLabelText('Tractate') as HTMLSelectElement;
    for (const o of sel.options) expect(o.textContent).not.toMatch(/only|בלבד/);
  });

  it('Yerushalmi lists the 39 Yerushalmi tractates (no Zevachim or Tamid) in English and pure Hebrew', () => {
    renderAt('/');
    fireEvent.click(screen.getByRole('button', { name: 'Yerushalmi' }));
    expect(tractateValues()).toEqual(tractatesForTalmud('yerushalmi'));
    expect(tractateValues()).toHaveLength(39);
    for (const bOnly of ['zevachim', 'menachot', 'chullin', 'tamid']) expect(tractateValues()).not.toContain(bOnly);
    expect(tractateValues()).toContain('peah');
    expect(tractateValues()).toContain('niddah');

    fireEvent.click(screen.getByRole('button', { name: 'ממשק בעברית' }));
    const sel = screen.getByLabelText('מסכת') as HTMLSelectElement;
    expect([...sel.options].map((o) => o.value)).toEqual(tractatesForTalmud('yerushalmi'));
    for (const o of sel.options) expect(o.textContent, o.value).not.toMatch(/[A-Za-z]/);
  });

  it('switching to Yerushalmi with Bavli-only Tamid selected falls back to Berakhot 1:1, keeping the select valid', () => {
    renderAt('/');
    const sel = screen.getByLabelText('Tractate') as HTMLSelectElement;
    fireEvent.change(sel, { target: { value: 'tamid' } });
    expect(sel.value).toBe('tamid');
    expect((screen.getByLabelText('Daf') as HTMLSelectElement).value).toBe('25b');

    fireEvent.click(screen.getByRole('button', { name: 'Yerushalmi' }));
    expect(sel.value).toBe('berakhot');
    expect(tractateValues()).toContain(sel.value);
    expect((screen.getByLabelText('Chapter & Halakhah') as HTMLSelectElement).value).toBe('1:1');

    // Niddah has both Talmuds, so it survives a corpus switch
    fireEvent.change(sel, { target: { value: 'niddah' } });
    fireEvent.click(screen.getByRole('button', { name: 'Bavli' }));
    expect(sel.value).toBe('niddah');
    expect((screen.getByLabelText('Daf') as HTMLSelectElement).value).toBe('2a');
  });
});

// ---------------------------------------------------------------- D-044 / D-045 / D-082: Home Screen reader preview (four passages)
describe('Home Screen reader preview (D-082: four passages)', () => {
  const preview = () => document.querySelector('[data-home-preview]') as HTMLElement;
  const tabs = () => within(preview()).getAllByRole('tab');
  const rail = () => within(preview()).getByRole('complementary', { name: 'On this amud' });
  const source = () => preview().querySelector('[data-preview-source]')!.textContent;
  /** Button text without the badge's Hebrew glyph (the SVG letter is aria-hidden). */
  const label = (b: HTMLElement) => b.getAttribute('aria-label') ?? (b.textContent ?? '').replace(/[\u0590-\u05FF]/g, '');
  const marks = (sel: string) => [...preview().querySelectorAll(`${sel} .diff-word`)].map((n) => n.textContent);
  const openLink = () => within(preview()).getByRole('link', { name: /^Open in Reader: / });
  const LOW = 'Few words in common, so differences are not highlighted';

  const PASSAGES = [
    {
      tab: 'Shabbat 39aHeat from the sun',
      ref: 'Shabbat 39a',
      line: 'line 5',
      heading: 'Talmud · Yerushalmi Shabbat 3:3:6',
      source: 'Source: Sefaria link index · Tosefta Kifshutah 2:22 · Yefeh Einayim · Mareh HaPanim 3:3',
      href: '/bavli/shabbat/39a?span=5&parallel=p-shabbat-39a.5--jerusalem-talmud-shabbat-3.3.6&cat=direct-talmud',
      bavli: /One may slightly roast an egg on a hot rooftop/,
      parallel: /one soft-boils eggs on a boiling hot whitewashed roof/,
      rail: ['Talmud3', 'Tosefta2'],
      links: ['/bavli/shabbat/39a?span=5&parallel=p-shabbat-39a.5--tosefta-shabbat-lieberman-2.22&cat=tosefta'],
      low: false,
    },
    {
      tab: 'Berakhot 33bPraises in prayer',
      ref: 'Berakhot 33b',
      line: 'lines 21-22',
      heading: 'Talmud · Yerushalmi Berakhot 9:1:6',
      source: 'Source: Sefaria link index (Mesorat HaShas link) · Yefeh Einayim · Mareh HaPanim 9:1',
      href: '/bavli/berakhot/33b?span=21-22&parallel=p-b-33b.21_22--y-9.1.6&cat=direct-talmud',
      bavli: /Have you concluded all of the praises of your Master/,
      parallel: /you are not permitted to add to the formula the Sages coined/,
      rail: ['Shared Mishnah1', 'Talmud9', 'Midrash1'],
      links: [
        '/bavli/berakhot/33b?span=16&parallel=p-b-33b.16--y-5.3.1&cat=shared-mishnah',
        '/bavli/berakhot/33b?span=22&parallel=p-b-33b.22--midrash-tehillim-19.2&cat=midrash',
      ],
      low: true,
    },
    {
      tab: 'Shabbat 149bInterest within a household',
      ref: 'Shabbat 149b',
      line: 'line 2',
      heading: 'Talmud · Yerushalmi Bava Metzia 5:5:8',
      source: 'Source: Yefeh Einayim',
      href: '/bavli/shabbat/149b?span=2&parallel=p-shabbat-149b.2--jerusalem-talmud-bava-metzia-5.5.8&cat=direct-talmud',
      bavli: /It is permitted to loan to one’s children and family members/,
      parallel: /A person may borrow from his sons or daughters on interest/,
      rail: ['Talmud2', 'Midrash2'],
      links: ['/bavli/shabbat/149b?span=10&parallel=p-shabbat-149b.10--mekhilta-derabbi-shimon-ben-yochai-15.1&cat=midrash'],
      low: true,
    },
    {
      tab: 'Berakhot 30aDirection of prayer',
      ref: 'Berakhot 30a',
      line: 'line 9',
      heading: 'Talmud · Yerushalmi Berakhot 4:5:4-5',
      source: 'Source: Yefeh Einayim · Mareh HaPanim 4:5',
      href: '/bavli/berakhot/30a?span=9&parallel=p-b-30a.9--y-4.5.4_5&cat=direct-talmud',
      bavli: /in the Diaspora should focus his heart toward Eretz Yisrael/,
      parallel: /turn their faces towards the Temple Mount/,
      rail: ['Shared Mishnah1', 'Talmud8', 'Tosefta5', 'Midrash2'],
      links: [],
      low: false,
    },
  ] as const;

  /** The four parallels of Berakhot 30a. */
  const VIEWS = [
    { view: 'yerushalmi', rail: 'Talmud 8', pill: 'Yerushalmi 4:5', margin: 'Show the Talmud parallel', heading: 'Talmud · Yerushalmi Berakhot 4:5:4-5', source: 'Source: Yefeh Einayim · Mareh HaPanim 4:5', line: 'line 9', href: PASSAGES[3].href, readerCitation: 'Yerushalmi Berakhot 4:5:4-5', english: PASSAGES[3].parallel },
    {
      view: 'tosefta',
      rail: 'Tosefta 5',
      pill: 'Tosefta 3:16',
      margin: 'Show the Tosefta parallel',
      heading: 'Tosefta · Tosefta Berakhot 3:16',
      source: 'Source: Sefaria link index (Mesorat HaShas link) · Tosefta Kifshutah 3:16',
      line: 'line 9',
      href: '/bavli/berakhot/30a?span=9&parallel=p-b-30a.8_9--tosefta-berakhot-3.16&cat=tosefta',
      readerCitation: 'Tosefta Berakhot 3:16',
      english: /Those that are standing in Yerushalayim \[should\] direct their hearts towards Bet Hamikdash/,
    },
    {
      view: 'midrash',
      rail: 'Midrash 2',
      pill: 'Shir HaShirim Rabbah',
      margin: 'Show the Midrash parallel',
      heading: 'Midrash · Shir HaShirim Rabbah 4:4:8',
      source: 'Source: Sefaria link index (Mesorat HaShas link)',
      line: 'line 9',
      href: '/bavli/berakhot/30a?span=9&parallel=p-b-30a.9--shir-hashirim-rabbah-4.4.8&cat=midrash',
      readerCitation: 'Shir HaShirim Rabbah 4:4:8',
      english: /toward which all mouths \[piyot\] pray/,
    },
    {
      view: 'mishnah',
      rail: 'Shared Mishnah 1',
      pill: null,
      margin: 'Show the Mishnah parallel',
      heading: 'Shared Mishnah · Yerushalmi Berakhot 4:6:1',
      source: 'Source: Shared Mishnah mapping',
      line: 'line 17',
      href: '/bavli/berakhot/30a?span=17&parallel=p-b-30a.17--y-4.6.1&cat=shared-mishnah',
      readerCitation: 'Yerushalmi Berakhot 4:6:1',
      english: /Musaph prayer is said only in an organized community/,
    },
  ] as const;

  const expectPassage = (i: number) => {
    const p = PASSAGES[i]!;
    expect(tabs().map((b) => b.getAttribute('aria-selected'))).toEqual(PASSAGES.map((_, k) => String(k === i)));
    expect(tabs().map((b) => b.tabIndex)).toEqual(PASSAGES.map((_, k) => (k === i ? 0 : -1)));
    const panel = within(preview()).getByRole('tabpanel');
    expect(panel.getAttribute('aria-labelledby')).toBe(tabs()[i]!.id);
    expect(tabs()[i]!.getAttribute('aria-controls')).toBe(panel.id);
    expect(preview().getAttribute('aria-label')).toBe(`A preview of the reader: ${p.ref} beside its parallels`);
    expect(panel.textContent).toContain(`${p.ref} · ${p.line}`);
    expect(panel.textContent).toContain(`Bavli · ${p.ref}`);
    expect(within(panel).getByText(p.heading)).toBeTruthy();
    expect(source()).toBe(p.source);
    expect(panel.textContent).toMatch(p.bavli);
    expect(panel.textContent).toMatch(p.parallel);
    // Diff marks on both sides, or the reader's own line when too few words are shared
    expect(marks('[data-preview-primary]').length > 0).toBe(!p.low);
    expect(marks('[data-preview-parallel]').length > 0).toBe(!p.low);
    expect(within(panel).queryByText(LOW) !== null).toBe(p.low);
    // Every rail row works: a button switches the card, a link opens a real parallel in the reader
    const rows = [...rail().querySelectorAll('li')].map((li) => li.firstElementChild as HTMLElement);
    expect(rows.map(label)).toEqual(p.rail);
    expect(within(rail()).queryAllByRole('link').map((a) => a.getAttribute('href'))).toEqual(p.links);
    expect(openLink().textContent).toBe('Open in Reader →');
    expect(openLink().getAttribute('aria-label')).toBe(`Open in Reader: ${p.ref}`);
    expect(openLink().getAttribute('href')).toBe(p.href);
  };

  const expectView = (v: (typeof VIEWS)[number]) => {
    expect(preview().getAttribute('data-view')).toBe(v.view);
    expect(within(preview()).getByText(v.heading)).toBeTruthy();
    expect(source()).toBe(v.source);
    expect(preview().textContent).toContain(`Berakhot 30a · ${v.line}`);
    expect(preview().textContent).toMatch(v.english);
    // Exactly one rail row, one margin icon and (where a line has several parallels) one pill are pressed
    const pressed = within(preview())
      .getAllByRole('button')
      .filter((b) => b.getAttribute('aria-pressed') === 'true' && !['Bilingual', 'Diff'].includes(b.textContent ?? ''));
    expect(pressed.map(label)).toEqual([v.margin, ...(v.pill ? [v.pill] : []), v.rail.replace(/ (\d+)$/, '$1')]);
    expect(marks('[data-preview-primary]').length).toBeGreaterThan(0);
    expect(marks('[data-preview-parallel]').length).toBeGreaterThan(0);
    expect(openLink().getAttribute('href')).toBe(v.href);
  };

  it('opens on Shabbat 39a and switches between four complete passages, with zero network requests on `/`', () => {
    const loader = vi.fn(async () => {
      throw new Error('no requests on /');
    });
    window.history.replaceState(null, '', '/');
    render(
      <DataProvider repo={new StaticJsonRepository(loader)}>
        <App />
      </DataProvider>,
    );
    expect(within(preview()).getByRole('tablist', { name: 'Passages' })).toBeTruthy();
    expect(tabs().map((b) => b.textContent)).toEqual(PASSAGES.map((p) => p.tab));
    expectPassage(0);
    // Hebrew in SBL Hebrew blocks with explicit RTL
    const he = preview().querySelectorAll('p[lang="he"]');
    expect(he.length).toBe(2);
    he.forEach((p) => {
      expect(p.getAttribute('dir')).toBe('rtl');
      expect(p.className).toContain('he-text');
    });
    for (const i of [1, 2, 3, 0]) {
      fireEvent.click(tabs()[i]!);
      expectPassage(i);
    }
    expect(loader).not.toHaveBeenCalled();
    expect(path()).toBe('/');
  });

  it('moves between the tabs with the arrow keys, Home and End, mirrored in Hebrew', async () => {
    renderAt('/');
    const press = (key: string) => fireEvent.keyDown(document.activeElement!, { key });
    const at = () => tabs().findIndex((b) => b.getAttribute('aria-selected') === 'true');
    tabs()[0]!.focus();
    for (const [key, i] of [['ArrowRight', 1], ['End', 3], ['ArrowRight', 0], ['ArrowLeft', 3], ['Home', 0]] as const) {
      press(key);
      expect(at()).toBe(i);
      expect(document.activeElement).toBe(tabs()[i]);
    }
    fireEvent.click(screen.getByRole('button', { name: 'ממשק בעברית' }));
    await screen.findByRole('heading', { level: 1, name: 'בין התלמודים' });
    tabs()[0]!.focus();
    press('ArrowLeft');
    expect(at()).toBe(1);
  });

  it('switches Berakhot 30a between its four parallels from the rail, the pills and the margin icons', () => {
    renderAt('/');
    expect(within(preview()).queryByRole('group', { name: 'Parallel shown' })).toBeNull(); // one parallel, no switch
    fireEvent.click(tabs()[3]!);
    const [y, tos, mid, mish] = VIEWS;
    for (const v of [tos, mid, mish, y]) {
      fireEvent.click(within(rail()).getByRole('button', { name: v.rail }));
      expectView(v);
    }
    const pills = () => within(within(preview()).getByRole('group', { name: 'Parallel shown' })).getAllByRole('button');
    expect(pills().map((b) => b.textContent)).toEqual(['Yerushalmi 4:5', 'Tosefta 3:16', 'Shir HaShirim Rabbah']);
    for (const v of [mid, tos, y]) {
      fireEvent.click(within(preview()).getByRole('button', { name: v.pill }));
      expectView(v);
    }
    for (const v of [tos, mid, y]) {
      fireEvent.click(within(preview()).getByRole('button', { name: v.margin }));
      expectView(v);
    }
    // Shared Mishnah swaps the primary line to 30a:17
    fireEvent.click(within(rail()).getByRole('button', { name: mish.rail }));
    expectView(mish);
    expect(preview().textContent).not.toMatch(/Holy of Holies/);
    // Leaving the passage and coming back starts it at its first parallel
    fireEvent.click(tabs()[0]!);
    fireEvent.click(tabs()[3]!);
    expectView(y);
  });

  it('keeps the Diff and Bilingual settings across the four passages', () => {
    renderAt('/');
    fireEvent.click(within(preview()).getByRole('button', { name: 'Diff' }));
    fireEvent.click(within(preview()).getByRole('button', { name: 'עברית' }));
    PASSAGES.forEach((p, i) => {
      fireEvent.click(tabs()[i]!);
      expect(preview().querySelectorAll('.diff-word')).toHaveLength(0);
      expect(within(preview()).queryByText(LOW)).toBeNull();
      expect(preview().textContent).not.toMatch(p.parallel);
      expect(source()).toBe(p.source);
    });
    fireEvent.click(within(preview()).getByRole('button', { name: 'Bilingual' }));
    fireEvent.click(within(preview()).getByRole('button', { name: 'Diff' }));
    expectPassage(3);
  });

  it.each(PASSAGES.map((p, i) => [p.ref, i] as const))('opens the reader at the %s parallel', async (_name, i) => {
    renderAt('/');
    fireEvent.click(tabs()[i]!);
    fireEvent.click(openLink());
    await waitFor(() => expect(path()).toBe(PASSAGES[i]!.href));
  });

  it.each(VIEWS.map((v) => [v.view, v] as const))('opens Berakhot 30a with the %s parallel selected in the reader', async (_name, v) => {
    renderAt('/');
    fireEvent.click(tabs()[3]!);
    fireEvent.click(within(rail()).getByRole('button', { name: v.rail }));
    fireEvent.click(openLink());
    await waitFor(() => expect(path()).toBe(v.href));
    await screen.findByRole('heading', { name: 'Berakhot 30a' });
    // The reader's companion opens on exactly this parallel
    const companion = await screen.findByRole('complementary');
    expect(await within(companion).findByText(v.readerCitation)).toBeTruthy();
  });

  it.each([
    ...PASSAGES.map((p, i) => [`${p.ref}`, i, null] as const),
    ...VIEWS.slice(1).map((v) => [`Berakhot 30a (${v.view})`, 3, v.rail] as const),
  ])('shows %s highlighted, or with too few words in common, exactly as the reader does behind the link', async (_name, i, row) => {
    // The live tractates' texts come from the saved Sefaria responses that the preview was quoted from
    const saved: Record<string, string> = {
      'Shabbat 39a': 'shabbat/talmud-texts/bavli-39a.json',
      'Shabbat 149b': 'shabbat/talmud-texts/bavli-149b.json',
      'Jerusalem Talmud Shabbat 3:3': 'shabbat/talmud-texts/yerushalmi-3-3.json',
      'Jerusalem Talmud Bava Metzia 5:5': 'bava-metzia/talmud-texts/yerushalmi-5-5.json',
    };
    const fetchFn = vi.fn(async (url: string) => {
      const file = saved[decodeURIComponent(new URL(url).pathname.split('/').pop()!).replace(/_/g, ' ')];
      if (!file) return new Response('Not found', { status: 404 });
      return new Response(readFileSync(resolve(__dirname, '..', 'raw', 'tk-cache', file), 'utf8'), { status: 200, headers: { 'content-type': 'application/json' } });
    });
    window.history.replaceState(null, '', '/');
    render(
      <DataProvider
        repo={
          new HybridTextRepository(
            new StaticJsonRepository(inMemoryLoader()),
            new SefariaLiveClient({ fetchFn: fetchFn as unknown as typeof fetch, cache: new MemoryLiveCache() }),
          )
        }
      >
        <App />
      </DataProvider>,
    );
    fireEvent.click(tabs()[i]!);
    if (row) fireEvent.click(within(rail()).getByRole('button', { name: row }));
    const highlighted = marks('[data-preview-primary]').length > 0;
    expect(within(preview()).queryByText(LOW) === null).toBe(highlighted);

    fireEvent.click(openLink());
    const companion = await screen.findByRole('complementary');
    await waitFor(() => expect(companion.querySelector('.he-text')).toBeTruthy());
    fireEvent.click(await screen.findByRole('button', { name: 'Diff' }));
    if (highlighted) {
      await waitFor(() => expect(primary().querySelector('.diff-word')).toBeTruthy());
      expect(companion.querySelector('.diff-word')).toBeTruthy();
      expect(within(companion).queryByText(LOW)).toBeNull();
    } else {
      expect(await within(companion).findByText(LOW)).toBeTruthy();
      expect(document.querySelector('.diff-word')).toBeNull();
    }
  });

  it('opens a parallel that the card does not hold from its rail row', async () => {
    renderAt('/');
    fireEvent.click(tabs()[1]!);
    fireEvent.click(within(rail()).getByRole('link', { name: 'Midrash 1' }));
    await waitFor(() => expect(path()).toBe(PASSAGES[1].links[1]));
    const companion = await screen.findByRole('complementary');
    expect(await within(companion).findByText('Midrash Tehillim 19:2')).toBeTruthy();
  });

  it('opens a famous passage from its card', async () => {
    renderAt('/');
    const card = screen.getByRole('link', { name: /Berakhot 2a/ });
    expect(card.getAttribute('href')).toBe('/bavli/berakhot/2a');
    fireEvent.click(card);
    await screen.findByRole('heading', { name: 'Berakhot 2a' });
    expect(path()).toBe('/bavli/berakhot/2a');
  });

  it('renders every passage and parallel in pure Hebrew, with a Hebrew source line, in the Hebrew interface', async () => {
    renderAt('/');
    fireEvent.click(screen.getByRole('button', { name: 'ממשק בעברית' }));
    await screen.findByRole('heading', { level: 1, name: 'בין התלמודים' });
    const heRail = () => within(preview()).getByRole('complementary', { name: 'בעמוד זה' });
    const pure = (head: string, src: string) => {
      expect(within(preview()).getByText(head)).toBeTruthy();
      expect(source()).toBe(src);
      expect(preview().textContent).not.toMatch(/[A-Za-z]/);
      for (const el of preview().querySelectorAll('[aria-label]')) expect(el.getAttribute('aria-label')).not.toMatch(/[A-Za-z]/);
    };
    expect(tabs().map((b) => b.textContent)).toEqual([
      'שבת ל״ט ע״אתולדות החמה',
      'ברכות ל״ג ע״בשבחים בתפילה',
      'שבת קמ״ט ע״בריבית בבני הבית',
      'ברכות ל׳ ע״אכיוון התפילה',
    ]);
    const heads = [
      ['תלמוד · ירושלמי שבת ג׳:ג׳:ו׳', 'מקור: מפתח הקישורים של ספריא · תוספתא כפשוטה ב׳:כ״ב · יפה עיניים · מראה הפנים ג׳:ג׳'],
      ['תלמוד · ירושלמי ברכות ט׳:א׳:ו׳', 'מקור: מפתח הקישורים של ספריא (קישור מסורת הש״ס) · יפה עיניים · מראה הפנים ט׳:א׳'],
      ['תלמוד · ירושלמי בבא מציעא ה׳:ה׳:ח׳', 'מקור: יפה עיניים'],
      ['תלמוד · ירושלמי ברכות ד׳:ה׳:ד׳–ה׳', 'מקור: יפה עיניים · מראה הפנים ד׳:ה׳'],
    ] as const;
    heads.forEach(([head, src], i) => {
      fireEvent.click(tabs()[i]!);
      pure(head, src);
    });
    const cases = [
      ['משנה משותפת 1', 'משנה משותפת · ירושלמי ברכות ד׳:ו׳:א׳', 'מקור: התאמת משנה משותפת'],
      ['תוספתא 5', 'תוספתא · תוספתא ברכות ג׳:ט״ז', 'מקור: מפתח הקישורים של ספריא (קישור מסורת הש״ס) · תוספתא כפשוטה ג׳:ט״ז'],
      ['מדרש 2', 'מדרש · שיר השירים רבה ד׳:ד׳:ח׳', 'מקור: מפתח הקישורים של ספריא (קישור מסורת הש״ס)'],
    ] as const;
    for (const [row, head, src] of cases) {
      fireEvent.click(within(heRail()).getByRole('button', { name: row }));
      pure(head, src);
    }
  });
});

// ---------------------------------------------------------------- D-046: right-margin-only badges & a source on every parallel
describe('Whole-section parallels in the margin rail, and a source on every parallel (D-046)', () => {
  const header = () => document.querySelector<HTMLElement>('[data-companion-header]');
  // The primary pane in either interface language
  const primary = () => screen.getByRole('main', { name: /^(Primary text|הטקסט הראשי|טקסט ראשי)$/ });
  const sourceText = async () => {
    const h = await waitFor(() => {
      const el = header();
      expect(el?.querySelector('[data-provenance], [data-multi-provenance]')).toBeTruthy();
      return el!;
    });
    return (h.querySelector('[data-multi-provenance]') ?? h.querySelector('[data-provenance]'))!.textContent!.trim();
  };

  const liveRepo = () => {
    const page = (ref: string, he: string[], en: string[], heTitle = 'William Davidson Edition - Vocalized Aramaic') =>
      new Response(
        JSON.stringify({
          ref,
          versions: [
            { language: 'he', versionTitle: heTitle, license: 'CC-BY-NC', text: he },
            { language: 'en', actualLanguage: 'en', versionTitle: 'English', license: 'CC-BY-NC', text: en },
          ],
        }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      );
    const fetchFn = vi.fn(async (url: string) => {
      if (url.includes('Kiddushin%2063b')) {
        return page('Kiddushin 63b', Array.from({ length: 15 }, (_, i) => `שורה ${i + 1}`), Array.from({ length: 15 }, (_, i) => `Line ${i + 1}`));
      }
      if (url.includes('Jerusalem%20Talmud%20Yevamot%202%3A11')) {
        return page('Jerusalem Talmud Yevamot 2:11', ['א', 'רבי אליעזר', 'ג'], ['a', 'Rebbi Eliezer', 'c'], 'Guggenheimer');
      }
      return new Response('Not found', { status: 404 });
    });
    return new HybridTextRepository(
      new StaticJsonRepository(inMemoryLoader()),
      new SefariaLiveClient({ fetchFn: fetchFn as unknown as typeof fetch, cache: new MemoryLiveCache() }),
    );
  };
  const renderLive = (url: string) => {
    window.history.replaceState(null, '', url);
    return render(
      <DataProvider repo={liveRepo()}>
        <App />
      </DataProvider>,
    );
  };

  it.each([
    ['en', 'Kiddushin 63b', /Yerushalmi for the whole amud$/, 'Kiddushin 63b (whole amud)', '· Source: Sefaria link index (related passage)'],
    ['he', 'קידושין דף ס״ג ע״ב', /לכל העמוד$/, 'קידושין ס״ג ע״ב (כל העמוד)', '· מקור: מפתח הקישורים של ספריא (קטע קשור)'],
  ] as const)('Kiddushin 63b (%s): the whole-amud Yerushalmi Yevamot 2:11:2 parallel sits in the right rail, never on top', async (lang, title, aria, cite, source) => {
    if (lang === 'he') window.localStorage.setItem(STORAGE_KEYS.uiLang, '"he"');
    renderLive('/bavli/kiddushin/63b');
    await screen.findByRole('heading', { name: title });
    const badge = await waitFor(() => {
      const b = primary().querySelector<HTMLButtonElement>('button[data-whole="true"][data-category="direct-talmud"]');
      expect(b).toBeTruthy();
      return b!;
    });
    expect(badge.closest('[data-testid="margin-rail"]')).toBeTruthy();
    expect(badge.getAttribute('aria-label')).toMatch(aria);
    expect(badge.dataset.span).toBe('Kiddushin 63b:1-15');
    expect(primary().querySelector('[data-bracket="Kiddushin 63b:1-15"]')).toBeNull();
    // Nothing above the text: the header holds the title only, no parallel buttons or pills
    const sectionHeader = primary().querySelector('header')!;
    expect(sectionHeader.querySelectorAll('button[data-category], [data-whole]')).toHaveLength(0);
    expect(sectionHeader.textContent).not.toMatch(/Whole-section|מקבילה לכל הקטע/);
    // The ordinary line-4 Shared Mishnah badge is still in the rail
    expect(primary().querySelector('button[data-category="shared-mishnah"][data-span="Kiddushin 63b:4"]')).toBeTruthy();

    fireEvent.click(badge);
    await waitFor(() => expect(path()).toBe('/bavli/kiddushin/63b?span=1-15&parallel=p-kiddushin-63b.1_15--jerusalem-talmud-yevamot-2.11.2&cat=direct-talmud'));
    await waitFor(() => expect(header()!.textContent).toContain(cite));
    expect(await sourceText()).toBe(source);
  });

  it.each([
    ['Sefaria-graph Talmud', '/bavli/berakhot/2a?span=1-5&parallel=p-b-2a.1_5--y-1.1.1&cat=shared-mishnah', /^· Source: Shared Mishnah mapping$/],
    ['Mesoret HaShas', '/bavli/2b?span=8-10&parallel=p-b-2b.8_10--megillah-20b.4_5&cat=direct-talmud', /^· via Mesoret HaShas$/],
    ['Yefeh Einayim', '/bavli/berakhot/6b?span=8&parallel=p-b-6b.8--y-4.1.8&cat=direct-talmud', /^· via Yefeh Einayim$/],
    ['Yefeh Einayim that Mareh HaPanim confirms (D-085)', '/bavli/berakhot/30a?span=9&parallel=p-b-30a.9--y-4.5.4_5&cat=direct-talmud', /^·Yefeh EinayimMareh HaPanim 4:5↗$/],
    ['Sefaria-graph Tosefta', '/bavli/berakhot/54a?span=8&parallel=p-b-54a.8--tosefta-berakhot-6.27&cat=tosefta', /^· Source: Sefaria link index \(Mesorat HaShas link\)$/],
    ['Sefaria-graph Tosefta that Tosefta Kifshutah confirms (D-084)', '/bavli/berakhot/30a?span=9&parallel=p-b-30a.8_9--tosefta-berakhot-3.16&cat=tosefta', /^·Sefaria link index \(Mesorat HaShas link\)Tosefta Kifshutah 3:16↗$/],
    ['Sefaria-graph Midrash', '/bavli/berakhot/30a?span=9&parallel=p-b-30a.9--shir-hashirim-rabbah-4.4.8&cat=midrash', /^· Source: Sefaria link index \(Mesorat HaShas link\)$/],
    ['multi-source (Sefaria + TK + YE)', '/bavli/berakhot/13a?span=1-3&parallel=p-b-13a.1_3--tosefta-berakhot-lieberman-1.11&cat=tosefta', /Sefaria link index.*Tosefta Kifshutah 1:11.*Yefeh Einayim/],
  ] as const)('shows a source line for a %s parallel', async (_kind, url, expected) => {
    renderAt(url);
    expect(await sourceText()).toMatch(expected);
  });

  it('shows a clickable Tosefta Kifshutah source, and a source on every card in the grouped list, in English and Hebrew', async () => {
    // A Tosefta Kifshutah-only parallel keeps its clickable Lieberman citation
    const tkUrl = (() => {
      for (const [p, text] of builtFiles()) {
        if (!p.startsWith('parallels/bavli-')) continue;
        const e = (JSON.parse(text) as { id: string; provenance?: string; alsoAttestedBy?: unknown[]; sourceRef: { sectionId: string; startSegment: number; endSegment: number }; category: string }[]).find(
          (x) => x.provenance === 'tosefta-kifshutah' && !x.alsoAttestedBy?.length,
        );
        if (e) return `/bavli/berakhot/${e.sourceRef.sectionId}?span=${e.sourceRef.startSegment}-${e.sourceRef.endSegment}&parallel=${e.id}&cat=${e.category}`;
      }
      throw new Error('no TK-only Berakhot entry');
    })();
    renderAt(tkUrl);
    await waitFor(() => expect(header()?.querySelector('a[data-provenance="tosefta-kifshutah"]')).toBeTruthy());
    expect(header()!.querySelector('a[data-provenance="tosefta-kifshutah"]')!.textContent).toMatch(/via Tosefta Kifshutah \d+:\d+/);
    cleanup();

    for (const lang of ['en', 'he'] as const) {
      window.localStorage.setItem(STORAGE_KEYS.uiLang, JSON.stringify(lang));
      renderAt('/bavli/berakhot/30a?span=9&cat=direct-talmud');
      const list = await screen.findByRole('complementary');
      const cards = await waitFor(() => {
        const c = [...list.querySelectorAll('.rounded-lg.border')];
        expect(c.length).toBeGreaterThanOrEqual(2);
        return c;
      });
      for (const c of cards) {
        const src = c.querySelector('[data-provenance], [data-multi-provenance]');
        expect(src, c.textContent ?? '').toBeTruthy();
        expect(src!.textContent!.trim().length).toBeGreaterThan(3);
        if (lang === 'he') expect(src!.textContent).not.toMatch(/[A-Za-z]/);
      }
      cleanup();
      window.localStorage.clear();
    }
  });
});

// ---------------------------------------------------------------- D-048 – D-077: Yefeh Einayim on Shabbat (2a–157b) in the reader and on /updates
describe('Yefeh Einayim on Shabbat (D-048)', () => {
  const header = () => document.querySelector<HTMLElement>('[data-companion-header]');
  const renderShabbat = (url: string) => {
    const page = (ref: string, n: number) =>
      new Response(
        JSON.stringify({
          ref,
          versions: [
            { language: 'he', versionTitle: 'William Davidson Edition - Vocalized Aramaic', license: 'CC-BY-NC', text: Array.from({ length: n }, (_, i) => `שורה ${i + 1}`) },
            { language: 'en', actualLanguage: 'en', versionTitle: 'William Davidson Edition - English', license: 'CC-BY-NC', text: Array.from({ length: n }, (_, i) => `Line ${i + 1}`) },
          ],
        }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      );
    const fetchFn = vi.fn(async (u: string) => {
      if (u.includes('Shabbat%202a')) return page('Shabbat 2a', 7);
      if (u.includes('Jerusalem%20Talmud%20Shabbat%201%3A1')) return page('Jerusalem Talmud Shabbat 1:1', 27);
      return new Response('Not found', { status: 404 });
    });
    const repo = new HybridTextRepository(
      new StaticJsonRepository(inMemoryLoader()),
      new SefariaLiveClient({ fetchFn: fetchFn as unknown as typeof fetch, cache: new MemoryLiveCache() }),
    );
    window.history.replaceState(null, '', url);
    return render(
      <DataProvider repo={repo}>
        <App />
      </DataProvider>,
    );
  };

  it('credits a new Shabbat parallel to Yefeh Einayim with its dibbur hamatchil, in English and Hebrew', async () => {
    const url = '/bavli/shabbat/2a?span=3&parallel=p-shabbat-2a.3--jerusalem-talmud-shabbat-1.1.17&cat=direct-talmud';
    renderShabbat(url);
    await waitFor(() => expect(header()?.querySelector('[data-provenance="yefeh-einayim"]')).toBeTruthy());
    expect(header()!.querySelector('[data-provenance="yefeh-einayim"]')!.textContent).toBe('· via Yefeh Einayim');
    expect(header()!.textContent).toContain('Yerushalmi Shabbat 1:1:17');
    const note = await waitFor(() => document.querySelector<HTMLElement>('[data-dibbur-hamatchil]')!);
    expect(note.textContent).toContain('העני חייב ובעה"ב פטור');
    // The margin badge for 2a:3 exists in the right rail
    expect(document.querySelector('button[data-span="Shabbat 2a:3"][data-category="direct-talmud"]')).toBeTruthy();
    cleanup();

    window.localStorage.setItem(STORAGE_KEYS.uiLang, '"he"');
    renderShabbat(url);
    await waitFor(() => expect(header()?.querySelector('[data-provenance="yefeh-einayim"]')).toBeTruthy());
    expect(header()!.querySelector('[data-provenance="yefeh-einayim"]')!.textContent).toBe('· עפ״י יפה עיניים');
  });

  it('shows Yefeh Einayim beside Sefaria on a corroborated Shabbat parallel, in English and Hebrew', async () => {
    const url = '/bavli/shabbat/2a?span=1-7&parallel=p-shabbat-2a.1_7--jerusalem-talmud-shabbat-1.1.2&cat=direct-talmud';
    renderShabbat(url);
    const multi = await waitFor(() => {
      const m = header()?.querySelector<HTMLElement>('[data-multi-provenance]');
      expect(m).toBeTruthy();
      return m!;
    });
    expect(multi.querySelector('[data-provenance="sefaria"]')!.textContent).toBe('Sefaria link index (related passage)');
    expect(multi.querySelector('[data-provenance="yefeh-einayim"][data-corroborating="true"]')!.textContent).toBe('Yefeh Einayim');
    cleanup();

    window.localStorage.setItem(STORAGE_KEYS.uiLang, '"he"');
    renderShabbat(url);
    const multiHe = await waitFor(() => {
      const m = header()?.querySelector<HTMLElement>('[data-multi-provenance]');
      expect(m).toBeTruthy();
      return m!;
    });
    expect(multiHe.textContent).not.toMatch(/[A-Za-z]/);
    expect(multiHe.querySelector('[data-provenance="yefeh-einayim"]')!.textContent).toBe('יפה עיניים');
  });

  it('shows 2/48 complete on /updates, with no in-progress note on Shabbat in the Seder Moed table (D-077)', async () => {
    renderAt('/updates');
    const main = screen.getByRole('main');
    await waitFor(() => expect(main.textContent).toContain('2 / 48'));
    const cov = within(screen.getByRole('region', { name: 'Coverage by Seder' }));
    fireEvent.click(cov.getByRole('button', { name: /Seder Moed/ }));
    const row = cov.getByRole('link', { name: /Shabbat/ }).closest('tr')!;
    const yeCell = row.querySelectorAll('td')[4]!;
    expect(yeCell.textContent).toBe('646');
    // Berakhot and Shabbat are complete: no in-progress note
    expect(yeCell.querySelector('[data-ye-progress]')).toBeNull();
    fireEvent.click(cov.getByRole('button', { name: /Seder Zeraim/ }));
    expect(cov.getByRole('link', { name: /Berakhot/ }).closest('tr')!.querySelector('[data-ye-progress]')).toBeNull();
    cleanup();

    window.localStorage.setItem(STORAGE_KEYS.uiLang, '"he"');
    renderAt('/updates');
    const mainHe = screen.getByRole('main');
    await waitFor(() => expect(mainHe.textContent).toContain('2 / 48'));
    fireEvent.click(screen.getByRole('button', { name: /סדר מועד/ }));
    expect(mainHe.querySelector('[data-ye-progress]')).toBeNull();
    expect(mainHe.textContent).not.toMatch(/[A-Za-z]/);
  });
});
