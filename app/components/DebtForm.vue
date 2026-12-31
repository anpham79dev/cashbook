<script setup lang="ts">
import type { Debt } from '#shared/types'
import { now } from '~/domain/date'
import { saveDebt, type DebtInput } from '~/domain/debts'
import { DEBT_DIRECTIONS } from '~/domain/labels'

const props = defineProps<{ debt: Debt | null }>()
const emit = defineEmits<{ saved: [] }>()
const { error, isSaving, run } = useAction()

const form = reactive<DebtInput>({
    ...(props.debt ?? {
        direction: 'lend',
        person: '',
        principal: Number.NaN,
        dueDate: null,
        note: '',
    }),
    walletId: null,
    occurredAt: now(),
})

async function save() {
    if (await run((draft) => saveDebt(draft, { ...form }))) emit('saved')
}
</script>

<template>
    <form
        class="stack"
        @submit.prevent="save"
    >
        <Segmented
            v-if="!debt"
            v-model="form.direction"
            :options="DEBT_DIRECTIONS"
        />
        <label class="field">
            {{ form.direction === 'lend' ? 'Cho ai vay' : 'Vay của ai' }}
            <input
                v-model="form.person"
                maxlength="100"
                required
            />
        </label>
        <template v-if="!debt">
            <label class="field">
                Số tiền gốc (₫)
                <MoneyInput v-model="form.principal" />
            </label>
            <label class="field">
                Ví
                <WalletSelect
                    v-model="form.walletId"
                    empty="Không trừ / cộng ví (khoản cũ)"
                />
            </label>
            <label
                v-if="form.walletId"
                class="field"
            >
                Thời gian
                <input
                    v-model="form.occurredAt"
                    type="datetime-local"
                    :max="now()"
                />
            </label>
        </template>
        <label class="field">
            Hạn trả
            <input
                v-model="form.dueDate"
                type="date"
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
