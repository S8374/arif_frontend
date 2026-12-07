'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ManualSaleDialog } from '@/features/admin/orders/manual-sale-dialog';
import { useCan } from '@/hooks/use-can';
import { PageHeader } from '@/components/admin/page-header';
import { DataTable } from '@/components/admin/data-table';
import { NativeSelect } from '@/components/admin/native-select';
import { ExportMenu } from '@/components/admin/export-menu';
import { presetRange } from '@/components/admin/date-range';
import { StatusBadge } from '@/features/account/order-status-badge';
import { useListState } from '@/hooks/use-list-state';
import { api } from '@/lib/api/client';
import { formatDateTime, formatMoney, humanize } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { OrderSummary } from '@/types/api';

const STATUSES = ['PENDING', 'CONFIRMED', 'PROCESSING', 'READY_TO_SHIP', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'RETURNED', 'REFUNDED'];

export default function OrdersPage() {
  const router = useRouter();
  const can = useCan();
  const [saleOpen, setSaleOpen] = useState(false);
  const list = useListState({ status: '', paymentStatus: '', paymentMethod: '' });
  const { data, isLoading, error } = useQuery({ queryKey: ['admin-orders', list.query], queryFn: () => api.list<OrderSummary>('/orders', list.query), placeholderData: (p) => p });
  const { data: counts } = useQuery({ queryKey: ['order-counts'], queryFn: () => api.get<Record<string, number>>('/orders/status-counts') });

  return (
    <div>
      <PageHeader
        title="Orders"
        description="Fulfil, track and reconcile customer orders."
        actions={
          <>
            {can('orders.manage') && <Button onClick={() => setSaleOpen(true)}><Plus className="size-4" /> Manual sale</Button>}
            <ExportMenu report="sales" range={presetRange('year')} />
          </>
        }
      />
      <ManualSaleDialog open={saleOpen} onOpenChange={setSaleOpen} />
      <div className="mb-3 flex gap-1 overflow-x-auto">
        {['', ...STATUSES].map((s) => (
          <button
            key={s || 'all'}
            type="button"
            onClick={() => list.setFilter('status', s)}
            className={cn('shrink-0 rounded-full px-3 py-1 text-xs transition', list.filters.status === s ? 'bg-foreground text-background' : 'bg-background text-muted-foreground hover:text-foreground')}
          >
            {s ? humanize(s) : 'All'} {s && counts?.[s] ? <span className="opacity-70">({counts[s]})</span> : null}
          </button>
        ))}
      </div>
      <DataTable
        search={{ value: list.searchInput, onChange: list.setSearchInput, placeholder: 'Order no., phone or name' }}
        toolbar={
          <>
            <NativeSelect aria-label="Payment status" value={list.filters.paymentStatus} onChange={(e) => list.setFilter('paymentStatus', e.target.value)}>
              <option value="">Any payment</option>
              {['UNPAID', 'PARTIALLY_PAID', 'PAID', 'PARTIALLY_REFUNDED', 'REFUNDED'].map((s) => <option key={s} value={s}>{humanize(s)}</option>)}
            </NativeSelect>
            <NativeSelect aria-label="Payment method" value={list.filters.paymentMethod} onChange={(e) => list.setFilter('paymentMethod', e.target.value)}>
              <option value="">Any method</option>
              <option value="CASH_ON_DELIVERY">Cash on delivery</option>
              <option value="SSLCOMMERZ">SSLCommerz</option>
            </NativeSelect>
          </>
        }
        rows={data?.items}
        meta={data?.meta}
        onPageChange={list.setPage}
        loading={isLoading}
        error={error}
        rowKey={(o) => o.id}
        onRowClick={(o) => router.push(`/admin/orders/${o.id}`)}
        empty="No orders match these filters."
        columns={[
          { key: 'number', header: 'Order', cell: (o) => <span className="font-medium">{o.number}</span> },
          { key: 'date', header: 'Placed', cell: (o) => formatDateTime(o.placedAt) },
          { key: 'customer', header: 'Customer', cell: (o) => <span>{o.contactName}<span className="block text-xs text-muted-foreground">{o.contactPhone}</span></span> },
          { key: 'district', header: 'District', cell: (o) => o.shipDistrict },
          { key: 'items', header: 'Items', align: 'right', cell: (o) => o._count.items },
          { key: 'status', header: 'Status', cell: (o) => <StatusBadge status={o.status} /> },
          { key: 'payment', header: 'Payment', cell: (o) => <span className="flex flex-col gap-0.5"><StatusBadge status={o.paymentStatus} /><span className="text-[11px] text-muted-foreground">{o.paymentMethod === 'CASH_ON_DELIVERY' ? 'COD' : humanize(o.paymentMethod)}</span></span> },
          { key: 'total', header: 'Total', align: 'right', cell: (o) => <span className="tabular-nums">{formatMoney(o.grandTotal)}</span> },
        ]}
      />
    </div>
  );
}
