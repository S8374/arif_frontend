'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useHydrated } from '@/hooks/use-hydrated';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { Lock, ShoppingBag } from 'lucide-react';
import { toast } from 'sonner';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { FormField } from '@/components/shared/form-field';
import { EmptyState } from '@/components/shared/empty-state';
import { CouponField, SummaryLines, SummaryTotals } from '@/features/cart/order-summary';
import { useCartQuote } from '@/features/cart/use-cart';
import { api } from '@/lib/api/client';
import { ApiError, errorMessage } from '@/lib/api/errors';
import { BD_DISTRICTS, formatMoney } from '@/lib/format';
import { checkoutSchema, type CheckoutValues } from '@/lib/validations/checkout';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth-store';
import { useCartStore } from '@/stores/cart-store';
import type { Address, SiteLayout } from '@/types/api';

interface PlacedOrder {
  id: string;
  number: string;
  payment: { redirectUrl: string } | null;
}

export function CheckoutView() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const lines = useCartStore((s) => s.lines);
  const couponCode = useCartStore((s) => s.couponCode);
  const clearCart = useCartStore((s) => s.clear);
  const mounted = useHydrated();

  const { data: layout } = useQuery({ queryKey: ['layout'], queryFn: () => api.get<SiteLayout>('/cms/layout'), staleTime: 300_000 });
  const { data: profile } = useQuery({
    queryKey: ['me-profile'],
    queryFn: () => api.get<{ name: string; phone: string; email: string | null; addresses: Address[] }>('/customers/me'),
    enabled: !!user?.customerId,
  });

  const form = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { name: '', phone: '', email: '', line1: '', line2: '', area: '', district: '', paymentMethod: 'CASH_ON_DELIVERY', notes: '', saveAddress: true },
  });
  const { register, handleSubmit, control, setValue, setError, formState } = form;
  const district = useWatch({ control, name: 'district' });
  const shippingMethodId = useWatch({ control, name: 'shippingMethodId' });

  // Prefill from the customer's default address.
  useEffect(() => {
    if (!profile) return;
    const a = profile.addresses.find((x) => x.isDefault) ?? profile.addresses[0];
    form.reset({
      ...form.getValues(),
      name: a?.name ?? profile.name,
      phone: a?.phone ?? profile.phone,
      email: profile.email ?? user?.email ?? '',
      line1: a?.line1 ?? '',
      line2: a?.line2 ?? '',
      area: a?.area ?? '',
      district: a?.district ?? '',
      saveAddress: !a,
    });
  }, [profile, user, form]);

  const { data: quote, isFetching, error: quoteError } = useCartQuote({ district, shippingMethodId });

  // Keep the selected delivery option valid for the chosen district.
  useEffect(() => {
    if (quote?.shippingMethod && quote.shippingMethod.id !== shippingMethodId) setValue('shippingMethodId', quote.shippingMethod.id);
  }, [quote?.shippingMethod, shippingMethodId, setValue]);

  const sslEnabled = layout?.settings['payment.sslcommerzEnabled'] ?? false;
  const codEnabled = layout?.settings['payment.codEnabled'] ?? true;

  async function onSubmit(v: CheckoutValues) {
    try {
      const order = await api.post<PlacedOrder>('/orders/checkout', {
        items: lines,
        contact: { name: v.name, phone: v.phone, email: v.email || null },
        shipping: { line1: v.line1, line2: v.line2 || null, area: v.area, district: v.district },
        shippingMethodId: v.shippingMethodId || null,
        couponCode,
        paymentMethod: v.paymentMethod,
        notes: v.notes || null,
        saveAddress: !!user?.customerId && v.saveAddress,
      });
      clearCart();
      if (order.payment?.redirectUrl) {
        window.location.assign(order.payment.redirectUrl);
        return;
      }
      router.replace(`/checkout/result?${new URLSearchParams({ order: order.number, status: 'placed', phone: v.phone })}`);
    } catch (e) {
      if (e instanceof ApiError && e.status === 400) {
        for (const [field, msgs] of Object.entries(e.fieldErrors)) setError(field as keyof CheckoutValues, { message: msgs[0] });
      }
      toast.error(errorMessage(e));
    }
  }

  if (!mounted) return <div className="mx-auto max-w-6xl px-4 py-12"><div className="h-96 animate-pulse rounded-lg bg-muted" /></div>;
  if (!lines.length) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12">
        <EmptyState icon={ShoppingBag} title="Your bag is empty" action={<Link href="/shop" className={buttonVariants()}>Continue shopping</Link>} />
      </div>
    );
  }

  const err = (k: keyof CheckoutValues) => formState.errors[k]?.message;
  const blocked = !quote || quote.problems.length > 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:py-12">
      <h1 className="mb-8 text-3xl font-semibold tracking-tight">Checkout</h1>
      {!user && (
        <p className="mb-6 rounded-md bg-muted px-4 py-3 text-sm">
          Have an account?{' '}
          <Link href="/login?next=/checkout" className="font-medium underline underline-offset-4">Sign in</Link> for faster checkout — or continue as a guest.
        </p>
      )}
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-10 lg:grid-cols-[1fr_380px]">
        <div className="space-y-10">
          <section className="space-y-4">
            <h2 className="text-lg font-medium">Contact</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField id="name" label="Full name" error={err('name')}>
                <Input id="name" autoComplete="name" aria-invalid={!!err('name')} {...register('name')} />
              </FormField>
              <FormField id="phone" label="Mobile number" error={err('phone')}>
                <Input id="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="01XXXXXXXXX" aria-invalid={!!err('phone')} {...register('phone')} />
              </FormField>
              <FormField id="email" label="Email (optional)" error={err('email')} hint="For your order confirmation" className="sm:col-span-2">
                <Input id="email" type="email" autoComplete="email" aria-invalid={!!err('email')} {...register('email')} />
              </FormField>
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="text-lg font-medium">Delivery address</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField id="line1" label="Address" error={err('line1')} className="sm:col-span-2">
                <Input id="line1" autoComplete="address-line1" placeholder="House, road, block" aria-invalid={!!err('line1')} {...register('line1')} />
              </FormField>
              <FormField id="line2" label="Apartment, landmark (optional)" className="sm:col-span-2">
                <Input id="line2" autoComplete="address-line2" {...register('line2')} />
              </FormField>
              <FormField id="district" label="District" error={err('district')}>
                <select id="district" aria-invalid={!!err('district')} className="h-8 w-full rounded-lg border bg-background px-2.5 text-sm" {...register('district')}>
                  <option value="">Select district</option>
                  {BD_DISTRICTS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </FormField>
              <FormField id="area" label="Area / Thana" error={err('area')}>
                <Input id="area" autoComplete="address-level3" aria-invalid={!!err('area')} {...register('area')} />
              </FormField>
            </div>
            {user?.customerId && (
              <Controller
                control={control}
                name="saveAddress"
                render={({ field }) => (
                  <label className="flex items-center gap-2 text-sm">
                    <Checkbox checked={!!field.value} onCheckedChange={(c) => field.onChange(!!c)} /> Save this address to my account
                  </label>
                )}
              />
            )}
          </section>

          {quote && quote.shippingOptions.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-lg font-medium">Delivery method</h2>
              <div className="space-y-2">
                {quote.shippingOptions.map((o) => (
                  <label key={o.id} className={cn('flex cursor-pointer items-center justify-between rounded-lg border p-4 text-sm', shippingMethodId === o.id && 'border-foreground')}>
                    <span className="flex items-center gap-3">
                      <input type="radio" value={o.id} {...register('shippingMethodId')} className="accent-foreground" />
                      <span>
                        {o.name}
                        {o.estimatedDays && <span className="block text-xs text-muted-foreground">{o.estimatedDays}</span>}
                      </span>
                    </span>
                    <span className="tabular-nums">{formatMoney(o.fee)}</span>
                  </label>
                ))}
              </div>
            </section>
          )}

          <section className="space-y-4">
            <h2 className="text-lg font-medium">Payment</h2>
            <div className="space-y-2">
              {codEnabled && (
                <label className="flex cursor-pointer items-center gap-3 rounded-lg border p-4 text-sm has-[:checked]:border-foreground">
                  <input type="radio" value="CASH_ON_DELIVERY" {...register('paymentMethod')} className="accent-foreground" />
                  <span>Cash on delivery<span className="block text-xs text-muted-foreground">Pay when you receive your order</span></span>
                </label>
              )}
              {sslEnabled && (
                <label className="flex cursor-pointer items-center gap-3 rounded-lg border p-4 text-sm has-[:checked]:border-foreground">
                  <input type="radio" value="SSLCOMMERZ" {...register('paymentMethod')} className="accent-foreground" />
                  <span>Pay online<span className="block text-xs text-muted-foreground">Card, bKash, Nagad and more via SSLCommerz</span></span>
                </label>
              )}
            </div>
          </section>

          <FormField id="notes" label="Order notes (optional)">
            <Textarea id="notes" rows={3} placeholder="Delivery instructions, preferred time…" {...register('notes')} />
          </FormField>
        </div>

        <aside className="h-fit space-y-5 rounded-lg border p-5 lg:sticky lg:top-24">
          <h2 className="font-medium">Order summary</h2>
          {quote ? <SummaryLines quote={quote} /> : <div className="h-24 animate-pulse rounded bg-muted" />}
          <CouponField quote={quote} />
          {quote && <SummaryTotals quote={quote} />}
          {quote?.problems.length ? <p className="text-sm text-destructive">Some items are unavailable. <Link href="/cart" className="underline">Review your bag</Link>.</p> : null}
          {quoteError && <p className="text-sm text-destructive">{errorMessage(quoteError)}</p>}
          <Button type="submit" size="lg" className="h-12 w-full" disabled={formState.isSubmitting || blocked || isFetching}>
            <Lock className="size-4" />
            {formState.isSubmitting ? 'Placing order…' : quote ? `Place order · ${formatMoney(quote.grandTotal)}` : 'Place order'}
          </Button>
          <p className="text-center text-xs text-muted-foreground">
            By placing your order you agree to our <Link href="/pages/terms" className="underline">terms</Link>.
          </p>
        </aside>
      </form>
    </div>
  );
}
