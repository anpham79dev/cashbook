<script setup lang="ts">
import type { Debt } from '#shared/types'
import { alive } from '~/domain/base'
import { now } from '~/domain/date'
import { addPayment, remainingAmount, type PaymentInput } from '~/domain/debts'

const props = defineProps<{ debt: Debt | null }>()
const show = defineModel<boolean>({ required: true })
const { book } = useBook()

const isLend = computed(() => props.debt?.direction === 'lend')
const remaining = computed(() => (props.debt ? remainingAmount(book.value, props.debt) : 0))

const { form, errors, formError, isSaving, submit } = useFormModal<PaymentInput>({
    show,
    fields: ['amount', 'walletId', 'occurredAt'],
    initial: () => ({
        walletId: alive(book.value.wallets)[0]?.id ?? null,
        amount: remaining.value,
        note: '',
        occurredAt: now(),
    }),
    save: (draft, input) => addPayment(draft, props.debt!.id, input),
    done: 'Đã ghi khoản trả.',
})
</script>

<template>
    <BaseModal
        v-model="show"
        :title="`${isLend ? 'Thu nợ' : 'Trả nợ'} · ${debt?.person}`"
        :isSaving="isSaving"
        :error="formError"
        @submit="submit"
    >
        <FormMoney
            v-model="form.amount"
            label="Số tiền"
            placeholder="VD: 500.000"
            isRequired
            :hint="`Còn lại ${formatMoney(remaining)}`"
            :error="errors.amount"
        />
        <FormWallet
            v-model="form.walletId"
            :label="isLend ? 'Tiền vào ví' : 'Lấy tiền từ ví'"
            isRequired
            :error="errors.walletId"
        />
        <FormDate
            v-model="form.occurredAt"
            label="Thời gian"
            datetime
            noFuture
            isRequired
            :error="errors.occurredAt"
        />
        <FormInput
            v-model="form.note"
            label="Ghi chú"
            placeholder="Không bắt buộc"
            :maxLength="255"
        />
    </BaseModal>
</template>
