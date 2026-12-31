import type { Book } from '../../shared/types.ts'
import { now } from './date.ts'

export const MAX_AMOUNT = 1_000_000_000_000
const MAX_LOGS = 2000

// carries the form field it belongs to, so the message shows next to that field
export class FieldError extends Error {
    readonly field: string

    constructor(message: string, field: string) {
        super(message)
        this.field = field
    }
}

export function fail(message: string, field = ''): never {
    throw new FieldError(message, field)
}

export const takeId = (book: Book) => book.nextId++

export const findById = <T extends { id: number }>(
    items: T[],
    id: number | null,
    missing: string,
    field = '',
): T => items.find((item) => item.id === id) ?? fail(missing, field)

export const alive = <T extends { deletedAt: string | null }>(items: T[]) =>
    items.filter((item) => !item.deletedAt)

export function requireText(value: string, label: string, field: string, max = 100) {
    const text = value.trim()
    if (!text) fail(`${label} không được để trống.`, field)
    if (text.length > max) fail(`${label} tối đa ${max} ký tự.`, field)
    return text
}

export function requireAmount(value: number | null, label: string, field: string, min = 1): number {
    if (value === null || !Number.isInteger(value)) fail(`Nhập ${label.toLowerCase()}.`, field)
    if (value < min || value > MAX_AMOUNT) fail(`${label} không hợp lệ.`, field)
    return value
}

export function requireUniqueName(
    items: { id: number; name: string }[],
    name: string,
    id: number | undefined,
    message: string,
) {
    const key = name.toLowerCase()
    if (items.some((item) => item.id !== id && item.name.toLowerCase() === key)) {
        fail(message, 'name')
    }
}

export function addLog(book: Book, action: string, detail: string) {
    book.logs.unshift({ id: takeId(book), at: now(), action, detail })
    book.logs.length = Math.min(book.logs.length, MAX_LOGS)
}
