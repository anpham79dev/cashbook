<script setup lang="ts">
export interface Stat {
    label: string
    value: string
    valueClass?: string
    hint?: string
    hintClass?: string
    progress?: number
    progressClass?: string
}

withDefaults(defineProps<Stat>(), {
    valueClass: '',
    hint: '',
    hintClass: 'text-secondary',
    progress: undefined,
    progressClass: 'bg-orange',
})
</script>

<template>
    <div class="card card-sm h-100">
        <div class="card-body">
            <div class="text-secondary small">{{ label }}</div>
            <div
                class="h2 m-0 fw-bold tabular-nums"
                :class="valueClass"
            >
                {{ value }}
            </div>
            <div
                v-if="progress !== undefined"
                class="progress progress-sm mt-2"
                :aria-label="hint"
            >
                <div
                    class="progress-bar"
                    :class="progressClass"
                    :style="{ width: `${Math.min(100, progress)}%` }"
                />
            </div>
            <div
                v-if="hint"
                class="small mt-1"
                :class="hintClass"
            >
                {{ hint }}
            </div>
        </div>
    </div>
</template>
