import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Base path is "/" by default. For GitHub Pages project sites, set
  // VITE_BASE_PATH="/<repo-name>/" at build time (see README).
  base: process.env.VITE_BASE_PATH ?? '/',
})
