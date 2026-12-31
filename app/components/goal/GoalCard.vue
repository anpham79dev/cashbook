<script setup lang="ts">
import type { Goal } from '#shared/types'
import { formatDay } from '~/domain/date'
import { goalProgress } from '~/domain/goals'

const props = defineProps<{ goal: Goal }>()
const emit = defineEmits<{
    deposit: []
    withdraw: []
    edit: []
    achieve: []
    delete: []
}>()
const { book } = useBook()

const progress = computed(() => goalProgress(book.value, props.goal))
const ring = computed(
    () =>
        `conic-gradient(var(--tblr-green) ${Math.min(100, progress.value.percent)}%, var(--tblr-border-color) 0)`,
)

const pace = computed(() => {
    const { missing, monthly, isOverdue } = progress.value
    if (!missing) return { text: 'Đã đủ tiền', tone: 'text-green' }
    if (isOverdue) return { text: `Quá hạn, thiếu ${formatMoney(missing)}`, tone: 'text-red' }
    if (!monthly) return { text: `Còn thiếu ${formatMoney(missing)}`, tone: '' }
    return { text: `Cần ${formatMoney(monthly)}/tháng`, tone: 'text-orange' }
})

const menu = computed(() => [
    {
        label: 'Lịch sử nạp / rút',
        icon: 'statement' as const,
        to: `/wallets/${props.goal.walletId}`,
    },
    { label: 'Sửa', icon: 'edit' as const, action: () => emit('edit') },
    { label: 'Đánh dấu đã đạt', icon: 'trophy' as const, action: () => emit('achieve') },
    { label: 'Xoá', icon: 'trash' as const, isDanger: true, action: () => emit('delete') },
])
</script>

<template>
    <article class="card h-100">
        <div class="card-body d-flex flex-column gap-3">
            <div class="d-flex align-items-start gap-3">
                <div
                    class="cb-ring"
                    :style="{ background: ring }"
                    role="img"
                    :aria-label="`Đạt ${progress.percent}%`"
                >
                    <b class="fs-3 tabular-nums">{{ progress.percent }}%</b>
                </div>
                <div class="text-truncate">
                    <h3 class="m-0 text-truncate">{{ goal.name }}</h3>
                    <div class="small text-secondary text-truncate">
                        Ví {{ walletName(book, goal.walletId) }}
                    </div>
                    <div class="fs-2 fw-bold tabular-nums mt-2">
                        {{ formatMoney(progress.saved) }}
                    </div>
                    <div class="small text-secondary">
                        trên {{ formatMoney(goal.targetAmount) }}
                    </div>
                </div>
            </div>
            <div class="d-flex justify-content-between gap-2 small border-top pt-3">
                <span class="text-secondary">
                    {{ goal.targetDate ? `Hạn ${formatDay(goal.targetDate)}` : 'Không hạn' }}
                </span>
                <span
                    class="fw-semibold text-end"
                    :class="pace.tone"
                >
                    {{ pace.text }}
                </span>
            </div>
            <div class="d-flex align-items-center gap-2 mt-auto">
                <BaseButton
                    class="flex-fill"
                    title="Nạp tiền"
                    @click="emit('deposit')"
                />
                <BaseButton
                    class="flex-fill"
                    title="Rút"
                    variant="outline-secondary"
                    :disabled="!progress.saved"
                    @click="emit('withdraw')"
                />
                <BaseMenu :items="menu" />
            </div>
        </div>
    </article>
</template>
