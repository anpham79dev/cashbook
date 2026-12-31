export const formatNumber = (value: number) => value.toLocaleString('vi-VN')

export const formatMoney = (value: number) => `${formatNumber(value)} ₫`

export const formatSigned = (value: number) => (value > 0 ? '+' : '') + formatMoney(value)
