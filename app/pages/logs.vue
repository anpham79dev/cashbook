<script setup lang="ts">
import { formatMoment } from '~/domain/date'

const PAGE = 50
const { book } = useBook()
const limit = ref(PAGE)
</script>

<template>
    <h1>Nhật ký</h1>
    <section class="card">
        <p
            v-if="!book.logs.length"
            class="muted"
        >
            Chưa có hoạt động.
        </p>
        <div
            v-for="log in book.logs.slice(0, limit)"
            :key="log.id"
            class="item"
        >
            <span class="muted small-text">{{ formatMoment(log.at) }}</span>
            <span class="grow">
                <b>{{ log.action }}</b>
                · {{ log.detail }}
            </span>
        </div>
        <button
            v-if="book.logs.length > limit"
            class="btn"
            @click="limit += PAGE"
        >
            Xem thêm
        </button>
    </section>
</template>
