'use client';

import { useRouter } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { PageHeader } from '@/components/admin/page-header';
import { DataTable } from '@/components/admin/data-table';
import { EntityFormDialog, useEditing } from '@/components/admin/entity-form-dialog';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/features/account/order-status-badge';
import { useDepartments } from '@/features/admin/hr';
import { useCan } from '@/hooks/use-can';
import { useListState } from '@/hooks/use-list-state';
import { api } from '@/lib/api/client';
import { formatMoney } from '@/lib/format';
import { PROJECT_STATUSES, type ProjectRow } from '@/features/admin/projects';

function Bar({ pct, warn }: { pct: number; warn?: boolean }) {
  return <div className="h-1.5 w-24 rounded-full bg-muted"><div className="h-1.5 rounded-full" style={{ width: `${Math.min(pct, 100)}%`, background: warn ? '#c2410c' : 'var(--viz-series-1)' }} /></div>;
}

export default function ProjectsPage() {
  const router = useRouter();
  const can = useCan();
  const qc = useQueryClient();
  const list = useListState();
  const edit = useEditing<ProjectRow>();
  const { data: depts } = useDepartments();
  const { data, isLoading } = useQuery({ queryKey: ['projects', list.query], queryFn: () => api.list<ProjectRow>('/projects', list.query), placeholderData: (p) => p });
  return (
    <div>
      <PageHeader title="Projects" description="Internal initiatives with budgets, tasks and ledger-tracked spend." actions={can('projects.manage') && <Button onClick={edit.create}><Plus className="size-4" /> New project</Button>} />
      <DataTable search={{ value: list.searchInput, onChange: list.setSearchInput }} rows={data?.items} meta={data?.meta} onPageChange={list.setPage} loading={isLoading} rowKey={(r) => r.id} onRowClick={(r) => router.push(`/admin/projects/${r.id}`)}
        columns={[
          { key: 'name', header: 'Project', cell: (r) => <span>{r.name}<span className="block text-xs text-muted-foreground">{r.code} · {r.department?.name ?? 'No department'}</span></span> },
          { key: 'status', header: 'Status', cell: (r) => <StatusBadge status={r.status} /> },
          { key: 'progress', header: 'Progress', cell: (r) => <span className="flex items-center gap-2"><Bar pct={r.progressPercent} /><span className="text-xs">{r.progressPercent}%</span></span> },
          { key: 'budget', header: 'Budget', align: 'right', cell: (r) => (r.budget ? formatMoney(r.budget) : '—') },
          { key: 'spent', header: 'Spent', align: 'right', cell: (r) => <span className="flex items-center justify-end gap-2">{r.budgetUsedPercent !== null && <Bar pct={r.budgetUsedPercent} warn={r.budgetUsedPercent > 100} />}{formatMoney(r.spent)}</span> },
        ]}
      />
      <EntityFormDialog open={edit.open} onOpenChange={edit.setOpen} title="New project" initial={{ status: 'PLANNING' }}
        fields={[
          { name: 'name', label: 'Name', type: 'text', required: true, full: true },
          { name: 'status', label: 'Status', type: 'select', required: true, options: PROJECT_STATUSES },
          { name: 'departmentId', label: 'Department', type: 'select', options: (depts ?? []).map((d) => ({ value: d.id, label: d.name })) },
          { name: 'budget', label: 'Budget (৳)', type: 'money' },
          { name: 'startDate', label: 'Start', type: 'date' },
          { name: 'endDate', label: 'End', type: 'date' },
          { name: 'description', label: 'Description', type: 'textarea' },
        ]}
        onSubmit={async (v) => { const p = await api.post<{ id: string }>('/projects', v); void qc.invalidateQueries({ queryKey: ['projects'] }); router.push(`/admin/projects/${p.id}`); }} />
    </div>
  );
}
