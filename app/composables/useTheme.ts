import { useColorMode } from '@vueuse/core'

const mode = useColorMode({ attribute: 'data-bs-theme', storageKey: 'cashbook-color-mode' })

export function useTheme() {
    const isDark = computed(() => mode.value === 'dark')
    const toggle = () => {
        mode.value = isDark.value ? 'light' : 'dark'
    }
    return { isDark, toggle }
}
