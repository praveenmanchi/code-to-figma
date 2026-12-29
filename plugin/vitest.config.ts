import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { sandboxPlugin } from './scripts/sandbox-plugin.mjs';

export default defineConfig({
  plugins: [sandboxPlugin(), react()],
  test: {
    environment: 'node',
    // The preview compiles with Tailwind's own style sheets; all others are left out of the tests.
    css: { include: [/node_modules\/tailwindcss\//] },
    environmentMatchGlobs: [['src/ui/**', 'jsdom'], ['src/sandbox/**', 'jsdom']],
    setupFiles: ['src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      include: ['src/core/**', 'src/main/**', 'src/shared/**', 'src/ui/**', 'src/sandbox/**'],
      exclude: ['src/sandbox/main.ts', '**/*.test.*', '**/*.d.ts', 'src/ui/main.tsx', 'src/test/**', 'src/core/figma/restTypes.ts'],
      thresholds: { lines: 80, functions: 80, branches: 75, statements: 80 },
    },
  },
});
