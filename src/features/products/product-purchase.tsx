'use client';

import Image from 'next/image';
import { useMemo, useState } from 'react';
import { Check, Truck } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Price } from '@/components/storefront/price';
import { QtyStepper } from '@/features/cart/cart-drawer';
import { useCartActions } from '@/features/cart/use-cart';
import { cn } from '@/lib/utils';
import type { ProductDetail } from '@/types/api';
import { WishlistButton } from './wishlist-button';

/** Gallery + option selection + add to cart for the product page. */
export function ProductPurchase({ product }: { product: ProductDetail }) {
  const single = product.variants.length === 1 ? product.variants[0] : undefined;
  const [selected, setSelected] = useState<Record<string, string>>(() => {
    // Preselect options that only have one value.
    const init: Record<string, string> = {};
    for (const o of product.options) if (o.values.length === 1) init[o.slug] = o.values[0]!.id;
    if (single) for (const o of product.options) init[o.slug] = o.values.find((v) => single.attributeValueIds.includes(v.id))?.id ?? '';
    return init;
  });
  const [qty, setQty] = useState(1);
  const cart = useCartActions();

  const chosen = Object.values(selected).filter(Boolean);
  const variant = useMemo(
    () => (chosen.length === product.options.length ? product.variants.find((v) => chosen.every((id) => v.attributeValueIds.includes(id))) : single),
    [chosen, product, single],
  );

  /** Is there any in-stock variant with this value, given the other selections? */
  const isPossible = (optionSlug: string, valueId: string) =>
    product.variants.some(
      (v) => v.available > 0 && v.attributeValueIds.includes(valueId) && Object.entries(selected).every(([slug, id]) => slug === optionSlug || !id || v.attributeValueIds.includes(id)),
    );

  const colorOpt = product.options.find((o) => o.slug === 'color');
  const colorId = colorOpt ? selected[colorOpt.slug] : undefined;
  const images = useMemo(() => {
    const forColor = colorId ? product.images.filter((i) => i.attributeValueId === colorId) : [];
    return forColor.length ? [...forColor, ...product.images.filter((i) => i.attributeValueId !== colorId)] : product.images;
  }, [colorId, product.images]);
  const [active, setActive] = useState(0);
  const main = images[Math.min(active, images.length - 1)];

  const missing = product.options.filter((o) => !selected[o.slug]).map((o) => o.name.toLowerCase());
  const soldOut = product.variants.every((v) => v.available <= 0);

  function add() {
    if (!variant) {
      toast.error(`Please select ${missing.join(' and ')}`);
      return;
    }
    cart.add(variant.id, qty);
    toast.success('Added to bag', { description: `${product.name}${variant.name !== 'Default' ? ` · ${variant.name}` : ''}` });
  }

  return (
    <div className="grid gap-8 md:grid-cols-2 lg:gap-14">
      {/* Gallery */}
      <div className="flex flex-col-reverse gap-3 md:flex-row">
        {images.length > 1 && (
          <div className="flex gap-2 overflow-x-auto md:flex-col md:overflow-visible">
            {images.map((img, i) => (
              <button key={img.url + i} type="button" onClick={() => setActive(i)} aria-label={`Show image ${i + 1}`} className={cn('relative aspect-[4/5] w-16 shrink-0 overflow-hidden rounded border-2', i === active ? 'border-foreground' : 'border-transparent')}>
                <Image src={img.url} alt="" fill sizes="64px" className="object-cover" />
              </button>
            ))}
          </div>
        )}
        <div className="relative aspect-[4/5] flex-1 overflow-hidden rounded-lg bg-muted">
          {main ? <Image src={main.url} alt={main.alt ?? product.name} fill priority sizes="(min-width: 768px) 45vw, 100vw" className="object-cover" /> : <div className="grid h-full place-items-center text-sm text-muted-foreground">No image</div>}
        </div>
      </div>

      {/* Details */}
      <div className="space-y-6 md:pt-2">
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">{product.brand?.name ?? product.category.name}</p>
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">{product.name}</h1>
          {product.rating.count > 0 && (
            <p className="text-sm text-muted-foreground">
              ★ {product.rating.average.toFixed(1)} · {product.rating.count} review{product.rating.count === 1 ? '' : 's'}
            </p>
          )}
        </div>
        <Price selling={variant?.price ?? product.sellingPrice} regular={product.regularPrice} size="lg" />
        {product.shortDescription && <p className="text-sm leading-relaxed text-muted-foreground">{product.shortDescription}</p>}

        {product.options.map((o) => (
          <fieldset key={o.slug} className="space-y-3">
            <legend className="text-sm">
              <span className="font-medium">{o.name}</span>
              {selected[o.slug] && <span className="text-muted-foreground">: {o.values.find((v) => v.id === selected[o.slug])?.value}</span>}
            </legend>
            <div className="flex flex-wrap gap-2">
              {o.values.map((v) => {
                const on = selected[o.slug] === v.id;
                const possible = isPossible(o.slug, v.id);
                const pick = () => {
                  setSelected((s) => ({ ...s, [o.slug]: on ? '' : v.id }));
                  if (o.slug === 'color') setActive(0);
                };
                return o.slug === 'color' && v.swatch ? (
                  <button key={v.id} type="button" onClick={pick} aria-pressed={on} aria-label={`${v.value}${possible ? '' : ' (unavailable)'}`} title={v.value} className={cn('relative size-9 rounded-full border ring-offset-2 ring-offset-background', on && 'ring-2 ring-foreground', !possible && 'opacity-35')} style={{ background: v.swatch }}>
                    {on && <Check className="absolute inset-0 m-auto size-4 text-white mix-blend-difference" />}
                  </button>
                ) : (
                  <button key={v.id} type="button" onClick={pick} aria-pressed={on} disabled={!possible && !on} className={cn('h-10 min-w-12 rounded-md border px-3 text-sm transition', on ? 'border-foreground bg-foreground text-background' : 'hover:border-foreground', !possible && 'cursor-not-allowed text-muted-foreground line-through decoration-1')}>
                    {v.value}
                  </button>
                );
              })}
            </div>
          </fieldset>
        ))}

        <div className="space-y-3">
          {variant && variant.available > 0 && variant.available <= 5 && <p className="text-sm text-amber-700">Only {variant.available} left in stock</p>}
          <div className="flex gap-3">
            <QtyStepper value={qty} max={variant?.available ?? 50} onChange={setQty} />
            <Button size="lg" className="h-11 flex-1" onClick={add} disabled={soldOut || (!!variant && variant.available <= 0)}>
              {soldOut || (variant && variant.available <= 0) ? 'Sold out' : 'Add to bag'}
            </Button>
            <WishlistButton productId={product.id} className="size-11 border shadow-none" />
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-lg border p-4 text-sm">
          <Truck className="mt-0.5 size-4 shrink-0" strokeWidth={1.6} />
          <p className="text-muted-foreground">Cash on delivery available nationwide. Delivery charge is calculated at checkout based on your district.</p>
        </div>
        {variant && <p className="text-xs text-muted-foreground">SKU: {variant.sku}</p>}
      </div>
    </div>
  );
}
