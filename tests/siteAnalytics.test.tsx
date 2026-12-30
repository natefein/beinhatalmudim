// @vitest-environment jsdom
// Vercel Web Analytics follows the app's own routes, counts a daf or a halakha once, and asks no other domain for anything.

import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { App } from '../src/App';
import { DataProvider } from '../src/app/DataProvider';
import { SiteAnalytics, analyticsEnabled, analyticsPage, withoutQuery } from '../src/app/SiteAnalytics';
import { type AppRoute, parseRoute } from '../src/app/urlState';
import { StaticJsonRepository } from '../src/core/repositories/staticJsonRepository';

const at = (url: string): AppRoute => {
  const u = new URL(url, 'https://example.test');
  return parseRoute(u.pathname, u.search)!;
};
const scripts = () => [...document.head.querySelectorAll('script')].map((s) => s.getAttribute('src'));
const pageviews = () => (window.vaq ?? []).filter(([kind]) => kind === 'pageview').map(([, data]) => data);

afterEach(() => {
  cleanup();
  document.head.querySelectorAll('script').forEach((s) => s.remove());
  delete window.va;
  delete window.vaq;
  delete window.vam;
  window.history.replaceState(null, '', '/');
});

describe('Vercel Web Analytics', () => {
  it('names each page by its daf or halakha, and groups the pages of each Talmud', () => {
    expect(analyticsPage(at('/'))).toEqual({ route: '/', path: '/' });
    expect(analyticsPage(at('/updates/'))).toEqual({ route: '/updates', path: '/updates' });
    expect(analyticsPage(at('/connections'))).toEqual({ route: '/connections', path: '/connections' });
    expect(analyticsPage(at('/about/'))).toEqual({ route: '/about', path: '/about' });
    expect(analyticsPage(at('/bavli/moed-katan/9a?span=24&cat=direct-talmud'))).toEqual({ route: '/bavli/[tractate]/[daf]', path: '/bavli/moed-katan/9a' });
    expect(analyticsPage(at('/yerushalmi/chagigah/1:7'))).toEqual({ route: '/yerushalmi/[tractate]/[halakha]', path: '/yerushalmi/chagigah/1:7' });
    expect(analyticsPage(at('/bavli/2a')).path).toBe('/bavli/berakhot/2a');
  });

  it('sends a page view when the page changes, and none when a parallel opens or closes', () => {
    const { rerender } = render(<SiteAnalytics enabled route={at('/')} />);
    for (const url of ['/bavli/berakhot/2a', '/bavli/berakhot/2a?span=1-5&parallel=x&cat=tosefta', '/bavli/berakhot/2a', '/bavli/berakhot/2b', '/yerushalmi/berakhot/1:1', '/about']) {
      rerender(<SiteAnalytics enabled route={at(url)} />);
    }
    expect(pageviews().map((p) => (p as { path: string }).path)).toEqual(['/', '/bavli/berakhot/2a', '/bavli/berakhot/2b', '/yerushalmi/berakhot/1:1', '/about']);
  });

  it('loads one script, from the site itself, with automatic tracking off', () => {
    const { rerender } = render(<SiteAnalytics enabled route={at('/')} />);
    rerender(<SiteAnalytics enabled route={at('/updates')} />);
    expect(scripts()).toEqual(['/_vercel/insights/script.js']);
    expect(document.head.querySelector('script')!.dataset.disableAutoTrack).toBe('1');
    expect(window.vaq![0]).toEqual(['beforeSend', withoutQuery]);
  });

  it('leaves the query and the hash out of what is sent', () => {
    expect(withoutQuery({ type: 'pageview', url: 'https://example.test/bavli/berakhot/2a?compare=Genesis%201#x' })).toEqual({ type: 'pageview', url: 'https://example.test/bavli/berakhot/2a' });
    expect(withoutQuery({ type: 'pageview', url: 'https://example.test/yerushalmi/shabbat/1:1' }).url).toBe('https://example.test/yerushalmi/shabbat/1:1');
  });

  it('runs only on the deployed site', () => {
    expect(analyticsEnabled(true, 'example.test')).toBe(true);
    expect(analyticsEnabled(false, 'example.test')).toBe(false);
    for (const host of ['localhost', '127.0.0.1', '[::1]']) expect(analyticsEnabled(true, host)).toBe(false);
    render(
      <DataProvider repo={new StaticJsonRepository(async () => null)}>
        <App />
      </DataProvider>,
    );
    expect(scripts()).toEqual([]);
    expect(window.va).toBeUndefined();
  });
});
