'use client';

import Link from 'next/link';
import { use, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { PageHeader } from '@/components/admin/page-header';
import { EntityFormDialog, dateInput } from '@/components/admin/entity-form-dialog';
import { ConfirmButton } from '@/components/shared/confirm-button';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/features/account/order-status-badge';
import { ExpenseFormDialog } from '@/features/admin/expense-form';
import { useCan } from '@/hooks/use-can';
import { api } from '@/lib/api/client';
import { errorMessage } from '@/lib/api/errors';
import { formatDate, formatDateTime, formatMoney, humanize } from '@/lib/format';

interface Expense {
  id: string; number: string; title: string; amount: string; date: string; status: string; paymentMethod: string; vendor: string | null; paidBy: string | null; description: string | null; attachmentUrl: string | null;
  rejectionReason: string | null; voidReason: string | null; approvedAt: string | null; createdAt: string; categoryId: string; moneyAccountId: string; departmentId: string | null; projectId: string | null; employeeId: string | null;
  category: { name: string }; moneyAccount: { name: string }; department: { name: string } | null; project: { name: string } | null; employee: { fullName: string } | null; createdBy: { name: string }; approvedBy: { name: string } | null;
  journal: { id: string; number: string; sourceEvent: string; date: string }[];
}

function Row({ k, v }: { k: string; v: React.ReactNode }) {
  return <div className="flex justify-between gap-4 border-b py-2 text-sm last:border-0"><span className="text-muted-foreground">{k}</span><span className="text-right">{v || '—'}</span></div>;
}

export default function ExpensePage({ params }: PageProps<'/admin/expenses/[id]'>) {
  const { id } = use(params);
  const can = useCan();
  const qc = useQueryClient();
  const { data: e } = useQuery({ queryKey: ['expense', id], queryFn: () => api.get<Expense>(`/expenses/${id}`) });
  const [editOpen, setEditOpen] = useState(false);
  const [reasonFor, setReasonFor] = useState<'reject' | 'void' | null>(null);
  const refresh = () => ['expense', 'expenses', 'expense-summary', 'money-accounts', 'finance-summary'].forEach((k) => qc.invalidateQueries({ queryKey: [k] }));
  if (!e) return <div className="h-96 animate-pulse rounded-lg bg-muted" />;

  return (
    <div>
      <PageHeader back={<Link href="/admin/expenses" className="text-sm text-muted-foreground">← Expenses</Link>} title={e.title} description={`${e.number} · ${formatMoney(e.amount, { decimals: true })}`}
        actions={
          <>
            <StatusBadge status={e.status} />
            {e.status === 'PENDING' && can('expenses.create') && <Button variant="outline" onClick={() => setEditOpen(true)}>Edit</Button>}
            {e.status === 'PENDING' && can('expenses.approve') && (
              <>
                <Button variant="outline" onClick={() => setReasonFor('reject')}>Reject</Button>
                <ConfirmButton title="Approve this expense?" description={`Posts ${formatMoney(e.amount, { decimals: true })} to ${e.category.name}, paid from ${e.moneyAccount.name}.`} confirmLabel="Approve" onConfirm={async () => { try { await api.post(`/expenses/${id}/approve`); toast.success('Approved'); refresh(); } catch (er) { toast.error(errorMessage(er)); } }}>Approve</ConfirmButton>
              </>
            )}
            {e.status === 'APPROVED' && can('expenses.approve') && <Button variant="outline" onClick={() => setReasonFor('void')}>Void</Button>}
          </>
        }
      />
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-lg border bg-background p-5">
          <Row k="Category" v={e.category.name} /><Row k="Date" v={formatDate(e.date)} /><Row k="Amount" v={formatMoney(e.amount, { decimals: true })} />
          <Row k="Paid from" v={`${e.moneyAccount.name} (${humanize(e.paymentMethod)})`} /><Row k="Vendor" v={e.vendor} /><Row k="Paid by" v={e.paidBy} />
          <Row k="Department" v={e.department?.name} /><Row k="Project" v={e.project?.name} /><Row k="Employee" v={e.employee?.fullName} />
          <Row k="Receipt" v={e.attachmentUrl && <a href={e.attachmentUrl} target="_blank" rel="noopener noreferrer" className="underline">View</a>} />
          {e.description && <p className="pt-3 text-sm text-muted-foreground">{e.description}</p>}
        </section>
        <section className="rounded-lg border bg-background p-5">
          <h2 className="mb-2 text-sm font-medium">Approval trail</h2>
          <Row k="Submitted by" v={`${e.createdBy.name} · ${formatDateTime(e.createdAt)}`} />
          {e.approvedBy && <Row k={e.status === 'REJECTED' ? 'Rejected by' : 'Approved by'} v={`${e.approvedBy.name} · ${e.approvedAt ? formatDateTime(e.approvedAt) : ''}`} />}
          {e.rejectionReason && <Row k="Rejection reason" v={e.rejectionReason} />}
          {e.voidReason && <Row k="Void reason" v={e.voidReason} />}
          {e.journal.length > 0 && <div className="pt-3 text-xs text-muted-foreground">Ledger: {e.journal.map((j) => `${j.number} (${j.sourceEvent.toLowerCase()})`).join(', ')}</div>}
        </section>
      </div>
      <ExpenseFormDialog open={editOpen} onOpenChange={setEditOpen} title="Edit expense"
        initial={{ title: e.title, categoryId: e.categoryId, amount: String(Number(e.amount)), date: dateInput(e.date), paymentMethod: e.paymentMethod, moneyAccountId: e.moneyAccountId, vendor: e.vendor ?? '', paidBy: e.paidBy ?? '', departmentId: e.departmentId ?? '', projectId: e.projectId ?? '', employeeId: e.employeeId ?? '', attachmentUrl: e.attachmentUrl ?? '', description: e.description ?? '' }}
        onSubmit={async (v) => { await api.put(`/expenses/${id}`, v); refresh(); }} />
      <EntityFormDialog open={!!reasonFor} onOpenChange={(o) => !o && setReasonFor(null)} title={reasonFor === 'void' ? 'Void approved expense' : 'Reject expense'}
        description={reasonFor === 'void' ? 'A reversing journal entry is posted; the original stays in the ledger for audit.' : undefined}
        fields={[{ name: 'reason', label: 'Reason', type: 'text', required: true, full: true }]} submitLabel={reasonFor === 'void' ? 'Void' : 'Reject'}
        onSubmit={async (v) => { await api.post(`/expenses/${id}/${reasonFor}`, v); refresh(); }} />
    </div>
  );
}
