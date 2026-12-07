import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';

export const metadata: Metadata = { title: 'Order status', robots: { index: false } };

async function Result({ searchParams }: { searchParams: PageProps<'/checkout/result'>['searchParams'] }) {
  const sp = await searchParams;
  const order = typeof sp.order === 'string' ? sp.order : '';
  const status = typeof sp.status === 'string' ? sp.status : 'placed';
  const phone = typeof sp.phone === 'string' ? sp.phone : '';
  const ok = status === 'placed' || status === 'paid';
  const title = { placed: 'Thank you! Your order is placed.', paid: 'Payment received — thank you!', failed: 'Payment was not completed', cancelled: 'Payment cancelled', error: 'We could not confirm your payment' }[status] ?? 'Order status';
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center gap-5 px-4 py-20 text-center">
      {ok ? <CheckCircle2 className="size-12 text-emerald-600" strokeWidth={1.5} /> : <XCircle className="size-12 text-destructive" strokeWidth={1.5} />}
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      {order && <p className="text-muted-foreground">Order number <strong className="text-foreground">{order}</strong></p>}
      <p className="text-sm text-muted-foreground">
        {ok
          ? 'We’ll call you to confirm before dispatch. You can track your order any time with your order number and phone.'
          : 'Your order is saved but unpaid. You can try again from your orders page, or contact us and we’ll help.'}
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        {order && (
          <Link href={`/track-order?${new URLSearchParams({ number: order, ...(phone ? { phone } : {}) })}`} className={buttonVariants()}>
            Track order
          </Link>
        )}
        <Link href="/shop" className={buttonVariants({ variant: 'outline' })}>
          Continue shopping
        </Link>
      </div>
    </div>
  );
}

export default function CheckoutResultPage({ searchParams }: PageProps<'/checkout/result'>) {
  return (
    <Suspense>
      <Result searchParams={searchParams} />
    </Suspense>
  );
}
