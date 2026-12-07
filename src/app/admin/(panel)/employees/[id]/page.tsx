'use client';

import Link from 'next/link';
import { use, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Lock } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/admin/page-header';
import { EntityFormDialog, dateInput } from '@/components/admin/entity-form-dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { StatusBadge } from '@/features/account/order-status-badge';
import { employeeFields, useDepartments, type Employee } from '@/features/admin/hr';
import { useCan } from '@/hooks/use-can';
import { api } from '@/lib/api/client';
import { errorMessage } from '@/lib/api/errors';
import { formatDate, formatMoney, humanize } from '@/lib/format';

interface Detail extends Employee {
  documents: { id: string; title: string; fileUrl: string; createdAt: string }[];
  history: { id: string; event: string; effectiveDate: string; note: string | null }[];
  performanceNotes: { id: string; note: string; rating: number | null; createdAt: string }[];
  salaryRevisions?: { id: string; previousSalary: string; newSalary: string; effectiveDate: string; reason: string | null }[];
  payslips?: { id: string; grossPay: string; netPay: string; status: string; payrollRun: { year: number; month: number; number: string } }[];
  advances?: { id: string; number: string; amount: string; recovered: string; date: string }[];
}

const Row = ({ k, v }: { k: string; v: React.ReactNode }) => <div className="flex justify-between gap-4 py-1.5 text-sm"><span className="text-muted-foreground">{k}</span><span className="text-right">{v || '—'}</span></div>;

export default function EmployeePage({ params }: PageProps<'/admin/employees/[id]'>) {
  const { id } = use(params);
  const can = useCan();
  const qc = useQueryClient();
  const { data: e } = useQuery({ queryKey: ['employee', id], queryFn: () => api.get<Detail>(`/employees/${id}`) });
  const { data: depts } = useDepartments();
  const [editOpen, setEditOpen] = useState(false);
  const [doc, setDoc] = useState({ title: '', fileUrl: '' });
  const [note, setNote] = useState('');
  const refresh = () => qc.invalidateQueries({ queryKey: ['employee', id] });
  const sensitive = can('employees.sensitive.view');
  if (!e) return <div className="h-96 animate-pulse rounded-lg bg-muted" />;
  return (
    <div>
      <PageHeader back={<Link href="/admin/employees" className="text-sm text-muted-foreground">← Employees</Link>} title={e.fullName}
        description={`${e.employeeCode} · ${e.designation?.title ?? 'No designation'} · ${e.department?.name ?? 'No department'}`}
        actions={<><StatusBadge status={e.status} />{can('employees.update') && <Button onClick={() => setEditOpen(true)}>Edit</Button>}</>} />
      <Tabs defaultValue="profile">
        <TabsList><TabsTrigger value="profile">Profile</TabsTrigger>{sensitive && <TabsTrigger value="pay">Salary & payments</TabsTrigger>}<TabsTrigger value="docs">Documents</TabsTrigger><TabsTrigger value="history">History & notes</TabsTrigger></TabsList>
        <TabsContent value="profile" className="mt-4 grid gap-4 md:grid-cols-2">
          <section className="divide-y rounded-lg border bg-background p-5">
            <Row k="Phone" v={e.phone} /><Row k="Email" v={e.email} /><Row k="Address" v={e.address} /><Row k="Emergency contact" v={e.emergencyContactName && `${e.emergencyContactName} · ${e.emergencyContactPhone ?? ''}`} />
          </section>
          <section className="divide-y rounded-lg border bg-background p-5">
            <Row k="Joined" v={formatDate(e.joiningDate)} /><Row k="Employment" v={humanize(e.employmentType)} /><Row k="Login account" v={e.user?.email ?? 'Not linked'} />
            {sensitive ? <Row k="Monthly salary" v={e.baseSalary && formatMoney(e.baseSalary)} /> : <p className="flex items-center gap-1.5 py-2 text-xs text-muted-foreground"><Lock className="size-3" /> Salary and bank details are restricted.</p>}
            {sensitive && <Row k="Bank" v={e.bankName && `${e.bankName}, ${e.bankBranch ?? ''} · ${e.bankAccountName ?? ''} · ${e.bankAccountNumber ?? ''}`} />}
          </section>
        </TabsContent>
        {sensitive && (
          <TabsContent value="pay" className="mt-4 grid gap-4 lg:grid-cols-3">
            <section className="rounded-lg border bg-background p-5"><h2 className="mb-2 text-sm font-medium">Salary history</h2>
              <ul className="divide-y text-sm">{e.salaryRevisions?.map((s) => <li key={s.id} className="py-2">{formatMoney(s.previousSalary)} → <strong>{formatMoney(s.newSalary)}</strong><span className="block text-xs text-muted-foreground">{formatDate(s.effectiveDate)} {s.reason && `· ${s.reason}`}</span></li>)}</ul>
            </section>
            <section className="rounded-lg border bg-background p-5"><h2 className="mb-2 text-sm font-medium">Payslips</h2>
              <ul className="divide-y text-sm">{e.payslips?.map((p) => <li key={p.id} className="flex justify-between py-2"><span>{p.payrollRun.year}-{String(p.payrollRun.month).padStart(2, '0')}<span className="block text-xs text-muted-foreground">Gross {formatMoney(p.grossPay)}</span></span><span className="text-right">{formatMoney(p.netPay)}<span className="block"><StatusBadge status={p.status === 'PAID' ? 'PAID' : 'UNPAID'} /></span></span></li>)}{!e.payslips?.length && <li className="py-4 text-muted-foreground">None yet</li>}</ul>
            </section>
            <section className="rounded-lg border bg-background p-5"><h2 className="mb-2 text-sm font-medium">Advances</h2>
              <ul className="divide-y text-sm">{e.advances?.map((a) => <li key={a.id} className="flex justify-between py-2"><span>{a.number}<span className="block text-xs text-muted-foreground">{formatDate(a.date)}</span></span><span>{formatMoney(a.amount)}<span className="block text-xs text-muted-foreground">{formatMoney(Number(a.amount) - Number(a.recovered))} open</span></span></li>)}{!e.advances?.length && <li className="py-4 text-muted-foreground">None</li>}</ul>
            </section>
          </TabsContent>
        )}
        <TabsContent value="docs" className="mt-4 space-y-3">
          <ul className="divide-y rounded-lg border bg-background">
            {e.documents.map((d) => <li key={d.id} className="flex justify-between p-3 text-sm"><a href={d.fileUrl} target="_blank" rel="noopener noreferrer" className="underline">{d.title}</a><span className="text-xs text-muted-foreground">{formatDate(d.createdAt)}</span></li>)}
            {!e.documents.length && <li className="p-6 text-center text-sm text-muted-foreground">No documents</li>}
          </ul>
          {can('employees.update') && (
            <form className="flex flex-wrap gap-2" onSubmit={async (ev) => { ev.preventDefault(); try { await api.post(`/employees/${id}/documents`, doc); setDoc({ title: '', fileUrl: '' }); void refresh(); } catch (er) { toast.error(errorMessage(er)); } }}>
              <Input className="h-8 w-56" placeholder="Document title" value={doc.title} onChange={(ev) => setDoc({ ...doc, title: ev.target.value })} required />
              <label className="inline-flex h-8 cursor-pointer items-center rounded-lg border px-2.5 text-sm hover:bg-muted">{doc.fileUrl ? 'File ready ✓' : 'Choose file'}
                <input type="file" hidden accept="application/pdf,image/jpeg,image/png" onChange={async (ev) => { const f = ev.target.files?.[0]; if (!f) return; try { const [u] = await (await import('@/lib/api/client')).uploadFiles([f]); setDoc((d) => ({ ...d, fileUrl: u!.url })); } catch (er) { toast.error(errorMessage(er)); } }} />
              </label>
              <Button type="submit" size="sm" disabled={!doc.fileUrl}>Attach</Button>
            </form>
          )}
        </TabsContent>
        <TabsContent value="history" className="mt-4 grid gap-4 md:grid-cols-2">
          <section className="rounded-lg border bg-background p-5"><h2 className="mb-2 text-sm font-medium">Employment history</h2>
            <ol className="space-y-2">{e.history.map((h) => <li key={h.id} className="border-l-2 pl-3 text-sm">{h.event}<span className="block text-xs text-muted-foreground">{formatDate(h.effectiveDate)}</span></li>)}</ol>
          </section>
          <section className="space-y-3 rounded-lg border bg-background p-5"><h2 className="text-sm font-medium">Performance notes</h2>
            <ul className="space-y-2">{e.performanceNotes.map((n) => <li key={n.id} className="rounded bg-muted/50 p-2 text-sm">{n.rating && <span className="mr-1">{'★'.repeat(n.rating)}</span>}{n.note}<span className="block text-xs text-muted-foreground">{formatDate(n.createdAt)}</span></li>)}</ul>
            {can('employees.update') && (
              <form className="space-y-2" onSubmit={async (ev) => { ev.preventDefault(); try { await api.post(`/employees/${id}/notes`, { note }); setNote(''); void refresh(); } catch (er) { toast.error(errorMessage(er)); } }}>
                <Textarea rows={2} value={note} onChange={(ev) => setNote(ev.target.value)} placeholder="Add a note…" required minLength={2} />
                <Button type="submit" size="sm" variant="outline">Add note</Button>
              </form>
            )}
          </section>
        </TabsContent>
      </Tabs>
      <EntityFormDialog open={editOpen} onOpenChange={setEditOpen} title="Edit employee"
        fields={[...employeeFields(depts ?? [], sensitive), ...(sensitive ? [{ name: 'salaryChangeReason', label: 'Reason for salary change', type: 'text' as const, full: true }] : [])]}
        initial={{
          fullName: e.fullName, phone: e.phone, email: e.email ?? '', joiningDate: dateInput(e.joiningDate), departmentId: e.departmentId ?? '', designationId: e.designationId ?? '', employmentType: e.employmentType, status: e.status,
          address: e.address ?? '', emergencyContactName: e.emergencyContactName ?? '', emergencyContactPhone: e.emergencyContactPhone ?? '', photoUrl: e.photoUrl ?? '', notes: e.notes ?? '',
          ...(sensitive ? { baseSalary: e.baseSalary ? String(Number(e.baseSalary)) : '', salaryPaymentMethod: e.salaryPaymentMethod ?? 'BANK_TRANSFER', bankName: e.bankName ?? '', bankBranch: e.bankBranch ?? '', bankAccountName: e.bankAccountName ?? '', bankAccountNumber: e.bankAccountNumber ?? '' } : {}),
        }}
        onSubmit={async (v) => { await api.patch(`/employees/${id}`, { ...v, baseSalary: v.baseSalary ?? undefined, salaryPaymentMethod: v.salaryPaymentMethod ?? undefined, salaryChangeReason: v.salaryChangeReason ?? undefined }); toast.success('Saved'); void refresh(); }}
      />
    </div>
  );
}
