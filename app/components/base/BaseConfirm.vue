<script setup lang="ts">
const { dialog, answer } = useConfirm()

const mainButton = useTemplateRef('mainButton')

useModalStack(
    computed(() => !!dialog.value),
    () => answer(false),
)

watch(mainButton, (button) => button?.focus())
</script>

<template>
    <Teleport to="body">
        <Transition name="modal-alert">
            <div
                v-if="dialog"
                class="modal modal-blur d-block is-alert"
                role="alertdialog"
                aria-modal="true"
                :aria-label="dialog.title"
                @click.self="answer(false)"
            >
                <div class="modal-dialog modal-dialog-centered modal-sm">
                    <div class="modal-content shadow-lg">
                        <div
                            class="modal-status"
                            :class="`bg-${dialog.type}`"
                        />
                        <div class="modal-body text-center py-4">
                            <BaseIcon
                                :name="dialog.type"
                                :size="56"
                                stroke-width="1.5"
                                class="mb-3"
                                :class="`text-${dialog.type}`"
                            />
                            <h3 class="mb-1">{{ dialog.title }}</h3>
                            <div class="text-secondary">{{ dialog.message }}</div>
                        </div>
                        <div class="modal-footer flex-nowrap gap-2">
                            <button
                                v-if="dialog.confirmText"
                                type="button"
                                class="btn btn-outline-secondary w-100 m-0"
                                @click="answer(false)"
                            >
                                Huỷ
                            </button>
                            <button
                                ref="mainButton"
                                type="button"
                                class="btn w-100 m-0"
                                :class="`btn-${dialog.type}`"
                                @click="answer(true)"
                            >
                                {{ dialog.confirmText || 'Đóng' }}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </Transition>
        <Transition name="modal-alert-backdrop">
            <div
                v-if="dialog"
                class="modal-backdrop show is-alert"
            />
        </Transition>
    </Teleport>
</template>
