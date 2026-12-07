import type { Metadata } from 'next';
import { Suspense } from 'react';
import { connection } from 'next/server';
import { Mail, MapPin, Phone } from 'lucide-react';
import { getLayout } from '@/lib/api/server';
import { ContactForm } from '@/features/account/contact-form';

export const metadata: Metadata = { title: 'Contact us', alternates: { canonical: '/contact' } };

async function ContactDetails() {
  await connection();
  const { settings: s } = await getLayout();
  const items = [
    { icon: Phone, value: s['contact.phone'], href: `tel:${s['contact.phone']}` },
    { icon: Mail, value: s['contact.email'], href: `mailto:${s['contact.email']}` },
    { icon: MapPin, value: s['contact.address'] },
  ].filter((i) => i.value);
  return (
    <ul className="space-y-4 text-sm">
      {items.map(({ icon: Icon, value, href }) => (
        <li key={value} className="flex gap-3">
          <Icon className="mt-0.5 size-4 shrink-0" strokeWidth={1.6} />
          {href ? <a href={href} className="hover:underline">{value}</a> : <span>{value}</span>}
        </li>
      ))}
    </ul>
  );
}

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="mb-2 text-3xl font-semibold tracking-tight">Contact us</h1>
      <p className="mb-10 text-muted-foreground">Questions about an order, sizing or anything else? We’re here to help.</p>
      <div className="grid gap-12 md:grid-cols-[1fr_260px]">
        <ContactForm />
        <Suspense fallback={null}><ContactDetails /></Suspense>
      </div>
    </div>
  );
}
