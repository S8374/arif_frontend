'use client';

import { Input } from '@/components/ui/input';

const iso = (d: Date) => d.toISOString().slice(0, 10);

export function presetRange(preset: 'month' | 'last-month' | 'quarter' | 'year' | 'last-year' | 'all'): { from: string; to: string } {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth();
  switch (preset) {
    case 'month': return { from: iso(new Date(Date.UTC(y, m, 1))), to: iso(now) };
    case 'last-month': return { from: iso(new Date(Date.UTC(y, m - 1, 1))), to: iso(new Date(Date.UTC(y, m, 0))) };
    case 'quarter': return { from: iso(new Date(Date.UTC(y, m - 2, 1))), to: iso(now) };
    case 'year': return { from: iso(new Date(Date.UTC(y, 0, 1))), to: iso(now) };
    case 'last-year': return { from: iso(new Date(Date.UTC(y - 1, 0, 1))), to: iso(new Date(Date.UTC(y - 1, 11, 31))) };
    case 'all': return { from: '2000-01-01', to: iso(now) };
  }
}

export function DateRangeFilter({ value, onChange }: { value: { from: string; to: string }; onChange: (v: { from: string; to: string }) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <select
        aria-label="Date range preset"
        className="h-8 rounded-lg border bg-background px-2 text-sm"
        defaultValue=""
        onChange={(e) => e.target.value && onChange(presetRange(e.target.value as Parameters<typeof presetRange>[0]))}
      >
        <option value="">Custom range</option>
        <option value="month">This month</option>
        <option value="last-month">Last month</option>
        <option value="quarter">Last 3 months</option>
        <option value="year">This year</option>
        <option value="last-year">Last year</option>
        <option value="all">All time</option>
      </select>
      <Input type="date" aria-label="From" value={value.from} max={value.to} onChange={(e) => onChange({ ...value, from: e.target.value })} className="h-8 w-36" />
      <span className="text-muted-foreground">–</span>
      <Input type="date" aria-label="To" value={value.to} min={value.from} onChange={(e) => onChange({ ...value, to: e.target.value })} className="h-8 w-36" />
    </div>
  );
}
