// Baked in at build time; the Dockerfile passes the VPS value
const apiUrl = process.env.API_URL || 'http://127.0.0.1:8001'

export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  css: ['~/assets/main.css'],
  app: {
    head: {
      htmlAttrs: { lang: 'vi' },
      title: 'Dev News',
    },
  },
  routeRules: {
    '/api/**': { proxy: `${apiUrl}/api/**` },
  },
})
