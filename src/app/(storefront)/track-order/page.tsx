import type { Metadata } from 'next';
import { Suspense } from 'react';
import { TrackOrderView } from '@/features/account/track-order-view';

export const metadata: Metadata = { title: 'Track your order' };

export default function TrackOrderPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="mb-2 text-3xl font-semibold tracking-tight">Track your order</h1>
      <p className="mb-8 text-muted-foreground">Enter your order number and the phone number you used at checkout.</p>
      <Suspense>
        <TrackOrderView />
      </Suspense>
    </div>
  );
}
