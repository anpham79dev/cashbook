import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'
import {
    copyFileSync,
    existsSync,
    mkdirSync,
    readFileSync,
    renameSync,
    writeFileSync,
} from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import type { Book } from '../../shared/types'

export interface StoredUser {
    id: number
    username: string
    salt: string
    hash: string
}

const dataPath = (...parts: string[]) => join(resolve(process.env.DATA_DIR || 'data'), ...parts)

function readJson<T>(path: string, fallback: T): T {
    return existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : fallback
}

// Write to a temp file first so a crash never leaves half a file
function writeText(path: string, text: string) {
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(`${path}.tmp`, text)
    renameSync(`${path}.tmp`, path)
}

const usersPath = () => dataPath('users.json')
const bookPath = (userId: number) => dataPath('books', `${userId}.json`)

const hashPassword = (password: string, salt: string) =>
    scryptSync(password, salt, 64).toString('hex')

export const findUser = (username: string) =>
    readJson<StoredUser[]>(usersPath(), []).find((user) => user.username === username)

export function createUser(username: string, password: string): StoredUser {
    const users = readJson<StoredUser[]>(usersPath(), [])
    const salt = randomBytes(16).toString('hex')
    const user = { id: users.length + 1, username, salt, hash: hashPassword(password, salt) }
    writeText(usersPath(), JSON.stringify([...users, user], null, 2))
    return user
}

export const passwordMatches = (user: StoredUser, password: string) =>
    timingSafeEqual(
        Buffer.from(user.hash, 'hex'),
        Buffer.from(hashPassword(password, user.salt), 'hex'),
    )

export const readBook = (userId: number) => readJson<Book | null>(bookPath(userId), null)

// Keeps the previous version as .bak
export function writeBook(userId: number, book: Book) {
    const path = bookPath(userId)
    if (existsSync(path)) copyFileSync(path, `${path}.bak`)
    writeText(path, JSON.stringify(book, null, 2))
}

export function sessionSecret(): string {
    if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET
    const path = dataPath('secret.txt')
    if (!existsSync(path)) writeText(path, randomBytes(32).toString('hex'))
    return readFileSync(path, 'utf8')
}
