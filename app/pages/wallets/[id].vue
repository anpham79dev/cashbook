<script setup lang="ts">
import { formatMoment, monthOf, monthRange, today } from '~/domain/date'
import { statement } from '~/domain/reports'

const route = useRoute()
const { book } = useBook()

const month = ref(monthOf(today()))
const walletId = computed(() => Number(route.params.id))
const wallet = computed(() => book.value.wallets.find((item) => item.id === walletId.value))
const data = computed(() => statement(book.value, walletId.value, ...monthRange(month.value)))

const stats = computed(() => [
    { label: 'Số dư đầu kỳ', value: formatMoney(data.value.opening) },
    { label: 'Tiền vào', value: formatMoney(data.value.totalIn, true), valueClass: 'text-green' },
    { label: 'Tiền ra', value: formatMoney(-data.value.totalOut), valueClass: 'text-red' },
    { label: 'Số dư cuối kỳ', value: formatMoney(data.value.closing) },
])
</script>

<template>
    <LayoutPage
        :title="wallet ? `Sao kê · ${wallet.name}` : 'Không tìm thấy ví'"
        icon="statement"
        description="Tiền vào / ra của một ví và số dư sau mỗi giao dịch."
    >
        <template #actions>
            <NuxtLink
                to="/wallets"
                class="btn btn-sm btn-outline-secondary"
            >
                <BaseIcon
                    name="left"
                    :size="16"
                    class="me-1"
                />
                Tất cả ví
            </NuxtLink>
            <BaseMonthNav v-model="month" />
        </template>

        <template v-if="wallet">
            <div class="row g-3">
                <div
                    v-for="stat in stats"
                    :key="stat.label"
                    class="col-6 col-md-3"
                >
                    <BaseStat v-bind="stat" />
                </div>
            </div>
            <BaseCard
                title="Lịch sử giao dịch"
                icon="receipt"
                bodyClass="p-0"
            >
                <BaseEmpty
                    v-if="!data.items.length"
                    description="Không có giao dịch nào trong tháng."
                />
                <div
                    v-else
                    class="table-responsive"
                >
                    <table class="table table-vcenter card-table">
                        <thead>
                            <tr>
                                <th>Thời gian</th>
                                <th>Nội dung</th>
                                <th class="text-end">Số tiền</th>
                                <th class="text-end">Số dư sau</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr
                                v-for="{ transaction, effect, balanceAfter } in data.items"
                                :key="transaction.id"
                            >
                                <td class="text-secondary tabular-nums">
                                    {{ formatMoment(transaction.occurredAt) }}
                                </td>
                                <td>
                                    <div>{{ transactionTitle(book, transaction) }}</div>
                                    <div class="small text-secondary">{{ transaction.note }}</div>
                                </td>
                                <td
                                    class="text-end tabular-nums fw-medium"
                                    :class="amountClass(effect)"
                                >
                                    {{ formatMoney(effect, true) }}
                                </td>
                                <td class="text-end tabular-nums">
                                    {{ formatMoney(balanceAfter) }}
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </BaseCard>
        </template>
    </LayoutPage>
</template>
