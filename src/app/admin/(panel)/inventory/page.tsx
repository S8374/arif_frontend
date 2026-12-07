'use client';

import Image from 'next/image';
import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeftRight, SlidersHorizontal } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/admin/page-header';
import { DataTable } from '@/components/admin/data-table';
import { NativeSelect } from '@/components/admin/native-select';
import { StatCard } from '@/components/admin/stat-card';
import { ExportMenu } from '@/components/admin/export-menu';
import { presetRange } from '@/components/admin/date-range';
import { EntityFormDialog } from '@/components/admin/entity-form-dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { FormField } from '@/components/shared/form-field';
import { VariantPicker, type VariantOption } from '@/features/admin/variant-picker';
import { useWarehouses } from '@/features/admin/warehouses';
import { useCan } from '@/hooks/use-can';
import { useListState } from '@/hooks/use-list-state';
import { api } from '@/lib/api/client';
import { errorMessage } from '@/lib/api/errors';
import { formatDateTime, formatMoney, humanize } from '@/lib/format';

interface Level extends VariantOption { productId: string; imageUrl: string | null; reserved: number; value: string; isLow: boolean; lowStockThreshold: number; levels: { warehouse: { id: string; name: string }; onHand: number; reserved: number }[] }
interface Movement { id: string; type: string; quantity: number; unitCost: string; note: string | null; referenceType: string | null; createdAt: string; variant: { sku: string; product: { name: string } }; warehouse: { name: string }; createdBy: { name: string } | null }

function InventoryInner() {
  const can = useCan();
  const qc = useQueryClient();
  const params = useSearchParams();
  const list = useListState({ warehouseId: '', lowStock: params.get('lowStock') === 'true' ? 'true' : '' });
  const mv = useListState({ type: '' });
  const { data: warehouses } = useWarehouses();
  const { data, isLoading, error } = useQuery({ queryKey: ['inventory', list.query], queryFn: () => api.list<Level>('/inventory/levels', list.query), placeholderData: (p) => p });
  const { data: valuation } = useQuery({ queryKey: ['valuation'], queryFn: () => api.get<{ totalUnits: number; totalValue: string; warehouses: { name: string; units: number; value: string }[] }>('/inventory/valuation') });
  const { data: movements, isLoading: mvLoading } = useQuery({ queryKey: ['movements', mv.query], queryFn: () => api.list<Movement>('/inventory/movements', mv.query), placeholderData: (p) => p });
  const [adjustFor, setAdjustFor] = useState<VariantOption | null>(null);
  const [transferOpen, setTransferOpen] = useState(false);
  const [transfer, setTransfer] = useState<{ fromWarehouseId: string; toWarehouseId: string; items: (VariantOption & { quantity: number })[] }>({ fromWarehouseId: '', toWarehouseId: '', items: [] });
  const refresh = () => ['inventory', 'valuation', 'movements', 'variant-search'].forEach((k) => qc.invalidateQueries({ queryKey: [k] }));
  const whOptions = (warehouses ?? []).map((w) => ({ value: w.id, label: w.name }));

  return (
    <div>
      <PageHeader
        title="Inventory"
        description="Stock on hand, reservations and valuation at weighted-average cost."
        actions={
          <>
            <ExportMenu report="inventory" range={presetRange('all')} />
            {can('inventory.manage') && (
              <>
                <Button variant="outline" onClick={() => { setTransfer({ fromWarehouseId: '', toWarehouseId: '', items: [] }); setTransferOpen(true); }}><ArrowLeftRight className="size-4" /> Transfer</Button>
                <div className="w-72"><VariantPicker onPick={setAdjustFor} placeholder="Adjust stock: find variant…" /></div>
              </>
            )}
          </>
        }
      />
      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label="Units on hand" value={valuation?.totalUnits.toLocaleString() ?? '—'} />
        <StatCard label="Inventory value (cost)" value={valuation ? formatMoney(valuation.totalValue) : '—'} />
        {valuation?.warehouses.slice(0, 2).map((w) => <StatCard key={w.name} label={w.name} value={formatMoney(w.value)} hint={`${w.units} units`} />)}
      </div>
      <Tabs defaultValue="levels">
        <TabsList><TabsTrigger value="levels">Stock levels</TabsTrigger><TabsTrigger value="movements">Movement history</TabsTrigger></TabsList>
        <TabsContent value="levels" className="mt-3">
          <DataTable
            search={{ value: list.searchInput, onChange: list.setSearchInput, placeholder: 'Product or SKU' }}
            toolbar={
              <>
                <NativeSelect aria-label="Warehouse" value={list.filters.warehouseId} onChange={(e) => list.setFilter('warehouseId', e.target.value)}>
                  <option value="">All warehouses</option>
                  {whOptions.map((w) => <option key={w.value} value={w.value}>{w.label}</option>)}
                </NativeSelect>
                <label className="flex items-center gap-1.5 text-sm"><input type="checkbox" className="accent-foreground" checked={list.filters.lowStock === 'true'} onChange={(e) => list.setFilter('lowStock', e.target.checked ? 'true' : '')} /> Low stock only</label>
              </>
            }
            rows={data?.items} meta={data?.meta} onPageChange={list.setPage} loading={isLoading} error={error} rowKey={(r) => r.variantId}
            columns={[
              { key: 'img', header: '', className: 'w-10', cell: (r) => <div className="relative size-9 overflow-hidden rounded bg-muted">{r.imageUrl && <Image src={r.imageUrl} alt="" fill sizes="36px" className="object-cover" />}</div> },
              { key: 'product', header: 'Product', cell: (r) => <span>{r.productName} <span className="text-muted-foreground">· {r.variantName}</span><span className="block text-xs text-muted-foreground">{r.sku}</span></span> },
              { key: 'onhand', header: 'On hand', align: 'right', cell: (r) => r.onHand },
              { key: 'reserved', header: 'Reserved', align: 'right', cell: (r) => r.reserved },
              { key: 'available', header: 'Available', align: 'right', cell: (r) => <span className={r.isLow ? 'font-medium text-amber-700' : ''}>{r.available}</span> },
              { key: 'cost', header: 'Unit cost', align: 'right', cell: (r) => formatMoney(r.costPrice, { decimals: true }) },
              { key: 'value', header: 'Value', align: 'right', cell: (r) => formatMoney(r.value) },
              { key: 'act', header: '', align: 'right', cell: (r) => can('inventory.manage') && <Button size="xs" variant="ghost" onClick={() => setAdjustFor(r)}><SlidersHorizontal className="size-3" /> Adjust</Button> },
            ]}
          />
        </TabsContent>
        <TabsContent value="movements" className="mt-3">
          <DataTable
            toolbar={
              <NativeSelect aria-label="Movement type" value={mv.filters.type} onChange={(e) => mv.setFilter('type', e.target.value)}>
                <option value="">All movements</option>
                {['PURCHASE_RECEIPT', 'SALE', 'RETURN', 'ADJUSTMENT_IN', 'ADJUSTMENT_OUT', 'DAMAGE', 'TRANSFER_IN', 'TRANSFER_OUT', 'OPENING'].map((t) => <option key={t} value={t}>{humanize(t)}</option>)}
              </NativeSelect>
            }
            rows={movements?.items} meta={movements?.meta} onPageChange={mv.setPage} loading={mvLoading} rowKey={(r) => r.id}
            columns={[
              { key: 'date', header: 'When', cell: (r) => formatDateTime(r.createdAt) },
              { key: 'type', header: 'Type', cell: (r) => humanize(r.type) },
              { key: 'product', header: 'Product', cell: (r) => <span>{r.variant.product.name}<span className="block text-xs text-muted-foreground">{r.variant.sku}</span></span> },
              { key: 'wh', header: 'Warehouse', cell: (r) => r.warehouse.name },
              { key: 'qty', header: 'Qty', align: 'right', cell: (r) => <span className={r.quantity < 0 ? 'text-red-700' : 'text-emerald-700'}>{r.quantity > 0 ? '+' : ''}{r.quantity}</span> },
              { key: 'cost', header: 'Unit cost', align: 'right', cell: (r) => formatMoney(r.unitCost, { decimals: true }) },
              { key: 'note', header: 'Note', cell: (r) => <span className="text-xs text-muted-foreground">{r.note}{r.createdBy && ` · ${r.createdBy.name}`}</span> },
            ]}
          />
        </TabsContent>
      </Tabs>

      <EntityFormDialog
        open={!!adjustFor}
        onOpenChange={(o) => !o && setAdjustFor(null)}
        title="Adjust stock"
        description={adjustFor && <>{adjustFor.productName} · {adjustFor.variantName} ({adjustFor.sku}) — {adjustFor.available} available. Every adjustment is posted to the ledger.</>}
        initial={{ type: 'OPENING', warehouseId: warehouses?.find((w) => w.isDefault)?.id ?? '' }}
        fields={[
          { name: 'type', label: 'Adjustment', type: 'select', required: true, options: [
            { value: 'OPENING', label: 'Opening stock / goods contributed (adds at cost)' },
            { value: 'ADJUSTMENT_IN', label: 'Found / count correction (+)' },
            { value: 'ADJUSTMENT_OUT', label: 'Lost / count correction (−)' },
            { value: 'DAMAGE', label: 'Damaged (−)' },
          ] },
          { name: 'warehouseId', label: 'Warehouse', type: 'select', required: true, options: whOptions },
          { name: 'quantity', label: 'Quantity', type: 'number', required: true },
          { name: 'unitCost', label: 'Unit cost (৳)', type: 'money', hint: 'Required for opening stock' },
          { name: 'note', label: 'Note', type: 'text', full: true },
        ]}
        onSubmit={async (v) => {
          await api.post('/inventory/adjustments', { ...v, variantId: adjustFor!.variantId, unitCost: v.unitCost ?? undefined, note: v.note ?? undefined });
          toast.success('Stock adjusted');
          refresh();
        }}
      />

      <Dialog open={transferOpen} onOpenChange={setTransferOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader><DialogTitle>Transfer stock</DialogTitle></DialogHeader>
          <div className="grid gap-3">
            <div className="grid grid-cols-2 gap-3">
              <FormField id="from" label="From"><NativeSelect id="from" className="w-full" value={transfer.fromWarehouseId} onChange={(e) => setTransfer({ ...transfer, fromWarehouseId: e.target.value })}><option value="">Select</option>{whOptions.map((w) => <option key={w.value} value={w.value}>{w.label}</option>)}</NativeSelect></FormField>
              <FormField id="to" label="To"><NativeSelect id="to" className="w-full" value={transfer.toWarehouseId} onChange={(e) => setTransfer({ ...transfer, toWarehouseId: e.target.value })}><option value="">Select</option>{whOptions.filter((w) => w.value !== transfer.fromWarehouseId).map((w) => <option key={w.value} value={w.value}>{w.label}</option>)}</NativeSelect></FormField>
            </div>
            <VariantPicker onPick={(v) => !transfer.items.some((i) => i.variantId === v.variantId) && setTransfer({ ...transfer, items: [...transfer.items, { ...v, quantity: 1 }] })} />
            {transfer.items.map((i, idx) => (
              <div key={i.variantId} className="flex items-center gap-2 text-sm">
                <span className="flex-1">{i.productName} · {i.variantName}</span>
                <Input type="number" min={1} className="h-8 w-20" value={i.quantity} onChange={(e) => setTransfer({ ...transfer, items: transfer.items.map((x, j) => (j === idx ? { ...x, quantity: Number(e.target.value) } : x)) })} />
                <button type="button" className="text-xs text-destructive" onClick={() => setTransfer({ ...transfer, items: transfer.items.filter((_, j) => j !== idx) })}>Remove</button>
              </div>
            ))}
            <Button
              disabled={!transfer.fromWarehouseId || !transfer.toWarehouseId || !transfer.items.length}
              onClick={async () => {
                try {
                  await api.post('/inventory/transfers', { fromWarehouseId: transfer.fromWarehouseId, toWarehouseId: transfer.toWarehouseId, items: transfer.items.map((i) => ({ variantId: i.variantId, quantity: i.quantity })) });
                  toast.success('Transfer completed');
                  setTransferOpen(false);
                  refresh();
                } catch (e) {
                  toast.error(errorMessage(e));
                }
              }}
            >
              Transfer
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function InventoryPage() {
  return <Suspense><InventoryInner /></Suspense>;
}
