import { randomBytes } from 'node:crypto'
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
import type { Store, StoredUser } from './store'

const dataPath = (...parts: string[]) => join(resolve(process.env.DATA_DIR || 'data'), ...parts)
const usersPath = () => dataPath('users.json')
const bookPath = (userId: number) => dataPath('books', `${userId}.json`)

function readJson<T>(path: string, fallback: T): T {
    return existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : fallback
}

// Write to a temp file first so a crash never leaves half a file
function writeText(path: string, text: string) {
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(`${path}.tmp`, text)
    renameSync(`${path}.tmp`, path)
}

export const readUsers = () => readJson<StoredUser[]>(usersPath(), [])
export const readBookFile = (userId: number) => readJson<Book | null>(bookPath(userId), null)

// Default store: JSON files. No await inside, so checks and writes never interleave.
export const fileStore: Store = {
    async findUser(username) {
        return readUsers().find((user) => user.username === username)
    },

    async addUser(newUser) {
        const users = readUsers()
        if (users.some((user) => user.username === newUser.username)) return null
        const user = { id: users.length + 1, ...newUser }
        writeText(usersPath(), JSON.stringify([...users, user], null, 2))
        return user
    },

    async readBook(userId) {
        return readBookFile(userId)
    },

    async saveBook(userId, book, expectedRevision) {
        if ((readBookFile(userId)?.revision ?? 0) !== expectedRevision) return false
        const path = bookPath(userId)
        if (existsSync(path)) copyFileSync(path, `${path}.bak`)
        writeText(path, JSON.stringify(book, null, 2))
        return true
    },

    async sessionSecret() {
        const path = dataPath('secret.txt')
        if (!existsSync(path)) writeText(path, randomBytes(32).toString('hex'))
        return readFileSync(path, 'utf8')
    },
}
