<script setup lang="ts">
const props = defineProps<{
    label: string
    placeholder?: string
    inputClass?: string
    // credit cards may hold a negative amount
    isSigned?: boolean
    isRequired?: boolean
    hint?: string
    error?: string
}>()
const model = defineModel<number | null>({ required: true })
const id = useId()

const format = (value: number | null) => (value === null ? '' : value.toLocaleString('vi-VN'))
const text = ref(format(model.value))

function parse(raw: string) {
    const digits = raw.replace(/\D/g, '')
    if (!digits) return null
    return Number(digits) * (props.isSigned && raw.trim().startsWith('-') ? -1 : 1)
}

watch(model, (value) => {
    if (value !== parse(text.value)) text.value = format(value)
})

function onInput(event: Event) {
    const input = event.target as HTMLInputElement
    const value = parse(input.value)
    // keep a lone minus sign while typing
    const isMinus = props.isSigned && input.value.trim() === '-'
    text.value = isMinus ? '-' : format(value)
    input.value = text.value
    model.value = value
}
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
                class="form-control pe-5 fw-bold tabular-nums"
                :class="[inputClass, { 'is-invalid': error }]"
                autocomplete="off"
                :inputmode="isSigned ? 'text' : 'numeric'"
                :placeholder="placeholder ?? '0'"
                :value="text"
                :aria-invalid="!!error || undefined"
                :aria-describedby="error ? `${id}-error` : undefined"
                @input="onInput"
            />
            <span
                class="position-absolute top-50 end-0 translate-middle-y pe-3 text-secondary"
                aria-hidden="true"
            >
                ₫
            </span>
        </div>
    </FormField>
</template>
