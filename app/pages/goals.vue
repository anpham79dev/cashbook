<script setup lang="ts">
import type { Goal } from '#shared/types'
import { daysBetween, formatDay, today } from '~/domain/date'
import { deleteGoal } from '~/domain/goals'
import { balanceOf } from '~/domain/ledger'

const { book } = useBook()
const { runConfirmed } = useAction()
const modal = useModal<Goal>()
const transfer = useModal<Goal>()

// open goals first, nearest target date first
const rows = computed(() =>
    [...book.value.goals]
        .sort(
            (a, b) =>
                Number(!!a.achievedAt) - Number(!!b.achievedAt) ||
                (a.targetDate ?? '9').localeCompare(b.targetDate ?? '9'),
        )
        .map((goal) => {
            const wallet = book.value.wallets.find((item) => item.id === goal.walletId)!
            return { goal, wallet, saved: balanceOf(book.value, wallet) }
        }),
)

function hint(goal: Goal, saved: number) {
    if (goal.achievedAt) return 'Đã đạt 🎉'
    const missing = goal.targetAmount - saved
    if (missing <= 0) return 'Đã đủ tiền'
    if (!goal.targetDate) return `Còn thiếu ${formatMoney(missing)}`
    const days = daysBetween(today(), goal.targetDate)
    if (days <= 0) return `Quá hạn, còn thiếu ${formatMoney(missing)}`
    return `Cần để ${formatMoney(Math.ceil(missing / Math.max(1, days / 30)))}/tháng`
}

const remove = (goal: Goal) =>
    runConfirmed(`Xoá mục tiêu ${goal.name}? Ví vẫn giữ lại.`, (draft) =>
        deleteGoal(draft, goal.id),
    )
</script>

<template>
    <div class="row between">
        <h1>Mục tiêu tiết kiệm</h1>
        <button
            class="btn primary"
            @click="modal.open()"
        >
            + Thêm mục tiêu
        </button>
    </div>
    <p
        v-if="!rows.length"
        class="card muted"
    >
        Chưa có mục tiêu nào.
    </p>
    <div class="grid">
        <section
            v-for="{ goal, wallet, saved } in rows"
            :key="goal.id"
            class="card stack"
        >
            <div>
                <h2>{{ goal.name }}</h2>
                <div class="muted small-text">
                    Ví {{ wallet.name }}
                    <template v-if="goal.targetDate">
                        · hạn {{ formatDay(goal.targetDate) }}
                    </template>
                </div>
            </div>
            <div>
                <span class="big">{{ formatMoney(saved) }}</span>
                <span class="muted">/ {{ formatMoney(goal.targetAmount) }}</span>
            </div>
            <ProgressBar
                :value="saved"
                :max="goal.targetAmount"
            />
            <p class="muted">{{ hint(goal, saved) }}</p>
            <div class="row">
                <button
                    class="btn small primary"
                    @click="transfer.open(goal)"
                >
                    Chuyển tiền vào
                </button>
                <button
                    class="btn small"
                    @click="modal.open(goal)"
                >
                    Sửa
                </button>
                <button
                    class="btn small danger"
                    @click="remove(goal)"
                >
                    Xoá
                </button>
            </div>
        </section>
    </div>

    <AppModal
        v-model="modal.isOpen"
        :title="modal.data ? 'Sửa mục tiêu' : 'Thêm mục tiêu'"
    >
        <GoalForm
            :goal="modal.data"
            @saved="modal.isOpen = false"
        />
    </AppModal>
    <AppModal
        v-model="transfer.isOpen"
        title="Chuyển tiền vào mục tiêu"
    >
        <TransferForm
            :to-wallet-id="transfer.data?.walletId"
            @saved="transfer.isOpen = false"
        />
    </AppModal>
</template>
