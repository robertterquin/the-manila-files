import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: './',
  // Keep a single JS bundle so scripts/standalone.mjs can inline all 68 WebPs into one offline HTML file.
  build: {
    chunkSizeWarningLimit: 850,
  },
})
