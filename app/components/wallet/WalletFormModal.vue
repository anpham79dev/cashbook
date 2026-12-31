<script setup lang="ts">
import type { Wallet, WalletType } from '#shared/types'
import { WALLET_TYPES } from '~/domain/labels'
import { saveWallet, type WalletInput } from '~/domain/wallets'

const props = defineProps<{ wallet: Wallet | null }>()
const show = defineModel<boolean>({ required: true })

const { form, errors, formError, isSaving, submit } = useFormModal<WalletInput>({
    show,
    fields: ['name', 'type', 'openingBalance'],
    initial: () =>
        props.wallet
            ? { ...props.wallet }
            : { name: '', type: 'cash', openingBalance: 0, color: WALLET_COLORS[0]!.hex },
    save: saveWallet,
    done: 'Đã lưu ví.',
})

const types = Object.entries(WALLET_TYPES).map(([value, label]) => ({
    value: value as WalletType,
    label,
}))
</script>

<template>
    <BaseModal
        v-model="show"
        :title="wallet ? 'Sửa ví' : 'Thêm ví'"
        :isSaving="isSaving"
        :error="formError"
        @submit="submit"
    >
        <FormInput
            v-model="form.name"
            label="Tên ví"
            isRequired
            placeholder="VD: Vietcombank lương"
            :maxLength="100"
            :error="errors.name"
        />
        <FormSelect
            v-model="form.type"
            label="Loại ví"
            isRequired
            :options="types"
            :error="errors.type"
        />
        <FormMoney
            v-model="form.openingBalance"
            label="Số dư đầu"
            placeholder="VD: 5.000.000"
            isRequired
            :isSigned="form.type === 'credit_card'"
            :hint="wallet ? 'Chỉ đổi được khi ví chưa có giao dịch.' : ''"
            :error="errors.openingBalance"
        />
        <fieldset>
            <legend class="form-label">Màu thẻ</legend>
            <div class="d-flex flex-wrap gap-2">
                <label
                    v-for="color in WALLET_COLORS"
                    :key="color.hex"
                    class="form-colorinput"
                    :title="color.name"
                >
                    <input
                        v-model="form.color"
                        type="radio"
                        name="wallet-color"
                        class="form-colorinput-input"
                        :value="color.hex"
                        :aria-label="color.name"
                    />
                    <span
                        class="form-colorinput-color rounded-circle"
                        :style="{ backgroundColor: color.hex }"
                    />
                </label>
            </div>
        </fieldset>
    </BaseModal>
</template>
