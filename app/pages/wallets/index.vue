<script setup lang="ts">
import type { Wallet } from '#shared/types'
import { alive } from '~/domain/base'
import { balanceOf } from '~/domain/ledger'
import { WALLET_TYPES } from '~/domain/labels'
import { deleteWallet } from '~/domain/wallets'

const { book } = useBook()
const { runConfirmed } = useAction()
const form = useModal<Wallet>()
const adjust = useModal<Wallet>()
const transfer = useModal<Wallet>()

const rows = computed(() =>
    alive(book.value.wallets).map((wallet) => ({ wallet, balance: balanceOf(book.value, wallet) })),
)

const remove = (wallet: Wallet) =>
    runConfirmed(`Xoá ví ${wallet.name}?`, (draft) => deleteWallet(draft, wallet.id))
</script>

<template>
    <div class="row between">
        <h1>Ví</h1>
        <div class="row">
            <button
                class="btn"
                :disabled="rows.length < 2"
                @click="transfer.open()"
            >
                ⇄ Chuyển tiền
            </button>
            <button
                class="btn primary"
                @click="form.open()"
            >
                + Thêm ví
            </button>
        </div>
    </div>

    <p
        v-if="!rows.length"
        class="card muted"
    >
        Chưa có ví nào.
    </p>
    <div class="grid">
        <div
            v-for="{ wallet, balance } in rows"
            :key="wallet.id"
            class="wallet-card"
            :style="{ background: `linear-gradient(135deg, #1b2434, ${wallet.color})` }"
        >
            <div class="row between">
                <span>{{ WALLET_TYPES[wallet.type] }}</span>
                <b v-if="balance < 0">Đang nợ</b>
            </div>
            <div class="big">{{ formatMoney(balance) }}</div>
            <div>
                <b>{{ wallet.name }}</b>
            </div>
            <div class="row">
                <NuxtLink
                    class="btn small"
                    :to="`/wallets/${wallet.id}`"
                >
                    Sao kê
                </NuxtLink>
                <button
                    class="btn small"
                    @click="adjust.open(wallet)"
                >
                    Điều chỉnh
                </button>
                <button
                    class="btn small"
                    @click="form.open(wallet)"
                >
                    Sửa
                </button>
                <button
                    class="btn small"
                    @click="remove(wallet)"
                >
                    Xoá
                </button>
            </div>
        </div>
    </div>

    <AppModal
        v-model="form.isOpen"
        :title="form.data ? 'Sửa ví' : 'Thêm ví'"
    >
        <WalletForm
            :wallet="form.data"
            @saved="form.isOpen = false"
        />
    </AppModal>
    <AppModal
        v-model="adjust.isOpen"
        title="Điều chỉnh số dư"
    >
        <AdjustForm
            :wallet="adjust.data!"
            @saved="adjust.isOpen = false"
        />
    </AppModal>
    <AppModal
        v-model="transfer.isOpen"
        title="Chuyển tiền"
    >
        <TransferForm @saved="transfer.isOpen = false" />
    </AppModal>
</template>
