<script setup lang="ts">
import { cycleSummary, setBudget, setCycleDay } from '~/domain/budgets'
import { addDays, formatDay, today } from '~/domain/date'

const { book } = useBook()
const { error, isSaving, run } = useAction()

const date = ref(today())
const summary = computed(() => cycleSummary(book.value, date.value))
const modal = useModal<{ categoryId: number | null; name: string }>()
const amount = ref(Number.NaN)

function open(categoryId: number | null, name: string, current: number | null) {
    amount.value = current ?? Number.NaN
    modal.open({ categoryId, name })
}

async function save() {
    const value = Number.isNaN(amount.value) ? null : amount.value
    if (await run((draft) => setBudget(draft, date.value, modal.data!.categoryId, value)))
        modal.isOpen = false
}

async function changeCycleDay(event: Event) {
    const input = event.target as HTMLInputElement
    if (!(await run((draft) => setCycleDay(draft, Number(input.value))))) alert(error.value)
    input.value = String(book.value.cycleDay)
    date.value = today()
}
</script>

<template>
    <div class="row between">
        <h1>Hạn mức chi</h1>
        <label class="row muted">
            Kỳ bắt đầu ngày
            <input
                type="number"
                min="1"
                max="31"
                :value="book.cycleDay"
                style="width: 5rem"
                @change="changeCycleDay"
            />
        </label>
    </div>
    <div class="row">
        <button
            class="btn small"
            aria-label="Kỳ trước"
            @click="date = addDays(summary.from, -1)"
        >
            ‹
        </button>
        <b>{{ formatDay(summary.from) }} – {{ formatDay(summary.to) }}</b>
        <button
            class="btn small"
            aria-label="Kỳ sau"
            @click="date = addDays(summary.to, 1)"
        >
            ›
        </button>
    </div>

    <section class="card stack">
        <div class="row between">
            <h2>Cả kỳ</h2>
            <span class="row">
                <button
                    v-if="!summary.limit && summary.previousLimit"
                    class="btn small"
                    @click="run((draft) => setBudget(draft, date, null, summary.previousLimit))"
                >
                    Dùng lại {{ formatMoney(summary.previousLimit) }}
                </button>
                <button
                    class="btn small primary"
                    @click="open(null, 'Cả kỳ', summary.limit)"
                >
                    {{ summary.limit ? 'Sửa' : 'Đặt' }} hạn mức
                </button>
            </span>
        </div>
        <div>
            <span class="big">{{ formatMoney(summary.spent) }}</span>
            <span
                v-if="summary.limit"
                class="muted"
            >
                / {{ formatMoney(summary.limit) }}
            </span>
        </div>
        <template v-if="summary.limit">
            <ProgressBar
                :value="summary.spent"
                :max="summary.limit"
                warn
            />
            <p :class="summary.spent > summary.limit ? 'error' : 'muted'">
                {{ summary.spent > summary.limit ? 'Vượt' : 'Còn lại' }}
                {{ formatMoney(Math.abs(summary.limit - summary.spent)) }} · còn
                {{ summary.daysLeft }}/{{ summary.daysTotal }} ngày
            </p>
        </template>
    </section>

    <div
        v-if="summary.isCurrent"
        class="stats"
    >
        <StatCard
            label="Đã chi hôm nay"
            :value="formatMoney(summary.spentToday)"
            tone="expense"
        />
        <StatCard
            v-if="summary.todayAllowance !== null"
            label="Hôm nay được chi"
            :value="formatMoney(summary.todayAllowance)"
        />
        <StatCard
            v-if="summary.dailyAverage !== null"
            label="Trung bình mỗi ngày"
            :value="formatMoney(summary.dailyAverage)"
        />
    </div>

    <section class="card">
        <h2>Chi theo ngày</h2>
        <BarChart
            :points="summary.days"
            :series="[{ key: 'spent', label: 'Chi', tone: 'expense' }]"
        />
    </section>

    <section class="card">
        <h2>Theo danh mục</h2>
        <div
            v-for="item in summary.items"
            :key="item.categoryId"
            class="item"
        >
            <div class="grow">
                <div class="row between">
                    <span>{{ item.name }}</span>
                    <span class="amount">
                        {{ formatMoney(item.spent) }}
                        <span
                            v-if="item.limit"
                            class="muted"
                        >
                            / {{ formatMoney(item.limit) }}
                        </span>
                    </span>
                </div>
                <ProgressBar
                    v-if="item.limit"
                    :value="item.spent"
                    :max="item.limit"
                    warn
                />
            </div>
            <button
                class="btn small"
                @click="open(item.categoryId, item.name, item.limit)"
            >
                Hạn mức
            </button>
        </div>
    </section>

    <AppModal
        v-model="modal.isOpen"
        :title="`Hạn mức: ${modal.data?.name}`"
    >
        <form
            class="stack"
            @submit.prevent="save"
        >
            <label class="field">
                Số tiền (₫), để trống để bỏ hạn mức
                <MoneyInput v-model="amount" />
            </label>
            <FormFooter
                :error="error"
                :pending="isSaving"
            />
        </form>
    </AppModal>
</template>
