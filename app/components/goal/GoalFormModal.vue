<script setup lang="ts">
import type { Goal } from '#shared/types'
import { saveGoal, type GoalInput } from '~/domain/goals'

const props = defineProps<{ goal: Goal | null }>()
const show = defineModel<boolean>({ required: true })

const { form, errors, formError, isSaving, submit } = useFormModal<GoalInput>({
    show,
    fields: ['name', 'walletId', 'targetAmount'],
    initial: () =>
        props.goal
            ? { ...props.goal, achieved: !!props.goal.achievedAt }
            : { name: '', walletId: null, targetAmount: null, targetDate: null, achieved: false },
    save: saveGoal,
    done: 'Đã lưu mục tiêu.',
})
</script>

<template>
    <BaseModal
        v-model="show"
        :title="goal ? 'Sửa mục tiêu' : 'Mục tiêu mới'"
        :isSaving="isSaving"
        :error="formError"
        @submit="submit"
    >
        <FormInput
            v-model="form.name"
            label="Tên mục tiêu"
            isRequired
            placeholder="VD: Mua xe"
            :maxLength="100"
            :error="errors.name"
        />
        <FormMoney
            v-model="form.targetAmount"
            label="Số tiền mục tiêu"
            placeholder="VD: 30.000.000"
            isRequired
            :error="errors.targetAmount"
        />
        <FormWallet
            v-model="form.walletId"
            label="Ví tiết kiệm"
            type="savings"
            :placeholder="goal ? 'Chọn ví' : 'Tạo ví mới theo tên mục tiêu'"
            :error="errors.walletId"
        />
        <FormDate
            v-model="form.targetDate"
            label="Hạn"
            placeholder="Không bắt buộc"
        />
    </BaseModal>
</template>
