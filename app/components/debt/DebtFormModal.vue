<script setup lang="ts">
import type { Debt, DebtDirection } from '#shared/types'
import { now } from '~/domain/date'
import { saveDebt, type DebtInput } from '~/domain/debts'

const props = defineProps<{ debt: Debt | null; direction: DebtDirection }>()
const show = defineModel<boolean>({ required: true })

const { form, errors, formError, isSaving, submit } = useFormModal<DebtInput>({
    show,
    fields: ['person', 'principal', 'walletId', 'occurredAt'],
    initial: () => ({
        ...(props.debt ?? {
            direction: props.direction,
            person: '',
            principal: null,
            dueDate: null,
            note: '',
        }),
        walletId: null,
        occurredAt: now(),
    }),
    save: saveDebt,
    done: 'Đã lưu khoản nợ.',
})

const DIRECTIONS: { value: DebtDirection; label: string; icon: IconName }[] = [
    { value: 'lend', label: 'Mình cho vay', icon: 'expense' },
    { value: 'borrow', label: 'Mình đi vay', icon: 'income' },
]
</script>

<template>
    <BaseModal
        v-model="show"
        :title="debt ? 'Sửa khoản nợ' : 'Thêm khoản nợ'"
        :isSaving="isSaving"
        :error="formError"
        @submit="submit"
    >
        <FormSegmented
            v-if="!debt"
            v-model="form.direction"
            label="Loại"
            :options="DIRECTIONS"
        />
        <FormInput
            v-model="form.person"
            :label="form.direction === 'lend' ? 'Cho ai vay' : 'Vay của ai'"
            placeholder="VD: Anh Nam"
            isRequired
            :maxLength="100"
            :error="errors.person"
        />
        <template v-if="!debt">
            <FormMoney
                v-model="form.principal"
                label="Số tiền gốc"
                placeholder="VD: 2.000.000"
                isRequired
                :error="errors.principal"
            />
            <FormWallet
                v-model="form.walletId"
                :label="form.direction === 'lend' ? 'Lấy tiền từ ví' : 'Tiền vào ví'"
                placeholder="Khoản cũ, không đổi số dư ví"
                :error="errors.walletId"
            />
            <FormDate
                v-if="form.walletId"
                v-model="form.occurredAt"
                label="Thời gian"
                datetime
                noFuture
                isRequired
                :error="errors.occurredAt"
            />
        </template>
        <FormDate
            v-model="form.dueDate"
            label="Hạn trả"
            placeholder="Không bắt buộc"
        />
        <FormInput
            v-model="form.note"
            label="Ghi chú"
            placeholder="Không bắt buộc"
            :maxLength="255"
        />
    </BaseModal>
</template>
