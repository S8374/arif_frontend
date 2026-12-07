'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { ProductCard as Card } from '@/types/api';
import { WishlistButton } from '@/features/products/wishlist-button';
import { cn } from '@/lib/utils';
import { Price } from './price';

/**
 * Product tile. Products without an image are filtered out by the API; if an
 * image URL turns out to be broken (e.g. a removed external file) the card
 * removes itself rather than showing an empty box.
 */
export function ProductCard({ product, priority = false, className }: { product: Card; priority?: boolean; className?: string }) {
  const [primary, secondary] = product.images;
  const [broken, setBroken] = useState(false);
  if (!primary || broken) return null;
  return (
    <Link
      href={`/product/${product.slug}`}
      className={cn(
        'group flex flex-col overflow-hidden rounded-2xl border border-border/65 bg-card p-2.5 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-md',
        className,
      )}
    >
      <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-secondary/40">
        <Image
          src={primary.url}
          alt={primary.alt ?? product.name}
          fill
          priority={priority}
          sizes="(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 48vw"
          onError={() => setBroken(true)}
          className="object-cover object-top transition duration-500 group-hover:scale-[1.03]"
        />
        {secondary && (
          <Image
            src={secondary.url}
            alt=""
            fill
            sizes="(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 48vw"
            className="object-cover object-top opacity-0 transition duration-500 group-hover:opacity-100"
          />
        )}
        <div className="absolute left-2.5 top-2.5 flex flex-col gap-1.5">
          {product.discountPercent > 0 && (
            <span className="rounded-full bg-[#0F3D2E] px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-[#FAF6EC] shadow-xs">
              −{product.discountPercent}%
            </span>
          )}
          {product.isNewArrival && (
            <span className="rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-[#0F3D2E] shadow-xs backdrop-blur-xs">
              New
            </span>
          )}
        </div>
        {!product.inStock && <div className="absolute inset-x-0 bottom-0 bg-background/90 py-1.5 text-center text-xs font-medium">Sold out</div>}
        <WishlistButton productId={product.id} className="absolute right-2.5 top-2.5 opacity-100 md:opacity-0 md:group-hover:opacity-100" />
      </div>
      <div className="flex flex-1 flex-col justify-between px-1 pb-1 pt-3">
        <div className="space-y-1">
          <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{product.category.name}</p>
          <h3 className="line-clamp-2 text-sm font-medium leading-snug text-foreground transition-colors group-hover:text-primary">{product.name}</h3>
        </div>
        <div className="mt-2.5 flex items-center justify-between gap-2">
          <Price selling={product.sellingPrice} regular={product.regularPrice} />
          {product.colors.length > 1 && (
            <div className="flex gap-1" aria-label={`${product.colors.length} colours`}>
              {product.colors.slice(0, 4).map((c) => (
                <span key={c.slug} title={c.value} className="size-3 rounded-full border border-border" style={{ background: c.swatch ?? undefined }} />
              ))}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}

export function ProductGrid({ products }: { products: Card[] }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 xl:grid-cols-4">
      {products.map((p, i) => (
        <ProductCard key={p.id} product={p} priority={i < 4} />
      ))}
    </div>
  );
}

/** Horizontally scrolling row on mobile; balanced 4-column showcase on desktop. */
export function ProductRail({ products }: { products: Card[] }) {
  const visible = products.slice(0, 4);
  return (
    <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-4 md:gap-5 md:overflow-visible md:px-0">
      {visible.map((p) => (
        <ProductCard key={p.id} product={p} className="w-[68%] shrink-0 snap-start sm:w-[46%] md:w-auto" />
      ))}
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="space-y-3">
          <div className="aspect-[4/5] animate-pulse rounded-md bg-muted" />
          <div className="h-3 w-1/3 animate-pulse rounded bg-muted" />
          <div className="h-3 w-2/3 animate-pulse rounded bg-muted" />
        </div>
      ))}
    </div>
  );
}
