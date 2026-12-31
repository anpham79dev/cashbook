<script setup lang="ts">
import type { Wallet } from '#shared/types'
import { WALLET_TYPES } from '~/domain/labels'
import { balanceOf } from '~/domain/ledger'

const props = defineProps<{ wallet: Wallet }>()
const emit = defineEmits<{ edit: []; adjust: []; delete: [] }>()
const { book } = useBook()

const balance = computed(() => balanceOf(book.value, props.wallet))
const hasChip = computed(() => props.wallet.type === 'bank' || props.wallet.type === 'credit_card')

const menu = computed(() => [
    { label: 'Sao kê', icon: 'statement' as const, to: `/wallets/${props.wallet.id}` },
    { label: 'Sửa ví', icon: 'edit' as const, action: () => emit('edit') },
    { label: 'Điều chỉnh số dư', icon: 'calculator' as const, action: () => emit('adjust') },
    { label: 'Xoá ví', icon: 'trash' as const, isDanger: true, action: () => emit('delete') },
])
</script>

<template>
    <article
        class="wallet-card"
        :style="{ '--wallet-color': wallet.color }"
    >
        <div class="wallet-card__bg" />
        <div class="wallet-card__top">
            <div
                v-if="hasChip"
                class="wallet-card__chip"
            />
            <span class="wallet-card__type">{{ WALLET_TYPES[wallet.type] }}</span>
        </div>
        <div class="wallet-card__balance">
            {{ formatMoney(balance) }}
            <span
                v-if="balance < 0"
                class="wallet-card__debt"
            >
                Đang nợ
            </span>
        </div>
        <div class="wallet-card__bottom">
            <div class="wallet-card__field">
                <div class="wallet-card__label">Tên ví</div>
                <div class="wallet-card__value">{{ wallet.name }}</div>
            </div>
            <BaseMenu
                :items="menu"
                :label="`Thao tác ví ${wallet.name}`"
                toggleClass="wallet-card__menu"
            />
        </div>
    </article>
</template>

<style scoped lang="scss">
.wallet-card {
    position: relative;
    aspect-ratio: 1.586;
    padding: 0.875rem 1rem;
    border-radius: 12px;
    color: #fff;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    background: linear-gradient(
        135deg,
        color-mix(in srgb, var(--wallet-color) 45%, #0f1729),
        color-mix(in srgb, var(--wallet-color) 85%, #0f1729)
    );
    box-shadow: 0 8px 24px rgb(0 0 0 / 0.15);
    transition: transform 0.2s ease;

    &:hover {
        transform: translateY(-2px);
        z-index: 2;
    }

    &:has(.dropdown-menu.show) {
        z-index: 3;
    }

    &:hover .wallet-card__chip::after {
        animation: chip-shine 0.8s ease;
    }

    &__bg {
        position: absolute;
        inset: 0;
        border-radius: inherit;
        overflow: hidden;
        pointer-events: none;

        &::before {
            content: '';
            position: absolute;
            width: 62%;
            aspect-ratio: 1;
            right: -6%;
            bottom: -10%;
            background: url('/wallet-card-shiba.svg') center / contain no-repeat;
            mix-blend-mode: overlay;
            opacity: 0.45;
        }

        &::after {
            content: '';
            position: absolute;
            width: 50%;
            aspect-ratio: 1;
            bottom: -35%;
            left: -10%;
            border-radius: 50%;
            background: rgb(255 255 255 / 0.08);
        }
    }

    > :not(.wallet-card__bg) {
        position: relative;
        z-index: 1;
    }

    &__top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.75rem;
    }

    &__chip {
        --chip-line: rgb(90 60 0 / 0.35);

        position: relative;
        width: 34px;
        height: 26px;
        border-radius: 6px;
        overflow: hidden;
        background:
            linear-gradient(
                90deg,
                transparent 30%,
                var(--chip-line) 30% 33%,
                transparent 33% 67%,
                var(--chip-line) 67% 70%,
                transparent 70%
            ),
            linear-gradient(
                0deg,
                transparent 32%,
                var(--chip-line) 32% 36%,
                transparent 36% 64%,
                var(--chip-line) 64% 68%,
                transparent 68%
            ),
            linear-gradient(135deg, #fdf0b8 0%, #e8c45a 35%, #b88d2c 65%, #f2d47a 100%);
        box-shadow:
            inset 0 0 0 1px rgb(90 60 0 / 0.3),
            0 1px 3px rgb(0 0 0 / 0.3);

        &::before {
            content: '';
            position: absolute;
            inset: 32% 30%;
            border: 1px solid var(--chip-line);
            border-radius: 3px;
        }

        &::after {
            content: '';
            position: absolute;
            inset: 0;
            background: linear-gradient(
                110deg,
                transparent 30%,
                rgb(255 255 255 / 0.7) 50%,
                transparent 70%
            );
            transform: translateX(-100%);
        }
    }

    &__type {
        margin-left: auto;
        font-size: 0.95rem;
        font-weight: 800;
        font-style: italic;
        letter-spacing: 0.02em;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    &__balance {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 0.5rem;
        font-size: 1.15rem;
        font-weight: 600;
        letter-spacing: 0.04em;
        font-variant-numeric: tabular-nums;
    }

    &__debt {
        font-size: 0.75rem;
        font-weight: 600;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        padding: 0.15rem 0.45rem;
        border-radius: 999px;
        background: rgb(255 255 255 / 0.22);
    }

    &__bottom {
        display: flex;
        align-items: flex-end;
        justify-content: space-between;
        gap: 1rem;
    }

    :deep(.wallet-card__menu) {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 36px;
        height: 36px;
        padding: 0;
        border: 0;
        border-radius: 8px;
        color: inherit;
        background: rgb(255 255 255 / 0.15);
        transition: background 0.15s ease;

        &:hover,
        &[aria-expanded='true'] {
            background: rgb(255 255 255 / 0.3);
        }
    }

    &__field {
        min-width: 0;
    }

    &__label {
        font-size: 0.75rem;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        opacity: 0.7;
    }

    &__value {
        font-size: 0.875rem;
        font-weight: 600;
        text-transform: uppercase;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }
}

@keyframes chip-shine {
    to {
        transform: translateX(100%);
    }
}

@media (prefers-reduced-motion: reduce) {
    .wallet-card:hover .wallet-card__chip::after {
        animation: none;
    }
}
</style>
