'use client';

import { Bar, BarChart, CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatMoney } from '@/lib/format';

/**
 * Chart conventions (dataviz method): one y-axis per chart, ≤24px bars with
 * 4px rounded data-ends, 2px lines, recessive grid, tooltip on hover, legend
 * for ≥2 series, text in text colours (never series colours).
 */
const AXIS = { stroke: 'var(--viz-axis)', fontSize: 11, tickLine: false, axisLine: false } as const;

const compact = (v: number) => (Math.abs(v) >= 1e6 ? `${(v / 1e6).toFixed(1)}M` : Math.abs(v) >= 1e3 ? `${Math.round(v / 1e3)}k` : String(v));

const monthLabel = (m: string) => {
  const [y, mo] = m.split('-').map(Number);
  return new Date(Date.UTC(y!, mo! - 1, 1)).toLocaleString('en-GB', { month: 'short', timeZone: 'UTC' });
};

function TooltipBox({ active, payload, label, money = true }: { active?: boolean; payload?: { name: string; value: number; color: string }[]; label?: string; money?: boolean }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-md border bg-background px-3 py-2 text-xs shadow-md">
      <p className="mb-1 font-medium">{label ? monthLabel(label) : ''} {label?.slice(0, 4)}</p>
      {payload.map((p) => (
        <p key={p.name} className="flex items-center gap-2">
          <span className="size-2 rounded-full" style={{ background: p.color }} />
          <span className="text-muted-foreground">{p.name}</span>
          <span className="ml-auto pl-3 tabular-nums text-foreground">{money ? formatMoney(p.value) : p.value.toLocaleString()}</span>
        </p>
      ))}
    </div>
  );
}

export function Legend({ items }: { items: { label: string; color: string }[] }) {
  return (
    <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
      {items.map((i) => (
        <span key={i.label} className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm" style={{ background: i.color }} /> {i.label}
        </span>
      ))}
    </div>
  );
}

export function RevenueExpenseChart({ data }: { data: { month: string; revenue: number; expenses: number }[] }) {
  return (
    <div className="space-y-3">
      <Legend items={[{ label: 'Revenue', color: 'var(--viz-series-1)' }, { label: 'Expenses', color: 'var(--viz-series-2)' }]} />
      <div className="h-64">
        <ResponsiveContainer>
          <BarChart data={data} barGap={2} barCategoryGap="28%">
            <CartesianGrid vertical={false} stroke="var(--viz-grid)" />
            <XAxis dataKey="month" tickFormatter={monthLabel} {...AXIS} />
            <YAxis tickFormatter={compact} width={44} {...AXIS} />
            <Tooltip content={<TooltipBox />} cursor={{ fill: 'var(--muted)', opacity: 0.6 }} />
            <Bar dataKey="revenue" name="Revenue" fill="var(--viz-series-1)" maxBarSize={24} radius={[4, 4, 0, 0]} />
            <Bar dataKey="expenses" name="Expenses" fill="var(--viz-series-2)" maxBarSize={24} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function SingleLineChart({ data, dataKey, name, money = true }: { data: Record<string, number | string>[]; dataKey: string; name: string; money?: boolean }) {
  return (
    <div className="h-56">
      <ResponsiveContainer>
        <LineChart data={data}>
          <CartesianGrid vertical={false} stroke="var(--viz-grid)" />
          <XAxis dataKey="month" tickFormatter={monthLabel} {...AXIS} />
          <YAxis tickFormatter={compact} width={44} allowDecimals={false} {...AXIS} />
          <ReferenceLine y={0} stroke="var(--viz-axis)" strokeOpacity={0.4} />
          <Tooltip content={<TooltipBox money={money} />} cursor={{ stroke: 'var(--viz-axis)', strokeDasharray: '3 3' }} />
          <Line type="monotone" dataKey={dataKey} name={name} stroke="var(--viz-series-1)" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" dot={false} activeDot={{ r: 4, stroke: 'var(--background)', strokeWidth: 2 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function SingleBarChart({ data, dataKey, name, money = false }: { data: Record<string, number | string>[]; dataKey: string; name: string; money?: boolean }) {
  return (
    <div className="h-56">
      <ResponsiveContainer>
        <BarChart data={data} barCategoryGap="30%">
          <CartesianGrid vertical={false} stroke="var(--viz-grid)" />
          <XAxis dataKey="month" tickFormatter={monthLabel} {...AXIS} />
          <YAxis tickFormatter={compact} width={44} allowDecimals={false} {...AXIS} />
          <Tooltip content={<TooltipBox money={money} />} cursor={{ fill: 'var(--muted)', opacity: 0.6 }} />
          <Bar dataKey={dataKey} name={name} fill="var(--viz-series-1)" maxBarSize={24} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Horizontal share bars for "where the money goes" (single hue, sorted). */
export function BreakdownBars({ items, total }: { items: { name: string; amount: string }[]; total: string }) {
  const t = Number(total) || 1;
  return (
    <ul className="space-y-3">
      {items.map((i) => {
        const pct = (Number(i.amount) / t) * 100;
        return (
          <li key={i.name} className="space-y-1">
            <div className="flex justify-between text-sm">
              <span>{i.name}</span>
              <span className="tabular-nums text-muted-foreground">{formatMoney(i.amount)} · {pct.toFixed(0)}%</span>
            </div>
            <div className="h-2 rounded-full bg-muted">
              <div className="h-2 rounded-full" style={{ width: `${Math.max(pct, 1)}%`, background: 'var(--viz-series-1)' }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
