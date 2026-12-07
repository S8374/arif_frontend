'use client';

import Link from 'next/link';
import { Heart, ShoppingBag, User } from 'lucide-react';
import { cartCount, useCartStore } from '@/stores/cart-store';
import { useAuthStore } from '@/stores/auth-store';
import { CartDrawer } from '@/features/cart/cart-drawer';
import { useHydrated } from '@/hooks/use-hydrated';

export function HeaderActions() {
  const lines = useCartStore((s) => s.lines);
  const setOpen = useCartStore((s) => s.setOpen);
  const user = useAuthStore((s) => s.user);
  // Cart is persisted in localStorage; render the badge only after hydration.
  const mounted = useHydrated();
  const count = mounted ? cartCount(lines) : 0;

  const icon = 'grid size-8 sm:size-10 place-items-center rounded-full text-foreground/80 transition hover:bg-primary/8 hover:text-primary';
  return (
    <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-1.5 md:ml-0">
      <Link href={user?.customerId ? '/account' : '/login'} className="hidden sm:inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium text-foreground/80 transition hover:bg-primary/8 hover:text-primary" aria-label={user ? 'My account' : 'Sign in'}>
        <User className="size-4" strokeWidth={1.75} />
        <span className="hidden xl:inline">{user ? 'Account' : 'Sign in'}</span>
      </Link>
      <Link href={user?.customerId ? '/account' : '/login'} className={`${icon} sm:hidden`} aria-label={user ? 'My account' : 'Sign in'}>
        <User className="size-[18px]" strokeWidth={1.6} />
      </Link>
      <Link href="/account/wishlist" className={`${icon} hidden sm:grid`} aria-label="Wishlist" title="Wishlist">
        <Heart className="size-5" strokeWidth={1.6} />
      </Link>
      <button type="button" className="relative inline-flex h-8 sm:h-10 items-center gap-1.5 sm:gap-2 rounded-full border border-border/80 bg-secondary/60 px-2 sm:px-3.5 text-sm font-medium text-foreground transition hover:border-primary/30 hover:bg-primary/8 hover:text-primary" onClick={() => setOpen(true)} aria-label={`Cart, ${count} items`}>
        <ShoppingBag className="size-4 sm:size-[18px]" strokeWidth={1.7} />
        <span className="hidden sm:inline text-xs font-semibold tracking-wide">Bag</span>
        <span className="grid min-w-[18px] h-[18px] sm:min-w-5 sm:h-5 place-items-center rounded-full bg-primary px-1 text-[10px] sm:text-[11px] font-semibold leading-none text-primary-foreground">
          {count}
        </span>
      </button>
      <CartDrawer />
    </div>
  );
}
