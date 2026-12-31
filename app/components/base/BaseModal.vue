<script setup lang="ts">
// form in a dialog: a stray click outside never throws away typed input
withDefaults(
    defineProps<{
        title: string
        submitLabel?: string
        submitIcon?: IconName
        isSaving: boolean
        error: string
    }>(),
    { submitLabel: 'Lưu', submitIcon: 'save' },
)
const emit = defineEmits<{ submit: [] }>()
const show = defineModel<boolean>({ required: true })

const titleId = useId()
const body = useTemplateRef('body')

const close = () => {
    show.value = false
}

useModalStack(show, close)

watch(body, (element) => {
    element?.querySelector<HTMLElement>('input:not([type=radio]), select')?.focus()
})
</script>

<template>
    <Teleport to="body">
        <Transition name="modal-alert">
            <div
                v-if="show"
                class="modal modal-blur d-block"
                role="dialog"
                aria-modal="true"
                :aria-labelledby="titleId"
            >
                <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable">
                    <form
                        class="modal-content shadow-lg"
                        novalidate
                        @submit.prevent="emit('submit')"
                    >
                        <div class="modal-status bg-primary" />
                        <div class="modal-header">
                            <h5
                                :id="titleId"
                                class="modal-title"
                            >
                                {{ title }}
                            </h5>
                            <button
                                type="button"
                                class="btn-close"
                                aria-label="Đóng"
                                @click="close"
                            />
                        </div>
                        <div
                            ref="body"
                            class="modal-body"
                        >
                            <div class="space-y-3">
                                <slot />
                                <div
                                    v-if="error"
                                    class="alert alert-danger m-0"
                                    role="alert"
                                >
                                    {{ error }}
                                </div>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <BaseButton
                                title="Huỷ"
                                variant="outline-secondary"
                                @click="close"
                            />
                            <BaseButton
                                type="submit"
                                :title="submitLabel"
                                :icon="submitIcon"
                                :isLoading="isSaving"
                            />
                        </div>
                    </form>
                </div>
            </div>
        </Transition>
        <Transition name="modal-alert-backdrop">
            <div
                v-if="show"
                class="modal-backdrop show"
            />
        </Transition>
    </Teleport>
</template>
