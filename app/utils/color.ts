export const WALLET_COLORS = [
    { name: 'Xanh dương', hex: '#206bc4' },
    { name: 'Xanh ngọc', hex: '#0ca678' },
    { name: 'Tím', hex: '#ae3ec9' },
    { name: 'Hồng', hex: '#d6336c' },
    { name: 'Cam', hex: '#f76707' },
    { name: 'Đỏ đô', hex: '#91121c' },
    { name: 'Chàm', hex: '#4263eb' },
    { name: 'Xám', hex: '#667382' },
]

export const INCOME_COLOR = '#2fb344'
export const EXPENSE_COLOR = '#d63939'
export const PACE_COLOR = '#f59f00'

const PRIMARY_RGB = '32, 107, 196'
const SHADES = [1, 0.8, 0.64, 0.5, 0.38, 0.28]

export const primaryAlpha = (alpha: number) => `rgba(${PRIMARY_RGB}, ${alpha})`

// category charts use tints of one color, darkest for the biggest share
export const shadeAt = (index: number) => primaryAlpha(SHADES[Math.min(index, SHADES.length - 1)]!)
