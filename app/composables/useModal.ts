// open state of a form modal plus the row being edited
export function useModal<T>() {
    const isOpen = ref(false)
    const data = shallowRef<T | null>(null)

    function open(row: T | null = null) {
        data.value = row
        isOpen.value = true
    }

    return reactive({ isOpen, data, open })
}
