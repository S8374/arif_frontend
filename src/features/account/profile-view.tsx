'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FormField } from '@/components/shared/form-field';
import { api } from '@/lib/api/client';
import { errorMessage } from '@/lib/api/errors';
import { password } from '@/lib/validations/common';
import { useAuthStore } from '@/stores/auth-store';
import { useRouter } from 'next/navigation';

const pwSchema = z.object({ currentPassword: z.string().min(1, 'Required'), newPassword: password });

export function ProfileView() {
  const user = useAuthStore((s) => s.user)!;
  const qc = useQueryClient();
  const router = useRouter();
  const { data } = useQuery({ queryKey: ['me-profile'], queryFn: () => api.get<{ name: string; phone: string; email: string | null }>('/customers/me') });
  const [name, setName] = useState<string | null>(null);
  const save = useMutation({
    mutationFn: (n: string) => api.patch('/customers/me', { name: n }),
    onSuccess: () => {
      toast.success('Profile updated');
      void qc.invalidateQueries({ queryKey: ['me-profile'] });
    },
    onError: (e) => toast.error(errorMessage(e)),
  });
  const pw = useForm<z.infer<typeof pwSchema>>({ resolver: zodResolver(pwSchema), defaultValues: { currentPassword: '', newPassword: '' } });

  return (
    <div className="space-y-10">
      <section className="space-y-4">
        <h2 className="text-lg font-medium">Profile</h2>
        <form className="grid max-w-md gap-4" onSubmit={(e) => { e.preventDefault(); save.mutate(name ?? data?.name ?? ''); }}>
          <FormField id="pname" label="Name">
            <Input id="pname" value={name ?? data?.name ?? ''} onChange={(e) => setName(e.target.value)} minLength={2} required />
          </FormField>
          <FormField id="pemail" label="Email"><Input id="pemail" value={user.email} disabled /></FormField>
          <FormField id="pphone" label="Mobile"><Input id="pphone" value={data?.phone ?? ''} disabled /></FormField>
          <Button type="submit" className="w-fit" disabled={save.isPending}>Save changes</Button>
        </form>
      </section>
      <section className="space-y-4 border-t pt-8">
        <h2 className="text-lg font-medium">Change password</h2>
        <form
          noValidate
          className="grid max-w-md gap-4"
          onSubmit={pw.handleSubmit(async (v) => {
            try {
              await api.post('/auth/change-password', v);
              toast.success('Password changed. Please sign in again.');
              useAuthStore.getState().clear();
              router.replace('/login');
            } catch (e) {
              toast.error(errorMessage(e));
            }
          })}
        >
          <FormField id="cur" label="Current password" error={pw.formState.errors.currentPassword?.message}>
            <Input id="cur" type="password" autoComplete="current-password" {...pw.register('currentPassword')} />
          </FormField>
          <FormField id="new" label="New password" error={pw.formState.errors.newPassword?.message}>
            <Input id="new" type="password" autoComplete="new-password" {...pw.register('newPassword')} />
          </FormField>
          <Button type="submit" variant="outline" className="w-fit" disabled={pw.formState.isSubmitting}>Update password</Button>
        </form>
      </section>
    </div>
  );
}
