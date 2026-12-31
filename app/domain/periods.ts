import type { Book, Period } from '../../shared/types.ts'
import { addLog, fail, requireText } from './base.ts'
import { dayOf, daysBetween, formatDay, now, today } from './date.ts'

const REOPEN_LIMIT_DAYS = 31

export const lockedUntil = (book: Book) =>
    book.periods
        .filter((period) => period.closed)
        .map((period) => period.date)
        .sort()
        .at(-1) ?? ''

export const isLocked = (book: Book, moment: string) => dayOf(moment) <= lockedUntil(book)

// a closed day locks every day up to it
export function assertOpen(book: Book, ...moments: (string | undefined)[]) {
    if (moments.some((moment) => moment && isLocked(book, moment))) {
        fail(
            `Sổ đã chốt đến ngày ${formatDay(lockedUntil(book))}. Hãy mở lại sổ trước.`,
            'occurredAt',
        )
    }
}

// past days with transactions that no closed day covers yet
export function unclosedDays(book: Book) {
    const locked = lockedUntil(book)
    const days = book.transactions
        .map((t) => dayOf(t.occurredAt))
        .filter((day) => day > locked && day < today())
    return [...new Set(days)].sort()
}

function findOrNewPeriod(book: Book, date: string): Period {
    const existing = book.periods.find((period) => period.date === date)
    if (existing) return existing
    const period: Period = { date, closed: false, reopenings: [] }
    book.periods.push(period)
    return period
}

export function closePeriod(book: Book, date: string) {
    if (date > today()) fail('Không chốt sổ cho ngày trong tương lai.')
    if (date <= lockedUntil(book)) fail('Ngày này đã chốt sổ.')
    findOrNewPeriod(book, date).closed = true
    addLog(book, 'Chốt sổ', formatDay(date))
}

export function reopenPeriod(book: Book, date: string, reason: string) {
    const text = requireText(reason, 'Lý do mở lại', 'reason', 255)
    if (text.length < 10) fail('Lý do mở lại ít nhất 10 ký tự.', 'reason')
    const period =
        book.periods.find((item) => item.date === date && item.closed) ??
        fail('Ngày này chưa chốt sổ.')
    if (daysBetween(date, today()) > REOPEN_LIMIT_DAYS)
        fail(`Chỉ mở lại được sổ trong ${REOPEN_LIMIT_DAYS} ngày gần nhất.`)
    const latest = lockedUntil(book)
    if (latest > date) fail(`Hãy mở lại ngày ${formatDay(latest)} trước.`)
    period.closed = false
    period.reopenings.push({ reason: text, at: now() })
    addLog(book, 'Mở lại sổ', `${formatDay(date)}: ${text}`)
}
