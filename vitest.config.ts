import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    include: ['tests/**/*.test.ts', 'tests/**/*.test.tsx'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: ['src/**/*.ts', 'src/**/*.tsx'],
      exclude: [
        'scripts/**',
        'src/**/*.d.ts',
        'src/**/index.ts',
        'src/adapters/react/index.ts',
      ],
      all: true,
      thresholds: {
        statements: 98.5,
        branches: 93,
        functions: 98,
        lines: 98.5,
      },
    },
  },
})
