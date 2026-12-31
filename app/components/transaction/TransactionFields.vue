<script setup lang="ts">
import type { CategoryType } from '#shared/types'
import { alive } from '~/domain/base'
import type { TransactionInput } from '~/domain/transactions'

defineProps<{ errors: Record<string, string> }>()
const form = defineModel<TransactionInput>({ required: true })

const { book } = useBook()
const categoryModal = useModal<null>()

const TYPES: { value: TransactionInput['type']; label: string; icon: IconName }[] = [
    { value: 'expense', label: 'Chi', icon: 'expense' },
    { value: 'income', label: 'Thu', icon: 'income' },
    { value: 'transfer', label: 'Chuyển', icon: 'transfer' },
]

const AMOUNT_CLASS: Partial<Record<TransactionInput['type'], string>> = {
    expense: 'text-red',
    income: 'text-green',
}

const isTransfer = computed(() => form.value.type === 'transfer')
const categoryType = computed<CategoryType>(() =>
    form.value.type === 'income' ? 'income' : 'expense',
)
const categories = computed(() =>
    alive(book.value.categories).filter((item) => item.type === categoryType.value),
)
const groupName = useId()
</script>

<template>
    <div class="space-y-3">
        <FormSegmented
            v-model="form.type"
            label="Loại giao dịch"
            :options="TYPES"
        />
        <FormMoney
            v-model="form.amount"
            label="Số tiền"
            placeholder="VD: 50.000"
            isRequired
            :inputClass="`fs-2 ${AMOUNT_CLASS[form.type] ?? ''}`"
            :error="errors.amount"
        />
        <fieldset v-if="!isTransfer">
            <legend class="form-label required">Danh mục</legend>
            <div class="form-selectgroup category-chips">
                <label
                    v-for="category in categories"
                    :key="category.id"
                    class="form-selectgroup-item"
                >
                    <input
                        v-model="form.categoryId"
                        type="radio"
                        class="form-selectgroup-input"
                        :name="groupName"
                        :value="category.id"
                    />
                    <span class="form-selectgroup-label rounded-pill">{{ category.name }}</span>
                </label>
                <button
                    type="button"
                    class="btn btn-sm btn-ghost-primary rounded-pill"
                    @click="categoryModal.open()"
                >
                    <BaseIcon
                        name="plus"
                        :size="16"
                        class="me-1"
                    />
                    Thêm
                </button>
            </div>
            <div
                v-if="errors.categoryId"
                class="invalid-feedback d-block"
                role="alert"
            >
                {{ errors.categoryId }}
            </div>
        </fieldset>
        <FormWallet
            v-model="form.walletId"
            :label="isTransfer ? 'Từ ví' : 'Ví'"
            isRequired
            :error="errors.walletId"
        />
        <FormWallet
            v-if="isTransfer"
            v-model="form.toWalletId"
            label="Đến ví"
            isRequired
            :exclude="form.walletId"
            :error="errors.toWalletId"
        />
        <FormInput
            v-model="form.note"
            label="Ghi chú"
            placeholder="Không bắt buộc"
            :maxLength="255"
        />
        <CategoryFormModal
            v-model="categoryModal.isOpen"
            :category="null"
            :type="categoryType"
            @saved="form.categoryId = $event"
        />
    </div>
</template>

<style scoped>
.category-chips {
    gap: 0.375rem;
}

.category-chips .form-selectgroup-item {
    margin: 0;
}

.category-chips .form-selectgroup-label {
    padding: 0.25rem 0.75rem;
}
</style>
