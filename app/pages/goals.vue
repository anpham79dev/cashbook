<script setup lang="ts">
import type { Goal } from '#shared/types'
import type { TransferPreset } from '~/components/wallet/WalletTransferModal.vue'
import { dayOf, formatDay } from '~/domain/date'
import { deleteGoal, goalProgress, setAchieved } from '~/domain/goals'

const { book } = useBook()
const { runOrAlert, runConfirmed } = useAction()
const formModal = useModal<Goal | null>(null)
const transferModal = useModal<TransferPreset | null>(null)

// nearest target date first, goals without a date last
const byTargetDate = (a: Goal, b: Goal) =>
    (a.targetDate ?? '9999').localeCompare(b.targetDate ?? '9999')

const openGoals = computed(() =>
    book.value.goals.filter((goal) => !goal.achievedAt).sort(byTargetDate),
)
const achieved = computed(() => book.value.goals.filter((goal) => goal.achievedAt))

const stats = computed(() => {
    const rows = openGoals.value.map((goal) => goalProgress(book.value, goal))
    const sum = (key: 'saved' | 'missing' | 'monthly') =>
        rows.reduce((total, row) => total + (row[key] ?? 0), 0)
    return [
        {
            label: 'Đã để dành',
            value: formatMoney(sum('saved')),
            valueClass: 'text-green',
            hint: `${rows.length} mục tiêu đang theo đuổi`,
        },
        { label: 'Còn thiếu', value: formatMoney(sum('missing')) },
        {
            label: 'Cần để dành mỗi tháng',
            value: formatMoney(sum('monthly')),
            hint: 'Tính cho các mục tiêu có hạn',
        },
    ]
})

const mark = (goal: Goal, isAchieved: boolean) =>
    runOrAlert((draft) => setAchieved(draft, goal.id, isAchieved), 'Đã cập nhật mục tiêu.')

const confirmDelete = (goal: Goal) =>
    runConfirmed(
        {
            title: 'Xoá mục tiêu?',
            message: `"${goal.name}" sẽ bị xoá. Ví tiết kiệm và tiền trong đó vẫn giữ nguyên.`,
            confirmText: 'Xoá',
        },
        (draft) => deleteGoal(draft, goal.id),
        'Đã xoá mục tiêu.',
    )
</script>

<template>
    <LayoutPage
        title="Tiết kiệm"
        icon="goal"
        description="Mỗi mục tiêu là một ví tiết kiệm, nạp tiền bằng cách chuyển ví."
    >
        <template #actions>
            <BaseButton
                title="Mục tiêu mới"
                icon="plus"
                @click="formModal.open()"
            />
        </template>

        <div
            v-if="!book.goals.length"
            class="card"
        >
            <BaseEmpty
                icon="goal"
                title="Chưa có mục tiêu nào"
                description="Mỗi mục tiêu gắn với một ví tiết kiệm. Chuyển tiền vào ví đó để tích luỹ."
            >
                <BaseButton
                    title="Mục tiêu mới"
                    icon="plus"
                    @click="formModal.open()"
                />
            </BaseEmpty>
        </div>

        <template v-if="openGoals.length">
            <div class="row g-3">
                <div
                    v-for="stat in stats"
                    :key="stat.label"
                    class="col-md-4"
                >
                    <BaseStat v-bind="stat" />
                </div>
            </div>
            <div class="row g-3">
                <div
                    v-for="goal in openGoals"
                    :key="goal.id"
                    class="col-md-6 col-lg-4"
                >
                    <GoalCard
                        :goal="goal"
                        @deposit="transferModal.open({ toWalletId: goal.walletId })"
                        @withdraw="transferModal.open({ walletId: goal.walletId })"
                        @edit="formModal.open(goal)"
                        @achieve="mark(goal, true)"
                        @delete="confirmDelete(goal)"
                    />
                </div>
            </div>
        </template>

        <BaseCard
            v-if="achieved.length"
            title="Đã hoàn thành"
            icon="trophy"
            bodyClass="p-0"
        >
            <div class="list-group list-group-flush">
                <div
                    v-for="goal in achieved"
                    :key="goal.id"
                    class="list-group-item d-flex align-items-center gap-3"
                >
                    <span class="avatar bg-green-lt">
                        <BaseIcon name="check" />
                    </span>
                    <div class="flex-fill text-truncate">
                        <div class="fw-semibold">{{ goal.name }}</div>
                        <div class="small text-secondary">
                            Đạt {{ formatMoney(goal.targetAmount) }} ngày
                            {{ formatDay(dayOf(goal.achievedAt!)) }}
                        </div>
                    </div>
                    <BaseButton
                        title="Bỏ đánh dấu"
                        variant="ghost-secondary"
                        @click="mark(goal, false)"
                    />
                </div>
            </div>
        </BaseCard>

        <GoalFormModal
            v-model="formModal.isOpen"
            :goal="formModal.data"
        />
        <WalletTransferModal
            v-model="transferModal.isOpen"
            :preset="transferModal.data"
        />
    </LayoutPage>
</template>
