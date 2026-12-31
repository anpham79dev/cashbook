<script setup lang="ts">
import type { Transaction } from '#shared/types'
import { now, today } from '~/domain/date'
import { saveTransaction, type TransactionInput } from '~/domain/transactions'

const props = defineProps<{ transaction: Transaction | null; day: string }>()
const show = defineModel<boolean>({ required: true })

const newTransaction = useNewTransaction()

const { form, errors, formError, isSaving, submit } = useFormModal<TransactionInput>({
    show,
    fields: TRANSACTION_FIELDS,
    initial: () =>
        props.transaction
            ? { ...props.transaction }
            : newTransaction(props.day < today() ? `${props.day}T12:00` : now()),
    save: saveTransaction,
    done: 'Đã lưu giao dịch.',
})
</script>

<template>
    <BaseModal
        v-model="show"
        :title="transaction ? 'Sửa giao dịch' : 'Thêm giao dịch'"
        :isSaving="isSaving"
        :error="formError"
        @submit="submit"
    >
        <TransactionFields
            v-model="form"
            :errors="errors"
        />
        <FormDate
            v-model="form.occurredAt"
            label="Thời gian"
            datetime
            noFuture
            isRequired
            :error="errors.occurredAt"
        />
    </BaseModal>
</template>
