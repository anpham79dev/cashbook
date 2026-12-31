<script setup lang="ts">
import type { Debt } from '#shared/types'
import { now } from '~/domain/date'
import { addPayment, remainingAmount, type PaymentInput } from '~/domain/debts'

const props = defineProps<{ debt: Debt }>()
const emit = defineEmits<{ saved: [] }>()
const { book } = useBook()
const { error, isSaving, run } = useAction()

const form = reactive<PaymentInput>({
    walletId: null,
    amount: remainingAmount(book.value, props.debt),
    note: '',
    occurredAt: now(),
})

async function save() {
    if (await run((draft) => addPayment(draft, props.debt.id, { ...form }))) emit('saved')
}
</script>

<template>
    <form
        class="stack"
        @submit.prevent="save"
    >
        <label class="field">
            Số tiền (₫)
            <MoneyInput v-model="form.amount" />
        </label>
        <label class="field">
            Ví
            <WalletSelect v-model="form.walletId" />
        </label>
        <label class="field">
            Thời gian
            <input
                v-model="form.occurredAt"
                type="datetime-local"
                :max="now()"
                required
            />
        </label>
        <label class="field">
            Ghi chú
            <input
                v-model="form.note"
                maxlength="255"
            />
        </label>
        <FormFooter
            :error="error"
            :pending="isSaving"
        />
    </form>
</template>
