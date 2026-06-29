import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
// base '/admira-prehome/' only for the production build (GitHub Pages subpath);
// dev server stays at '/'.
export default defineConfig(({ command }) => ({
  plugins: [react()],
  base: command === 'build' ? '/admira-prehome/' : '/',
}))
