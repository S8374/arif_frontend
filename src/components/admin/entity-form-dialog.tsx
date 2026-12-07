'use client';

import { useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { FormField } from '@/components/shared/form-field';
import { uploadFiles } from '@/lib/api/client';
import { ApiError, errorMessage } from '@/lib/api/errors';
import { cn } from '@/lib/utils';
import { NativeSelect } from './native-select';

export type FieldDef =
  | { name: string; label: string; type: 'text' | 'email' | 'tel' | 'money' | 'number' | 'date' | 'datetime' | 'color'; required?: boolean; hint?: string; placeholder?: string; full?: boolean }
  | { name: string; label: string; type: 'textarea'; required?: boolean; hint?: string; rows?: number; full?: boolean }
  | { name: string; label: string; type: 'select'; options: { value: string; label: string }[]; required?: boolean; hint?: string; empty?: string; full?: boolean }
  | { name: string; label: string; type: 'switch'; hint?: string; full?: boolean }
  | { name: string; label: string; type: 'file'; accept?: string; hint?: string; full?: boolean };

export type FormValues = Record<string, string | boolean>;

/**
 * Generic create/edit dialog. Empty strings are sent as `null` (or omitted
 * for required fields) so optional server fields stay unset. Server-side Zod
 * field errors are shown inline.
 */
export function EntityFormDialog(props: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  title: string;
  description?: ReactNode;
  fields: FieldDef[];
  initial?: FormValues;
  onSubmit: (values: Record<string, unknown>) => Promise<unknown>;
  submitLabel?: string;
  children?: ReactNode;
}) {
  const { open, onOpenChange, title, description } = props;
  const [pending, setPending] = useState(false);
  return (
    <Dialog open={open} onOpenChange={(o) => !pending && onOpenChange(o)}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        {/* Mounted only while open, so each opening starts from `initial`. */}
        {open && <EntityForm {...props} pending={pending} setPending={setPending} />}
      </DialogContent>
    </Dialog>
  );
}

function EntityForm({
  onOpenChange, fields, initial, onSubmit, submitLabel = 'Save', children, pending, setPending,
}: {
  onOpenChange: (o: boolean) => void;
  fields: FieldDef[];
  initial?: FormValues;
  onSubmit: (values: Record<string, unknown>) => Promise<unknown>;
  submitLabel?: string;
  children?: ReactNode;
  pending: boolean;
  setPending: (p: boolean) => void;
}) {
  const [values, setValues] = useState<FormValues>(() => {
    const base: FormValues = {};
    for (const f of fields) base[f.name] = f.type === 'switch' ? false : '';
    return { ...base, ...(initial ?? {}) };
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState<string | null>(null);

  const set = (k: string, v: string | boolean) => setValues((s) => ({ ...s, [k]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const out: Record<string, unknown> = {};
    for (const f of fields) {
      const v = values[f.name];
      if (f.type === 'switch') out[f.name] = !!v;
      else if (f.type === 'number') out[f.name] = v === '' ? null : Number(v);
      else out[f.name] = v === '' ? ('required' in f && f.required ? undefined : null) : v;
    }
    setPending(true);
    setErrors({});
    try {
      await onSubmit(out);
      onOpenChange(false);
    } catch (err) {
      if (err instanceof ApiError) setErrors(Object.fromEntries(Object.entries(err.fieldErrors).map(([k, m]) => [k, m[0]!])));
      toast.error(errorMessage(err));
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
      {fields.map((f) => {
        const id = `f-${f.name}`;
        const val = values[f.name];
        const err = errors[f.name];
        const span = f.full || f.type === 'textarea' || f.type === 'file' ? 'sm:col-span-2' : '';
        if (f.type === 'switch') {
          return (
            <label key={f.name} className={cn('flex items-center justify-between gap-3 rounded-md border px-3 py-2 text-sm', span)}>
              <span>{f.label}{f.hint && <span className="block text-xs text-muted-foreground">{f.hint}</span>}</span>
              <Switch checked={!!val} onCheckedChange={(c) => set(f.name, c)} />
            </label>
          );
        }
        return (
          <FormField key={f.name} id={id} label={`${f.label}${'required' in f && f.required ? '' : ' (optional)'}`} error={err} hint={f.hint} className={span}>
            {f.type === 'textarea' ? (
              <Textarea id={id} rows={f.rows ?? 3} value={String(val ?? '')} onChange={(e) => set(f.name, e.target.value)} aria-invalid={!!err} />
            ) : f.type === 'select' ? (
              <NativeSelect id={id} className="w-full" value={String(val ?? '')} onChange={(e) => set(f.name, e.target.value)} aria-invalid={!!err}>
                <option value="">{f.empty ?? 'Select…'}</option>
                {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </NativeSelect>
            ) : f.type === 'file' ? (
              <div className="flex items-center gap-2">
                <Input id={id} value={String(val ?? '')} onChange={(e) => set(f.name, e.target.value)} placeholder="/uploads/… or https://…" />
                <label className="inline-flex h-8 shrink-0 cursor-pointer items-center rounded-lg border px-2.5 text-sm hover:bg-muted">
                  {uploading === f.name ? 'Uploading…' : 'Upload'}
                  <input
                    type="file"
                    hidden
                    accept={f.accept ?? 'image/jpeg,image/png,image/webp,application/pdf'}
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      e.target.value = '';
                      if (!file) return;
                      setUploading(f.name);
                      try {
                        const [u] = await uploadFiles([file]);
                        set(f.name, u!.url);
                      } catch (er) {
                        toast.error(errorMessage(er));
                      } finally {
                        setUploading(null);
                      }
                    }}
                  />
                </label>
              </div>
            ) : (
              <Input
                id={id}
                type={f.type === 'money' ? 'text' : f.type === 'datetime' ? 'datetime-local' : f.type}
                inputMode={f.type === 'money' ? 'decimal' : undefined}
                placeholder={f.placeholder}
                value={String(val ?? '')}
                onChange={(e) => set(f.name, e.target.value)}
                aria-invalid={!!err}
              />
            )}
          </FormField>
        );
      })}
      {children}
      <div className="flex justify-end gap-2 sm:col-span-2">
        <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={pending}>Cancel</Button>
        <Button type="submit" disabled={pending || !!uploading}>{pending ? 'Saving…' : submitLabel}</Button>
      </div>
    </form>
  );
}

/** Convenience: dialog state for create (null) vs edit (row). */
export function useEditing<T>() {
  const [state, setState] = useState<{ open: boolean; row: T | null }>({ open: false, row: null });
  return { ...state, create: () => setState({ open: true, row: null }), edit: (row: T) => setState({ open: true, row }), setOpen: (open: boolean) => setState((s) => ({ ...s, open })) };
}

export const dateInput = (d?: string | null) => (d ? d.slice(0, 10) : '');
export const today = () => new Date().toISOString().slice(0, 10);
