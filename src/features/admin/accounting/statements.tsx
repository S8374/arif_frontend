'use client';

import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, AlertTriangle } from 'lucide-react';
import { api } from '@/lib/api/client';
import { formatMoney } from '@/lib/format';

type Line = { code: string; name: string; amount: string };
const Lines = ({ items, onPick }: { items: (Line & { accountId?: string })[]; onPick?: (id: string) => void }) => (
  <>{items.map((l) => (
    <tr key={l.code} className="text-sm"><td className="py-1 pl-4 text-muted-foreground">{l.code}</td><td>{onPick && l.accountId ? <button type="button" className="hover:underline" onClick={() => onPick(l.accountId!)}>{l.name}</button> : l.name}</td><td className="text-right tabular-nums">{formatMoney(l.amount, { decimals: true })}</td></tr>
  ))}</>
);
const Total = ({ label, value, strong }: { label: string; value: string; strong?: boolean }) => (
  <tr className={`border-t ${strong ? 'font-semibold' : 'font-medium'}`}><td /><td className="py-2">{label}</td><td className="text-right tabular-nums">{formatMoney(value, { decimals: true })}</td></tr>
);
const Head = ({ label }: { label: string }) => <tr><td colSpan={3} className="pt-4 text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</td></tr>;
const Check = ({ ok, okText, badText }: { ok: boolean; okText: string; badText: string }) => (
  <p className={`flex items-center gap-1.5 text-xs ${ok ? 'text-emerald-700' : 'text-red-700'}`}>{ok ? <CheckCircle2 className="size-3.5" /> : <AlertTriangle className="size-3.5" />}{ok ? okText : badText}</p>
);

export function ProfitAndLoss({ range, onPick }: { range: { from: string; to: string }; onPick: (id: string) => void }) {
  const { data: d } = useQuery({ queryKey: ['pl', range], queryFn: () => api.get<{ revenue: Line[]; netRevenue: string; costOfSales: Line[]; totalCostOfSales: string; grossProfit: string; grossMarginPercent: number; operatingExpenses: Line[]; totalOperatingExpenses: string; operatingProfit: string; otherIncome: Line[]; totalOtherIncome: string; netProfit: string }>('/accounting/reports/profit-and-loss', range) });
  if (!d) return <div className="h-64 animate-pulse rounded bg-muted" />;
  return (
    <table className="w-full max-w-2xl"><tbody>
      <Head label="Revenue" /><Lines items={d.revenue} onPick={onPick} /><Total label="Net revenue" value={d.netRevenue} />
      <Head label="Cost of sales" /><Lines items={d.costOfSales} onPick={onPick} /><Total label={`Gross profit (${d.grossMarginPercent}% margin)`} value={d.grossProfit} />
      <Head label="Operating expenses" /><Lines items={d.operatingExpenses} onPick={onPick} /><Total label="Operating profit" value={d.operatingProfit} />
      {d.otherIncome.length > 0 && <><Head label="Other income" /><Lines items={d.otherIncome} onPick={onPick} /></>}
      <Total label={Number(d.netProfit) < 0 ? 'Net loss' : 'Net profit'} value={d.netProfit} strong />
    </tbody></table>
  );
}

export function BalanceSheet({ asOf, onPick }: { asOf: string; onPick: (id: string) => void }) {
  const { data: d } = useQuery({ queryKey: ['bs', asOf], queryFn: () => api.get<{ assets: Line[]; totalAssets: string; liabilities: Line[]; totalLiabilities: string; equity: Line[]; currentEarnings: string; totalEquity: string; balanced: boolean }>('/accounting/reports/balance-sheet', { asOf }) });
  if (!d) return <div className="h-64 animate-pulse rounded bg-muted" />;
  return (
    <div className="space-y-3">
      <Check ok={d.balanced} okText="Assets = Liabilities + Equity" badText="Balance sheet does not balance — investigate immediately" />
      <table className="w-full max-w-2xl"><tbody>
        <Head label="Assets" /><Lines items={d.assets} onPick={onPick} /><Total label="Total assets" value={d.totalAssets} strong />
        <Head label="Liabilities" /><Lines items={d.liabilities} onPick={onPick} /><Total label="Total liabilities" value={d.totalLiabilities} />
        <Head label="Equity" /><Lines items={d.equity} onPick={onPick} />
        <tr className="text-sm"><td /><td className="py-1">Current earnings (profit/loss to date)</td><td className="text-right tabular-nums">{formatMoney(d.currentEarnings, { decimals: true })}</td></tr>
        <Total label="Total equity" value={d.totalEquity} />
        <Total label="Liabilities + equity" value={String(Number(d.totalLiabilities) + Number(d.totalEquity))} strong />
      </tbody></table>
    </div>
  );
}

export function CashFlow({ range }: { range: { from: string; to: string } }) {
  const { data: d } = useQuery({ queryKey: ['cf', range], queryFn: () => api.get<{ operating: { label: string; amount: string }[]; netOperating: string; investing: { label: string; amount: string }[]; netInvesting: string; financing: { label: string; amount: string }[]; netFinancing: string; netChange: string; openingCash: string; closingCash: string; reconciles: boolean }>('/accounting/reports/cash-flow', range) });
  if (!d) return <div className="h-64 animate-pulse rounded bg-muted" />;
  const sec = (label: string, items: { label: string; amount: string }[], total: string) => (
    <><Head label={label} />{items.map((i) => <tr key={i.label} className="text-sm"><td /><td className="py-1">{i.label}</td><td className="text-right tabular-nums">{formatMoney(i.amount, { decimals: true })}</td></tr>)}<Total label={`Net cash from ${label.toLowerCase()}`} value={total} /></>
  );
  return (
    <div className="space-y-3">
      <Check ok={d.reconciles} okText="Opening cash + net change = closing cash" badText="Cash flow does not reconcile" />
      <table className="w-full max-w-2xl"><tbody>
        <tr className="text-sm"><td /><td className="py-1">Opening cash</td><td className="text-right tabular-nums">{formatMoney(d.openingCash, { decimals: true })}</td></tr>
        {sec('Operating activities', d.operating, d.netOperating)}
        {sec('Investing activities', d.investing, d.netInvesting)}
        {sec('Financing activities', d.financing, d.netFinancing)}
        <Total label="Net change in cash" value={d.netChange} />
        <Total label="Closing cash" value={d.closingCash} strong />
      </tbody></table>
    </div>
  );
}

export function TrialBalance({ asOf, onPick }: { asOf: string; onPick: (id: string) => void }) {
  const { data: d } = useQuery({ queryKey: ['tb', asOf], queryFn: () => api.get<{ lines: { accountId: string; code: string; name: string; debit: string; credit: string }[]; totalDebit: string; totalCredit: string; balanced: boolean }>('/accounting/reports/trial-balance', { asOf }) });
  if (!d) return <div className="h-64 animate-pulse rounded bg-muted" />;
  return (
    <div className="space-y-3">
      <Check ok={d.balanced} okText="Total debits equal total credits" badText="Trial balance is out of balance" />
      <table className="w-full max-w-3xl text-sm">
        <thead><tr className="text-left text-xs text-muted-foreground"><th className="py-2 font-normal">Code</th><th className="font-normal">Account</th><th className="text-right font-normal">Debit</th><th className="text-right font-normal">Credit</th></tr></thead>
        <tbody>
          {d.lines.map((l) => <tr key={l.accountId} className="border-t"><td className="py-1.5 text-muted-foreground">{l.code}</td><td><button type="button" className="hover:underline" onClick={() => onPick(l.accountId)}>{l.name}</button></td><td className="text-right tabular-nums">{Number(l.debit) ? formatMoney(l.debit, { decimals: true }) : ''}</td><td className="text-right tabular-nums">{Number(l.credit) ? formatMoney(l.credit, { decimals: true }) : ''}</td></tr>)}
          <tr className="border-t font-semibold"><td /><td className="py-2">Total</td><td className="text-right tabular-nums">{formatMoney(d.totalDebit, { decimals: true })}</td><td className="text-right tabular-nums">{formatMoney(d.totalCredit, { decimals: true })}</td></tr>
        </tbody>
      </table>
    </div>
  );
}
