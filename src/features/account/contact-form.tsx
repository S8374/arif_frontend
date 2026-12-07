'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { FormField } from '@/components/shared/form-field';
import { api } from '@/lib/api/client';
import { errorMessage } from '@/lib/api/errors';

const schema = z.object({
  name: z.string().trim().min(2, 'Required'),
  email: z.email('Enter a valid email'),
  phone: z.string().max(20).optional(),
  subject: z.string().max(150).optional(),
  message: z.string().trim().min(10, 'Please write at least 10 characters').max(5000),
});

export function ContactForm() {
  const form = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema), defaultValues: { name: '', email: '', phone: '', subject: '', message: '' } });
  const e = form.formState.errors;
  return (
    <form
      noValidate
      className="grid gap-4 sm:grid-cols-2"
      onSubmit={form.handleSubmit(async (v) => {
        try {
          await api.post('/cms/contact', v);
          toast.success('Message sent. We’ll get back to you soon.');
          form.reset();
        } catch (err) {
          toast.error(errorMessage(err));
        }
      })}
    >
      <FormField id="c-name" label="Name" error={e.name?.message}><Input id="c-name" {...form.register('name')} /></FormField>
      <FormField id="c-email" label="Email" error={e.email?.message}><Input id="c-email" type="email" {...form.register('email')} /></FormField>
      <FormField id="c-phone" label="Phone (optional)"><Input id="c-phone" type="tel" {...form.register('phone')} /></FormField>
      <FormField id="c-subject" label="Subject (optional)"><Input id="c-subject" {...form.register('subject')} /></FormField>
      <FormField id="c-message" label="Message" error={e.message?.message} className="sm:col-span-2"><Textarea id="c-message" rows={6} {...form.register('message')} /></FormField>
      <Button type="submit" className="w-fit" disabled={form.formState.isSubmitting}>Send message</Button>
    </form>
  );
}
