import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Base path for GitHub Pages - update 'printkit' to match your repo name
  base: process.env.NODE_ENV === 'production' ? '/printkit/' : '/',
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
})
