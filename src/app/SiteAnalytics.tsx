// Vercel Web Analytics: visitor counts, and which pages people open. It runs only on the deployed site, never in
// development, in tests or in a local preview. Script and page views go to the site's own domain, so `/` still makes
// zero external requests.
//
// The app has its own router (urlState.ts), so page views follow the parsed route and not the browser history. A page
// is a daf or a halakha: opening a parallel only changes the query, and is not a new page view.

import { Analytics, type BeforeSendEvent } from '@vercel/analytics/react';

import type { AppRoute } from './urlState';

export interface AnalyticsPage {
  /** The pattern that groups pages in the dashboard, e.g. /bavli/[tractate]/[daf]. */
  route: string;
  /** The page itself, e.g. /bavli/berakhot/2a. */
  path: string;
}

export function analyticsPage(route: AppRoute): AnalyticsPage {
  if (route.view === 'home') return { route: '/', path: '/' };
  if (route.view !== 'reader') return { route: `/${route.view}`, path: `/${route.view}` };
  const { talmud, tractate, sectionId } = route.loc;
  return {
    route: talmud === 'bavli' ? '/bavli/[tractate]/[daf]' : '/yerushalmi/[tractate]/[halakha]',
    path: `/${talmud}/${tractate}/${sectionId}`,
  };
}

/** Sends the page without its query (?span, ?parallel, ?compare …), so each daf is one row in the dashboard. */
export function withoutQuery(event: BeforeSendEvent): BeforeSendEvent {
  return { ...event, url: event.url.replace(/[?#].*$/, '') };
}

const LOCAL_HOST = /^(localhost|127\.0\.0\.1|\[::1\])$/;

export const analyticsEnabled = (production: boolean, hostname: string): boolean => production && !LOCAL_HOST.test(hostname);

export function SiteAnalytics({
  route,
  enabled = analyticsEnabled(import.meta.env.PROD, window.location.hostname),
}: {
  route: AppRoute;
  enabled?: boolean;
}) {
  if (!enabled) return null;
  return (
    <Analytics
      {...analyticsPage(route)}
      // Never the development script, which is loaded from another domain.
      mode="production"
      beforeSend={withoutQuery}
      // Vercel sets this at build time. The package reads it by itself only in Create React App; without it, the
      // script is loaded from /_vercel/insights.
      configString={import.meta.env.VITE_VERCEL_OBSERVABILITY_CLIENT_CONFIG}
    />
  );
}
