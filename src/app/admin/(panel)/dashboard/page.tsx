'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, Boxes, Coins, Landmark, Package, PiggyBank, Receipt, ShoppingCart, TrendingUp, Users, Wallet } from 'lucide-react';
import { PageHeader } from '@/components/admin/page-header';
import { StatCard } from '@/components/admin/stat-card';
import { DateRangeFilter, presetRange } from '@/components/admin/date-range';
import { RevenueExpenseChart, SingleBarChart, SingleLineChart } from '@/components/charts/charts';
import { StatusBadge } from '@/features/account/order-status-badge';
import { api } from '@/lib/api/client';
import { formatDate, formatMoney } from '@/lib/format';
import type { OrderStatus, PaymentStatus } from '@/types/api';

interface Overview {
  kpis: Record<'totalRevenue' | 'grossSales' | 'inventoryValue' | 'totalExpenses' | 'totalInvestments' | 'netProfit' | 'cashAvailable' | 'receivables', string> &
    Record<'totalOrders' | 'totalCustomers' | 'newCustomers' | 'totalProducts' | 'pendingOrders' | 'lowStockCount', number>;
  charts: { month: string; revenue: string; expenses: string; profit: string; orders: number; newCustomers: number }[];
  recentOrders: { id: string; number: string; contactName: string; grandTotal: string; status: OrderStatus; paymentStatus: PaymentStatus; placedAt: string }[];
  recentTransactions: { id: string; number: string; date: string; description: string; amount: string }[];
  lowStock: { variantId: string; sku: string; name: string; available: number; threshold: number }[];
}

function Panel({ title, children, action }: { title: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <section className="rounded-lg border bg-background p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-medium">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export default function DashboardPage() {
  const [range, setRange] = useState(presetRange('year'));
  const { data, isLoading, error } = useQuery({ queryKey: ['dashboard', range], queryFn: () => api.get<Overview>('/dashboard/overview', range), placeholderData: (p) => p });

  const k = data?.kpis;
  const charts = (data?.charts ?? []).map((c) => ({ ...c, revenue: Number(c.revenue), expenses: Number(c.expenses), profit: Number(c.profit) }));

  return (
    <div>
      <PageHeader title="Dashboard" description="Live figures from your orders, ledger and inventory." actions={<DateRangeFilter value={range} onChange={setRange} />} />
      {error && <p className="mb-4 text-sm text-destructive">Could not load the dashboard.</p>}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label="Net revenue" icon={TrendingUp} value={k ? formatMoney(k.totalRevenue) : '—'} hint="Recognised on delivery" />
        <StatCard label="Total expenses" icon={Receipt} value={k ? formatMoney(k.totalExpenses) : '—'} hint="Cost of sales + operating" />
        <StatCard label="Net profit" icon={Coins} value={k ? formatMoney(k.netProfit) : '—'} tone={k ? (Number(k.netProfit) < 0 ? 'negative' : 'positive') : undefined} />
        <StatCard label="Cash available" icon={Wallet} value={k ? formatMoney(k.cashAvailable) : '—'} hint="All cash, bank & wallets" />
        <StatCard label="Orders" icon={ShoppingCart} value={k?.totalOrders ?? '—'} hint={k ? `${k.pendingOrders} awaiting fulfilment` : undefined} />
        <StatCard label="Customers" icon={Users} value={k?.totalCustomers ?? '—'} hint={k ? `${k.newCustomers} new in range` : undefined} />
        <StatCard label="Receivables" icon={Landmark} value={k ? formatMoney(k.receivables) : '—'} hint="Owed by customers" />
        <StatCard label="Capital invested" icon={PiggyBank} value={k ? formatMoney(k.totalInvestments) : '—'} hint="Equity, not revenue" />
        <StatCard label="Active products" icon={Package} value={k?.totalProducts ?? '—'} />
        <StatCard label="Inventory value" icon={Boxes} value={k ? formatMoney(k.inventoryValue) : '—'} hint="At cost" />
        <StatCard label="Low stock" icon={AlertTriangle} value={k?.lowStockCount ?? '—'} hint="Variants at/below threshold" />
        <StatCard label="Gross order value" icon={ShoppingCart} value={k ? formatMoney(k.grossSales) : '—'} hint="Placed, excl. cancelled" />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Panel title="Revenue vs expenses by month">{isLoading && !data ? <div className="h-64 animate-pulse rounded bg-muted" /> : <RevenueExpenseChart data={charts} />}</Panel>
        <Panel title="Profit / loss by month">{isLoading && !data ? <div className="h-56 animate-pulse rounded bg-muted" /> : <SingleLineChart data={charts} dataKey="profit" name="Profit" />}</Panel>
        <Panel title="Orders per month">{isLoading && !data ? <div className="h-56 animate-pulse rounded bg-muted" /> : <SingleBarChart data={charts} dataKey="orders" name="Orders" />}</Panel>
        <Panel title="New customers per month">{isLoading && !data ? <div className="h-56 animate-pulse rounded bg-muted" /> : <SingleBarChart data={charts} dataKey="newCustomers" name="New customers" />}</Panel>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Panel title="Recent orders" action={<Link href="/admin/orders" className="text-xs underline">All orders</Link>}>
          <ul className="divide-y">
            {data?.recentOrders.map((o) => (
              <li key={o.id}>
                <Link href={`/admin/orders/${o.id}`} className="flex items-center justify-between gap-2 py-2.5 text-sm hover:underline">
                  <span>
                    {o.number}
                    <span className="block text-xs text-muted-foreground">{o.contactName}</span>
                  </span>
                  <span className="flex items-center gap-2"><StatusBadge status={o.status} /><span className="tabular-nums">{formatMoney(o.grandTotal)}</span></span>
                </Link>
              </li>
            ))}
            {data && !data.recentOrders.length && <li className="py-6 text-center text-sm text-muted-foreground">No orders yet</li>}
          </ul>
        </Panel>
        <Panel title="Recent transactions" action={<Link href="/admin/accounting" className="text-xs underline">Ledger</Link>}>
          <ul className="divide-y">
            {data?.recentTransactions.map((t) => (
              <li key={t.id} className="flex items-start justify-between gap-3 py-2.5 text-sm">
                <span className="min-w-0">
                  <span className="line-clamp-1">{t.description}</span>
                  <span className="text-xs text-muted-foreground">{t.number} · {formatDate(t.date)}</span>
                </span>
                <span className="shrink-0 tabular-nums">{formatMoney(t.amount)}</span>
              </li>
            ))}
            {data && !data.recentTransactions.length && <li className="py-6 text-center text-sm text-muted-foreground">No transactions yet</li>}
          </ul>
        </Panel>
        <Panel title="Low stock" action={<Link href="/admin/inventory?lowStock=true" className="text-xs underline">Inventory</Link>}>
          <ul className="divide-y">
            {data?.lowStock.map((l) => (
              <li key={l.variantId} className="flex justify-between gap-3 py-2.5 text-sm">
                <span className="min-w-0"><span className="line-clamp-1">{l.name}</span><span className="text-xs text-muted-foreground">{l.sku}</span></span>
                <span className={l.available <= 0 ? 'font-medium text-red-700' : 'text-amber-700'}>{l.available} left</span>
              </li>
            ))}
            {data && !data.lowStock.length && <li className="py-6 text-center text-sm text-muted-foreground">All stock levels healthy</li>}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
