'use client';

import Link from 'next/link';
import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/admin/page-header';
import { NativeSelect } from '@/components/admin/native-select';
import { FormField } from '@/components/shared/form-field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { VariantPicker, type VariantOption } from '@/features/admin/variant-picker';
import { useWarehouses } from '@/features/admin/warehouses';
import type { Supplier } from '@/features/admin/suppliers';
import { api } from '@/lib/api/client';
import { errorMessage } from '@/lib/api/errors';
import { formatMoney } from '@/lib/format';

function NewPO() {
  const router = useRouter();
  const params = useSearchParams();
  const { data: suppliers } = useQuery({ queryKey: ['suppliers', 'all'], queryFn: () => api.list<Supplier>('/suppliers', { pageSize: 100 }) });
  const { data: warehouses } = useWarehouses();
  const [supplierId, setSupplierId] = useState(params.get('supplierId') ?? '');
  const [warehouseId, setWarehouseId] = useState('');
  const [expectedAt, setExpectedAt] = useState('');
  const [shippingCost, setShippingCost] = useState('');
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<(VariantOption & { quantity: number; unitCost: string })[]>([]);
  const [saving, setSaving] = useState(false);
  const wh = warehouseId || warehouses?.find((w) => w.isDefault)?.id || '';
  const subtotal = items.reduce((n, i) => n + i.quantity * Number(i.unitCost || 0), 0);

  async function save(place: boolean) {
    setSaving(true);
    try {
      const po = await api.post<{ id: string }>('/purchases', {
        supplierId, warehouseId: wh, expectedAt: expectedAt || null, shippingCost: shippingCost || '0', notes: notes || null,
        items: items.map((i) => ({ variantId: i.variantId, quantity: i.quantity, unitCost: i.unitCost || '0' })),
      });
      if (place) await api.post(`/purchases/${po.id}/status`, { status: 'ORDERED' });
      toast.success(place ? 'Purchase order placed' : 'Draft saved');
      router.replace(`/admin/purchases/${po.id}`);
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <PageHeader back={<Link href="/admin/purchases" className="text-sm text-muted-foreground">← Purchases</Link>} title="New purchase order"
        actions={<><Button variant="outline" disabled={saving || !supplierId || !items.length} onClick={() => save(false)}>Save draft</Button><Button disabled={saving || !supplierId || !items.length} onClick={() => save(true)}>Place order</Button></>} />
      <div className="grid gap-4 xl:grid-cols-[1fr_320px]">
        <section className="space-y-4 rounded-lg border bg-background p-5">
          <VariantPicker onPick={(v) => !items.some((i) => i.variantId === v.variantId) && setItems([...items, { ...v, quantity: 1, unitCost: Number(v.costPrice) ? Number(v.costPrice).toFixed(2) : '' }])} placeholder="Add product variant…" />
          {items.length === 0 ? <p className="text-sm text-muted-foreground">Search above to add items.</p> : (
            <table className="w-full text-sm">
              <thead><tr className="text-left text-xs text-muted-foreground"><th className="py-2 font-normal">Item</th><th className="font-normal">Qty</th><th className="font-normal">Unit cost</th><th className="text-right font-normal">Line total</th><th /></tr></thead>
              <tbody>
                {items.map((i, idx) => (
                  <tr key={i.variantId} className="border-t">
                    <td className="py-2">{i.productName}<span className="block text-xs text-muted-foreground">{i.variantName} · {i.sku}</span></td>
                    <td><Input aria-label="Quantity" type="number" min={1} className="h-8 w-20" value={i.quantity} onChange={(e) => setItems(items.map((x, j) => (j === idx ? { ...x, quantity: Math.max(1, Number(e.target.value)) } : x)))} /></td>
                    <td><Input aria-label="Unit cost" inputMode="decimal" className="h-8 w-24" value={i.unitCost} onChange={(e) => setItems(items.map((x, j) => (j === idx ? { ...x, unitCost: e.target.value } : x)))} /></td>
                    <td className="text-right tabular-nums">{formatMoney(i.quantity * Number(i.unitCost || 0), { decimals: true })}</td>
                    <td className="text-right"><button type="button" aria-label="Remove" onClick={() => setItems(items.filter((_, j) => j !== idx))} className="text-muted-foreground hover:text-destructive"><Trash2 className="size-4" /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
        <section className="space-y-4 rounded-lg border bg-background p-5">
          <FormField id="sup" label="Supplier"><NativeSelect id="sup" className="w-full" value={supplierId} onChange={(e) => setSupplierId(e.target.value)}><option value="">Select supplier</option>{suppliers?.items.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</NativeSelect></FormField>
          <FormField id="wh" label="Receive into"><NativeSelect id="wh" className="w-full" value={wh} onChange={(e) => setWarehouseId(e.target.value)}>{warehouses?.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}</NativeSelect></FormField>
          <FormField id="exp" label="Expected delivery"><Input id="exp" type="date" value={expectedAt} onChange={(e) => setExpectedAt(e.target.value)} /></FormField>
          <FormField id="ship" label="Shipping / freight (৳)" hint="Capitalised into unit cost on receipt"><Input id="ship" inputMode="decimal" value={shippingCost} onChange={(e) => setShippingCost(e.target.value)} /></FormField>
          <FormField id="notes" label="Notes"><Textarea id="notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} /></FormField>
          <div className="space-y-1 border-t pt-3 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{formatMoney(subtotal, { decimals: true })}</span></div>
            <div className="flex justify-between font-semibold"><span>Total</span><span>{formatMoney(subtotal + Number(shippingCost || 0), { decimals: true })}</span></div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default function NewPurchasePage() {
  return <Suspense><NewPO /></Suspense>;
}
