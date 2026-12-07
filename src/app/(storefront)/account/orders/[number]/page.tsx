'use client';

import Link from 'next/link';
import { use } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api } from '@/lib/api/client';
import { errorMessage } from '@/lib/api/errors';
import { OrderDetail } from '@/features/account/order-detail';
import type { CustomerOrder } from '@/types/api';

export default function MyOrderPage({ params }: PageProps<'/account/orders/[number]'>) {
  const { number } = use(params);
  const qc = useQueryClient();
  const { data, isLoading, isError } = useQuery({ queryKey: ['my-order', number], queryFn: () => api.get<CustomerOrder>(`/orders/mine/${encodeURIComponent(number)}`) });
  if (isLoading) return <div className="h-64 animate-pulse rounded-lg bg-muted" />;
  if (isError || !data) return <p className="text-sm">Order not found. <Link href="/account/orders" className="underline">Back to orders</Link></p>;
  return (
    <div className="space-y-4">
      <Link href="/account/orders" className="text-sm text-muted-foreground hover:text-foreground">← All orders</Link>
      <OrderDetail
        order={data}
        canReview
        onCancel={async () => {
          try {
            await api.post(`/orders/mine/${encodeURIComponent(number)}/cancel`);
            toast.success('Order cancelled');
            await qc.invalidateQueries({ queryKey: ['my-order', number] });
            void qc.invalidateQueries({ queryKey: ['my-orders'] });
          } catch (e) {
            toast.error(errorMessage(e));
          }
        }}
      />
    </div>
  );
}
