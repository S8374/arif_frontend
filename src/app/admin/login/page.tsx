import type { Metadata } from 'next';
import Image from 'next/image';
import { Suspense } from 'react';
import { LoginForm } from '@/features/auth/login-form';

export const metadata: Metadata = { title: 'Admin sign in', robots: { index: false } };

export default function AdminLoginPage() {
  return (
    <div className="grid min-h-screen place-items-center bg-muted/30 px-4">
      <div className="w-full max-w-sm space-y-6 rounded-xl border bg-background p-8 shadow-sm">
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="relative size-16 overflow-hidden rounded-2xl border border-border/60 bg-muted/20 shadow-sm mb-1">
            <Image src="/logo.png" alt="Dawatut Sunnah" fill sizes="64px" className="object-contain p-1" priority unoptimized />
          </div>
          <h1 className="text-2xl font-bold font-serif tracking-tight">Dawatut Sunnah</h1>
          <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">Admin sign in</p>
        </div>
        <Suspense>
          <LoginForm admin />
        </Suspense>
      </div>
    </div>
  );
}
