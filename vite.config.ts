import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// Для GitHub Pages: если сайт на username.github.io (user site) — base: "/"
// Если на username.github.io/repo-name (project site, как KrasnovD/tests) — base: "/tests/"
export default defineConfig({
  plugins: [react()],
  base: "/tests/",
})
