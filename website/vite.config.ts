import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Custom domain (printkit.oxog.dev) uses root path
  // For GitHub Pages without custom domain, use: '/printkit/'
  base: '/',
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
})
