<script setup lang="ts">
import { setCycleDay } from '~/domain/budgets'

const show = defineModel<boolean>({ required: true })
const { book } = useBook()

const { form, formError, isSaving, submit } = useFormModal({
    show,
    fields: [],
    initial: () => ({ day: book.value.cycleDay }),
    save: (draft, { day }) => setCycleDay(draft, day),
    done: 'Đã đổi ngày bắt đầu chu kỳ.',
})

const days = Array.from({ length: 31 }, (_, i) => ({ value: i + 1, label: `Ngày ${i + 1}` }))
</script>

<template>
    <BaseModal
        v-model="show"
        title="Ngày bắt đầu chu kỳ"
        :isSaving="isSaving"
        :error="formError"
        @submit="submit"
    >
        <FormSelect
            v-model="form.day"
            label="Bắt đầu hằng tháng vào"
            :options="days"
        />
        <div class="form-hint">
            Thường là ngày nhận lương. Tháng nào không có ngày này thì tính từ ngày cuối tháng.
        </div>
    </BaseModal>
</template>
