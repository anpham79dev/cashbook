<script setup lang="ts">
import type { Category, CategoryType } from '#shared/types'
import { saveCategory, type CategoryInput } from '~/domain/categories'

const props = defineProps<{ category: Category | null; type: CategoryType }>()
const emit = defineEmits<{ saved: [id: number] }>()
const show = defineModel<boolean>({ required: true })

const { form, errors, formError, isSaving, submit } = useFormModal<CategoryInput>({
    show,
    fields: ['name', 'type'],
    initial: () => (props.category ? { ...props.category } : { name: '', type: props.type }),
    save: saveCategory,
    done: 'Đã lưu danh mục.',
    onSaved: (id) => emit('saved', id as number),
})

const TYPES: { value: CategoryType; label: string; icon: IconName }[] = [
    { value: 'expense', label: 'Chi', icon: 'expense' },
    { value: 'income', label: 'Thu', icon: 'income' },
]
</script>

<template>
    <BaseModal
        v-model="show"
        :title="category ? 'Sửa danh mục' : 'Thêm danh mục'"
        :isSaving="isSaving"
        :error="formError"
        @submit="submit"
    >
        <FormInput
            v-model="form.name"
            label="Tên danh mục"
            isRequired
            placeholder="VD: Ăn uống"
            :maxLength="100"
            :error="errors.name"
        />
        <FormSegmented
            v-model="form.type"
            label="Loại"
            :options="TYPES"
            :error="errors.type"
        />
    </BaseModal>
</template>
