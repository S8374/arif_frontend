'use client';

import Link from 'next/link';
import { use, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { PageHeader } from '@/components/admin/page-header';
import { StatCard } from '@/components/admin/stat-card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { StatusBadge } from '@/features/account/order-status-badge';
import { useCan } from '@/hooks/use-can';
import { api } from '@/lib/api/client';
import { errorMessage } from '@/lib/api/errors';
import { formatDate, formatMoney } from '@/lib/format';
import type { Address, OrderStatus, PaymentStatus } from '@/types/api';

interface Customer {
  id: string; name: string; phone: string; email: string | null; notes: string | null; createdAt: string; addresses: Address[];
  user: { email: string; status: string; lastLoginAt: string | null } | null;
  orders: { id: string; number: string; status: OrderStatus; paymentStatus: PaymentStatus; grandTotal: string; placedAt: string }[];
  stats: { orders: number; totalSpent: string; totalPaid: string };
}

export default function CustomerPage({ params }: PageProps<'/admin/customers/[id]'>) {
  const { id } = use(params);
  const can = useCan();
  const qc = useQueryClient();
  const { data: c } = useQuery({ queryKey: ['admin-customer', id], queryFn: () => api.get<Customer>(`/customers/${id}`) });
  const [notes, setNotes] = useState<string | null>(null);
  if (!c) return <div className="h-96 animate-pulse rounded-lg bg-muted" />;
  return (
    <div>
      <PageHeader back={<Link href="/admin/customers" className="text-sm text-muted-foreground">← Customers</Link>} title={c.name} description={`${c.phone}${c.email ? ` · ${c.email}` : ''} · customer since ${formatDate(c.createdAt)}`} />
      <div className="mb-4 grid grid-cols-3 gap-3">
        <StatCard label="Orders" value={c.stats.orders} />
        <StatCard label="Lifetime value" value={formatMoney(c.stats.totalSpent)} />
        <StatCard label="Paid" value={formatMoney(c.stats.totalPaid)} />
      </div>
      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <section className="rounded-lg border bg-background p-5">
          <h2 className="mb-3 text-sm font-medium">Recent orders</h2>
          <ul className="divide-y text-sm">
            {c.orders.map((o) => (
              <li key={o.id}><Link href={`/admin/orders/${o.id}`} className="flex items-center justify-between py-2.5 hover:underline"><span>{o.number}<span className="block text-xs text-muted-foreground">{formatDate(o.placedAt)}</span></span><span className="flex items-center gap-2"><StatusBadge status={o.status} />{formatMoney(o.grandTotal)}</span></Link></li>
            ))}
            {!c.orders.length && <li className="py-6 text-center text-muted-foreground">No orders</li>}
          </ul>
        </section>
        <div className="space-y-4">
          <section className="space-y-2 rounded-lg border bg-background p-5 text-sm">
            <h2 className="font-medium">Account</h2>
            <p>{c.user ? `Registered · ${c.user.email}` : 'Guest (no login)'}</p>
            {c.user?.lastLoginAt && <p className="text-xs text-muted-foreground">Last login {formatDate(c.user.lastLoginAt)}</p>}
          </section>
          <section className="space-y-2 rounded-lg border bg-background p-5 text-sm">
            <h2 className="font-medium">Addresses</h2>
            {c.addresses.map((a) => <p key={a.id} className="text-muted-foreground">{[a.line1, a.area, a.district].join(', ')}{a.isDefault && ' (default)'}</p>)}
            {!c.addresses.length && <p className="text-muted-foreground">None saved</p>}
          </section>
          <section className="space-y-2 rounded-lg border bg-background p-5">
            <h2 className="text-sm font-medium">Internal notes</h2>
            <Textarea rows={4} value={notes ?? c.notes ?? ''} onChange={(e) => setNotes(e.target.value)} disabled={!can('customers.manage')} />
            {can('customers.manage') && (
              <Button size="sm" variant="outline" disabled={notes === null} onClick={async () => { try { await api.patch(`/customers/${id}/notes`, { notes: notes || null }); toast.success('Notes saved'); setNotes(null); void qc.invalidateQueries({ queryKey: ['admin-customer', id] }); } catch (e) { toast.error(errorMessage(e)); } }}>
                Save notes
              </Button>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
