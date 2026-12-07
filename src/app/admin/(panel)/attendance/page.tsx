'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { PageHeader } from '@/components/admin/page-header';
import { DataTable } from '@/components/admin/data-table';
import { NativeSelect } from '@/components/admin/native-select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useDepartments } from '@/features/admin/hr';
import { useCan } from '@/hooks/use-can';
import { api } from '@/lib/api/client';
import { errorMessage } from '@/lib/api/errors';
import { humanize } from '@/lib/format';

const STATUSES = ['PRESENT', 'LATE', 'HALF_DAY', 'ABSENT', 'LEAVE', 'HOLIDAY'] as const;
interface DailyRow { id: string; fullName: string; employeeCode: string; department: { name: string } | null; record: { status: string; checkIn: string | null; checkOut: string | null; note: string | null } | null }
interface MonthlyRow { id: string; fullName: string; employeeCode: string; department: { name: string } | null; present: number; late: number; halfDay: number; absent: number; leave: number; holiday: number; unrecorded: number }

const timeOf = (iso: string | null) => (iso ? new Date(iso).toTimeString().slice(0, 5) : '');
const atTime = (date: string, hhmm: string) => (hhmm ? new Date(`${date}T${hhmm}:00`).toISOString() : null);

type SheetRow = { status: string; checkIn: string; checkOut: string; note: string };

/** Editable register for one day; seeded from server data, keyed by date so it re-seeds. */
function DailyRegister({ rows, date, manage }: { rows: DailyRow[]; date: string; manage: boolean }) {
  const qc = useQueryClient();
  const [sheet, setSheet] = useState<Record<string, SheetRow>>(() =>
    Object.fromEntries(rows.map((r) => [r.id, { status: r.record?.status ?? '', checkIn: timeOf(r.record?.checkIn ?? null), checkOut: timeOf(r.record?.checkOut ?? null), note: r.record?.note ?? '' }])),
  );
  const upd = (id: string, patch: Partial<SheetRow>) => setSheet((s) => ({ ...s, [id]: { ...s[id]!, ...patch } }));
  async function save() {
    const records = Object.entries(sheet).filter(([, v]) => v.status).map(([employeeId, v]) => ({ employeeId, date, status: v.status, checkIn: atTime(date, v.checkIn), checkOut: atTime(date, v.checkOut), note: v.note || null }));
    if (!records.length) return toast.info('Mark at least one employee');
    try {
      await api.put('/attendance', { records });
      toast.success(`Saved ${records.length} record(s)`);
      void qc.invalidateQueries({ queryKey: ['attendance-daily'] });
      void qc.invalidateQueries({ queryKey: ['attendance-monthly'] });
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }
  return (
    <div className="space-y-3">
      {manage && (
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={() => setSheet((s) => Object.fromEntries(Object.entries(s).map(([k, v]) => [k, { ...v, status: v.status || 'PRESENT' }])))}>Mark unmarked as present</Button>
          <Button size="sm" onClick={save}>Save register</Button>
        </div>
      )}
      <DataTable rows={rows} rowKey={(r) => r.id} empty="No active employees."
        columns={[
          { key: 'name', header: 'Employee', cell: (r) => <span>{r.fullName}<span className="block text-xs text-muted-foreground">{r.employeeCode} · {r.department?.name ?? '—'}</span></span> },
          { key: 'status', header: 'Status', cell: (r) => <NativeSelect aria-label="Status" disabled={!manage} value={sheet[r.id]?.status ?? ''} onChange={(e) => upd(r.id, { status: e.target.value })}><option value="">—</option>{STATUSES.map((s) => <option key={s} value={s}>{humanize(s)}</option>)}</NativeSelect> },
          { key: 'in', header: 'Check-in', cell: (r) => <Input type="time" aria-label="Check-in" disabled={!manage} className="h-8 w-28" value={sheet[r.id]?.checkIn ?? ''} onChange={(e) => upd(r.id, { checkIn: e.target.value })} /> },
          { key: 'out', header: 'Check-out', cell: (r) => <Input type="time" aria-label="Check-out" disabled={!manage} className="h-8 w-28" value={sheet[r.id]?.checkOut ?? ''} onChange={(e) => upd(r.id, { checkOut: e.target.value })} /> },
          { key: 'note', header: 'Note', cell: (r) => <Input aria-label="Note" disabled={!manage} className="h-8" value={sheet[r.id]?.note ?? ''} onChange={(e) => upd(r.id, { note: e.target.value })} /> },
        ]}
      />
    </div>
  );
}

export default function AttendancePage() {
  const can = useCan();
  const { data: depts } = useDepartments();
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [dept, setDept] = useState('');
  const now = new Date();
  const [ym, setYm] = useState({ year: now.getFullYear(), month: now.getMonth() + 1 });

  const { data: daily, isLoading, dataUpdatedAt: dailyUpdatedAt } = useQuery({ queryKey: ['attendance-daily', date, dept], queryFn: () => api.get<DailyRow[]>('/attendance/daily', { date, departmentId: dept || undefined }) });
  const { data: monthly, isLoading: mLoading } = useQuery({ queryKey: ['attendance-monthly', ym, dept], queryFn: () => api.get<{ days: number; rows: MonthlyRow[] }>('/attendance/monthly', { ...ym, departmentId: dept || undefined }) });


  const manage = can('attendance.manage');
  return (
    <div>
      <PageHeader title="Attendance" description="Daily register and monthly summary. Device/biometric imports use the same API." actions={<NativeSelect aria-label="Department" value={dept} onChange={(e) => setDept(e.target.value)}><option value="">All departments</option>{depts?.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</NativeSelect>} />
      <Tabs defaultValue="daily">
        <TabsList><TabsTrigger value="daily">Daily register</TabsTrigger><TabsTrigger value="monthly">Monthly report</TabsTrigger></TabsList>
        <TabsContent value="daily" className="mt-3 space-y-3">
          <Input type="date" className="h-8 w-40" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Date" />
          {daily ? <DailyRegister key={`${date}-${dept}-${dailyUpdatedAt}`} rows={daily} date={date} manage={manage} /> : isLoading && <div className="h-40 animate-pulse rounded-lg bg-muted" />}
        </TabsContent>
        <TabsContent value="monthly" className="mt-3 space-y-3">
          <Input type="month" className="h-8 w-44" aria-label="Month" value={`${ym.year}-${String(ym.month).padStart(2, '0')}`} onChange={(e) => { const [y, m] = e.target.value.split('-').map(Number); if (y && m) setYm({ year: y, month: m }); }} />
          <DataTable rows={monthly?.rows} loading={mLoading} rowKey={(r) => r.id}
            columns={[
              { key: 'name', header: 'Employee', cell: (r) => <span>{r.fullName}<span className="block text-xs text-muted-foreground">{r.employeeCode}</span></span> },
              ...(['present', 'late', 'halfDay', 'absent', 'leave', 'holiday', 'unrecorded'] as const).map((k) => ({ key: k, header: humanize(k.replace('halfDay', 'half_day')), align: 'right' as const, cell: (r: MonthlyRow) => <span className={k === 'absent' && r[k] > 0 ? 'text-red-700' : k === 'unrecorded' ? 'text-muted-foreground' : ''}>{r[k]}</span> })),
            ]}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
