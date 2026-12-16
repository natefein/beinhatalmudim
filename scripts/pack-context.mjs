#!/usr/bin/env node
// Bundles core project config, Markdown docs, src/, scripts/, and tests/ into /tmp/bht-context.txt
// for easy sharing with an Architect/PM session (D-028).
// Usage: npm run pack:context

import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT_PATH = '/tmp/bht-context.txt';

const ROOT_FILES = [
  'package.json',
  'tsconfig.json',
  'vite.config.ts',
  'TASKS.md',
  'DECISIONS.md',
  'CLAUDE.md',
  'GEMINI.md',
  'ARCHITECTURE.md',
  'SPEC.md',
];

const SOURCE_DIRS = ['src', 'scripts', 'tests'];

function walk(dir) {
  const out = [];
  if (!existsSync(dir)) return out;
  for (const entry of readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name, 'en'))) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walk(full));
    } else if (entry.isFile()) {
      out.push(full);
    }
  }
  return out;
}

const files = [];
for (const rel of ROOT_FILES) {
  const full = join(ROOT, rel);
  if (existsSync(full) && statSync(full).isFile()) files.push(full);
}
for (const dir of SOURCE_DIRS) {
  files.push(...walk(join(ROOT, dir)));
}

const chunks = files.map((full) => {
  const rel = relative(ROOT, full).replace(/\\/g, '/');
  const content = readFileSync(full, 'utf8');
  return `===== FILE: ${rel} =====\n${content}${content.endsWith('\n') ? '' : '\n'}`;
});

const bundle = chunks.join('\n');
writeFileSync(OUT_PATH, bundle, 'utf8');
console.log(`Wrote ${OUT_PATH} (${files.length} files, ${Buffer.byteLength(bundle, 'utf8')} bytes)`);
