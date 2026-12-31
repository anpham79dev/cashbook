<script setup lang="ts">
import { addMonths } from '~/domain/date'

const month = defineModel<string>({ required: true })
</script>

<template>
    <div class="row">
        <button
            class="btn small"
            aria-label="Tháng trước"
            @click="month = addMonths(month, -1)"
        >
            ‹
        </button>
        <input
            v-model.lazy="month"
            type="month"
            required
        />
        <button
            class="btn small"
            aria-label="Tháng sau"
            @click="month = addMonths(month, 1)"
        >
            ›
        </button>
    </div>
</template>
