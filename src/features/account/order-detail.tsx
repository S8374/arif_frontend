'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Fragment, useState } from 'react';
import { ConfirmButton } from '@/components/shared/confirm-button';
import { CheckCircle2, Circle } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { api } from '@/lib/api/client';
import { errorMessage } from '@/lib/api/errors';
import { formatDateTime, formatMoney, humanize } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { CustomerOrder, OrderStatus } from '@/types/api';
import { StatusBadge } from './order-status-badge';

const STEPS: OrderStatus[] = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED'];

export function OrderTimeline({ order }: { order: CustomerOrder }) {
  const terminal = ['CANCELLED', 'RETURNED', 'REFUNDED'].includes(order.status);
  const reached = new Set(order.statusHistory.map((h) => h.toStatus));
  if (terminal) {
    return (
      <ol className="space-y-3">
        {order.statusHistory.map((h, i) => (
          <li key={i} className="flex gap-3 text-sm">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
            <div>
              <p className="font-medium">{humanize(h.toStatus)}</p>
              <p className="text-xs text-muted-foreground">{formatDateTime(h.createdAt)}{h.note ? ` · ${h.note}` : ''}</p>
            </div>
          </li>
        ))}
      </ol>
    );
  }
  return (
    <ol className="flex items-start">
      {STEPS.map((s, i) => {
        const done = reached.has(s) || (s === 'PROCESSING' && reached.has('READY_TO_SHIP'));
        const at = order.statusHistory.find((h) => h.toStatus === s);
        return (
          <Fragment key={s}>
            {i > 0 && <li aria-hidden className={cn('mt-2 h-px flex-1', done ? 'bg-foreground' : 'bg-border')} />}
            <li className="flex w-16 flex-col items-center gap-1 text-center">
              {done ? <CheckCircle2 className="size-4" /> : <Circle className="size-4 text-muted-foreground" />}
              <span className={cn('text-[11px] leading-tight', !done && 'text-muted-foreground')}>{humanize(s)}</span>
              {at && <span className="text-[10px] text-muted-foreground">{new Date(at.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>}
            </li>
          </Fragment>
        );
      })}
    </ol>
  );
}

function ReviewDialog({ productName, productId }: { productName: string; productId: string }) {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  async function submit() {
    try {
      await api.post(`/reviews/product/${productId}`, { rating, title: title || undefined, body: body || undefined });
      toast.success('Thanks! Your review will appear after moderation.');
      setOpen(false);
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }
  return (
    <>
      <button type="button" className="text-xs underline underline-offset-4" onClick={() => setOpen(true)}>Write a review</button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Review {productName}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="flex gap-1" role="radiogroup" aria-label="Rating">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} stars`} onClick={() => setRating(n)} className={cn('text-2xl', n <= rating ? 'text-foreground' : 'text-muted-foreground/30')}>★</button>
              ))}
            </div>
            <Input placeholder="Title (optional)" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={100} />
            <Textarea placeholder="What did you think?" value={body} onChange={(e) => setBody(e.target.value)} rows={4} maxLength={2000} />
            <Button onClick={submit} className="w-full">Submit review</Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function OrderDetail({ order, onCancel, canReview }: { order: CustomerOrder; onCancel?: () => Promise<void>; canReview?: boolean }) {
  const unpaidOnline = order.paymentMethod !== 'CASH_ON_DELIVERY' && order.paymentStatus === 'UNPAID' && order.status === 'PENDING';
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">Order {order.number}</h2>
          <p className="text-sm text-muted-foreground">Placed {formatDateTime(order.placedAt)}</p>
        </div>
        <div className="flex gap-2">
          <StatusBadge status={order.status} />
          <StatusBadge status={order.paymentStatus} />
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border p-5"><OrderTimeline order={order} /></div>

      {order.shipments.some((s) => s.trackingNumber) && (
        <div className="rounded-lg border p-4 text-sm">
          {order.shipments.filter((s) => s.trackingNumber).map((s, i) => (
            <p key={i}>Courier: <strong>{s.carrier ?? '—'}</strong> · Tracking: <strong>{s.trackingNumber}</strong></p>
          ))}
        </div>
      )}

      <div className="divide-y rounded-lg border">
        {order.items.map((i) => (
          <div key={i.id} className="flex gap-4 p-4">
            <div className="relative aspect-[4/5] w-16 shrink-0 overflow-hidden rounded bg-muted">
              {i.imageUrl && <Image src={i.imageUrl} alt="" fill sizes="64px" className="object-cover" />}
            </div>
            <div className="flex-1 text-sm">
              <Link href={`/product/${i.variant.product.slug}`} className="hover:underline">{i.productName}</Link>
              <p className="text-muted-foreground">{i.variantName} · Qty {i.quantity}</p>
              {canReview && order.status === 'DELIVERED' && <ReviewDialog productName={i.productName} productId={i.variant.product.id} />}
            </div>
            <p className="text-sm tabular-nums">{formatMoney(i.lineTotal)}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-1 text-sm">
          <p className="font-medium">Delivery to</p>
          <p>{order.contactName} · {order.contactPhone}</p>
          <p className="text-muted-foreground">{[order.shipLine1, order.shipLine2, order.shipArea, order.shipDistrict].filter(Boolean).join(', ')}</p>
          {order.shippingMethodName && <p className="text-muted-foreground">{order.shippingMethodName}</p>}
        </div>
        <div className="space-y-2 text-sm">
          {[
            ['Subtotal', formatMoney(order.subtotal)],
            ...(Number(order.discountTotal) > 0 ? [[`Discount${order.couponCode ? ` (${order.couponCode})` : ''}`, `−${formatMoney(order.discountTotal)}`]] : []),
            ['Delivery', formatMoney(order.shippingFee)],
            ['Total', formatMoney(order.grandTotal)],
            ['Paid', formatMoney(order.amountPaid)],
          ].map(([k, v]) => (
            <div key={k} className={cn('flex justify-between', k === 'Total' && 'border-t pt-2 font-semibold')}>
              <span className={k === 'Total' ? '' : 'text-muted-foreground'}>{k}</span>
              <span className="tabular-nums">{v}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {unpaidOnline && (
          <Button
            onClick={async () => {
              try {
                const r = await api.post<{ redirectUrl: string }>(`/orders/${order.id}/pay`, { phone: order.contactPhone });
                window.location.assign(r.redirectUrl);
              } catch (e) {
                toast.error(errorMessage(e));
              }
            }}
          >
            Pay now
          </Button>
        )}
        {onCancel && order.status === 'PENDING' && (
          <ConfirmButton variant="outline" title="Cancel this order?" description="Your items will be released and you won’t be charged." confirmLabel="Cancel order" onConfirm={onCancel}>
            Cancel order
          </ConfirmButton>
        )}
        <Link href="/contact" className="inline-flex items-center px-2 text-sm underline-offset-4 hover:underline">Need help?</Link>
      </div>
    </div>
  );
}
