'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { MapPin, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { FormField } from '@/components/shared/form-field';
import { EmptyState } from '@/components/shared/empty-state';
import { ConfirmButton } from '@/components/shared/confirm-button';
import { api } from '@/lib/api/client';
import { errorMessage } from '@/lib/api/errors';
import { BD_DISTRICTS } from '@/lib/format';
import { bdPhone } from '@/lib/validations/common';
import type { Address } from '@/types/api';

const schema = z.object({
  label: z.string().max(30).optional(),
  name: z.string().trim().min(2, 'Required'),
  phone: bdPhone,
  line1: z.string().trim().min(3, 'Required'),
  line2: z.string().optional(),
  area: z.string().trim().min(2, 'Required'),
  district: z.string().min(2, 'Select a district'),
  isDefault: z.boolean().optional(),
});
type Values = z.infer<typeof schema>;

function AddressForm({ initial, onDone }: { initial?: Address; onDone: () => void }) {
  const qc = useQueryClient();
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { label: initial?.label ?? '', name: initial?.name ?? '', phone: initial?.phone ?? '', line1: initial?.line1 ?? '', line2: initial?.line2 ?? '', area: initial?.area ?? '', district: initial?.district ?? '', isDefault: initial?.isDefault ?? false } });
  const e = form.formState.errors;
  return (
    <form
      noValidate
      className="grid gap-3 sm:grid-cols-2"
      onSubmit={form.handleSubmit(async (v) => {
        try {
          if (initial) await api.put(`/customers/me/addresses/${initial.id}`, v);
          else await api.post('/customers/me/addresses', v);
          toast.success('Address saved');
          await qc.invalidateQueries({ queryKey: ['me-profile'] });
          onDone();
        } catch (err) {
          toast.error(errorMessage(err));
        }
      })}
    >
      <FormField id="a-name" label="Name" error={e.name?.message}><Input id="a-name" {...form.register('name')} /></FormField>
      <FormField id="a-phone" label="Mobile" error={e.phone?.message}><Input id="a-phone" type="tel" {...form.register('phone')} /></FormField>
      <FormField id="a-line1" label="Address" error={e.line1?.message} className="sm:col-span-2"><Input id="a-line1" {...form.register('line1')} /></FormField>
      <FormField id="a-line2" label="Apartment / landmark" className="sm:col-span-2"><Input id="a-line2" {...form.register('line2')} /></FormField>
      <FormField id="a-district" label="District" error={e.district?.message}>
        <select id="a-district" className="h-8 w-full rounded-lg border bg-background px-2.5 text-sm" {...form.register('district')}>
          <option value="">Select</option>
          {BD_DISTRICTS.map((d) => <option key={d}>{d}</option>)}
        </select>
      </FormField>
      <FormField id="a-area" label="Area / Thana" error={e.area?.message}><Input id="a-area" {...form.register('area')} /></FormField>
      <FormField id="a-label" label="Label (optional)"><Input id="a-label" placeholder="Home, Office…" {...form.register('label')} /></FormField>
      <label className="flex items-center gap-2 self-end pb-2 text-sm"><input type="checkbox" className="accent-foreground" {...form.register('isDefault')} /> Default address</label>
      <Button type="submit" className="sm:col-span-2" disabled={form.formState.isSubmitting}>Save address</Button>
    </form>
  );
}

export function AddressesView() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ['me-profile'], queryFn: () => api.get<{ addresses: Address[] }>('/customers/me') });
  const [editing, setEditing] = useState<Address | 'new' | null>(null);
  const del = useMutation({
    mutationFn: (id: string) => api.delete(`/customers/me/addresses/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['me-profile'] }),
    onError: (e) => toast.error(errorMessage(e)),
  });

  if (isLoading) return <div className="h-40 animate-pulse rounded-lg bg-muted" />;
  return (
    <div className="space-y-4">
      <div className="flex justify-between">
        <h2 className="text-lg font-medium">Saved addresses</h2>
        <Button variant="outline" size="sm" onClick={() => setEditing('new')}><Plus className="size-4" /> Add address</Button>
      </div>
      {!data?.addresses.length ? (
        <EmptyState icon={MapPin} title="No saved addresses" description="Add an address to check out faster." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {data.addresses.map((a) => (
            <div key={a.id} className="space-y-1 rounded-lg border p-4 text-sm">
              <div className="flex items-center gap-2">
                <p className="font-medium">{a.label || a.name}</p>
                {a.isDefault && <span className="rounded bg-muted px-1.5 text-xs">Default</span>}
              </div>
              <p>{a.name} · {a.phone}</p>
              <p className="text-muted-foreground">{[a.line1, a.line2, a.area, a.district].filter(Boolean).join(', ')}</p>
              <div className="flex gap-3 pt-2">
                <button type="button" className="text-xs underline" onClick={() => setEditing(a)}>Edit</button>
                <ConfirmButton variant="link" size="xs" className="h-auto p-0 text-xs text-destructive" title="Delete this address?" confirmLabel="Delete" destructive onConfirm={() => del.mutateAsync(a.id)}>
                  Delete
                </ConfirmButton>
              </div>
            </div>
          ))}
        </div>
      )}
      <Dialog open={editing !== null} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader><DialogTitle>{editing === 'new' ? 'Add address' : 'Edit address'}</DialogTitle></DialogHeader>
          {editing !== null && <AddressForm initial={editing === 'new' ? undefined : editing} onDone={() => setEditing(null)} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}
