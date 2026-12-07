'use client';

import { useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { PageHeader } from '@/components/admin/page-header';
import { DataTable } from '@/components/admin/data-table';
import { EntityFormDialog, useEditing } from '@/components/admin/entity-form-dialog';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/features/account/order-status-badge';
import { useWarehouses, type Warehouse } from '@/features/admin/warehouses';
import { useCan } from '@/hooks/use-can';
import { api } from '@/lib/api/client';

export default function WarehousesPage() {
  const qc = useQueryClient();
  const can = useCan();
  const edit = useEditing<Warehouse>();
  const { data, isLoading } = useWarehouses();
  const w = edit.row;
  return (
    <div>
      <PageHeader title="Warehouses" description="Stock locations. Orders are fulfilled from the default warehouse first." actions={can('warehouses.manage') && <Button onClick={edit.create}><Plus className="size-4" /> Add warehouse</Button>} />
      <DataTable rows={data} loading={isLoading} rowKey={(r) => r.id} onRowClick={can('warehouses.manage') ? edit.edit : undefined}
        columns={[
          { key: 'code', header: 'Code', cell: (r) => <span className="font-mono">{r.code}</span> },
          { key: 'name', header: 'Name', cell: (r) => <span>{r.name}{r.isDefault && <span className="ml-2 rounded bg-muted px-1.5 text-xs">Default</span>}</span> },
          { key: 'address', header: 'Address', cell: (r) => r.address ?? '—' },
          { key: 'status', header: 'Status', cell: (r) => <StatusBadge status={r.isActive ? 'ACTIVE' : 'ARCHIVED'} /> },
        ]}
      />
      <EntityFormDialog open={edit.open} onOpenChange={edit.setOpen} title={w ? 'Edit warehouse' : 'New warehouse'}
        initial={w ? { code: w.code, name: w.name, address: w.address ?? '', phone: w.phone ?? '', isActive: w.isActive, isDefault: w.isDefault } : { isActive: true }}
        fields={[
          { name: 'code', label: 'Code', type: 'text', required: true },
          { name: 'name', label: 'Name', type: 'text', required: true },
          { name: 'address', label: 'Address', type: 'text', full: true },
          { name: 'phone', label: 'Phone', type: 'tel' },
          { name: 'isActive', label: 'Active', type: 'switch' },
          { name: 'isDefault', label: 'Default fulfilment warehouse', type: 'switch' },
        ]}
        onSubmit={async (v) => {
          if (w) await api.put(`/inventory/warehouses/${w.id}`, v);
          else await api.post('/inventory/warehouses', v);
          void qc.invalidateQueries({ queryKey: ['warehouses'] });
        }}
      />
    </div>
  );
}
