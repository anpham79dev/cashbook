<script setup lang="ts">
const route = useRoute()
const { data: article, error } = await useFetch<Article>(
  () => `/api/articles/${encodeURIComponent(String(route.params.slug))}`,
)

if (error.value) {
  const notFound = error.value.statusCode === 404
  throw createError({
    statusCode: notFound ? 404 : 502,
    statusMessage: notFound ? 'Article not found' : 'API unavailable',
    fatal: true,
  })
}

useHead({ title: () => article.value?.title_vi })
</script>

<template>
  <article v-if="article">
    <p class="meta">{{ article.source }} · {{ formatDate(article.published_at) }}</p>
    <h1>{{ article.title_vi }}</h1>
    <p>{{ article.summary_vi }}</p>
    <ul>
      <li v-for="point in article.key_points" :key="point">{{ point }}</li>
    </ul>
    <p class="meta">{{ article.tags.join(', ') }}</p>
    <a :href="article.url" target="_blank" rel="noopener">Đọc bài gốc</a>
  </article>
</template>
