<script setup lang="ts">
withDefaults(
    defineProps<{
        title: string
        icon?: IconName
        type?: 'button' | 'submit'
        // Tabler button variant, e.g. primary, soft-success, outline-secondary
        variant?: string
        isLoading?: boolean
        disabled?: boolean
    }>(),
    { icon: undefined, type: 'button', variant: 'primary' },
)
</script>

<template>
    <button
        :type="type"
        class="btn btn-sm d-inline-flex align-items-center justify-content-center"
        :class="[`btn-${variant}`, { 'btn-loading': isLoading }]"
        :disabled="disabled || isLoading"
    >
        <BaseIcon
            v-if="icon"
            :name="icon"
            :size="16"
            class="me-1"
        />
        {{ title }}
    </button>
</template>
