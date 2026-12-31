export default defineEventHandler(async (event) => {
    const user = await requireUser(event)
    return { book: readBook(user.id) }
})
