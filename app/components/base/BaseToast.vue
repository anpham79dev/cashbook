<script setup lang="ts">
const { toasts, dismiss, duration } = useToast()
</script>

<template>
    <Teleport to="body">
        <TransitionGroup
            name="toast-slide"
            tag="div"
            class="toast-container position-fixed top-0 end-0 p-3"
            aria-live="polite"
        >
            <div
                v-for="toast in toasts"
                :key="toast.id"
                class="toast show overflow-hidden shadow-lg mb-2"
                role="status"
            >
                <div class="toast-body d-flex align-items-center gap-3 py-3">
                    <span class="avatar avatar-sm rounded-circle flex-shrink-0 bg-success-lt">
                        <BaseIcon name="success" />
                    </span>
                    <div class="flex-fill fw-medium">{{ toast.message }}</div>
                    <button
                        type="button"
                        class="btn-close flex-shrink-0"
                        aria-label="Đóng"
                        @click="dismiss(toast.id)"
                    />
                </div>
                <div class="toast-progress bg-success-lt">
                    <div
                        class="bg-success"
                        :style="{ animationDuration: `${duration}ms` }"
                    />
                </div>
            </div>
        </TransitionGroup>
    </Teleport>
</template>
