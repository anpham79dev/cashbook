<script setup lang="ts">
import { format } from 'echarts/core'
import type { Stat } from '~/components/base/BaseStat.vue'
import { alive } from '~/domain/base'
import { dayOf, formatDay, formatDayMonth, monthOf, monthRange, today } from '~/domain/date'
import { categoryName, overview, topExpenseCategories } from '~/domain/reports'

const MODES = [
    { value: 'month', label: 'Tháng' },
    { value: 'year', label: 'Năm' },
] as const
const TOP_CATEGORIES = 5

const { book } = useBook()

const mode = ref<(typeof MODES)[number]['value']>('month')
const month = ref(monthOf(today()))
const walletId = ref<number | null>(null)
const selectedCategory = ref('')

const isYear = computed(() => mode.value === 'year')
const range = computed<[string, string]>(() => {
    const year = month.value.slice(0, 4)
    return isYear.value ? [`${year}-01-01`, `${year}-12-31`] : monthRange(month.value)
})
const report = computed(() => overview(book.value, ...range.value, walletId.value))

const compare = (current: number, previous: number) =>
    previous
        ? `${formatNumber(Math.round((current / previous - 1) * 100), true)}% so với kỳ trước`
        : 'Kỳ trước chưa có dữ liệu'

const stats = computed<Stat[]>(() => {
    const { summary, previous, averageExpense, runwayDays } = report.value
    const { income, expense, net } = summary
    return [
        {
            label: 'Tiền vào',
            value: formatMoney(income, true),
            valueClass: 'text-green',
            hint: compare(income, previous.income),
        },
        {
            label: 'Tiền ra',
            value: formatMoney(-expense),
            valueClass: 'text-red',
            hint: compare(expense, previous.expense),
        },
        {
            label: net >= 0 ? 'Dư trong kỳ' : 'Hụt trong kỳ',
            value: formatMoney(net, true),
            valueClass: net >= 0 ? '' : 'text-red',
            hint: income
                ? `Đã tiêu ${formatPercent((expense / income) * 100)} thu nhập`
                : 'Chưa có khoản thu',
        },
        {
            label: 'Chi trung bình / ngày',
            value: formatMoney(averageExpense),
            hint:
                runwayDays === null
                    ? 'Chưa có khoản chi'
                    : `Số dư hiện tại đủ tiêu ~${formatNumber(runwayDays)} ngày`,
        },
    ]
})

// a year is drawn per month: flows are summed, the balance is the month-end value
const buckets = computed(() => {
    const { series } = report.value
    if (!isYear.value)
        return series.map((point) => ({ ...point, label: formatDayMonth(point.day) }))
    return [...Map.groupBy(series, (point) => monthOf(point.day))].map(([key, points]) => ({
        label: `T${Number(key.slice(5))}`,
        income: points.reduce((sum, point) => sum + point.income, 0),
        expense: points.reduce((sum, point) => sum + point.expense, 0),
        balance: points.at(-1)!.balance,
        reopened: points.some((point) => point.reopened),
    }))
})
const labels = computed(() => buckets.value.map((bucket) => bucket.label))

const moneyAxis = { type: 'value', axisLabel: { formatter: formatCompactMoney } }
const moneyTooltip = {
    trigger: 'axis',
    valueFormatter: (value: unknown) => formatMoney(Number(value)),
}

const barSeries = (name: string, color: string, key: 'income' | 'expense') => ({
    name,
    type: 'bar',
    barMaxWidth: 14,
    barGap: '15%',
    itemStyle: { color, borderRadius: [4, 4, 0, 0] },
    data: buckets.value.map((bucket) => bucket[key]),
})

const flowOption = computed(() => ({
    grid: { left: 8, right: 8, top: 40, bottom: 8, containLabel: true },
    legend: { top: 0, left: 0, icon: 'roundRect', itemWidth: 12, itemHeight: 12 },
    tooltip: { ...moneyTooltip, axisPointer: { type: 'shadow' } },
    xAxis: { type: 'category', data: labels.value, axisTick: { show: false } },
    yAxis: moneyAxis,
    series: [
        barSeries('Tiền vào', INCOME_COLOR, 'income'),
        barSeries('Tiền ra', EXPENSE_COLOR, 'expense'),
    ],
}))

// days whose book was reopened after closing
const reopenedPoints = computed(() =>
    buckets.value.flatMap((bucket, index) =>
        bucket.reopened ? [{ name: 'Đã mở lại sổ', coord: [index, bucket.balance] }] : [],
    ),
)

const balanceOption = computed(() => ({
    grid: { left: 8, right: 16, top: 24, bottom: 8, containLabel: true },
    tooltip: moneyTooltip,
    xAxis: { type: 'category', data: labels.value, boundaryGap: false },
    yAxis: { ...moneyAxis, scale: true },
    series: [
        {
            name: 'Số dư',
            type: 'line',
            showSymbol: buckets.value.length === 1,
            lineStyle: { width: 2 },
            itemStyle: { color: primaryAlpha(1) },
            data: buckets.value.map((bucket) => bucket.balance),
            markPoint: {
                symbol: 'pin',
                symbolSize: 28,
                itemStyle: { color: PACE_COLOR },
                label: { show: false },
                data: reopenedPoints.value,
            },
        },
    ],
}))

function trendOf(total: number, previous: number) {
    if (!previous || total === previous) return null
    const change = (total / previous - 1) * 100
    return { text: formatPercent(Math.abs(change)), isUp: change > 0 }
}

const categories = computed(() =>
    topExpenseCategories(report.value.summary, TOP_CATEGORIES, report.value.previous).map(
        (row, index) => ({
            ...row,
            color: shadeAt(index),
            trend: trendOf(row.total, row.previous),
        }),
    ),
)

const donutOption = computed(() => ({
    tooltip: {
        trigger: 'item',
        formatter: (item: { name: string; value: number; percent: number }) =>
            `${format.encodeHTML(item.name)}<br/><b>${formatMoney(item.value)}</b> · ${formatPercent(item.percent)}`,
    },
    title: {
        text: formatCompactMoney(report.value.summary.expense),
        subtext: 'Tổng chi',
        left: 'center',
        top: '40%',
        itemGap: 4,
        textStyle: { fontSize: 18, fontWeight: 700 },
        subtextStyle: { fontSize: 12 },
    },
    series: [
        {
            type: 'pie',
            radius: ['64%', '90%'],
            itemStyle: { borderWidth: 2 },
            label: { show: false },
            emphasis: { scaleSize: 4 },
            selectedMode: 'single',
            selectedOffset: 6,
            data: categories.value.map((row) => ({
                name: row.name,
                value: row.total,
                selected: row.name === selectedCategory.value,
                itemStyle: { color: row.color },
            })),
        },
    ],
}))

function toggleCategory(name: string) {
    selectedCategory.value = selectedCategory.value === name ? '' : name
}
</script>

<template>
    <LayoutPage
        title="Báo cáo"
        icon="chart"
        description="Tiền đi đâu, tháng nào dư hay hụt, số dư thay đổi ra sao."
    >
        <template #actions>
            <BaseSegmented
                v-model="mode"
                :options="MODES"
                label="Xem theo"
            />
            <BaseMonthNav
                v-model="month"
                :isYear="isYear"
            />
            <select
                v-model="walletId"
                class="form-select form-select-sm w-auto"
                aria-label="Ví"
            >
                <option :value="null">Tất cả ví</option>
                <option
                    v-for="wallet in alive(book.wallets)"
                    :key="wallet.id"
                    :value="wallet.id"
                >
                    {{ wallet.name }}
                </option>
            </select>
        </template>

        <div class="row row-cards">
            <div
                v-for="stat in stats"
                :key="stat.label"
                class="col-sm-6 col-xl-3"
            >
                <BaseStat v-bind="stat" />
            </div>

            <div class="col-12">
                <BaseCard
                    :title="isYear ? 'Thu chi theo tháng' : 'Thu chi theo ngày'"
                    icon="chart"
                >
                    <BaseChart
                        :option="flowOption"
                        label="Tiền vào và tiền ra theo thời gian"
                    />
                    <div
                        v-if="report.maxDay"
                        class="text-secondary small mt-2"
                    >
                        Ngày tiêu nhiều nhất: {{ formatDay(report.maxDay.day) }} ·
                        {{ formatMoney(report.maxDay.expense) }}
                    </div>
                </BaseCard>
            </div>

            <div class="col-lg-7">
                <BaseCard
                    title="Số dư"
                    icon="trend"
                    class="h-100"
                >
                    <template #options>
                        <span class="text-secondary small tabular-nums">
                            {{ formatMoney(report.opening) }} →
                            <b class="text-body">{{ formatMoney(report.closing) }}</b>
                        </span>
                    </template>
                    <BaseChart
                        :option="balanceOption"
                        label="Số dư cuối kỳ theo thời gian"
                        height="240px"
                    />
                    <div
                        v-if="reopenedPoints.length"
                        class="form-hint"
                    >
                        Ghim màu cam: có mở lại sổ sau khi chốt
                    </div>
                </BaseCard>
            </div>

            <div class="col-lg-5">
                <BaseCard
                    title="Top khoản chi"
                    icon="receipt"
                    class="h-100"
                    bodyClass="p-0"
                >
                    <BaseEmpty
                        v-if="!report.topExpenses.length"
                        description="Chưa có khoản chi nào trong kỳ."
                    />
                    <div class="list-group list-group-flush">
                        <div
                            v-for="item in report.topExpenses"
                            :key="item.id"
                            class="list-group-item py-2 d-flex align-items-center gap-2"
                        >
                            <div class="text-truncate">
                                <div class="text-truncate">
                                    {{ categoryName(book, item.categoryId) }}
                                </div>
                                <div class="small text-secondary text-truncate">
                                    {{ formatDay(dayOf(item.occurredAt)) }}
                                    <template v-if="item.note">· {{ item.note }}</template>
                                </div>
                            </div>
                            <span class="ms-auto fw-medium tabular-nums">
                                {{ formatMoney(item.amount) }}
                            </span>
                        </div>
                    </div>
                </BaseCard>
            </div>

            <div class="col-12">
                <BaseCard
                    title="Tiền ra theo danh mục"
                    icon="category"
                >
                    <BaseEmpty
                        v-if="!categories.length"
                        description="Chưa có khoản chi nào trong kỳ."
                    />
                    <div
                        v-else
                        class="row align-items-center g-4"
                    >
                        <div class="col-md-5">
                            <BaseChart
                                :option="donutOption"
                                label="Tỉ lệ tiền ra theo danh mục"
                                height="240px"
                                @select="toggleCategory"
                            />
                        </div>
                        <div class="col-md-7 table-responsive">
                            <table class="table table-sm table-vcenter text-nowrap mb-0">
                                <thead>
                                    <tr>
                                        <th>Danh mục</th>
                                        <th class="text-end">Kỳ này</th>
                                        <th class="text-end">Kỳ trước</th>
                                        <th class="text-end">%</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr
                                        v-for="row in categories"
                                        :key="row.name"
                                        :class="{ 'table-active': row.name === selectedCategory }"
                                    >
                                        <td>
                                            <span
                                                class="legend me-2"
                                                :style="{ backgroundColor: row.color }"
                                            />
                                            {{ row.name }}
                                        </td>
                                        <td class="text-end tabular-nums fw-medium">
                                            {{ formatMoney(row.total) }}
                                        </td>
                                        <td class="text-end tabular-nums text-secondary">
                                            {{ row.previous ? formatMoney(row.previous) : '—' }}
                                            <span
                                                v-if="row.trend"
                                                class="small ms-1"
                                                :class="row.trend.isUp ? 'text-red' : 'text-green'"
                                            >
                                                {{ row.trend.isUp ? '▲' : '▼' }}
                                                {{ row.trend.text }}
                                            </span>
                                        </td>
                                        <td class="text-end tabular-nums text-secondary">
                                            {{ formatPercent(row.percent) }}
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </BaseCard>
            </div>
        </div>
    </LayoutPage>
</template>
