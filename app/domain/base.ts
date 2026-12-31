import type { Book } from '../../shared/types.ts'
import { now } from './date.ts'

export const MAX_AMOUNT = 1_000_000_000_000
const MAX_LOGS = 2000

export function fail(message: string): never {
    throw new Error(message)
}

export const takeId = (book: Book) => book.nextId++

export const findById = <T extends { id: number }>(
    items: T[],
    id: number | null,
    missing: string,
): T => items.find((item) => item.id === id) ?? fail(missing)

export const alive = <T extends { deletedAt: string | null }>(items: T[]) =>
    items.filter((item) => !item.deletedAt)

export function requireText(value: string, label: string, max = 100) {
    const text = value.trim()
    if (!text) fail(`${label} không được để trống.`)
    if (text.length > max) fail(`${label} tối đa ${max} ký tự.`)
    return text
}

export function requireAmount(value: number, label = 'Số tiền', min = 1) {
    if (!Number.isInteger(value)) fail(`Nhập ${label.toLowerCase()}.`)
    if (value < min || value > MAX_AMOUNT) fail(`${label} không hợp lệ.`)
    return value
}

export function requireUniqueName(
    items: { id: number; name: string }[],
    name: string,
    id: number | undefined,
    message: string,
) {
    const key = name.toLowerCase()
    if (items.some((item) => item.id !== id && item.name.toLowerCase() === key)) fail(message)
}

export function addLog(book: Book, action: string, detail: string) {
    book.logs.unshift({ id: takeId(book), at: now(), action, detail })
    book.logs.length = Math.min(book.logs.length, MAX_LOGS)
}
