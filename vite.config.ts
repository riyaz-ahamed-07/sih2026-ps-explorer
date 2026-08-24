import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  plugins: [react()],
  // Local: `/` · GitHub Pages: `/sih2026-ps-explorer/`
  base: command === 'build' ? '/sih2026-ps-explorer/' : '/',
}))
