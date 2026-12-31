<script setup lang="ts">
withDefaults(defineProps<{ name: IconName; size?: number }>(), { size: 18 })
</script>

<template>
    <component
        :is="ICONS[name]"
        :size="size"
        aria-hidden="true"
    />
</template>
