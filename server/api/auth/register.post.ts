export default defineEventHandler(async (event) => {
    if (useRuntimeConfig(event).public.signupClosed)
        throw createError({ statusCode: 403, message: 'Đã khoá tạo tài khoản mới.' })
    const { username, password } = await readCredentials(event)
    if (!/^[a-z0-9_.]{3,30}$/.test(username)) {
        throw createError({
            statusCode: 400,
            message: 'Tên đăng nhập 3–30 ký tự: chữ không dấu, số, _ hoặc .',
        })
    }
    if (password.length < 6)
        throw createError({ statusCode: 400, message: 'Mật khẩu ít nhất 6 ký tự.' })
    const user = await useStore().addUser({ username, ...hashPassword(password) })
    if (!user) throw createError({ statusCode: 400, message: 'Tên đăng nhập đã có người dùng.' })
    return signIn(event, user)
})
