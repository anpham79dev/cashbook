<script setup lang="ts">
withDefaults(defineProps<{ title?: string; description: string; icon?: IconName }>(), {
    title: '',
    icon: 'empty',
})
</script>

<template>
    <div class="empty py-4">
        <BaseIcon
            :name="icon"
            :size="32"
            stroke-width="1.5"
            class="text-secondary mb-2"
        />
        <p
            v-if="title"
            class="empty-title fs-3"
        >
            {{ title }}
        </p>
        <p class="empty-subtitle text-secondary">{{ description }}</p>
        <div
            v-if="$slots.default"
            class="empty-action mt-3"
        >
            <slot />
        </div>
    </div>
</template>
