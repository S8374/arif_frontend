'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { PageHeader } from '@/components/admin/page-header';
import { DateRangeFilter, presetRange } from '@/components/admin/date-range';
import { ExportMenu } from '@/components/admin/export-menu';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { api } from '@/lib/api/client';
import { formatDate, formatMoney, humanize } from '@/lib/format';
import { cn } from '@/lib/utils';

interface Report { title: string; columns: { key: string; label: string; type?: string }[]; rows: Record<string, unknown>[]; totals?: Record<string, string | number> }

export default function ReportsPage() {
  const [range, setRange] = useState(presetRange('year'));
  const { data: available } = useQuery({ queryKey: ['reports'], queryFn: () => api.get<{ key: string; title: string }[]>('/reports') });
  const [active, setActive] = useState<string | null>(null);
  const current = active ?? available?.[0]?.key ?? null;
  const { data: report, isLoading } = useQuery({ queryKey: ['report', current, range], queryFn: () => api.get<Report>(`/reports/${current}`, range), enabled: !!current });

  const cell = (v: unknown, type?: string) => {
    if (v === null || v === undefined || v === '') return '—';
    if (type === 'money') return formatMoney(String(v), { decimals: true });
    if (type === 'date') return formatDate(String(v));
    return typeof v === 'string' && /^[A-Z_]+$/.test(v) ? humanize(v) : String(v);
  };

  return (
    <div>
      <PageHeader title="Reports" description="Run any report for a date range, then export to CSV, Excel or PDF." actions={<><DateRangeFilter value={range} onChange={setRange} />{current && <ExportMenu report={current} range={range} />}</>} />
      <div className="grid gap-4 lg:grid-cols-[200px_1fr]">
        <nav className="flex gap-1 overflow-x-auto lg:flex-col" aria-label="Reports">
          {available?.map((r) => (
            <button key={r.key} type="button" onClick={() => setActive(r.key)} className={cn('shrink-0 rounded-md px-3 py-2 text-left text-sm', current === r.key ? 'bg-background font-medium shadow-sm' : 'text-muted-foreground hover:text-foreground')}>{r.title}</button>
          ))}
        </nav>
        <section className="min-w-0 rounded-lg border bg-background">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b p-4">
            <h2 className="font-medium">{report?.title ?? '…'}</h2>
            <p className="text-xs text-muted-foreground">{report ? `${report.rows.length} rows` : ''}</p>
          </div>
          {report?.totals && (
            <div className="flex flex-wrap gap-6 border-b px-4 py-3 text-sm">
              {Object.entries(report.totals).map(([k, v]) => <div key={k}><p className="text-xs text-muted-foreground">{humanize(k.replace(/([A-Z])/g, '_$1'))}</p><p className="font-medium tabular-nums">{typeof v === 'string' && /^-?\d+(\.\d+)?$/.test(v) ? formatMoney(v) : String(v)}</p></div>)}
            </div>
          )}
          <div className="max-h-[65vh] overflow-auto">
            {isLoading ? <div className="m-4 h-64 animate-pulse rounded bg-muted" /> : (
              <Table>
                <TableHeader className="sticky top-0 bg-background"><TableRow>{report?.columns.map((c) => <TableHead key={c.key} className={cn('whitespace-nowrap text-xs', (c.type === 'money' || c.type === 'number') && 'text-right')}>{c.label}</TableHead>)}</TableRow></TableHeader>
                <TableBody>
                  {report?.rows.map((r, i) => <TableRow key={i}>{report.columns.map((c) => <TableCell key={c.key} className={cn('whitespace-nowrap text-sm', (c.type === 'money' || c.type === 'number') && 'text-right tabular-nums')}>{cell(r[c.key], c.type)}</TableCell>)}</TableRow>)}
                  {report && !report.rows.length && <TableRow><TableCell colSpan={report.columns.length} className="py-12 text-center text-muted-foreground">No data for this range.</TableCell></TableRow>}
                </TableBody>
              </Table>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
