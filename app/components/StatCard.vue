<script setup lang="ts">
defineProps<{ label: string; value: string; hint?: string; tone?: 'income' | 'expense' }>()
</script>

<template>
    <div class="card stat">
        <div class="muted">{{ label }}</div>
        <div
            class="stat-value"
            :class="tone"
        >
            {{ value }}
        </div>
        <div
            v-if="hint"
            class="muted small-text"
        >
            {{ hint }}
        </div>
    </div>
</template>
