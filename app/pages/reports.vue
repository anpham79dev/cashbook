<script setup lang="ts">
import { addDays, formatDay, monthOf, monthRange, today } from '~/domain/date'
import { categoryName, overview } from '~/domain/reports'

const { book } = useBook()
const [monthStart] = monthRange(monthOf(today()))
const from = ref(monthStart)
const to = ref(today())
const walletId = ref<number | null>(null)

const isValid = computed(
    () =>
        !!from.value &&
        !!to.value &&
        from.value <= to.value &&
        from.value >= addDays(to.value, -731),
)
const report = computed(() =>
    isValid.value ? overview(book.value, from.value, to.value, walletId.value) : null,
)

const previousTotal = (type: string, categoryId: number | null) =>
    report.value?.previous.byCategory.find(
        (row) => row.type === type && row.categoryId === categoryId,
    )?.total ?? 0

function setRange(days: number) {
    to.value = today()
    from.value = addDays(today(), 1 - days)
}
</script>

<template>
    <div class="row between">
        <h1>Báo cáo</h1>
        <div class="row">
            <button
                v-for="days in [7, 30, 90]"
                :key="days"
                class="btn small"
                @click="setRange(days)"
            >
                {{ days }} ngày
            </button>
            <input
                v-model="from"
                type="date"
                aria-label="Từ ngày"
            />
            <input
                v-model="to"
                type="date"
                aria-label="Đến ngày"
                :max="today()"
            />
            <WalletSelect
                v-model="walletId"
                empty="Tất cả ví"
            />
        </div>
    </div>

    <p
        v-if="!report"
        class="card error"
    >
        Khoảng ngày không hợp lệ (tối đa 2 năm).
    </p>
    <template v-else>
        <div class="stats">
            <StatCard
                label="Thu"
                :value="formatMoney(report.summary.income)"
                tone="income"
                :hint="`Kỳ trước ${formatMoney(report.previous.income)}`"
            />
            <StatCard
                label="Chi"
                :value="formatMoney(report.summary.expense)"
                tone="expense"
                :hint="`Kỳ trước ${formatMoney(report.previous.expense)}`"
            />
            <StatCard
                label="Số dư cuối kỳ"
                :value="formatMoney(report.closing)"
                :hint="`Đầu kỳ ${formatMoney(report.opening)}`"
            />
            <StatCard
                label="Chi trung bình / ngày"
                :value="formatMoney(report.averageExpense)"
                :hint="
                    report.runwayDays === null
                        ? ''
                        : `Số dư đủ chi khoảng ${report.runwayDays} ngày`
                "
            />
        </div>

        <section class="card">
            <h2>Thu và chi theo ngày</h2>
            <BarChart
                :points="report.series"
                :series="[
                    { key: 'income', label: 'Thu', tone: 'income' },
                    { key: 'expense', label: 'Chi', tone: 'expense' },
                ]"
            />
            <p
                v-if="report.maxDay"
                class="muted small-text"
            >
                Ngày chi nhiều nhất: {{ formatDay(report.maxDay.day) }} ·
                {{ formatMoney(report.maxDay.expense) }}
            </p>
        </section>

        <section class="card">
            <h2>Số dư cuối mỗi ngày</h2>
            <BarChart
                :points="report.series"
                :series="[{ key: 'balance', label: 'Số dư', tone: 'income' }]"
            />
        </section>

        <section class="card table-wrap">
            <h2>Theo danh mục</h2>
            <table>
                <thead>
                    <tr>
                        <th>Danh mục</th>
                        <th>Loại</th>
                        <th>Số lần</th>
                        <th>Kỳ này</th>
                        <th>Kỳ trước</th>
                    </tr>
                </thead>
                <tbody>
                    <tr
                        v-for="row in report.summary.byCategory"
                        :key="`${row.type}-${row.categoryId}`"
                    >
                        <td>{{ row.name }}</td>
                        <td :class="row.type">{{ row.type === 'income' ? 'Thu' : 'Chi' }}</td>
                        <td>{{ row.count }}</td>
                        <td>{{ formatMoney(row.total) }}</td>
                        <td class="muted">
                            {{ formatMoney(previousTotal(row.type, row.categoryId)) }}
                        </td>
                    </tr>
                </tbody>
            </table>
        </section>

        <section class="card">
            <h2>5 khoản chi lớn nhất</h2>
            <p
                v-if="!report.topExpenses.length"
                class="muted"
            >
                Chưa có khoản chi.
            </p>
            <div
                v-for="t in report.topExpenses"
                :key="t.id"
                class="item"
            >
                <span class="grow">
                    {{ categoryName(book, t.categoryId) }}
                    <span class="muted">
                        · {{ formatDay(t.occurredAt.slice(0, 10)) }} {{ t.note }}
                    </span>
                </span>
                <span class="amount">{{ formatMoney(t.amount) }}</span>
            </div>
        </section>
    </template>
</template>
