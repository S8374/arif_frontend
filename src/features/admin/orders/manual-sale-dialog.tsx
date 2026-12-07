'use client';

import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { FormField } from '@/components/shared/form-field';
import { NativeSelect } from '@/components/admin/native-select';
import { api } from '@/lib/api/client';
import { ApiError, errorMessage } from '@/lib/api/errors';
import { formatMoney } from '@/lib/format';

interface ProductHit { id: string; name: string; sku: string; sellingPrice: string; available: number }
interface ProductDetail {
  id: string; name: string; sellingPrice: string;
  variants: { id: string; sku: string; price: string | null; isActive: boolean; attributeValues: { attributeValue: { value: string } }[]; inventoryLevels: { onHand: number; reserved: number }[] }[];
}
interface Line {
  key: number;
  product: ProductDetail;
  variantId: string;
  quantity: string;
  unitPrice: string;
}

const todayLocal = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const variantLabel = (v: ProductDetail['variants'][number]) => v.attributeValues.map((a) => a.attributeValue.value).join(' / ') || 'Default';
const availableOf = (v: ProductDetail['variants'][number]) => v.inventoryLevels.reduce((n, l) => n + l.onHand - l.reserved, 0);

/**
 * Records a sale made outside the website (shop, phone, Facebook) with the
 * price, quantity and date entered by staff. Stock, sold count and the
 * accounts update on the server.
 */
export function ManualSaleDialog({ open, onOpenChange, productId }: { open: boolean; onOpenChange: (o: boolean) => void; productId?: string }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Record manual sale</DialogTitle>
          <DialogDescription>For sales outside the website. Stock, sold count and accounts update automatically on the date you choose.</DialogDescription>
        </DialogHeader>
        {open && <ManualSaleForm productId={productId} onDone={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  );
}

let lineSeq = 0;

function ManualSaleForm({ productId, onDone }: { productId?: string; onDone: () => void }) {
  const qc = useQueryClient();
  const [date, setDate] = useState(todayLocal);
  const [lines, setLines] = useState<Line[]>([]);
  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');
  const [customer, setCustomer] = useState({ name: '', phone: '' });
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [paid, setPaid] = useState(true);
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(search.trim()), 250);
    return () => clearTimeout(t);
  }, [search]);

  const { data: hits } = useQuery({
    queryKey: ['manual-sale-search', debounced],
    queryFn: () => api.list<ProductHit>('/products/admin/list', { search: debounced, pageSize: 8 }),
    enabled: debounced.length > 0,
  });

  async function addProduct(id: string) {
    try {
      const p = await api.get<ProductDetail>(`/products/admin/${id}`);
      const v = p.variants.find((x) => x.isActive && availableOf(x) > 0) ?? p.variants[0];
      if (!v) return toast.error('This product has no variants');
      setLines((ls) => [...ls, { key: ++lineSeq, product: p, variantId: v.id, quantity: '1', unitPrice: String(v.price ?? p.sellingPrice) }]);
      setSearch('');
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  // Opened from a product page: start with that product.
  const [preloaded, setPreloaded] = useState(false);
  if (productId && !preloaded) {
    setPreloaded(true);
    void addProduct(productId);
  }

  const update = (key: number, patch: Partial<Line>) => setLines((ls) => ls.map((l) => (l.key === key ? { ...l, ...patch } : l)));
  const total = lines.reduce((n, l) => n + (Number(l.unitPrice) || 0) * (Number(l.quantity) || 0), 0);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!lines.length) return toast.error('Add at least one product');
    setPending(true);
    setErrors({});
    try {
      const at = date === todayLocal() ? new Date() : new Date(`${date}T12:00:00`);
      const order = await api.post<{ number: string }>('/orders/manual-sale', {
        date: at.toISOString(),
        items: lines.map((l) => ({ variantId: l.variantId, quantity: Number(l.quantity), unitPrice: l.unitPrice })),
        customer: { name: customer.name || null, phone: customer.phone || null },
        paymentMethod,
        paid,
        notes: notes || null,
      });
      toast.success(`Sale recorded as order ${order.number}`);
      for (const key of ['admin-orders', 'order-counts', 'admin-products', 'admin-product', 'dashboard']) void qc.invalidateQueries({ queryKey: [key] });
      onDone();
    } catch (err) {
      if (err instanceof ApiError) setErrors(Object.fromEntries(Object.entries(err.fieldErrors).map(([k, m]) => [k, m[0]!])));
      toast.error(errorMessage(err));
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <FormField id="ms-date" label="Sale date" error={errors.date}>
          <Input id="ms-date" type="date" max={todayLocal()} value={date} onChange={(e) => setDate(e.target.value)} required />
        </FormField>
        <FormField id="ms-search" label="Add product" hint="Search by name or SKU">
          <div className="relative">
            <Input id="ms-search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products…" autoComplete="off" />
            {debounced && hits && (
              <ul className="absolute z-10 mt-1 max-h-60 w-full overflow-y-auto rounded-md border bg-popover text-sm shadow-md">
                {hits.items.length === 0 && <li className="px-3 py-2 text-muted-foreground">No products found</li>}
                {hits.items.map((h) => (
                  <li key={h.id}>
                    <button type="button" onClick={() => void addProduct(h.id)} className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left hover:bg-muted">
                      <span className="truncate">{h.name}</span>
                      <span className="shrink-0 text-xs text-muted-foreground">{h.available} in stock</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </FormField>
      </div>

      {lines.length === 0 ? (
        <p className="rounded-md border border-dashed p-4 text-center text-sm text-muted-foreground">No products yet. Search above to add one.</p>
      ) : (
        <ul className="space-y-2">
          {lines.map((l) => {
            const v = l.product.variants.find((x) => x.id === l.variantId);
            const avail = v ? availableOf(v) : 0;
            return (
              <li key={l.key} className="rounded-md border p-3">
                <div className="mb-2 flex items-start justify-between gap-2">
                  <p className="text-sm font-medium">{l.product.name}</p>
                  <button type="button" aria-label="Remove line" onClick={() => setLines((ls) => ls.filter((x) => x.key !== l.key))} className="text-muted-foreground hover:text-destructive"><Trash2 className="size-4" /></button>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-[1fr_90px_120px_auto] sm:items-end">
                  <label className="col-span-2 space-y-1 text-xs text-muted-foreground sm:col-span-1">
                    Size / variant
                    <NativeSelect className="w-full" value={l.variantId} onChange={(e) => {
                      const nv = l.product.variants.find((x) => x.id === e.target.value)!;
                      update(l.key, { variantId: nv.id, unitPrice: String(nv.price ?? l.product.sellingPrice) });
                    }}>
                      {l.product.variants.map((x) => <option key={x.id} value={x.id}>{variantLabel(x)} — {availableOf(x)} in stock</option>)}
                    </NativeSelect>
                  </label>
                  <label className="space-y-1 text-xs text-muted-foreground">
                    Qty sold
                    <Input type="number" min={1} max={avail || undefined} inputMode="numeric" value={l.quantity} onChange={(e) => update(l.key, { quantity: e.target.value })} required />
                  </label>
                  <label className="space-y-1 text-xs text-muted-foreground">
                    Unit price (৳)
                    <Input inputMode="decimal" value={l.unitPrice} onChange={(e) => update(l.key, { unitPrice: e.target.value })} required />
                  </label>
                  <p className="col-span-2 text-right text-sm tabular-nums sm:col-span-1 sm:pb-2">{formatMoney((Number(l.unitPrice) || 0) * (Number(l.quantity) || 0))}</p>
                </div>
                {Number(l.quantity) > avail && <p className="mt-1 text-xs text-destructive">Only {avail} in stock. Add stock from Inventory first.</p>}
              </li>
            );
          })}
        </ul>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <FormField id="ms-name" label="Customer name (optional)"><Input id="ms-name" value={customer.name} onChange={(e) => setCustomer((c) => ({ ...c, name: e.target.value }))} placeholder="Walk-in customer" /></FormField>
        <FormField id="ms-phone" label="Customer phone (optional)" error={errors['customer.phone']}><Input id="ms-phone" type="tel" inputMode="tel" value={customer.phone} onChange={(e) => setCustomer((c) => ({ ...c, phone: e.target.value }))} placeholder="01XXXXXXXXX" /></FormField>
        <FormField id="ms-method" label="Payment method">
          <NativeSelect id="ms-method" className="w-full" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
            <option value="CASH">Cash</option><option value="BKASH">bKash</option><option value="NAGAD">Nagad</option><option value="BANK_TRANSFER">Bank transfer</option>
          </NativeSelect>
        </FormField>
        <label className="flex items-center justify-between gap-3 rounded-md border px-3 text-sm sm:mt-6 sm:h-9">
          <span>{paid ? 'Paid in full' : 'Not paid yet (customer owes)'}</span>
          <Switch checked={paid} onCheckedChange={setPaid} aria-label="Paid" />
        </label>
        <FormField id="ms-notes" label="Note (optional)" className="sm:col-span-2"><Input id="ms-notes" value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={500} /></FormField>
      </div>

      <div className="flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm">Total <span className="font-semibold tabular-nums">{formatMoney(total)}</span></p>
        <Button type="submit" disabled={pending || !lines.length}><Plus className="size-4" />{pending ? 'Saving…' : 'Record sale'}</Button>
      </div>
    </form>
  );
}
