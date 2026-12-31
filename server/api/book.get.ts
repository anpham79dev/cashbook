export default defineEventHandler(async (event) => {
    const user = await requireUser(event)
    return { book: await useStore().readBook(user.id) }
})
