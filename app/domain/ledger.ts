// Balances are always computed from the transactions, never stored
import type { Book, Transaction, Wallet } from '../../shared/types.ts'
import { formatNumber } from '../utils/format.ts'
import { fail } from './base.ts'

const isOutflow = (transaction: Transaction) =>
    transaction.type === 'expense' || transaction.type === 'transfer'

export function changeOn(transaction: Transaction, walletId: number) {
    let change = 0
    if (transaction.walletId === walletId)
        change += isOutflow(transaction) ? -transaction.amount : transaction.amount
    if (transaction.toWalletId === walletId) change += transaction.amount
    return change
}

// change of the total of all wallets; a transfer moves nothing
export function totalChange(transaction: Transaction) {
    if (transaction.type === 'transfer') return 0
    return isOutflow(transaction) ? -transaction.amount : transaction.amount
}

export const touches = (transaction: Transaction, walletId: number) =>
    transaction.walletId === walletId || transaction.toWalletId === walletId

export function balanceOf(book: Book, wallet: Wallet, until?: string) {
    return book.transactions
        .filter((transaction) => !until || transaction.occurredAt <= until)
        .reduce((sum, transaction) => sum + changeOn(transaction, wallet.id), wallet.openingBalance)
}

// one wallet, or every wallet summed when walletId is null
export function balanceAt(book: Book, until: string, walletId: number | null = null) {
    return book.wallets
        .filter((wallet) => !walletId || wallet.id === walletId)
        .filter((wallet) => !wallet.deletedAt || wallet.deletedAt > until)
        .filter(
            (wallet) =>
                wallet.createdAt <= until ||
                book.transactions.some((t) => t.occurredAt <= until && touches(t, wallet.id)),
        )
        .reduce((sum, wallet) => sum + balanceOf(book, wallet, until), 0)
}

// only credit cards may go below zero
export function assertBalances(before: Book, after: Book) {
    for (const wallet of after.wallets) {
        const previous = before.wallets.find((item) => item.id === wallet.id)
        const balance = balanceOf(after, wallet)
        const old = previous ? balanceOf(before, previous) : 0
        if (balance === old) continue
        if (wallet.deletedAt) fail(`Ví ${wallet.name} đã bị xoá.`)
        if (balance < 0 && balance < old && wallet.type !== 'credit_card') {
            fail(`Ví ${wallet.name} không đủ tiền (còn ${formatNumber(old)} ₫).`, 'amount')
        }
    }
}
