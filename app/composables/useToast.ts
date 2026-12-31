const DURATION = 3000

const toasts = ref<{ id: number; message: string }[]>([])
let nextId = 0

export function useToast() {
    const dismiss = (id: number) => {
        toasts.value = toasts.value.filter((toast) => toast.id !== id)
    }

    function success(message: string) {
        const id = ++nextId
        toasts.value = [...toasts.value.slice(-2), { id, message }]
        setTimeout(() => dismiss(id), DURATION)
    }

    return { toasts, success, dismiss, duration: DURATION }
}
