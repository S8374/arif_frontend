'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/admin/page-header';
import { DataTable } from '@/components/admin/data-table';
import { NativeSelect } from '@/components/admin/native-select';
import { DateRangeFilter, presetRange } from '@/components/admin/date-range';
import { ExportMenu } from '@/components/admin/export-menu';
import { StatCard } from '@/components/admin/stat-card';
import { BreakdownBars } from '@/components/charts/charts';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { StatusBadge } from '@/features/account/order-status-badge';
import { ExpenseFormDialog, useExpenseCategories } from '@/features/admin/expense-form';
import { useDepartments } from '@/features/admin/hr';
import { useCan } from '@/hooks/use-can';
import { useListState } from '@/hooks/use-list-state';
import { api } from '@/lib/api/client';
import { errorMessage } from '@/lib/api/errors';
import { formatDate, formatMoney } from '@/lib/format';

interface Expense { id: string; number: string; title: string; amount: string; date: string; status: string; vendor: string | null; category: { name: string }; moneyAccount: { name: string }; department: { name: string } | null; project: { name: string } | null; createdBy: { name: string } }
interface Summary { total: string; byCategory: { id: string; name: string; amount: string; count: number }[]; byDepartment: { name: string; amount: string }[]; byProject: { name: string; amount: string }[]; byEmployee: { name: string; amount: string }[]; monthly: { month: string; amount: string }[] }

export default function ExpensesPage() {
  const router = useRouter();
  const can = useCan();
  const qc = useQueryClient();
  const [range, setRange] = useState(presetRange('year'));
  const list = useListState({ status: '', categoryId: '', departmentId: '' });
  const query = { ...list.query, ...range };
  const { data, isLoading } = useQuery({ queryKey: ['expenses', query], queryFn: () => api.raw<Expense[]>('/expenses', { query }), placeholderData: (p) => p });
  const { data: summary } = useQuery({ queryKey: ['expense-summary', range], queryFn: () => api.get<Summary>('/expenses/summary', range), enabled: can('expenses.view') });
  const { data: cats } = useExpenseCategories();
  const { data: depts } = useDepartments();
  const [open, setOpen] = useState(false);
  const refresh = () => ['expenses', 'expense-summary', 'money-accounts', 'finance-summary'].forEach((k) => qc.invalidateQueries({ queryKey: [k] }));

  const act = async (id: string, action: 'approve') => {
    try { await api.post(`/expenses/${id}/${action}`); toast.success('Expense approved and posted'); refresh(); } catch (e) { toast.error(errorMessage(e)); }
  };

  return (
    <div>
      <PageHeader title="Expenses" description="Every taka going out of the business — categorised, approved and posted to the ledger."
        actions={<><DateRangeFilter value={range} onChange={setRange} /><ExportMenu report="expenses" range={range} />{can('expenses.create') && <Button onClick={() => setOpen(true)}><Plus className="size-4" /> Add expense</Button>}</>} />
      <Tabs defaultValue="list">
        <TabsList><TabsTrigger value="list">All expenses</TabsTrigger>{can('expenses.view') && <TabsTrigger value="summary">Where money goes</TabsTrigger>}</TabsList>
        <TabsContent value="list" className="mt-3">
          <DataTable
            search={{ value: list.searchInput, onChange: list.setSearchInput, placeholder: 'Title, number or vendor' }}
            toolbar={
              <>
                <NativeSelect aria-label="Status" value={list.filters.status} onChange={(e) => list.setFilter('status', e.target.value)}><option value="">All statuses</option><option value="PENDING">Pending approval</option><option value="APPROVED">Approved</option><option value="REJECTED">Rejected</option><option value="VOIDED">Voided</option></NativeSelect>
                <NativeSelect aria-label="Category" value={list.filters.categoryId} onChange={(e) => list.setFilter('categoryId', e.target.value)}><option value="">All categories</option>{cats?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</NativeSelect>
                <NativeSelect aria-label="Department" value={list.filters.departmentId} onChange={(e) => list.setFilter('departmentId', e.target.value)}><option value="">All departments</option>{depts?.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</NativeSelect>
              </>
            }
            rows={data?.data} meta={data?.meta} onPageChange={list.setPage} loading={isLoading} rowKey={(r) => r.id} onRowClick={(r) => router.push(`/admin/expenses/${r.id}`)}
            footer={data?.meta && <div className="flex justify-end border-t px-4 py-2 text-sm">Total of filtered: <strong className="ml-2 tabular-nums">{formatMoney(String(data.meta.totalAmount ?? 0))}</strong></div>}
            columns={[
              { key: 'date', header: 'Date', cell: (r) => <span>{formatDate(r.date)}<span className="block text-xs text-muted-foreground">{r.number}</span></span> },
              { key: 'title', header: 'Expense', cell: (r) => <span>{r.title}<span className="block text-xs text-muted-foreground">{r.category.name}{r.vendor && ` · ${r.vendor}`}</span></span> },
              { key: 'dims', header: 'Department / project', cell: (r) => <span className="text-xs">{[r.department?.name, r.project?.name].filter(Boolean).join(' · ') || '—'}</span> },
              { key: 'from', header: 'Paid from', cell: (r) => r.moneyAccount.name },
              { key: 'amount', header: 'Amount', align: 'right', cell: (r) => <span className="tabular-nums">{formatMoney(r.amount, { decimals: true })}</span> },
              { key: 'status', header: 'Status', cell: (r) => <StatusBadge status={r.status} /> },
              { key: 'act', header: '', align: 'right', cell: (r) => r.status === 'PENDING' && can('expenses.approve') && <span onClick={(e) => e.stopPropagation()}><Button size="xs" onClick={() => act(r.id, 'approve')}>Approve</Button></span> },
            ]}
          />
        </TabsContent>
        <TabsContent value="summary" className="mt-3 space-y-4">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <StatCard label="Approved spend" value={summary ? formatMoney(summary.total) : '—'} />
            <StatCard label="Largest category" value={summary?.byCategory[0]?.name ?? '—'} hint={summary?.byCategory[0] && formatMoney(summary.byCategory[0].amount)} />
            <StatCard label="Months with spend" value={summary?.monthly.length ?? '—'} />
            <StatCard label="Monthly average" value={summary?.monthly.length ? formatMoney(Number(summary.total) / summary.monthly.length) : '—'} />
          </div>
          {summary && (
            <div className="grid gap-4 lg:grid-cols-2">
              {([['By category', summary.byCategory], ['By department', summary.byDepartment], ['By project', summary.byProject], ['By employee', summary.byEmployee]] as const).map(([title, items]) => (
                <section key={title} className="rounded-lg border bg-background p-5">
                  <h2 className="mb-4 text-sm font-medium">{title}</h2>
                  {items.length ? <BreakdownBars items={items.slice(0, 10)} total={summary.total} /> : <p className="text-sm text-muted-foreground">No data</p>}
                </section>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
      <ExpenseFormDialog open={open} onOpenChange={setOpen} title="Add expense" onSubmit={async (v) => { await api.post('/expenses', v); toast.success('Expense submitted for approval'); refresh(); }} />
    </div>
  );
}
