import { fileURLToPath } from 'node:url'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: ['@nuxt/ui'],

  devtools: { enabled: true },

  // Fixed port so share links and the MCP server's builder_url always match.
  devServer: { port: 3456 },

  css: ['~/assets/css/main.css'],

  // The builder keeps its draft in localStorage and the preview is driven by
  // postMessage, so neither page has anything useful to render on the server.
  routeRules: {
    '/': { ssr: false },
    '/preview': { ssr: false }
  },

  runtimeConfig: {
    // Theme library shared by the whole repo (one JSON file per theme).
    themesDir: fileURLToPath(new URL('../themes', import.meta.url)),
    // Classes typed into the component editor; scanned by Tailwind (main.css).
    safelistFile: fileURLToPath(new URL('./theme-safelist.txt', import.meta.url))
  },

  ui: {
    theme: {
      // Register every semantic color the theme builder can edit.
      colors: ['primary', 'secondary', 'tertiary', 'info', 'success', 'warning', 'error']
    }
  },

  // Fonts are picked at runtime by the theme builder, so they are loaded
  // from Google Fonts on demand instead of being resolved at build time.
  fonts: {
    defaults: { weights: [400, 500, 600, 700] }
  },

  icon: {
    // Icons of every selectable icon set are fetched from the Iconify API
    // on demand, so no local @iconify-json packages are needed.
    serverBundle: 'remote'
  },

  compatibilityDate: '2026-12-01'
})
