<script setup lang="ts">
import { setBudget } from '~/domain/budgets'

export interface LimitTarget {
    // null = the whole cycle
    categoryId: number | null
    name: string
    amount: number | null
}

const props = defineProps<{ target: LimitTarget | null; day: string }>()
const show = defineModel<boolean>({ required: true })

const { form, errors, formError, isSaving, submit } = useFormModal({
    show,
    fields: ['amount'],
    initial: () => ({ amount: props.target?.amount ?? null }),
    save: (draft, { amount }) => setBudget(draft, props.day, props.target!.categoryId, amount),
    done: 'Đã lưu hạn mức.',
})
</script>

<template>
    <BaseModal
        v-model="show"
        :title="`Hạn mức · ${target?.name}`"
        :isSaving="isSaving"
        :error="formError"
        @submit="submit"
    >
        <FormMoney
            v-model="form.amount"
            label="Số tiền"
            placeholder="VD: 4.000.000"
            hint="Để trống để bỏ hạn mức."
            :error="errors.amount"
        />
    </BaseModal>
</template>
