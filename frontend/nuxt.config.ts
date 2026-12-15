// Được ghi cố định lúc build; Dockerfile truyền địa chỉ dùng trên VPS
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
