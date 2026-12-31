export default defineNuxtRouteMiddleware(async (to) => {
    const user = await useAuth().load()
    if (!user) return to.path === '/login' ? undefined : navigateTo('/login')
    if (to.path === '/login') return navigateTo('/')
    const { isLoaded, reload } = useBook()
    if (!isLoaded.value) await reload()
})
