const pad = (value: number) => String(value).padStart(2, '0')

export const toDay = (date: Date) =>
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

export const toMoment = (date: Date) =>
    `${toDay(date)}T${pad(date.getHours())}:${pad(date.getMinutes())}`

export const today = () => toDay(new Date())

export const now = () => toMoment(new Date())

export const dayOf = (moment: string) => moment.slice(0, 10)

export const endOfDay = (day: string) => `${day}T23:59`

// noon avoids daylight saving edges
export const parseDay = (day: string) => new Date(`${day}T12:00`)

export function addDays(day: string, amount: number) {
    const date = parseDay(day)
    date.setDate(date.getDate() + amount)
    return toDay(date)
}

export const daysBetween = (from: string, to: string) =>
    Math.round((parseDay(to).getTime() - parseDay(from).getTime()) / 86_400_000)

export function daysInRange(from: string, to: string) {
    const days: string[] = []
    for (let day = from; day <= to; day = addDays(day, 1)) days.push(day)
    return days
}

export const monthOf = (day: string) => day.slice(0, 7)

export function addMonths(month: string, amount: number) {
    const date = parseDay(`${month}-01`)
    date.setMonth(date.getMonth() + amount)
    return monthOf(toDay(date))
}

export function monthRange(month: string): [string, string] {
    return [`${month}-01`, addDays(`${addMonths(month, 1)}-01`, -1)]
}

export const formatDay = (day: string) =>
    `${day.slice(8, 10)}/${day.slice(5, 7)}/${day.slice(0, 4)}`

export const formatDayMonth = (day: string) => formatDay(day).slice(0, 5)

export const formatMoment = (moment: string) =>
    `${moment.slice(11, 16)} ${formatDay(dayOf(moment))}`

export const formatWeekday = (day: string, withDate = false) =>
    parseDay(day).toLocaleDateString('vi-VN', { weekday: 'long' }) +
    (withDate ? `, ${formatDay(day)}` : '')

export const WEEKDAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']

// calendar cells from Monday, padded with the days of the neighbour months
export function monthGrid(month: string) {
    const [first, last] = monthRange(month)
    const lead = (parseDay(first).getDay() + 6) % 7
    const trail = (7 - ((lead + Number(last.slice(8))) % 7)) % 7
    return daysInRange(addDays(first, -lead), addDays(last, trail)).map((date) => ({
        date,
        day: Number(date.slice(8)),
        inMonth: monthOf(date) === month,
    }))
}
