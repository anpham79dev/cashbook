<script setup lang="ts" generic="T extends string | number | null">
defineProps<{
    label: string
    options: { value: T; label: string }[]
    isRequired?: boolean
    error?: string
}>()
const model = defineModel<T>({ required: true })
const id = useId()
</script>

<template>
    <FormField
        :id="id"
        :label="label"
        :isRequired="isRequired"
        :error="error"
    >
        <select
            :id="id"
            v-model="model"
            class="form-select"
            :class="{ 'is-invalid': error }"
            :aria-invalid="!!error || undefined"
            :aria-describedby="error ? `${id}-error` : undefined"
        >
            <option
                v-for="option in options"
                :key="String(option.value)"
                :value="option.value"
            >
                {{ option.label }}
            </option>
        </select>
    </FormField>
</template>
