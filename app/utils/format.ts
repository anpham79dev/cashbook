const formatter = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 })
const shortFormatter = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 })

const signOf = (value: number, signed: boolean) =>
    value < 0 ? '−' : signed && value > 0 ? '+' : ''

export const formatNumber = (value: number, signed = false) =>
    signOf(value, signed) + formatter.format(Math.abs(value))

export const formatMoney = (value: number, signed = false) => `${formatNumber(value, signed)} ₫`

export const formatPercent = (value: number) => `${formatNumber(Math.round(value))}%`

// 1,5tr / 2tỷ instead of 1.500.000
export function formatCompactMoney(value: number) {
    const abs = Math.abs(value)
    const short = (unit: number, suffix: string) =>
        signOf(value, false) + shortFormatter.format(abs / unit) + suffix
    if (abs >= 1_000_000_000) return short(1_000_000_000, 'tỷ')
    if (abs >= 1_000_000) return short(1_000_000, 'tr')
    if (abs >= 1_000) return short(1_000, 'k')
    return formatNumber(value)
}

export const amountClass = (value: number) =>
    value === 0 ? '' : value > 0 ? 'text-green' : 'text-red'
