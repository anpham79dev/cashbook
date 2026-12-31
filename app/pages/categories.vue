<script setup lang="ts">
import type { Category, CategoryType } from '#shared/types'
import { alive } from '~/domain/base'
import { deleteCategory } from '~/domain/categories'

const GROUPS: { type: CategoryType; title: string; icon: IconName; tone: string }[] = [
    { type: 'expense', title: 'Danh mục chi', icon: 'expense', tone: 'red' },
    { type: 'income', title: 'Danh mục thu', icon: 'income', tone: 'green' },
]

const { book } = useBook()
const { runConfirmed } = useAction()
const formModal = useModal<Category | null>(null)
const newType = ref<CategoryType>('expense')

const itemsOf = (type: CategoryType) =>
    alive(book.value.categories).filter((category) => category.type === type)

function openCreate(type: CategoryType) {
    newType.value = type
    formModal.open(null)
}

const confirmDelete = (category: Category) =>
    runConfirmed(
        {
            title: 'Xoá danh mục?',
            message: `"${category.name}" sẽ bị xoá. Các giao dịch cũ vẫn giữ tên danh mục này.`,
            confirmText: 'Xoá',
        },
        (draft) => deleteCategory(draft, category.id),
        'Đã xoá danh mục.',
    )
</script>

<template>
    <LayoutPage
        title="Danh mục thu chi"
        icon="category"
        description="Nhóm các khoản thu, chi để xem báo cáo và đặt hạn mức."
    >
        <div class="row row-cards">
            <div
                v-for="group in GROUPS"
                :key="group.type"
                class="col-md-6"
            >
                <section class="card">
                    <div class="card-header py-2">
                        <BaseIcon
                            :name="group.icon"
                            class="me-2"
                            :class="`text-${group.tone}`"
                        />
                        <h3 class="card-title">{{ group.title }}</h3>
                        <span class="badge bg-secondary-lt ms-2">
                            {{ itemsOf(group.type).length }}
                        </span>
                        <div class="card-actions">
                            <BaseButton
                                title="Thêm"
                                icon="plus"
                                variant="outline-primary"
                                @click="openCreate(group.type)"
                            />
                        </div>
                    </div>
                    <BaseEmpty
                        v-if="!itemsOf(group.type).length"
                        description="Chưa có danh mục nào."
                    />
                    <div class="list-group list-group-flush list-group-hoverable">
                        <div
                            v-for="category in itemsOf(group.type)"
                            :key="category.id"
                            class="list-group-item py-2 d-flex align-items-center gap-1"
                        >
                            <span class="flex-fill text-truncate">{{ category.name }}</span>
                            <button
                                type="button"
                                class="btn-action"
                                :aria-label="`Sửa ${category.name}`"
                                @click="formModal.open(category)"
                            >
                                <BaseIcon name="edit" />
                            </button>
                            <button
                                type="button"
                                class="btn-action text-danger"
                                :aria-label="`Xoá ${category.name}`"
                                @click="confirmDelete(category)"
                            >
                                <BaseIcon name="trash" />
                            </button>
                        </div>
                    </div>
                </section>
            </div>
        </div>
        <CategoryFormModal
            v-model="formModal.isOpen"
            :category="formModal.data"
            :type="newType"
        />
    </LayoutPage>
</template>
