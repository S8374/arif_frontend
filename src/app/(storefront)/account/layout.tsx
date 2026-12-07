import type { Metadata } from 'next';
import { Suspense } from 'react';
import { AccountShell } from '@/features/account/account-shell';

export const metadata: Metadata = { title: 'My account', robots: { index: false } };

export default function AccountLayout({ children }: LayoutProps<'/account'>) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-5xl px-4 py-12"><div className="h-64 animate-pulse rounded-lg bg-muted" /></div>}>
      <AccountShell>{children}</AccountShell>
    </Suspense>
  );
}
