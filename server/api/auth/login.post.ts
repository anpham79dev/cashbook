export default defineEventHandler(async (event) => {
    const { username, password } = await readCredentials(event)
    const user = await useStore().findUser(username)
    if (!user || !passwordMatches(user, password)) {
        throw createError({ statusCode: 401, message: 'Sai tên đăng nhập hoặc mật khẩu.' })
    }
    return signIn(event, user)
})
