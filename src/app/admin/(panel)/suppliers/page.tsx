'use client';

import { useRouter } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { PageHeader } from '@/components/admin/page-header';
import { DataTable } from '@/components/admin/data-table';
import { EntityFormDialog, useEditing } from '@/components/admin/entity-form-dialog';
import { Button } from '@/components/ui/button';
import { useCan } from '@/hooks/use-can';
import { useListState } from '@/hooks/use-list-state';
import { api } from '@/lib/api/client';
import { formatMoney } from '@/lib/format';
import { supplierFields, type Supplier } from '@/features/admin/suppliers';

export default function SuppliersPage() {
  const router = useRouter();
  const can = useCan();
  const qc = useQueryClient();
  const list = useListState();
  const edit = useEditing<Supplier>();
  const { data, isLoading } = useQuery({ queryKey: ['suppliers', list.query], queryFn: () => api.list<Supplier>('/suppliers', list.query), placeholderData: (p) => p });
  return (
    <div>
      <PageHeader title="Suppliers" description="Vendors and what you owe them." actions={can('suppliers.manage') && <Button onClick={edit.create}><Plus className="size-4" /> Add supplier</Button>} />
      <DataTable
        search={{ value: list.searchInput, onChange: list.setSearchInput }}
        rows={data?.items} meta={data?.meta} onPageChange={list.setPage} loading={isLoading} rowKey={(r) => r.id} onRowClick={(r) => router.push(`/admin/suppliers/${r.id}`)}
        columns={[
          { key: 'code', header: 'Code', cell: (r) => <span className="font-mono text-xs">{r.code}</span> },
          { key: 'name', header: 'Supplier', cell: (r) => <span>{r.name}<span className="block text-xs text-muted-foreground">{r.contactPerson} {r.phone}</span></span> },
          { key: 'purchased', header: 'Received', align: 'right', cell: (r) => formatMoney(r.totalPurchased) },
          { key: 'paid', header: 'Paid', align: 'right', cell: (r) => formatMoney(r.totalPaid) },
          { key: 'due', header: 'Outstanding', align: 'right', cell: (r) => <span className={Number(r.outstanding) > 0 ? 'font-medium text-amber-700' : ''}>{formatMoney(r.outstanding)}</span> },
        ]}
      />
      <EntityFormDialog open={edit.open} onOpenChange={edit.setOpen} title="New supplier" initial={{ isActive: true }} fields={supplierFields}
        onSubmit={async (v) => { await api.post('/suppliers', v); void qc.invalidateQueries({ queryKey: ['suppliers'] }); }} />
    </div>
  );
}
