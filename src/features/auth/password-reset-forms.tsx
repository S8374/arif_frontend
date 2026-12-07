'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { z } from 'zod';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FormField } from '@/components/shared/form-field';
import { api } from '@/lib/api/client';
import { errorMessage } from '@/lib/api/errors';
import { resetSchema } from '@/lib/validations/auth';

export function ForgotPasswordForm() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [pending, setPending] = useState(false);
  if (sent) return <p className="rounded-md bg-muted p-4 text-sm">If an account exists for <strong>{email}</strong>, we’ve sent a link to reset your password. It expires in 1 hour.</p>;
  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setPending(true);
        try {
          await api.post('/auth/forgot-password', { email });
          setSent(true);
        } catch (err) {
          toast.error(errorMessage(err));
        } finally {
          setPending(false);
        }
      }}
    >
      <FormField id="email" label="Email">
        <Input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </FormField>
      <Button type="submit" className="h-10 w-full" disabled={pending}>Send reset link</Button>
    </form>
  );
}

export function ResetPasswordForm({ loginHref = '/login' }: { loginHref?: string }) {
  const token = useSearchParams().get('token') ?? '';
  const router = useRouter();
  const form = useForm<z.infer<typeof resetSchema>>({ resolver: zodResolver(resetSchema), defaultValues: { password: '', confirm: '' } });
  const { errors, isSubmitting } = form.formState;
  if (!token) return <p className="text-sm text-destructive">This reset link is invalid. <Link href="/forgot-password" className="underline">Request a new one</Link>.</p>;
  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={form.handleSubmit(async (v) => {
        try {
          await api.post('/auth/reset-password', { token, password: v.password });
          toast.success('Password updated. Please sign in.');
          router.replace(loginHref);
        } catch (e) {
          toast.error(errorMessage(e));
        }
      })}
    >
      <FormField id="password" label="New password" error={errors.password?.message}>
        <Input id="password" type="password" autoComplete="new-password" {...form.register('password')} />
      </FormField>
      <FormField id="confirm" label="Confirm password" error={errors.confirm?.message}>
        <Input id="confirm" type="password" autoComplete="new-password" {...form.register('confirm')} />
      </FormField>
      <Button type="submit" className="h-10 w-full" disabled={isSubmitting}>Update password</Button>
    </form>
  );
}
