<script setup lang="ts">
defineProps<{ title: string; icon: IconName; bodyClass?: string }>()
</script>

<template>
    <section class="card">
        <div class="card-header flex-wrap gap-2 py-2">
            <BaseIcon
                :name="icon"
                class="text-primary"
            />
            <h3 class="card-title">{{ title }}</h3>
            <div
                v-if="$slots.options"
                class="card-options"
            >
                <slot name="options" />
            </div>
        </div>
        <div
            class="card-body"
            :class="bodyClass"
        >
            <slot />
        </div>
    </section>
</template>
