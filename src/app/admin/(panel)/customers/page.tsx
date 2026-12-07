'use client';

import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { PageHeader } from '@/components/admin/page-header';
import { DataTable } from '@/components/admin/data-table';
import { ExportMenu } from '@/components/admin/export-menu';
import { presetRange } from '@/components/admin/date-range';
import { useListState } from '@/hooks/use-list-state';
import { api } from '@/lib/api/client';
import { formatDate, formatMoney } from '@/lib/format';

interface Row { id: string; name: string; phone: string; email: string | null; isRegistered: boolean; orderCount: number; totalSpent: string; lastOrderAt: string | null; createdAt: string }

export default function CustomersPage() {
  const router = useRouter();
  const list = useListState();
  const { data, isLoading, error } = useQuery({ queryKey: ['admin-customers', list.query], queryFn: () => api.list<Row>('/customers', list.query), placeholderData: (p) => p });
  return (
    <div>
      <PageHeader title="Customers" description="Registered and guest buyers with lifetime value." actions={<ExportMenu report="customers" range={presetRange('all')} />} />
      <DataTable
        search={{ value: list.searchInput, onChange: list.setSearchInput, placeholder: 'Name, phone or email' }}
        rows={data?.items} meta={data?.meta} onPageChange={list.setPage} loading={isLoading} error={error}
        rowKey={(r) => r.id} onRowClick={(r) => router.push(`/admin/customers/${r.id}`)}
        columns={[
          { key: 'name', header: 'Customer', cell: (r) => <span>{r.name}<span className="block text-xs text-muted-foreground">{r.email ?? '—'}</span></span> },
          { key: 'phone', header: 'Phone', cell: (r) => r.phone },
          { key: 'type', header: 'Type', cell: (r) => (r.isRegistered ? 'Registered' : 'Guest') },
          { key: 'orders', header: 'Orders', align: 'right', cell: (r) => r.orderCount },
          { key: 'spent', header: 'Lifetime value', align: 'right', cell: (r) => <span className="tabular-nums">{formatMoney(r.totalSpent)}</span> },
          { key: 'last', header: 'Last order', cell: (r) => (r.lastOrderAt ? formatDate(r.lastOrderAt) : '—') },
        ]}
      />
    </div>
  );
}
