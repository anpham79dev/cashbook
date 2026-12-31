<script setup lang="ts">
import type { Debt } from '#shared/types'
import { formatDay, formatMoment, today } from '~/domain/date'
import { debtTransactions, deleteDebt, remainingAmount } from '~/domain/debts'
import { DEBT_DIRECTIONS } from '~/domain/labels'

const { book } = useBook()
const { runConfirmed } = useAction()
const modal = useModal<Debt>()
const payment = useModal<Debt>()
const tab = ref<'open' | 'settled'>('open')

// open debts by nearest due date, settled ones by most recently settled
const debts = computed(() =>
    book.value.debts
        .filter((debt) => !!debt.settledAt === (tab.value === 'settled'))
        .sort((a, b) =>
            tab.value === 'settled'
                ? b.settledAt!.localeCompare(a.settledAt!)
                : (a.dueDate ?? '9').localeCompare(b.dueDate ?? '9'),
        ),
)

const openTotal = (direction: Debt['direction']) =>
    book.value.debts
        .filter((d) => d.direction === direction)
        .reduce((sum, d) => sum + remainingAmount(book.value, d), 0)

const walletName = (id: number) => book.value.wallets.find((wallet) => wallet.id === id)?.name

const remove = (debt: Debt) =>
    runConfirmed(`Xoá khoản của ${debt.person}?`, (draft) => deleteDebt(draft, debt.id))
</script>

<template>
    <div class="row between">
        <h1>Vay nợ</h1>
        <button
            class="btn primary"
            @click="modal.open()"
        >
            + Thêm khoản
        </button>
    </div>
    <div class="stats">
        <StatCard
            label="Người khác còn nợ tôi"
            :value="formatMoney(openTotal('lend'))"
            tone="income"
        />
        <StatCard
            label="Tôi còn nợ"
            :value="formatMoney(openTotal('borrow'))"
            tone="expense"
        />
    </div>
    <div class="row">
        <Segmented
            v-model="tab"
            :options="{ open: 'Đang mở', settled: 'Đã xong' }"
        />
    </div>
    <p
        v-if="!debts.length"
        class="card muted"
    >
        Không có khoản nào.
    </p>
    <div class="grid">
        <section
            v-for="debt in debts"
            :key="debt.id"
            class="card stack"
        >
            <div>
                <h2>{{ debt.person }}</h2>
                <div class="muted small-text">
                    {{ DEBT_DIRECTIONS[debt.direction] }} {{ formatMoney(debt.principal) }}
                    <template v-if="debt.dueDate">
                        ·
                        <span :class="{ error: !debt.settledAt && debt.dueDate < today() }">
                            hạn {{ formatDay(debt.dueDate) }}
                        </span>
                    </template>
                </div>
                <div
                    v-if="debt.note"
                    class="muted small-text"
                >
                    {{ debt.note }}
                </div>
            </div>
            <div class="big">
                {{ formatMoney(remainingAmount(book, debt)) }}
                <span class="muted small-text">còn lại</span>
            </div>
            <ProgressBar
                :value="debt.principal - remainingAmount(book, debt)"
                :max="debt.principal"
            />
            <div>
                <div
                    v-for="t in debtTransactions(book, debt.id)"
                    :key="t.id"
                    class="item small-text"
                >
                    <span class="grow">
                        {{ formatMoment(t.occurredAt) }} · {{ walletName(t.walletId) }}
                    </span>
                    <span class="amount">{{ formatSigned(t.amount) }}</span>
                </div>
            </div>
            <div class="row">
                <button
                    v-if="!debt.settledAt"
                    class="btn small primary"
                    @click="payment.open(debt)"
                >
                    {{ debt.direction === 'lend' ? 'Thu nợ' : 'Trả nợ' }}
                </button>
                <button
                    class="btn small"
                    @click="modal.open(debt)"
                >
                    Sửa
                </button>
                <button
                    class="btn small danger"
                    @click="remove(debt)"
                >
                    Xoá
                </button>
            </div>
        </section>
    </div>

    <AppModal
        v-model="modal.isOpen"
        :title="modal.data ? 'Sửa khoản nợ' : 'Thêm khoản vay / cho vay'"
    >
        <DebtForm
            :debt="modal.data"
            @saved="modal.isOpen = false"
        />
    </AppModal>
    <AppModal
        v-model="payment.isOpen"
        :title="payment.data?.direction === 'lend' ? 'Thu nợ' : 'Trả nợ'"
    >
        <PaymentForm
            :debt="payment.data!"
            @saved="payment.isOpen = false"
        />
    </AppModal>
</template>
