<script setup lang="ts">
const route = useRoute()

const mainLinks = NAV_LINKS.slice(0, BOTTOM_NAV_SIZE)
const moreLinks = NAV_LINKS.slice(BOTTOM_NAV_SIZE)
const isInMore = computed(() => moreLinks.some((link) => route.path.startsWith(link.to)))
</script>

<template>
    <nav
        class="bottom-nav d-md-none border-top d-print-none"
        aria-label="Trang"
    >
        <NuxtLink
            v-for="link in mainLinks"
            :key="link.to"
            :to="link.to"
            class="bottom-nav__item"
        >
            <BaseIcon
                :name="link.icon"
                :size="22"
            />
            {{ link.label }}
        </NuxtLink>
        <div class="dropup bottom-nav__more">
            <button
                type="button"
                class="bottom-nav__item w-100"
                :class="{ 'router-link-exact-active': isInMore }"
                data-bs-toggle="dropdown"
                aria-expanded="false"
            >
                <BaseIcon
                    name="dots"
                    :size="22"
                />
                Thêm
            </button>
            <div class="dropdown-menu dropdown-menu-end">
                <NuxtLink
                    v-for="link in moreLinks"
                    :key="link.to"
                    :to="link.to"
                    class="dropdown-item"
                >
                    <BaseIcon
                        :name="link.icon"
                        class="me-2"
                    />
                    {{ link.label }}
                </NuxtLink>
            </div>
        </div>
    </nav>
</template>

<style scoped lang="scss">
.bottom-nav {
    position: fixed;
    inset: auto 0 0;
    z-index: 1025;
    display: flex;
    padding-bottom: env(safe-area-inset-bottom);
    background: var(--tblr-bg-surface);

    &__more {
        flex: 1;
    }

    &__item {
        flex: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 0.125rem;
        min-height: 3.5rem;
        padding: 0;
        border: 0;
        background: none;
        color: var(--tblr-secondary);
        font-size: 0.75rem;

        &.router-link-exact-active {
            color: var(--tblr-primary);
            font-weight: 600;
        }
    }
}
</style>
