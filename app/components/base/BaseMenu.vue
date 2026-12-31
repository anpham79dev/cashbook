<script setup lang="ts">
export interface MenuItem {
    label: string
    icon: IconName
    // a link when set, otherwise the action runs
    to?: string
    action?: () => void
    isDanger?: boolean
}

withDefaults(defineProps<{ items: MenuItem[]; label?: string; toggleClass?: string }>(), {
    label: 'Thao tác khác',
    toggleClass: 'btn-action',
})
</script>

<template>
    <div class="dropdown">
        <button
            type="button"
            :class="toggleClass"
            data-bs-toggle="dropdown"
            aria-expanded="false"
            :aria-label="label"
        >
            <BaseIcon name="dots" />
        </button>
        <div class="dropdown-menu dropdown-menu-end">
            <template
                v-for="item in items"
                :key="item.label"
            >
                <NuxtLink
                    v-if="item.to"
                    class="dropdown-item"
                    :to="item.to"
                >
                    <BaseIcon
                        :name="item.icon"
                        class="me-2"
                    />
                    {{ item.label }}
                </NuxtLink>
                <button
                    v-else
                    type="button"
                    class="dropdown-item"
                    :class="{ 'text-danger': item.isDanger }"
                    @click="item.action?.()"
                >
                    <BaseIcon
                        :name="item.icon"
                        class="me-2"
                    />
                    {{ item.label }}
                </button>
            </template>
        </div>
    </div>
</template>
