import type { SessionUser } from '#shared/types'

export function useAuth() {
    const user = useState<SessionUser | null>('user', () => null)

    async function load() {
        user.value ??= await $fetch<SessionUser>('/api/auth/me').catch(() => null)
        return user.value
    }

    async function authenticate(mode: 'login' | 'register', username: string, password: string) {
        user.value = await $fetch<SessionUser>(`/api/auth/${mode}`, {
            method: 'POST',
            body: { username, password },
        })
    }

    async function logout() {
        await $fetch('/api/auth/logout', { method: 'POST' })
        // full reload drops every cached state of this user
        location.href = '/login'
    }

    return { user, load, authenticate, logout }
}
