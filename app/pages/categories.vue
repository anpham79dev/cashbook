<script setup lang="ts">
import type { Category } from '#shared/types'
import { alive } from '~/domain/base'
import { deleteCategory, saveCategory, type CategoryInput } from '~/domain/categories'
import { CATEGORY_TYPES } from '~/domain/labels'

const { book } = useBook()
const { error, isSaving, run, runConfirmed } = useAction()
const modal = useModal<Category>()
const form = reactive<CategoryInput>({ name: '', type: 'expense' })

const groups = computed(() =>
    Object.entries(CATEGORY_TYPES).map(([type, label]) => ({
        type,
        label,
        items: alive(book.value.categories).filter((category) => category.type === type),
    })),
)

function open(category: Category | null = null) {
    Object.assign(form, {
        id: category?.id,
        name: category?.name ?? '',
        type: category?.type ?? 'expense',
    })
    modal.open(category)
}

async function save() {
    if (await run((draft) => saveCategory(draft, { ...form }))) modal.isOpen = false
}

const remove = (category: Category) =>
    runConfirmed(`Xoá danh mục ${category.name}?`, (draft) => deleteCategory(draft, category.id))
</script>

<template>
    <div class="row between">
        <h1>Danh mục</h1>
        <button
            class="btn primary"
            @click="open()"
        >
            + Thêm danh mục
        </button>
    </div>
    <div class="grid">
        <section
            v-for="group in groups"
            :key="group.type"
            class="card"
        >
            <h2>{{ group.label }}</h2>
            <div
                v-for="category in group.items"
                :key="category.id"
                class="item"
            >
                <span class="grow">{{ category.name }}</span>
                <button
                    class="btn small"
                    @click="open(category)"
                >
                    Sửa
                </button>
                <button
                    class="btn small danger"
                    @click="remove(category)"
                >
                    Xoá
                </button>
            </div>
        </section>
    </div>

    <AppModal
        v-model="modal.isOpen"
        :title="modal.data ? 'Sửa danh mục' : 'Thêm danh mục'"
    >
        <form
            class="stack"
            @submit.prevent="save"
        >
            <Segmented
                v-model="form.type"
                :options="CATEGORY_TYPES"
            />
            <label class="field">
                Tên danh mục
                <input
                    v-model="form.name"
                    maxlength="100"
                    required
                />
            </label>
            <FormFooter
                :error="error"
                :pending="isSaving"
            />
        </form>
    </AppModal>
</template>
