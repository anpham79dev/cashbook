import type { Book } from '../../shared/types.ts'
import { formatMoney } from '../utils/format.ts'
import { addLog, alive, fail, requireAmount } from './base.ts'
import {
    addDays,
    addMonths,
    dayOf,
    daysBetween,
    daysInRange,
    monthOf,
    monthRange,
    today,
} from './date.ts'
import { expensesIn, sumBy } from './reports.ts'

// a start day past the month end falls on its last day
function cycleStartIn(month: string, day: number) {
    const lastDay = Number(monthRange(month)[1].slice(8))
    return `${month}-${String(Math.min(day, lastDay)).padStart(2, '0')}`
}

export function cycleRange(date: string, cycleDay: number): [string, string] {
    let month = monthOf(date)
    if (date < cycleStartIn(month, cycleDay)) month = addMonths(month, -1)
    return [cycleStartIn(month, cycleDay), addDays(cycleStartIn(addMonths(month, 1), cycleDay), -1)]
}

function daysLeftIn(from: string, to: string) {
    if (to < today()) return 0
    return daysBetween(from > today() ? from : today(), to) + 1
}

export function cycleSummary(book: Book, date: string) {
    const [from, to] = cycleRange(date, book.cycleDay)
    const budgets = book.budgets.filter((budget) => budget.cycleStart === from)
    const limit = budgets.find((budget) => budget.categoryId === null)?.amount ?? null
    const expenses = expensesIn(book, from, to)
    const spent = expenses.reduce((sum, t) => sum + t.amount, 0)
    const byDay = sumBy(expenses, (t) => dayOf(t.occurredAt))
    const byCategory = sumBy(expenses, (t) => t.categoryId)
    const isCurrent = today() >= from && today() <= to
    const daysTotal = daysBetween(from, to) + 1
    const daysLeft = daysLeftIn(from, to)
    const spentToday = isCurrent ? (byDay.get(today()) ?? 0) : 0
    return {
        from,
        to,
        isCurrent,
        daysTotal,
        daysLeft,
        limit,
        spent,
        spentToday,
        previousLimit:
            book.budgets
                .filter((budget) => budget.categoryId === null && budget.cycleStart < from)
                .sort((a, b) => b.cycleStart.localeCompare(a.cycleStart))[0]?.amount ?? null,
        dailyAverage: limit ? Math.floor(limit / daysTotal) : null,
        // what was left before today, spread over the days still to come
        todayAllowance:
            isCurrent && limit
                ? Math.floor(Math.max(0, limit - (spent - spentToday)) / daysLeft)
                : null,
        days: daysInRange(from, to).map((day) => ({ day, spent: byDay.get(day) ?? 0 })),
        items: alive(book.categories)
            .filter((category) => category.type === 'expense')
            .map((category) => ({
                categoryId: category.id,
                name: category.name,
                limit: budgets.find((budget) => budget.categoryId === category.id)?.amount ?? null,
                spent: byCategory.get(category.id) ?? 0,
            }))
            .sort((a, b) => b.spent - a.spent),
    }
}

// an empty amount removes the limit
export function setBudget(
    book: Book,
    date: string,
    categoryId: number | null,
    amount: number | null,
) {
    const [cycleStart] = cycleRange(date, book.cycleDay)
    book.budgets = book.budgets.filter(
        (b) => b.cycleStart !== cycleStart || b.categoryId !== categoryId,
    )
    if (amount)
        book.budgets.push({
            cycleStart,
            categoryId,
            amount: requireAmount(amount, 'Hạn mức', 'amount'),
        })
    const name = book.categories.find((item) => item.id === categoryId)?.name ?? 'Cả kỳ'
    addLog(book, 'Đặt hạn mức', `${name}: ${amount ? formatMoney(amount) : 'bỏ hạn mức'}`)
}

const monthIndex = (day: string) => Number(day.slice(0, 4)) * 12 + Number(day.slice(5, 7))

// every cycle keeps its limits: the running one maps to the new running one
export function setCycleDay(book: Book, day: number) {
    if (!Number.isInteger(day) || day < 1 || day > 31) fail('Ngày bắt đầu kỳ từ 1 đến 31.')
    const shift =
        monthIndex(cycleRange(today(), day)[0]) - monthIndex(cycleRange(today(), book.cycleDay)[0])
    for (const budget of book.budgets)
        budget.cycleStart = cycleStartIn(addMonths(monthOf(budget.cycleStart), shift), day)
    book.cycleDay = day
    addLog(book, 'Đổi ngày bắt đầu kỳ', `Ngày ${day}`)
}
