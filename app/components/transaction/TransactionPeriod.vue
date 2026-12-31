<script setup lang="ts">
import {
    WEEKDAYS,
    dayOf,
    endOfDay,
    formatMoment,
    formatWeekday,
    monthGrid,
    today,
} from '~/domain/date'
import { balanceAt } from '~/domain/ledger'
import { isLocked, lockedUntil } from '~/domain/periods'
import { summarize, transactionsIn } from '~/domain/reports'

const props = defineProps<{ month: string }>()
const selected = defineModel<string>({ required: true })
const emit = defineEmits<{ add: []; close: [day: string] }>()

const { book } = useBook()
const reopenModal = useModal()

const cells = computed(() => {
    const active = new Set(book.value.transactions.map((item) => dayOf(item.occurredAt)))
    const dotOf = (day: string) => (isLocked(book.value, day) ? 'green' : 'orange')
    return monthGrid(props.month).map((cell) => ({
        ...cell,
        dot: active.has(cell.date) ? dotOf(cell.date) : '',
    }))
})

const rows = computed(() => transactionsIn(book.value, selected.value, selected.value))
const summary = computed(() => summarize(book.value, rows.value))
const isClosed = computed(() => isLocked(book.value, selected.value))
const isLatestClosed = computed(() => lockedUntil(book.value) === selected.value)
const reopenings = computed(
    () => book.value.periods.find((item) => item.date === selected.value)?.reopenings ?? [],
)
const closingTotal = computed(() => balanceAt(book.value, endOfDay(selected.value)))

const LEGEND = [
    { tone: 'green', label: 'Đã chốt' },
    { tone: 'orange', label: 'Chưa chốt' },
]
</script>

<template>
    <BaseCard
        title="Sổ theo ngày"
        icon="checklist"
    >
        <div class="row g-4">
            <div class="col-md-6">
                <div class="period-grid mb-3">
                    <div
                        v-for="weekday in WEEKDAYS"
                        :key="weekday"
                        class="period-weekday"
                    >
                        {{ weekday }}
                    </div>
                    <template
                        v-for="cell in cells"
                        :key="cell.date"
                    >
                        <span v-if="!cell.inMonth" />
                        <button
                            v-else
                            type="button"
                            class="period-day"
                            :class="{
                                'is-selected': cell.date === selected,
                                'is-today': cell.date === today(),
                            }"
                            :disabled="cell.date > today()"
                            :aria-pressed="cell.date === selected"
                            @click="selected = cell.date"
                        >
                            {{ cell.day }}
                            <span
                                v-if="cell.dot"
                                class="period-dot"
                                :class="`bg-${cell.dot}`"
                            />
                        </button>
                    </template>
                </div>
                <div class="d-flex gap-3 small text-secondary">
                    <span
                        v-for="item in LEGEND"
                        :key="item.tone"
                        class="d-inline-flex align-items-center gap-1"
                    >
                        <span
                            class="legend rounded-circle"
                            :class="`bg-${item.tone}`"
                        />
                        {{ item.label }}
                    </span>
                </div>
            </div>

            <div class="col-md-6">
                <div class="period-detail">
                    <div class="d-flex align-items-start justify-content-between gap-2 mb-3">
                        <div>
                            <div class="fw-semibold text-capitalize">
                                {{ formatWeekday(selected, true) }}
                            </div>
                            <div class="small text-secondary">{{ rows.length }} giao dịch</div>
                        </div>
                        <span
                            class="badge"
                            :class="isClosed ? 'bg-green-lt' : 'bg-orange-lt'"
                        >
                            {{ isClosed ? 'Đã chốt' : 'Đang mở' }}
                        </span>
                    </div>
                    <div class="row g-2 mb-3">
                        <div class="col-6">
                            <div class="period-stat">
                                <div class="small text-secondary">Tiền vào</div>
                                <div class="fw-semibold tabular-nums text-green">
                                    {{ formatMoney(summary.income, true) }}
                                </div>
                            </div>
                        </div>
                        <div class="col-6">
                            <div class="period-stat">
                                <div class="small text-secondary">Tiền ra</div>
                                <div class="fw-semibold tabular-nums text-red">
                                    {{ formatMoney(-summary.expense) }}
                                </div>
                            </div>
                        </div>
                    </div>
                    <div
                        v-if="isClosed"
                        class="d-flex justify-content-between small fw-semibold mb-3"
                    >
                        <span>Tổng số dư lúc chốt</span>
                        <span class="tabular-nums">{{ formatMoney(closingTotal) }}</span>
                    </div>
                    <div
                        v-if="!isClosed"
                        class="d-flex gap-2"
                    >
                        <BaseButton
                            class="flex-fill"
                            icon="plus"
                            title="Thêm giao dịch"
                            variant="soft-secondary"
                            @click="emit('add')"
                        />
                        <BaseButton
                            class="flex-fill"
                            icon="lock"
                            title="Chốt sổ"
                            variant="soft-success"
                            @click="emit('close', selected)"
                        />
                    </div>
                    <BaseButton
                        v-else-if="isLatestClosed"
                        class="w-100"
                        icon="unlock"
                        title="Mở lại sổ"
                        variant="soft-secondary"
                        @click="reopenModal.open()"
                    />
                    <div
                        v-else
                        class="form-hint"
                    >
                        Ngày này đã khoá. Chỉ mở lại được ngày chốt gần nhất, trong 31 ngày.
                    </div>
                    <div
                        v-if="reopenings.length"
                        class="mt-3"
                    >
                        <div class="small text-secondary mb-1">Lịch sử mở lại</div>
                        <div
                            v-for="item in reopenings"
                            :key="item.at"
                            class="small border-start border-2 border-orange ps-2 mb-2"
                        >
                            <div class="text-secondary">{{ formatMoment(item.at) }}</div>
                            <div>{{ item.reason }}</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <TransactionReopenModal
            v-model="reopenModal.isOpen"
            :day="selected"
        />
    </BaseCard>
</template>

<style scoped>
.period-grid {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 0.25rem;
    text-align: center;
}

.period-weekday {
    font-size: 0.7rem;
    font-weight: 600;
    color: var(--tblr-secondary);
}

.period-day {
    position: relative;
    justify-self: center;
    width: 2.5rem;
    height: 2.5rem;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: transparent;
    color: inherit;
    font-size: 0.8125rem;
    font-variant-numeric: tabular-nums;
    transition: background-color 0.15s ease;
}

.period-day:hover:not(:disabled):not(.is-selected) {
    background: var(--tblr-bg-surface-secondary);
}

.period-day:disabled {
    color: var(--tblr-gray-400);
}

.period-day.is-today {
    color: var(--tblr-primary);
    font-weight: 700;
}

.period-day.is-selected {
    background: var(--tblr-primary);
    color: var(--tblr-primary-fg, #fff);
    font-weight: 600;
}

/* status sits under the number so the calendar stays light */
.period-dot {
    position: absolute;
    bottom: 0.25rem;
    left: 50%;
    width: 0.3125rem;
    height: 0.3125rem;
    border-radius: 50%;
    transform: translateX(-50%);
}

.period-day.is-selected .period-dot {
    box-shadow: 0 0 0 1.5px var(--tblr-primary-fg, #fff);
}

.period-detail {
    height: 100%;
    padding-top: 1rem;
    border-top: var(--tblr-border-width) solid var(--tblr-border-color);
}

@media (min-width: 768px) {
    .period-detail {
        padding-top: 0;
        padding-left: 1.5rem;
        border-top: 0;
        border-left: var(--tblr-border-width) solid var(--tblr-border-color);
    }
}

.period-stat {
    padding: 0.5rem 0.75rem;
    border-radius: var(--tblr-border-radius-lg);
    background: var(--tblr-bg-surface-secondary);
}

@media (prefers-reduced-motion: reduce) {
    .period-day {
        transition: none;
    }
}
</style>
