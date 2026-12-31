<script setup lang="ts">
import { addMonths, monthOf, today } from '~/domain/date'

const props = withDefaults(defineProps<{ isYear?: boolean; allowFuture?: boolean }>(), {
    isYear: false,
    allowFuture: false,
})

// "YYYY-MM"; in year mode only the year matters
const month = defineModel<string>({ required: true })

const year = computed(() => month.value.slice(0, 4))
const label = computed(() =>
    props.isYear ? `Năm ${year.value}` : `Tháng ${Number(month.value.slice(5))}, ${year.value}`,
)
const isCurrent = computed(() =>
    props.isYear ? year.value === today().slice(0, 4) : month.value === monthOf(today()),
)

const shift = (step: number) => {
    month.value = addMonths(month.value, props.isYear ? step * 12 : step)
}
</script>

<template>
    <div class="d-inline-flex align-items-center gap-2">
        <div
            class="month-nav"
            role="group"
            aria-label="Chọn kỳ"
        >
            <button
                type="button"
                class="month-nav__step"
                aria-label="Kỳ trước"
                @click="shift(-1)"
            >
                <BaseIcon
                    name="left"
                    :size="16"
                />
            </button>
            <span
                class="month-nav__label"
                aria-live="polite"
            >
                <BaseIcon
                    name="calendar"
                    :size="16"
                    class="text-primary"
                />
                {{ label }}
            </span>
            <button
                type="button"
                class="month-nav__step"
                aria-label="Kỳ sau"
                :disabled="!allowFuture && isCurrent"
                @click="shift(1)"
            >
                <BaseIcon
                    name="right"
                    :size="16"
                />
            </button>
        </div>
        <button
            v-if="!isCurrent"
            type="button"
            class="btn btn-sm btn-ghost-primary rounded-pill"
            @click="month = monthOf(today())"
        >
            Hiện tại
        </button>
    </div>
</template>

<style lang="scss" scoped>
.month-nav {
    display: inline-flex;
    align-items: center;
    gap: 0.125rem;
    height: 2rem;
    padding: 0.1875rem;
    border: 1px solid color-mix(in srgb, var(--tblr-primary) 25%, var(--tblr-border-color));
    border-radius: 999px;
    background: var(--tblr-bg-surface);
    box-shadow: 0 1px 2px color-mix(in srgb, var(--tblr-primary) 12%, transparent);

    &__step {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 1.625rem;
        height: 1.625rem;
        padding: 0;
        border: 0;
        border-radius: 50%;
        background: transparent;
        color: var(--tblr-primary);
        transition:
            background-color 0.15s ease,
            color 0.15s ease;

        &:hover:not(:disabled) {
            background: var(--tblr-primary);
            color: #fff;
        }

        &:focus-visible {
            outline: 2px solid var(--tblr-primary);
            outline-offset: 1px;
        }

        &:disabled {
            opacity: 0.35;
            cursor: default;
        }
    }

    &__label {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 0.375rem;
        min-width: 8.5rem;
        padding: 0 0.5rem;
        font-weight: 600;
        font-size: 0.8125rem;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
        color: var(--tblr-body-color);
    }
}

@media (pointer: coarse) {
    .month-nav {
        height: 2.75rem;

        &__step {
            width: 2.25rem;
            height: 2.25rem;
        }
    }
}
</style>
