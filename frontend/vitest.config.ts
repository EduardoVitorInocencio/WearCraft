import { defineConfig, mergeConfig } from 'vitest/config';

import viteConfig from './vite.config.ts';

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: 'jsdom',
      setupFiles: ['./tests/setup.ts'],
      include: ['src/**/*.test.{ts,tsx}', 'tests/**/*.spec.{ts,tsx}'],
      exclude: ['node_modules', 'dist', 'tests/e2e/**'],
      passWithNoTests: true,
      clearMocks: true,
      testTimeout: 15000,
      poolOptions: {
        forks: {
          maxForks: 4,
        },
      },
    },
  }),
);
