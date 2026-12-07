'use client';

import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { PageHeader } from '@/components/admin/page-header';
import { EntityFormDialog, useEditing } from '@/components/admin/entity-form-dialog';
import { Button } from '@/components/ui/button';
import { useDepartments, type Department } from '@/features/admin/hr';
import { useCan } from '@/hooks/use-can';
import { api } from '@/lib/api/client';

export default function DepartmentsPage() {
  const qc = useQueryClient();
  const can = useCan();
  const { data } = useDepartments();
  const edit = useEditing<Department>();
  const [desigFor, setDesigFor] = useState<Department | null>(null);
  const manage = can('departments.manage');
  const refresh = () => qc.invalidateQueries({ queryKey: ['departments'] });
  return (
    <div>
      <PageHeader title="Departments" description="Organisation structure and job titles." actions={manage && <Button onClick={edit.create}><Plus className="size-4" /> Add department</Button>} />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {data?.map((d) => (
          <section key={d.id} className="space-y-3 rounded-lg border bg-background p-5">
            <div className="flex items-start justify-between">
              <div><p className="font-medium">{d.name}</p><p className="text-xs text-muted-foreground">{d.code} · {d.employeeCount} employee{d.employeeCount === 1 ? '' : 's'}</p></div>
              {manage && <button type="button" className="text-xs underline" onClick={() => edit.edit(d)}>Edit</button>}
            </div>
            {d.description && <p className="text-sm text-muted-foreground">{d.description}</p>}
            <div className="flex flex-wrap gap-1.5">{d.designations.map((x) => <span key={x.id} className="rounded bg-muted px-2 py-0.5 text-xs">{x.title}</span>)}</div>
            {manage && <Button size="xs" variant="outline" onClick={() => setDesigFor(d)}><Plus className="size-3" /> Designation</Button>}
          </section>
        ))}
      </div>
      <EntityFormDialog open={edit.open} onOpenChange={edit.setOpen} title={edit.row ? 'Edit department' : 'New department'}
        initial={edit.row ? { name: edit.row.name, code: edit.row.code, description: edit.row.description ?? '', isActive: edit.row.isActive } : { isActive: true }}
        fields={[{ name: 'name', label: 'Name', type: 'text', required: true }, { name: 'code', label: 'Code', type: 'text', required: true }, { name: 'description', label: 'Description', type: 'textarea' }, { name: 'isActive', label: 'Active', type: 'switch' }]}
        onSubmit={async (v) => { if (edit.row) await api.put(`/employees/departments/${edit.row.id}`, v); else await api.post('/employees/departments', v); void refresh(); }} />
      <EntityFormDialog open={!!desigFor} onOpenChange={(o) => !o && setDesigFor(null)} title={`New designation in ${desigFor?.name ?? ''}`}
        fields={[{ name: 'title', label: 'Title', type: 'text', required: true }]}
        onSubmit={async (v) => { await api.post('/employees/designations', { ...v, departmentId: desigFor!.id }); void refresh(); }} />
    </div>
  );
}
