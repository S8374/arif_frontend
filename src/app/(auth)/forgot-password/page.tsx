import type { Metadata } from 'next';
import Link from 'next/link';
import { ForgotPasswordForm } from '@/features/auth/password-reset-forms';

export const metadata: Metadata = { title: 'Forgot password', robots: { index: false } };

export default function ForgotPasswordPage() {
  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Reset your password</h1>
        <p className="text-sm text-muted-foreground">Enter your email and we’ll send you a reset link.</p>
      </div>
      <ForgotPasswordForm />
      <Link href="/login" className="block text-center text-sm underline underline-offset-4">Back to sign in</Link>
    </div>
  );
}
