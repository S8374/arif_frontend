'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/admin/page-header';
import { DataTable } from '@/components/admin/data-table';
import { EntityFormDialog, today } from '@/components/admin/entity-form-dialog';
import { ExportMenu } from '@/components/admin/export-menu';
import { presetRange } from '@/components/admin/date-range';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { StatusBadge } from '@/features/account/order-status-badge';
import { useEmployeeOptions } from '@/features/admin/hr';
import { useMoneyAccounts } from '@/features/admin/money-accounts';
import { useCan } from '@/hooks/use-can';
import { api } from '@/lib/api/client';
import { formatDate, formatMoney } from '@/lib/format';

interface Run { id: string; number: string; year: number; month: number; status: string; totalGross: string; totalNet: string; _count: { payslips: number } }
interface Advance { id: string; number: string; amount: string; recovered: string; date: string; note: string | null; employee: { fullName: string; employeeCode: string }; moneyAccount: { name: string } }

export default function PayrollPage() {
  const router = useRouter();
  const can = useCan();
  const qc = useQueryClient();
  const { data: runs, isLoading } = useQuery({ queryKey: ['payroll-runs'], queryFn: () => api.get<Run[]>('/payroll/runs') });
  const { data: advances } = useQuery({ queryKey: ['advances'], queryFn: () => api.get<Advance[]>('/payroll/advances') });
  const { data: employees } = useEmployeeOptions();
  const { data: accounts } = useMoneyAccounts();
  const [runOpen, setRunOpen] = useState(false);
  const [advOpen, setAdvOpen] = useState(false);
  const now = new Date();
  const monthName = (y: number, m: number) => new Date(Date.UTC(y, m - 1, 1)).toLocaleString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });

  return (
    <div>
      <PageHeader title="Payroll" description="Monthly salary runs. Approval accrues salary expense; payment clears the liability."
        actions={<><ExportMenu report="payroll" range={presetRange('year')} />{can('payroll.pay') && <Button variant="outline" onClick={() => setAdvOpen(true)}>Give advance</Button>}{can('payroll.manage') && <Button onClick={() => setRunOpen(true)}><Plus className="size-4" /> New payroll run</Button>}</>} />
      <Tabs defaultValue="runs">
        <TabsList><TabsTrigger value="runs">Runs</TabsTrigger><TabsTrigger value="advances">Advances</TabsTrigger></TabsList>
        <TabsContent value="runs" className="mt-3">
          <DataTable rows={runs} loading={isLoading} rowKey={(r) => r.id} onRowClick={(r) => router.push(`/admin/payroll/${r.id}`)} empty="No payroll runs yet."
            columns={[
              { key: 'period', header: 'Period', cell: (r) => <span className="font-medium">{monthName(r.year, r.month)}<span className="block text-xs text-muted-foreground">{r.number}</span></span> },
              { key: 'employees', header: 'Employees', align: 'right', cell: (r) => r._count.payslips },
              { key: 'gross', header: 'Gross', align: 'right', cell: (r) => formatMoney(r.totalGross) },
              { key: 'net', header: 'Net payable', align: 'right', cell: (r) => formatMoney(r.totalNet) },
              { key: 'status', header: 'Status', cell: (r) => <StatusBadge status={r.status} /> },
            ]}
          />
        </TabsContent>
        <TabsContent value="advances" className="mt-3">
          <DataTable rows={advances} rowKey={(r) => r.id} empty="No advances."
            columns={[
              { key: 'no', header: 'No.', cell: (r) => r.number },
              { key: 'emp', header: 'Employee', cell: (r) => `${r.employee.fullName} (${r.employee.employeeCode})` },
              { key: 'date', header: 'Date', cell: (r) => formatDate(r.date) },
              { key: 'amount', header: 'Amount', align: 'right', cell: (r) => formatMoney(r.amount) },
              { key: 'open', header: 'Outstanding', align: 'right', cell: (r) => formatMoney(Number(r.amount) - Number(r.recovered)) },
              { key: 'from', header: 'Paid from', cell: (r) => r.moneyAccount.name },
            ]}
          />
        </TabsContent>
      </Tabs>
      <EntityFormDialog open={runOpen} onOpenChange={setRunOpen} title="New payroll run" description="Creates a draft payslip for every salaried employee employed that month." submitLabel="Create draft"
        initial={{ month: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}` }}
        fields={[{ name: 'month', label: 'Month (YYYY-MM)', type: 'text', required: true, placeholder: '2026-11' }]}
        onSubmit={async (v) => { const [year, month] = String(v.month).split('-').map(Number); const r = await api.post<{ id: string }>('/payroll/runs', { year, month }); void qc.invalidateQueries({ queryKey: ['payroll-runs'] }); router.push(`/admin/payroll/${r.id}`); }} />
      <EntityFormDialog open={advOpen} onOpenChange={setAdvOpen} title="Salary advance" description="Recorded as an asset (Employee Advances) and recovered through payroll."
        initial={{ date: today() }}
        fields={[
          { name: 'employeeId', label: 'Employee', type: 'select', required: true, options: employees ?? [] },
          { name: 'amount', label: 'Amount (৳)', type: 'money', required: true },
          { name: 'date', label: 'Date', type: 'date', required: true },
          { name: 'moneyAccountId', label: 'Paid from', type: 'select', required: true, options: (accounts ?? []).filter((a) => a.isActive).map((a) => ({ value: a.id, label: `${a.name} (${formatMoney(a.balance)})` })) },
          { name: 'note', label: 'Note', type: 'text', full: true },
        ]}
        onSubmit={async (v) => { await api.post('/payroll/advances', { ...v, note: v.note ?? undefined }); toast.success('Advance recorded'); void qc.invalidateQueries({ queryKey: ['advances'] }); }} />
    </div>
  );
}
