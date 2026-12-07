'use client';

import Link from 'next/link';
import { use, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { PageHeader } from '@/components/admin/page-header';
import { StatCard } from '@/components/admin/stat-card';
import { NativeSelect } from '@/components/admin/native-select';
import { ConfirmButton } from '@/components/shared/confirm-button';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { StatusBadge } from '@/features/account/order-status-badge';
import { useMoneyAccounts } from '@/features/admin/money-accounts';
import { useCan } from '@/hooks/use-can';
import { api } from '@/lib/api/client';
import { errorMessage } from '@/lib/api/errors';
import { formatMoney } from '@/lib/format';

interface Slip { id: string; employeeId: string; baseSalary: string; bonus: string; overtime: string; deductions: string; advanceRecovery: string; grossPay: string; netPay: string; status: string; notes: string | null; employee: { fullName: string; employeeCode: string; department: { name: string } | null }; moneyAccount: { name: string } | null }
interface Run { id: string; number: string; year: number; month: number; status: string; totalGross: string; totalNet: string; totalPaid: string; totalUnpaid: string; payslips: Slip[] }

const FIELDS = ['bonus', 'overtime', 'deductions', 'advanceRecovery'] as const;

export default function PayrollRunPage({ params }: PageProps<'/admin/payroll/[id]'>) {
  const { id } = use(params);
  const can = useCan();
  const qc = useQueryClient();
  const { data: run } = useQuery({ queryKey: ['payroll-run', id], queryFn: () => api.get<Run>(`/payroll/runs/${id}`) });
  const { data: accounts } = useMoneyAccounts();
  const [edits, setEdits] = useState<Record<string, Partial<Record<(typeof FIELDS)[number], string>>>>({});
  const [payFrom, setPayFrom] = useState('');
  const refresh = () => { void qc.invalidateQueries({ queryKey: ['payroll-run', id] }); void qc.invalidateQueries({ queryKey: ['payroll-runs'] }); void qc.invalidateQueries({ queryKey: ['money-accounts'] }); };
  if (!run) return <div className="h-96 animate-pulse rounded-lg bg-muted" />;
  const draft = run.status === 'DRAFT';
  const act = async (fn: () => Promise<unknown>, ok: string) => { try { await fn(); toast.success(ok); refresh(); } catch (e) { toast.error(errorMessage(e)); } };

  async function saveSlip(s: Slip) {
    const patch = edits[s.id];
    if (!patch) return;
    await act(() => api.patch(`/payroll/payslips/${s.id}`, Object.fromEntries(Object.entries(patch).map(([k, v]) => [k, v || '0']))), 'Payslip updated');
    setEdits(({ [s.id]: _, ...rest }) => rest);
  }

  return (
    <div>
      <PageHeader back={<Link href="/admin/payroll" className="text-sm text-muted-foreground">← Payroll</Link>}
        title={`Payroll ${new Date(Date.UTC(run.year, run.month - 1, 1)).toLocaleString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })}`} description={run.number}
        actions={
          <>
            <StatusBadge status={run.status} />
            {draft && can('payroll.manage') && <ConfirmButton variant="outline" destructive title="Cancel this draft run?" confirmLabel="Cancel run" onConfirm={() => act(() => api.post(`/payroll/runs/${id}/cancel`), 'Run cancelled')}>Cancel</ConfirmButton>}
            {draft && can('payroll.manage') && <ConfirmButton title="Approve payroll?" description={`Posts ${formatMoney(run.totalGross)} salary expense and ${formatMoney(run.totalNet)} salaries payable. Payslips are then locked.`} confirmLabel="Approve" onConfirm={() => act(() => api.post(`/payroll/runs/${id}/approve`), 'Payroll approved')}>Approve</ConfirmButton>}
            {run.status === 'APPROVED' && can('payroll.pay') && (
              <>
                <NativeSelect aria-label="Pay from" value={payFrom} onChange={(e) => setPayFrom(e.target.value)}><option value="">Pay from…</option>{accounts?.filter((a) => a.isActive).map((a) => <option key={a.id} value={a.id}>{a.name} ({formatMoney(a.balance)})</option>)}</NativeSelect>
                <ConfirmButton disabled={!payFrom} title="Pay all unpaid salaries?" description={`${formatMoney(run.totalUnpaid)} will be paid from the selected account.`} confirmLabel="Pay all" onConfirm={() => act(() => api.post(`/payroll/runs/${id}/pay`, { moneyAccountId: payFrom }), 'Salaries paid')}>Pay all unpaid</ConfirmButton>
              </>
            )}
          </>
        }
      />
      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label="Gross (expense)" value={formatMoney(run.totalGross)} />
        <StatCard label="Net payable" value={formatMoney(run.totalNet)} />
        <StatCard label="Paid" value={formatMoney(run.totalPaid)} />
        <StatCard label="Unpaid" value={formatMoney(run.totalUnpaid)} />
      </div>
      <div className="overflow-x-auto rounded-lg border bg-background">
        <table className="w-full text-sm">
          <thead><tr className="border-b text-left text-xs text-muted-foreground"><th className="p-3 font-normal">Employee</th><th className="p-3 text-right font-normal">Base</th><th className="p-3 font-normal">Bonus</th><th className="p-3 font-normal">Overtime</th><th className="p-3 font-normal">Deductions</th><th className="p-3 font-normal">Advance recovery</th><th className="p-3 text-right font-normal">Gross</th><th className="p-3 text-right font-normal">Net</th><th className="p-3 font-normal">Status</th><th /></tr></thead>
          <tbody>
            {run.payslips.map((s) => (
              <tr key={s.id} className="border-b last:border-0">
                <td className="p-3">{s.employee.fullName}<span className="block text-xs text-muted-foreground">{s.employee.employeeCode} · {s.employee.department?.name ?? '—'}</span></td>
                <td className="p-3 text-right tabular-nums">{formatMoney(s.baseSalary)}</td>
                {FIELDS.map((f) => (
                  <td key={f} className="p-2">
                    {draft && can('payroll.manage') ? (
                      <Input aria-label={f} inputMode="decimal" className="h-8 w-24" value={edits[s.id]?.[f] ?? String(Number(s[f]))} onChange={(e) => setEdits((x) => ({ ...x, [s.id]: { ...x[s.id], [f]: e.target.value } }))} />
                    ) : (
                      <span className="tabular-nums">{formatMoney(s[f])}</span>
                    )}
                  </td>
                ))}
                <td className="p-3 text-right tabular-nums">{formatMoney(s.grossPay)}</td>
                <td className="p-3 text-right font-medium tabular-nums">{formatMoney(s.netPay)}</td>
                <td className="p-3"><StatusBadge status={s.status === 'PAID' ? 'PAID' : 'UNPAID'} />{s.moneyAccount && <span className="block text-[11px] text-muted-foreground">{s.moneyAccount.name}</span>}</td>
                <td className="p-3 text-right">
                  {edits[s.id] && <Button size="xs" onClick={() => saveSlip(s)}>Save</Button>}
                  {run.status === 'APPROVED' && s.status === 'UNPAID' && payFrom && can('payroll.pay') && <Button size="xs" variant="outline" onClick={() => act(() => api.post(`/payroll/runs/${id}/pay`, { moneyAccountId: payFrom, payslipIds: [s.id] }), 'Salary paid')}>Pay</Button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Gross = base + bonus + overtime − deductions (salary expense). Net = gross − advance recovery (cash paid).</p>
    </div>
  );
}
