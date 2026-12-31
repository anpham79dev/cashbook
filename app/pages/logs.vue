<script setup lang="ts">
import { formatMoment } from '~/domain/date'

const PAGE_SIZE = 50
const { book } = useBook()

const action = ref('')
const limit = ref(PAGE_SIZE)

const actions = computed(() => [...new Set(book.value.logs.map((log) => log.action))].sort())
const logs = computed(() =>
    book.value.logs.filter((log) => !action.value || log.action === action.value),
)

watch(action, () => {
    limit.value = PAGE_SIZE
})

function toneOf(name: string) {
    if (name.startsWith('Xoá')) return 'red'
    if (name.startsWith('Thêm')) return 'green'
    return name.startsWith('Sửa') ? 'blue' : 'orange'
}
</script>

<template>
    <LayoutPage
        title="Nhật ký thao tác"
        icon="history"
        description="Mọi thay đổi trong sổ: thêm, sửa, xoá, chốt sổ."
    >
        <template #actions>
            <select
                v-model="action"
                class="form-select form-select-sm w-auto"
                aria-label="Lọc thao tác"
            >
                <option value="">Tất cả thao tác</option>
                <option
                    v-for="name in actions"
                    :key="name"
                    :value="name"
                >
                    {{ name }}
                </option>
            </select>
        </template>

        <section class="card">
            <BaseEmpty
                v-if="!logs.length"
                description="Chưa có thao tác nào."
            />
            <div class="list-group list-group-flush">
                <div
                    v-for="log in logs.slice(0, limit)"
                    :key="log.id"
                    class="list-group-item py-2 d-flex flex-wrap align-items-center gap-2"
                >
                    <span
                        class="badge"
                        :class="`bg-${toneOf(log.action)}-lt`"
                    >
                        {{ log.action }}
                    </span>
                    <span class="text-break">{{ log.detail }}</span>
                    <span class="ms-auto text-secondary small tabular-nums">
                        {{ formatMoment(log.at) }}
                    </span>
                </div>
                <button
                    v-if="logs.length > limit"
                    type="button"
                    class="list-group-item list-group-item-action text-center text-primary py-2"
                    @click="limit += PAGE_SIZE"
                >
                    Xem thêm
                </button>
            </div>
        </section>
    </LayoutPage>
</template>
