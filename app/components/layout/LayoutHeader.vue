<script setup lang="ts">
const { user, logout } = useAuth()
const { isDark, toggle } = useTheme()
</script>

<template>
    <header class="app-header sticky-top d-print-none">
        <div class="app-header__brand">
            <div class="container-xxl d-flex align-items-center gap-2 app-header__bar">
                <NuxtLink
                    to="/"
                    class="d-flex align-items-center gap-2 text-white fw-bold fs-3"
                >
                    <img
                        src="/favicon.svg"
                        width="36"
                        height="36"
                        alt=""
                    />
                    Sổ thu chi
                </NuxtLink>
                <button
                    type="button"
                    class="header-pill ms-auto"
                    :aria-label="isDark ? 'Chuyển sang nền sáng' : 'Chuyển sang nền tối'"
                    @click="toggle"
                >
                    <BaseIcon
                        :name="isDark ? 'sun' : 'moon'"
                        :size="16"
                    />
                </button>
                <div class="dropdown">
                    <button
                        type="button"
                        class="header-pill"
                        data-bs-toggle="dropdown"
                        aria-expanded="false"
                        :aria-label="`Tài khoản ${user?.username}`"
                    >
                        <span class="avatar avatar-xs rounded-circle text-uppercase">
                            {{ user?.username.charAt(0) }}
                        </span>
                        <span class="d-none d-md-inline">{{ user?.username }}</span>
                        <BaseIcon
                            name="down"
                            :size="14"
                            class="pill-chevron"
                        />
                    </button>
                    <div class="dropdown-menu dropdown-menu-end mt-2">
                        <div class="dropdown-header">{{ user?.username }}</div>
                        <button
                            type="button"
                            class="dropdown-item"
                            @click="logout"
                        >
                            <BaseIcon
                                name="logout"
                                class="me-2"
                            />
                            Đăng xuất
                        </button>
                    </div>
                </div>
            </div>
        </div>
        <nav
            class="app-header__nav d-none d-md-block border-bottom"
            aria-label="Trang"
        >
            <div class="container-xxl d-flex gap-1">
                <NuxtLink
                    v-for="link in NAV_LINKS"
                    :key="link.to"
                    :to="link.to"
                    class="app-header__link"
                >
                    <BaseIcon :name="link.icon" />
                    {{ link.label }}
                </NuxtLink>
            </div>
        </nav>
    </header>
</template>

<style scoped lang="scss">
.app-header {
    z-index: 1030;

    &__brand {
        background: linear-gradient(100deg, #009a62, #006b49);
        box-shadow: inset 0 -3px var(--cb-gold);
    }

    &__bar {
        height: 52px;
    }

    &__nav {
        overflow-x: auto;
        background: var(--tblr-bg-surface);
    }

    &__link {
        display: inline-flex;
        align-items: center;
        gap: 0.375rem;
        padding: 0.625rem 0.75rem;
        color: var(--tblr-secondary);
        font-weight: 500;
        white-space: nowrap;
        border-bottom: 2px solid transparent;
        transition: color 0.15s ease;

        &:hover {
            color: var(--tblr-primary-text);
        }

        &.router-link-active:not([href='/']),
        &.router-link-exact-active {
            color: var(--tblr-primary-text);
            font-weight: 600;
            border-color: var(--tblr-primary);
        }
    }
}

.dropdown-item {
    cursor: pointer;
}
</style>
