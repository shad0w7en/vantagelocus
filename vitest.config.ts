import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/unit/**/*.test.ts'],
    environment: 'node',
    coverage: {
      provider: 'v8',
      include: ['src/lib/**/*.ts', 'src/data/**/*.ts', 'api/**/*.ts'],
      reporter: ['text', 'html', 'lcov'],
      thresholds: {
        // Gate for the whole measured surface.
        lines: 80,
        functions: 80,
        branches: 80,
        statements: 80,
        // Stricter gate for pure logic modules.
        'src/lib/**/*.ts': { lines: 90, functions: 90, branches: 90, statements: 90 },
        'api/**/*.ts': { lines: 90, functions: 90, branches: 90, statements: 90 },
      },
    },
  },
});
