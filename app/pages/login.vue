<script setup lang="ts">
definePageMeta({ layout: false })

const { authenticate } = useAuth()
const { signupClosed } = useRuntimeConfig().public

const MODES = [
    { value: 'login' as const, label: 'Đăng nhập' },
    { value: 'register' as const, label: 'Tạo tài khoản' },
]

const mode = ref<'login' | 'register'>('login')
const form = reactive({ username: '', password: '' })
const isPasswordShown = ref(false)
const error = ref('')
const isPending = ref(false)

const isLogin = computed(() => mode.value === 'login')
const submitLabel = computed(() => MODES.find((item) => item.value === mode.value)!.label)

watch(mode, () => {
    error.value = ''
})

async function submit() {
    isPending.value = true
    error.value = ''
    try {
        await authenticate(mode.value, form.username, form.password)
        await navigateTo('/')
    } catch (caught) {
        error.value = errorMessage(caught)
    } finally {
        isPending.value = false
    }
}
</script>

<template>
    <main class="page page-center min-vh-100">
        <div class="container container-tight py-4">
            <div class="card">
                <div class="card-body space-y-3">
                    <div class="text-center">
                        <img
                            src="/logo.svg"
                            width="128"
                            height="128"
                            class="mb-3"
                            alt=""
                        />
                        <h1 class="h2 mb-1">Sổ thu chi</h1>
                        <p class="text-secondary m-0">Mỗi tài khoản là một sổ riêng</p>
                    </div>
                    <FormSegmented
                        v-if="!signupClosed"
                        v-model="mode"
                        label="Đăng nhập hay tạo tài khoản"
                        :options="MODES"
                    />
                    <form
                        class="space-y-3"
                        novalidate
                        @submit.prevent="submit"
                    >
                        <FormInput
                            v-model="form.username"
                            label="Tên đăng nhập"
                            placeholder="Nhập tên đăng nhập"
                            autocomplete="username"
                            :hint="isLogin ? '' : 'Chữ không dấu, số, _ hoặc . (3–30 ký tự)'"
                        />
                        <FormInput
                            v-model="form.password"
                            label="Mật khẩu"
                            placeholder="Nhập mật khẩu"
                            :type="isPasswordShown ? 'text' : 'password'"
                            :autocomplete="isLogin ? 'current-password' : 'new-password'"
                            :hint="isLogin ? '' : 'Ít nhất 6 ký tự'"
                        >
                            <template #append>
                                <button
                                    type="button"
                                    class="btn-action"
                                    :aria-label="isPasswordShown ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'"
                                    @click="isPasswordShown = !isPasswordShown"
                                >
                                    <BaseIcon :name="isPasswordShown ? 'eyeOff' : 'eye'" />
                                </button>
                            </template>
                        </FormInput>
                        <div
                            v-if="error"
                            class="alert alert-danger m-0"
                            role="alert"
                        >
                            {{ error }}
                        </div>
                        <button
                            type="submit"
                            class="btn btn-primary w-100"
                            :class="{ 'btn-loading': isPending }"
                            :disabled="isPending"
                        >
                            {{ submitLabel }}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    </main>
</template>
