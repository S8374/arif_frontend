'use client';

import Link from 'next/link';
import { use, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { PageHeader } from '@/components/admin/page-header';
import { StatCard } from '@/components/admin/stat-card';
import { EntityFormDialog } from '@/components/admin/entity-form-dialog';
import { Button, buttonVariants } from '@/components/ui/button';
import { StatusBadge } from '@/features/account/order-status-badge';
import { PaySupplierDialog } from '@/features/admin/pay-supplier-dialog';
import { useCan } from '@/hooks/use-can';
import { api } from '@/lib/api/client';
import { formatDate, formatMoney } from '@/lib/format';
import { supplierFields, type Supplier } from '@/features/admin/suppliers';

interface Detail extends Supplier {
  purchaseOrders: { id: string; number: string; status: string; orderDate: string; total: string; receivedValue: string; amountPaid: string }[];
  payments: { id: string; number: string; amount: string; paidAt: string; reference: string | null; moneyAccount: { name: string } }[];
}

export default function SupplierPage({ params }: PageProps<'/admin/suppliers/[id]'>) {
  const { id } = use(params);
  const can = useCan();
  const qc = useQueryClient();
  const { data: s } = useQuery({ queryKey: ['supplier', id], queryFn: () => api.get<Detail>(`/suppliers/${id}`) });
  const [editOpen, setEditOpen] = useState(false);
  const [payOpen, setPayOpen] = useState(false);
  if (!s) return <div className="h-96 animate-pulse rounded-lg bg-muted" />;
  return (
    <div>
      <PageHeader
        back={<Link href="/admin/suppliers" className="text-sm text-muted-foreground">← Suppliers</Link>}
        title={s.name}
        description={[s.code, s.contactPerson, s.phone, s.email].filter(Boolean).join(' · ')}
        actions={can('purchases.manage', 'suppliers.manage') && (
          <>
            <Button variant="outline" onClick={() => setEditOpen(true)}>Edit</Button>
            <Link href={`/admin/purchases/new?supplierId=${s.id}`} className={buttonVariants({ variant: 'outline' })}>New purchase order</Link>
            <Button onClick={() => setPayOpen(true)}>Pay supplier</Button>
          </>
        )}
      />
      <div className="mb-4 grid grid-cols-3 gap-3">
        <StatCard label="Goods received" value={formatMoney(s.totalPurchased)} />
        <StatCard label="Paid" value={formatMoney(s.totalPaid)} />
        <StatCard label="Outstanding payable" value={formatMoney(s.outstanding)} tone={Number(s.outstanding) > 0 ? 'negative' : undefined} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-lg border bg-background p-5">
          <h2 className="mb-3 text-sm font-medium">Purchase orders</h2>
          <ul className="divide-y text-sm">
            {s.purchaseOrders.map((p) => (
              <li key={p.id}><Link href={`/admin/purchases/${p.id}`} className="flex justify-between py-2.5 hover:underline"><span>{p.number}<span className="block text-xs text-muted-foreground">{formatDate(p.orderDate)}</span></span><span className="flex items-center gap-2"><StatusBadge status={p.status} />{formatMoney(p.total)}</span></Link></li>
            ))}
            {!s.purchaseOrders.length && <li className="py-6 text-center text-muted-foreground">None yet</li>}
          </ul>
        </section>
        <section className="rounded-lg border bg-background p-5">
          <h2 className="mb-3 text-sm font-medium">Payments</h2>
          <ul className="divide-y text-sm">
            {s.payments.map((p) => <li key={p.id} className="flex justify-between py-2.5"><span>{p.number}<span className="block text-xs text-muted-foreground">{formatDate(p.paidAt)} · {p.moneyAccount.name} {p.reference}</span></span><span>{formatMoney(p.amount)}</span></li>)}
            {!s.payments.length && <li className="py-6 text-center text-muted-foreground">None yet</li>}
          </ul>
        </section>
      </div>
      <EntityFormDialog open={editOpen} onOpenChange={setEditOpen} title="Edit supplier" fields={supplierFields}
        initial={{ name: s.name, contactPerson: s.contactPerson ?? '', phone: s.phone ?? '', email: s.email ?? '', address: s.address ?? '', taxId: s.taxId ?? '', notes: s.notes ?? '', isActive: s.isActive }}
        onSubmit={async (v) => { await api.put(`/suppliers/${id}`, v); void qc.invalidateQueries({ queryKey: ['supplier', id] }); }} />
      <PaySupplierDialog open={payOpen} onOpenChange={setPayOpen} supplierId={s.id} due={s.outstanding} />
    </div>
  );
}
