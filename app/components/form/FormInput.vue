<script setup lang="ts">
defineProps<{
    label: string
    placeholder?: string
    maxLength?: number
    type?: string
    autocomplete?: string
    isRequired?: boolean
    hint?: string
    error?: string
}>()
const model = defineModel<string>({ required: true })
const id = useId()
</script>

<template>
    <FormField
        :id="id"
        :label="label"
        :isRequired="isRequired"
        :hint="hint"
        :error="error"
    >
        <div class="position-relative">
            <input
                :id="id"
                v-model="model"
                class="form-control"
                :class="{ 'is-invalid': error, 'pe-6': $slots.append }"
                :type="type ?? 'text'"
                :autocomplete="autocomplete ?? 'off'"
                :placeholder="placeholder"
                :maxlength="maxLength"
                :aria-invalid="!!error || undefined"
                :aria-describedby="error ? `${id}-error` : undefined"
            />
            <span
                v-if="$slots.append"
                class="position-absolute top-50 end-0 translate-middle-y pe-2"
            >
                <slot name="append" />
            </span>
        </div>
    </FormField>
</template>
