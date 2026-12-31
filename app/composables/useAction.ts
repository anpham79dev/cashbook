import type { Book } from '#shared/types'
import { FieldError } from '~/domain/base'

type Change = (draft: Book) => unknown

// one save with its errors: known fields get the message inline, anything else goes to formError
export function useAction(fields: string[] = []) {
    const { mutate, isSaving } = useBook()
    const { success } = useToast()
    const { confirm, showError } = useConfirm()
    const errors = ref<Record<string, string>>({})
    const formError = ref('')

    function clearErrors() {
        errors.value = {}
        formError.value = ''
    }

    function setError(error: unknown) {
        const message = errorMessage(error)
        const field = error instanceof FieldError ? error.field : ''
        if (fields.includes(field)) errors.value = { [field]: message }
        else formError.value = message
    }

    async function run(change: Change, done: string) {
        clearErrors()
        try {
            await mutate(change)
            success(done)
            return true
        } catch (error) {
            setError(error)
            return false
        }
    }

    // for buttons without a form to show the error in
    async function runOrAlert(change: Change, done: string) {
        const ok = await run(change, done)
        if (!ok) showError('Không thực hiện được', formError.value)
        return ok
    }

    async function runConfirmed(
        question: {
            title: string
            message: string
            confirmText: string
            type?: 'warning' | 'danger'
        },
        change: Change,
        done: string,
    ) {
        const { title, message, confirmText, type } = question
        if (await confirm(title, message, confirmText, type)) await runOrAlert(change, done)
    }

    return { errors, formError, isSaving, clearErrors, run, runOrAlert, runConfirmed }
}
