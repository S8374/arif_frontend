'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeftRight, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/admin/page-header';
import { StatCard } from '@/components/admin/stat-card';
import { DateRangeFilter, presetRange } from '@/components/admin/date-range';
import { EntityFormDialog, today, useEditing } from '@/components/admin/entity-form-dialog';
import { BreakdownBars } from '@/components/charts/charts';
import { Button } from '@/components/ui/button';
import { useMoneyAccounts, type MoneyAccount } from '@/features/admin/money-accounts';
import { useCan } from '@/hooks/use-can';
import { api } from '@/lib/api/client';
import { formatMoney, humanize } from '@/lib/format';

interface Summary {
  capital: { totalInvested: string; investedInPeriod: string; ownerDrawings: string };
  performance: { netRevenue: string; costOfSales: string; grossProfit: string; operatingExpenses: string; totalExpenses: string; netProfit: string; expensesByAccount: { code: string; name: string; amount: string }[] };
  position: { cashAvailable: string; cashByAccount: { id: string; name: string; kind: string; balance: string }[]; receivables: string; inventoryValue: string; fixedAssets: string; payablesToSuppliers: string; salariesPayable: string; customerAdvances: string; taxPayable: string };
}

function Block({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3">
      <div><h2 className="text-sm font-medium">{title}</h2>{subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}</div>
      {children}
    </section>
  );
}

export default function FinancePage() {
  const can = useCan();
  const qc = useQueryClient();
  const [range, setRange] = useState(presetRange('year'));
  const { data: s } = useQuery({ queryKey: ['finance-summary', range], queryFn: () => api.get<Summary>('/finance/summary', range), placeholderData: (p) => p });
  const { data: accounts } = useMoneyAccounts();
  const edit = useEditing<MoneyAccount>();
  const [transferOpen, setTransferOpen] = useState(false);
  const refresh = () => ['finance-summary', 'money-accounts', 'dashboard'].forEach((k) => qc.invalidateQueries({ queryKey: [k] }));
  const m = (v?: string) => (v === undefined ? '—' : formatMoney(v));
  const profit = Number(s?.performance.netProfit ?? 0);
  const owedToOthers = s ? Number(s.position.payablesToSuppliers) + Number(s.position.salariesPayable) + Number(s.position.customerAdvances) + Number(s.position.taxPayable) : 0;

  return (
    <div className="space-y-8">
      <PageHeader title="Finance overview" description="Where your money came from, where it went, and where it is now — straight from the ledger." actions={<DateRangeFilter value={range} onChange={setRange} />} />

      <Block title="Capital" subtitle="Money put into the business. This is equity — it is never counted as revenue or profit.">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          <StatCard label="Total invested (all time)" value={m(s?.capital.totalInvested)} />
          <StatCard label="Invested in this period" value={m(s?.capital.investedInPeriod)} />
          <StatCard label="Owner drawings" value={m(s?.capital.ownerDrawings)} />
        </div>
      </Block>

      <Block title="Performance in period" subtitle="Accrual basis: sales count when delivered, costs when incurred.">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
          <StatCard label="Net revenue" value={m(s?.performance.netRevenue)} />
          <StatCard label="Cost of sales" value={m(s?.performance.costOfSales)} />
          <StatCard label="Gross profit" value={m(s?.performance.grossProfit)} />
          <StatCard label="Operating expenses" value={m(s?.performance.operatingExpenses)} />
          <StatCard label={profit < 0 ? 'Net loss' : 'Net profit'} value={m(s?.performance.netProfit)} tone={s ? (profit < 0 ? 'negative' : 'positive') : undefined} />
        </div>
        {s && s.performance.expensesByAccount.length > 0 && (
          <div className="rounded-lg border bg-background p-5">
            <p className="mb-4 text-sm font-medium">Where the money went</p>
            <BreakdownBars items={s.performance.expensesByAccount.map((e) => ({ name: e.name, amount: e.amount }))} total={s.performance.totalExpenses} />
          </div>
        )}
      </Block>

      <Block title="Financial position (today)" subtitle="What you have and what you owe, as of the end of the selected range.">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <StatCard label="Cash available" value={m(s?.position.cashAvailable)} hint="All cash, bank & wallets" />
          <StatCard label="Customers owe you" value={m(s?.position.receivables)} hint="Delivered, not yet paid" />
          <StatCard label="Inventory (at cost)" value={m(s?.position.inventoryValue)} />
          <StatCard label="Fixed assets" value={m(s?.position.fixedAssets)} />
          <StatCard label="You owe suppliers" value={m(s?.position.payablesToSuppliers)} />
          <StatCard label="Salaries payable" value={m(s?.position.salariesPayable)} />
          <StatCard label="Customer prepayments" value={m(s?.position.customerAdvances)} hint="Paid, not yet delivered" />
          <StatCard label="Total owed to others" value={s ? formatMoney(owedToOthers) : '—'} hint={s && Number(s.position.taxPayable) > 0 ? `incl. ${formatMoney(s.position.taxPayable)} VAT` : undefined} />
        </div>
      </Block>

      <Block title="Cash, bank & wallet accounts">
        <div className="flex flex-wrap justify-end gap-2">
          {can('finance.manage') && <><Button variant="outline" size="sm" onClick={() => setTransferOpen(true)}><ArrowLeftRight className="size-3.5" /> Transfer between accounts</Button><Button size="sm" onClick={edit.create}><Plus className="size-3.5" /> Add account</Button></>}
        </div>
        <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-5">
          {accounts?.map((a) => (
            <button key={a.id} type="button" disabled={!can('finance.manage')} onClick={() => edit.edit(a)} className="rounded-lg border bg-background p-4 text-left transition enabled:hover:border-foreground/40 disabled:cursor-default">
              <p className="text-xs text-muted-foreground">{humanize(a.kind)} · {a.ledgerAccount.code}{!a.isActive && ' · inactive'}</p>
              <p className="mt-1 text-sm font-medium">{a.name}</p>
              <p className={`mt-2 text-xl font-semibold tabular-nums ${Number(a.balance) < 0 ? 'text-red-700' : ''}`}>{formatMoney(a.balance)}</p>
            </button>
          ))}
        </div>
      </Block>

      <EntityFormDialog open={edit.open} onOpenChange={edit.setOpen} title={edit.row ? `Edit ${edit.row.name}` : 'New money account'} description={!edit.row && 'A matching ledger account is created automatically.'}
        initial={edit.row ? { name: edit.row.name, bankName: edit.row.bankName ?? '', accountNumber: edit.row.accountNumber ?? '', branch: edit.row.branch ?? '', isActive: edit.row.isActive } : { kind: 'BANK' }}
        fields={[
          { name: 'name', label: 'Name', type: 'text', required: true },
          ...(edit.row ? [] : [{ name: 'kind', label: 'Type', type: 'select' as const, required: true, options: [{ value: 'CASH', label: 'Cash' }, { value: 'BANK', label: 'Bank' }, { value: 'MOBILE_WALLET', label: 'Mobile wallet' }] }]),
          { name: 'bankName', label: 'Bank / provider', type: 'text' },
          { name: 'accountNumber', label: 'Account number', type: 'text' },
          { name: 'branch', label: 'Branch', type: 'text' },
          ...(edit.row ? [{ name: 'isActive', label: 'Active', type: 'switch' as const }] : []),
        ]}
        onSubmit={async (v) => { if (edit.row) await api.patch(`/finance/money-accounts/${edit.row.id}`, v); else await api.post('/finance/money-accounts', v); refresh(); }} />
      <EntityFormDialog open={transferOpen} onOpenChange={setTransferOpen} title="Transfer between accounts" description="e.g. depositing cash to the bank, or settling the payment gateway balance." initial={{ date: today() }}
        fields={[
          { name: 'fromAccountId', label: 'From', type: 'select', required: true, options: (accounts ?? []).map((a) => ({ value: a.id, label: `${a.name} (${formatMoney(a.balance)})` })) },
          { name: 'toAccountId', label: 'To', type: 'select', required: true, options: (accounts ?? []).map((a) => ({ value: a.id, label: a.name })) },
          { name: 'amount', label: 'Amount (৳)', type: 'money', required: true },
          { name: 'date', label: 'Date', type: 'date', required: true },
          { name: 'note', label: 'Note', type: 'text', full: true },
        ]}
        onSubmit={async (v) => { await api.post('/finance/transfers', { ...v, note: v.note ?? undefined }); toast.success('Transfer recorded'); refresh(); }} />
    </div>
  );
}
