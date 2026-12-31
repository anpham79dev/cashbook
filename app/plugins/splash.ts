// long enough for every bill and coin to land
const MIN_SPLASH_MS = 1800

// runs after the book has loaded and counts from page start, so a slow load waits no longer
export default defineNuxtPlugin((nuxtApp) => {
    nuxtApp.hook('app:created', async () => {
        const left = MIN_SPLASH_MS - performance.now()
        if (left > 0) await new Promise((resolve) => setTimeout(resolve, left))
    })
})
