'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/admin/page-header';
import { DataTable } from '@/components/admin/data-table';
import { EntityFormDialog, dateInput, useEditing } from '@/components/admin/entity-form-dialog';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/features/account/order-status-badge';
import { useListState } from '@/hooks/use-list-state';
import { api } from '@/lib/api/client';
import { formatDate, formatMoney } from '@/lib/format';

interface Coupon { id: string; code: string; description: string | null; type: 'PERCENTAGE' | 'FIXED'; value: string; maxDiscount: string | null; minOrderAmount: string | null; usageLimit: number | null; perCustomerLimit: number | null; usedCount: number; startsAt: string | null; endsAt: string | null; isActive: boolean }

export default function CouponsPage() {
  const qc = useQueryClient();
  const list = useListState();
  const edit = useEditing<Coupon>();
  const { data, isLoading } = useQuery({ queryKey: ['coupons', list.query], queryFn: () => api.list<Coupon>('/coupons', list.query) });
  const c = edit.row;
  return (
    <div>
      <PageHeader title="Coupons" description="Discount codes customers can apply at checkout." actions={<Button onClick={edit.create}><Plus className="size-4" /> New coupon</Button>} />
      <DataTable
        search={{ value: list.searchInput, onChange: list.setSearchInput, placeholder: 'Code' }}
        rows={data?.items} meta={data?.meta} onPageChange={list.setPage} loading={isLoading} rowKey={(r) => r.id} onRowClick={edit.edit}
        columns={[
          { key: 'code', header: 'Code', cell: (r) => <span className="font-mono">{r.code}</span> },
          { key: 'discount', header: 'Discount', cell: (r) => (r.type === 'PERCENTAGE' ? `${Number(r.value)}%${r.maxDiscount ? ` (max ${formatMoney(r.maxDiscount)})` : ''}` : formatMoney(r.value)) },
          { key: 'min', header: 'Min. order', cell: (r) => (r.minOrderAmount ? formatMoney(r.minOrderAmount) : '—') },
          { key: 'used', header: 'Used', align: 'right', cell: (r) => `${r.usedCount}${r.usageLimit ? ` / ${r.usageLimit}` : ''}` },
          { key: 'window', header: 'Valid', cell: (r) => `${r.startsAt ? formatDate(r.startsAt) : 'Now'} → ${r.endsAt ? formatDate(r.endsAt) : 'No end'}` },
          { key: 'status', header: 'Status', cell: (r) => <StatusBadge status={r.isActive ? 'ACTIVE' : 'ARCHIVED'} /> },
        ]}
      />
      <EntityFormDialog
        open={edit.open} onOpenChange={edit.setOpen} title={c ? `Edit ${c.code}` : 'New coupon'}
        initial={c ? { code: c.code, description: c.description ?? '', type: c.type, value: String(c.value), maxDiscount: c.maxDiscount ?? '', minOrderAmount: c.minOrderAmount ?? '', usageLimit: c.usageLimit?.toString() ?? '', perCustomerLimit: c.perCustomerLimit?.toString() ?? '', startsAt: dateInput(c.startsAt), endsAt: dateInput(c.endsAt), isActive: c.isActive } : { type: 'PERCENTAGE', isActive: true, perCustomerLimit: '1' }}
        fields={[
          { name: 'code', label: 'Code', type: 'text', required: true },
          { name: 'type', label: 'Type', type: 'select', required: true, options: [{ value: 'PERCENTAGE', label: 'Percentage' }, { value: 'FIXED', label: 'Fixed amount (৳)' }] },
          { name: 'value', label: 'Value', type: 'money', required: true },
          { name: 'maxDiscount', label: 'Max discount (৳)', type: 'money' },
          { name: 'minOrderAmount', label: 'Minimum order (৳)', type: 'money' },
          { name: 'usageLimit', label: 'Total uses', type: 'number' },
          { name: 'perCustomerLimit', label: 'Uses per customer', type: 'number' },
          { name: 'startsAt', label: 'Starts', type: 'date' },
          { name: 'endsAt', label: 'Ends', type: 'date' },
          { name: 'description', label: 'Internal description', type: 'text', full: true },
          { name: 'isActive', label: 'Active', type: 'switch' },
        ]}
        onSubmit={async (v) => {
          if (c) await api.put(`/coupons/${c.id}`, v);
          else await api.post('/coupons', v);
          toast.success('Coupon saved');
          void qc.invalidateQueries({ queryKey: ['coupons'] });
        }}
      />
    </div>
  );
}
