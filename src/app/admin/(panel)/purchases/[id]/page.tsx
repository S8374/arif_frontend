'use client';

import Link from 'next/link';
import { use, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { PageHeader } from '@/components/admin/page-header';
import { StatCard } from '@/components/admin/stat-card';
import { ConfirmButton } from '@/components/shared/confirm-button';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { StatusBadge } from '@/features/account/order-status-badge';
import { PaySupplierDialog } from '@/features/admin/pay-supplier-dialog';
import { useCan } from '@/hooks/use-can';
import { api } from '@/lib/api/client';
import { errorMessage } from '@/lib/api/errors';
import { formatDate, formatMoney } from '@/lib/format';

interface PO {
  id: string; number: string; status: string; orderDate: string; expectedAt: string | null; subtotal: string; shippingCost: string; total: string; receivedValue: string; amountPaid: string; outstanding: string; notes: string | null;
  supplier: { id: string; name: string }; warehouse: { name: string };
  items: { id: string; quantity: number; receivedQuantity: number; unitCost: string; lineTotal: string; variant: { sku: string; product: { name: string }; attributeValues: { attributeValue: { value: string } }[] } }[];
  payments: { id: string; number: string; amount: string; paidAt: string; moneyAccount: { name: string } }[];
}

export default function PurchasePage({ params }: PageProps<'/admin/purchases/[id]'>) {
  const { id } = use(params);
  const can = useCan();
  const qc = useQueryClient();
  const { data: po } = useQuery({ queryKey: ['purchase', id], queryFn: () => api.get<PO>(`/purchases/${id}`) });
  const [receive, setReceive] = useState<Record<string, number>>({});
  const [payOpen, setPayOpen] = useState(false);
  const refresh = () => ['purchase', 'purchases', 'inventory', 'suppliers'].forEach((k) => qc.invalidateQueries({ queryKey: [k] }));
  if (!po) return <div className="h-96 animate-pulse rounded-lg bg-muted" />;
  const receivable = ['ORDERED', 'PARTIALLY_RECEIVED'].includes(po.status);
  const manage = can('purchases.manage');

  return (
    <div>
      <PageHeader
        back={<Link href="/admin/purchases" className="text-sm text-muted-foreground">← Purchases</Link>}
        title={po.number}
        description={<><Link href={`/admin/suppliers/${po.supplier.id}`} className="underline">{po.supplier.name}</Link> · {formatDate(po.orderDate)} · into {po.warehouse.name}</>}
        actions={
          <>
            <StatusBadge status={po.status} />
            {manage && po.status === 'DRAFT' && <Button onClick={async () => { try { await api.post(`/purchases/${id}/status`, { status: 'ORDERED' }); refresh(); } catch (e) { toast.error(errorMessage(e)); } }}>Place order</Button>}
            {manage && ['DRAFT', 'ORDERED'].includes(po.status) && (
              <ConfirmButton variant="outline" destructive title="Cancel this purchase order?" confirmLabel="Cancel PO" onConfirm={async () => { try { await api.post(`/purchases/${id}/status`, { status: 'CANCELLED' }); refresh(); } catch (e) { toast.error(errorMessage(e)); } }}>Cancel</ConfirmButton>
            )}
            {manage && Number(po.outstanding) > 0 && <Button variant="outline" onClick={() => setPayOpen(true)}>Pay supplier</Button>}
          </>
        }
      />
      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label="Ordered" value={formatMoney(po.total)} hint={`incl. ${formatMoney(po.shippingCost)} freight`} />
        <StatCard label="Received value" value={formatMoney(po.receivedValue)} />
        <StatCard label="Paid" value={formatMoney(po.amountPaid)} />
        <StatCard label="Payable" value={formatMoney(po.outstanding)} />
      </div>
      <section className="rounded-lg border bg-background p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-medium">Items</h2>
          {manage && receivable && (
            <Button
              size="sm"
              disabled={!Object.values(receive).some((q) => q > 0)}
              onClick={async () => {
                try {
                  await api.post(`/purchases/${id}/receive`, { items: Object.entries(receive).map(([itemId, quantity]) => ({ itemId, quantity })) });
                  toast.success('Goods received into inventory');
                  setReceive({});
                  refresh();
                } catch (e) {
                  toast.error(errorMessage(e));
                }
              }}
            >
              Receive selected
            </Button>
          )}
        </div>
        <table className="w-full text-sm">
          <thead><tr className="text-left text-xs text-muted-foreground"><th className="py-2 font-normal">Item</th><th className="text-right font-normal">Ordered</th><th className="text-right font-normal">Received</th><th className="text-right font-normal">Unit cost</th><th className="text-right font-normal">Line</th>{receivable && <th className="text-right font-normal">Receive now</th>}</tr></thead>
          <tbody>
            {po.items.map((i) => {
              const left = i.quantity - i.receivedQuantity;
              return (
                <tr key={i.id} className="border-t">
                  <td className="py-2">{i.variant.product.name}<span className="block text-xs text-muted-foreground">{i.variant.attributeValues.map((a) => a.attributeValue.value).join(' / ')} · {i.variant.sku}</span></td>
                  <td className="text-right">{i.quantity}</td>
                  <td className="text-right">{i.receivedQuantity}</td>
                  <td className="text-right">{formatMoney(i.unitCost, { decimals: true })}</td>
                  <td className="text-right">{formatMoney(i.lineTotal)}</td>
                  {receivable && (
                    <td className="text-right">
                      {left > 0 ? (
                        <span className="inline-flex items-center gap-1">
                          <Input aria-label="Quantity to receive" type="number" min={0} max={left} className="h-8 w-20" value={receive[i.id] ?? ''} onChange={(e) => setReceive({ ...receive, [i.id]: Math.min(left, Math.max(0, Number(e.target.value))) })} />
                          <button type="button" className="text-xs underline" onClick={() => setReceive({ ...receive, [i.id]: left })}>all</button>
                        </span>
                      ) : <span className="text-xs text-muted-foreground">Complete</span>}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
      {po.payments.length > 0 && (
        <section className="mt-4 rounded-lg border bg-background p-5">
          <h2 className="mb-3 text-sm font-medium">Payments</h2>
          <ul className="divide-y text-sm">{po.payments.map((p) => <li key={p.id} className="flex justify-between py-2"><span>{p.number} · {formatDate(p.paidAt)} · {p.moneyAccount.name}</span><span>{formatMoney(p.amount)}</span></li>)}</ul>
        </section>
      )}
      <PaySupplierDialog open={payOpen} onOpenChange={setPayOpen} supplierId={po.supplier.id} purchaseOrderId={po.id} due={po.outstanding} />
    </div>
  );
}
