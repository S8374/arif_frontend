'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState, useTransition } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import type { Facets } from '@/types/api';
import { SORTS } from './catalog-query';

function useParamUpdater() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, start] = useTransition();
  const update = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    next.delete('page');
    start(() => router.push(`${pathname}?${next.toString()}`, { scroll: false }));
  };
  return { params, update, pending };
}

function FilterPanel({ facets }: { facets: Facets }) {
  const { params, update, pending } = useParamUpdater();
  const list = (k: string) => (params.get(k) ?? '').split(',').filter(Boolean);
  const toggle = (k: string, v: string) => {
    const cur = list(k);
    const next = cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v];
    update({ [k]: next.join(',') || null });
  };
  const [min, setMin] = useState(params.get('minPrice') ?? '');
  const [max, setMax] = useState(params.get('maxPrice') ?? '');
  const active = ['sizes', 'colors', 'minPrice', 'maxPrice'].some((k) => params.get(k));

  return (
    <div className={cn('space-y-8', pending && 'opacity-60')}>
      {active && (
        <button type="button" onClick={() => update({ sizes: null, colors: null, minPrice: null, maxPrice: null })} className="flex items-center gap-1 text-xs underline underline-offset-4">
          <X className="size-3" /> Clear all filters
        </button>
      )}
      {facets.sizes.length > 0 && (
        <fieldset className="space-y-3">
          <legend className="text-sm font-medium">Size</legend>
          <div className="flex flex-wrap gap-2">
            {facets.sizes.map((s) => {
              const on = list('sizes').includes(s.slug);
              return (
                <button key={s.slug} type="button" aria-pressed={on} onClick={() => toggle('sizes', s.slug)} className={cn('h-8 min-w-10 rounded-md border px-2 text-xs transition', on ? 'border-foreground bg-foreground text-background' : 'hover:border-foreground')}>
                  {s.value}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}
      {facets.colors.length > 0 && (
        <fieldset className="space-y-3">
          <legend className="text-sm font-medium">Colour</legend>
          <div className="flex flex-wrap gap-2">
            {facets.colors.map((c) => {
              const on = list('colors').includes(c.slug);
              return (
                <button key={c.slug} type="button" aria-pressed={on} title={c.value} aria-label={c.value} onClick={() => toggle('colors', c.slug)} className={cn('size-7 rounded-full border ring-offset-2 ring-offset-background transition', on && 'ring-2 ring-foreground')} style={{ background: c.swatch ?? undefined }} />
              );
            })}
          </div>
        </fieldset>
      )}
      <fieldset className="space-y-3">
        <legend className="text-sm font-medium">Price (৳)</legend>
        <form
          className="flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            update({ minPrice: min || null, maxPrice: max || null });
          }}
        >
          <Input inputMode="numeric" value={min} onChange={(e) => setMin(e.target.value.replace(/\D/g, ''))} placeholder={String(facets.price.min)} aria-label="Minimum price" className="h-8" />
          <span className="text-muted-foreground">–</span>
          <Input inputMode="numeric" value={max} onChange={(e) => setMax(e.target.value.replace(/\D/g, ''))} placeholder={String(facets.price.max)} aria-label="Maximum price" className="h-8" />
          <Button type="submit" size="sm" variant="outline">
            Go
          </Button>
        </form>
      </fieldset>
    </div>
  );
}

export function CatalogFilters({ facets }: { facets: Facets }) {
  return (
    <Suspense fallback={null}>
      <aside className="hidden lg:block">
        <FilterPanel facets={facets} />
      </aside>
      <div className="lg:hidden">
        <Sheet>
          <SheetTrigger className="inline-flex h-9 items-center gap-2 rounded-md border px-3 text-sm">
            <SlidersHorizontal className="size-4" /> Filters
          </SheetTrigger>
          <SheetContent side="left" className="w-80">
            <SheetHeader>
              <SheetTitle>Filters</SheetTitle>
            </SheetHeader>
            <div className="px-4">
              <FilterPanel facets={facets} />
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </Suspense>
  );
}

function SortSelectInner() {
  const { params, update } = useParamUpdater();
  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="text-muted-foreground">Sort</span>
      <select value={params.get('sort') ?? 'newest'} onChange={(e) => update({ sort: e.target.value === 'newest' ? null : e.target.value })} className="h-9 rounded-md border bg-background px-2 text-sm">
        {SORTS.map((s) => (
          <option key={s.value} value={s.value}>
            {s.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function SortSelect() {
  return (
    <Suspense fallback={<div className="h-9 w-40" />}>
      <SortSelectInner />
    </Suspense>
  );
}
