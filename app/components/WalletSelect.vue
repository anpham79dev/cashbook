<script setup lang="ts">
import { alive } from '~/domain/base'
import { balanceOf } from '~/domain/ledger'

const props = defineProps<{ exclude?: number | null; type?: string; empty?: string }>()
const model = defineModel<number | null>({ required: true })
const { book } = useBook()

const options = computed(() =>
    alive(book.value.wallets)
        .filter(
            (wallet) => wallet.id !== props.exclude && (!props.type || wallet.type === props.type),
        )
        .map((wallet) => ({
            id: wallet.id,
            label: `${wallet.name} · ${formatMoney(balanceOf(book.value, wallet))}`,
        })),
)
</script>

<template>
    <select v-model="model">
        <option :value="null">{{ empty ?? 'Chọn ví' }}</option>
        <option
            v-for="option in options"
            :key="option.id"
            :value="option.id"
        >
            {{ option.label }}
        </option>
    </select>
</template>
