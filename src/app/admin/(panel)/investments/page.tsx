'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/admin/page-header';
import { DataTable } from '@/components/admin/data-table';
import { StatCard } from '@/components/admin/stat-card';
import { ExportMenu } from '@/components/admin/export-menu';
import { presetRange } from '@/components/admin/date-range';
import { EntityFormDialog, today, useEditing } from '@/components/admin/entity-form-dialog';
import { BreakdownBars, SingleBarChart } from '@/components/charts/charts';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useMoneyAccounts } from '@/features/admin/money-accounts';
import { useCan } from '@/hooks/use-can';
import { useListState } from '@/hooks/use-list-state';
import { api } from '@/lib/api/client';
import { formatDate, formatMoney, humanize } from '@/lib/format';

interface Investment { id: string; number: string; amount: string; date: string; type: string; purpose: string | null; voidedAt: string | null; investor: { name: string }; moneyAccount: { name: string } | null; recordedBy: { name: string } }
interface Investor { id: string; name: string; email: string | null; phone: string | null; notes: string | null; totalInvested: string; investmentCount: number }
interface Overview { totalInvested: string; capitalBalance: string; byInvestor: { id: string; name: string; amount: string; sharePercent: number }[]; byType: { type: string; amount: string }[]; monthly: { month: string; amount: string }[]; utilization: Record<'cash' | 'inventory' | 'fixedAssets' | 'receivables' | 'otherAssets' | 'liabilities' | 'accumulatedProfitOrLoss' | 'netWorth', string> }

const TYPES = ['INITIAL_CAPITAL', 'ADDITIONAL_CAPITAL', 'OWNER_INVESTMENT', 'PARTNER_INVESTMENT', 'EQUIPMENT_INVESTMENT', 'INFRASTRUCTURE_INVESTMENT', 'OTHER'];

export default function InvestmentsPage() {
  const can = useCan();
  const qc = useQueryClient();
  const list = useListState();
  const { data: overview } = useQuery({ queryKey: ['investment-overview'], queryFn: () => api.get<Overview>('/investments/overview') });
  const { data, isLoading } = useQuery({ queryKey: ['investments', list.query], queryFn: () => api.list<Investment>('/investments', list.query), placeholderData: (p) => p });
  const { data: investors } = useQuery({ queryKey: ['investors'], queryFn: () => api.get<Investor[]>('/investments/investors') });
  const { data: accounts } = useMoneyAccounts();
  const [recordOpen, setRecordOpen] = useState(false);
  const [voidFor, setVoidFor] = useState<Investment | null>(null);
  const investor = useEditing<Investor>();
  const refresh = () => ['investments', 'investment-overview', 'investors', 'money-accounts', 'finance-summary'].forEach((k) => qc.invalidateQueries({ queryKey: [k] }));
  const u = overview?.utilization;
  const pl = Number(u?.accumulatedProfitOrLoss ?? 0);

  return (
    <div>
      <PageHeader title="Investments" description="Capital put into the business. Recorded as equity — never as revenue."
        actions={<><ExportMenu report="investments" range={presetRange('all')} />{can('investments.manage') && <><Button variant="outline" onClick={investor.create}>Add investor</Button><Button onClick={() => setRecordOpen(true)}><Plus className="size-4" /> Record investment</Button></>}</>} />
      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label="Total capital invested" value={overview ? formatMoney(overview.totalInvested) : '—'} />
        <StatCard label="Cash still available" value={u ? formatMoney(u.cash) : '—'} hint="Across all accounts" />
        <StatCard label={pl < 0 ? 'Accumulated loss' : 'Accumulated profit'} value={u ? formatMoney(Math.abs(pl)) : '—'} tone={u ? (pl < 0 ? 'negative' : 'positive') : undefined} />
        <StatCard label="Net worth (equity)" value={u ? formatMoney(u.netWorth) : '—'} hint="Assets − liabilities" />
      </div>
      <Tabs defaultValue="overview">
        <TabsList><TabsTrigger value="overview">Overview</TabsTrigger><TabsTrigger value="history">History</TabsTrigger><TabsTrigger value="investors">Investors</TabsTrigger></TabsList>
        <TabsContent value="overview" className="mt-3 grid gap-4 lg:grid-cols-2">
          <section className="rounded-lg border bg-background p-5">
            <h2 className="mb-1 text-sm font-medium">Where the capital is now</h2>
            <p className="mb-4 text-xs text-muted-foreground">Invested capital plus profit (or minus losses) equals what the business owns minus what it owes.</p>
            {u && (
              <ul className="space-y-2 text-sm">
                {([['Cash & bank', u.cash], ['Inventory', u.inventory], ['Fixed assets', u.fixedAssets], ['Receivables', u.receivables], ['Other assets', u.otherAssets]] as const).map(([k, v]) => <li key={k} className="flex justify-between"><span className="text-muted-foreground">{k}</span><span className="tabular-nums">{formatMoney(v)}</span></li>)}
                <li className="flex justify-between border-t pt-2"><span className="text-muted-foreground">Less: liabilities</span><span className="tabular-nums">−{formatMoney(u.liabilities)}</span></li>
                <li className="flex justify-between font-semibold"><span>Net worth</span><span className="tabular-nums">{formatMoney(u.netWorth)}</span></li>
              </ul>
            )}
          </section>
          <section className="rounded-lg border bg-background p-5">
            <h2 className="mb-4 text-sm font-medium">By investor</h2>
            {overview?.byInvestor.length ? <BreakdownBars items={overview.byInvestor} total={overview.totalInvested} /> : <p className="text-sm text-muted-foreground">No investments yet.</p>}
          </section>
          <section className="rounded-lg border bg-background p-5 lg:col-span-2">
            <h2 className="mb-4 text-sm font-medium">Capital invested per month</h2>
            <SingleBarChart data={(overview?.monthly ?? []).map((m) => ({ month: m.month, amount: Number(m.amount) }))} dataKey="amount" name="Invested" money />
          </section>
        </TabsContent>
        <TabsContent value="history" className="mt-3">
          <DataTable search={{ value: list.searchInput, onChange: list.setSearchInput }} rows={data?.items} meta={data?.meta} onPageChange={list.setPage} loading={isLoading} rowKey={(r) => r.id}
            columns={[
              { key: 'date', header: 'Date', cell: (r) => <span>{formatDate(r.date)}<span className="block text-xs text-muted-foreground">{r.number}</span></span> },
              { key: 'investor', header: 'Investor', cell: (r) => r.investor.name },
              { key: 'type', header: 'Type', cell: (r) => humanize(r.type) },
              { key: 'into', header: 'Received in', cell: (r) => r.moneyAccount?.name ?? 'In-kind (assets)' },
              { key: 'purpose', header: 'Purpose', cell: (r) => r.purpose ?? '—' },
              { key: 'amount', header: 'Amount', align: 'right', cell: (r) => <span className={r.voidedAt ? 'text-muted-foreground line-through' : 'tabular-nums'}>{formatMoney(r.amount)}</span> },
              { key: 'act', header: '', align: 'right', cell: (r) => (r.voidedAt ? <span className="text-xs text-muted-foreground">Voided</span> : can('investments.manage') && <Button size="xs" variant="ghost" onClick={() => setVoidFor(r)}>Void</Button>) },
            ]}
          />
        </TabsContent>
        <TabsContent value="investors" className="mt-3">
          <DataTable rows={investors} rowKey={(r) => r.id} onRowClick={can('investments.manage') ? investor.edit : undefined}
            columns={[
              { key: 'name', header: 'Investor', cell: (r) => <span>{r.name}<span className="block text-xs text-muted-foreground">{[r.phone, r.email].filter(Boolean).join(' · ')}</span></span> },
              { key: 'count', header: 'Investments', align: 'right', cell: (r) => r.investmentCount },
              { key: 'total', header: 'Total invested', align: 'right', cell: (r) => formatMoney(r.totalInvested) },
            ]}
          />
        </TabsContent>
      </Tabs>
      <EntityFormDialog open={recordOpen} onOpenChange={setRecordOpen} title="Record investment" description="Cash goes to the chosen account; leave it empty for in-kind contributions (equipment), which are recorded as fixed assets."
        initial={{ date: today(), type: 'OWNER_INVESTMENT', paymentMethod: 'BANK_TRANSFER' }}
        fields={[
          { name: 'investorId', label: 'Investor', type: 'select', required: true, options: (investors ?? []).map((i) => ({ value: i.id, label: i.name })) },
          { name: 'amount', label: 'Amount (৳)', type: 'money', required: true },
          { name: 'date', label: 'Date', type: 'date', required: true },
          { name: 'type', label: 'Type', type: 'select', required: true, options: TYPES.map((t) => ({ value: t, label: humanize(t) })) },
          { name: 'moneyAccountId', label: 'Received in', type: 'select', empty: 'In-kind (no cash)', options: (accounts ?? []).filter((a) => a.isActive).map((a) => ({ value: a.id, label: a.name })) },
          { name: 'paymentMethod', label: 'Payment method', type: 'select', options: [{ value: 'BANK_TRANSFER', label: 'Bank transfer' }, { value: 'CASH', label: 'Cash' }, { value: 'BKASH', label: 'bKash' }, { value: 'NAGAD', label: 'Nagad' }] },
          { name: 'source', label: 'Source of funds', type: 'text' },
          { name: 'purpose', label: 'Purpose', type: 'text' },
          { name: 'documentUrl', label: 'Supporting document', type: 'file' },
          { name: 'description', label: 'Description', type: 'textarea' },
          { name: 'notes', label: 'Notes', type: 'textarea' },
        ]}
        onSubmit={async (v) => { await api.post('/investments', v); toast.success('Investment recorded'); refresh(); }} />
      <EntityFormDialog open={investor.open} onOpenChange={investor.setOpen} title={investor.row ? 'Edit investor' : 'New investor'}
        initial={investor.row ? { name: investor.row.name, email: investor.row.email ?? '', phone: investor.row.phone ?? '', notes: investor.row.notes ?? '' } : {}}
        fields={[{ name: 'name', label: 'Name', type: 'text', required: true }, { name: 'phone', label: 'Phone', type: 'tel' }, { name: 'email', label: 'Email', type: 'email' }, { name: 'notes', label: 'Notes', type: 'textarea' }]}
        onSubmit={async (v) => { if (investor.row) await api.put(`/investments/investors/${investor.row.id}`, v); else await api.post('/investments/investors', v); refresh(); }} />
      <EntityFormDialog open={!!voidFor} onOpenChange={(o) => !o && setVoidFor(null)} title={`Void ${voidFor?.number ?? ''}?`} description="A reversing entry is posted. The record is kept for audit." submitLabel="Void"
        fields={[{ name: 'reason', label: 'Reason', type: 'text', required: true, full: true }]}
        onSubmit={async (v) => { await api.post(`/investments/${voidFor!.id}/void`, v); refresh(); }} />
    </div>
  );
}
