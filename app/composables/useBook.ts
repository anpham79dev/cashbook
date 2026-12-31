import type { Book } from '#shared/types'
import { applyChange, newBook } from '~/domain/book'

export const errorMessage = (error: unknown) => {
    const { data, message } = error as { data?: { message?: string }; message?: string }
    return data?.message ?? message ?? 'Có lỗi xảy ra.'
}

export function useBook() {
    const book = useState<Book>('book', newBook)
    const isLoaded = useState('book-loaded', () => false)
    const isSaving = useState('book-saving', () => false)

    async function reload() {
        const response = await $fetch<{ book: Book | null }>('/api/book')
        book.value = response.book ?? newBook()
        isLoaded.value = true
    }

    async function mutate(change: (draft: Book) => unknown) {
        if (isSaving.value) throw new Error('Đang lưu, vui lòng đợi.')
        isSaving.value = true
        try {
            const next = applyChange(toRaw(book.value), change)
            const { revision } = await $fetch<{ revision: number }>('/api/book', {
                method: 'PUT',
                body: next,
            })
            book.value = { ...next, revision }
        } catch (error) {
            // another tab saved first, or the session expired
            const status = (error as { statusCode?: number }).statusCode
            if (status === 409) await reload()
            if (status === 401) location.href = '/login'
            throw error
        } finally {
            isSaving.value = false
        }
    }

    return { book, isLoaded, isSaving, reload, mutate }
}
