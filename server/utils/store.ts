import type { Book } from '../../shared/types'
import { fileStore } from './fileStore'
import { hasRedis, redisStore } from './redisStore'

export interface StoredUser {
    id: number
    username: string
    salt: string
    hash: string
}

export interface Store {
    findUser(username: string): Promise<StoredUser | undefined>
    /** null when the username is taken */
    addUser(user: Omit<StoredUser, 'id'>): Promise<StoredUser | null>
    readBook(userId: number): Promise<Book | null>
    /** false when the stored revision is not the expected one */
    saveBook(userId: number, book: Book, expectedRevision: number): Promise<boolean>
    sessionSecret(): Promise<string>
}

export function useStore(): Store {
    if (hasRedis()) return redisStore
    // files written on Vercel are lost
    if (process.env.VERCEL) {
        throw createError({ statusCode: 500, message: 'Chưa kết nối Redis trên Vercel.' })
    }
    return fileStore
}
