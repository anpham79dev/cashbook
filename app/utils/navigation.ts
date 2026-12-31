import type { IconName } from './icons'

interface NavLink {
    to: string
    label: string
    icon: IconName
}

export const NAV_LINKS: NavLink[] = [
    { to: '/', label: 'Thu chi', icon: 'cash' },
    { to: '/wallets', label: 'Ví', icon: 'wallet' },
    { to: '/budgets', label: 'Ngân sách', icon: 'budget' },
    { to: '/reports', label: 'Báo cáo', icon: 'chart' },
    { to: '/goals', label: 'Tiết kiệm', icon: 'goal' },
    { to: '/debts', label: 'Khoản nợ', icon: 'debt' },
    { to: '/categories', label: 'Danh mục', icon: 'category' },
    { to: '/logs', label: 'Nhật ký', icon: 'history' },
]

// phones show the first ones in the bottom bar, the rest under "Thêm"
export const BOTTOM_NAV_SIZE = 4
