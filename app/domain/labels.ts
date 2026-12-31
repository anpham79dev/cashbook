import type {
    CategoryType,
    DebtDirection,
    TransactionType,
    WalletType,
} from '../../shared/types.ts'

export const WALLET_TYPES: Record<WalletType, string> = {
    cash: 'Tiền mặt',
    bank: 'Ngân hàng',
    e_wallet: 'Ví điện tử',
    credit_card: 'Thẻ tín dụng',
    savings: 'Tiết kiệm',
}

export const CATEGORY_TYPES: Record<CategoryType, string> = { expense: 'Chi', income: 'Thu' }

export const TRANSACTION_TYPES: Record<TransactionType, string> = {
    expense: 'Chi',
    income: 'Thu',
    transfer: 'Chuyển tiền',
    adjustment: 'Điều chỉnh số dư',
    debt: 'Vay / cho vay',
}

export const DEBT_DIRECTIONS: Record<DebtDirection, string> = { lend: 'Cho vay', borrow: 'Đi vay' }
