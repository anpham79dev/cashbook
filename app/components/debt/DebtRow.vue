<script setup lang="ts">
import type { Debt, Transaction } from '#shared/types'
import { dayOf, formatDay, formatDayMonth, today } from '~/domain/date'
import { debtTransactions, paidAmount, remainingAmount } from '~/domain/debts'

const props = defineProps<{ debt: Debt }>()
const emit = defineEmits<{
    pay: []
    edit: []
    delete: []
    deleteTransaction: [item: Transaction]
}>()
const { book } = useBook()

const isExpanded = ref(false)
const history = computed(() => debtTransactions(book.value, props.debt.id))
const paid = computed(() => paidAmount(book.value, props.debt))
const isLend = computed(() => props.debt.direction === 'lend')
const dueText = computed(() =>
    props.debt.dueDate ? `Hạn ${formatDay(props.debt.dueDate)}` : 'Không hạn',
)

const state = computed(() => {
    if (props.debt.settledAt) return { tone: 'green', label: 'Đã tất toán' }
    if (props.debt.dueDate && props.debt.dueDate < today()) return { tone: 'red', label: 'Quá hạn' }
    return { tone: 'purple', label: '' }
})

const menu = computed(() => [
    {
        label: isExpanded.value ? 'Ẩn lịch sử' : 'Xem lịch sử',
        icon: 'history' as const,
        action: () => {
            isExpanded.value = !isExpanded.value
        },
    },
    { label: 'Sửa', icon: 'edit' as const, action: () => emit('edit') },
    { label: 'Xoá', icon: 'trash' as const, isDanger: true, action: () => emit('delete') },
])
</script>

<template>
    <div class="list-group-item">
        <div class="row align-items-center g-3">
            <div class="col-auto">
                <span
                    class="avatar"
                    :class="`bg-${state.tone}-lt`"
                >
                    {{ debt.person.charAt(0).toUpperCase() }}
                </span>
            </div>
            <div class="col text-truncate">
                <div class="d-flex align-items-center gap-2">
                    <span class="fw-medium text-truncate">{{ debt.person }}</span>
                    <span
                        v-if="state.label"
                        class="badge"
                        :class="`bg-${state.tone}-lt`"
                    >
                        {{ state.label }}
                    </span>
                </div>
                <div class="small text-secondary text-truncate">
                    {{ dueText }}
                    <template v-if="debt.note">· {{ debt.note }}</template>
                </div>
            </div>
            <!-- on phones the progress and the amount move to a second line -->
            <div class="w-100 m-0 order-1 d-md-none" />
            <div class="col col-md-4 order-2 order-md-0">
                <div class="progress progress-sm">
                    <div
                        class="progress-bar bg-green"
                        :style="{ width: `${(paid / debt.principal) * 100}%` }"
                    />
                </div>
                <div class="small text-secondary mt-1 tabular-nums">
                    Đã {{ isLend ? 'thu' : 'trả' }} {{ formatMoney(paid) }} /
                    {{ formatMoney(debt.principal) }}
                </div>
            </div>
            <div class="col-auto text-end order-2 order-md-0">
                <div class="small text-secondary">Còn lại</div>
                <div class="fw-bold tabular-nums">
                    {{ formatMoney(remainingAmount(book, debt)) }}
                </div>
            </div>
            <div class="col-auto d-flex align-items-center gap-1">
                <BaseButton
                    v-if="!debt.settledAt"
                    :title="isLend ? 'Thu nợ' : 'Trả nợ'"
                    variant="success"
                    @click="emit('pay')"
                />
                <BaseMenu :items="menu" />
            </div>
        </div>

        <div
            v-if="isExpanded"
            class="mt-3 ms-md-5"
        >
            <div
                v-if="!history.length"
                class="small text-secondary"
            >
                Chưa có giao dịch nào.
            </div>
            <div
                v-else
                class="cb-timeline"
            >
                <div
                    v-for="item in history"
                    :key="item.id"
                    class="d-flex align-items-center gap-3 small"
                >
                    <span class="text-secondary tabular-nums">
                        {{ formatDayMonth(dayOf(item.occurredAt)) }}
                    </span>
                    <span class="flex-fill text-truncate">
                        {{ walletName(book, item.walletId) }}
                        <template v-if="item.note">· {{ item.note }}</template>
                    </span>
                    <span
                        class="fw-bold tabular-nums"
                        :class="amountClass(item.amount)"
                    >
                        {{ formatMoney(item.amount, true) }}
                    </span>
                    <button
                        type="button"
                        class="btn-action text-danger"
                        aria-label="Xoá giao dịch"
                        @click="emit('deleteTransaction', item)"
                    >
                        <BaseIcon
                            name="trash"
                            :size="16"
                        />
                    </button>
                </div>
            </div>
        </div>
    </div>
</template>
