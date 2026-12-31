<script setup lang="ts">
import type { Wallet } from '#shared/types'
import { WALLET_TYPES } from '~/domain/labels'
import { saveWallet, type WalletInput } from '~/domain/wallets'

const props = defineProps<{ wallet: Wallet | null }>()
const emit = defineEmits<{ saved: [] }>()
const { error, isSaving, run } = useAction()

const form = reactive<WalletInput>(
    props.wallet
        ? { ...props.wallet }
        : { name: '', type: 'cash', openingBalance: 0, color: '#1b64be' },
)

async function save() {
    if (await run((draft) => saveWallet(draft, { ...form }))) emit('saved')
}
</script>

<template>
    <form
        class="stack"
        @submit.prevent="save"
    >
        <label class="field">
            Tên ví
            <input
                v-model="form.name"
                maxlength="100"
                required
            />
        </label>
        <label class="field">
            Loại ví
            <select v-model="form.type">
                <option
                    v-for="(label, value) in WALLET_TYPES"
                    :key="value"
                    :value="value"
                >
                    {{ label }}
                </option>
            </select>
        </label>
        <label class="field">
            Số dư đầu (₫)
            <MoneyInput
                v-model="form.openingBalance"
                :signed="form.type === 'credit_card'"
            />
        </label>
        <label class="field">
            Màu
            <input
                v-model="form.color"
                type="color"
            />
        </label>
        <FormFooter
            :error="error"
            :pending="isSaving"
        />
    </form>
</template>
