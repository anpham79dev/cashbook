import type { Book, Debt, DebtDirection } from '../../shared/types.ts'
import { formatMoney } from '../utils/format.ts'
import { addLog, fail, findById, requireAmount, requireText, takeId } from './base.ts'
import { now } from './date.ts'
import { DEBT_DIRECTIONS } from './labels.ts'
import { addTransaction, requireMoment } from './transactions.ts'

export interface DebtInput {
    id?: number
    direction: DebtDirection
    person: string
    principal: number | null
    dueDate: string | null
    note: string
    // only for a new debt that moves money right away
    walletId: number | null
    occurredAt: string
}

export interface PaymentInput {
    walletId: number | null
    amount: number | null
    note: string
    occurredAt: string
}

// sign of the money entering the wallet when the debt starts
const openingSign = (debt: Debt) => (debt.direction === 'lend' ? -1 : 1)

export const debtTransactions = (book: Book, debtId: number) =>
    book.transactions
        .filter((t) => t.debtId === debtId)
        .sort((a, b) => a.occurredAt.localeCompare(b.occurredAt))

// money that came back (lend) or was paid back (borrow)
export const paidAmount = (book: Book, debt: Debt) =>
    debtTransactions(book, debt.id)
        .filter((t) => t.amount * -openingSign(debt) > 0)
        .reduce((sum, t) => sum + Math.abs(t.amount), 0)

export const remainingAmount = (book: Book, debt: Debt) =>
    Math.max(0, debt.principal - paidAmount(book, debt))

export function refreshSettled(book: Book, debtId: number) {
    const debt = book.debts.find((item) => item.id === debtId)
    if (debt) debt.settledAt = remainingAmount(book, debt) === 0 ? (debt.settledAt ?? now()) : null
}

export function saveDebt(book: Book, input: DebtInput) {
    const details = {
        person: requireText(input.person, 'Người liên quan', 'person'),
        dueDate: input.dueDate || null,
        note: input.note.trim().slice(0, 255),
    }
    // direction, principal and the opening money move are fixed once created
    if (input.id) {
        Object.assign(findById(book.debts, input.id, 'Không tìm thấy khoản nợ.'), details)
        addLog(book, 'Sửa khoản nợ', details.person)
        return
    }
    const debt: Debt = {
        ...details,
        id: takeId(book),
        direction: input.direction,
        principal: requireAmount(input.principal, 'Số tiền gốc', 'principal'),
        settledAt: null,
    }
    book.debts.push(debt)
    if (input.walletId) {
        addTransaction(book, {
            type: 'debt',
            walletId: input.walletId,
            debtId: debt.id,
            amount: openingSign(debt) * debt.principal,
            note: debt.direction === 'lend' ? `Cho ${debt.person} vay` : `Vay ${debt.person}`,
            occurredAt: requireMoment(input.occurredAt),
        })
    }
    addLog(book, DEBT_DIRECTIONS[debt.direction], `${debt.person} · ${formatMoney(debt.principal)}`)
}

export function addPayment(book: Book, debtId: number, input: PaymentInput) {
    const debt = findById(book.debts, debtId, 'Không tìm thấy khoản nợ.')
    const remaining = remainingAmount(book, debt)
    if (!remaining) fail('Khoản nợ này đã trả đủ.')
    const amount = requireAmount(input.amount, 'Số tiền', 'amount')
    if (amount > remaining) fail(`Chỉ còn ${formatMoney(remaining)} chưa trả.`, 'amount')
    addTransaction(book, {
        type: 'debt',
        walletId: input.walletId ?? fail('Chọn ví.', 'walletId'),
        debtId,
        amount: -openingSign(debt) * amount,
        note: input.note.trim(),
        occurredAt: requireMoment(input.occurredAt),
    })
    refreshSettled(book, debtId)
    addLog(
        book,
        debt.direction === 'lend' ? 'Thu nợ' : 'Trả nợ',
        `${debt.person} · ${formatMoney(amount)}`,
    )
}

export function deleteDebt(book: Book, id: number) {
    const debt = findById(book.debts, id, 'Không tìm thấy khoản nợ.')
    if (debtTransactions(book, id).length)
        fail('Khoản nợ đã có giao dịch, hãy xoá các giao dịch đó trước.')
    book.debts = book.debts.filter((item) => item.id !== id)
    addLog(book, 'Xoá khoản nợ', debt.person)
}
