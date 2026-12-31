<script setup lang="ts">
import type { Wallet } from '#shared/types'
import { alive } from '~/domain/base'
import { deleteWallet } from '~/domain/wallets'

const { book } = useBook()
const { runConfirmed } = useAction()
const formModal = useModal<Wallet | null>(null)
const adjustModal = useModal<Wallet | null>(null)
const transferModal = useModal()

const wallets = computed(() => alive(book.value.wallets))

const confirmDelete = (wallet: Wallet) =>
    runConfirmed(
        {
            title: 'Xoá ví?',
            message: `"${wallet.name}" sẽ bị xoá. Các giao dịch cũ vẫn được giữ trong báo cáo.`,
            confirmText: 'Xoá',
        },
        (draft) => deleteWallet(draft, wallet.id),
        'Đã xoá ví.',
    )
</script>

<template>
    <LayoutPage
        title="Tài khoản & ví"
        icon="wallet"
        description="Mỗi nơi giữ tiền là một ví. Số dư cập nhật theo từng giao dịch."
    >
        <template #actions>
            <BaseButton
                title="Chuyển tiền"
                icon="transfer"
                variant="outline-secondary"
                :disabled="wallets.length < 2"
                @click="transferModal.open()"
            />
            <BaseButton
                title="Thêm ví"
                icon="plus"
                @click="formModal.open()"
            />
        </template>

        <div
            v-if="!wallets.length"
            class="card"
        >
            <BaseEmpty
                icon="wallet"
                title="Chưa có ví nào"
                description="Thêm các nơi đang giữ tiền và nhập số dư hiện có của từng ví."
            >
                <BaseButton
                    title="Thêm ví"
                    icon="plus"
                    @click="formModal.open()"
                />
            </BaseEmpty>
        </div>
        <div
            v-else
            class="row row-cards"
        >
            <div
                v-for="wallet in wallets"
                :key="wallet.id"
                class="col-sm-6 col-lg-4 col-xl-3"
            >
                <WalletCard
                    :wallet="wallet"
                    @edit="formModal.open(wallet)"
                    @adjust="adjustModal.open(wallet)"
                    @delete="confirmDelete(wallet)"
                />
            </div>
        </div>

        <WalletFormModal
            v-model="formModal.isOpen"
            :wallet="formModal.data"
        />
        <WalletAdjustModal
            v-model="adjustModal.isOpen"
            :wallet="adjustModal.data"
        />
        <WalletTransferModal v-model="transferModal.isOpen" />
    </LayoutPage>
</template>
