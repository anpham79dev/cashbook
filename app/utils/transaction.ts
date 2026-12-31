import type { Book, Transaction, TransactionType } from '#shared/types'
import { TRANSACTION_TYPES } from '~/domain/labels'
import { categoryName } from '~/domain/reports'
import type { IconName } from './icons'

const AVATARS: Record<TransactionType, { icon: IconName; tone: string }> = {
    expense: { icon: 'expense', tone: 'red' },
    income: { icon: 'income', tone: 'green' },
    transfer: { icon: 'transfer', tone: 'blue' },
    adjustment: { icon: 'adjust', tone: 'secondary' },
    debt: { icon: 'debt', tone: 'purple' },
}

export const transactionAvatar = (transaction: Transaction) => AVATARS[transaction.type]

export const walletName = (book: Book, id: number | null) =>
    book.wallets.find((wallet) => wallet.id === id)?.name ?? 'Không rõ'

export function transactionTitle(book: Book, transaction: Transaction) {
    const { type, categoryId, debtId } = transaction
    if (type === 'income' || type === 'expense') return categoryName(book, categoryId)
    if (type !== 'debt') return TRANSACTION_TYPES[type]
    const person = book.debts.find((debt) => debt.id === debtId)?.person ?? ''
    return `${transaction.amount < 0 ? 'Tiền ra' : 'Tiền vào'} · nợ ${person}`
}

export const transactionWallets = (book: Book, { walletId, toWalletId }: Transaction) =>
    toWalletId
        ? `${walletName(book, walletId)} → ${walletName(book, toWalletId)}`
        : walletName(book, walletId)
