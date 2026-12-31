import type { Book } from '#shared/types'

// one save action with its error message, used by every form and button
export function useAction() {
    const { mutate, isSaving } = useBook()
    const error = ref('')

    async function run(change: (draft: Book) => unknown) {
        error.value = ''
        try {
            await mutate(change)
            return true
        } catch (caught) {
            error.value = errorMessage(caught)
            return false
        }
    }

    async function runConfirmed(question: string, change: (draft: Book) => unknown) {
        if (!confirm(question)) return
        if (!(await run(change))) alert(error.value)
    }

    return { error, isSaving, run, runConfirmed }
}
