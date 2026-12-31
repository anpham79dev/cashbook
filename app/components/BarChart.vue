<script setup lang="ts">
import { formatDayMonth } from '~/domain/date'

interface Series {
    key: string
    label: string
    tone: string
}

const props = defineProps<{ points: { day: string }[]; series: Series[] }>()

const valueOf = (point: object, key: string) => (point as Record<string, number>)[key] ?? 0
const max = computed(() =>
    Math.max(
        1,
        ...props.points.flatMap((p) => props.series.map((s) => Math.abs(valueOf(p, s.key)))),
    ),
)
const tooltip = (point: { day: string }) =>
    [
        formatDayMonth(point.day),
        ...props.series.map((s) => `${s.label}: ${formatMoney(valueOf(point, s.key))}`),
    ].join('\n')
const active = ref<{ day: string } | null>(null)
</script>

<template>
    <div>
        <div class="row between small-text muted">
            <span>
                {{
                    active
                        ? tooltip(active).replaceAll('\n', ' · ')
                        : `Cao nhất ${formatMoney(max)}`
                }}
            </span>
            <span
                v-if="series.length > 1"
                class="row"
            >
                <span
                    v-for="item in series"
                    :key="item.key"
                    class="row legend"
                >
                    <i :class="`dot ${item.tone}`" />
                    {{ item.label }}
                </span>
            </span>
        </div>
        <div
            class="chart"
            @mouseleave="active = null"
        >
            <div
                v-for="point in points"
                :key="point.day"
                class="chart-column"
                :title="tooltip(point)"
                @mouseenter="active = point"
                @click="active = point"
            >
                <div
                    v-for="item in series"
                    :key="item.key"
                    class="chart-bar"
                    :class="valueOf(point, item.key) < 0 ? 'expense' : item.tone"
                    :style="{
                        height: `${(Math.abs(valueOf(point, item.key)) / max) * 100}%`,
                    }"
                />
            </div>
        </div>
        <div
            v-if="points.length"
            class="row between small-text muted"
        >
            <span>{{ formatDayMonth(points[0]!.day) }}</span>
            <span>{{ formatDayMonth(points.at(-1)!.day) }}</span>
        </div>
    </div>
</template>
