'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * Cart lines hold only variant ids and quantities — never prices. Every view
 * re-prices through the API, so stale or tampered prices are impossible.
 * Persisted locally for guests; mirrored to the account cart when signed in.
 */
export interface CartLine {
  variantId: string;
  quantity: number;
}

interface CartState {
  lines: CartLine[];
  couponCode: string | null;
  isOpen: boolean;
  add: (variantId: string, quantity: number) => void;
  setQuantity: (variantId: string, quantity: number) => void;
  remove: (variantId: string) => void;
  replace: (lines: CartLine[]) => void;
  clear: () => void;
  setCoupon: (code: string | null) => void;
  setOpen: (open: boolean) => void;
}

export const MAX_QTY = 50;

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      couponCode: null,
      isOpen: false,
      add: (variantId, quantity) =>
        set((s) => {
          const existing = s.lines.find((l) => l.variantId === variantId);
          const lines = existing
            ? s.lines.map((l) => (l.variantId === variantId ? { ...l, quantity: Math.min(MAX_QTY, l.quantity + quantity) } : l))
            : [...s.lines, { variantId, quantity: Math.min(MAX_QTY, quantity) }];
          return { lines };
        }),
      setQuantity: (variantId, quantity) =>
        set((s) => ({ lines: quantity <= 0 ? s.lines.filter((l) => l.variantId !== variantId) : s.lines.map((l) => (l.variantId === variantId ? { ...l, quantity: Math.min(MAX_QTY, quantity) } : l)) })),
      remove: (variantId) => set((s) => ({ lines: s.lines.filter((l) => l.variantId !== variantId) })),
      replace: (lines) => set({ lines }),
      clear: () => set({ lines: [], couponCode: null }),
      setCoupon: (couponCode) => set({ couponCode }),
      setOpen: (isOpen) => set({ isOpen }),
    }),
    { name: 'cart', version: 1, partialize: (s) => ({ lines: s.lines, couponCode: s.couponCode }) },
  ),
);

export const cartCount = (lines: CartLine[]) => lines.reduce((n, l) => n + l.quantity, 0);
