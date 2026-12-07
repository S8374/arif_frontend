'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { PageHeader } from '@/components/admin/page-header';
import { DataTable } from '@/components/admin/data-table';
import { NativeSelect } from '@/components/admin/native-select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useListState } from '@/hooks/use-list-state';
import { api } from '@/lib/api/client';
import { formatDateTime } from '@/lib/format';

interface Log { id: string; action: string; entityType: string; entityId: string | null; before: unknown; after: unknown; ipAddress: string | null; createdAt: string; actor: { name: string; email: string } | null }
const ENTITIES = ['Order', 'Product', 'Expense', 'Investment', 'JournalEntry', 'PayrollRun', 'Employee', 'User', 'Role', 'Setting', 'PurchaseOrder', 'ProductVariant', 'Report'];

export default function AuditLogPage() {
  const list = useListState({ entityType: '' });
  const [open, setOpen] = useState<Log | null>(null);
  const { data, isLoading } = useQuery({ queryKey: ['audit', list.query], queryFn: () => api.list<Log>('/audit-logs', list.query), placeholderData: (p) => p });
  return (
    <div>
      <PageHeader title="Audit log" description="Append-only record of sensitive actions. Entries cannot be edited or deleted." />
      <DataTable
        toolbar={<NativeSelect aria-label="Entity" value={list.filters.entityType} onChange={(e) => list.setFilter('entityType', e.target.value)}><option value="">All entities</option>{ENTITIES.map((e) => <option key={e} value={e}>{e}</option>)}</NativeSelect>}
        rows={data?.items} meta={data?.meta} onPageChange={list.setPage} loading={isLoading} rowKey={(r) => r.id} onRowClick={setOpen}
        columns={[
          { key: 'when', header: 'When', cell: (r) => formatDateTime(r.createdAt) },
          { key: 'who', header: 'Who', cell: (r) => r.actor?.name ?? 'System' },
          { key: 'action', header: 'Action', cell: (r) => <code className="text-xs">{r.action}</code> },
          { key: 'entity', header: 'Entity', cell: (r) => <span>{r.entityType}<span className="block font-mono text-[10px] text-muted-foreground">{r.entityId}</span></span> },
          { key: 'ip', header: 'IP', cell: (r) => <span className="text-xs text-muted-foreground">{r.ipAddress}</span> },
        ]}
      />
      <Dialog open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader><DialogTitle>{open?.action}</DialogTitle></DialogHeader>
          {open && (
            <div className="grid gap-3 text-xs md:grid-cols-2">
              <div><p className="mb-1 font-medium">Before</p><pre className="overflow-x-auto rounded bg-muted p-3">{JSON.stringify(open.before, null, 2) ?? '—'}</pre></div>
              <div><p className="mb-1 font-medium">After</p><pre className="overflow-x-auto rounded bg-muted p-3">{JSON.stringify(open.after, null, 2) ?? '—'}</pre></div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
