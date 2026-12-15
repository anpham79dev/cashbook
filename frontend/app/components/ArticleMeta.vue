<script setup lang="ts">
defineProps<{ article: Article }>()
</script>

<template>
  <p class="meta">{{ article.source }} · {{ formatDate(article.published_at) }}</p>
</template>
