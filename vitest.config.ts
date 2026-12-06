/**
 * Vitest configuration.
 * Standard: https://qiheme.github.io/handbook/#/standards/testing
 *
 * Coverage is a hard floor, not an aspiration: every metric is pinned at 100%
 * and `npm run test:coverage` (pre-push hook and CI) fails below it. Plain
 * `npm test` does not enforce the thresholds.
 *
 * Static site (blueprint): logic lives in src/lib/ as pure helpers, and that
 * folder is what coverage measures. Pages, layouts and components are markup;
 * the end-to-end suite in tests/e2e/ covers them in the built site.
 */
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node',
    // Unit tests live in tests/. End-to-end specs are *.spec.ts under
    // tests/e2e/, so they don't match.
    include: ['tests/**/*.test.ts', 'src/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      include: ['src/lib/**/*.ts'],
      exclude: ['**/*.test.ts'],
      thresholds: {
        lines: 100,
        functions: 100,
        branches: 100,
        statements: 100,
      },
    },
  },
})
