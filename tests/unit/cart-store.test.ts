import { beforeEach, describe, expect, it } from 'vitest';
import { cartCount, MAX_QTY, useCartStore } from '@/stores/cart-store';

describe('cart store', () => {
  beforeEach(() => useCartStore.setState({ lines: [], couponCode: null }));

  it('merges repeated adds of the same variant', () => {
    const { add } = useCartStore.getState();
    add('v1', 2);
    add('v1', 3);
    add('v2', 1);
    expect(useCartStore.getState().lines).toEqual([{ variantId: 'v1', quantity: 5 }, { variantId: 'v2', quantity: 1 }]);
    expect(cartCount(useCartStore.getState().lines)).toBe(6);
  });

  it(`caps quantity at ${MAX_QTY}`, () => {
    useCartStore.getState().add('v1', 40);
    useCartStore.getState().add('v1', 40);
    expect(useCartStore.getState().lines[0]!.quantity).toBe(MAX_QTY);
  });

  it('removes a line when quantity is set to 0', () => {
    useCartStore.getState().add('v1', 2);
    useCartStore.getState().setQuantity('v1', 0);
    expect(useCartStore.getState().lines).toEqual([]);
  });

  it('never stores prices — only ids and quantities', () => {
    useCartStore.getState().add('v1', 1);
    expect(Object.keys(useCartStore.getState().lines[0]!).sort()).toEqual(['quantity', 'variantId']);
  });

  it('clear() empties lines and coupon', () => {
    useCartStore.setState({ lines: [{ variantId: 'v', quantity: 1 }], couponCode: 'X' });
    useCartStore.getState().clear();
    expect(useCartStore.getState()).toMatchObject({ lines: [], couponCode: null });
  });
});
