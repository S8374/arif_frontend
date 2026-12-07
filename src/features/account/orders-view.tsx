'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Package } from 'lucide-react';
import { api } from '@/lib/api/client';
import { formatDate, formatMoney } from '@/lib/format';
import { EmptyState } from '@/components/shared/empty-state';
import { buttonVariants } from '@/components/ui/button';
import type { OrderSummary } from '@/types/api';
import { StatusBadge } from './order-status-badge';

export function OrdersView() {
  const { data, isLoading, isError } = useQuery({ queryKey: ['my-orders'], queryFn: () => api.list<OrderSummary>('/orders/mine', { pageSize: 50 }) });
  if (isLoading) return <div className="h-48 animate-pulse rounded-lg bg-muted" />;
  if (isError) return <p className="text-sm text-destructive">Could not load your orders.</p>;
  if (!data?.items.length) return <EmptyState icon={Package} title="No orders yet" description="When you place an order it will appear here." action={<Link href="/shop" className={buttonVariants()}>Start shopping</Link>} />;
  return (
    <ul className="divide-y rounded-lg border">
      {data.items.map((o) => (
        <li key={o.id}>
          <Link href={`/account/orders/${o.number}`} className="flex flex-wrap items-center justify-between gap-3 p-4 transition hover:bg-muted/50">
            <div>
              <p className="font-medium">{o.number}</p>
              <p className="text-sm text-muted-foreground">{formatDate(o.placedAt)} · {o._count.items} item{o._count.items === 1 ? '' : 's'}</p>
            </div>
            <div className="flex items-center gap-3">
              <StatusBadge status={o.status} />
              <span className="tabular-nums">{formatMoney(o.grandTotal)}</span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
