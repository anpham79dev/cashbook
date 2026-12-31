<script setup lang="ts">
import { onClickOutside, useEventListener } from '@vueuse/core'
import {
    WEEKDAYS,
    addDays,
    addMonths,
    dayOf,
    formatDay,
    monthGrid,
    monthOf,
    now,
    today,
} from '~/domain/date'

const props = defineProps<{
    label?: string
    placeholder?: string
    datetime?: boolean
    isRequired?: boolean
    isDisabled?: boolean
    error?: string
    noFuture?: boolean
}>()

// "YYYY-MM-DD", or "YYYY-MM-DDTHH:mm" when datetime
const model = defineModel<string | null>({ required: true })

const HOURS = Array.from({ length: 24 }, (_, i) => i)
const MINUTES = Array.from({ length: 60 }, (_, i) => i)
const PANEL_WIDTH = 370
const PANEL_HEIGHT = 380

const inputId = useId()
const target = useTemplateRef('target')
const panel = useTemplateRef('panel')
const hourList = useTemplateRef('hourList')
const minuteList = useTemplateRef('minuteList')

const isOpen = ref(false)
const position = ref<Record<string, string>>({})
const viewMonth = ref(monthOf(today()))
const draftDate = ref<string | null>(null)
const draftHour = ref(0)
const draftMinute = ref(0)

const pad = (value: number) => String(value).padStart(2, '0')

const displayValue = computed(() => {
    if (!model.value) return ''
    const day = formatDay(dayOf(model.value))
    return props.datetime ? `${day} ${model.value.slice(11, 16)}` : day
})

const monthLabel = computed(
    () => `Tháng ${Number(viewMonth.value.slice(5))}, ${viewMonth.value.slice(0, 4)}`,
)

const days = computed(() =>
    monthGrid(viewMonth.value).map((cell) => ({
        ...cell,
        isDisabled: props.noFuture && cell.date > today(),
    })),
)

function loadDraft() {
    const time = props.datetime && model.value ? model.value : now()
    draftDate.value = model.value ? dayOf(model.value) : null
    draftHour.value = Number(time.slice(11, 13))
    draftMinute.value = Number(time.slice(14, 16))
    viewMonth.value = monthOf(draftDate.value ?? today())
}

function apply() {
    const time = props.datetime ? `T${pad(draftHour.value)}:${pad(draftMinute.value)}` : ''
    model.value = draftDate.value ? draftDate.value + time : null
}

// keep the panel next to the input even inside a scrolling modal body
function place() {
    if (!target.value) return
    const rect = target.value.getBoundingClientRect()
    const isAbove = window.innerHeight - rect.bottom < PANEL_HEIGHT && rect.top > PANEL_HEIGHT
    const top = Math.min(rect.bottom + 4, Math.max(8, window.innerHeight - PANEL_HEIGHT - 8))
    position.value = {
        left: `${Math.max(4, Math.min(rect.left, window.innerWidth - PANEL_WIDTH))}px`,
        ...(isAbove ? { bottom: `${window.innerHeight - rect.top + 4}px` } : { top: `${top}px` }),
    }
}

function centerActive(list: HTMLElement | null) {
    const active = list?.querySelector<HTMLElement>('.active')
    if (list && active) {
        list.scrollTop = active.offsetTop - list.clientHeight / 2 + active.clientHeight / 2
    }
}

async function open() {
    if (props.isDisabled || isOpen.value) return
    loadDraft()
    place()
    isOpen.value = true
    await nextTick()
    centerActive(hourList.value)
    centerActive(minuteList.value)
}

function close() {
    isOpen.value = false
}

function applyAndClose() {
    apply()
    close()
}

function selectDate(value: string) {
    draftDate.value = value
    if (!props.datetime) applyAndClose()
}

function selectPreset(offsetDays: number) {
    const day = addDays(today(), -offsetDays)
    viewMonth.value = monthOf(day)
    selectDate(day)
}

function clear() {
    draftDate.value = null
    applyAndClose()
}

const shiftMonth = (step: number) => {
    viewMonth.value = addMonths(viewMonth.value, step)
}

// a click outside keeps what was picked
onClickOutside(target, () => isOpen.value && applyAndClose(), { ignore: [panel] })

const openWindow = () => (isOpen.value ? window : null)
useEventListener(openWindow, 'resize', place)
useEventListener(openWindow, 'scroll', place, { capture: true, passive: true })
// close only the panel, not the modal behind it
useEventListener(
    openWindow,
    'keydown',
    (event: KeyboardEvent) => {
        if (event.key !== 'Escape') return
        event.stopImmediatePropagation()
        close()
    },
    { capture: true },
)
</script>

<template>
    <div ref="target">
        <label
            v-if="label"
            class="form-label mb-1"
            :class="{ required: isRequired }"
            :for="inputId"
        >
            {{ label }}
        </label>

        <div class="position-relative">
            <BaseIcon
                name="calendar"
                :size="18"
                class="date-picker__icon text-secondary"
            />
            <input
                :id="inputId"
                type="text"
                class="form-control date-picker__input"
                :class="{ 'is-invalid': error }"
                readonly
                :disabled="isDisabled"
                :placeholder="placeholder ?? (datetime ? 'dd/mm/yyyy hh:mm' : 'dd/mm/yyyy')"
                :value="displayValue"
                :aria-invalid="!!error || undefined"
                aria-haspopup="dialog"
                @click="open"
                @keydown.enter.prevent="open"
                @keydown.space.prevent="open"
            />
        </div>

        <div
            v-if="error"
            class="invalid-feedback d-block"
        >
            {{ error }}
        </div>

        <Teleport to="body">
            <div
                v-if="isOpen"
                ref="panel"
                class="date-picker dropdown-menu show p-0"
                :style="position"
                role="dialog"
                :aria-label="label || 'Chọn ngày'"
            >
                <div class="d-flex">
                    <div class="date-picker__calendar">
                        <div class="date-picker__header">
                            <button
                                type="button"
                                class="date-picker__nav"
                                aria-label="Tháng trước"
                                @click="shiftMonth(-1)"
                            >
                                <BaseIcon
                                    name="left"
                                    :size="16"
                                />
                            </button>
                            <strong>{{ monthLabel }}</strong>
                            <button
                                type="button"
                                class="date-picker__nav"
                                aria-label="Tháng sau"
                                @click="shiftMonth(1)"
                            >
                                <BaseIcon
                                    name="right"
                                    :size="16"
                                />
                            </button>
                        </div>

                        <div class="date-picker__grid text-secondary small">
                            <div
                                v-for="weekday in WEEKDAYS"
                                :key="weekday"
                                class="py-1"
                            >
                                {{ weekday }}
                            </div>
                        </div>

                        <div class="date-picker__grid">
                            <button
                                v-for="day in days"
                                :key="day.date"
                                type="button"
                                class="date-picker__day"
                                :class="{
                                    'is-other': !day.inMonth,
                                    'is-today': day.date === today(),
                                    'is-selected': day.date === draftDate,
                                }"
                                :disabled="day.isDisabled"
                                @click="selectDate(day.date)"
                            >
                                {{ day.day }}
                            </button>
                        </div>
                    </div>

                    <div
                        v-if="datetime"
                        class="date-picker__time border-start"
                    >
                        <div class="date-picker__time-head">
                            <strong>Giờ</strong>
                            <strong>Phút</strong>
                        </div>
                        <div class="date-picker__time-body">
                            <ul
                                ref="hourList"
                                class="date-picker__column"
                            >
                                <li
                                    v-for="hour in HOURS"
                                    :key="hour"
                                    :class="{ active: hour === draftHour }"
                                    @click="draftHour = hour"
                                >
                                    {{ pad(hour) }}
                                </li>
                            </ul>
                            <ul
                                ref="minuteList"
                                class="date-picker__column"
                            >
                                <li
                                    v-for="minute in MINUTES"
                                    :key="minute"
                                    :class="{ active: minute === draftMinute }"
                                    @click="draftMinute = minute"
                                >
                                    {{ pad(minute) }}
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>

                <div class="date-picker__footer border-top">
                    <div class="d-flex gap-1">
                        <button
                            type="button"
                            class="btn btn-sm flex-fill"
                            @click="selectPreset(0)"
                        >
                            Hôm nay
                        </button>
                        <button
                            type="button"
                            class="btn btn-sm flex-fill"
                            @click="selectPreset(1)"
                        >
                            Hôm qua
                        </button>
                    </div>
                    <div class="d-flex gap-1">
                        <button
                            type="button"
                            class="btn btn-sm flex-fill"
                            @click="close"
                        >
                            Huỷ
                        </button>
                        <button
                            v-if="!isRequired"
                            type="button"
                            class="btn btn-sm flex-fill"
                            @click="clear"
                        >
                            Xoá
                        </button>
                        <button
                            v-if="datetime"
                            type="button"
                            class="btn btn-sm btn-primary flex-fill"
                            :disabled="!draftDate"
                            @click="applyAndClose"
                        >
                            Áp dụng
                        </button>
                    </div>
                </div>
            </div>
        </Teleport>
    </div>
</template>

<style scoped>
.date-picker__icon {
    position: absolute;
    top: 50%;
    left: 0.75rem;
    transform: translateY(-50%);
    pointer-events: none;
}

.date-picker__input {
    padding-left: 2.25rem;
    cursor: pointer;
    background-color: var(--tblr-bg-forms);
}

.date-picker__input:disabled {
    cursor: not-allowed;
}

.date-picker {
    position: fixed;
    z-index: 1080;
    margin: 0;
    font-size: 0.875rem;
}

.date-picker__calendar {
    padding: 0.5rem;
}

.date-picker__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.25rem 0.25rem 0.5rem;
}

.date-picker__nav {
    display: inline-flex;
    padding: 0.25rem;
    border: 0;
    border-radius: var(--tblr-border-radius);
    background: none;
    color: inherit;
}

.date-picker__nav:hover {
    color: var(--tblr-primary);
}

.date-picker__grid {
    display: grid;
    grid-template-columns: repeat(7, 2.25rem);
    gap: 0.125rem;
    text-align: center;
}

.date-picker__day {
    height: 2.25rem;
    padding: 0;
    border: 1px solid transparent;
    border-radius: var(--tblr-border-radius);
    background: none;
    color: inherit;
    font-variant-numeric: tabular-nums;
}

.date-picker__day:hover:not(:disabled) {
    background-color: var(--tblr-primary-lt);
}

.date-picker__day.is-other,
.date-picker__day:disabled {
    color: var(--tblr-secondary);
    opacity: 0.5;
}

.date-picker__day.is-today {
    border: 1px dotted var(--tblr-primary);
}

.date-picker__day.is-selected {
    background-color: var(--tblr-primary);
    color: var(--tblr-primary-fg, #fff);
    opacity: 1;
}

.date-picker__time {
    width: 6.5rem;
    display: flex;
    flex-direction: column;
}

.date-picker__time-head {
    display: grid;
    grid-template-columns: 1fr 1fr;
    padding: 0.75rem 0.25rem 0.5rem;
    text-align: center;
}

.date-picker__time-body {
    display: grid;
    grid-template-columns: 1fr 1fr;
    height: 15.5rem;
}

.date-picker__column {
    height: 100%;
    margin: 0;
    padding: 0 0.125rem;
    overflow-y: auto;
    list-style: none;
    text-align: center;
    scrollbar-width: thin;
}

.date-picker__column li {
    padding: 0.375rem 0;
    border-radius: var(--tblr-border-radius);
    cursor: pointer;
    font-variant-numeric: tabular-nums;
}

.date-picker__column li:hover {
    background-color: var(--tblr-primary-lt);
}

.date-picker__column li.active {
    background-color: var(--tblr-primary);
    color: var(--tblr-primary-fg, #fff);
}

.date-picker__footer {
    display: grid;
    gap: 0.375rem;
    padding: 0.5rem;
}
</style>
