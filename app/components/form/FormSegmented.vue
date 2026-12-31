<script setup lang="ts" generic="T extends string">
defineProps<{
    label: string
    options: { value: T; label: string; icon?: IconName }[]
    error?: string
}>()
const model = defineModel<T>({ required: true })
const name = useId()
</script>

<template>
    <fieldset>
        <legend class="visually-hidden">{{ label }}</legend>
        <div class="form-selectgroup w-100">
            <label
                v-for="option in options"
                :key="option.value"
                class="form-selectgroup-item flex-fill"
            >
                <input
                    v-model="model"
                    type="radio"
                    class="form-selectgroup-input"
                    :name="name"
                    :value="option.value"
                />
                <span
                    class="form-selectgroup-label d-flex align-items-center justify-content-center gap-1"
                >
                    <BaseIcon
                        v-if="option.icon"
                        :name="option.icon"
                        :size="16"
                    />
                    {{ option.label }}
                </span>
            </label>
        </div>
        <div
            v-if="error"
            class="invalid-feedback d-block"
            role="alert"
        >
            {{ error }}
        </div>
    </fieldset>
</template>
