<script setup lang="ts">
import type { Goal } from '#shared/types'
import { saveGoal, type GoalInput } from '~/domain/goals'

const props = defineProps<{ goal: Goal | null }>()
const emit = defineEmits<{ saved: [] }>()
const { error, isSaving, run } = useAction()

const form = reactive<GoalInput>(
    props.goal
        ? { ...props.goal, achieved: !!props.goal.achievedAt }
        : { name: '', walletId: null, targetAmount: Number.NaN, targetDate: null, achieved: false },
)

async function save() {
    if (await run((draft) => saveGoal(draft, { ...form }))) emit('saved')
}
</script>

<template>
    <form
        class="stack"
        @submit.prevent="save"
    >
        <label class="field">
            Tên mục tiêu
            <input
                v-model="form.name"
                maxlength="100"
                required
            />
        </label>
        <label class="field">
            Số tiền mục tiêu (₫)
            <MoneyInput v-model="form.targetAmount" />
        </label>
        <label class="field">
            Ví tiết kiệm
            <WalletSelect
                v-model="form.walletId"
                type="savings"
                :empty="goal ? 'Chọn ví' : 'Tạo ví mới theo tên mục tiêu'"
            />
        </label>
        <label class="field">
            Hạn
            <input
                v-model="form.targetDate"
                type="date"
            />
        </label>
        <label
            v-if="goal"
            class="row"
        >
            <input
                v-model="form.achieved"
                type="checkbox"
            />
            Đã đạt
        </label>
        <FormFooter
            :error="error"
            :pending="isSaving"
        />
    </form>
</template>
