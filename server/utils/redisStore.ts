import { randomBytes } from 'node:crypto'
import type { Store, StoredUser } from './store'

const USERS = 'cashbook:users'
const LAST_USER_ID = 'cashbook:last-user-id'
const SECRET = 'cashbook:secret'
const bookKey = (userId: number) => `cashbook:book:${userId}`

// Runs as one step in Redis, so two devices can never overwrite each other
const SAVE_BOOK = `
local current = redis.call('HMGET', KEYS[1], 'revision', 'data')
if (current[1] or '0') ~= ARGV[1] then return 0 end
if current[2] then redis.call('HSET', KEYS[1], 'previous', current[2]) end
redis.call('HSET', KEYS[1], 'revision', ARGV[2], 'data', ARGV[3])
return 1`

const redisUrl = () => process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL
const redisToken = () => process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN

export const hasRedis = () => !!redisUrl() && !!redisToken()

// Upstash REST API: one command per request
async function redis<T>(...command: (string | number)[]): Promise<T> {
    const response = await fetch(redisUrl()!, {
        method: 'POST',
        headers: { Authorization: `Bearer ${redisToken()}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(command),
    })
    const { result, error } = (await response.json()) as { result: T; error?: string }
    if (!response.ok || error) throw new Error(`Redis ${command[0]}: ${error ?? response.status}`)
    return result
}

export const redisStore: Store = {
    async findUser(username) {
        const text = await redis<string | null>('HGET', USERS, username)
        return text ? JSON.parse(text) : undefined
    },

    async addUser(newUser) {
        const user = { id: await redis<number>('INCR', LAST_USER_ID), ...newUser }
        const added = await redis<number>('HSETNX', USERS, user.username, JSON.stringify(user))
        return added ? user : null
    },

    async readBook(userId) {
        const text = await redis<string | null>('HGET', bookKey(userId), 'data')
        return text ? JSON.parse(text) : null
    },

    async saveBook(userId, book, expectedRevision) {
        const saved = await redis<number>(
            'EVAL',
            SAVE_BOOK,
            1,
            bookKey(userId),
            String(expectedRevision),
            String(book.revision),
            JSON.stringify(book),
        )
        return saved === 1
    },

    async sessionSecret() {
        await redis('SET', SECRET, randomBytes(32).toString('hex'), 'NX')
        return redis<string>('GET', SECRET)
    },
}

export const countUsers = () => redis<number>('HLEN', USERS)

/** Keeps the original id, so the user still matches their book */
export async function importUser(user: StoredUser) {
    await redis('HSET', USERS, user.username, JSON.stringify(user))
    await redis('SET', LAST_USER_ID, user.id)
}
