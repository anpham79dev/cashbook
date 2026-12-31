<script setup lang="ts">
const props = defineProps<{ signed?: boolean }>()
// NaN = nothing typed yet
const model = defineModel<number>({ required: true })

const format = (value: number) => (Number.isNaN(value) ? '' : formatNumber(value))
const text = ref(format(model.value))

watch(model, (value) => {
    if (!Object.is(value, parse(text.value))) text.value = format(value)
})

function parse(raw: string) {
    const digits = raw.replace(/\D/g, '')
    if (!digits) return Number.NaN
    return (props.signed && raw.trim().startsWith('-') ? -1 : 1) * Number(digits)
}

function onInput(event: Event) {
    const input = event.target as HTMLInputElement
    const value = parse(input.value)
    // keep a lone minus sign while typing
    text.value = Number.isNaN(value)
        ? props.signed && input.value === '-'
            ? '-'
            : ''
        : formatNumber(value)
    input.value = text.value
    model.value = value
}
</script>

<template>
    <input
        :value="text"
        :inputmode="signed ? 'text' : 'numeric'"
        placeholder="0"
        class="money"
        @input="onInput"
    />
</template>
