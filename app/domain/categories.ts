import type { Book, CategoryType } from '../../shared/types.ts'
import { addLog, alive, fail, findById, requireText, requireUniqueName, takeId } from './base.ts'
import { now } from './date.ts'
import { CATEGORY_TYPES } from './labels.ts'

export interface CategoryInput {
    id?: number
    name: string
    type: CategoryType
}

export function saveCategory(book: Book, input: CategoryInput) {
    const name = requireText(input.name, 'Tên danh mục', 'name')
    const sameType = alive(book.categories).filter((item) => item.type === input.type)
    requireUniqueName(sameType, name, input.id, 'Đã có danh mục tên này.')
    const detail = `${name} (${CATEGORY_TYPES[input.type]})`
    if (!input.id) {
        const id = takeId(book)
        book.categories.push({ id, name, type: input.type, deletedAt: null })
        addLog(book, 'Thêm danh mục', detail)
        return id
    }
    const category = findById(book.categories, input.id, 'Không tìm thấy danh mục.')
    if (
        category.type !== input.type &&
        book.transactions.some((t) => t.categoryId === category.id)
    ) {
        fail('Danh mục đã có giao dịch, không đổi loại được.', 'type')
    }
    Object.assign(category, { name, type: input.type })
    addLog(book, 'Sửa danh mục', detail)
    return category.id
}

export function deleteCategory(book: Book, id: number) {
    const category = findById(book.categories, id, 'Không tìm thấy danh mục.')
    category.deletedAt = now()
    addLog(book, 'Xoá danh mục', category.name)
}
