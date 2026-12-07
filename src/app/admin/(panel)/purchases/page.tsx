'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { PageHeader } from '@/components/admin/page-header';
import { DataTable } from '@/components/admin/data-table';
import { NativeSelect } from '@/components/admin/native-select';
import { buttonVariants } from '@/components/ui/button';
import { StatusBadge } from '@/features/account/order-status-badge';
import { useCan } from '@/hooks/use-can';
import { useListState } from '@/hooks/use-list-state';
import { api } from '@/lib/api/client';
import { formatDate, formatMoney, humanize } from '@/lib/format';

interface PO { id: string; number: string; status: string; orderDate: string; total: string; receivedValue: string; amountPaid: string; supplier: { name: string }; _count: { items: number } }

export default function PurchasesPage() {
  const router = useRouter();
  const can = useCan();
  const list = useListState({ status: '' });
  const { data, isLoading } = useQuery({ queryKey: ['purchases', list.query], queryFn: () => api.list<PO>('/purchases', list.query), placeholderData: (p) => p });
  return (
    <div>
      <PageHeader title="Purchase orders" description="Buying stock from suppliers. Received goods become inventory and a payable — not an expense." actions={can('purchases.manage') && <Link href="/admin/purchases/new" className={buttonVariants()}><Plus className="size-4" /> New purchase order</Link>} />
      <DataTable
        search={{ value: list.searchInput, onChange: list.setSearchInput, placeholder: 'PO number or supplier' }}
        toolbar={<NativeSelect aria-label="Status" value={list.filters.status} onChange={(e) => list.setFilter('status', e.target.value)}><option value="">All statuses</option>{['DRAFT', 'ORDERED', 'PARTIALLY_RECEIVED', 'RECEIVED', 'CANCELLED'].map((s) => <option key={s} value={s}>{humanize(s)}</option>)}</NativeSelect>}
        rows={data?.items} meta={data?.meta} onPageChange={list.setPage} loading={isLoading} rowKey={(r) => r.id} onRowClick={(r) => router.push(`/admin/purchases/${r.id}`)}
        columns={[
          { key: 'number', header: 'PO', cell: (r) => <span className="font-medium">{r.number}</span> },
          { key: 'date', header: 'Date', cell: (r) => formatDate(r.orderDate) },
          { key: 'supplier', header: 'Supplier', cell: (r) => r.supplier.name },
          { key: 'status', header: 'Status', cell: (r) => <StatusBadge status={r.status} /> },
          { key: 'total', header: 'Ordered', align: 'right', cell: (r) => formatMoney(r.total) },
          { key: 'received', header: 'Received', align: 'right', cell: (r) => formatMoney(r.receivedValue) },
          { key: 'due', header: 'Due', align: 'right', cell: (r) => formatMoney(Number(r.receivedValue) - Number(r.amountPaid)) },
        ]}
      />
    </div>
  );
}
