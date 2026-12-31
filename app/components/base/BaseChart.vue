<script lang="ts" setup>
import { useResizeObserver } from '@vueuse/core'
import { BarChart, LineChart, PieChart } from 'echarts/charts'
import {
    GridComponent,
    LegendComponent,
    MarkPointComponent,
    TitleComponent,
    TooltipComponent,
} from 'echarts/components'
import { init, registerTheme, use, type ECharts, type EChartsCoreOption } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'

use([
    BarChart,
    LineChart,
    PieChart,
    GridComponent,
    LegendComponent,
    MarkPointComponent,
    TitleComponent,
    TooltipComponent,
    CanvasRenderer,
])

const props = withDefaults(
    defineProps<{ option: EChartsCoreOption; label: string; height?: string }>(),
    {
        height: '280px',
    },
)

const emit = defineEmits<{ select: [name: string] }>()

const el = ref<HTMLDivElement>()
const chart = shallowRef<ECharts>()
const { isDark } = useTheme()

const cssVar = (name: string) => getComputedStyle(document.body).getPropertyValue(name).trim()

// an ECharts theme built from the Tabler tokens, so charts follow light and dark mode
const tablerTheme = () => {
    const text = cssVar('--tblr-secondary')
    const body = cssVar('--tblr-body-color')
    const surface = cssVar('--tblr-bg-surface')
    const border = cssVar('--tblr-border-color')
    const axis = {
        axisLine: { lineStyle: { color: border } },
        axisLabel: { color: text },
        splitLine: { lineStyle: { color: border } },
    }
    return {
        backgroundColor: 'transparent',
        textStyle: { fontFamily: cssVar('--tblr-font-sans-serif'), color: text },
        title: { textStyle: { color: body }, subtextStyle: { color: text } },
        legend: { textStyle: { color: text } },
        tooltip: {
            backgroundColor: surface,
            borderColor: border,
            textStyle: { color: body },
        },
        pie: { itemStyle: { borderColor: surface } },
        categoryAxis: axis,
        valueAxis: axis,
    }
}

const mount = () => {
    chart.value?.dispose()
    registerTheme('tabler', tablerTheme())
    chart.value = init(el.value!, 'tabler')
    chart.value.on('click', (params) => emit('select', String(params.name)))
    chart.value.setOption(props.option, true)
}

onMounted(mount)

watch(
    () => props.option,
    () => chart.value?.setOption(props.option, true),
    { deep: true },
)
watch(isDark, () => nextTick(mount))

useResizeObserver(el, () => chart.value?.resize())

onBeforeUnmount(() => chart.value?.dispose())
</script>

<template>
    <div
        ref="el"
        role="img"
        :aria-label="label"
        :style="{ height }"
    />
</template>
