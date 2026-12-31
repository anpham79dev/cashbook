import type { Book } from '#shared/types'

interface Options<T> {
    show: Ref<boolean>
    // fields that show their own error
    fields: string[]
    initial: () => T
    save: (draft: Book, form: T) => unknown
    done: string
    // gets what save returned, e.g. the new id
    onSaved?: (result: unknown) => void
}

// form inside a modal: reset on open, closed after a successful save
export function useFormModal<T extends object>(options: Options<T>) {
    const { errors, formError, isSaving, clearErrors, run } = useAction(options.fields)
    const form = ref(options.initial()) as Ref<T>

    watch(options.show, (open) => {
        if (!open) return
        form.value = options.initial()
        clearErrors()
    })

    async function submit() {
        const input = { ...form.value }
        let result: unknown
        const change = (draft: Book) => {
            result = options.save(draft, input)
        }
        if (!(await run(change, options.done))) return
        options.show.value = false
        options.onSaved?.(result)
    }

    return { form, errors, formError, isSaving, submit }
}
