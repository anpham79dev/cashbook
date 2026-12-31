import type { Book, Transaction } from '../../shared/types.ts'
import { addDays, dayOf, daysBetween, daysInRange, endOfDay, now, today } from './date.ts'
import { balanceAt, changeOn, totalChange, touches } from './ledger.ts'

export function sumBy<K>(transactions: Transaction[], keyOf: (t: Transaction) => K) {
    const totals = new Map<K, number>()
    for (const t of transactions) totals.set(keyOf(t), (totals.get(keyOf(t)) ?? 0) + t.amount)
    return totals
}

export const transactionsIn = (
    book: Book,
    from: string,
    to: string,
    walletId: number | null = null,
) =>
    book.transactions.filter((t) => {
        const day = dayOf(t.occurredAt)
        return day >= from && day <= to && (!walletId || touches(t, walletId))
    })

export const expensesIn = (book: Book, from: string, to: string) =>
    transactionsIn(book, from, to).filter((t) => t.type === 'expense')

export const newestFirst = (a: Transaction, b: Transaction) =>
    b.occurredAt.localeCompare(a.occurredAt) || b.id - a.id

export const categoryName = (book: Book, id: number | null) =>
    book.categories.find((category) => category.id === id)?.name ?? 'Không rõ'

export function summarize(book: Book, transactions: Transaction[]) {
    const counted = transactions.filter((t) => t.type === 'income' || t.type === 'expense')
    const totalOf = (type: string) =>
        counted.filter((t) => t.type === type).reduce((sum, t) => sum + t.amount, 0)
    const income = totalOf('income')
    const expense = totalOf('expense')
    const byCategory = [...Map.groupBy(counted, (t) => t.categoryId)]
        .map(([categoryId, rows]) => ({
            categoryId,
            type: rows[0]!.type,
            name: categoryName(book, categoryId),
            total: rows.reduce((sum, t) => sum + t.amount, 0),
            count: rows.length,
        }))
        .sort((a, b) => b.total - a.total)
    return { income, expense, net: income - expense, byCategory }
}

// walk back from the closing balance so every day gets its end-of-day balance
function dailySeries(
    book: Book,
    from: string,
    to: string,
    transactions: Transaction[],
    closing: number,
    walletId: number | null,
) {
    const changeOf = (t: Transaction) => (walletId ? changeOn(t, walletId) : totalChange(t))
    const byDay = Map.groupBy(transactions, (t) => dayOf(t.occurredAt))
    let balance = closing
    const series = daysInRange(from, to > today() ? today() : to)
        .reverse()
        .map((day) => {
            const rows = byDay.get(day) ?? []
            const point = {
                day,
                income: rows
                    .filter((t) => t.type === 'income')
                    .reduce((sum, t) => sum + t.amount, 0),
                expense: rows
                    .filter((t) => t.type === 'expense')
                    .reduce((sum, t) => sum + t.amount, 0),
                balance,
                reopened: book.periods.some((p) => p.date === day && p.reopenings.length > 0),
            }
            balance -= rows.reduce((sum, t) => sum + changeOf(t), 0)
            return point
        })
    return { series: series.reverse(), opening: balance }
}

// days before the first entry would drag the average down
function averagePerDay(book: Book, total: number, days: string[]) {
    const firstDay = book.transactions.reduce(
        (first, { occurredAt }) => (dayOf(occurredAt) < first ? dayOf(occurredAt) : first),
        today(),
    )
    return Math.round(total / Math.max(1, days.filter((day) => day >= firstDay).length))
}

export function overview(book: Book, from: string, to: string, walletId: number | null) {
    const transactions = transactionsIn(book, from, to, walletId)
    const closing = balanceAt(book, to >= today() ? now() : endOfDay(to), walletId)
    const { series, opening } = dailySeries(book, from, to, transactions, closing, walletId)
    const summary = summarize(book, transactions)
    // the same number of days right before the range
    const length = daysBetween(from, to) + 1
    const previous = summarize(
        book,
        transactionsIn(book, addDays(from, -length), addDays(from, -1), walletId),
    )
    const averageExpense = averagePerDay(
        book,
        summary.expense,
        series.map((point) => point.day),
    )
    const maxDay = series.reduce<(typeof series)[number] | null>(
        (max, p) => (p.expense > (max?.expense ?? 0) ? p : max),
        null,
    )
    return {
        opening,
        closing,
        series,
        summary,
        previous,
        averageExpense,
        maxDay,
        runwayDays:
            averageExpense > 0
                ? Math.floor(Math.max(0, balanceAt(book, now(), walletId)) / averageExpense)
                : null,
        topExpenses: transactions
            .filter((t) => t.type === 'expense')
            .sort((a, b) => b.amount - a.amount)
            .slice(0, 5),
    }
}

// wallet history with the signed effect and the balance after each row
export function statement(book: Book, walletId: number, from: string, to: string) {
    const closing = balanceAt(book, to >= today() ? now() : endOfDay(to), walletId)
    let balance = closing
    let totalIn = 0
    let totalOut = 0
    const items = transactionsIn(book, from, to, walletId)
        .sort(newestFirst)
        .map((transaction) => {
            const effect = changeOn(transaction, walletId)
            const balanceAfter = balance
            balance -= effect
            if (effect > 0) totalIn += effect
            else totalOut -= effect
            return { transaction, effect, balanceAfter }
        })
    return { opening: balance, closing, totalIn, totalOut, items }
}

type Summary = ReturnType<typeof summarize>

// biggest expense categories; the rest is folded into one row
export function topExpenseCategories(summary: Summary, limit: number, previous?: Summary) {
    const previousOf = (id: number | null) =>
        previous?.byCategory.find((row) => row.type === 'expense' && row.categoryId === id)
            ?.total ?? 0
    const rows = summary.byCategory
        .filter((row) => row.type === 'expense')
        .map(({ name, total, categoryId }) => ({ name, total, previous: previousOf(categoryId) }))
    const rest = rows.slice(limit)
    const shown = rows.slice(0, limit)
    if (rest.length) {
        shown.push({
            name: 'Còn lại',
            total: rest.reduce((sum, row) => sum + row.total, 0),
            previous: rest.reduce((sum, row) => sum + row.previous, 0),
        })
    }
    return shown.map((row) => ({ ...row, percent: (row.total / summary.expense) * 100 }))
}
