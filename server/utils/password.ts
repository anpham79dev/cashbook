import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'
import type { StoredUser } from './store'

const scrypt = (password: string, salt: string) => scryptSync(password, salt, 64)

export function hashPassword(password: string) {
    const salt = randomBytes(16).toString('hex')
    return { salt, hash: scrypt(password, salt).toString('hex') }
}

export const passwordMatches = (user: StoredUser, password: string) =>
    timingSafeEqual(Buffer.from(user.hash, 'hex'), scrypt(password, user.salt))
