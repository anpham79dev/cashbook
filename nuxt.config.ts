export default defineNuxtConfig({
    compatibilityDate: '2026-12-01',
    // personal app behind a login, no need for server rendering
    ssr: false,
    // app/spa-loading-template.html
    spaLoadingTemplate: true,
    runtimeConfig: {
        // NUXT_PUBLIC_SIGNUP_CLOSED=true
        public: { signupClosed: false },
    },
    // Singapore, closest to Vietnam
    nitro: { vercel: { functions: { regions: ['sin1'] } } },
    css: ['@tabler/core/dist/css/tabler.min.css', '~/assets/main.scss'],
    app: {
        head: {
            htmlAttrs: { lang: 'vi' },
            title: 'Sổ thu chi',
            link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
            meta: [{ name: 'viewport', content: 'width=device-width, initial-scale=1' }],
        },
    },
})
