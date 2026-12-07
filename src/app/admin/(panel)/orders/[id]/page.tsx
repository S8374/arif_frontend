'use client';

import Image from 'next/image';
import Link from 'next/link';
import { use, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { PageHeader } from '@/components/admin/page-header';
import { NativeSelect } from '@/components/admin/native-select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { FormField } from '@/components/shared/form-field';
import { StatusBadge } from '@/features/account/order-status-badge';
import { useMoneyAccounts } from '@/features/admin/money-accounts';
import { useCan } from '@/hooks/use-can';
import { api } from '@/lib/api/client';
import { errorMessage } from '@/lib/api/errors';
import { formatDate, formatDateTime, formatMoney, humanize } from '@/lib/format';
import type { OrderStatus, PaymentStatus } from '@/types/api';

interface AdminOrder {
  id: string; number: string; status: OrderStatus; paymentStatus: PaymentStatus; paymentMethod: string;
  subtotal: string; discountTotal: string; shippingFee: string; taxTotal: string; grandTotal: string; amountPaid: string; amountRefunded: string; couponCode: string | null;
  contactName: string; contactPhone: string; contactEmail: string | null; shipLine1: string; shipLine2: string | null; shipArea: string; shipDistrict: string; shippingMethodName: string | null; notes: string | null; placedAt: string;
  customer: { id: string; name: string; phone: string; userId: string | null };
  items: { id: string; productName: string; variantName: string; sku: string; imageUrl: string | null; unitPrice: string; quantity: number; discount: string; lineTotal: string; unitCost: string | null; warehouse: { name: string } }[];
  statusHistory: { id: string; fromStatus: OrderStatus | null; toStatus: OrderStatus; note: string | null; createdAt: string; changedBy: { name: string } | null }[];
  payments: { id: string; provider: string; status: string; amount: string; providerTxnId: string | null; paidAt: string | null; createdAt: string; moneyAccount: { name: string } | null }[];
  refunds: { id: string; number: string; amount: string; reason: string | null; createdAt: string; moneyAccount: { name: string } }[];
  shipments: { id: string; carrier: string | null; trackingNumber: string | null; status: string }[];
  journal: { id: string; number: string; description: string; date: string; sourceEvent: string | null }[];
}

const NEXT: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ['CONFIRMED', 'CANCELLED'], CONFIRMED: ['PROCESSING', 'CANCELLED'], PROCESSING: ['READY_TO_SHIP', 'CANCELLED'], READY_TO_SHIP: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['DELIVERED', 'RETURNED'], DELIVERED: ['RETURNED'], CANCELLED: [], RETURNED: [], REFUNDED: [],
};
const EFFECT: Partial<Record<OrderStatus, string>> = {
  CANCELLED: 'Reserved stock is released and any coupon use is restored.',
  SHIPPED: 'Stock leaves the warehouse and moves to "goods in transit" in the ledger.',
  DELIVERED: 'Revenue and cost of goods sold are recognised in the ledger.',
  RETURNED: 'Items are restocked; delivered orders also post a sales return.',
};

function Section({ title, children, action }: { title: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <section className="rounded-lg border bg-background p-5">
      <div className="mb-3 flex items-center justify-between"><h2 className="text-sm font-medium">{title}</h2>{action}</div>
      {children}
    </section>
  );
}

export default function AdminOrderPage({ params }: PageProps<'/admin/orders/[id]'>) {
  const { id } = use(params);
  const qc = useQueryClient();
  const can = useCan();
  const { data: o, isLoading } = useQuery({ queryKey: ['admin-order', id], queryFn: () => api.get<AdminOrder>(`/orders/${id}`) });
  const { data: accounts } = useMoneyAccounts();
  const [transition, setTransition] = useState<OrderStatus | null>(null);
  const [note, setNote] = useState('');
  const [tracking, setTracking] = useState({ carrier: '', trackingNumber: '' });
  const [payOpen, setPayOpen] = useState(false);
  const [refundOpen, setRefundOpen] = useState(false);
  const [money, setMoney] = useState({ amount: '', moneyAccountId: '', method: 'CASH_ON_DELIVERY', reference: '', reason: '' });
  const [busy, setBusy] = useState(false);

  const refresh = () => {
    void qc.invalidateQueries({ queryKey: ['admin-order', id] });
    void qc.invalidateQueries({ queryKey: ['admin-orders'] });
    void qc.invalidateQueries({ queryKey: ['order-counts'] });
  };
  async function run(fn: () => Promise<unknown>, ok: string) {
    setBusy(true);
    try {
      await fn();
      toast.success(ok);
      refresh();
      return true;
    } catch (e) {
      toast.error(errorMessage(e));
      return false;
    } finally {
      setBusy(false);
    }
  }

  if (isLoading || !o) return <div className="h-96 animate-pulse rounded-lg bg-muted" />;
  const outstanding = Number(o.grandTotal) - (Number(o.amountPaid) - Number(o.amountRefunded));
  const refundable = Number(o.amountPaid) - Number(o.amountRefunded);

  return (
    <div>
      <PageHeader
        back={<Link href="/admin/orders" className="text-sm text-muted-foreground hover:text-foreground">← Orders</Link>}
        title={`Order ${o.number}`}
        description={`Placed ${formatDateTime(o.placedAt)}`}
        actions={
          <>
            <StatusBadge status={o.status} />
            <StatusBadge status={o.paymentStatus} />
          </>
        }
      />
      <div className="grid gap-4 xl:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          {can('orders.manage') && NEXT[o.status].length > 0 && (
            <Section title="Next step">
              <div className="flex flex-wrap gap-2">
                {NEXT[o.status].map((s) => (
                  <Button key={s} variant={s === 'CANCELLED' || s === 'RETURNED' ? 'outline' : 'default'} onClick={() => { setTransition(s); setNote(''); }}>
                    Mark as {humanize(s).toLowerCase()}
                  </Button>
                ))}
              </div>
            </Section>
          )}

          <Section title={`Items (${o.items.length})`}>
            <div className="divide-y">
              {o.items.map((i) => (
                <div key={i.id} className="flex gap-3 py-3 text-sm">
                  <div className="relative aspect-[4/5] w-12 shrink-0 overflow-hidden rounded bg-muted">{i.imageUrl && <Image src={i.imageUrl} alt="" fill sizes="48px" className="object-cover" />}</div>
                  <div className="flex-1">
                    <p>{i.productName}</p>
                    <p className="text-xs text-muted-foreground">{i.variantName} · {i.sku} · {i.warehouse.name}</p>
                    {i.unitCost && <p className="text-xs text-muted-foreground">Unit cost {formatMoney(i.unitCost, { decimals: true })}</p>}
                  </div>
                  <p className="text-muted-foreground tabular-nums">{formatMoney(i.unitPrice)} × {i.quantity}</p>
                  <p className="w-24 text-right tabular-nums">{formatMoney(i.lineTotal)}</p>
                </div>
              ))}
            </div>
            <div className="mt-3 space-y-1 border-t pt-3 text-sm">
              {[
                ['Subtotal', o.subtotal],
                ...(Number(o.discountTotal) ? [[`Discount${o.couponCode ? ` (${o.couponCode})` : ''}`, `-${o.discountTotal}`]] : []),
                ['Delivery', o.shippingFee],
                ...(Number(o.taxTotal) ? [['VAT', o.taxTotal]] : []),
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between"><span className="text-muted-foreground">{k}</span><span className="tabular-nums">{String(v).startsWith('-') ? `−${formatMoney(String(v).slice(1))}` : formatMoney(v)}</span></div>
              ))}
              <div className="flex justify-between font-semibold"><span>Total</span><span className="tabular-nums">{formatMoney(o.grandTotal)}</span></div>
            </div>
          </Section>

          <Section
            title="Payments & refunds"
            action={
              can('payments.manage') && (
                <div className="flex gap-2">
                  {outstanding > 0 && o.status !== 'CANCELLED' && (
                    <Button size="sm" onClick={() => { setMoney({ ...money, amount: outstanding.toFixed(2), method: o.paymentMethod === 'CASH_ON_DELIVERY' ? 'CASH_ON_DELIVERY' : 'BANK_TRANSFER', moneyAccountId: '' }); setPayOpen(true); }}>
                      Record payment
                    </Button>
                  )}
                  {refundable > 0 && <Button size="sm" variant="outline" onClick={() => { setMoney({ ...money, amount: refundable.toFixed(2), moneyAccountId: '', reason: '' }); setRefundOpen(true); }}>Refund</Button>}
                </div>
              )
            }
          >
            <div className="mb-3 grid grid-cols-3 gap-3 text-sm">
              <div><p className="text-xs text-muted-foreground">Paid</p><p className="tabular-nums">{formatMoney(o.amountPaid)}</p></div>
              <div><p className="text-xs text-muted-foreground">Refunded</p><p className="tabular-nums">{formatMoney(o.amountRefunded)}</p></div>
              <div><p className="text-xs text-muted-foreground">Outstanding</p><p className="tabular-nums">{formatMoney(Math.max(outstanding, 0))}</p></div>
            </div>
            {o.payments.length + o.refunds.length === 0 ? (
              <p className="text-sm text-muted-foreground">No payments yet.</p>
            ) : (
              <ul className="divide-y text-sm">
                {o.payments.map((p) => (
                  <li key={p.id} className="flex justify-between gap-3 py-2">
                    <span>{humanize(p.provider)} · <StatusBadge status={p.status === 'SUCCEEDED' ? 'PAID' : p.status} /> <span className="text-xs text-muted-foreground">{p.moneyAccount?.name} {p.providerTxnId && `· ref ${p.providerTxnId}`} · {formatDateTime(p.paidAt ?? p.createdAt)}</span></span>
                    <span className="tabular-nums">{formatMoney(p.amount)}</span>
                  </li>
                ))}
                {o.refunds.map((r) => (
                  <li key={r.id} className="flex justify-between gap-3 py-2">
                    <span>Refund {r.number} <span className="text-xs text-muted-foreground">{r.moneyAccount.name} · {r.reason} · {formatDateTime(r.createdAt)}</span></span>
                    <span className="tabular-nums text-red-700">−{formatMoney(r.amount)}</span>
                  </li>
                ))}
              </ul>
            )}
          </Section>

          {o.journal.length > 0 && can('accounting.view') && (
            <Section title="Ledger entries">
              <ul className="divide-y text-sm">
                {o.journal.map((j) => (
                  <li key={j.id} className="flex justify-between gap-3 py-2"><span>{j.description}</span><span className="text-xs text-muted-foreground">{j.number} · {formatDate(j.date)}</span></li>
                ))}
              </ul>
            </Section>
          )}
        </div>

        <div className="space-y-4">
          <Section title="Customer">
            <div className="space-y-1 text-sm">
              <Link href={`/admin/customers/${o.customer.id}`} className="font-medium hover:underline">{o.contactName}</Link>
              <p><a href={`tel:${o.contactPhone}`} className="hover:underline">{o.contactPhone}</a></p>
              {o.contactEmail && <p className="text-muted-foreground">{o.contactEmail}</p>}
              <p className="text-xs text-muted-foreground">{o.customer.userId ? 'Registered customer' : 'Guest checkout'}</p>
            </div>
          </Section>
          <Section title="Delivery">
            <div className="space-y-1 text-sm">
              <p>{o.shipLine1}{o.shipLine2 && `, ${o.shipLine2}`}</p>
              <p>{o.shipArea}, {o.shipDistrict}</p>
              <p className="text-muted-foreground">{o.shippingMethodName}</p>
              {o.shipments.map((s) => <p key={s.id} className="text-xs text-muted-foreground">{s.carrier} {s.trackingNumber} · {humanize(s.status)}</p>)}
              {o.notes && <p className="mt-2 rounded bg-muted p-2 text-xs">Note: {o.notes}</p>}
            </div>
          </Section>
          <Section title="Timeline">
            <ol className="space-y-3">
              {o.statusHistory.map((h) => (
                <li key={h.id} className="border-l-2 pl-3 text-sm">
                  <p className="font-medium">{humanize(h.toStatus)}</p>
                  {h.note && <p className="text-xs">{h.note}</p>}
                  <p className="text-xs text-muted-foreground">{formatDateTime(h.createdAt)}{h.changedBy && ` · ${h.changedBy.name}`}</p>
                </li>
              ))}
            </ol>
          </Section>
        </div>
      </div>

      <Dialog open={!!transition} onOpenChange={(v) => !v && setTransition(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Mark order as {transition && humanize(transition).toLowerCase()}?</DialogTitle></DialogHeader>
          {transition && EFFECT[transition] && <p className="text-sm text-muted-foreground">{EFFECT[transition]}</p>}
          {transition === 'SHIPPED' && (
            <div className="grid grid-cols-2 gap-3">
              <FormField id="carrier" label="Courier"><Input id="carrier" placeholder="Pathao, Steadfast…" value={tracking.carrier} onChange={(e) => setTracking({ ...tracking, carrier: e.target.value })} /></FormField>
              <FormField id="tracking" label="Tracking no."><Input id="tracking" value={tracking.trackingNumber} onChange={(e) => setTracking({ ...tracking, trackingNumber: e.target.value })} /></FormField>
            </div>
          )}
          <FormField id="tnote" label="Note (optional)"><Textarea id="tnote" rows={2} value={note} onChange={(e) => setNote(e.target.value)} /></FormField>
          <Button
            disabled={busy}
            onClick={async () => {
              const ok = await run(() => api.post(`/orders/${id}/status`, { status: transition, note: note || undefined, ...(transition === 'SHIPPED' ? { carrier: tracking.carrier || undefined, trackingNumber: tracking.trackingNumber || undefined } : {}) }), 'Order updated');
              if (ok) setTransition(null);
            }}
          >
            Confirm
          </Button>
        </DialogContent>
      </Dialog>

      <Dialog open={payOpen} onOpenChange={setPayOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Record payment</DialogTitle></DialogHeader>
          <div className="grid gap-3">
            <FormField id="pamount" label="Amount (৳)"><Input id="pamount" inputMode="decimal" value={money.amount} onChange={(e) => setMoney({ ...money, amount: e.target.value })} /></FormField>
            <FormField id="pmethod" label="Method">
              <NativeSelect id="pmethod" value={money.method} onChange={(e) => setMoney({ ...money, method: e.target.value })}>
                <option value="CASH_ON_DELIVERY">Cash on delivery (courier remittance)</option>
                <option value="CASH">Cash</option>
                <option value="BANK_TRANSFER">Bank transfer</option>
                <option value="BKASH">bKash</option>
                <option value="NAGAD">Nagad</option>
              </NativeSelect>
            </FormField>
            <FormField id="pacct" label="Received into" hint="Leave as default to use the method’s standard account">
              <NativeSelect id="pacct" value={money.moneyAccountId} onChange={(e) => setMoney({ ...money, moneyAccountId: e.target.value })}>
                <option value="">Default for method</option>
                {accounts?.filter((a) => a.isActive).map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
              </NativeSelect>
            </FormField>
            <FormField id="pref" label="Reference (optional)" hint="Courier invoice / bank ref. Must be unique."><Input id="pref" value={money.reference} onChange={(e) => setMoney({ ...money, reference: e.target.value })} /></FormField>
            <Button disabled={busy} onClick={async () => { if (await run(() => api.post(`/orders/${id}/payments`, { amount: money.amount, method: money.method, moneyAccountId: money.moneyAccountId || undefined, reference: money.reference || undefined }), 'Payment recorded')) setPayOpen(false); }}>
              Record payment
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={refundOpen} onOpenChange={setRefundOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Refund customer</DialogTitle></DialogHeader>
          <div className="grid gap-3">
            <FormField id="ramount" label={`Amount (max ${formatMoney(refundable, { decimals: true })})`}><Input id="ramount" inputMode="decimal" value={money.amount} onChange={(e) => setMoney({ ...money, amount: e.target.value })} /></FormField>
            <FormField id="racct" label="Paid from">
              <NativeSelect id="racct" value={money.moneyAccountId} onChange={(e) => setMoney({ ...money, moneyAccountId: e.target.value })}>
                <option value="">Select account</option>
                {accounts?.filter((a) => a.isActive).map((a) => <option key={a.id} value={a.id}>{a.name} ({formatMoney(a.balance)})</option>)}
              </NativeSelect>
            </FormField>
            <FormField id="rreason" label="Reason"><Input id="rreason" value={money.reason} onChange={(e) => setMoney({ ...money, reason: e.target.value })} /></FormField>
            <Button disabled={busy || !money.moneyAccountId} onClick={async () => { if (await run(() => api.post(`/orders/${id}/refunds`, { amount: money.amount, moneyAccountId: money.moneyAccountId, reason: money.reason || undefined }), 'Refund recorded')) setRefundOpen(false); }}>
              Refund
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
