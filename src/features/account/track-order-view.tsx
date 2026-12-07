'use client';

import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FormField } from '@/components/shared/form-field';
import { api } from '@/lib/api/client';
import { ApiError, errorMessage } from '@/lib/api/errors';
import type { CustomerOrder } from '@/types/api';
import { OrderDetail } from './order-detail';

export function TrackOrderView() {
  const params = useSearchParams();
  const [number, setNumber] = useState(params.get('number') ?? '');
  const [phone, setPhone] = useState(params.get('phone') ?? '');
  // The submitted lookup; pre-filled from the URL (e.g. after checkout).
  const [lookup, setLookup] = useState<{ number: string; phone: string } | null>(() => {
    const n = params.get('number');
    const p = params.get('phone');
    return n && p ? { number: n, phone: p } : null;
  });
  const { data: order, error, isFetching } = useQuery({
    queryKey: ['track', lookup],
    queryFn: () => api.get<CustomerOrder>('/orders/track', lookup!),
    enabled: !!lookup,
    retry: false,
  });
  const message = error ? (error instanceof ApiError && error.status === 404 ? 'No order matches that number and phone.' : errorMessage(error)) : null;

  return (
    <div className="space-y-10">
      <form className="grid max-w-xl gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end" onSubmit={(e) => { e.preventDefault(); setLookup({ number: number.trim(), phone: phone.trim() }); }}>
        <FormField id="t-number" label="Order number"><Input id="t-number" required placeholder="ORD-2026-000123" value={number} onChange={(e) => setNumber(e.target.value)} /></FormField>
        <FormField id="t-phone" label="Phone used at checkout"><Input id="t-phone" required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} /></FormField>
        <Button type="submit" disabled={isFetching}>Track</Button>
      </form>
      {message && <p className="text-sm text-destructive">{message}</p>}
      {order && <OrderDetail order={order} />}
    </div>
  );
}
