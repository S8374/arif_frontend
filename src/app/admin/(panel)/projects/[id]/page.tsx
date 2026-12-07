'use client';

import Link from 'next/link';
import { use, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/admin/page-header';
import { StatCard } from '@/components/admin/stat-card';
import { NativeSelect } from '@/components/admin/native-select';
import { EntityFormDialog, dateInput, useEditing } from '@/components/admin/entity-form-dialog';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/features/account/order-status-badge';
import { useDepartments, useEmployeeOptions } from '@/features/admin/hr';
import { PROJECT_STATUSES, type ProjectRow } from '@/features/admin/projects';
import { useCan } from '@/hooks/use-can';
import { api } from '@/lib/api/client';
import { errorMessage } from '@/lib/api/errors';
import { formatDate, formatMoney, humanize } from '@/lib/format';
import { cn } from '@/lib/utils';

interface Task { id: string; title: string; description: string | null; status: string; priority: string; dueDate: string | null; assignee: { id: string; fullName: string } | null }
interface Project extends ProjectRow {
  description: string | null; notes: string | null; startDate: string | null; endDate: string | null; departmentId: string | null;
  members: { employee: { id: string; fullName: string; employeeCode: string } }[];
  tasks: Task[];
  expenses: { id: string; number: string; title: string; amount: string; date: string; category: { name: string } }[];
}
const COLUMNS = ['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE'] as const;
const PRIORITY: Record<string, string> = { URGENT: 'text-red-700', HIGH: 'text-amber-700', MEDIUM: 'text-muted-foreground', LOW: 'text-muted-foreground' };

export default function ProjectPage({ params }: PageProps<'/admin/projects/[id]'>) {
  const { id } = use(params);
  const can = useCan();
  const qc = useQueryClient();
  const { data: p } = useQuery({ queryKey: ['project', id], queryFn: () => api.get<Project>(`/projects/${id}`) });
  const { data: depts } = useDepartments();
  const { data: employees } = useEmployeeOptions();
  const [editOpen, setEditOpen] = useState(false);
  const task = useEditing<Task>();
  const refresh = () => { void qc.invalidateQueries({ queryKey: ['project', id] }); void qc.invalidateQueries({ queryKey: ['projects'] }); };
  const manage = can('projects.manage');
  if (!p) return <div className="h-96 animate-pulse rounded-lg bg-muted" />;

  async function moveTask(t: Task, status: string) {
    try {
      await api.put(`/projects/${id}/tasks/${t.id}`, { title: t.title, description: t.description, priority: t.priority, assigneeId: t.assignee?.id ?? null, dueDate: t.dueDate ? dateInput(t.dueDate) : null, status });
      refresh();
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  return (
    <div>
      <PageHeader back={<Link href="/admin/projects" className="text-sm text-muted-foreground">← Projects</Link>} title={p.name}
        description={`${p.code} · ${p.department?.name ?? 'No department'}${p.startDate ? ` · ${formatDate(p.startDate)} → ${p.endDate ? formatDate(p.endDate) : 'ongoing'}` : ''}`}
        actions={<><StatusBadge status={p.status} />{manage && <Button variant="outline" onClick={() => setEditOpen(true)}>Edit</Button>}{manage && <Button onClick={task.create}><Plus className="size-4" /> Task</Button>}</>} />
      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label="Budget" value={p.budget ? formatMoney(p.budget) : 'Not set'} />
        <StatCard label="Spent (ledger)" value={formatMoney(p.spent)} hint={p.budgetUsedPercent !== null ? `${p.budgetUsedPercent}% of budget` : undefined} tone={p.budgetUsedPercent !== null && p.budgetUsedPercent > 100 ? 'negative' : undefined} />
        <StatCard label="Remaining" value={p.remainingBudget ? formatMoney(p.remainingBudget) : '—'} />
        <StatCard label="Progress" value={`${p.progressPercent}%`} hint={`${p.tasks.filter((t) => t.status === 'DONE').length} of ${p.tasks.filter((t) => t.status !== 'CANCELLED').length} tasks done`} />
      </div>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {COLUMNS.map((col) => (
          <section key={col} className="rounded-lg border bg-background p-3">
            <h2 className="mb-2 px-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">{humanize(col)} ({p.tasks.filter((t) => t.status === col).length})</h2>
            <div className="space-y-2">
              {p.tasks.filter((t) => t.status === col).map((t) => (
                <div key={t.id} className="space-y-1.5 rounded-md border p-3 text-sm">
                  <button type="button" disabled={!manage} className="text-left font-medium enabled:hover:underline" onClick={() => task.edit(t)}>{t.title}</button>
                  <p className="text-xs text-muted-foreground"><span className={PRIORITY[t.priority]}>{humanize(t.priority)}</span>{t.assignee && ` · ${t.assignee.fullName}`}{t.dueDate && <span className={cn(new Date(t.dueDate) < new Date() && t.status !== 'DONE' && 'text-red-700')}> · due {formatDate(t.dueDate)}</span>}</p>
                  {manage && <NativeSelect aria-label="Move task" className="h-7 w-full text-xs" value={t.status} onChange={(e) => moveTask(t, e.target.value)}>{[...COLUMNS, 'CANCELLED'].map((s) => <option key={s} value={s}>{humanize(s)}</option>)}</NativeSelect>}
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section className="rounded-lg border bg-background p-5">
          <h2 className="mb-2 text-sm font-medium">Team</h2>
          <div className="flex flex-wrap gap-2">{p.members.map((m) => <Link key={m.employee.id} href={`/admin/employees/${m.employee.id}`} className="rounded bg-muted px-2 py-1 text-xs hover:underline">{m.employee.fullName}</Link>)}{!p.members.length && <p className="text-sm text-muted-foreground">No members assigned.</p>}</div>
          {p.description && <p className="mt-4 whitespace-pre-line text-sm text-muted-foreground">{p.description}</p>}
        </section>
        <section className="rounded-lg border bg-background p-5">
          <h2 className="mb-2 text-sm font-medium">Approved expenses</h2>
          <ul className="divide-y text-sm">{p.expenses.map((e) => <li key={e.id}><Link href={`/admin/expenses/${e.id}`} className="flex justify-between py-2 hover:underline"><span>{e.title}<span className="block text-xs text-muted-foreground">{e.category.name} · {formatDate(e.date)}</span></span><span>{formatMoney(e.amount)}</span></Link></li>)}{!p.expenses.length && <li className="py-4 text-muted-foreground">Tag expenses with this project to track spend.</li>}</ul>
        </section>
      </div>
      <EntityFormDialog open={editOpen} onOpenChange={setEditOpen} title="Edit project"
        initial={{ name: p.name, status: p.status, departmentId: p.departmentId ?? '', budget: p.budget ? String(Number(p.budget)) : '', startDate: dateInput(p.startDate), endDate: dateInput(p.endDate), description: p.description ?? '', notes: p.notes ?? '' }}
        fields={[
          { name: 'name', label: 'Name', type: 'text', required: true, full: true },
          { name: 'status', label: 'Status', type: 'select', required: true, options: PROJECT_STATUSES },
          { name: 'departmentId', label: 'Department', type: 'select', options: (depts ?? []).map((d) => ({ value: d.id, label: d.name })) },
          { name: 'budget', label: 'Budget (৳)', type: 'money' },
          { name: 'startDate', label: 'Start', type: 'date' },
          { name: 'endDate', label: 'End', type: 'date' },
          { name: 'description', label: 'Description', type: 'textarea' },
          { name: 'notes', label: 'Notes', type: 'textarea' },
        ]}
        onSubmit={async (v) => { await api.put(`/projects/${id}`, v); refresh(); }} />
      <EntityFormDialog open={task.open} onOpenChange={task.setOpen} title={task.row ? 'Edit task' : 'New task'}
        initial={task.row ? { title: task.row.title, description: task.row.description ?? '', status: task.row.status, priority: task.row.priority, assigneeId: task.row.assignee?.id ?? '', dueDate: dateInput(task.row.dueDate) } : { status: 'TODO', priority: 'MEDIUM' }}
        fields={[
          { name: 'title', label: 'Title', type: 'text', required: true, full: true },
          { name: 'status', label: 'Status', type: 'select', required: true, options: [...COLUMNS, 'CANCELLED'].map((s) => ({ value: s, label: humanize(s) })) },
          { name: 'priority', label: 'Priority', type: 'select', required: true, options: ['LOW', 'MEDIUM', 'HIGH', 'URGENT'].map((s) => ({ value: s, label: humanize(s) })) },
          { name: 'assigneeId', label: 'Assignee', type: 'select', options: employees ?? [] },
          { name: 'dueDate', label: 'Due date', type: 'date' },
          { name: 'description', label: 'Description', type: 'textarea' },
        ]}
        onSubmit={async (v) => { if (task.row) await api.put(`/projects/${id}/tasks/${task.row.id}`, v); else await api.post(`/projects/${id}/tasks`, v); refresh(); }} />
      {manage && employees && (
        <section className="mt-4 rounded-lg border bg-background p-5">
          <h2 className="mb-2 text-sm font-medium">Manage team</h2>
          <div className="flex flex-wrap gap-2">
            {employees.map((e) => {
              const on = p.members.some((m) => m.employee.id === e.value);
              return (
                <button key={e.value} type="button" aria-pressed={on}
                  onClick={async () => {
                    const memberIds = on ? p.members.filter((m) => m.employee.id !== e.value).map((m) => m.employee.id) : [...p.members.map((m) => m.employee.id), e.value];
                    try { await api.put(`/projects/${id}`, { name: p.name, status: p.status, memberIds }); refresh(); } catch (er) { toast.error(errorMessage(er)); }
                  }}
                  className={cn('rounded-full border px-3 py-1 text-xs', on ? 'border-foreground bg-foreground text-background' : 'hover:border-foreground')}>{e.label}</button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
