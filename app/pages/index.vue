<script setup lang="ts">
import type { Transaction } from '#shared/types'
import { alive } from '~/domain/base'
import { formatDay, formatDayMonth, monthOf, monthRange, today } from '~/domain/date'
import { closePeriod, isLocked, unclosedDays } from '~/domain/periods'
import { newestFirst, summarize, transactionsIn } from '~/domain/reports'
import { deleteTransaction, describe } from '~/domain/transactions'
import type { Stat } from '~/components/base/BaseStat.vue'

const FILTERS = [
    { value: 'all', label: 'Tất cả' },
    { value: 'expense', label: 'Chi' },
    { value: 'income', label: 'Thu' },
    { value: 'transfer', label: 'Chuyển' },
    { value: 'other', label: 'Khác' },
] as const

const { book } = useBook()
const { runConfirmed } = useAction()
const formModal = useModal<Transaction | null>(null)

const month = ref(monthOf(today()))
const selectedDay = ref(today())
const filter = ref<(typeof FILTERS)[number]['value']>('all')
const search = ref('')

// keep the selected day inside the shown month
watch(month, (value) => {
    if (monthOf(selectedDay.value) === value) return
    const lastDay = monthRange(value)[1]
    selectedDay.value = lastDay > today() ? today() : lastDay
})

const hasWallet = computed(() => alive(book.value.wallets).length > 0)
const rows = computed(() => transactionsIn(book.value, ...monthRange(month.value)))
const summary = computed(() => summarize(book.value, rows.value))
const unclosed = computed(() => unclosedDays(book.value))
const todayStatus = computed(() =>
    isLocked(book.value, today()) ? 'Đã chốt hôm nay' : 'Sổ đang mở',
)

const countOf = (type: string) => rows.value.filter((item) => item.type === type).length

const stats = computed<Stat[]>(() => {
    const { income, expense, net } = summary.value
    const spent = income ? Math.round((expense / income) * 100) : undefined
    return [
        {
            label: 'Tiền vào tháng này',
            value: formatMoney(income, true),
            valueClass: 'text-green',
            hint: `${countOf('income')} khoản thu`,
        },
        {
            label: 'Tiền ra tháng này',
            value: formatMoney(-expense),
            valueClass: 'text-red',
            hint: `${countOf('expense')} khoản chi`,
        },
        {
            label: 'Còn dư',
            value: formatMoney(net, true),
            hint: spent === undefined ? 'Chưa có khoản thu' : `Đã tiêu ${spent}% thu nhập tháng`,
            progress: spent,
            progressClass: (spent ?? 0) > 100 ? 'bg-red' : 'bg-orange',
        },
    ]
})

function matchesFilter({ type }: Transaction) {
    if (filter.value === 'all') return true
    if (filter.value === 'other') return type === 'adjustment' || type === 'debt'
    return type === filter.value
}

const searchText = (item: Transaction) =>
    [transactionTitle(book.value, item), item.note, transactionWallets(book.value, item)]
        .join(' ')
        .toLowerCase()

const visibleRows = computed(() => {
    const keyword = search.value.trim().toLowerCase()
    return rows.value
        .filter((item) => matchesFilter(item) && searchText(item).includes(keyword))
        .sort(newestFirst)
})

function showDay(day: string) {
    selectedDay.value = day
    month.value = monthOf(day)
}

function addOn(day: string) {
    showDay(day)
    formModal.open(null)
}

const confirmClose = (day: string) =>
    runConfirmed(
        {
            title: `Chốt sổ ngày ${formatDay(day)}?`,
            message: 'Giao dịch từ ngày này trở về trước sẽ bị khoá, muốn sửa phải mở lại sổ.',
            confirmText: 'Chốt sổ',
            type: 'warning',
        },
        (draft) => closePeriod(draft, day),
        'Đã chốt sổ.',
    )

const confirmDelete = (item: Transaction) =>
    runConfirmed(
        {
            title: 'Xoá giao dịch?',
            message: `${describe(book.value, item)}. Số dư ví sẽ được hoàn lại.`,
            confirmText: 'Xoá',
        },
        (draft) => deleteTransaction(draft, item.id),
        'Đã xoá giao dịch.',
    )
</script>

<template>
    <LayoutPage
        title="Thu chi"
        icon="cash"
        description="Ghi thu chi hằng ngày, xem tổng theo tháng và theo danh mục."
    >
        <template #actions>
            <BaseMonthNav v-model="month" />
            <BaseButton
                title="Thêm giao dịch"
                icon="plus"
                :disabled="!hasWallet"
                @click="addOn(today())"
            />
        </template>

        <div
            v-if="!hasWallet"
            class="alert alert-info m-0"
        >
            Chưa có ví nào.
            <NuxtLink to="/wallets">Thêm ví</NuxtLink>
            trước khi ghi thu chi.
        </div>

        <div class="row g-3">
            <div class="col-lg-5">
                <TransactionBalance :status="todayStatus" />
            </div>
            <div class="col-lg-7 d-flex">
                <div class="row g-3 flex-fill">
                    <div
                        v-for="stat in stats"
                        :key="stat.label"
                        class="col-6 col-sm-4 stat-column"
                    >
                        <BaseStat v-bind="stat" />
                    </div>
                </div>
            </div>
        </div>

        <div
            v-if="unclosed.length"
            class="alert alert-warning d-flex flex-wrap align-items-center gap-2 m-0"
        >
            <BaseIcon
                name="unlock"
                :size="20"
            />
            <b>{{ unclosed.length }} ngày chưa chốt sổ</b>
            <button
                v-for="day in unclosed.slice(0, 7)"
                :key="day"
                type="button"
                class="btn btn-sm btn-ghost-warning"
                @click="showDay(day)"
            >
                {{ formatDayMonth(day) }}
            </button>
            <span v-if="unclosed.length > 7">…</span>
            <BaseButton
                class="ms-auto"
                :title="`Chốt ngày ${formatDayMonth(unclosed[0]!)}`"
                variant="warning"
                @click="confirmClose(unclosed[0]!)"
            />
        </div>

        <div class="row g-3">
            <div
                v-if="hasWallet"
                class="col-lg-4 order-lg-2 d-flex flex-column gap-3"
            >
                <TransactionQuickAdd />
                <TransactionBreakdown :summary="summary" />
            </div>
            <div class="col-lg-8 order-lg-1 d-flex flex-column gap-3">
                <TransactionPeriod
                    v-model="selectedDay"
                    :month="month"
                    @add="addOn(selectedDay)"
                    @close="confirmClose"
                />
                <BaseCard
                    :title="`Giao dịch tháng ${Number(month.slice(5))}`"
                    icon="receipt"
                    :bodyClass="visibleRows.length ? 'p-0' : ''"
                >
                    <template #options>
                        <div class="d-flex flex-wrap gap-2">
                            <div class="input-icon flex-fill">
                                <span class="input-icon-addon">
                                    <BaseIcon
                                        name="search"
                                        :size="16"
                                    />
                                </span>
                                <input
                                    v-model="search"
                                    class="form-control form-control-sm"
                                    type="search"
                                    placeholder="Tìm ghi chú, danh mục…"
                                    aria-label="Tìm giao dịch"
                                />
                            </div>
                            <BaseSegmented
                                v-model="filter"
                                :options="FILTERS"
                                label="Lọc loại"
                            />
                        </div>
                    </template>
                    <BaseEmpty
                        v-if="!visibleRows.length"
                        description="Chưa có giao dịch nào."
                    />
                    <TransactionList
                        v-else
                        :key="month"
                        :items="visibleRows"
                        :expandAll="filter !== 'all' || !!search.trim()"
                        @edit="formModal.open"
                        @delete="confirmDelete"
                        @close="confirmClose"
                    />
                </BaseCard>
            </div>
        </div>

        <TransactionFormModal
            v-model="formModal.isOpen"
            :transaction="formModal.data"
            :day="selectedDay"
        />
    </LayoutPage>
</template>

<style scoped>
/* the odd last card takes the whole row on phones */
@media (max-width: 575.98px) {
    .stat-column:last-child {
        width: 100%;
    }
}
</style>
