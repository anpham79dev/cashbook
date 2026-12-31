<script setup lang="ts">
import { alive } from '~/domain/base'
import { balanceOf } from '~/domain/ledger'

defineProps<{ status: string }>()

const { book } = useBook()

const rows = computed(() =>
    alive(book.value.wallets).map((wallet) => ({
        ...wallet,
        balance: balanceOf(book.value, wallet),
    })),
)
const total = computed(() => rows.value.reduce((sum, row) => sum + row.balance, 0))
const shares = computed(() => rows.value.filter((row) => row.balance > 0))
</script>

<template>
    <section class="cb-hero d-flex flex-column justify-content-between gap-3">
        <div class="d-flex justify-content-between align-items-start gap-2">
            <div>
                <div class="small cb-hero-muted">Tổng số dư · {{ rows.length }} ví</div>
                <div class="cb-hero-amount">{{ formatMoney(total) }}</div>
            </div>
            <span
                class="badge text-white"
                style="background: rgb(255 255 255 / 0.12)"
            >
                {{ status }}
            </span>
        </div>
        <div v-if="shares.length">
            <div
                class="cb-share-bar mb-2"
                role="img"
                aria-label="Tỉ lệ tiền theo ví"
            >
                <span
                    v-for="share in shares"
                    :key="share.id"
                    :style="{ background: share.color, flex: share.balance }"
                />
            </div>
            <div class="d-flex flex-wrap gap-3 small">
                <span
                    v-for="share in shares"
                    :key="share.id"
                    class="d-inline-flex align-items-center gap-1 cb-hero-muted"
                >
                    <span
                        class="legend"
                        :style="{ background: share.color }"
                    />
                    {{ share.name }}
                    <b class="text-white tabular-nums">{{ formatCompactMoney(share.balance) }}</b>
                </span>
            </div>
        </div>
    </section>
</template>
