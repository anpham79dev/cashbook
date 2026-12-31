<script setup lang="ts">
import type { WalletType } from '#shared/types'
import { alive } from '~/domain/base'
import { balanceOf } from '~/domain/ledger'

const props = defineProps<{
    label: string
    // text of the "no wallet" option
    placeholder?: string
    exclude?: number | null
    type?: WalletType
    isRequired?: boolean
    error?: string
}>()
const model = defineModel<number | null>({ required: true })
const { book } = useBook()

const options = computed(() => [
    { value: null, label: props.placeholder ?? 'Chọn ví' },
    ...alive(book.value.wallets)
        .filter((wallet) => wallet.id !== props.exclude)
        .filter((wallet) => !props.type || wallet.type === props.type)
        .map((wallet) => ({
            value: wallet.id,
            label: `${wallet.name} · ${formatMoney(balanceOf(book.value, wallet))}`,
        })),
])
</script>

<template>
    <FormSelect
        v-model="model"
        :label="label"
        :options="options"
        :isRequired="isRequired"
        :error="error"
    />
</template>
