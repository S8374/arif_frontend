'use client';

import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { EntityFormDialog, today } from '@/components/admin/entity-form-dialog';
import { api } from '@/lib/api/client';
import { formatMoney } from '@/lib/format';
import { useMoneyAccounts } from './money-accounts';

export function PaySupplierDialog({ open, onOpenChange, supplierId, purchaseOrderId, due }: { open: boolean; onOpenChange: (o: boolean) => void; supplierId: string; purchaseOrderId?: string; due: string }) {
  const qc = useQueryClient();
  const { data: accounts } = useMoneyAccounts();
  return (
    <EntityFormDialog
      open={open} onOpenChange={onOpenChange} title="Pay supplier" description={`Outstanding: ${formatMoney(due, { decimals: true })}. Posts Dr Accounts Payable / Cr the chosen account.`}
      initial={{ amount: Number(due) > 0 ? due : '', paidAt: today() }} submitLabel="Record payment"
      fields={[
        { name: 'amount', label: 'Amount (৳)', type: 'money', required: true },
        { name: 'moneyAccountId', label: 'Paid from', type: 'select', required: true, options: (accounts ?? []).filter((a) => a.isActive).map((a) => ({ value: a.id, label: `${a.name} (${formatMoney(a.balance)})` })) },
        { name: 'paidAt', label: 'Date', type: 'date', required: true },
        { name: 'reference', label: 'Reference', type: 'text' },
        { name: 'notes', label: 'Notes', type: 'text', full: true },
      ]}
      onSubmit={async (v) => {
        await api.post('/purchases/payments', { ...v, supplierId, purchaseOrderId, reference: v.reference ?? undefined, notes: v.notes ?? undefined });
        toast.success('Payment recorded');
        ['suppliers', 'supplier', 'purchase', 'purchases', 'money-accounts'].forEach((k) => qc.invalidateQueries({ queryKey: [k] }));
      }}
    />
  );
}
