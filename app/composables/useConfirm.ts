interface Dialog {
    title: string
    message: string
    type: 'warning' | 'danger'
    // empty = a plain message with one button
    confirmText: string
}

const dialog = ref<Dialog | null>(null)
let resolveAnswer: ((ok: boolean) => void) | null = null

function open(next: Dialog) {
    answer(false)
    dialog.value = next
    return new Promise<boolean>((resolve) => (resolveAnswer = resolve))
}

function answer(ok: boolean) {
    resolveAnswer?.(ok)
    resolveAnswer = null
    dialog.value = null
}

// app-wide question / error dialog, rendered once by BaseConfirm
export function useConfirm() {
    const confirm = (
        title: string,
        message: string,
        confirmText: string,
        type: Dialog['type'] = 'danger',
    ) => open({ title, message, confirmText, type })

    const showError = (title: string, message: string) =>
        open({ title, message, type: 'danger', confirmText: '' })

    return { dialog, confirm, showError, answer }
}
