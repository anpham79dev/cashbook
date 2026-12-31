<script setup lang="ts">
import type { Transaction } from '#shared/types'
import { alive } from '~/domain/base'
import {
    dayOf,
    daysInRange,
    formatDay,
    formatDayMonth,
    formatWeekday,
    monthOf,
    monthRange,
    now,
    parseDay,
    today,
} from '~/domain/date'
import { balanceOf } from '~/domain/ledger'
import { closePeriod, isLocked, reopenPeriod, unclosedDays } from '~/domain/periods'
import { newestFirst, summarize, transactionsIn } from '~/domain/reports'
import { deleteTransaction, describe, isEditable } from '~/domain/transactions'
import { TRANSACTION_TYPES } from '~/domain/labels'

// fixed order, validated for color blindness as a set
const SHARE_COLORS = [
    '#257de0',
    '#f47230',
    '#00b894',
    '#f2a600',
    '#ee7fac',
    '#008a17',
    '#6a4ce2',
    '#ec4647',
]

const { book } = useBook()
const { runConfirmed, run, error, isSaving } = useAction()

const month = ref(monthOf(today()))
const selectedDay = ref(today())
const search = ref('')
const filter = ref<'all' | 'expense' | 'income' | 'transfer'>('all')
const modal = useModal<Transaction>()
const reopenModal = useModal<string>()
const reason = ref('')

watch(month, (value) => {
    selectedDay.value = value === monthOf(today()) ? today() : `${value}-01`
})

// the month watcher resets the selected day, so pick it afterwards
async function showDay(day: string) {
    month.value = monthOf(day)
    await nextTick()
    selectedDay.value = day
}

const wallets = computed(() => alive(book.value.wallets))
const balances = computed(() =>
    wallets.value.map((wallet) => ({ wallet, balance: balanceOf(book.value, wallet) })),
)
const total = computed(() => balances.value.reduce((sum, row) => sum + row.balance, 0))
// only wallets holding money get a slice; the rest fold into one "other" slice
const shares = computed(() => {
    const rows = balances.value
        .filter((row) => row.balance > 0)
        .sort((a, b) => b.balance - a.balance)
    const top = rows.slice(0, 7).map((row) => ({ name: row.wallet.name, value: row.balance }))
    const rest = rows.slice(7).reduce((sum, row) => sum + row.balance, 0)
    return rest ? [...top, { name: 'Khác', value: rest }] : top
})

const monthRows = computed(() => transactionsIn(book.value, ...monthRange(month.value)))
const summary = computed(() => summarize(book.value, monthRows.value))
const unclosed = computed(() => unclosedDays(book.value))

const visibleRows = computed(() => {
    const keyword = search.value.trim().toLowerCase()
    return monthRows.value
        .filter((t) => filter.value === 'all' || t.type === filter.value)
        .filter(
            (t) =>
                !keyword ||
                `${t.note} ${describe(book.value, t)} ${categoryNameOf(t)}`
                    .toLowerCase()
                    .includes(keyword),
        )
        .sort(newestFirst)
})
const categoryNameOf = (t: Transaction) =>
    book.value.categories.find((c) => c.id === t.categoryId)?.name ?? ''

const days = computed(() =>
    [...Map.groupBy(visibleRows.value, (t) => dayOf(t.occurredAt))].map(([day, rows]) => ({
        day,
        rows,
        summary: summarize(book.value, rows),
        locked: isLocked(book.value, day),
    })),
)

const toggled = ref(new Set<string>())
const isExpanded = (day: string) =>
    filter.value !== 'all' ||
    !!search.value ||
    toggled.value.has(day) !== (day === days.value[0]?.day)

function toggle(day: string) {
    if (!toggled.value.delete(day)) toggled.value.add(day)
}

const calendar = computed(() => {
    const active = new Set(monthRows.value.map((t) => dayOf(t.occurredAt)))
    return daysInRange(...monthRange(month.value)).map((day) => ({
        day,
        status: !active.has(day) ? '' : isLocked(book.value, day) ? 'closed' : 'open',
    }))
})
// Monday first
const offset = computed(() => (parseDay(`${month.value}-01`).getDay() + 6) % 7)
const selectedPeriod = computed(() =>
    book.value.periods.find((period) => period.date === selectedDay.value),
)

const confirmClose = (day: string) =>
    runConfirmed(`Chốt sổ đến hết ngày ${formatDay(day)}?`, (draft) => closePeriod(draft, day))

const confirmDelete = (t: Transaction) =>
    runConfirmed(`Xoá: ${describe(book.value, t)}?`, (draft) => deleteTransaction(draft, t.id))

async function reopen() {
    const day = reopenModal.data!
    if (!(await run((draft) => reopenPeriod(draft, day, reason.value)))) return
    reopenModal.isOpen = false
    reason.value = ''
}
</script>

<template>
    <div class="row between">
        <h1>Thu chi</h1>
        <div class="row">
            <MonthNav v-model="month" />
            <button
                class="btn primary"
                :disabled="!wallets.length"
                @click="modal.open()"
            >
                + Thêm giao dịch
            </button>
        </div>
    </div>

    <p
        v-if="!wallets.length"
        class="card"
    >
        Chưa có ví nào.
        <NuxtLink to="/wallets">Thêm ví</NuxtLink>
        trước khi ghi thu chi.
    </p>

    <section class="card hero stack">
        <div>
            <div class="muted">Tổng số dư · {{ wallets.length }} ví</div>
            <div class="big">{{ formatMoney(total) }}</div>
        </div>
        <template v-if="shares.length">
            <div class="share-bar">
                <span
                    v-for="(share, i) in shares"
                    :key="share.name"
                    :style="{ flex: share.value, background: SHARE_COLORS[i] }"
                />
            </div>
            <div class="row small-text">
                <span
                    v-for="(share, i) in shares"
                    :key="share.name"
                    class="row legend"
                >
                    <i
                        class="dot"
                        :style="{ background: SHARE_COLORS[i] }"
                    />
                    {{ share.name }}
                    <b>{{ formatMoney(share.value) }}</b>
                </span>
            </div>
        </template>
    </section>

    <div class="stats">
        <StatCard
            label="Thu trong tháng"
            :value="formatMoney(summary.income)"
            tone="income"
        />
        <StatCard
            label="Chi trong tháng"
            :value="formatMoney(summary.expense)"
            tone="expense"
        />
        <StatCard
            label="Chênh lệch"
            :value="formatSigned(summary.net)"
        />
    </div>

    <div
        v-if="unclosed.length"
        class="card row"
    >
        <b>{{ unclosed.length }} ngày chưa chốt sổ:</b>
        <button
            v-for="day in unclosed.slice(0, 7)"
            :key="day"
            class="btn small"
            @click="showDay(day)"
        >
            {{ formatDayMonth(day) }}
        </button>
        <button
            class="btn small primary"
            @click="confirmClose(unclosed[0]!)"
        >
            Chốt ngày {{ formatDayMonth(unclosed[0]!) }}
        </button>
    </div>

    <div class="columns">
        <div class="stack">
            <section class="card stack">
                <div class="calendar">
                    <div
                        v-for="label in ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']"
                        :key="label"
                        class="muted small-text"
                    >
                        {{ label }}
                    </div>
                    <span
                        v-for="n in offset"
                        :key="n"
                    />
                    <button
                        v-for="item in calendar"
                        :key="item.day"
                        :class="[item.status, { selected: item.day === selectedDay }]"
                        :disabled="item.day > today()"
                        @click="selectedDay = item.day"
                    >
                        {{ Number(item.day.slice(8)) }}
                    </button>
                </div>
                <div class="row between">
                    <span>
                        <b>{{ formatDay(selectedDay) }}</b>
                        ·
                        {{ isLocked(book, selectedDay) ? 'Đã chốt' : 'Đang mở' }}
                    </span>
                    <span class="row">
                        <button
                            v-if="selectedPeriod?.closed"
                            class="btn small"
                            @click="reopenModal.open(selectedDay)"
                        >
                            Mở lại sổ
                        </button>
                        <template v-if="!isLocked(book, selectedDay) && selectedDay <= today()">
                            <button
                                class="btn small"
                                :disabled="!wallets.length"
                                @click="modal.open()"
                            >
                                + Ghi ngày này
                            </button>
                            <button
                                class="btn small"
                                @click="confirmClose(selectedDay)"
                            >
                                Chốt sổ
                            </button>
                        </template>
                    </span>
                </div>
                <p
                    v-for="item in selectedPeriod?.reopenings"
                    :key="item.at"
                    class="muted small-text"
                >
                    Mở lại {{ item.at.replace('T', ' ') }}: {{ item.reason }}
                </p>
            </section>

            <section class="card">
                <div class="row between">
                    <h2>Giao dịch</h2>
                    <div class="row">
                        <input
                            v-model="search"
                            placeholder="Tìm ghi chú, danh mục…"
                            aria-label="Tìm giao dịch"
                        />
                        <Segmented
                            v-model="filter"
                            :options="{
                                all: 'Tất cả',
                                expense: TRANSACTION_TYPES.expense,
                                income: TRANSACTION_TYPES.income,
                                transfer: 'Chuyển',
                            }"
                        />
                    </div>
                </div>
                <p
                    v-if="!days.length"
                    class="muted"
                >
                    Chưa có giao dịch nào.
                </p>
                <div
                    v-for="group in days"
                    :key="group.day"
                >
                    <button
                        class="day-head"
                        :aria-expanded="isExpanded(group.day)"
                        @click="toggle(group.day)"
                    >
                        <span>
                            <b>
                                {{ isExpanded(group.day) ? '▾' : '▸' }}
                                {{ formatWeekday(group.day) }}, {{ formatDay(group.day) }}
                            </b>
                            <span class="muted small-text">
                                · {{ group.rows.length }} giao dịch ·
                                {{ group.locked ? 'Đã chốt' : 'Chưa chốt' }}
                            </span>
                        </span>
                        <span class="row">
                            <span
                                v-if="group.summary.income"
                                class="income"
                            >
                                +{{ formatMoney(group.summary.income) }}
                            </span>
                            <span
                                v-if="group.summary.expense"
                                class="expense"
                            >
                                -{{ formatMoney(group.summary.expense) }}
                            </span>
                        </span>
                    </button>
                    <template v-if="isExpanded(group.day)">
                        <TransactionRow
                            v-for="t in group.rows"
                            :key="t.id"
                            :transaction="t"
                        >
                            <span
                                v-if="!group.locked"
                                class="row"
                            >
                                <button
                                    v-if="isEditable(t)"
                                    class="btn small"
                                    @click="modal.open(t)"
                                >
                                    Sửa
                                </button>
                                <button
                                    class="btn small danger"
                                    @click="confirmDelete(t)"
                                >
                                    Xoá
                                </button>
                            </span>
                        </TransactionRow>
                    </template>
                </div>
            </section>
        </div>

        <div class="stack">
            <section
                v-if="wallets.length"
                class="card stack"
            >
                <h2>Ghi nhanh</h2>
                <TransactionForm />
            </section>
            <section class="card stack">
                <h2>Theo danh mục</h2>
                <p
                    v-if="!summary.byCategory.length"
                    class="muted"
                >
                    Chưa có dữ liệu.
                </p>
                <div
                    v-for="row in summary.byCategory"
                    :key="`${row.type}-${row.categoryId}`"
                >
                    <div class="row between">
                        <span class="row legend">
                            <i
                                class="dot"
                                :class="row.type"
                            />
                            {{ row.name }}
                        </span>
                        <span class="amount">{{ formatMoney(row.total) }}</span>
                    </div>
                    <ProgressBar
                        :value="row.total"
                        :max="row.type === 'income' ? summary.income : summary.expense"
                        :tone="row.type"
                    />
                </div>
            </section>
        </div>
    </div>

    <AppModal
        v-model="modal.isOpen"
        :title="modal.data ? 'Sửa giao dịch' : 'Thêm giao dịch'"
    >
        <TransactionForm
            :transaction="modal.data"
            :day="selectedDay"
            @saved="modal.isOpen = false"
        />
    </AppModal>

    <AppModal
        v-model="reopenModal.isOpen"
        title="Mở lại sổ"
    >
        <form
            class="stack"
            @submit.prevent="reopen"
        >
            <label class="field">
                Lý do mở lại (ít nhất 10 ký tự)
                <input
                    v-model="reason"
                    maxlength="255"
                    required
                />
            </label>
            <FormFooter
                :error="error"
                :pending="isSaving"
                label="Mở lại"
            />
        </form>
    </AppModal>
</template>
