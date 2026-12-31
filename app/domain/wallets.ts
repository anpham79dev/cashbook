import type { Book, WalletType } from '../../shared/types.ts'
import { formatMoney } from '../utils/format.ts'
import {
    addLog,
    alive,
    fail,
    findById,
    MAX_AMOUNT,
    requireAmount,
    requireText,
    requireUniqueName,
    takeId,
} from './base.ts'
import { now } from './date.ts'
import { balanceOf, touches } from './ledger.ts'
import { addTransaction } from './transactions.ts'

export interface WalletInput {
    id?: number
    name: string
    type: WalletType
    openingBalance: number | null
    color: string
}

const minBalance = (type: WalletType) => (type === 'credit_card' ? -MAX_AMOUNT : 0)

export function saveWallet(book: Book, input: WalletInput) {
    const name = requireText(input.name, 'Tên ví', 'name')
    requireUniqueName(alive(book.wallets), name, input.id, 'Bạn đã có ví tên này.')
    const openingBalance = requireAmount(
        input.openingBalance,
        'Số dư đầu',
        'openingBalance',
        minBalance(input.type),
    )
    const fields = { name, type: input.type, openingBalance, color: input.color }
    if (!input.id) {
        book.wallets.push({ ...fields, id: takeId(book), createdAt: now(), deletedAt: null })
        addLog(book, 'Thêm ví', `${name} · ${formatMoney(openingBalance)}`)
        return book.wallets.at(-1)!
    }
    const wallet = findById(book.wallets, input.id, 'Không tìm thấy ví.')
    // a new opening balance would rewrite every past balance
    if (
        openingBalance !== wallet.openingBalance &&
        book.transactions.some((t) => touches(t, wallet.id))
    ) {
        fail(
            'Ví đã có giao dịch, không đổi số dư đầu được. Hãy dùng Điều chỉnh số dư.',
            'openingBalance',
        )
    }
    if (input.type !== 'savings' && book.goals.some((goal) => goal.walletId === wallet.id)) {
        fail('Ví đang gắn với mục tiêu tiết kiệm, không đổi loại được.', 'type')
    }
    Object.assign(wallet, fields)
    const balance = balanceOf(book, wallet)
    if (balance < 0 && input.type !== 'credit_card')
        fail(`Ví đang âm (${formatMoney(balance)}), chỉ thẻ tín dụng mới để âm được.`, 'type')
    addLog(book, 'Sửa ví', name)
    return wallet
}

export function adjustBalance(book: Book, walletId: number, actual: number | null, note: string) {
    const wallet = findById(alive(book.wallets), walletId, 'Không tìm thấy ví.')
    const difference =
        requireAmount(actual, 'Số dư thực tế', 'actual', minBalance(wallet.type)) -
        balanceOf(book, wallet)
    if (!difference) fail('Số dư thực tế đang bằng số dư hiện tại.', 'actual')
    addTransaction(book, {
        type: 'adjustment',
        walletId,
        amount: difference,
        note: note.trim(),
        occurredAt: now(),
    })
    addLog(book, 'Điều chỉnh số dư', `${wallet.name}: ${formatMoney(difference)}`)
}

export function deleteWallet(book: Book, id: number) {
    const wallet = findById(book.wallets, id, 'Không tìm thấy ví.')
    if (balanceOf(book, wallet) !== 0)
        fail('Ví còn tiền, hãy chuyển hết sang ví khác trước khi xoá.')
    if (book.goals.some((goal) => goal.walletId === id))
        fail('Ví đang gắn với mục tiêu, hãy xoá mục tiêu trước.')
    wallet.deletedAt = now()
    addLog(book, 'Xoá ví', wallet.name)
}
