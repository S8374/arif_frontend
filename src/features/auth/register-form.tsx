'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { z } from 'zod';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FormField } from '@/components/shared/form-field';
import { ApiError, errorMessage } from '@/lib/api/errors';
import { registerSchema } from '@/lib/validations/auth';
import { useAuth } from './use-auth';

type Values = z.infer<typeof registerSchema>;

export function RegisterForm() {
  const { register: signUp } = useAuth();
  const router = useRouter();
  const form = useForm<Values>({ resolver: zodResolver(registerSchema), defaultValues: { name: '', email: '', phone: '', password: '', confirm: '' } });
  const { errors, isSubmitting } = form.formState;

  async function onSubmit({ confirm: _c, ...v }: Values) {
    try {
      await signUp(v);
      toast.success('Account created');
      router.replace('/account');
    } catch (e) {
      if (e instanceof ApiError) for (const [f, m] of Object.entries(e.fieldErrors)) form.setError(f as keyof Values, { message: m[0] });
      toast.error(errorMessage(e));
    }
  }

  const field = (name: keyof Values, label: string, props: React.ComponentProps<'input'> = {}, hint?: string) => (
    <FormField id={name} label={label} error={errors[name]?.message} hint={hint}>
      <Input id={name} aria-invalid={!!errors[name]} {...props} {...form.register(name)} />
    </FormField>
  );

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="space-y-4">
      {field('name', 'Full name', { autoComplete: 'name', autoFocus: true })}
      {field('email', 'Email', { type: 'email', autoComplete: 'email' })}
      {field('phone', 'Mobile number', { type: 'tel', autoComplete: 'tel', placeholder: '01XXXXXXXXX' }, 'Past guest orders with this number will be linked to your account.')}
      {field('password', 'Password', { type: 'password', autoComplete: 'new-password' }, 'At least 8 characters with a letter and a number.')}
      {field('confirm', 'Confirm password', { type: 'password', autoComplete: 'new-password' })}
      <Button type="submit" className="h-10 w-full" disabled={isSubmitting}>{isSubmitting ? 'Creating account…' : 'Create account'}</Button>
    </form>
  );
}
