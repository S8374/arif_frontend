'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/admin/page-header';
import { DataTable } from '@/components/admin/data-table';
import { NativeSelect } from '@/components/admin/native-select';
import { DateRangeFilter, presetRange } from '@/components/admin/date-range';
import { EntityFormDialog, useEditing } from '@/components/admin/entity-form-dialog';
import { ExportMenu } from '@/components/admin/export-menu';
import { ConfirmButton } from '@/components/shared/confirm-button';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { StatusBadge } from '@/features/account/order-status-badge';
import { BalanceSheet, CashFlow, ProfitAndLoss, TrialBalance } from '@/features/admin/accounting/statements';
import { LedgerSheet } from '@/features/admin/accounting/ledger-sheet';
import { ManualJournalDialog } from '@/features/admin/accounting/manual-journal-dialog';
import { useCan } from '@/hooks/use-can';
import { useListState } from '@/hooks/use-list-state';
import { api } from '@/lib/api/client';
import { errorMessage } from '@/lib/api/errors';
import { formatDate, formatMoney, humanize } from '@/lib/format';

interface Account { id: string; code: string; name: string; type: string; subtype: string; isSystem: boolean; isActive: boolean; isMoneyAccount: boolean; balance: string; description: string | null }
interface Journal { id: string; number: string; date: string; description: string; sourceType: string | null; reversesId: string | null; postedBy: { name: string } | null; reversedBy: { number: string } | null; lines: { id: string; debit: string; credit: string; memo: string | null; account: { code: string; name: string } }[] }
interface Period { id: string; name: string; startDate: string; endDate: string; status: string; closedAt: string | null }

const TYPES = ['ASSET', 'LIABILITY', 'EQUITY', 'REVENUE', 'EXPENSE'];
const SUBTYPES: Record<string, string[]> = {
  ASSET: ['OTHER_ASSET', 'FIXED_ASSET', 'INVENTORY', 'ACCOUNTS_RECEIVABLE'], LIABILITY: ['OTHER_LIABILITY', 'TAX_PAYABLE', 'ACCOUNTS_PAYABLE'],
  EQUITY: ['OWNER_CAPITAL', 'OWNER_DRAWINGS', 'RETAINED_EARNINGS'], REVENUE: ['SALES', 'OTHER_INCOME', 'SALES_RETURNS'], EXPENSE: ['OPERATING_EXPENSE', 'COST_OF_GOODS_SOLD', 'PAYROLL_EXPENSE'],
};

export default function AccountingPage() {
  const can = useCan();
  const qc = useQueryClient();
  const [range, setRange] = useState(presetRange('year'));
  const [statement, setStatement] = useState<'pl' | 'bs' | 'cf' | 'tb'>('pl');
  const [glAccount, setGlAccount] = useState<string | null>(null);
  const [manualOpen, setManualOpen] = useState(false);
  const [accountType, setAccountType] = useState('EXPENSE');
  const accountDialog = useEditing<Account>();
  const periodDialog = useEditing<Period>();
  const jl = useListState({ sourceType: '' });
  const { data: accounts } = useQuery({ queryKey: ['accounts'], queryFn: () => api.get<Account[]>('/accounting/accounts') });
  const { data: journals, isLoading: jLoading } = useQuery({ queryKey: ['journals', jl.query, range], queryFn: () => api.list<Journal>('/accounting/journals', { ...jl.query, ...range }), placeholderData: (p) => p });
  const { data: periods } = useQuery({ queryKey: ['periods'], queryFn: () => api.get<Period[]>('/accounting/periods') });
  const refresh = () => ['accounts', 'journals', 'pl', 'bs', 'cf', 'tb', 'gl', 'periods', 'finance-summary', 'money-accounts'].forEach((k) => qc.invalidateQueries({ queryKey: [k] }));
  const manage = can('accounting.manage');

  return (
    <div>
      <PageHeader title="Accounting" description="Double-entry general ledger. Every figure in the system is derived from these entries."
        actions={<><DateRangeFilter value={range} onChange={setRange} />{manage && <Button onClick={() => setManualOpen(true)}><Plus className="size-4" /> Journal entry</Button>}</>} />
      <Tabs defaultValue="statements">
        <TabsList><TabsTrigger value="statements">Statements</TabsTrigger><TabsTrigger value="journal">Journal</TabsTrigger><TabsTrigger value="accounts">Chart of accounts</TabsTrigger><TabsTrigger value="periods">Periods</TabsTrigger></TabsList>

        <TabsContent value="statements" className="mt-3">
          <div className="rounded-lg border bg-background p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-1">
                {([['pl', 'Profit & loss'], ['bs', 'Balance sheet'], ['cf', 'Cash flow'], ['tb', 'Trial balance']] as const).map(([k, l]) => (
                  <button key={k} type="button" onClick={() => setStatement(k)} className={`rounded-md px-3 py-1.5 text-sm ${statement === k ? 'bg-foreground text-background' : 'text-muted-foreground hover:bg-muted'}`}>{l}</button>
                ))}
              </div>
              {statement === 'pl' && <ExportMenu report="profit-and-loss" range={range} />}
              {statement === 'bs' && <ExportMenu report="balance-sheet" range={range} />}
            </div>
            <p className="mb-4 text-xs text-muted-foreground">{statement === 'bs' || statement === 'tb' ? `As of ${formatDate(range.to)}` : `${formatDate(range.from)} – ${formatDate(range.to)}`} · click an account to see its ledger</p>
            {statement === 'pl' && <ProfitAndLoss range={range} onPick={setGlAccount} />}
            {statement === 'bs' && <BalanceSheet asOf={range.to} onPick={setGlAccount} />}
            {statement === 'cf' && <CashFlow range={range} />}
            {statement === 'tb' && <TrialBalance asOf={range.to} onPick={setGlAccount} />}
          </div>
        </TabsContent>

        <TabsContent value="journal" className="mt-3">
          <DataTable
            search={{ value: jl.searchInput, onChange: jl.setSearchInput, placeholder: 'Entry no. or description' }}
            toolbar={<NativeSelect aria-label="Source" value={jl.filters.sourceType} onChange={(e) => jl.setFilter('sourceType', e.target.value)}><option value="">All sources</option>{['ORDER', 'PAYMENT', 'REFUND', 'EXPENSE', 'INVESTMENT', 'PAYROLL', 'PAYSLIP', 'ADVANCE', 'GOODS_RECEIPT', 'SUPPLIER_PAYMENT', 'STOCK_ADJUSTMENT', 'FUND_TRANSFER', 'MANUAL'].map((s) => <option key={s} value={s}>{humanize(s)}</option>)}</NativeSelect>}
            rows={journals?.items} meta={journals?.meta} onPageChange={jl.setPage} loading={jLoading} rowKey={(r) => r.id}
            columns={[
              { key: 'date', header: 'Date', cell: (r) => <span>{formatDate(r.date)}<span className="block text-xs text-muted-foreground">{r.number}</span></span> },
              { key: 'desc', header: 'Description', className: 'whitespace-normal', cell: (r) => <span>{r.description}<span className="block text-xs text-muted-foreground">{r.sourceType ? humanize(r.sourceType) : 'Manual'}{r.postedBy && ` · ${r.postedBy.name}`}{r.reversedBy && ` · reversed by ${r.reversedBy.number}`}</span></span> },
              {
                key: 'lines', header: 'Lines', className: 'whitespace-normal',
                cell: (r) => (
                  <table className="text-xs"><tbody>{r.lines.map((l) => (
                    <tr key={l.id}><td className={`pr-3 ${Number(l.credit) ? 'pl-4' : ''}`}>{l.account.code} {l.account.name}</td><td className="w-24 text-right tabular-nums">{Number(l.debit) ? formatMoney(l.debit, { decimals: true }) : ''}</td><td className="w-24 text-right tabular-nums">{Number(l.credit) ? formatMoney(l.credit, { decimals: true }) : ''}</td></tr>
                  ))}</tbody></table>
                ),
              },
              {
                key: 'act', header: '', align: 'right',
                cell: (r) => manage && !r.sourceType && !r.reversedBy && !r.reversesId && (
                  <ConfirmButton size="xs" variant="ghost" title={`Reverse ${r.number}?`} description="Posts an opposite entry dated today. The original remains for audit." confirmLabel="Reverse"
                    onConfirm={async () => { try { await api.post(`/accounting/journals/${r.id}/reverse`, { reason: 'Reversed from admin' }); toast.success('Entry reversed'); refresh(); } catch (e) { toast.error(errorMessage(e)); } }}>Reverse</ConfirmButton>
                ),
              },
            ]}
          />
        </TabsContent>

        <TabsContent value="accounts" className="mt-3 space-y-3">
          {manage && <div className="flex justify-end"><Button size="sm" onClick={() => { setAccountType('EXPENSE'); accountDialog.create(); }}><Plus className="size-3.5" /> Add account</Button></div>}
          <DataTable rows={accounts} rowKey={(r) => r.id} onRowClick={(r) => setGlAccount(r.id)}
            columns={[
              { key: 'code', header: 'Code', cell: (r) => <span className="font-mono">{r.code}</span> },
              { key: 'name', header: 'Account', cell: (r) => <span>{r.name}{r.isSystem && <span className="ml-2 text-[10px] text-muted-foreground">system</span>}{r.isMoneyAccount && <span className="ml-2 text-[10px] text-muted-foreground">cash/bank</span>}</span> },
              { key: 'type', header: 'Type', cell: (r) => <span className="text-xs">{humanize(r.type)} · {humanize(r.subtype)}</span> },
              { key: 'balance', header: 'Balance', align: 'right', cell: (r) => <span className={`tabular-nums ${Number(r.balance) < 0 ? 'text-red-700' : ''}`}>{formatMoney(r.balance, { decimals: true })}</span> },
              { key: 'status', header: '', cell: (r) => !r.isActive && <StatusBadge status="ARCHIVED" /> },
              { key: 'edit', header: '', align: 'right', cell: (r) => manage && <span onClick={(e) => e.stopPropagation()}><Button size="xs" variant="ghost" onClick={() => accountDialog.edit(r)}>Edit</Button></span> },
            ]}
          />
        </TabsContent>

        <TabsContent value="periods" className="mt-3 space-y-3">
          <p className="text-sm text-muted-foreground">Closing a period locks it: nothing can be posted with a date inside it. Use this after month-end review.</p>
          {manage && <div className="flex justify-end"><Button size="sm" onClick={periodDialog.create}><Plus className="size-3.5" /> New period</Button></div>}
          <DataTable rows={periods} rowKey={(r) => r.id} empty="No periods defined. Postings are allowed on any date until you create and close periods."
            columns={[
              { key: 'name', header: 'Period', cell: (r) => r.name },
              { key: 'range', header: 'Dates', cell: (r) => `${formatDate(r.startDate)} – ${formatDate(r.endDate)}` },
              { key: 'status', header: 'Status', cell: (r) => <StatusBadge status={r.status === 'OPEN' ? 'ACTIVE' : 'ARCHIVED'} /> },
              { key: 'act', header: '', align: 'right', cell: (r) => manage && (
                <ConfirmButton size="xs" variant="outline" title={`${r.status === 'OPEN' ? 'Close' : 'Reopen'} ${r.name}?`} confirmLabel={r.status === 'OPEN' ? 'Close period' : 'Reopen'}
                  onConfirm={async () => { try { await api.post(`/accounting/periods/${r.id}/status`, { status: r.status === 'OPEN' ? 'CLOSED' : 'OPEN' }); refresh(); } catch (e) { toast.error(errorMessage(e)); } }}>{r.status === 'OPEN' ? 'Close' : 'Reopen'}</ConfirmButton>
              ) },
            ]}
          />
        </TabsContent>
      </Tabs>

      <LedgerSheet accountId={glAccount} range={range} onClose={() => setGlAccount(null)} />
      <ManualJournalDialog open={manualOpen} onOpenChange={setManualOpen} accounts={accounts ?? []} onDone={refresh} />
      <EntityFormDialog open={accountDialog.open} onOpenChange={accountDialog.setOpen} title={accountDialog.row ? `Edit ${accountDialog.row.code}` : 'New account'}
        initial={accountDialog.row ? { name: accountDialog.row.name, description: accountDialog.row.description ?? '', isActive: accountDialog.row.isActive } : { type: accountType }}
        fields={accountDialog.row
          ? [{ name: 'name', label: 'Name', type: 'text', required: true }, { name: 'description', label: 'Description', type: 'text', full: true }, { name: 'isActive', label: 'Active', type: 'switch' }]
          : [
              { name: 'code', label: 'Code (4–6 digits)', type: 'text', required: true },
              { name: 'name', label: 'Name', type: 'text', required: true },
              { name: 'type', label: 'Type', type: 'select', required: true, options: TYPES.map((t) => ({ value: t, label: humanize(t) })) },
              { name: 'subtype', label: 'Subtype', type: 'select', required: true, hint: 'Cash/bank accounts are created from Finance', options: Object.entries(SUBTYPES).flatMap(([t, subs]) => subs.map((s) => ({ value: s, label: `${humanize(t)} · ${humanize(s)}` }))) },
              { name: 'description', label: 'Description', type: 'text', full: true },
            ]}
        onSubmit={async (v) => { if (accountDialog.row) await api.patch(`/accounting/accounts/${accountDialog.row.id}`, v); else await api.post('/accounting/accounts', v); refresh(); }} />
      <EntityFormDialog open={periodDialog.open} onOpenChange={periodDialog.setOpen} title="New financial period"
        fields={[{ name: 'name', label: 'Name', type: 'text', required: true, placeholder: 'November 2026' }, { name: 'startDate', label: 'Start', type: 'date', required: true }, { name: 'endDate', label: 'End', type: 'date', required: true }]}
        onSubmit={async (v) => { await api.post('/accounting/periods', v); refresh(); }} />
    </div>
  );
}
