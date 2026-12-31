import type { Book } from '../../shared/types.ts'
import { addLog, alive, fail, findById, requireAmount, requireText, takeId } from './base.ts'
import { now } from './date.ts'
import { saveWallet } from './wallets.ts'

export interface GoalInput {
    id?: number
    name: string
    // null on a new goal creates a savings wallet named after it
    walletId: number | null
    targetAmount: number
    targetDate: string | null
    achieved: boolean
}

function goalWallet(book: Book, input: GoalInput, name: string) {
    if (!input.walletId && !input.id) {
        return saveWallet(book, { name, type: 'savings', openingBalance: 0, color: '#008a17' }).id
    }
    const wallet = findById(alive(book.wallets), input.walletId, 'Chọn một ví tiết kiệm.')
    if (wallet.type !== 'savings') fail('Chọn một ví tiết kiệm.')
    if (book.goals.some((goal) => goal.walletId === wallet.id && goal.id !== input.id))
        fail('Ví này đã gắn với mục tiêu khác.')
    return wallet.id
}

export function saveGoal(book: Book, input: GoalInput) {
    const name = requireText(input.name, 'Tên mục tiêu')
    const targetAmount = requireAmount(input.targetAmount, 'Số tiền mục tiêu')
    const existing = input.id ? findById(book.goals, input.id, 'Không tìm thấy mục tiêu.') : null
    const fields = {
        name,
        targetAmount,
        walletId: goalWallet(book, input, name),
        targetDate: input.targetDate || null,
        achievedAt: input.achieved ? (existing?.achievedAt ?? now()) : null,
    }
    if (existing) Object.assign(existing, fields)
    else book.goals.push({ ...fields, id: takeId(book) })
    addLog(book, existing ? 'Sửa mục tiêu' : 'Thêm mục tiêu', name)
}

export function deleteGoal(book: Book, id: number) {
    const goal = findById(book.goals, id, 'Không tìm thấy mục tiêu.')
    book.goals = book.goals.filter((item) => item.id !== id)
    addLog(book, 'Xoá mục tiêu', goal.name)
}
