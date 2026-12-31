<script setup lang="ts">
defineProps<{ title: string; description: string; icon: IconName }>()
</script>

<template>
    <div class="container-xxl py-3">
        <div class="space-y-3">
            <div class="d-flex flex-wrap align-items-end justify-content-between gap-3">
                <div>
                    <div class="d-flex align-items-center gap-2">
                        <span class="avatar avatar-sm bg-primary-lt">
                            <BaseIcon
                                :name="icon"
                                :size="20"
                            />
                        </span>
                        <h1 class="page-title m-0">{{ title }}</h1>
                    </div>
                    <div class="text-secondary mt-1">{{ description }}</div>
                </div>
                <div
                    v-if="$slots.actions"
                    class="d-flex flex-wrap align-items-center gap-2"
                >
                    <slot name="actions" />
                </div>
            </div>
            <slot />
        </div>
    </div>
</template>
