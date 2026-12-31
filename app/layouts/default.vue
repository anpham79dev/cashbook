<script setup lang="ts">
const { user, logout } = useAuth()

const LINKS = [
    { to: '/', label: 'Thu chi' },
    { to: '/wallets', label: 'Ví' },
    { to: '/budgets', label: 'Hạn mức' },
    { to: '/goals', label: 'Mục tiêu' },
    { to: '/debts', label: 'Vay nợ' },
    { to: '/reports', label: 'Báo cáo' },
    { to: '/categories', label: 'Danh mục' },
    { to: '/logs', label: 'Nhật ký' },
]
</script>

<template>
    <header class="topbar">
        <div class="topbar-inner">
            <strong>Sổ thu chi</strong>
            <nav>
                <NuxtLink
                    v-for="link in LINKS"
                    :key="link.to"
                    :to="link.to"
                >
                    {{ link.label }}
                </NuxtLink>
            </nav>
            <div class="row">
                <span class="muted">{{ user?.username }}</span>
                <button
                    class="btn small"
                    @click="logout"
                >
                    Đăng xuất
                </button>
            </div>
        </div>
    </header>
    <main>
        <slot />
    </main>
</template>
