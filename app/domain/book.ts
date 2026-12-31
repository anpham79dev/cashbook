import type { Book, CategoryType } from '../../shared/types.ts'
import { assertBalances } from './ledger.ts'

const DEFAULT_CATEGORIES: Record<CategoryType, string[]> = {
    expense: ['Ăn uống', 'Đi lại', 'Mua sắm', 'Nhà ở', 'Hoá đơn', 'Giải trí', 'Sức khoẻ', 'Khác'],
    income: ['Lương', 'Thưởng', 'Thu khác'],
}

export function newBook(): Book {
    const categories = Object.entries(DEFAULT_CATEGORIES)
        .flatMap(([type, names]) => names.map((name) => ({ name, type: type as CategoryType })))
        .map((category, index) => ({ ...category, id: index + 1, deletedAt: null }))
    return {
        revision: 0,
        nextId: categories.length + 1,
        cycleDay: 1,
        wallets: [],
        categories,
        transactions: [],
        budgets: [],
        goals: [],
        debts: [],
        periods: [],
        logs: [],
    }
}

// run a change on a copy, so a rejected change leaves the book untouched
export function applyChange(book: Book, change: (draft: Book) => unknown): Book {
    const draft = structuredClone(book)
    change(draft)
    assertBalances(book, draft)
    return draft
}
