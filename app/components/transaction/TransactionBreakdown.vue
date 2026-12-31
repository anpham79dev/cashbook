<script setup lang="ts">
import { topExpenseCategories, type summarize } from '~/domain/reports'

const props = defineProps<{ summary: ReturnType<typeof summarize> }>()

const rows = computed(() => topExpenseCategories(props.summary, 5))
</script>

<template>
    <BaseCard
        title="Tiền ra theo danh mục"
        icon="chart"
    >
        <BaseEmpty
            v-if="!rows.length"
            description="Chưa có khoản chi nào trong tháng."
        />
        <template v-else>
            <div class="progress progress-separated mb-3">
                <div
                    v-for="(row, index) in rows"
                    :key="row.name"
                    class="progress-bar"
                    :style="{ width: `${row.percent}%`, backgroundColor: shadeAt(index) }"
                    :title="`${row.name} · ${formatPercent(row.percent)}`"
                />
            </div>
            <div
                v-for="(row, index) in rows"
                :key="row.name"
                class="d-flex align-items-center gap-2 py-1"
            >
                <span
                    class="legend"
                    :style="{ backgroundColor: shadeAt(index) }"
                />
                <span class="text-truncate">{{ row.name }}</span>
                <span class="ms-auto fw-medium tabular-nums">{{ formatMoney(row.total) }}</span>
                <span
                    class="text-secondary tabular-nums text-end"
                    style="width: 2.75rem"
                >
                    {{ formatPercent(row.percent) }}
                </span>
            </div>
            <NuxtLink
                class="small d-inline-block mt-2"
                to="/reports"
            >
                Xem báo cáo đầy đủ →
            </NuxtLink>
        </template>
    </BaseCard>
</template>
