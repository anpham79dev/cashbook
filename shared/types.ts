export type WalletType = 'cash' | 'bank' | 'e_wallet' | 'credit_card' | 'savings'
export type CategoryType = 'income' | 'expense'
export type TransactionType = 'income' | 'expense' | 'transfer' | 'adjustment' | 'debt'
export type DebtDirection = 'lend' | 'borrow'

// Dates are local strings: day "YYYY-MM-DD", moment "YYYY-MM-DDTHH:mm"
export interface Wallet {
    id: number
    name: string
    type: WalletType
    openingBalance: number
    color: string
    createdAt: string
    deletedAt: string | null
}

export interface Category {
    id: number
    name: string
    type: CategoryType
    deletedAt: string | null
}

export interface Transaction {
    id: number
    type: TransactionType
    walletId: number
    toWalletId: number | null
    categoryId: number | null
    debtId: number | null
    // signed for adjustment and debt, positive otherwise
    amount: number
    note: string
    occurredAt: string
}

export interface Budget {
    cycleStart: string
    // null = limit for the whole cycle
    categoryId: number | null
    amount: number
}

export interface Goal {
    id: number
    name: string
    walletId: number
    targetAmount: number
    targetDate: string | null
    achievedAt: string | null
}

export interface Debt {
    id: number
    direction: DebtDirection
    person: string
    principal: number
    dueDate: string | null
    note: string
    settledAt: string | null
}

export interface Reopening {
    reason: string
    at: string
}

export interface Period {
    date: string
    closed: boolean
    reopenings: Reopening[]
}

export interface LogEntry {
    id: number
    at: string
    action: string
    detail: string
}

export interface Book {
    // bumped on every save, rejects stale writes
    revision: number
    nextId: number
    cycleDay: number
    wallets: Wallet[]
    categories: Category[]
    transactions: Transaction[]
    budgets: Budget[]
    goals: Goal[]
    debts: Debt[]
    periods: Period[]
    logs: LogEntry[]
}

export interface SessionUser {
    id: number
    username: string
}
