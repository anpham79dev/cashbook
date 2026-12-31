<script setup lang="ts">
import type { Transaction } from '#shared/types'
import { alive } from '~/domain/base'
import { dayOf, now, today } from '~/domain/date'
import { TRANSACTION_TYPES } from '~/domain/labels'
import { saveTransaction, type TransactionInput } from '~/domain/transactions'

const props = defineProps<{ transaction?: Transaction | null; day?: string }>()
const emit = defineEmits<{ saved: [] }>()

const { book } = useBook()
const { error, isSaving, run } = useAction()
const types = {
    expense: TRANSACTION_TYPES.expense,
    income: TRANSACTION_TYPES.income,
    transfer: TRANSACTION_TYPES.transfer,
}

const defaultMoment = () => (props.day && props.day < today() ? `${props.day}T12:00` : now())

function initialForm(): TransactionInput {
    if (props.transaction) return { ...props.transaction }
    const wallet = alive(book.value.wallets)[0]?.id ?? null
    return {
        type: 'expense',
        walletId: wallet,
        toWalletId: null,
        categoryId: null,
        amount: Number.NaN,
        note: '',
        occurredAt: defaultMoment(),
    }
}

const form = reactive(initialForm())
// a new row without a picked time gets the moment it is saved
const pickTime = ref(!!props.transaction || (!!props.day && dayOf(defaultMoment()) !== today()))
const categories = computed(() =>
    alive(book.value.categories).filter((item) => item.type === form.type),
)

async function save() {
    if (!pickTime.value) form.occurredAt = now()
    if (!(await run((draft) => saveTransaction(draft, { ...form })))) return
    Object.assign(form, { amount: Number.NaN, note: '' })
    emit('saved')
}
</script>

<template>
    <form
        class="stack"
        @submit.prevent="save"
    >
        <Segmented
            v-model="form.type as keyof typeof types"
            :options="types"
        />
        <label class="field">
            Số tiền (₫)
            <MoneyInput v-model="form.amount" />
        </label>
        <div
            v-if="form.type !== 'transfer'"
            class="field"
        >
            Danh mục
            <div class="chips">
                <label
                    v-for="category in categories"
                    :key="category.id"
                    :class="{ active: form.categoryId === category.id }"
                >
                    <input
                        v-model="form.categoryId"
                        type="radio"
                        :value="category.id"
                    />
                    {{ category.name }}
                </label>
                <NuxtLink
                    v-if="!categories.length"
                    to="/categories"
                >
                    Tạo danh mục
                </NuxtLink>
            </div>
        </div>
        <label class="field">
            {{ form.type === 'transfer' ? 'Từ ví' : 'Ví' }}
            <WalletSelect v-model="form.walletId" />
        </label>
        <label
            v-if="form.type === 'transfer'"
            class="field"
        >
            Đến ví
            <WalletSelect
                v-model="form.toWalletId"
                :exclude="form.walletId"
            />
        </label>
        <label class="field">
            Ghi chú
            <input
                v-model="form.note"
                maxlength="255"
                placeholder="Không bắt buộc"
            />
        </label>
        <label class="row">
            <input
                v-model="pickTime"
                type="checkbox"
            />
            Chọn thời gian khác
        </label>
        <input
            v-if="pickTime"
            v-model="form.occurredAt"
            type="datetime-local"
            :max="now()"
            required
        />
        <FormFooter
            :error="error"
            :pending="isSaving"
        />
    </form>
</template>
