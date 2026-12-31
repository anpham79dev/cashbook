import { onKeyStroke } from '@vueuse/core'

// open modals in open order: Escape closes only the top one
const stack = reactive<symbol[]>([])

function lockPage() {
    const isLocked = stack.length > 0
    document.body.classList.toggle('modal-open', isLocked)
    // keeps focus inside the modals, which are teleported out of the app root
    document.getElementById('__nuxt')?.toggleAttribute('inert', isLocked)
}

export function useModalStack(show: Ref<boolean>, onEscape: () => void) {
    const id = Symbol('modal')
    let opener: HTMLElement | null = null

    function add() {
        opener = document.activeElement as HTMLElement | null
        stack.push(id)
        lockPage()
    }

    function remove() {
        const index = stack.indexOf(id)
        if (index === -1) return
        stack.splice(index, 1)
        lockPage()
        opener?.focus()
    }

    watch(show, (open) => (open ? add() : remove()), { immediate: true })
    onKeyStroke('Escape', () => stack.at(-1) === id && onEscape())
    onBeforeUnmount(remove)
}
