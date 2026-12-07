'use client';

import Image from 'next/image';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatMoney } from '@/lib/format';
import { useCartStore } from '@/stores/cart-store';
import type { Quote } from '@/types/api';

export function CouponField({ quote }: { quote?: Quote }) {
  const code = useCartStore((s) => s.couponCode);
  const setCoupon = useCartStore((s) => s.setCoupon);
  const [value, setValue] = useState(code ?? '');
  if (quote?.coupon) {
    return (
      <div className="flex items-center justify-between rounded-md bg-muted px-3 py-2 text-sm">
        <span>
          Coupon <strong>{quote.coupon.code}</strong> applied
        </span>
        <button type="button" className="text-xs underline" onClick={() => { setCoupon(null); setValue(''); }}>
          Remove
        </button>
      </div>
    );
  }
  return (
    <div className="space-y-1.5">
      <div className="flex gap-2">
        <Input
          value={value}
          onChange={(e) => setValue(e.target.value.toUpperCase())}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              setCoupon(value.trim() || null);
            }
          }}
          placeholder="Coupon code"
          aria-label="Coupon code"
          className="h-9"
        />
        <Button type="button" variant="outline" className="h-9" onClick={() => setCoupon(value.trim() || null)}>
          Apply
        </Button>
      </div>
      {code && quote?.couponError && <p className="text-xs text-destructive">{quote.couponError}</p>}
    </div>
  );
}

export function SummaryTotals({ quote, showShipping = true }: { quote: Quote; showShipping?: boolean }) {
  const row = (label: string, value: string, strong = false) => (
    <div className={`flex justify-between ${strong ? 'text-base font-semibold' : 'text-sm'}`}>
      <span className={strong ? '' : 'text-muted-foreground'}>{label}</span>
      <span className="tabular-nums">{value}</span>
    </div>
  );
  return (
    <div className="space-y-2">
      {row('Subtotal', formatMoney(quote.subtotal))}
      {Number(quote.discountTotal) > 0 && row('Discount', `−${formatMoney(quote.discountTotal)}`)}
      {showShipping && row('Delivery', quote.shippingMethod ? (Number(quote.shippingFee) === 0 ? 'Free' : formatMoney(quote.shippingFee)) : 'Calculated at checkout')}
      {Number(quote.taxTotal) > 0 && row(quote.taxInclusive ? 'Includes VAT' : 'VAT', formatMoney(quote.taxTotal, { decimals: true }))}
      <div className="border-t pt-2">{row('Total', formatMoney(quote.grandTotal), true)}</div>
    </div>
  );
}

export function SummaryLines({ quote }: { quote: Quote }) {
  return (
    <ul className="divide-y">
      {quote.lines.map((l) => (
        <li key={l.variantId} className="flex gap-3 py-3">
          <div className="relative aspect-[4/5] w-14 shrink-0 overflow-hidden rounded bg-muted">
            {l.imageUrl && <Image src={l.imageUrl} alt="" fill sizes="56px" className="object-cover" />}
            <span className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-foreground text-[10px] text-background">{l.quantity}</span>
          </div>
          <div className="flex-1 text-sm">
            <p className="leading-tight">{l.productName}</p>
            <p className="text-xs text-muted-foreground">{l.variantName}</p>
          </div>
          <p className="text-sm tabular-nums">{formatMoney(l.lineSubtotal)}</p>
        </li>
      ))}
    </ul>
  );
}
