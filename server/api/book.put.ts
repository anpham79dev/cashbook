import type { Book } from '../../shared/types'

export default defineEventHandler(async (event) => {
    const user = await requireUser(event)
    const book = await readBody<Book>(event)
    if (
        !Array.isArray(book?.wallets) ||
        !Array.isArray(book?.transactions) ||
        !Number.isInteger(book.revision)
    ) {
        throw createError({ statusCode: 400, message: 'Dữ liệu không hợp lệ.' })
    }
    const saved = { ...book, revision: book.revision + 1 }
    if (!(await useStore().saveBook(user.id, saved, book.revision))) {
        throw createError({
            statusCode: 409,
            message: 'Dữ liệu vừa được sửa ở nơi khác, đã tải lại. Hãy thử lại.',
        })
    }
    return { revision: saved.revision }
})
