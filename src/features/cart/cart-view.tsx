'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ShoppingBag, X } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { EmptyState } from '@/components/shared/empty-state';
import { QtyStepper } from '@/features/cart/cart-drawer';
import { CouponField, SummaryTotals } from '@/features/cart/order-summary';
import { useCartActions, useCartQuote } from '@/features/cart/use-cart';
import { formatMoney } from '@/lib/format';
import { cn } from '@/lib/utils';
import { useCartStore } from '@/stores/cart-store';
import { useHydrated } from '@/hooks/use-hydrated';

export function CartView() {
  const lines = useCartStore((s) => s.lines);
  const { data: quote, isLoading, isError } = useCartQuote();
  const actions = useCartActions();
  const mounted = useHydrated();

  if (!mounted) return <div className="mx-auto max-w-6xl px-4 py-12"><div className="h-40 animate-pulse rounded-lg bg-muted" /></div>;
  if (!lines.length) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12">
        <EmptyState icon={ShoppingBag} title="Your bag is empty" description="Browse the collection and add something you love." action={<Link href="/shop" className={buttonVariants()}>Start shopping</Link>} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:py-12">
      <h1 className="mb-8 text-3xl font-semibold tracking-tight">Your bag</h1>
      <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
        <div className="divide-y border-y">
          {isLoading && !quote && <p className="py-8 text-sm text-muted-foreground">Loading your bag…</p>}
          {isError && <p className="py-8 text-sm text-destructive">We couldn’t load prices. Please refresh the page.</p>}
          {quote?.lines.map((l) => {
            const problem = quote.problems.find((p) => p.variantId === l.variantId);
            return (
              <div key={l.variantId} className="flex gap-4 py-5">
                <Link href={`/product/${l.productSlug}`} className="relative aspect-[4/5] w-24 shrink-0 overflow-hidden rounded bg-muted">
                  {l.imageUrl && <Image src={l.imageUrl} alt={l.productName} fill sizes="96px" className="object-cover" />}
                </Link>
                <div className="flex flex-1 flex-col gap-1">
                  <div className="flex justify-between gap-4">
                    <div>
                      <Link href={`/product/${l.productSlug}`} className="hover:underline">{l.productName}</Link>
                      <p className="text-sm text-muted-foreground">{l.variantName}</p>
                    </div>
                    <button type="button" onClick={() => actions.remove(l.variantId)} aria-label={`Remove ${l.productName}`} className="h-fit text-muted-foreground hover:text-foreground">
                      <X className="size-4" />
                    </button>
                  </div>
                  <p className="text-sm text-muted-foreground">{formatMoney(l.unitPrice)} each</p>
                  {problem && <p className="text-sm text-destructive">{problem.reason === 'INSUFFICIENT_STOCK' ? `Only ${problem.available} available — please reduce the quantity` : 'No longer available — please remove it'}</p>}
                  <div className="mt-auto flex items-center justify-between pt-2">
                    <QtyStepper value={l.quantity} max={Math.max(1, l.available)} onChange={(q) => actions.setQuantity(l.variantId, q)} />
                    <span className="tabular-nums">{formatMoney(l.lineSubtotal)}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <aside className="h-fit space-y-5 rounded-lg border p-5 lg:sticky lg:top-24">
          <h2 className="font-medium">Order summary</h2>
          <CouponField quote={quote} />
          {quote && <SummaryTotals quote={quote} showShipping={false} />}
          <Link href="/checkout" aria-disabled={!quote || quote.problems.length > 0} className={cn(buttonVariants({ size: 'lg' }), 'h-11 w-full', (!quote || quote.problems.length > 0) && 'pointer-events-none opacity-50')}>
            Checkout
          </Link>
          <p className="text-center text-xs text-muted-foreground">Delivery charge is added at checkout.</p>
        </aside>
      </div>
    </div>
  );
}
