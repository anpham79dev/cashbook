<script setup lang="ts">
import { formatDay } from '~/domain/date'
import { reopenPeriod } from '~/domain/periods'

const props = defineProps<{ day: string }>()
const show = defineModel<boolean>({ required: true })

const { form, errors, formError, isSaving, submit } = useFormModal({
    show,
    fields: ['reason'],
    initial: () => ({ reason: '' }),
    save: (draft, { reason }) => reopenPeriod(draft, props.day, reason),
    done: 'Đã mở lại sổ.',
})
</script>

<template>
    <BaseModal
        v-model="show"
        :title="`Mở lại sổ ngày ${formatDay(day)}`"
        submitLabel="Mở lại"
        submitIcon="unlock"
        :isSaving="isSaving"
        :error="formError"
        @submit="submit"
    >
        <FormInput
            v-model="form.reason"
            label="Lý do mở lại"
            placeholder="VD: Quên ghi một khoản chi"
            isRequired
            hint="Ít nhất 10 ký tự."
            :maxLength="255"
            :error="errors.reason"
        />
    </BaseModal>
</template>
