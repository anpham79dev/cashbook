import type { Book, Goal } from '../../shared/types.ts'
import { addLog, alive, fail, findById, requireAmount, requireText, takeId } from './base.ts'
import { daysBetween, now, today } from './date.ts'
import { balanceOf } from './ledger.ts'
import { saveWallet } from './wallets.ts'

export interface GoalInput {
    id?: number
    name: string
    // null on a new goal creates a savings wallet named after it
    walletId: number | null
    targetAmount: number | null
    targetDate: string | null
    achieved: boolean
}

function goalWallet(book: Book, input: GoalInput, name: string) {
    if (!input.walletId && !input.id) {
        return saveWallet(book, { name, type: 'savings', openingBalance: 0, color: '#0ca678' }).id
    }
    const wallet = findById(
        alive(book.wallets),
        input.walletId,
        'Chọn một ví tiết kiệm.',
        'walletId',
    )
    if (wallet.type !== 'savings') fail('Chọn một ví tiết kiệm.', 'walletId')
    if (book.goals.some((goal) => goal.walletId === wallet.id && goal.id !== input.id))
        fail('Ví này đã gắn với mục tiêu khác.', 'walletId')
    return wallet.id
}

export function saveGoal(book: Book, input: GoalInput) {
    const name = requireText(input.name, 'Tên mục tiêu', 'name')
    const targetAmount = requireAmount(input.targetAmount, 'Số tiền mục tiêu', 'targetAmount')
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

export function goalProgress(book: Book, goal: Goal) {
    const wallet = findById(book.wallets, goal.walletId, 'Không tìm thấy ví.')
    const saved = balanceOf(book, wallet)
    const missing = Math.max(0, goal.targetAmount - saved)
    const daysLeft = goal.targetDate ? daysBetween(today(), goal.targetDate) : null
    return {
        saved,
        missing,
        percent: Math.floor((saved / goal.targetAmount) * 100),
        isOverdue: daysLeft !== null && daysLeft < 0,
        // null without a target date
        monthly: daysLeft === null ? null : Math.ceil(missing / Math.max(1, daysLeft / 30)),
    }
}

export function setAchieved(book: Book, id: number, isAchieved: boolean) {
    const goal = findById(book.goals, id, 'Không tìm thấy mục tiêu.')
    goal.achievedAt = isAchieved ? now() : null
    addLog(book, isAchieved ? 'Đạt mục tiêu' : 'Bỏ đánh dấu đạt', goal.name)
}
