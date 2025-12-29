import { defineConfig } from 'tsup'

export default defineConfig([
  // Main entry
  {
    entry: { index: 'src/index.ts' },
    format: ['esm', 'cjs'],
    dts: true,
    clean: true,
    minify: true,
    treeshake: true,
    sourcemap: true,
    splitting: false,
    outDir: 'dist',
  },
  // React adapter
  {
    entry: { react: 'src/adapters/react/index.ts' },
    format: ['esm', 'cjs'],
    dts: true,
    minify: true,
    treeshake: true,
    sourcemap: true,
    splitting: false,
    outDir: 'dist',
    external: ['react', 'react-dom'],
  },
])
