<script setup lang="ts">
definePageMeta({ layout: false })

const { authenticate } = useAuth()
const mode = ref<'login' | 'register'>('login')
const form = reactive({ username: '', password: '' })
const error = ref('')
const isPending = ref(false)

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
    <main class="login">
        <form
            class="card stack"
            @submit.prevent="submit"
        >
            <h1>Sổ thu chi</h1>
            <Segmented
                v-model="mode"
                :options="{ login: 'Đăng nhập', register: 'Tạo tài khoản' }"
            />
            <label class="field">
                Tên đăng nhập
                <input
                    v-model="form.username"
                    autocomplete="username"
                    required
                />
            </label>
            <label class="field">
                Mật khẩu
                <input
                    v-model="form.password"
                    type="password"
                    :autocomplete="mode === 'login' ? 'current-password' : 'new-password'"
                    required
                />
            </label>
            <p
                v-if="error"
                class="error"
            >
                {{ error }}
            </p>
            <button
                class="btn primary"
                :disabled="isPending"
            >
                {{ mode === 'login' ? 'Đăng nhập' : 'Tạo tài khoản' }}
            </button>
        </form>
    </main>
</template>
