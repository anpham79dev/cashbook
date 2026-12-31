<script setup lang="ts">
import { now } from '~/domain/date'
import { saveTransaction } from '~/domain/transactions'

const newTransaction = useNewTransaction()
const { errors, formError, isSaving, run } = useAction(TRANSACTION_FIELDS)

const form = ref(newTransaction())
const isTimePicked = ref(false)

// keep type and wallet, the next entry is usually alike
async function save() {
    if (!isTimePicked.value) form.value.occurredAt = now()
    const input = { ...form.value }
    if (!(await run((draft) => saveTransaction(draft, input), 'Đã ghi giao dịch.'))) return
    form.value = { ...newTransaction(), type: input.type, walletId: input.walletId }
    isTimePicked.value = false
}
</script>

<template>
    <BaseCard
        title="Ghi nhanh"
        icon="plus"
    >
        <form
            class="space-y-3"
            novalidate
            @submit.prevent="save"
        >
            <TransactionFields
                v-model="form"
                :errors="errors"
            />
            <div>
                <label class="form-check">
                    <input
                        v-model="isTimePicked"
                        type="checkbox"
                        class="form-check-input"
                    />
                    <span class="form-check-label">Chọn thời gian khác (mặc định: bây giờ)</span>
                </label>
                <FormDate
                    v-if="isTimePicked"
                    v-model="form.occurredAt"
                    label="Thời gian"
                    datetime
                    noFuture
                    isRequired
                    :error="errors.occurredAt"
                />
            </div>
            <div
                v-if="formError || (errors.occurredAt && !isTimePicked)"
                class="alert alert-danger m-0"
                role="alert"
            >
                {{ formError || errors.occurredAt }}
            </div>
            <button
                type="submit"
                class="btn btn-primary w-100"
                :class="{ 'btn-loading': isSaving }"
                :disabled="isSaving"
            >
                <BaseIcon
                    name="save"
                    class="me-1"
                />
                Lưu giao dịch
            </button>
        </form>
    </BaseCard>
</template>
