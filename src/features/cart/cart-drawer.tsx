'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { buttonVariants } from '@/components/ui/button';
import { formatMoney } from '@/lib/format';
import { cn } from '@/lib/utils';
import { useCartStore } from '@/stores/cart-store';
import { useCartActions, useCartQuote } from './use-cart';

export function CartDrawer() {
  const isOpen = useCartStore((s) => s.isOpen);
  const setOpen = useCartStore((s) => s.setOpen);
  const lines = useCartStore((s) => s.lines);
  const { data: quote, isLoading } = useCartQuote();
  const actions = useCartActions();

  return (
    <Sheet open={isOpen} onOpenChange={setOpen}>
      <SheetContent side="right" className="flex w-full flex-col sm:max-w-md">
        <SheetHeader className="border-b">
          <SheetTitle>Your bag</SheetTitle>
        </SheetHeader>
        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
            <ShoppingBag className="size-8 text-muted-foreground" strokeWidth={1.5} />
            <p className="text-sm text-muted-foreground">Your bag is empty.</p>
            <Link href="/shop" onClick={() => setOpen(false)} className={buttonVariants({ variant: 'outline' })}>
              Continue shopping
            </Link>
          </div>
        ) : (
          <>
            <div className="flex-1 divide-y overflow-y-auto px-4">
              {isLoading && !quote && <p className="py-6 text-sm text-muted-foreground">Loading…</p>}
              {quote?.lines.map((l) => {
                const problem = quote.problems.find((p) => p.variantId === l.variantId);
                return (
                  <div key={l.variantId} className="flex gap-3 py-4">
                    <Link href={`/product/${l.productSlug}`} onClick={() => setOpen(false)} className="relative aspect-[4/5] w-20 shrink-0 overflow-hidden rounded bg-muted">
                      {l.imageUrl && <Image src={l.imageUrl} alt={l.productName} fill sizes="80px" className="object-cover" />}
                    </Link>
                    <div className="flex flex-1 flex-col gap-1">
                      <div className="flex justify-between gap-2">
                        <p className="text-sm leading-tight">{l.productName}</p>
                        <button type="button" onClick={() => actions.remove(l.variantId)} aria-label={`Remove ${l.productName}`} className="text-muted-foreground hover:text-foreground">
                          <X className="size-4" />
                        </button>
                      </div>
                      <p className="text-xs text-muted-foreground">{l.variantName}</p>
                      {problem && <p className="text-xs text-destructive">{problem.reason === 'INSUFFICIENT_STOCK' ? `Only ${problem.available} left` : 'Unavailable'}</p>}
                      <div className="mt-auto flex items-center justify-between">
                        <QtyStepper value={l.quantity} max={Math.max(1, l.available)} onChange={(q) => actions.setQuantity(l.variantId, q)} />
                        <span className="text-sm tabular-nums">{formatMoney(l.lineSubtotal)}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <SheetFooter className="border-t">
              <div className="flex justify-between text-sm">
                <span>Subtotal</span>
                <span className="font-medium tabular-nums">{quote ? formatMoney(quote.subtotal) : '—'}</span>
              </div>
              <p className="text-xs text-muted-foreground">Delivery and discounts are calculated at checkout.</p>
              <Link href="/checkout" onClick={() => setOpen(false)} className={cn(buttonVariants({ size: 'lg' }), 'h-11 w-full')}>
                Checkout
              </Link>
              <Link href="/cart" onClick={() => setOpen(false)} className={cn(buttonVariants({ variant: 'outline', size: 'lg' }), 'h-11 w-full')}>
                View bag
              </Link>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

export function QtyStepper({ value, max, onChange }: { value: number; max: number; onChange: (v: number) => void }) {
  return (
    <div className="inline-flex h-8 items-center rounded-md border">
      <button type="button" className="grid h-full w-8 place-items-center disabled:opacity-40" onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="Decrease quantity">
        <Minus className="size-3.5" />
      </button>
      <span className="w-8 text-center text-sm tabular-nums" aria-live="polite">
        {value}
      </span>
      <button type="button" className="grid h-full w-8 place-items-center disabled:opacity-40" onClick={() => onChange(value + 1)} disabled={value >= Math.min(max, 50)} aria-label="Increase quantity">
        <Plus className="size-3.5" />
      </button>
    </div>
  );
}
