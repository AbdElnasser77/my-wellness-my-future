import react from '@vitejs/plugin-react'
import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'

// Puts the logo's path straight into index.html so the intro loader can
// paint (and start drawing) before any JavaScript has loaded.
function inlineLogo() {
  return {
    name: 'inline-logo',
    transformIndexHtml(html) {
      const svg = readFileSync(new URL('./src/assets/logo.svg', import.meta.url), 'utf8')
      const d = svg.match(/\sd="([^"]+)"/)[1]
      const fill = (svg.match(/fill="(#[0-9a-fA-F]{3,6})"/) || [])[1] || '#d2e8ff'
      return html.replace('%LOGO_D%', d).replace('%LOGO_FILL%', fill)
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), inlineLogo()],
})
