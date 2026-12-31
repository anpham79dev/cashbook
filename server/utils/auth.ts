import type { H3Event } from 'h3'
import type { SessionUser } from '../../shared/types'
import type { StoredUser } from './store'

const THIRTY_DAYS = 60 * 60 * 24 * 30

const isHttps = () => !!(process.env.COOKIE_SECURE || process.env.VERCEL)

export const authSession = async (event: H3Event) =>
    useSession<Partial<SessionUser>>(event, {
        password: process.env.SESSION_SECRET || (await useStore().sessionSecret()),
        name: 'session',
        maxAge: THIRTY_DAYS,
        // secure cookies would break plain http on localhost
        cookie: { httpOnly: true, sameSite: 'lax', secure: isHttps() },
    })

export async function signIn(event: H3Event, user: StoredUser): Promise<SessionUser> {
    const session = await authSession(event)
    const data = { id: user.id, username: user.username }
    await session.update(data)
    return data
}

export async function requireUser(event: H3Event): Promise<SessionUser> {
    const { data } = await authSession(event)
    if (!data.id) throw createError({ statusCode: 401, message: 'Chưa đăng nhập.' })
    return data as SessionUser
}

export async function readCredentials(event: H3Event) {
    const body = await readBody(event)
    return {
        username: String(body?.username ?? '')
            .trim()
            .toLowerCase(),
        password: String(body?.password ?? ''),
    }
}
