<script setup lang="ts">
import type { Transaction } from '#shared/types'
import { TRANSACTION_TYPES } from '~/domain/labels'
import { categoryName } from '~/domain/reports'

const props = defineProps<{ transaction: Transaction; effect?: number }>()
const { book } = useBook()

const walletName = (id: number | null) =>
    book.value.wallets.find((wallet) => wallet.id === id)?.name ?? ''
const title = computed(() => {
    const { type, categoryId } = props.transaction
    return type === 'income' || type === 'expense'
        ? categoryName(book.value, categoryId)
        : TRANSACTION_TYPES[type]
})
const subtitle = computed(() => {
    const { walletId, toWalletId, occurredAt } = props.transaction
    const wallets = toWalletId
        ? `${walletName(walletId)} → ${walletName(toWalletId)}`
        : walletName(walletId)
    return `${occurredAt.slice(11, 16)} · ${wallets}`
})
// signed from the whole book, or from one wallet on its statement
const amount = computed(() => {
    if (props.effect !== undefined) return props.effect
    const { type, amount } = props.transaction
    return type === 'expense' ? -amount : amount
})
</script>

<template>
    <div class="item">
        <div class="grow">
            <div>
                <b>{{ title }}</b>
                <span
                    v-if="transaction.note"
                    class="muted"
                >
                    · {{ transaction.note }}
                </span>
            </div>
            <div class="muted small-text">{{ subtitle }}</div>
        </div>
        <div
            class="amount"
            :class="{ income: amount > 0 && transaction.type !== 'transfer' }"
        >
            {{
                transaction.type === 'transfer' && effect === undefined
                    ? formatMoney(amount)
                    : formatSigned(amount)
            }}
        </div>
        <slot />
    </div>
</template>
