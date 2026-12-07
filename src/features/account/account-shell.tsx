'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { useAuth } from '@/features/auth/use-auth';
import { cn } from '@/lib/utils';

const NAV = [
  { href: '/account', label: 'Profile' },
  { href: '/account/orders', label: 'Orders' },
  { href: '/account/addresses', label: 'Addresses' },
  { href: '/account/wishlist', label: 'Wishlist' },
];

/** Client-side guard: the API enforces authorisation; this only handles UX redirects. */
export function AccountShell({ children }: { children: ReactNode }) {
  const { user, isLoading, status, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (status === 'anonymous') router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [status, pathname, router]);

  if (isLoading || !user) return <div className="mx-auto max-w-5xl px-4 py-12"><div className="h-64 animate-pulse rounded-lg bg-muted" /></div>;
  if (!user.customerId) {
    return <div className="mx-auto max-w-5xl px-4 py-12 text-sm">This area is for customer accounts. <Link href="/admin/dashboard" className="underline">Go to the admin dashboard</Link>.</div>;
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:py-12">
      <div className="mb-8 flex items-end justify-between">
        <div>
          <p className="text-sm text-muted-foreground">My account</p>
          <h1 className="text-2xl font-semibold tracking-tight">Hello, {user.name.split(' ')[0]}</h1>
        </div>
        <button type="button" onClick={() => logout()} className="text-sm text-muted-foreground underline-offset-4 hover:underline">Sign out</button>
      </div>
      <div className="grid gap-8 md:grid-cols-[180px_1fr]">
        <nav className="flex gap-1 overflow-x-auto md:flex-col" aria-label="Account">
          {NAV.map((n) => {
            const active = n.href === '/account' ? pathname === n.href : pathname.startsWith(n.href);
            return (
              <Link key={n.href} href={n.href} aria-current={active ? 'page' : undefined} className={cn('shrink-0 rounded-md px-3 py-2 text-sm', active ? 'bg-muted font-medium' : 'text-muted-foreground hover:text-foreground')}>
                {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
