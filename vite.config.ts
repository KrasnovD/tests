import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// Для GitHub Pages: если сайт на username.github.io (user site) — base: "/"
// Если на username.github.io/repo-name — base: "/repo-name/"
export default defineConfig({
  plugins: [react()],
  base: "/",
})
