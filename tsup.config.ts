import { defineConfig } from 'tsup'

// Both entry points are built together with code splitting so that the main
// entry and `@oxog/printkit/react` share one copy of the core modules
// (one `PrintError` class, one default printer), instead of each bundling its own.
export default defineConfig({
  entry: {
    index: 'src/index.ts',
    react: 'src/adapters/react/index.ts',
  },
  format: ['esm', 'cjs'],
  dts: true,
  clean: true,
  minify: true,
  treeshake: true,
  sourcemap: true,
  splitting: true,
  outDir: 'dist',
  external: ['react', 'react-dom'],
})
