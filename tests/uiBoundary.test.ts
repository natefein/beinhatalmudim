// Architectural guardrail (CLAUDE.md §5): UI code talks only to TextRepository / ParallelService.
// Components never fetch, never name Sefaria's API or public/data paths, and raw HTML goes only
// through SafeHtml (the one dompurify-guarded renderer).

import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

const root = resolve(__dirname, '..');
const listTsx = (dir: string): string[] =>
  readdirSync(join(root, dir), { withFileTypes: true }).flatMap((d) =>
    d.isDirectory() ? listTsx(join(dir, d.name)) : /\.tsx?$/.test(d.name) ? [join(dir, d.name)] : [],
  );

const uiFiles = [...listTsx('src/components'), ...listTsx('src/app'), 'src/App.tsx', 'src/main.tsx'];
const source = (f: string) => readFileSync(join(root, f), 'utf8');

describe('UI layer boundary', () => {
  it('finds the UI sources', () => {
    expect(uiFiles.length).toBeGreaterThan(10);
  });

  it.each(listTsx('src/components'))('%s never fetches or reaches past the data layer', (f) => {
    const src = source(f);
    expect(src).not.toMatch(/\bfetch\s*\(/);
    expect(src).not.toMatch(/XMLHttpRequest|axios/);
    expect(src).not.toMatch(/sefaria\.org\/api/);
    expect(src).not.toMatch(/public\/data|['"`]\/data\//);
    expect(src).not.toMatch(/from ['"][^'"]*repositories\/staticJsonRepository['"]/);
    expect(src).not.toMatch(/from ['"][^'"]*repositories\/hybridTextRepository['"]/);
    expect(src).not.toMatch(/from ['"][^'"]*lib\/sefariaLiveClient['"]/);
  });

  it('renders raw HTML only inside SafeHtml.tsx', () => {
    const offenders = uiFiles.filter((f) => /dangerouslySetInnerHTML|innerHTML\s*=/.test(source(f)) && !f.endsWith('SafeHtml.tsx'));
    expect(offenders).toEqual([]);
    expect(source('src/components/SafeHtml.tsx')).toMatch(/DOMPurify/);
  });

  it('keeps DOMPurify in SafeHtml.tsx only, and diff rendering always sanitizes first (D-020)', () => {
    expect(uiFiles.filter((f) => /from ['"]dompurify['"]/.test(source(f)))).toEqual(['src/components/SafeHtml.tsx']);
    const safe = source('src/components/SafeHtml.tsx');
    expect(safe).toMatch(/ALLOWED_TAGS = \['b', 'i', 'em', 'strong', 'br'\]/);
    expect(safe).toMatch(/ALLOWED_ATTR: \[\]/);
    // every parse of stored HTML goes through sanitize()
    expect(safe.match(/parseSanitized\(/g)!.length - 1).toBe(safe.match(/parseSanitized\(sanitize\(html\)\)/g)!.length);
  });

  it('keeps the only network loader in the app wiring (DataProvider), pointed at bundled data', () => {
    const fetchers = uiFiles.filter((f) => /\bfetch\s*\(|fetchLoader/.test(source(f)));
    expect(fetchers).toEqual(['src/app/DataProvider.tsx']);
    expect(source('src/app/DataProvider.tsx')).not.toMatch(/sefaria\.org/);
  });

  it('links to sefaria.org only as outbound reading links, never as data sources', () => {
    for (const f of uiFiles) {
      for (const m of source(f).matchAll(/https?:\/\/(?:www\.)?sefaria\.org[^'"`\s]*/g)) {
        expect(m[0]).not.toMatch(/\/api\//);
      }
    }
  });
});
