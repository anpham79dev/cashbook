<script setup lang="ts">
import type { Wallet } from '#shared/types'
import { balanceOf } from '~/domain/ledger'
import { adjustBalance } from '~/domain/wallets'

const props = defineProps<{ wallet: Wallet }>()
const emit = defineEmits<{ saved: [] }>()
const { book } = useBook()
const { error, isSaving, run } = useAction()

const actual = ref(balanceOf(book.value, props.wallet))
const note = ref('')

async function save() {
    if (await run((draft) => adjustBalance(draft, props.wallet.id, actual.value, note.value)))
        emit('saved')
}
</script>

<template>
    <form
        class="stack"
        @submit.prevent="save"
    >
        <p>
            Ví
            <b>{{ wallet.name }}</b>
            đang ghi {{ formatMoney(balanceOf(book, wallet)) }}.
        </p>
        <label class="field">
            Số dư thực tế (₫)
            <MoneyInput
                v-model="actual"
                :signed="wallet.type === 'credit_card'"
            />
        </label>
        <label class="field">
            Lý do
            <input
                v-model="note"
                maxlength="255"
                placeholder="Không bắt buộc"
            />
        </label>
        <FormFooter
            :error="error"
            :pending="isSaving"
        />
    </form>
</template>
