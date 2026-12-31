import type { Book, Transaction, TransactionType } from '../../shared/types.ts'
import { formatMoney } from '../utils/format.ts'
import { addLog, alive, fail, findById, requireAmount, takeId } from './base.ts'
import { dayOf, formatDay, now } from './date.ts'
import { refreshSettled } from './debts.ts'
import { TRANSACTION_TYPES } from './labels.ts'
import { assertOpen } from './periods.ts'

export interface TransactionInput {
    id?: number
    type: TransactionType
    walletId: number | null
    toWalletId: number | null
    categoryId: number | null
    amount: number | null
    note: string
    occurredAt: string
}

export const isEditable = (transaction: Transaction) =>
    transaction.type !== 'adjustment' && transaction.type !== 'debt'

export function requireMoment(moment: string) {
    if (!moment) fail('Chọn thời gian.', 'occurredAt')
    if (moment > now()) fail('Không ghi giao dịch ở thời điểm tương lai.', 'occurredAt')
    return moment
}

export function describe(book: Book, transaction: Transaction) {
    const wallet = book.wallets.find((item) => item.id === transaction.walletId)?.name
    return `${TRANSACTION_TYPES[transaction.type]} ${formatMoney(transaction.amount)} · ${wallet} · ${formatDay(dayOf(transaction.occurredAt))}`
}

// rows created by their own flows (adjustment, debt) come through here too
export function addTransaction(
    book: Book,
    fields: Partial<Transaction> & Pick<Transaction, 'type' | 'walletId' | 'amount' | 'occurredAt'>,
) {
    assertOpen(book, fields.occurredAt)
    findById(alive(book.wallets), fields.walletId, 'Chọn ví.', 'walletId')
    const transaction: Transaction = {
        toWalletId: null,
        categoryId: null,
        debtId: null,
        note: '',
        ...fields,
        id: takeId(book),
    }
    book.transactions.push(transaction)
    return transaction
}

// fields of the other types are dropped
function cleanInput(book: Book, input: TransactionInput) {
    if (input.type === 'adjustment' || input.type === 'debt') fail('Giao dịch này không sửa được.')
    const isTransfer = input.type === 'transfer'
    const wallet = findById(alive(book.wallets), input.walletId, 'Chọn ví.', 'walletId')
    if (isTransfer) {
        findById(alive(book.wallets), input.toWalletId, 'Chọn ví nhận.', 'toWalletId')
        if (input.toWalletId === wallet.id) fail('Ví nhận phải khác ví chuyển.', 'toWalletId')
    } else if (
        !alive(book.categories).some(
            (item) => item.id === input.categoryId && item.type === input.type,
        )
    ) {
        fail('Chọn danh mục.', 'categoryId')
    }
    return {
        type: input.type,
        walletId: wallet.id,
        toWalletId: isTransfer ? input.toWalletId : null,
        categoryId: isTransfer ? null : input.categoryId,
        amount: requireAmount(input.amount, 'Số tiền', 'amount'),
        note: input.note.trim().slice(0, 255),
        occurredAt: requireMoment(input.occurredAt),
    }
}

export function saveTransaction(book: Book, input: TransactionInput) {
    const fields = cleanInput(book, input)
    if (!input.id) {
        addLog(book, 'Thêm giao dịch', describe(book, addTransaction(book, fields)))
        return
    }
    const transaction = findById(book.transactions, input.id, 'Không tìm thấy giao dịch.')
    if (!isEditable(transaction)) fail('Giao dịch này không sửa được, hãy xoá rồi ghi lại.')
    assertOpen(book, transaction.occurredAt, fields.occurredAt)
    const before = describe(book, transaction)
    Object.assign(transaction, fields)
    addLog(book, 'Sửa giao dịch', `${before} → ${describe(book, transaction)}`)
}

export function deleteTransaction(book: Book, id: number) {
    const transaction = findById(book.transactions, id, 'Không tìm thấy giao dịch.')
    assertOpen(book, transaction.occurredAt)
    addLog(book, 'Xoá giao dịch', describe(book, transaction))
    book.transactions = book.transactions.filter((item) => item.id !== id)
    if (transaction.debtId) refreshSettled(book, transaction.debtId)
}
