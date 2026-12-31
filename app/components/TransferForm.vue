<script setup lang="ts">
import { now } from '~/domain/date'
import { saveTransaction } from '~/domain/transactions'

const props = defineProps<{ toWalletId?: number }>()
const emit = defineEmits<{ saved: [] }>()
const { error, isSaving, run } = useAction()

const form = reactive({
    walletId: null as number | null,
    toWalletId: props.toWalletId ?? (null as number | null),
    amount: Number.NaN,
    note: '',
})

async function save() {
    const input = { ...form, type: 'transfer' as const, categoryId: null, occurredAt: now() }
    if (await run((draft) => saveTransaction(draft, input))) emit('saved')
}
</script>

<template>
    <form
        class="stack"
        @submit.prevent="save"
    >
        <label class="field">
            Từ ví
            <WalletSelect v-model="form.walletId" />
        </label>
        <label class="field">
            Đến ví
            <WalletSelect
                v-model="form.toWalletId"
                :exclude="form.walletId"
            />
        </label>
        <label class="field">
            Số tiền (₫)
            <MoneyInput v-model="form.amount" />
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
            label="Chuyển"
        />
    </form>
</template>
