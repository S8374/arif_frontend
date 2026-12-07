'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/admin/page-header';
import { DataTable } from '@/components/admin/data-table';
import { NativeSelect } from '@/components/admin/native-select';
import { ConfirmButton } from '@/components/shared/confirm-button';
import { Button, buttonVariants } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Switch } from '@/components/ui/switch';
import { StatusBadge } from '@/features/account/order-status-badge';
import { categoryOptions, useAdminCategories } from '@/features/admin/catalog-queries';
import { useCan } from '@/hooks/use-can';
import { useListState } from '@/hooks/use-list-state';
import { api } from '@/lib/api/client';
import { errorMessage } from '@/lib/api/errors';
import { formatMoney } from '@/lib/format';

interface Row { id: string; name: string; sku: string; status: string; sellingPrice: string; regularPrice: string; isFeatured: boolean; soldCount: number; variantCount: number; stock: number; available: number; images: { url: string }[]; category: { name: string } }

export default function ProductsPage() {
  const router = useRouter();
  const can = useCan();
  const qc = useQueryClient();
  const list = useListState({ status: '', categoryId: '' });
  const { data: cats } = useAdminCategories();
  const { data, isLoading, error } = useQuery({ queryKey: ['admin-products', list.query], queryFn: () => api.list<Row>('/products/admin/list', list.query), placeholderData: (p) => p });
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());

  const canDelete = can('products.delete');
  const visibleRows = data?.items ?? [];
  const visibleIds = visibleRows.map((r) => r.id);
  const selectedVisibleCount = visibleIds.filter((id) => selectedIds.has(id)).length;
  const allVisibleSelected = visibleIds.length > 0 && selectedVisibleCount === visibleIds.length;
  const someVisibleSelected = selectedVisibleCount > 0 && !allVisibleSelected;

  function toggleRow(id: string, checked: boolean) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  function toggleAllVisible(checked: boolean) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      for (const id of visibleIds) {
        if (checked) next.add(id);
        else next.delete(id);
      }
      return next;
    });
  }

  async function quick(id: string, patch: Record<string, unknown>) {
    try {
      await api.patch(`/products/${id}`, patch);
      void qc.invalidateQueries({ queryKey: ['admin-products'] });
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  async function bulkDelete() {
    const ids = [...selectedIds];
    if (!ids.length) return;
    try {
      const res = await api.post<{ deletedCount: number }>('/products/bulk-delete', { ids });
      const count = res.deletedCount;
      const deletingEntireCurrentPage = visibleIds.length > 0 && visibleIds.every((id) => selectedIds.has(id));
      setSelectedIds(new Set());
      if (deletingEntireCurrentPage && (data?.meta.page ?? 1) > 1) {
        list.setPage((data?.meta.page ?? 2) - 1);
      }
      toast.success(count === 1 ? '1 product deleted' : `${count} products deleted`);
      void qc.invalidateQueries({ queryKey: ['admin-products'] });
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  return (
    <div>
      <PageHeader title="Products" description="Catalogue, pricing and variants." actions={can('products.create') && <Link href="/admin/products/new" className={buttonVariants()}><Plus className="size-4" /> Add product</Link>} />
      <DataTable
        search={{ value: list.searchInput, onChange: list.setSearchInput, placeholder: 'Name or SKU' }}
        toolbar={
          <>
            <NativeSelect aria-label="Status" value={list.filters.status} onChange={(e) => list.setFilter('status', e.target.value)}>
              <option value="">All statuses</option><option value="ACTIVE">Active</option><option value="DRAFT">Draft</option><option value="ARCHIVED">Archived</option>
            </NativeSelect>
            <NativeSelect aria-label="Category" value={list.filters.categoryId} onChange={(e) => list.setFilter('categoryId', e.target.value)}>
              <option value="">All categories</option>
              {categoryOptions(cats).map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </NativeSelect>
            {canDelete && selectedIds.size > 0 && (
              <div className="ml-auto flex items-center gap-2">
                <span className="text-xs font-medium text-muted-foreground">{selectedIds.size} selected</span>
                <Button type="button" variant="ghost" size="sm" onClick={() => setSelectedIds(new Set())}>Clear</Button>
                <ConfirmButton
                  variant="destructive"
                  size="sm"
                  destructive
                  title={`Delete ${selectedIds.size} selected ${selectedIds.size === 1 ? 'product' : 'products'}?`}
                  description="They will be hidden from the store. Order history is kept."
                  confirmLabel={`Delete (${selectedIds.size})`}
                  onConfirm={bulkDelete}
                >
                  <Trash2 className="size-3.5" /> Delete selected
                </ConfirmButton>
              </div>
            )}
          </>
        }
        rows={data?.items}
        meta={data?.meta}
        onPageChange={list.setPage}
        loading={isLoading}
        error={error}
        rowKey={(r) => r.id}
        onRowClick={(r) => router.push(`/admin/products/${r.id}`)}
        empty="No products yet. Add your first product to start selling."
        columns={[
          ...(canDelete
            ? [
                {
                  key: 'select',
                  className: 'w-10',
                  header: (
                    <div className="flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
                      <Checkbox
                        aria-label="Select all products on this page"
                        checked={allVisibleSelected}
                        indeterminate={someVisibleSelected}
                        disabled={!visibleIds.length}
                        onCheckedChange={(checked) => toggleAllVisible(!!checked)}
                      />
                    </div>
                  ),
                  cell: (r: Row) => (
                    <div
                      className="-m-2 flex items-center justify-center p-2"
                      onClick={(e) => e.stopPropagation()}
                      onKeyDown={(e) => e.stopPropagation()}
                    >
                      <Checkbox
                        aria-label={`Select ${r.name}`}
                        checked={selectedIds.has(r.id)}
                        onCheckedChange={(checked) => toggleRow(r.id, !!checked)}
                      />
                    </div>
                  ),
                },
              ]
            : []),
          { key: 'img', header: '', className: 'w-12', cell: (r) => <div className="relative size-10 overflow-hidden rounded bg-muted">{r.images[0] && <Image src={r.images[0].url} alt="" fill sizes="40px" className="object-cover" />}</div> },
          { key: 'name', header: 'Product', cell: (r) => <span>{r.name}<span className="block text-xs text-muted-foreground">{r.sku} · {r.category.name}</span></span> },
          { key: 'price', header: 'Price', align: 'right', cell: (r) => <span className="tabular-nums">{formatMoney(r.sellingPrice)}{Number(r.regularPrice) > Number(r.sellingPrice) && <span className="block text-xs text-muted-foreground line-through">{formatMoney(r.regularPrice)}</span>}</span> },
          { key: 'stock', header: 'Available', align: 'right', cell: (r) => <span className={r.available <= 0 ? 'text-red-700' : ''}>{r.available}<span className="text-xs text-muted-foreground"> / {r.stock} · {r.variantCount} var.</span></span> },
          { key: 'sold', header: 'Sold', align: 'right', cell: (r) => r.soldCount },
          { key: 'featured', header: 'Featured', cell: (r) => <span onClick={(e) => e.stopPropagation()}><Switch checked={r.isFeatured} disabled={!can('products.update')} onCheckedChange={(v) => quick(r.id, { isFeatured: v })} aria-label="Featured" /></span> },
          { key: 'status', header: 'Status', cell: (r) => <StatusBadge status={r.status} /> },
        ]}
      />
    </div>
  );
}
