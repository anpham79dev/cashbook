<script setup lang="ts">
defineProps<{ title: string }>()
const isOpen = defineModel<boolean>({ required: true })
const dialog = useTemplateRef('dialog')

watch([isOpen, dialog], ([open, element]) => {
    if (open && !element?.open) element?.showModal()
    if (!open) element?.close()
})
</script>

<template>
    <dialog
        ref="dialog"
        @close="isOpen = false"
    >
        <!-- the form is rebuilt on every open -->
        <template v-if="isOpen">
            <div class="row between">
                <h2>{{ title }}</h2>
                <button
                    type="button"
                    class="btn small"
                    aria-label="Đóng"
                    @click="isOpen = false"
                >
                    ✕
                </button>
            </div>
            <slot />
        </template>
    </dialog>
</template>
