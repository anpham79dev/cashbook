<script setup lang="ts">
import type { Transaction } from '#shared/types'
import { dayOf, formatWeekday } from '~/domain/date'
import { totalChange } from '~/domain/ledger'
import { isLocked } from '~/domain/periods'
import { summarize } from '~/domain/reports'
import { isEditable } from '~/domain/transactions'
import type { MenuItem } from '../base/BaseMenu.vue'

const props = defineProps<{ items: Transaction[]; expandAll: boolean }>()
const emit = defineEmits<{
    edit: [item: Transaction]
    delete: [item: Transaction]
    close: [day: string]
}>()

const DAY_STEP = 7
const { book } = useBook()

const days = computed(() =>
    [...Map.groupBy(props.items, (item) => dayOf(item.occurredAt))].map(([day, items]) => {
        const { income, expense } = summarize(book.value, items)
        return { day, items, income, expense, isClosed: isLocked(book.value, day) }
    }),
)

const dayLimit = ref(DAY_STEP)
const shownDays = computed(() => days.value.slice(0, dayLimit.value))
const hiddenDays = computed(() => days.value.length - shownDays.value.length)

// closed days are read only, so they start folded; a click flips the default
const toggled = ref(new Set<string>())
const isExpanded = (group: { day: string; isClosed: boolean }) =>
    props.expandAll || group.isClosed === toggled.value.has(group.day)

function toggle(day: string) {
    if (!toggled.value.delete(day)) toggled.value.add(day)
}

function menuOf(item: Transaction): MenuItem[] {
    const remove: MenuItem = {
        label: 'Xoá',
        icon: 'trash',
        isDanger: true,
        action: () => emit('delete', item),
    }
    if (!isEditable(item)) return [remove]
    return [{ label: 'Sửa', icon: 'edit', action: () => emit('edit', item) }, remove]
}

const amountOf = (item: Transaction) =>
    item.type === 'transfer' ? formatMoney(item.amount) : formatMoney(totalChange(item), true)
</script>

<template>
    <div class="list-group list-group-flush">
        <template
            v-for="group in shownDays"
            :key="group.day"
        >
            <div
                class="list-group-item tx-day d-flex align-items-center gap-2"
                :class="{ 'is-open': isExpanded(group) }"
            >
                <button
                    type="button"
                    class="tx-toggle"
                    :aria-expanded="isExpanded(group)"
                    @click="toggle(group.day)"
                >
                    <span class="tx-date">
                        <span class="tx-date__day">{{ group.day.slice(8) }}</span>
                        <span class="tx-date__month">Th{{ Number(group.day.slice(5, 7)) }}</span>
                    </span>
                    <span class="tx-body flex-fill">
                        <span class="d-block fw-semibold text-capitalize">
                            {{ formatWeekday(group.day) }}
                        </span>
                        <span class="d-block small text-secondary">
                            {{ group.items.length }} giao dịch ·
                            <span :class="group.isClosed ? 'text-green' : 'text-orange'">
                                {{ group.isClosed ? 'Đã chốt' : 'Chưa chốt' }}
                            </span>
                        </span>
                    </span>
                    <span class="text-end fw-semibold tabular-nums lh-sm">
                        <span
                            v-if="group.income"
                            class="d-block text-green"
                        >
                            {{ formatMoney(group.income, true) }}
                        </span>
                        <span
                            v-if="group.expense"
                            class="d-block text-red"
                        >
                            {{ formatMoney(-group.expense) }}
                        </span>
                    </span>
                    <BaseIcon
                        name="down"
                        class="tx-chevron text-secondary"
                    />
                </button>
                <button
                    v-if="!group.isClosed"
                    type="button"
                    class="btn btn-sm btn-icon btn-soft-success"
                    :aria-label="`Chốt sổ ngày ${group.day.slice(8)}`"
                    title="Chốt sổ"
                    @click="emit('close', group.day)"
                >
                    <BaseIcon
                        name="lock"
                        :size="16"
                    />
                </button>
            </div>
            <div
                v-for="item in isExpanded(group) ? group.items : []"
                :key="item.id"
                class="list-group-item py-2 d-flex align-items-center gap-3"
            >
                <span
                    class="avatar avatar-sm rounded-circle tx-avatar"
                    :class="`bg-${transactionAvatar(item).tone}-lt`"
                >
                    <BaseIcon
                        :name="transactionAvatar(item).icon"
                        :size="16"
                    />
                </span>
                <div class="tx-body flex-fill">
                    <div class="tx-title">
                        <span class="fw-medium">{{ transactionTitle(book, item) }}</span>
                        <span
                            v-if="item.note"
                            class="text-secondary"
                        >
                            · {{ item.note }}
                        </span>
                    </div>
                    <div class="small text-secondary text-truncate">
                        {{ item.occurredAt.slice(11) }} · {{ transactionWallets(book, item) }}
                    </div>
                </div>
                <div
                    class="fw-semibold tabular-nums"
                    :class="{ 'text-green': totalChange(item) > 0 }"
                >
                    {{ amountOf(item) }}
                </div>
                <BaseMenu
                    v-if="!group.isClosed"
                    :items="menuOf(item)"
                />
            </div>
        </template>
        <button
            v-if="hiddenDays"
            type="button"
            class="list-group-item list-group-item-action text-center text-primary py-2"
            @click="dayLimit += DAY_STEP"
        >
            Xem thêm {{ Math.min(hiddenDays, DAY_STEP) }} ngày
            <span class="text-secondary">(còn {{ hiddenDays }} ngày)</span>
        </button>
    </div>
</template>

<style scoped>
.tx-toggle {
    display: flex;
    flex: 1;
    align-items: center;
    gap: 0.75rem;
    min-width: 0;
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    text-align: left;
}

.tx-day.is-open {
    background-color: var(--tblr-bg-surface-secondary);
}

.tx-date {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 2.75rem;
    height: 2.75rem;
    border-radius: var(--tblr-border-radius-lg);
    background-color: var(--tblr-bg-surface-tertiary);
    line-height: 1;
}

.tx-date__day {
    font-size: 1.0625rem;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
}

.tx-date__month {
    margin-top: 0.125rem;
    font-size: 0.6875rem;
    color: var(--tblr-secondary);
}

.tx-chevron {
    transform: rotate(-90deg);
    transition: transform 0.15s ease;
}

.tx-day.is-open .tx-chevron {
    transform: none;
}

@media (prefers-reduced-motion: reduce) {
    .tx-chevron {
        transition: none;
    }
}

/* the last row must follow the card's rounded bottom instead of covering it */
.list-group > :last-child {
    border-bottom: 0;
    border-bottom-left-radius: var(--tblr-card-inner-border-radius, var(--tblr-border-radius));
    border-bottom-right-radius: var(--tblr-card-inner-border-radius, var(--tblr-border-radius));
}

.tx-body {
    min-width: 0;
}

.tx-title {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

/* phones cannot hover to read a cut note, so let it wrap */
@media (max-width: 575.98px) {
    .tx-title {
        white-space: normal;
        overflow-wrap: anywhere;
    }
}

.tx-avatar {
    --tblr-avatar-box-shadow: none;
}

.tx-day:hover {
    background-color: var(--tblr-bg-surface-secondary);
}

.tx-toggle:focus-visible {
    outline: 2px solid var(--tblr-primary);
    outline-offset: 2px;
}
</style>
