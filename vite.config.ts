import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// public/ is served at the site root, so the pre-built data lives at /data/... (D-005).
export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    // Pipeline/data tests run in Node; component tests opt into jsdom with a file-level comment.
    environment: 'node',
    setupFiles: ['tests/setup.ts'],
    // Full multi-tractate offline buildData() runs in hooks and determinism tests across parallel workers.
    hookTimeout: 45_000,
    testTimeout: 45_000,
    poolOptions: {
      forks: {
        maxForks: 4,
      },
    },
  },
});
