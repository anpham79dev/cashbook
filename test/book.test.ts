import assert from 'node:assert/strict'
import { test } from 'node:test'
import { applyChange, newBook } from '../app/domain/book.ts'
import { cycleRange, setBudget, cycleSummary, setCycleDay } from '../app/domain/budgets.ts'
import { now, today, addDays } from '../app/domain/date.ts'
import { addPayment, remainingAmount, saveDebt } from '../app/domain/debts.ts'
import { saveGoal } from '../app/domain/goals.ts'
import { balanceOf } from '../app/domain/ledger.ts'
import { closePeriod, reopenPeriod } from '../app/domain/periods.ts'
import { overview, statement } from '../app/domain/reports.ts'
import { deleteTransaction, saveTransaction } from '../app/domain/transactions.ts'
import { adjustBalance, deleteWallet, saveWallet } from '../app/domain/wallets.ts'
import type { Book } from '../shared/types.ts'

const wallet = (name: string, openingBalance: number) => ({
    name,
    type: 'cash' as const,
    openingBalance,
    color: '#000000',
})

function setup() {
    let book = applyChange(newBook(), (b) => saveWallet(b, wallet('A', 100_000)))
    book = applyChange(book, (b) => saveWallet(b, wallet('B', 0)))
    const [a, b] = book.wallets
    return { book, a: a!, b: b! }
}

const spend =
    (walletId: number, amount: number, occurredAt = now()) =>
    (book: Book) =>
        saveTransaction(book, {
            type: 'expense',
            walletId,
            toWalletId: null,
            categoryId: 1,
            amount,
            note: '',
            occurredAt,
        })

const balances = (book: Book) => book.wallets.map((w) => balanceOf(book, w))

test('expense and transfer move balances, overdraft is rejected', () => {
    const { book, a, b } = setup()
    let next = applyChange(book, spend(a.id, 30_000))
    next = applyChange(next, (d) =>
        saveTransaction(d, {
            type: 'transfer',
            walletId: a.id,
            toWalletId: b.id,
            categoryId: null,
            amount: 20_000,
            note: '',
            occurredAt: now(),
        }),
    )
    assert.deepEqual(balances(next), [50_000, 20_000])
    assert.throws(() => applyChange(next, spend(a.id, 60_000)), /không đủ tiền/)
    assert.throws(() => applyChange(next, (d) => deleteWallet(d, a.id)), /còn tiền/)
})

test('closed day locks edits until reopened', () => {
    const { book, a } = setup()
    let next = applyChange(book, spend(a.id, 1000))
    next = applyChange(next, (d) => closePeriod(d, today()))
    assert.throws(() => applyChange(next, spend(a.id, 1000)), /đã chốt/)
    assert.throws(
        () => applyChange(next, (d) => deleteTransaction(d, d.transactions[0]!.id)),
        /đã chốt/,
    )
    next = applyChange(next, (d) => reopenPeriod(d, today(), 'Ghi thiếu một khoản chi'))
    applyChange(next, spend(a.id, 1000))
})

test('debt payments settle and cannot exceed the rest', () => {
    const { book, a } = setup()
    let next = applyChange(book, (d) =>
        saveDebt(d, {
            direction: 'lend',
            person: 'An',
            principal: 40_000,
            dueDate: null,
            note: '',
            walletId: a.id,
            occurredAt: now(),
        }),
    )
    const id = next.debts[0]!.id
    assert.equal(balances(next)[0], 60_000)
    const pay = (amount: number) => (d: Book) =>
        addPayment(d, id, { walletId: a.id, amount, note: '', occurredAt: now() })
    assert.throws(() => applyChange(next, pay(50_000)), /Chỉ còn/)
    next = applyChange(next, pay(40_000))
    assert.equal(remainingAmount(next, next.debts[0]!), 0)
    assert.ok(next.debts[0]!.settledAt)
    next = applyChange(next, (d) => deleteTransaction(d, d.transactions.at(-1)!.id))
    assert.equal(next.debts[0]!.settledAt, null)
})

test('adjustment, goal wallet, report and statement', () => {
    const { book, a } = setup()
    let next = applyChange(book, (d) => adjustBalance(d, a.id, 80_000, ''))
    next = applyChange(next, (d) =>
        saveGoal(d, {
            name: 'Xe',
            walletId: null,
            targetAmount: 1000,
            targetDate: null,
            achieved: false,
        }),
    )
    assert.equal(next.wallets.at(-1)!.type, 'savings')
    next = applyChange(next, spend(a.id, 5000))
    const report = overview(next, addDays(today(), -6), today(), null)
    assert.equal(report.closing, 75_000)
    assert.equal(report.summary.expense, 5000)
    assert.equal(statement(next, a.id, today(), today()).totalOut, 25_000)
})

test('budget cycles follow the cycle day', () => {
    assert.deepEqual(cycleRange('2026-02-10', 31), ['2026-01-31', '2026-02-27'])
    const { book, a } = setup()
    let next = applyChange(book, spend(a.id, 10_000))
    next = applyChange(next, (d) => setBudget(d, today(), null, 100_000))
    next = applyChange(next, (d) => setCycleDay(d, 15))
    const summary = cycleSummary(next, today())
    assert.equal(summary.limit, 100_000)
    assert.equal(summary.spent, 10_000)
})

test('daily average ignores the days before the first entry', () => {
    const { book, a } = setup()
    const spent = applyChange(book, spend(a.id, 60_000))
    assert.equal(overview(spent, addDays(today(), -9), today(), null).averageExpense, 60_000)
})
