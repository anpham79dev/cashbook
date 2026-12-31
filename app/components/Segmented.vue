<script setup lang="ts" generic="T extends string">
defineProps<{ options: Record<T, string> }>()
const model = defineModel<T>({ required: true })
</script>

<template>
    <div class="segmented">
        <button
            v-for="(label, value) in options"
            :key="value"
            type="button"
            :class="{ active: model === value }"
            @click="model = value as T"
        >
            {{ label }}
        </button>
    </div>
</template>
