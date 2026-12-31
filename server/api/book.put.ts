import type { Book } from '../../shared/types'

export default defineEventHandler(async (event) => {
    const user = await requireUser(event)
    const book = await readBody<Book>(event)
    if (!Array.isArray(book?.wallets) || !Array.isArray(book?.transactions)) {
        throw createError({ statusCode: 400, message: 'Dữ liệu không hợp lệ.' })
    }
    const storedRevision = readBook(user.id)?.revision ?? 0
    if (book.revision !== storedRevision) {
        throw createError({
            statusCode: 409,
            message: 'Dữ liệu vừa được sửa ở nơi khác, đã tải lại. Hãy thử lại.',
        })
    }
    const saved = { ...book, revision: storedRevision + 1 }
    writeBook(user.id, saved)
    return { revision: saved.revision }
})
