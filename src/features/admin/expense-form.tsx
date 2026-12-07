'use client';

import { useQuery } from '@tanstack/react-query';
import { EntityFormDialog, today, type FormValues } from '@/components/admin/entity-form-dialog';
import { api } from '@/lib/api/client';
import { formatMoney } from '@/lib/format';
import { useDepartments, useEmployeeOptions } from './hr';
import { useMoneyAccounts } from './money-accounts';

export interface ExpenseCategory { id: string; name: string; isActive: boolean; account: { code: string; name: string } }
export const useExpenseCategories = () => useQuery({ queryKey: ['expense-categories'], queryFn: () => api.get<ExpenseCategory[]>('/expenses/categories'), staleTime: 60_000 });

export function ExpenseFormDialog({ open, onOpenChange, initial, onSubmit, title }: { open: boolean; onOpenChange: (o: boolean) => void; initial?: FormValues; onSubmit: (v: Record<string, unknown>) => Promise<unknown>; title: string }) {
  const { data: cats } = useExpenseCategories();
  const { data: accounts } = useMoneyAccounts();
  const { data: depts } = useDepartments();
  const { data: employees } = useEmployeeOptions();
  const { data: projects } = useQuery({ queryKey: ['projects', 'options'], queryFn: () => api.list<{ id: string; name: string; code: string }>('/projects', { pageSize: 100 }), staleTime: 60_000 });
  return (
    <EntityFormDialog
      open={open} onOpenChange={onOpenChange} title={title} description="Expenses post to the ledger when approved."
      initial={initial ?? { date: today(), paymentMethod: 'CASH' }}
      fields={[
        { name: 'title', label: 'Title', type: 'text', required: true, full: true },
        { name: 'categoryId', label: 'Category', type: 'select', required: true, options: (cats ?? []).filter((c) => c.isActive).map((c) => ({ value: c.id, label: c.name })) },
        { name: 'amount', label: 'Amount (৳)', type: 'money', required: true },
        { name: 'date', label: 'Date', type: 'date', required: true },
        { name: 'paymentMethod', label: 'Payment method', type: 'select', required: true, options: [{ value: 'CASH', label: 'Cash' }, { value: 'BANK_TRANSFER', label: 'Bank transfer' }, { value: 'BKASH', label: 'bKash' }, { value: 'NAGAD', label: 'Nagad' }] },
        { name: 'moneyAccountId', label: 'Paid from', type: 'select', required: true, options: (accounts ?? []).filter((a) => a.isActive).map((a) => ({ value: a.id, label: `${a.name} (${formatMoney(a.balance)})` })) },
        { name: 'vendor', label: 'Vendor / receiver', type: 'text' },
        { name: 'paidBy', label: 'Paid by', type: 'text' },
        { name: 'departmentId', label: 'Department', type: 'select', options: (depts ?? []).map((d) => ({ value: d.id, label: d.name })) },
        { name: 'projectId', label: 'Project', type: 'select', options: (projects?.items ?? []).map((p) => ({ value: p.id, label: `${p.name} (${p.code})` })) },
        { name: 'employeeId', label: 'Related employee', type: 'select', options: employees ?? [] },
        { name: 'attachmentUrl', label: 'Receipt / invoice', type: 'file' },
        { name: 'description', label: 'Description', type: 'textarea' },
      ]}
      onSubmit={onSubmit}
    />
  );
}
