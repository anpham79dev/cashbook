<script setup lang="ts">
import type { LimitTarget } from '~/components/budget/BudgetLimitModal.vue'
import type { Stat } from '~/components/base/BaseStat.vue'
import { cycleSummary } from '~/domain/budgets'
import { formatDay, formatDayMonth, monthOf, monthRange, today } from '~/domain/date'

const PACE_MARGIN = 0.1
const STATES = {
    over: { color: 'var(--tblr-red)', text: 'text-red', label: 'Đã vượt hạn mức' },
    ahead: { color: 'var(--tblr-yellow)', text: 'text-orange', label: 'Đang tiêu nhanh hơn nhịp' },
    ok: { color: 'var(--tblr-green)', text: 'text-green', label: 'Đang trong nhịp' },
}

const { book } = useBook()
const limitModal = useModal<LimitTarget | null>(null)
const cycleModal = useModal()

// any day inside the shown cycle
const anchor = ref(today())
const cycle = computed(() => cycleSummary(book.value, anchor.value))

// a cycle is named after the month it starts in; that month's last day is always inside it
const month = computed({
    get: () => monthOf(cycle.value.from),
    set: (value) => {
        anchor.value = monthRange(value)[1]
    },
})

// day 31 may start the cycle on the current month's edge, so follow today again
watch(
    () => book.value.cycleDay,
    () => {
        anchor.value = today()
    },
)

const limit = computed(() => cycle.value.limit ?? 0)
const left = computed(() => limit.value - cycle.value.spent)
const used = computed(() => (limit.value ? cycle.value.spent / limit.value : 0))
// share of the cycle already lived, today included
const pace = computed(() => {
    const { daysTotal, daysLeft, isCurrent } = cycle.value
    return (daysTotal - daysLeft + (isCurrent ? 1 : 0)) / daysTotal
})

function stateOf(ratio: number) {
    if (ratio > 1) return STATES.over
    return ratio > pace.value + PACE_MARGIN ? STATES.ahead : STATES.ok
}

const percent = (ratio: number) => formatPercent(ratio * 100)
const barStyle = (ratio: number) => ({
    width: `${Math.min(100, ratio * 100)}%`,
    background: stateOf(ratio).color,
})

const openTotal = () =>
    limitModal.open({
        categoryId: null,
        name: 'cả chu kỳ',
        amount: cycle.value.limit ?? cycle.value.previousLimit,
    })

const todayStat = computed<Stat[]>(() => {
    const { todayAllowance, spentToday } = cycle.value
    if (todayAllowance === null) return []
    const rest = todayAllowance - spentToday
    return [
        {
            label: 'Hôm nay còn được tiêu',
            value: formatMoney(rest),
            valueClass: rest < 0 ? 'text-red' : 'text-green',
            hint: `Mức hôm nay ${formatMoney(todayAllowance)} · đã tiêu ${formatMoney(spentToday)}`,
        },
    ]
})

const stats = computed<Stat[]>(() => [
    ...todayStat.value,
    {
        label: 'Bình quân mỗi ngày',
        value: formatMoney(cycle.value.dailyAverage ?? 0),
        hint: `${formatMoney(limit.value)} ÷ ${cycle.value.daysTotal} ngày`,
    },
    {
        label: 'Đã chi',
        value: formatMoney(cycle.value.spent),
        valueClass: stateOf(used.value).text,
        hint: `${percent(used.value)} hạn mức · đã qua ${percent(pace.value)} chu kỳ`,
    },
])

const lineSeries = (name: string, color: string, data: (number | null)[]) => ({
    name,
    type: 'line',
    symbol: 'none',
    itemStyle: { color },
    data,
})

// spent so far against a straight line from 0 to the limit, so pace reads at a glance
const chartOption = computed(() => {
    const { days, daysTotal } = cycle.value
    let running = 0
    const spentSoFar = days.map(({ day, spent }) => (day > today() ? null : (running += spent)))
    const paceLine = days.map((_, index) => Math.round((limit.value * (index + 1)) / daysTotal))
    const spentSeries = {
        ...lineSeries('Đã chi (cộng dồn)', primaryAlpha(1), spentSoFar),
        lineStyle: { width: 2.5 },
        areaStyle: { color: primaryAlpha(0.12) },
    }
    const paceSeries = {
        ...lineSeries('Nhịp cho phép', PACE_COLOR, paceLine),
        lineStyle: { type: 'dashed', width: 1.5 },
    }
    return {
        grid: { left: 8, right: 16, top: 32, bottom: 0, containLabel: true },
        legend: { top: 0, right: 0, itemWidth: 14, itemHeight: 8 },
        tooltip: {
            trigger: 'axis',
            valueFormatter: (value: number | null) => (value == null ? '—' : formatMoney(value)),
        },
        xAxis: {
            type: 'category',
            boundaryGap: false,
            data: days.map(({ day }) => formatDayMonth(day)),
        },
        yAxis: { type: 'value', axisLabel: { formatter: formatCompactMoney } },
        series: limit.value ? [spentSeries, paceSeries] : [spentSeries],
    }
})
</script>

<template>
    <LayoutPage
        title="Ngân sách"
        icon="budget"
        description="Đặt hạn mức cho mỗi chu kỳ và xem mỗi ngày còn được tiêu bao nhiêu."
    >
        <template #actions>
            <BaseMonthNav
                v-model="month"
                allowFuture
            />
        </template>

        <section class="cb-hero h-auto">
            <div class="d-flex flex-wrap align-items-center gap-2 small cb-hero-muted mb-3">
                <span>
                    Chu kỳ {{ formatDayMonth(cycle.from) }} – {{ formatDay(cycle.to) }} ·
                    {{ cycle.daysTotal }} ngày
                    <template v-if="cycle.isCurrent">· còn {{ cycle.daysLeft }} ngày</template>
                </span>
                <button
                    type="button"
                    class="btn btn-sm hero-button"
                    @click="cycleModal.open()"
                >
                    Bắt đầu ngày {{ book.cycleDay }}
                    <BaseIcon
                        name="pencil"
                        :size="14"
                        class="ms-1"
                    />
                </button>
            </div>
            <div
                v-if="limit"
                class="row g-4 align-items-center"
            >
                <div class="col-md-5">
                    <div class="small cb-hero-muted">
                        {{ left >= 0 ? 'Còn được tiêu' : 'Đã vượt hạn mức' }}
                    </div>
                    <div class="cb-hero-amount mb-2">{{ formatMoney(Math.abs(left)) }}</div>
                    <button
                        type="button"
                        class="btn btn-sm hero-button"
                        @click="openTotal"
                    >
                        Hạn mức {{ formatMoney(limit) }}
                        <BaseIcon
                            name="pencil"
                            :size="14"
                            class="ms-1"
                        />
                    </button>
                </div>
                <div class="col-md-7">
                    <div class="d-flex justify-content-between small mb-2 cb-hero-muted">
                        <span>
                            Đã chi
                            <b class="text-white tabular-nums">{{ formatMoney(cycle.spent) }}</b>
                        </span>
                        <span class="tabular-nums">{{ percent(used) }}</span>
                    </div>
                    <div
                        class="cb-track"
                        style="background: rgb(255 255 255 / 0.15)"
                        role="img"
                        :aria-label="`Đã chi ${percent(used)} hạn mức, đã qua ${percent(pace)} chu kỳ`"
                    >
                        <span
                            class="cb-track-fill"
                            :style="barStyle(used)"
                        />
                        <span
                            class="cb-track-pace"
                            :style="{ left: `${pace * 100}%`, background: '#fff' }"
                        />
                    </div>
                    <div class="small mt-2 cb-hero-muted">
                        {{ stateOf(used).label }} · vạch trắng: đã qua {{ percent(pace) }} chu kỳ
                    </div>
                </div>
            </div>
            <div v-else>
                <div class="fw-semibold mb-1">Chưa đặt hạn mức cho chu kỳ này</div>
                <div class="small cb-hero-muted mb-3">
                    Đặt một con số cho cả chu kỳ, trang sẽ chia ra mỗi ngày được tiêu bao nhiêu.
                </div>
                <BaseButton
                    title="Đặt hạn mức"
                    icon="plus"
                    @click="openTotal"
                />
            </div>
        </section>

        <div
            v-if="limit"
            class="row g-3"
        >
            <div
                v-for="stat in stats"
                :key="stat.label"
                class="col-md"
            >
                <BaseStat v-bind="stat" />
            </div>
        </div>

        <BaseCard
            title="Tiến độ chi tiêu"
            icon="trend"
        >
            <BaseChart
                :option="chartOption"
                label="Số tiền đã chi cộng dồn theo ngày trong chu kỳ"
                height="240px"
            />
        </BaseCard>

        <BaseCard
            title="Chi theo danh mục"
            icon="category"
            bodyClass="p-0"
        >
            <template #options>
                <span class="small text-secondary">Hạn mức từng danh mục là tuỳ chọn</span>
            </template>
            <BaseEmpty
                v-if="!cycle.items.length"
                description="Chưa có danh mục chi nào."
            />
            <div class="list-group list-group-flush">
                <div
                    v-for="item in cycle.items"
                    :key="item.categoryId"
                    class="list-group-item py-2 d-flex align-items-center gap-3"
                >
                    <div class="flex-fill text-truncate">
                        <div class="fw-medium text-truncate">{{ item.name }}</div>
                        <div
                            v-if="item.limit"
                            class="cb-track mt-2"
                        >
                            <span
                                class="cb-track-fill"
                                :style="barStyle(item.spent / item.limit)"
                            />
                        </div>
                    </div>
                    <div class="text-end tabular-nums">
                        <div class="fw-semibold">{{ formatMoney(item.spent) }}</div>
                        <div
                            v-if="item.limit"
                            class="small text-secondary"
                        >
                            / {{ formatMoney(item.limit) }}
                        </div>
                    </div>
                    <button
                        type="button"
                        class="btn-action"
                        :aria-label="`Hạn mức ${item.name}`"
                        title="Đặt hạn mức"
                        @click="limitModal.open({ ...item, amount: item.limit })"
                    >
                        <BaseIcon name="pencil" />
                    </button>
                </div>
            </div>
        </BaseCard>

        <BudgetLimitModal
            v-model="limitModal.isOpen"
            :target="limitModal.data"
            :day="cycle.from"
        />
        <BudgetCycleModal v-model="cycleModal.isOpen" />
    </LayoutPage>
</template>

<style scoped>
.hero-button {
    color: #fff;
    background: rgb(255 255 255 / 0.12);
    border-color: transparent;
}

.hero-button:hover {
    background: rgb(255 255 255 / 0.22);
}
</style>
