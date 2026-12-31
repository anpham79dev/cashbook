<script setup lang="ts">
import type { Debt, DebtDirection, Transaction } from '#shared/types'
import { formatDayMonth, today } from '~/domain/date'
import { deleteDebt, remainingAmount } from '~/domain/debts'
import { deleteTransaction } from '~/domain/transactions'

const STATUSES = [
    { value: 'open', label: 'Đang mở' },
    { value: 'settled', label: 'Đã tất toán' },
] as const

const { book } = useBook()
const { runConfirmed } = useAction()
const formModal = useModal<Debt | null>(null)
const paymentModal = useModal<Debt | null>(null)

const direction = ref<DebtDirection>('lend')
const status = ref<(typeof STATUSES)[number]['value']>('open')

const byDueDate = (a: Debt, b: Debt) => (a.dueDate ?? '9999').localeCompare(b.dueDate ?? '9999')
const bySettled = (a: Debt, b: Debt) => (b.settledAt ?? '').localeCompare(a.settledAt ?? '')

function sideOf(value: DebtDirection, title: string, verb: string) {
    const rows = book.value.debts
        .filter((debt) => debt.direction === value && !debt.settledAt)
        .sort(byDueDate)
    return {
        value,
        title,
        verb,
        count: rows.length,
        total: rows.reduce((sum, debt) => sum + remainingAmount(book.value, debt), 0),
        overdue: rows.filter((debt) => debt.dueDate && debt.dueDate < today()).length,
        nextDue: rows[0]?.dueDate,
    }
}

const sides = computed(() => [
    sideOf('lend', 'Người khác nợ mình', 'thu'),
    sideOf('borrow', 'Mình nợ người khác', 'trả'),
])

const visible = computed(() => {
    const isSettled = status.value === 'settled'
    return book.value.debts
        .filter((debt) => debt.direction === direction.value && !!debt.settledAt === isSettled)
        .sort(isSettled ? bySettled : byDueDate)
})

const confirmDelete = (debt: Debt) =>
    runConfirmed(
        {
            title: 'Xoá khoản nợ?',
            message: `Khoản nợ với "${debt.person}" sẽ bị xoá.`,
            confirmText: 'Xoá',
        },
        (draft) => deleteDebt(draft, debt.id),
        'Đã xoá khoản nợ.',
    )

const confirmDeleteTransaction = (item: Transaction) =>
    runConfirmed(
        {
            title: 'Xoá giao dịch?',
            message: `${formatMoney(Math.abs(item.amount))}. Số dư ví sẽ được hoàn lại.`,
            confirmText: 'Xoá',
        },
        (draft) => deleteTransaction(draft, item.id),
        'Đã xoá giao dịch.',
    )
</script>

<template>
    <LayoutPage
        title="Khoản nợ"
        icon="debt"
        description="Ai đang nợ mình, mình đang nợ ai. Không tính vào thu / chi."
    >
        <template #actions>
            <BaseButton
                title="Thêm khoản nợ"
                icon="plus"
                @click="formModal.open()"
            />
        </template>

        <div class="row g-3">
            <div
                v-for="side in sides"
                :key="side.value"
                class="col-md-6"
            >
                <button
                    type="button"
                    class="card w-100 text-start"
                    :class="{ 'border-primary border-2': direction === side.value }"
                    :aria-pressed="direction === side.value"
                    @click="direction = side.value"
                >
                    <span class="card-body d-block w-100">
                        <span class="d-flex justify-content-between gap-2">
                            <span class="text-secondary">{{ side.title }}</span>
                            <span
                                v-if="side.overdue"
                                class="badge bg-red-lt"
                            >
                                {{ side.overdue }} quá hạn
                            </span>
                            <span
                                v-else-if="side.nextDue"
                                class="badge bg-secondary-lt"
                            >
                                Hạn gần nhất {{ formatDayMonth(side.nextDue) }}
                            </span>
                        </span>
                        <span class="d-block h1 m-0 tabular-nums">
                            {{ formatMoney(side.total) }}
                        </span>
                        <span class="small text-secondary">
                            {{ side.count }} khoản đang mở · cần {{ side.verb }}
                        </span>
                    </span>
                </button>
            </div>
        </div>

        <BaseCard
            :title="direction === 'lend' ? 'Mình cho vay' : 'Mình đi vay'"
            icon="debt"
            bodyClass="p-0"
        >
            <template #options>
                <BaseSegmented
                    v-model="status"
                    :options="STATUSES"
                    label="Lọc trạng thái"
                />
            </template>
            <BaseEmpty
                v-if="!visible.length"
                :description="
                    status === 'settled'
                        ? 'Chưa có khoản nào tất toán.'
                        : 'Không có khoản nào đang mở.'
                "
            />
            <div class="list-group list-group-flush">
                <DebtRow
                    v-for="debt in visible"
                    :key="debt.id"
                    :debt="debt"
                    @pay="paymentModal.open(debt)"
                    @edit="formModal.open(debt)"
                    @delete="confirmDelete(debt)"
                    @deleteTransaction="confirmDeleteTransaction"
                />
            </div>
        </BaseCard>

        <DebtFormModal
            v-model="formModal.isOpen"
            :debt="formModal.data"
            :direction="direction"
        />
        <DebtPaymentModal
            v-model="paymentModal.isOpen"
            :debt="paymentModal.data"
        />
    </LayoutPage>
</template>
