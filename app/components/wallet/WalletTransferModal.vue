<script setup lang="ts">
import { now } from '~/domain/date'
import { saveTransaction, type TransactionInput } from '~/domain/transactions'

export interface TransferPreset {
    walletId?: number
    toWalletId?: number
}

const props = defineProps<{ preset?: TransferPreset | null }>()
const show = defineModel<boolean>({ required: true })

const { form, errors, formError, isSaving, submit } = useFormModal<TransactionInput>({
    show,
    fields: TRANSACTION_FIELDS,
    initial: () => ({
        type: 'transfer',
        walletId: props.preset?.walletId ?? null,
        toWalletId: props.preset?.toWalletId ?? null,
        categoryId: null,
        amount: null,
        note: '',
        occurredAt: now(),
    }),
    save: saveTransaction,
    done: 'Đã chuyển tiền.',
})
</script>

<template>
    <BaseModal
        v-model="show"
        title="Chuyển tiền giữa các ví"
        submitLabel="Chuyển"
        submitIcon="transfer"
        :isSaving="isSaving"
        :error="formError"
        @submit="submit"
    >
        <div class="row g-3">
            <FormWallet
                v-model="form.walletId"
                class="col-sm-6"
                label="Từ ví"
                isRequired
                :error="errors.walletId"
            />
            <FormWallet
                v-model="form.toWalletId"
                class="col-sm-6"
                label="Đến ví"
                isRequired
                :exclude="form.walletId"
                :error="errors.toWalletId"
            />
            <FormMoney
                v-model="form.amount"
                class="col-sm-6"
                label="Số tiền"
                placeholder="VD: 500.000"
                isRequired
                :error="errors.amount"
            />
            <FormDate
                v-model="form.occurredAt"
                class="col-sm-6"
                label="Thời gian"
                datetime
                noFuture
                isRequired
                :error="errors.occurredAt"
            />
        </div>
        <FormInput
            v-model="form.note"
            label="Ghi chú"
            placeholder="VD: Rút ATM, nạp Momo"
            :maxLength="255"
        />
        <div class="form-hint">
            Chuyển tiền giữa các ví của mình không tính vào thu / chi. Phí chuyển (nếu có) ghi thành
            một khoản chi riêng.
        </div>
    </BaseModal>
</template>
