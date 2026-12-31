<script setup lang="ts">
defineProps<{ error: string; pending: boolean; label?: string }>()
</script>

<template>
    <p
        v-if="error"
        class="error"
        role="alert"
    >
        {{ error }}
    </p>
    <button
        class="btn primary"
        :disabled="pending"
    >
        {{ label ?? 'Lưu' }}
    </button>
</template>
