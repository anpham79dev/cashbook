// open state of a modal plus the row it works on
export function useModal<T = null>(initial: T = null as T) {
    const modal = shallowReactive({
        isOpen: false,
        data: initial,
        open: (data: T = initial) => {
            modal.data = data
            modal.isOpen = true
        },
    })
    return modal
}
