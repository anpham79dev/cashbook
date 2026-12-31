<script setup lang="ts">
// label, hint and error around one control
defineProps<{ id: string; label: string; isRequired?: boolean; hint?: string; error?: string }>()
</script>

<template>
    <div>
        <label
            class="form-label"
            :class="{ required: isRequired }"
            :for="id"
        >
            {{ label }}
        </label>
        <slot />
        <div
            v-if="error"
            :id="`${id}-error`"
            class="invalid-feedback d-block"
            role="alert"
        >
            {{ error }}
        </div>
        <div
            v-else-if="hint"
            class="form-hint mt-1"
        >
            {{ hint }}
        </div>
    </div>
</template>
