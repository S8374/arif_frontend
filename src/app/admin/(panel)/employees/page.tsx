'use client';

import { useRouter } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/admin/page-header';
import { DataTable } from '@/components/admin/data-table';
import { NativeSelect } from '@/components/admin/native-select';
import { EntityFormDialog, today, useEditing } from '@/components/admin/entity-form-dialog';
import { ExportMenu } from '@/components/admin/export-menu';
import { presetRange } from '@/components/admin/date-range';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/features/account/order-status-badge';
import { employeeFields, EMPLOYMENT_STATUSES, useDepartments, type Employee } from '@/features/admin/hr';
import { useCan } from '@/hooks/use-can';
import { useListState } from '@/hooks/use-list-state';
import { api } from '@/lib/api/client';
import { formatDate, formatMoney, humanize } from '@/lib/format';

export default function EmployeesPage() {
  const router = useRouter();
  const can = useCan();
  const qc = useQueryClient();
  const list = useListState({ departmentId: '', status: '' });
  const edit = useEditing<Employee>();
  const { data: depts } = useDepartments();
  const { data, isLoading } = useQuery({ queryKey: ['employees', list.query], queryFn: () => api.list<Employee>('/employees', list.query), placeholderData: (p) => p });
  const sensitive = can('employees.sensitive.view');
  return (
    <div>
      <PageHeader title="Employees" description="Staff directory." actions={<><ExportMenu report="employees" range={presetRange('all')} />{can('employees.create') && <Button onClick={edit.create}><Plus className="size-4" /> Add employee</Button>}</>} />
      <DataTable
        search={{ value: list.searchInput, onChange: list.setSearchInput, placeholder: 'Name, code, phone' }}
        toolbar={
          <>
            <NativeSelect aria-label="Department" value={list.filters.departmentId} onChange={(e) => list.setFilter('departmentId', e.target.value)}><option value="">All departments</option>{depts?.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</NativeSelect>
            <NativeSelect aria-label="Status" value={list.filters.status} onChange={(e) => list.setFilter('status', e.target.value)}><option value="">All statuses</option>{EMPLOYMENT_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</NativeSelect>
          </>
        }
        rows={data?.items} meta={data?.meta} onPageChange={list.setPage} loading={isLoading} rowKey={(r) => r.id} onRowClick={(r) => router.push(`/admin/employees/${r.id}`)}
        columns={[
          { key: 'code', header: 'Code', cell: (r) => <span className="font-mono text-xs">{r.employeeCode}</span> },
          { key: 'name', header: 'Name', cell: (r) => <span>{r.fullName}<span className="block text-xs text-muted-foreground">{r.designation?.title ?? '—'}</span></span> },
          { key: 'dept', header: 'Department', cell: (r) => r.department?.name ?? '—' },
          { key: 'type', header: 'Type', cell: (r) => humanize(r.employmentType) },
          { key: 'joined', header: 'Joined', cell: (r) => formatDate(r.joiningDate) },
          ...(sensitive ? [{ key: 'salary', header: 'Salary', align: 'right' as const, cell: (r: Employee) => (r.baseSalary ? formatMoney(r.baseSalary) : '—') }] : []),
          { key: 'status', header: 'Status', cell: (r) => <StatusBadge status={r.status} /> },
        ]}
      />
      <EntityFormDialog open={edit.open} onOpenChange={edit.setOpen} title="Add employee" fields={employeeFields(depts ?? [], sensitive)}
        initial={{ joiningDate: today(), employmentType: 'FULL_TIME', status: 'ACTIVE', salaryPaymentMethod: 'BANK_TRANSFER' }}
        onSubmit={async (v) => {
          const e = await api.post<{ id: string }>('/employees', { ...v, baseSalary: v.baseSalary ?? undefined, salaryPaymentMethod: v.salaryPaymentMethod ?? undefined });
          toast.success('Employee added');
          void qc.invalidateQueries({ queryKey: ['employees'] });
          router.push(`/admin/employees/${e.id}`);
        }}
      />
    </div>
  );
}
