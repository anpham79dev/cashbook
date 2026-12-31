<script setup lang="ts">
import { formatDay, monthOf, monthRange, today, dayOf } from '~/domain/date'
import { statement } from '~/domain/reports'

const route = useRoute()
const { book } = useBook()
const month = ref(monthOf(today()))

const walletId = computed(() => Number(route.params.id))
const wallet = computed(() => book.value.wallets.find((item) => item.id === walletId.value))
const data = computed(() => statement(book.value, walletId.value, ...monthRange(month.value)))
</script>

<template>
    <p
        v-if="!wallet"
        class="card"
    >
        Không tìm thấy ví.
        <NuxtLink to="/wallets">Quay lại</NuxtLink>
    </p>
    <template v-else>
        <div class="row between">
            <h1>Sao kê · {{ wallet.name }}</h1>
            <MonthNav v-model="month" />
        </div>
        <div class="stats">
            <StatCard
                label="Số dư đầu kỳ"
                :value="formatMoney(data.opening)"
            />
            <StatCard
                label="Tiền vào"
                :value="formatMoney(data.totalIn)"
                tone="income"
            />
            <StatCard
                label="Tiền ra"
                :value="formatMoney(data.totalOut)"
                tone="expense"
            />
            <StatCard
                label="Số dư cuối kỳ"
                :value="formatMoney(data.closing)"
            />
        </div>
        <section class="card">
            <p
                v-if="!data.items.length"
                class="muted"
            >
                Không có giao dịch trong tháng này.
            </p>
            <TransactionRow
                v-for="row in data.items"
                :key="row.transaction.id"
                :transaction="row.transaction"
                :effect="row.effect"
            >
                <div class="muted small-text">
                    <div>{{ formatDay(dayOf(row.transaction.occurredAt)) }}</div>
                    <div>Còn {{ formatMoney(row.balanceAfter) }}</div>
                </div>
            </TransactionRow>
        </section>
    </template>
</template>
