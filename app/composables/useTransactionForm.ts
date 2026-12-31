import { alive } from '~/domain/base'
import { now } from '~/domain/date'
import type { TransactionInput } from '~/domain/transactions'

export const TRANSACTION_FIELDS = ['amount', 'categoryId', 'walletId', 'toWalletId', 'occurredAt']

export function useNewTransaction() {
    const { book } = useBook()
    return (occurredAt = now()): TransactionInput => ({
        type: 'expense',
        walletId: alive(book.value.wallets)[0]?.id ?? null,
        toWalletId: null,
        categoryId: null,
        amount: null,
        note: '',
        occurredAt,
    })
}
