<script setup lang="ts">
// Tìm kiếm, lọc theo tag và chuyển trang: bước 3
const { data, error } = await useFetch<ArticleList>('/api/articles')
</script>

<template>
  <h1>Tin lập trình mới</h1>
  <p v-if="error">Không tải được danh sách bài.</p>
  <p v-else-if="!data?.items.length">Chưa có bài nào.</p>
  <article v-for="item in data?.items" :key="item.slug" class="card">
    <p class="meta">{{ item.source }} · {{ formatDate(item.published_at) }}</p>
    <h2><NuxtLink :to="`/bai/${item.slug}`">{{ item.title_vi }}</NuxtLink></h2>
    <p>{{ item.summary_vi }}</p>
  </article>
</template>
