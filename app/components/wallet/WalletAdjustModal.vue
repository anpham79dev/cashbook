<script setup lang="ts">
import type { Wallet } from '#shared/types'
import { balanceOf } from '~/domain/ledger'
import { adjustBalance } from '~/domain/wallets'

const props = defineProps<{ wallet: Wallet | null }>()
const show = defineModel<boolean>({ required: true })
const { book } = useBook()

const current = computed(() => (props.wallet ? balanceOf(book.value, props.wallet) : 0))

const { form, errors, formError, isSaving, submit } = useFormModal({
    show,
    fields: ['actual'],
    initial: () => ({ actual: current.value as number | null, note: '' }),
    save: (draft, { actual, note }) => adjustBalance(draft, props.wallet!.id, actual, note),
    done: 'Đã điều chỉnh số dư.',
})

const difference = computed(() => (form.value.actual ?? current.value) - current.value)
const hint = computed(() =>
    difference.value ? `Chênh lệch ${formatMoney(difference.value, true)}` : '',
)
</script>

<template>
    <BaseModal
        v-model="show"
        title="Điều chỉnh số dư"
        :isSaving="isSaving"
        :error="formError"
        @submit="submit"
    >
        <div>
            Ví
            <b>{{ wallet?.name }}</b>
            đang ghi
            <b class="tabular-nums">{{ formatMoney(current) }}</b>
        </div>
        <FormMoney
            v-model="form.actual"
            label="Số dư thực tế"
            placeholder="VD: 1.500.000"
            isRequired
            :isSigned="wallet?.type === 'credit_card'"
            :hint="hint"
            :error="errors.actual"
        />
        <FormInput
            v-model="form.note"
            label="Lý do"
            placeholder="Không bắt buộc"
            :maxLength="255"
        />
    </BaseModal>
</template>
