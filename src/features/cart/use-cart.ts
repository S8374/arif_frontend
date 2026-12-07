'use client';

import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api } from '@/lib/api/client';
import { errorMessage } from '@/lib/api/errors';
import { useAuthStore } from '@/stores/auth-store';
import { useCartStore } from '@/stores/cart-store';
import type { Quote } from '@/types/api';

/** Mirrors a change to the signed-in customer's server cart (best-effort). */
function syncServer(variantId: string, quantity: number) {
  const { user } = useAuthStore.getState();
  if (user?.customerId) void api.put('/cart/items', { variantId, quantity }).catch(() => undefined);
}

export function useCartActions() {
  const store = useCartStore();
  return {
    add(variantId: string, quantity = 1, opts: { open?: boolean } = { open: true }) {
      store.add(variantId, quantity);
      const q = useCartStore.getState().lines.find((l) => l.variantId === variantId)?.quantity ?? quantity;
      syncServer(variantId, q);
      if (opts.open) store.setOpen(true);
    },
    setQuantity(variantId: string, quantity: number) {
      store.setQuantity(variantId, quantity);
      syncServer(variantId, Math.max(0, quantity));
    },
    remove(variantId: string) {
      store.remove(variantId);
      syncServer(variantId, 0);
    },
  };
}

/** Live, server-priced view of the cart. */
export function useCartQuote(opts: { district?: string | null; shippingMethodId?: string | null } = {}) {
  const lines = useCartStore((s) => s.lines);
  const couponCode = useCartStore((s) => s.couponCode);
  return useQuery({
    queryKey: ['quote', lines, couponCode, opts.district ?? null, opts.shippingMethodId ?? null],
    queryFn: () => api.post<Quote>('/orders/quote', { items: lines, couponCode, district: opts.district || null, shippingMethodId: opts.shippingMethodId || null }),
    enabled: lines.length > 0,
    placeholderData: (prev) => prev,
    staleTime: 15_000,
  });
}

/** After sign-in: merge the guest cart into the account cart and adopt the result. */
export async function mergeCartAfterLogin() {
  const { lines, replace } = useCartStore.getState();
  try {
    const quote = await api.post<Quote>('/cart/merge', { items: lines });
    replace(quote.lines.map((l) => ({ variantId: l.variantId, quantity: l.quantity })));
  } catch (e) {
    toast.error(errorMessage(e, 'Could not sync your cart'));
  }
}
