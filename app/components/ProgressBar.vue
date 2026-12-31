<script setup lang="ts">
const props = defineProps<{ value: number; max: number; warn?: boolean; tone?: string }>()
const percent = computed(() => Math.min(100, Math.max(0, (props.value / props.max) * 100)))
</script>

<template>
    <div
        class="track"
        role="progressbar"
        :aria-valuenow="Math.round(percent)"
        aria-valuemin="0"
        aria-valuemax="100"
    >
        <div
            class="track-fill"
            :class="[tone, { over: warn && value > max }]"
            :style="{ width: `${percent}%` }"
        />
    </div>
</template>
